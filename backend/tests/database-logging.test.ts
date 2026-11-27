import { afterEach, describe, expect, it, vi } from "vitest";
import { getDatabaseLogLevels } from "../core/db/src/logging";

afterEach(() => vi.unstubAllEnvs());
describe("database diagnostic privacy", () => {
  it("blocks query and error payload logging in production even if debugging was accidentally enabled", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DB_LOG_QUERIES", "true");
    expect(getDatabaseLogLevels()).toEqual([]);
  });
  it("keeps explicit diagnostics available for isolated development", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("DB_LOG_QUERIES", "true");
    expect(getDatabaseLogLevels()).toEqual(["query", "error", "warn"]);
  });
});
// SR
