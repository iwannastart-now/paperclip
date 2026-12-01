import { t } from "@/i18n";
import { safeWorkspaceRestorePath } from "@paperclipai/shared";

export function workspaceRestoreMarkerDetail(input: {
  result: Record<string, unknown> | null | undefined;
  savedPlan: boolean;
  hasResponse: boolean;
}): string {
  const parts = [input.savedPlan
    ? t("remainingUi.workspaceRestoreFailedAfterThePlanWasSavedTheSavedPlanIsAvailable")
    : t("remainingUi.workspaceRestoreFailed")];
  parts.push(t("remainingUi.workspaceFilesNeedRecovery"));
  if (!input.hasResponse && input.result?.finalResponseRecorded === false) {
    parts.push(t("remainingUi.noFinalResponseWasRecorded"));
  }
  const relativePath = safeWorkspaceRestorePath(input.result?.workspaceRestorePath);
  if (relativePath) parts.push(t("lastDynamic.text54", { value0: relativePath }));
  return parts.join(" ");
}
