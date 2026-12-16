import type { Prisma } from "@prisma/client";
import { MAX_MONEY, nigeriaDate } from "./engine";
import { reconcileTrackXp } from "./progress";

// Caller holds the user lock and has verified planning consent.
export async function recordPurchase(
  tx: Prisma.TransactionClient,
  userId: string,
  body: {
    requestId: string;
    label: string;
    amount: number;
    occurredOn: string;
    category: string;
  },
) {
  const existing = await tx.consumerPurchase.findUnique({
    where: {
      userId_requestId: { userId: userId, requestId: body.requestId },
    },
  });
  if (existing) {
    if (body.requestId.startsWith("wa:")) return null;
    if (
      existing.deletedAt !== null ||
      existing.category !== body.category ||
      existing.label !== body.label ||
      existing.amount !== BigInt(body.amount) ||
      existing.occurredOn !== body.occurredOn
    )
      throw Object.assign(
        new Error("This purchase request was already used. Start a new entry."),
        { status: 409 },
      );
    return existing;
  }
  const totals = await tx.consumerPurchase.aggregate({
    where: { userId: userId, deletedAt: null },
    _count: true,
    _sum: { amount: true },
  });
  if (
    totals._count >= 10000 ||
    (totals._sum.amount ?? 0n) + BigInt(body.amount) > BigInt(MAX_MONEY)
  )
    throw Object.assign(
      new Error(
        "Your purchase history has reached its supported limit. Export your records before removing older entries.",
      ),
      { status: 409 },
    );
  const now = new Date();
  const duplicate = await tx.consumerPurchase.findFirst({
    where: {
      userId: userId,
      amount: BigInt(body.amount),
      createdAt: { gte: new Date(now.getTime() - 60000) },
    },
    select: { id: true },
  });
  const purchase = await tx.consumerPurchase.create({
    data: {
      ...body,
      amount: BigInt(body.amount),
      userId: userId,
      createdAt: now,
      xpEligible:
        !duplicate &&
        body.category !== "uncategorized" &&
        body.occurredOn === nigeriaDate(now),
    },
  });
  await reconcileTrackXp(tx, userId);
  return purchase;
}

// SR
