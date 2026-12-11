import { describe, expect, it } from 'vitest';
import { createDailyBudget } from './budget.js';

describe('createDailyBudget', () => {
  it('spends up to the limit, then refuses until the next UTC day', () => {
    let t = Date.parse('2026-12-11T23:59:58Z');
    const budget = createDailyBudget(3, () => t);
    expect([budget.take(), budget.take(), budget.take(), budget.take()]).toEqual([
      true,
      true,
      true,
      false,
    ]);
    t = Date.parse('2026-12-12T00:00:01Z');
    expect(budget.take()).toBe(true);
  });

  it('refuses an amount larger than what is left without spending any of it', () => {
    const budget = createDailyBudget(10, () => 0);
    expect(budget.take(8)).toBe(true);
    expect(budget.take(3)).toBe(false);
    expect(budget.take(2)).toBe(true);
    expect(budget.take(0.5)).toBe(false);
  });

  it('a limit of 0 refuses everything', () => {
    expect(createDailyBudget(0).take()).toBe(false);
  });
});
