import { t } from "@/i18n";
/**
 * "Updated 4:05 PM" · "Updated Yesterday" · "Updated Monday" · "Updated Jan 23"
 * — the mock's four forms. The fixtures live in late September 2026, so the
 * lab's clock is pinned there; the product would use the real clock.
 */
export const LAB_NOW = new Date("2026-09-28T18:00:00");

const DAY = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export function updatedLabel(iso: string, now: Date = LAB_NOW): string {
  const date = new Date(iso);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY);
  if (days <= 0) return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (days === 1) return t("artifactLab.yesterday");
  if (days < 7) return date.toLocaleDateString("en-US", { weekday: "long" });
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const countLabel = (count: number) => t("artifactLab.artifactCountTitle", { count });

/** The side panel's form: t("artifactLab.today") · t("artifactLab.yesterday") · "2D ago" · "July 23". */
export function panelDateLabel(iso: string, now: Date = LAB_NOW): string {
  const date = new Date(iso);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY);
  if (days <= 0) return t("artifactLab.today");
  if (days === 1) return t("artifactLab.yesterday");
  if (days < 7) return t("artifactLab.dynamic.value0DAgo", { value0: days });
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}
