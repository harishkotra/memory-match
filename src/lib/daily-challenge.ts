export function getDailyChallengeSeed(): string {
  const today = new Date();
  return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
}

export function getDailyChallengeTheme(): string {
  const seed = getDailyChallengeSeed();
  return `unique daily memory challenge for ${seed} — invent a fresh, creative theme never seen before`;
}

export function isDailyChallengeCompleted(): boolean {
  if (typeof window === "undefined") return false;
  const completed = localStorage.getItem("mm-daily-completed");
  return completed === getDailyChallengeSeed();
}

export function markDailyChallengeCompleted(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("mm-daily-completed", getDailyChallengeSeed());
}