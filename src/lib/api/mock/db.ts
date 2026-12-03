/**
 * In-memory "server" state for the mock API. It lives as long as the JS
 * process: a reload starts from the seed again. Changing the data scenario on
 * the dev screen reseeds it.
 */
import type { User } from "@/contracts/auth";
import type { Expense } from "@/contracts/expense";
import { getScenario, subscribeScenario } from "@/lib/dev/scenario";

import { buildSeed, MOCK_PASSWORD } from "./seed";

type Account = { user: User; password: string };

export type MockDb = {
  account: Account | null;
  budgets: Map<string, number>;
  expenses: Expense[];
  /** Access tokens issued since the process started. */
  accessTokens: Set<string>;
  nextId: number;
};

function fromSeed(): MockDb {
  const seed = buildSeed(getScenario().data);
  return {
    account: { user: seed.user, password: MOCK_PASSWORD },
    budgets: seed.budgets,
    expenses: seed.expenses,
    accessTokens: new Set(),
    nextId: 1,
  };
}

export const db: MockDb = fromSeed();

/** Puts the seed back, keeping issued tokens so the signed-in session survives. */
export function resetDb(): void {
  const fresh = fromSeed();
  db.account = fresh.account;
  db.budgets = fresh.budgets;
  db.expenses = fresh.expenses;
}

subscribeScenario((next, previous) => {
  if (next.data !== previous.data) resetDb();
});

export function newId(prefix: string): string {
  db.nextId += 1;
  return `${prefix}_${Date.now().toString(36)}${db.nextId}`;
}
