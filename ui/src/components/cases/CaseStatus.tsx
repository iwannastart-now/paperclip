import { t, useTranslation } from "@/i18n";
import type { CaseStatus as CaseStatusValue } from "@/api/cases";
import { StatusBadge } from "@/components/StatusBadge";

export const CASE_STATUS_LABELS: Record<CaseStatusValue, string> = {
  get draft() { return t("cases.common.draft"); },
  get in_progress() { return t("cases.common.inProgress"); },
  get in_review() { return t("cases.common.inReview"); },
  get approved() { return t("cases.common.approved"); },
  get done() { return t("cases.common.done"); },
  get cancelled() { return t("cases.common.cancelled"); },
};

export function CaseStatus({ status, className }: { status: CaseStatusValue; className?: string }) {
  useTranslation();
  return <StatusBadge status={status} label={CASE_STATUS_LABELS[status]} className={className} />;
}
