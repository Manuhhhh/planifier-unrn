const KEY = "planifier-unrn:recent-careers";
const MAX = 3;

/** Ids of the careers last chosen for a new plan, newest first. */
export function readRecentCareers(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(Number.isInteger).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function rememberCareer(id: number): void {
  const recent = [id, ...readRecentCareers().filter((entry) => entry !== id)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(recent));
  } catch {
    // Storage can be unavailable (private mode, quota); the list is only a shortcut.
  }
}
