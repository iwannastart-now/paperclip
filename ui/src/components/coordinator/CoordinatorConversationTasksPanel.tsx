import { t, useTranslation } from "@/i18n";
import { useQueryView } from "@/components/QueryView";
import { useMemo, useState } from "react";
import { useCoordinatorChatTaskHandoffs } from "./CoordinatorChatTaskHandoffs";
import { CoordinatorCreatedTaskLink } from "./CoordinatorTaskCommitment";
import { ToolbarSearch } from "@/components/ToolbarSearch";
import { NativeSelect } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

/** The task list is source-conversation scoped, independent of reassignment. */
export function CoordinatorConversationTasksPanel({ conversationIssueId }: { conversationIssueId: string }) {
  const { t } = useTranslation();
  const tasks = useCoordinatorChatTaskHandoffs(conversationIssueId);
  const tasksView = useQueryView(tasks);
  const waiting = ["loading", "reconnecting"].includes(tasksView.kind);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return tasks.handoffs.filter(task => (!status || task.status === status) && (!needle || `${task.identifier ?? ""} ${task.title}`.toLocaleLowerCase().includes(needle)))
      .sort((a, b) => sort === "title" ? a.title.localeCompare(b.title) : (sort === "oldest" ? 1 : -1) * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
  }, [tasks.handoffs, query, status, sort]);
  return <section className="space-y-4" aria-label={t("coordinator.ui.tasksFromThisConversation")}>
    <div className="space-y-1"><h2 className="text-lg font-medium">{t("activity.auditMore.tasks")}</h2><p className="text-sm text-muted-foreground">{t("coordinator.ui.createdFromThisConversation")}</p></div>
    <ToolbarSearch query={query} onQueryChange={setQuery} label={t("coordinator.ui.searchConversationTasks")} placeholder={t("coordinator.ui.searchTasksOrIDs")} />
    <div className="flex flex-wrap gap-2">
      <NativeSelect value={status} onChange={event => setStatus(event.target.value)} aria-label={t("coordinator.ui.filterConversationTasksByStatus")} className="w-auto"><option value="">{t("cases.list.allStatuses")}</option><option value="todo">{t("coordinator.ui.readyToStart")}</option><option value="in_progress">{t("coordinator.ui.inProgress")}</option><option value="in_review">{t("coordinator.ui.needsReview")}</option><option value="blocked">{t("coordinator.ui.blocked")}</option><option value="done">{t("common.done")}</option><option value="cancelled">{t("common.errorCopy.cancelled")}</option></NativeSelect>
      <NativeSelect value={sort} onChange={event => setSort(event.target.value)} aria-label={t("coordinator.ui.sortConversationTasks")} className="w-auto"><option value="newest">{t("decisions.labels.newestFirst")}</option><option value="oldest">{t("decisions.labels.oldestFirst")}</option><option value="title">{t("coordinator.ui.title")}</option></NativeSelect>
    </div>
    {waiting && <p role="status" className="text-sm text-muted-foreground">{t("agents.workPanels.loadingTasks")}</p>}
    {(tasksView.kind === "error") && <div role="alert" className="space-y-2"><p className="text-sm">{t("coordinator.ui.tasksCouldnTLoad")}</p><Button variant="outline" onClick={() => void tasks.refetch()}>{t("common.query.retry")}</Button></div>}
    <div className="space-y-3">{visible.map(task => <div key={task.id} className="overflow-hidden rounded-xl border border-border bg-card"><CoordinatorCreatedTaskLink task={task} /></div>)}</div>
    {!waiting && !(tasksView.kind === "error") && !visible.length && <p className="py-4 text-sm text-muted-foreground">{query || status ? t("coordinator.ui.noLoadedTasksMatchTheseFilters") : t("coordinator.ui.tasksCreatedFromThisConversationWillAppearHere")}</p>}
    {tasks.hasNextPage && <Button variant="outline" disabled={tasks.isFetchingNextPage} onClick={() => void tasks.fetchNextPage()}>{tasks.isFetchingNextPage ? t("coordinator.ui.loading") : t("coordinator.ui.loadMoreTasks")}</Button>}
  </section>;
}
