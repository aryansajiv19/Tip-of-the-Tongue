// A spending cap shared by every connection, reset each UTC day. A public link runs on the owner's
// keys, so the per-session caps are not enough: many visitors, or one tab left open, add up.
export function createDailyBudget(limit: number, now: () => number = Date.now) {
  let day = '';
  let used = 0;
  return {
    // Spends `amount` if it fits in what is left today; false once the day's budget is gone.
    take(amount = 1): boolean {
      const today = new Date(now()).toISOString().slice(0, 10);
      if (today !== day) {
        day = today;
        used = 0;
      }
      if (used + amount > limit) return false;
      used += amount;
      return true;
    },
  };
}

export type DailyBudget = ReturnType<typeof createDailyBudget>;
