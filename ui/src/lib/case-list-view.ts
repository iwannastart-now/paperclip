import type { CaseGroupBy, CaseSortField } from "@/api/cases";

export const CASE_COLUMNS = [
  ["identifier", "cases.columns.identifier"], ["type", "cases.columns.type"], ["project", "cases.columns.project"],
  ["phase", "cases.columns.phase"], ["assignee", "cases.columns.agent"], ["status", "cases.columns.status"], ["updated", "cases.columns.updated"],
] as const;
export type CaseColumn = typeof CASE_COLUMNS[number][0];
export const DEFAULT_CASE_COLUMNS: CaseColumn[] = ["identifier", "type", "project", "phase", "assignee", "status"];
export const CASE_SORT_OPTIONS: ReadonlyArray<readonly [CaseSortField, string]> = [
  ["updated", "cases.columns.updated"], ["created", "cases.columns.created"], ["title", "cases.columns.title"], ["status", "cases.columns.status"], ["type", "cases.columns.type"],
];
export const CASE_GROUP_OPTIONS: ReadonlyArray<readonly [CaseGroupBy, string]> = [
  ["none", "cases.columns.none"], ["status", "cases.columns.status"], ["type", "cases.columns.type"], ["project", "cases.columns.project"],
];

export function caseListView(params: URLSearchParams) {
  const sort = params.get("sort");
  const group = params.get("group");
  const selected = params.get("columns");
  const columns = selected === null ? DEFAULT_CASE_COLUMNS
    : CASE_COLUMNS.map(([key]) => key).filter(key => selected.split(",").includes(key));
  return {
    columns,
    sortField: CASE_SORT_OPTIONS.find(([key]) => key === sort)?.[0] ?? "updated",
    sortDir: params.get("dir") === "asc" ? "asc" as const : "desc" as const,
    groupBy: CASE_GROUP_OPTIONS.find(([key]) => key === group)?.[0] ?? "none",
  };
}
