import { t } from "@/i18n";
export function runCancellationLabel(input: { grokWork?: boolean; isFailed: boolean; isPending: boolean }): string {
  if (input.grokWork) return input.isPending ? t("issues.detail.stoppingPaperclipWork") : t("connections.grok.stopPaperclipWork");
  if (input.isFailed) return input.isPending ? t("issues.thread.stoppingEllipsis") : t("issues.thread.stop");
  return input.isPending ? t("issues.monitor.cancelling") : t("common.cancel");
}
