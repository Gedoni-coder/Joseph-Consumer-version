import { useEffect, useState } from "react";
import { api } from "./api";
import { ErrorMessage } from "./components";
import { CATEGORIES } from "../../backend/src/consumer/progress-rules";

type Status = {
  enabled: boolean;
  version: string;
  number: string;
  linked: boolean;
  pending: boolean;
  until: string | null;
};
type Challenge = { code: string; expiresAt: string };

export function WhatsAppExpenses({
  phone,
  refreshKey,
}: {
  phone: string;
  refreshKey: number;
}) {
  const [status, setStatus] = useState<Status | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    api<Status>("/whatsapp")
      .then((value) => {
        if (active) {
          setStatus(value);
          if (!value.pending) setChallenge(null);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [refreshKey]);
  if (!status?.enabled) return null;
  const url = "https://wa.me/" + status.number;
  async function change(action: "link" | "disconnect" | "check") {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (action === "link") {
        setChallenge(
          await api<Challenge>("/whatsapp/link", "POST", {
            accepted: true,
            version: status!.version,
          }),
        );
      } else if (action === "disconnect") {
        await api("/whatsapp", "DELETE", {});
        setChallenge(null);
      }
      const next = await api<Status>("/whatsapp");
      setStatus(next);
      if (!next.pending) setChallenge(null);
      if (action === "check" && !next.linked)
        setMessage(
          next.pending
            ? "Waiting for your pairing message. Send it from the number on your account."
            : "Pairing expired or cancelled. Start again to connect.",
        );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel whatsapp-expenses" aria-label="WhatsApp expenses">
      <p className="eyebrow">QUICK ENTRY</p>
      <h2>Record purchases on WhatsApp</h2>
      {status.linked ? (
        <>
          <p>
            Connected until{" "}
            {new Date(status.until!).toLocaleDateString("en-GB")}. Send a
            message like <strong>SPENT 2500 food Lunch</strong> for a ₦2,500
            purchase. Refresh Track to see it. Your balance stays unchanged.
          </p>
          <p className="note">
            Use one of these category names:{" "}
            {CATEGORIES.map((c) => c.id).join(", ")}. Only correctly formatted
            purchases are saved. Check Track before resending. Send STOP to
            disconnect.
          </p>
          <a
            className="button small"
            href={url}
            rel="noreferrer"
            target="_blank"
          >
            Open WhatsApp
          </a>
        </>
      ) : status.pending || challenge ? (
        <>
          <p>
            Send the pairing message from your WhatsApp number ending in{" "}
            {phone.slice(-4)} within five minutes. Return here to check the
            connection. Never forward the link.
          </p>
          {challenge && (
            <a
              className="button small"
              href={
                url + "?text=" + encodeURIComponent("LINK " + challenge.code)
              }
              rel="noreferrer"
              target="_blank"
            >
              Send pairing message
            </a>
          )}
          <button
            type="button"
            className="text-button"
            disabled={busy}
            onClick={() => change("check")}
          >
            Check connection
          </button>
        </>
      ) : (
        <details>
          <summary>Connect my WhatsApp number</summary>
          <p>
            For 30 days, messages in the SPENT format from your number ending in{" "}
            {phone.slice(-4)} will add purchases directly to Track. Meta
            processes your number and messages. JOSEPH stores a protected link
            identifier and the purchase details. Anyone with access to this
            WhatsApp account could log purchases.
          </p>
          <p>
            Never send bank alerts, account numbers, PINs or passwords.
            Disconnect here or send STOP at any time. Purchases already saved
            stay in Track.{" "}
            <a href="/privacy" target="_blank" rel="noreferrer">
              Privacy notice
            </a>
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void change("link");
            }}
          >
            <label className="checkbox">
              <input type="checkbox" required /> I agree to link this number and
              record expenses through WhatsApp.
            </label>
            <button className="button small" disabled={busy}>
              Start pairing
            </button>
          </form>
        </details>
      )}
      {(status.linked || status.pending || challenge) && (
        <button
          type="button"
          className="text-button danger"
          disabled={busy}
          onClick={() => change("disconnect")}
        >
          {status.linked ? "Disconnect WhatsApp" : "Cancel pairing"}
        </button>
      )}
      {message && <p role="status">{message}</p>}
      <ErrorMessage message={error} />
    </section>
  );
}

// SR
