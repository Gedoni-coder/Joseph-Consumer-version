import type { Prisma } from "@prisma/client";
export const consentVersion = "manual-planning-2026-10-16";
export async function hasConsent(tx: Prisma.TransactionClient, userId: string) {
  const consent = await tx.consumerConsent.findFirst({
    where: { userId, purpose: "manual-planning" },
    orderBy: { createdAt: "desc" },
  });
  if (!consent?.accepted || consent.version !== consentVersion)
    throw Object.assign(
      new Error("Review and accept the planning consent first."),
      { status: 409 },
    );
}

// SR
