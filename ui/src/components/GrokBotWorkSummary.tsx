import { t, useTranslation } from "@/i18n";
import { describeError } from "@/api/errors";
import { useQuery } from "@tanstack/react-query";
import { grokBotApi } from "@/api/grokBot";
import { Link } from "@/lib/router";
/** Reports observed Paperclip activity; this is not a provider availability indicator. */
export function GrokBotWorkSummary({ companyId, agentId }: { companyId: string; agentId: string }) {
  const { t } = useTranslation();
  const state = useQuery({ queryKey: ["grok-binding", companyId, agentId], queryFn: ({ signal }) => grokBotApi.connection(companyId, agentId, signal), refetchInterval: 10000 });
  const data = state.data, binding = data?.binding, routine = binding?.routine;
  return <div className="space-y-2 text-sm">
    {state.error && <p role="alert" className="text-destructive">{t("grokSummary.connectionStatusCouldNotBeRefreshed")} {describeError(state.error).body}</p>}
    <p>{data?.recoveryNeeded ? t("grokSummary.recoveryNeeded") : binding?.assignment?.status === "offered" ? t("grokSummary.awaitingAcknowledgement") : binding?.assignment ? t("grokSummary.workingInGrokBot") : routine?.verified ? t("grokSummary.noActivePaperclipWorkSession") : t("grokSummary.connectionSetupIncomplete")}</p>
    {data?.currentTask && <Link className="underline" to={`/issues/${data.currentTask.id}`}>{data.currentTask.identifier}: {data.currentTask.title}</Link>}
    <p className="text-muted-foreground">{t("grokSummary.queuedTasks")} {data?.queuedTaskCount ?? t("grokSummary.checking")}</p>
    <p className="text-muted-foreground">{t("grokSummary.lastContact")} {routine?.lastContactAt ? new Date(routine.lastContactAt).toLocaleString() : t("grokSummary.notObserved")}</p>
    <p className="text-xs text-muted-foreground">{t("grokSummary.showsPaperclipReportedActivityOpenTheGrokBotDesktopAppToInspectTheBotSCompleteActivity")}</p>
  </div>;
}
