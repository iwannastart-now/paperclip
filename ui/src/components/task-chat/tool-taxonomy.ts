import { t } from "@/i18n";
/**
 * Provider-neutral tool vocabulary shared by live status, transcript rows,
 * and canonical provider activity. Exact semantic tools get purpose-specific
 * copy; ACP kinds and normalized name prefixes cover future adapters.
 */
import {
  BookOpen,
  Brain,
  ChevronsLeftRightEllipsis,
  CircleHelp,
  Clock3,
  FilePenLine,
  Image,
  ListChecks,
  MessageSquareReply,
  Network,
  Search,
  SearchCode,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { McpIcon } from "./McpIcon";

/** Lucide icons and hand-rolled SVGs (the MCP logo) share this shape. */
export type ToolIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type ToolFamily =
  | "terminal"
  | "grep"
  | "search"
  | "read"
  | "edit"
  | "web"
  | "plan"
  | "question"
  | "agent"
  | "safety"
  | "image"
  | "wait"
  | "mcp"
  | "other";

export interface ToolTaxonomyEntry {
  family: ToolFamily;
  icon: ToolIcon;
  /** Progressive verb for the status pill, without the trailing ellipsis. */
  verbLabel: string;
}

export type ToolClassificationConfidence = "exact" | "kind" | "inferred" | "fallback" | "unnamed";

export interface ToolActivityPresentationInput {
  name?: string | null;
  transport?: string | null;
  namespace?: string | null;
  /** ACP kind or canonical operation. */
  operation?: string | null;
  target?: string | null;
  progress?: string | null;
}

export interface ToolSummaryGroup {
  key: string;
  singular: string;
  plural: string;
}

export interface ToolActivityPresentation {
  icon: ToolIcon;
  family: ToolFamily;
  runningLabel: string;
  completedLabel: string;
  failedLabel: string;
  interruptedLabel: string;
  displayName: string;
  sourceLabel?: string;
  technicalName?: string;
  confidence: ToolClassificationConfidence;
  summaryGroup: ToolSummaryGroup;
}

/** ACPX's placeholder title must never displace real lifecycle identity. */
const GENERIC_TOOL_NAMES = new Set(["tool", "tool call", "tool_call", "acp_tool"]);

export function isGenericToolName(name: string | undefined | null): boolean {
  const raw = (name ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s*\((?:pending|in[_ -]?progress|completed|failed|cancelled|canceled)\)$/, "");
  return !raw || GENERIC_TOOL_NAMES.has(raw);
}

interface McpIdentity {
  namespace: string;
  name: string;
}

export function mcpToolIdentity(name: string): McpIdentity | null {
  const doubleUnderscore = name.match(/^mcp__(.+?)__(.+)$/i);
  if (doubleUnderscore) return { namespace: doubleUnderscore[1], name: doubleUnderscore[2] };
  const dotted = name.match(/^mcp\.([^.]+)\.(.+)$/i);
  return dotted ? { namespace: dotted[1], name: dotted[2] } : null;
}

function identifierWords(value: string): string[] {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

function sentenceCase(words: readonly string[]): string {
  if (words.length === 0) return "";
  const text = words.map((word) => {
    if (["api", "id", "lsp", "mcp", "pr", "url"].includes(word)) return word.toUpperCase();
    return word;
  }).join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function humanizeToolName(name: string | undefined | null): string {
  const raw = (name ?? "").trim();
  if (isGenericToolName(raw)) return t("chatTools.unnamed");
  const mcp = mcpToolIdentity(raw);
  return sentenceCase(identifierWords(mcp?.name ?? raw));
}

/** Humanized MCP tool segment for both mcp__server__tool and mcp.server.tool. */
export function mcpToolSegment(name: string): string | null {
  const identity = mcpToolIdentity(name);
  return identity ? humanizeToolName(identity.name) : null;
}

type Action =
  | "read" | "list" | "search" | "fetch" | "open" | "update" | "create"
  | "delete" | "move" | "run" | "request" | "post" | "start" | "stop"
  | "wait" | "finish" | "block" | "think" | "switch" | "other";

interface ExactAction {
  action: Action;
  running?: string;
  completed?: string;
  group?: ToolSummaryGroup;
  family?: ToolFamily;
}

const group = (key: string, singular: string, plural: string): ToolSummaryGroup => ({ key, singular, plural });

const EXACT_ACTIONS: Record<string, ExactAction> = {
  bash: { action: "run" },
  terminal: { action: "run" },
  shell: { action: "run" },
  command: { action: "run" },
  run: { action: "run" },
  execute: { action: "run" },
  exec_command: { action: "run" },
  apply_patch: { action: "update", running: "chatTools.applyingAPatch", completed: "chatTools.appliedAPatch" },
  read: { action: "read", running: "chatTools.readingAFile", completed: "chatTools.readAFile" },
  write: { action: "update", running: "chatTools.writingAFile", completed: "chatTools.wroteAFile" },
  edit: { action: "update", running: "chatTools.editingAFile", completed: "chatTools.editedAFile" },
  notebook_read: { action: "read", running: "chatTools.readingANotebook", completed: "chatTools.readANotebook" },
  notebook_edit: { action: "update", running: "chatTools.editingANotebook", completed: "chatTools.editedANotebook" },
  glob: { action: "search", running: "chatTools.searchingFiles", completed: "chatTools.searchedFiles" },
  grep: { action: "search", running: "chatTools.searchingFileContents", completed: "chatTools.searchedFileContents", family: "grep" },
  tool_search: { action: "search", running: "chatTools.searchingAvailableTools", completed: "chatTools.searchedAvailableTools", group: group("tool_search", "chatTools.groups.toolSearch", "chatTools.groups.toolSearches") },
  web_search: { action: "search", running: "chatTools.searchingTheWeb", completed: "chatTools.searchedTheWeb", family: "web" },
  web_fetch: { action: "fetch", running: "chatTools.fetchingAWebPage", completed: "chatTools.fetchedAWebPage", family: "web" },
  todo_write: { action: "update", running: "chatTools.updatingTheTaskList", completed: "chatTools.updatedTheTaskList", family: "plan", group: group("task_operation", "chatTools.groups.taskOperation", "chatTools.groups.taskOperations") },
  task_create: { action: "create", running: "chatTools.creatingATask", completed: "chatTools.createdATask", family: "plan", group: group("task_operation", "chatTools.groups.taskOperation", "chatTools.groups.taskOperations") },
  task_update: { action: "update", running: "chatTools.updatingATask", completed: "chatTools.updatedATask", family: "plan", group: group("task_operation", "chatTools.groups.taskOperation", "chatTools.groups.taskOperations") },
  task_list: { action: "list", running: "chatTools.listingTasks", completed: "chatTools.listedTasks", family: "plan", group: group("task_operation", "chatTools.groups.taskOperation", "chatTools.groups.taskOperations") },
  task_get: { action: "read", running: "chatTools.readingATask", completed: "chatTools.readATask", family: "plan", group: group("task_operation", "chatTools.groups.taskOperation", "chatTools.groups.taskOperations") },
  enter_plan_mode: { action: "switch", running: "chatTools.enteringPlanMode", completed: "chatTools.enteredPlanMode", family: "plan" },
  exit_plan_mode: { action: "switch", running: "chatTools.leavingPlanMode", completed: "chatTools.leftPlanMode", family: "plan" },
  skill: { action: "read", running: "chatTools.loadingASkill", completed: "chatTools.loadedASkill" },
  ask_user_question: { action: "request", running: "chatTools.requestingInput", completed: "chatTools.requestedInput", family: "question" },
  request_human_input: { action: "request", running: "chatTools.requestingInput", completed: "chatTools.requestedInput", family: "question", group: group("task_operation", "chatTools.groups.taskOperation", "chatTools.groups.taskOperations") },
  agent: { action: "start", running: "chatTools.startingASubagent", completed: "chatTools.startedASubagent", family: "agent" },
  task: { action: "start", running: "chatTools.startingASubagent", completed: "chatTools.startedASubagent", family: "agent" },
  task_output: { action: "read", running: "chatTools.checkingSubagentProgress", completed: "chatTools.checkedSubagentProgress", family: "agent" },
  task_stop: { action: "stop", running: "chatTools.stoppingASubagent", completed: "chatTools.stoppedASubagent", family: "agent" },
  send_message: { action: "post", running: "chatTools.messagingASubagent", completed: "chatTools.messagedASubagent", family: "agent" },
  spawn_agent: { action: "start", running: "chatTools.startingASubagent", completed: "chatTools.startedASubagent", family: "agent" },
  wait_agent: { action: "wait", running: "chatTools.checkingSubagentProgress", completed: "chatTools.checkedSubagentProgress", family: "agent" },
  wait_threads: { action: "wait", running: "chatTools.checkingTaskProgress", completed: "chatTools.checkedTaskProgress", family: "agent" },
  interrupt_agent: { action: "stop", running: "chatTools.interruptingASubagent", completed: "chatTools.interruptedASubagent", family: "agent" },
  report_findings: { action: "post", running: "chatTools.reportingFindings", completed: "chatTools.reportedFindings", family: "safety" },
  guardian_review: { action: "think", running: "chatTools.reviewingSafety", completed: "chatTools.reviewedSafety", family: "safety" },
  lsp: { action: "read", running: "chatTools.inspectingCodeIntelligence", completed: "chatTools.inspectedCodeIntelligence" },
  compact_conversation: { action: "think", running: "chatTools.compactingContext", completed: "chatTools.compactedContext" },
  image_generation: { action: "create", running: "chatTools.generatingAnImage", completed: "chatTools.generatedAnImage", family: "image" },
  view_image: { action: "read", running: "chatTools.viewingAnImage", completed: "chatTools.viewedAnImage", family: "image" },
  multi_tool_use_parallel: { action: "run", running: "chatTools.runningToolsInParallel", completed: "chatTools.ranToolsInParallel" },
  get_task_context: { action: "read", running: "chatTools.readingTaskContext", completed: "chatTools.readTaskContext" },
  get_task_history: { action: "read", running: "chatTools.readingTaskHistory", completed: "chatTools.readTaskHistory" },
  list_documents: { action: "list", running: "chatTools.listingDocuments", completed: "chatTools.listedDocuments" },
  read_document: { action: "read", running: "chatTools.readingADocument", completed: "chatTools.readADocument" },
  list_document_revisions: { action: "list", running: "chatTools.listingDocumentRevisions", completed: "chatTools.listedDocumentRevisions" },
  report_progress: { action: "post", running: "chatTools.reportingProgress", completed: "chatTools.reportedProgress" },
  answer_status_question: { action: "post", running: "chatTools.answeringAStatusQuestion", completed: "chatTools.answeredAStatusQuestion" },
  write_document: { action: "update", running: "chatTools.writingADocument", completed: "chatTools.wroteADocument" },
  register_deliverable: { action: "create", running: "chatTools.registeringADeliverable", completed: "chatTools.registeredADeliverable" },
  finish_task: { action: "finish", running: "chatTools.reportingCompletion", completed: "chatTools.reportedCompletion" },
  paperclip_finish: { action: "finish", running: "chatTools.reportingCompletion", completed: "chatTools.reportedCompletion" },
  block_task: { action: "block", running: "chatTools.reportingABlocker", completed: "chatTools.reportedABlocker" },
  paperclip_block: { action: "block", running: "chatTools.reportingABlocker", completed: "chatTools.reportedABlocker" },
  request_review: { action: "request", running: "chatTools.requestingReview", completed: "chatTools.requestedReview" },
  list_agents: { action: "list", running: "chatTools.listingAgents", completed: "chatTools.listedAgents" },
  get_agent: { action: "read", running: "chatTools.readingAgentDetails", completed: "chatTools.readAgentDetails" },
  search_tasks: { action: "search", running: "chatTools.searchingTasks", completed: "chatTools.searchedTasks" },
  list_approvals: { action: "list", running: "chatTools.listingApprovals", completed: "chatTools.listedApprovals" },
  get_approval: { action: "read", running: "chatTools.readingAnApproval", completed: "chatTools.readAnApproval" },
  get_approval_context: { action: "read", running: "chatTools.readingApprovalContext", completed: "chatTools.readApprovalContext" },
  get_workspace_runtime: { action: "read", running: "chatTools.readingWorkspaceStatus", completed: "chatTools.readWorkspaceStatus" },
  control_workspace_service: { action: "run", running: "chatTools.controllingAWorkspaceService", completed: "chatTools.controlledAWorkspaceService" },
  set_dependencies: { action: "update", running: "chatTools.updatingTaskDependencies", completed: "chatTools.updatedTaskDependencies" },
  set_task_title: { action: "update", running: "chatTools.namingTheTask", completed: "chatTools.namedTheTask" },
  create_task: { action: "create", running: "chatTools.creatingATask", completed: "chatTools.createdATask" },
  request_approval: { action: "request", running: "chatTools.requestingApproval", completed: "chatTools.requestedApproval" },
  decide_approval: { action: "update", running: "chatTools.decidingAnApproval", completed: "chatTools.decidedAnApproval" },
  comment_on_approval: { action: "post", running: "chatTools.commentingOnAnApproval", completed: "chatTools.commentedOnAnApproval" },
  schedule_wake: { action: "create", running: "chatTools.schedulingAWakeUp", completed: "chatTools.scheduledAWakeUp", family: "wait" },
  generic_api_request: { action: "request", running: "chatTools.callingThePaperclipAPI", completed: "chatTools.calledThePaperclipAPI" },
};

const ACTION_PREFIXES: Record<Action, readonly string[]> = {
  read: ["get", "read", "inspect", "view"],
  list: ["list", "glob"],
  search: ["find", "search", "grep", "query", "lookup"],
  fetch: ["fetch", "browse"],
  open: ["open"],
  update: ["write", "edit", "update", "set", "patch", "upsert", "sync"],
  create: ["create", "add", "register", "upload"],
  delete: ["delete", "remove"],
  move: ["move", "rename"],
  run: ["run", "execute", "bash", "shell", "command"],
  request: ["request", "ask", "prompt"],
  post: ["send", "message", "comment", "report", "answer"],
  start: ["start", "spawn", "delegate"],
  stop: ["stop", "cancel", "interrupt"],
  wait: ["wait", "sleep", "poll"],
  finish: ["finish", "complete"],
  block: ["block"],
  think: ["think", "reason", "compact", "review"],
  switch: ["switch", "enter", "exit"],
  other: [],
};

const OPERATION_ACTIONS: Record<string, Action> = {
  read: "read",
  edit: "update",
  delete: "delete",
  move: "move",
  search: "search",
  list: "list",
  execute: "run",
  think: "think",
  fetch: "fetch",
  switch_mode: "switch",
};

function normalizedKey(name: string): string {
  return identifierWords(name).join("_");
}

function inferredAction(words: readonly string[]): Action | null {
  const first = words[0];
  if (!first) return null;
  for (const [action, prefixes] of Object.entries(ACTION_PREFIXES) as Array<[Action, readonly string[]]>) {
    if (prefixes.includes(first)) return action;
  }
  return null;
}

function actionFamily(action: Action): ToolFamily {
  if (action === "run") return "terminal";
  if (action === "read" || action === "list") return "read";
  if (action === "search") return "search";
  if (action === "fetch" || action === "open") return "web";
  if (["update", "create", "delete", "move"].includes(action)) return "edit";
  if (action === "request") return "question";
  if (action === "start" || action === "stop") return "agent";
  if (action === "wait") return "wait";
  return "other";
}

const FAMILY_ICONS: Record<ToolFamily, ToolIcon> = {
  terminal: Terminal,
  grep: SearchCode,
  search: Search,
  read: BookOpen,
  edit: FilePenLine,
  web: ChevronsLeftRightEllipsis,
  plan: ListChecks,
  question: CircleHelp,
  agent: Network,
  safety: ShieldCheck,
  image: Image,
  wait: Clock3,
  mcp: McpIcon,
  other: Wrench,
};

function actionCopy(action: Action, object: string | undefined): { running: string; completed: string } {
  const suffix = object ? ` ${object}` : "";
  switch (action) {
    case "read": return { running: t("chatTools.actions.readRunning", { object: suffix || t("chatTools.objects.data") }), completed: t("chatTools.actions.readCompleted", { object: suffix || t("chatTools.objects.data") }) };
    case "list": return { running: t("chatTools.actions.listRunning", { object: suffix || t("chatTools.objects.items") }), completed: t("chatTools.actions.listCompleted", { object: suffix || t("chatTools.objects.items") }) };
    case "search": return { running: t("chatTools.actions.searchRunning", { object: suffix || "" }), completed: t("chatTools.actions.searchCompleted", { object: suffix || "" }) };
    case "fetch": return { running: t("chatTools.actions.fetchRunning", { object: suffix || t("chatTools.objects.data") }), completed: t("chatTools.actions.fetchCompleted", { object: suffix || t("chatTools.objects.data") }) };
    case "open": return { running: t("chatTools.actions.openRunning", { object: suffix || t("chatTools.objects.item") }), completed: t("chatTools.actions.openCompleted", { object: suffix || t("chatTools.objects.item") }) };
    case "update": return { running: t("chatTools.actions.updateRunning", { object: suffix || t("chatTools.objects.data") }), completed: t("chatTools.actions.updateCompleted", { object: suffix || t("chatTools.objects.data") }) };
    case "create": return { running: t("chatTools.actions.createRunning", { object: suffix || t("chatTools.objects.item") }), completed: t("chatTools.actions.createCompleted", { object: suffix || t("chatTools.objects.item") }) };
    case "delete": return { running: t("chatTools.actions.deleteRunning", { object: suffix || t("chatTools.objects.item") }), completed: t("chatTools.actions.deleteCompleted", { object: suffix || t("chatTools.objects.item") }) };
    case "move": return { running: t("chatTools.actions.moveRunning", { object: suffix || t("chatTools.objects.item") }), completed: t("chatTools.actions.moveCompleted", { object: suffix || t("chatTools.objects.item") }) };
    case "run": return { running: t("chatTools.runningCommand"), completed: t("chatTools.ranCommand") };
    case "request": return { running: t("chatTools.actions.requestRunning", { object: suffix || t("chatTools.objects.input") }), completed: t("chatTools.actions.requestCompleted", { object: suffix || t("chatTools.objects.input") }) };
    case "post": return { running: t("chatTools.actions.postRunning", { object: suffix || t("chatTools.objects.update") }), completed: t("chatTools.actions.postCompleted", { object: suffix || t("chatTools.objects.update") }) };
    case "start": return { running: t("chatTools.actions.startRunning", { object: suffix || t("chatTools.objects.operation") }), completed: t("chatTools.actions.startCompleted", { object: suffix || t("chatTools.objects.operation") }) };
    case "stop": return { running: t("chatTools.actions.stopRunning", { object: suffix || t("chatTools.objects.operation") }), completed: t("chatTools.actions.stopCompleted", { object: suffix || t("chatTools.objects.operation") }) };
    case "wait": return { running: t("chatTools.waiting"), completed: t("chatTools.finishedWaiting") };
    case "finish": return { running: t("chatTools.reportingCompletion"), completed: t("chatTools.reportedCompletion") };
    case "block": return { running: t("chatTools.reportingABlocker"), completed: t("chatTools.reportedABlocker") };
    case "think": return { running: t("inbox.thinking"), completed: t("chatTools.finishedThinking") };
    case "switch": return { running: t("chatTools.actions.switchRunning", { object: suffix || t("chatTools.objects.mode") }), completed: t("chatTools.actions.switchCompleted", { object: suffix || t("chatTools.objects.mode") }) };
    case "other": return { running: t("dashboard.runs.running"), completed: t("chatTools.ran") };
  }
}

function defaultSummaryGroup(action: Action): ToolSummaryGroup {
  switch (action) {
    case "run": return group("command", "chatTools.groups.command", "chatTools.groups.commands");
    case "read":
    case "list": return group("read", "chatTools.groups.read", "chatTools.groups.reads");
    case "search": return group("search", "chatTools.groups.search", "chatTools.groups.searches");
    case "update":
    case "create":
    case "delete":
    case "move": return group("file_change", "chatTools.groups.fileChange", "chatTools.groups.fileChanges");
    case "start":
    case "stop": return group("delegation", "chatTools.groups.delegation", "chatTools.groups.delegations");
    case "wait": return group("wait", "chatTools.groups.wait", "chatTools.groups.waits");
    default: return group("tool_action", "chatTools.groups.toolAction", "chatTools.groups.toolActions");
  }
}

function paperclipSummaryGroup(action: Action): ToolSummaryGroup {
  if (action === "read" || action === "list") return group("paperclip_read", t("chatTools.groups.paperclipRead"), t("chatTools.groups.paperclipReads"));
  return group("task_operation", "chatTools.groups.taskOperation", "chatTools.groups.taskOperations");
}

/**
 * Resolve one tool into status-specific copy and iconography. Precedence is:
 * exact aliases, canonical ACP operation/kind, normalized verb, then a named
 * fallback. MCP remains visible as the source icon without losing semantics.
 */
export function toolActivityPresentation(input: ToolActivityPresentationInput): ToolActivityPresentation {
  const rawName = (input.name ?? "").trim();
  const parsedMcp = mcpToolIdentity(rawName);
  const namespace = (input.namespace ?? parsedMcp?.namespace ?? "").trim();
  // The name itself is authoritative for historical ACPX records that were
  // persisted as builtin before MCP transport normalization existed.
  const transport = (parsedMcp ? "mcp" : input.transport ?? "builtin").toLowerCase();
  const semanticName = (parsedMcp?.name ?? rawName).trim();
  const words = identifierWords(semanticName);
  const key = normalizedKey(semanticName);
  const exact = EXACT_ACTIONS[key];
  const operationAction = OPERATION_ACTIONS[(input.operation ?? "").trim().toLowerCase()];
  const inferred = inferredAction(words);
  const action = exact?.action ?? operationAction ?? inferred ?? "other";
  const confidence: ToolClassificationConfidence = exact
    ? "exact"
    : operationAction
      ? "kind"
      : inferred
        ? "inferred"
        : isGenericToolName(semanticName)
          ? "unnamed"
          : "fallback";
  const displayName = isGenericToolName(semanticName) ? t("chatTools.unnamed") : humanizeToolName(semanticName);
  const identifierLikeName = /^[A-Za-z][A-Za-z0-9_.:-]*$/.test(semanticName);
  const objectWords = inferred && identifierLikeName && words.length > 1 ? words.slice(1) : [];
  const object = objectWords.length ? sentenceCase(objectWords).replace(/^./, (letter) => letter.toLowerCase()) : undefined;
  const copy = exact?.running && exact.completed
    ? { running: t(exact.running), completed: t(exact.completed) }
    : action === "other"
      ? isGenericToolName(semanticName)
        ? { running: t("chatTools.runningUnnamed"), completed: t("chatTools.ranUnnamed") }
        : { running: t("chatTools.runningNamed", { name: displayName }), completed: t("chatTools.ranNamed", { name: displayName }) }
      : actionCopy(action, exact ? undefined : object);
  const semanticFamily = exact?.family ?? actionFamily(action);
  const family = transport === "mcp" ? "mcp" : semanticFamily;
  const sourceLabel = namespace
    ? humanizeToolName(namespace)
    : transport === "mcp"
      ? "MCP"
      : undefined;
  const summaryGroup = namespace.toLowerCase() === "paperclip"
    ? paperclipSummaryGroup(action)
    : exact?.group ?? defaultSummaryGroup(action);

  return {
    icon: FAMILY_ICONS[family],
    family,
    runningLabel: copy.running,
    completedLabel: copy.completed,
    failedLabel: t("chatTools.failed", { label: copy.completed }),
    interruptedLabel: t("chatTools.stopped", { label: copy.running }),
    displayName,
    sourceLabel,
    technicalName: rawName || undefined,
    confidence,
    summaryGroup: { ...summaryGroup, singular: t(summaryGroup.singular), plural: t(summaryGroup.plural) },
  };
}

/** Compact compatibility mapping used by legacy tool rows and live pills. */
export function toolTaxonomy(name: string | undefined | null): ToolTaxonomyEntry {
  const presentation = toolActivityPresentation({ name });
  return {
    family: presentation.family,
    icon: presentation.icon,
    verbLabel: presentation.runningLabel,
  };
}

/** Icons for tool-free informative statuses. */
export function statusLabelIcon(label: string | undefined | null): ToolIcon | null {
  const raw = (label ?? "").trim().toLowerCase();
  if (raw === "thinking" || raw === t("inbox.thinking").toLowerCase()) return Brain;
  if (raw === "responding" || raw.startsWith("responding (") || raw === t("chatTools.responding").toLowerCase() || raw.startsWith(`${t("chatTools.responding").toLowerCase()} (`)) return MessageSquareReply;
  return null;
}
