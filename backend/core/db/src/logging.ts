import type { Prisma } from "@prisma/client";

export function getDatabaseLogLevels(): Prisma.LogLevel[] {
  // Prisma error text can contain query arguments. Keep production customer data out of stdout.
  if (process.env.NODE_ENV === "production") return [];
  return process.env.DB_LOG_QUERIES === "true"
    ? ["query", "error", "warn"]
    : ["error"];
}
// SR
