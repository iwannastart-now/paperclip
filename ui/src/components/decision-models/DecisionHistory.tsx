import { Trans } from "react-i18next";
import { t, useTranslation } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import type { DecisionHistoryEntry } from "@paperclipai/shared";
import { decisionModelsApi } from "@/api/decision-models";
import { Link } from "@/lib/router";
import { formatDateTime, formatTokens, formatDetailedCents } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function DecisionHistoryTable({ entries, fastResponse = false, fastResponsesEnabled = true }: { entries: (DecisionHistoryEntry & { publicationStatus?: string; connectionName?: string | null })[]; fastResponse?: boolean; fastResponsesEnabled?: boolean }) {
  const { t } = useTranslation();
  if (!entries.length) return <p className="text-sm text-muted-foreground"><Trans i18nKey="decisionModels.history.configureTest" values={{ value0: fastResponse ? t("decisionModels.history.noFastResponsesInThisPeriod") : t("decisionModels.history.noDecisionRequestsInThisPeriod"), value1: fastResponse ? fastResponsesEnabled ? t("decisionModels.history.configureFastResponse") : t("decisionModels.history.enableExperimentalFastResponses") : t("decisionModels.history.configureADecisionModel") }} components={[<Link to={fastResponse && !fastResponsesEnabled ? "/company/settings/instance/experimental" : "/company/settings/connections"} className="underline underline-offset-4" />]} /></p>;
  return <div className="space-y-3">
    <p className="text-xs text-muted-foreground">{t("decisionModels.history.recentRequestsInputsAreNotRetained")}</p>
    <div className="overflow-x-auto"><table className="w-full text-sm" aria-label={fastResponse ? t("decisionModels.history.fastResponses") : t("decisionModels.history.decisionRequests")}>
      <thead><tr className="border-b border-border text-muted-foreground">{[t("decisionModels.history.whenFeature"), t("decisionModels.history.responsible"), t("decisionModels.history.task"), ...(fastResponse ? [t("decisionModels.history.connection")] : []), t("decisionModels.history.model"), t("decisionModels.history.status"), t("decisionModels.history.duration"), t("decisionModels.history.tokensInOut"), t("decisionModels.history.cost")].map(label => <th key={label} className="px-3 py-2 text-left font-medium">{label}</th>)}</tr></thead>
      <tbody>{entries.map(row => <tr key={row.id} className="border-b border-border last:border-0">
        <td className="px-3 py-3"><div className="whitespace-nowrap">{formatDateTime(row.startedAt)}</div><div className="text-xs text-muted-foreground">{row.feature === "settings.test" ? t("decisionModels.history.setupTest") : row.feature}</div></td>
        <td className="px-3 py-3">{row.actorType === "system" ? t("decisionModels.history.paperclipServices") : row.userName ?? (row.responsibleUserId === "local-board" ? t("decisionModels.history.board") : t("decisionModels.history.formerUser"))}</td>
        <td className="px-3 py-3">{row.issueId ? <Link className="underline underline-offset-4" to={`/issues/${row.issueIdentifier ?? row.issueId}`}>{row.issueIdentifier ?? t("decisionModels.history.viewTask")}</Link> : "—"}</td>
        {fastResponse && <td className="px-3 py-3">{row.connectionName ?? (row.connectionId ? t("decisionModels.history.removedConnection") : "—")}</td>}
        <td className="px-3 py-3 font-mono text-xs">{row.model}</td>
        <td className="px-3 py-3"><div>{row.status === "succeeded" ? t("decisionModels.history.succeeded") : row.status === "running" ? t("decisionModels.history.running") : row.status === "unknown" ? t("decisionModels.history.unresolved") : row.status === "skipped" ? t("decisionModels.history.skipped") : row.status === "pending" ? t("decisionModels.history.pending") : t("decisionModels.history.failed")}</div>{row.publicationStatus && <div className="text-xs text-muted-foreground">{row.publicationStatus}</div>}{row.errorCode && <div className="text-xs text-muted-foreground">{row.errorCode.replaceAll("_", " ")}</div>}</td>
        <td className="px-3 py-3 font-mono">{row.durationMs === null ? "—" : `${(row.durationMs / 1000).toFixed(1)}s`}</td>
        <td className="whitespace-nowrap px-3 py-3 font-mono">{row.inputTokens === null ? "—" : formatTokens(row.inputTokens)} / {row.outputTokens === null ? "—" : formatTokens(row.outputTokens)}</td>
        <td className="px-3 py-3 font-mono"><div>{row.costCents === null ? t("decisionModels.history.unknown") : formatDetailedCents(row.costCents)}</div>{row.costStatus !== "unpriced" && row.costStatus && <span className="text-xs text-muted-foreground">{row.costStatus === "estimated" ? t("decisionModels.history.estimated") : t("decisionModels.history.reported")}</span>}</td>
      </tr>)}</tbody>
    </table></div>
  </div>;
}
export function DecisionHistory({ companyId, from, to }: { companyId: string; from?: string | null; to?: string | null }) {
  const { t } = useTranslation();
  const query = useQuery({ queryKey: ["decision-history", companyId, from, to], queryFn: () => decisionModelsApi.history(companyId, from, to), refetchInterval: q => q.state.data?.some(row => row.status === "running") ? 5000 : false });
  if (query.isPending) return <p className="text-sm text-muted-foreground">{t("decisionModels.history.loadingDecisionRequests")}</p>;
  if (query.error) return <div role="alert" className="space-y-2"><p className="text-sm text-destructive">{t("decisionModels.history.couldNotLoadDecisionRequests")}</p><Button variant="outline" onClick={() => void query.refetch()}>{t("decisionModels.history.tryAgain")}</Button></div>;
  return <DecisionHistoryTable entries={query.data ?? []} />;
}
