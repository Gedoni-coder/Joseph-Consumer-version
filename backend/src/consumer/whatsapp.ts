import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import express, { Router } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { withLockedUser } from "../services/prisma/authSessionService";
import { hasConsent } from "./consent";
import { recordPurchase } from "./record-purchase";
import { MAX_MONEY, nigeriaDate } from "./engine";
import { CATEGORIES } from "./progress-rules";

const purpose = "whatsapp-expenses";
const version = "whatsapp-expenses-2026-12-16";
const lifetime = 30 * 86400000;
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const equal = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(digest(a)), Buffer.from(digest(b)));

// Meta verifies endpoint ownership before the business number can receive messages.
function verificationToken() {
  const { META_VERIFY_TOKEN: value, META_APP_SECRET, META_ACCESS_TOKEN, WHATSAPP_LINK_KEY } = process.env;
  if (!value || value.length < 32 || /\s/.test(value)) return null;
  if ([META_APP_SECRET, META_ACCESS_TOKEN, WHATSAPP_LINK_KEY].includes(value))
    return null;
  return value;
}

function signingSecret() {
  const secret = process.env.META_APP_SECRET;
  if (!secret || secret.length < 32 || /\s/.test(secret) || !verificationToken())
    return null;
  if ([process.env.META_ACCESS_TOKEN, process.env.WHATSAPP_LINK_KEY].includes(secret))
    return null;
  return secret;
}

function config() {
  const env = process.env;
  const pilot = env.WHATSAPP_ENABLED === "pilot";
  const pilotId = pilot ? env.WHATSAPP_PILOT_USER_ID : undefined;
  if (pilot && !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(pilotId ?? ""))
    return null;
  const secret = signingSecret(),
    key = env.WHATSAPP_LINK_KEY || "",
    phoneId = env.META_PHONE_NUMBER_ID || "",
    accountId = env.META_WABA_ID || "",
    number = env.META_WHATSAPP_NUMBER || "",
    token = env.META_ACCESS_TOKEN || "",
    graph = env.META_GRAPH_VERSION || "";
  if (
    (!pilot && env.WHATSAPP_ENABLED !== "true") ||
    !secret ||
    [key, token].some((v) => v.length < 32 || /\s/.test(v)) ||
    key === token ||
    !/^\d{5,24}$/.test(phoneId) ||
    !/^\d{5,24}$/.test(accountId) ||
    !/^[1-9]\d{7,14}$/.test(number) ||
    !/^v\d{2}\.0$/.test(graph)
  )
    return null;
  return { secret, key, phoneId, accountId, number, token, graph, pilotId };
}
type Config = NonNullable<ReturnType<typeof config>>;
function forAccount(userId?: string) {
  const cfg = config();
  return cfg?.pilotId && cfg.pilotId !== userId ? null : cfg;
}
export const whatsappConfigured = () => !!forAccount();
function canonical(phone: string | null) {
  const raw = (phone || "").replace(/^\+/, "");
  return /^0\d{10}$/.test(raw) ? "234" + raw.slice(1) : raw;
}
function senderId(cfg: Config, from: string) {
  return createHmac("sha256", cfg.key)
    .update("sender:" + from)
    .digest("hex");
}
async function disconnect(tx: Prisma.TransactionClient, userId: string) {
  const deleted = await tx.consumerWhatsAppLink.deleteMany({
    where: { userId },
  });
  if (deleted.count)
    await tx.consumerConsent.create({
      data: { userId, purpose, version, accepted: false },
    });
}
export const whatsappRoutes = Router();
whatsappRoutes.get("/", async (req, res) => {
  const cfg = forAccount(req.userId);
  if (!cfg) return res.json({ enabled: false });
  const link = await prisma.consumerWhatsAppLink.findUnique({
    where: { userId: req.userId },
  });
  const until = link?.linkedAt
    ? new Date(link.linkedAt.getTime() + lifetime)
    : null;
  res.json({
    enabled: true,
    number: cfg.number,
    version,
    linked: !!until && +until > Date.now(),
    until,
    pending: !!link?.expiresAt && +link.expiresAt > Date.now(),
  });
});
whatsappRoutes.post("/link", async (req, res) => {
  const cfg = forAccount(req.userId);
  if (!cfg) return res.status(503).json({ message: "WhatsApp is unavailable." });
  if (req.body?.accepted !== true || req.body.version !== version)
    return res
      .status(400)
      .json({ message: "Review the WhatsApp consent first." });
  const code = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + 300000);
  await withLockedUser(req.userId, async (tx, user) => {
    await hasConsent(tx, user.id);
    if (
      !/^[1-9]\d{7,14}$/.test(canonical(user.phone)) ||
      !(await tx.consumerPlan.findUnique({ where: { userId: user.id } }))
    )
      throw Object.assign(
        new Error(
          "Finish your plan and check your account phone number first.",
        ),
        { status: 409 },
      );
    const existing = await tx.consumerWhatsAppLink.findUnique({
      where: { userId: user.id },
    });
    if (existing?.linkedAt && +existing.linkedAt + lifetime > Date.now())
      throw Object.assign(new Error("Disconnect before pairing again."), {
        status: 409,
      });
    // Replace a pending or expired challenge atomically. A separate revocation
    // in this transaction would share the new consent's database timestamp.
    await tx.consumerWhatsAppLink.deleteMany({ where: { userId: user.id } });
    await tx.consumerWhatsAppLink.create({
      data: { userId: user.id, challenge: digest(code), expiresAt },
    });
    await tx.consumerConsent.create({
      data: { userId: user.id, purpose, version, accepted: true },
    });
  });
  res.json({ code, expiresAt });
});
whatsappRoutes.delete("/", async (req, res) => {
  if (!config()) return res.status(503).json({ message: "WhatsApp is unavailable." });
  await withLockedUser(req.userId, (tx) => disconnect(tx, req.userId));
  res.json({ ok: true });
});

export function parseExpense(text: string) {
  const match =
    /^spent +(?:₦|NGN *)?([0-9]{1,11})(?:\.(\d{1,2}))? +([a-z]+) +(.{1,80})$/iu.exec(
      text,
    );
  if (!match) return null;
  const amount =
    Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
  const category = match[3].toLowerCase(),
    label = match[4].trim();
  if (
    !amount ||
    amount > MAX_MONEY ||
    !CATEGORIES.some((c) => c.id === category) ||
    !label ||
    label.length > 80 ||
    /[\p{Cc}\p{Cf}]/u.test(label) ||
    /\d(?:[ -]?\d){9,}/.test(label)
  )
    return null;
  return { amount, category, label };
}
type Incoming = {
  id: string;
  from: string;
  timestamp: string;
  type: string;
  text?: { body?: string };
};
async function receive(cfg: Config, m: Incoming) {
  if (
    !m ||
    m.type !== "text" ||
    typeof m.from !== "string" ||
    !/^[1-9]\d{7,14}$/.test(m.from) ||
    typeof m.id !== "string" ||
    !m.id.length ||
    m.id.length > 512 ||
    typeof m.text?.body !== "string" ||
    m.text.body.length > 160 ||
    typeof m.timestamp !== "string" ||
    !/^\d{10}$/.test(m.timestamp)
  )
    return;
  const sent = Number(m.timestamp) * 1000;
  const text = m.text.body.trim();
  if (
    sent > Date.now() + 30000 ||
    (text.toUpperCase() !== "STOP" && sent < Date.now() - 600000)
  )
    return;
  const link = /^LINK ([\w-]{32})$/.exec(text);
  const senderHash = senderId(cfg, m.from);
  const where = link ? { challenge: digest(link[1]) } : { senderHash };
  const current = await prisma.consumerWhatsAppLink.findUnique({
    where,
    select: { userId: true },
  });
  if (!current) return;
  // A previous participant can still revoke a link after the pilot changes.
  if (cfg.pilotId && current.userId !== cfg.pilotId && text.toUpperCase() !== "STOP")
    return;
  const reply = await withLockedUser(current.userId, async (tx, user) => {
    const row = await tx.consumerWhatsAppLink.findUnique({ where });
    if (!row || row.userId !== user.id || canonical(user.phone) !== m.from)
      return;
    if (!link && (!row.linkedAt || sent < +row.linkedAt)) return;
    if (!link && text.toUpperCase() === "STOP") {
      await disconnect(tx, user.id);
      return "WhatsApp expense logging disconnected.";
    }
    await hasConsent(tx, user.id);
    const consent = await tx.consumerConsent.findFirst({
      where: { userId: user.id, purpose },
      orderBy: { createdAt: "desc" },
    });
    if (!consent?.accepted || consent.version !== version) return;
    if (link) {
      if (!row.expiresAt || +row.expiresAt <= Date.now()) return;
      await tx.consumerWhatsAppLink.update({
        where: { userId: user.id },
        data: {
          challenge: null,
          expiresAt: null,
          senderHash,
          linkedAt: new Date(sent),
        },
      });
      return "Connected for 30 days. If you did not start this in your own JOSEPH account, send STOP now. Example: SPENT 2500 food Lunch. Never send PINs, passwords or bank alerts.";
    }
    if (+row.linkedAt + lifetime <= Date.now()) return;
    const expense = parseExpense(text);
    if (!expense) return;
    const saved = await recordPurchase(tx, user.id, {
      ...expense,
      occurredOn: nigeriaDate(new Date(sent)),
      requestId: "wa:" + digest(m.id),
    });
    if (!saved || (row.lastReplyAt && +row.lastReplyAt > Date.now() - 5000))
      return;
    await tx.consumerWhatsAppLink.update({
      where: { userId: user.id },
      data: { lastReplyAt: new Date() },
    });
    return "Purchase recorded. Refresh Track to review or remove it. Send STOP to disconnect.";
  }).catch((e) => {
    if (e.code === "P2002" || e.status === 409 || e.code === "UNAUTHORIZED")
      return undefined;
    throw e;
  });
  if (reply) {
    // Acknowledgements are best effort. Never retry a financial write for delivery errors.
    try {
      const response = await fetch(
        "https://graph.facebook.com/" +
          cfg.graph +
          "/" +
          cfg.phoneId +
          "/messages",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + cfg.token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: m.from,
            type: "text",
            text: { body: reply, preview_url: false },
          }),
          redirect: "error",
          signal: AbortSignal.timeout(3000),
        },
      );
      if (!response.ok)
        console.warn("WhatsApp acknowledgement rejected", response.status);
    } catch {
      console.warn("WhatsApp acknowledgement unavailable");
    }
  }
}

export const whatsappWebhook = Router();
whatsappWebhook.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
whatsappWebhook.get("/", (req, res) => {
  const verify = verificationToken();
  if (!verify) return res.sendStatus(404);
  const challenge = req.query["hub.challenge"],
    token = req.query["hub.verify_token"];
  if (
    req.query["hub.mode"] !== "subscribe" ||
    typeof token !== "string" ||
    !equal(token, verify) ||
    typeof challenge !== "string" ||
    !/^\d{1,100}$/.test(challenge)
  )
    return res.sendStatus(403);
  res.type("text/plain").send(challenge);
});
whatsappWebhook.post(
  "/",
  express.raw({ type: "application/json", limit: "128kb", inflate: false }),
  async (req, res) => {
    const cfg = config();
    const secret = process.env.WHATSAPP_ENABLED === "webhook-test"
      ? signingSecret()
      : cfg?.secret;
    if (!secret) return res.sendStatus(404);
    if (!Buffer.isBuffer(req.body)) return res.sendStatus(415);
    const signature = req.get("x-hub-signature-256") || "";
    const expected = createHmac("sha256", secret).update(req.body).digest();
    if (
      !/^sha256=[\da-f]{64}$/.test(signature) ||
      !timingSafeEqual(Buffer.from(signature.slice(7), "hex"), expected)
    )
      return res.sendStatus(403);
    let payload;
    try {
      payload = JSON.parse(req.body.toString("utf8"));
    } catch {
      return res.sendStatus(400);
    }
    if (
      payload?.object !== "whatsapp_business_account" ||
      !Array.isArray(payload.entry)
    )
      return res.sendStatus(400);
    // Dashboard tests check delivery only. Never pair, record or reply to a sample.
    if (!cfg) return res.sendStatus(200);
    for (const entry of payload.entry) {
      if (entry?.id !== cfg.accountId || !Array.isArray(entry.changes))
        continue;
      for (const change of entry.changes) {
        const value = change?.value;
        if (
          change?.field !== "messages" ||
          value?.messaging_product !== "whatsapp" ||
          value?.metadata?.phone_number_id !== cfg.phoneId ||
          !Array.isArray(value.messages)
        )
          continue;
        for (const message of value.messages) await receive(cfg, message);
      }
    }
    res.sendStatus(200);
  },
);

// SR
