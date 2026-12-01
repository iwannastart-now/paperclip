import { t } from "@/i18n";
import {
  AlertTriangle,
  BookOpen,
  Bot,
  CircleCheck,
  CircleDashed,
  CircleX,
  Box,
  Clock3,
  Database,
  FileCheck2,
  FilePenLine,
  FileText,
  Globe,
  Info,
  ListChecks,
  PackageCheck,
  Search,
  TerminalSquare,
  Users,
} from "lucide-react";
import type {
  TaskChatMaterializedResourceItem,
  TaskChatProtocolItem,
  TaskChatProviderActivityItem,
  TaskChatWorkspaceChangeItem,
  TaskChatWorkspaceFileItem,
} from "./task-chat-model";
import {
  humanizeToolName,
  isGenericToolName,
  mcpToolIdentity,
  toolActivityPresentation,
  type ToolIcon,
} from "./tool-taxonomy";
import { governancePresentation, type GovernanceTone } from "./governance-presentation";

export interface TaskChatActivityPresentation {
  icon: ToolIcon;
  runningLabel: string;
  completedLabel: string;
  failedLabel?: string;
  interruptedLabel?: string;
  detail?: string;
  /** Governance rows tint a stopped action and carry its reason as a note. */
  tone?: GovernanceTone;
  note?: string;
}

export function providerNoticeSeverity(item: TaskChatProviderActivityItem): "info" | "warning" | "error" {
  const severity = item.details.find((entry) => entry.label === "Severity")?.value;
  if (item.status === "failed" || severity === "error") return "error";
  return severity === "info" ? "info" : "warning";
}

function providerDetail(item: TaskChatProviderActivityItem, ...labels: string[]): string | undefined {
  return item.details.find((entry) => labels.includes(entry.label))?.value;
}

function meaningfulToolDetail(value: string | undefined): string | undefined {
  if (!value || isGenericToolName(value) || /^tool(?:\s+|_)call\b/i.test(value)) return undefined;
  return value;
}

/** Host and path without scheme or query, for one-line web activity. */
export function compactUrl(href: string): string {
  try {
    const url = new URL(href);
    const path = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
    return `${url.hostname.replace(/^www\./, "")}${path}`;
  } catch {
    return href;
  }
}

/** Whole-second duration such as "30s" or "2m 5s" from a millisecond detail. */
export function durationLabel(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const ms = Number(value);
  if (!Number.isFinite(ms) || ms < 0) return undefined;
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`;
}

function modelRouteDetail(item: TaskChatProviderActivityItem): string | undefined {
  const from = providerDetail(item, "From Model") ?? providerDetail(item, "Requested Model");
  const to = providerDetail(item, "Effective Model");
  if (!to || to === "unknown") return undefined;
  const reason = providerDetail(item, "Reason");
  const route = from && from !== "unknown" && from !== to ? `${from} → ${to}` : to;
  return reason && reason !== t("chatTools.providerReroute") ? `${route} · ${reason}` : route;
}

export function providerActivityPresentation(item: TaskChatProviderActivityItem): TaskChatActivityPresentation {
  const detail = item.summary
    ?? providerDetail(item, "Query", "URL", "Target", "Name", "Reference", "Reason", "Summary");
  switch (item.family) {
    case "research": {
      const action = providerDetail(item, "Action")?.toLowerCase();
      const query = providerDetail(item, "Query");
      const url = providerDetail(item, "Url");
      if (action === "open_page") {
        return { icon: Globe, runningLabel: t("chatActivity.openingAWebPage"), completedLabel: t("chatActivity.openedAWebPage"), failedLabel: t("chatActivity.couldnTOpenTheWebPage"), interruptedLabel: t("chatActivity.stoppedOpeningTheWebPage"), detail: url ? compactUrl(url) : detail };
      }
      if (action === "find_in_page") {
        const pattern = providerDetail(item, "Pattern");
        return { icon: Search, runningLabel: t("chatActivity.searchingThePage"), completedLabel: t("chatActivity.searchedThePage"), failedLabel: t("chatActivity.pageSearchFailed"), interruptedLabel: t("chatActivity.pageSearchStopped"), detail: [pattern ? `“${pattern}”` : undefined, url ? compactUrl(url) : undefined].filter(Boolean).join(t("chatActivity.inWord")) || detail };
      }
      return { icon: Search, runningLabel: t("chatTools.searchingTheWeb"), completedLabel: t("chatTools.searchedTheWeb"), failedLabel: t("chatActivity.webSearchFailed"), interruptedLabel: t("chatActivity.webSearchStopped"), detail: query ? `“${query}”` : detail };
    }
    case "tool_execution": {
      const name = providerDetail(item, "Name");
      const target = providerDetail(item, "Target");
      const progress = providerDetail(item, "Progress");
      const tool = toolActivityPresentation({
        name,
        transport: providerDetail(item, "Transport"),
        namespace: providerDetail(item, "Namespace"),
        operation: providerDetail(item, "Operation"),
        target,
        progress,
      });
      const boundedActivity = meaningfulToolDetail(item.summary)
        ?? meaningfulToolDetail(progress)
        ?? meaningfulToolDetail(target);
      const activityIsIdentity = Boolean(
        boundedActivity && name && humanizeToolName(boundedActivity) === humanizeToolName(name),
      );
      const technicalName = name ? mcpToolIdentity(name)?.name ?? name : tool.displayName;
      const source = tool.sourceLabel
        ? `${tool.sourceLabel} · ${technicalName}`
        : name && !isGenericToolName(name) && humanizeToolName(name) !== tool.runningLabel.replace(/^Running /, "")
          ? name
          : undefined;
      return {
        icon: tool.icon,
        runningLabel: tool.runningLabel,
        completedLabel: tool.completedLabel,
        failedLabel: tool.failedLabel,
        interruptedLabel: tool.interruptedLabel,
        detail: [activityIsIdentity ? undefined : boundedActivity, source].filter(Boolean).join(" · ") || undefined,
      };
    }
    case "plan_proposal":
      return { icon: FileText, runningLabel: t("chatActivity.writingAPlan"), completedLabel: t("chatActivity.proposedAPlan"), failedLabel: t("chatActivity.planProposalFailed"), interruptedLabel: t("chatActivity.planProposalStopped"), detail };
    case "plan":
      return { icon: ListChecks, runningLabel: t("chatActivity.updatingThePlan"), completedLabel: t("chatActivity.updatedThePlan"), failedLabel: t("chatActivity.planUpdateFailed"), interruptedLabel: t("chatActivity.planUpdateStopped"), detail };
    case "delegation": {
      const action = providerDetail(item, "Action")?.toLowerCase();
      if (action === "message") return { icon: Users, runningLabel: t("chatTools.messagingASubagent"), completedLabel: t("chatTools.messagedASubagent"), failedLabel: t("chatActivity.subagentMessageFailed"), interruptedLabel: t("chatActivity.subagentMessageStopped"), detail };
      if (action === "resume") return { icon: Users, runningLabel: t("chatActivity.resumingASubagent"), completedLabel: t("chatActivity.resumedASubagent"), failedLabel: t("chatActivity.couldnTResumeTheSubagent"), interruptedLabel: t("chatActivity.subagentResumeStopped"), detail };
      if (action === "close") return { icon: Users, runningLabel: t("chatActivity.closingASubagent"), completedLabel: t("chatActivity.closedASubagent"), failedLabel: t("chatActivity.couldnTCloseTheSubagent"), interruptedLabel: t("chatActivity.subagentCloseStopped"), detail };
      if (action === "wait") return { icon: Users, runningLabel: t("chatActivity.waitingForSubagents"), completedLabel: t("chatActivity.finishedWaitingForSubagents"), failedLabel: t("chatActivity.subagentWaitFailed"), interruptedLabel: t("chatActivity.stoppedWaitingForSubagents"), detail };
      return { icon: Users, runningLabel: t("chatTools.startingASubagent"), completedLabel: t("chatTools.startedASubagent"), failedLabel: t("chatActivity.subagentStartFailed"), interruptedLabel: t("chatActivity.subagentStartStopped"), detail };
    }
    case "model_identity":
      return item.eventType === "model.route.changed"
        ? { icon: Bot, runningLabel: t("chatActivity.switchingModels"), completedLabel: t("chatTools.switchedModels"), failedLabel: t("chatActivity.modelSwitchFailed"), interruptedLabel: t("chatActivity.modelSwitchStopped"), detail: modelRouteDetail(item) ?? detail }
        : { icon: Bot, runningLabel: t("chatActivity.verifyingTheModel"), completedLabel: t("chatActivity.verifiedTheModel"), failedLabel: t("chatActivity.modelVerificationFailed"), interruptedLabel: t("chatActivity.modelVerificationStopped"), detail };
    case "context":
      return { icon: Database, runningLabel: t("chatTools.compactingContext"), completedLabel: t("chatTools.compactedContext"), failedLabel: t("chatTools.contextCompactionFailed"), interruptedLabel: t("chatActivity.contextCompactionStopped"), detail };
    case "artifact": {
      const viewed = item.eventType === "artifact.viewed";
      return viewed
        ? { icon: Box, runningLabel: t("chatActivity.viewingAnArtifact"), completedLabel: t("chatActivity.viewedAnArtifact"), failedLabel: t("chatActivity.couldnTViewTheArtifact"), interruptedLabel: t("chatActivity.artifactViewStopped"), detail }
        : { icon: Box, runningLabel: t("chatActivity.generatingAnArtifact"), completedLabel: t("chatActivity.generatedAnArtifact"), failedLabel: t("chatActivity.artifactGenerationFailed"), interruptedLabel: t("chatActivity.artifactGenerationStopped"), detail };
    }
    case "review": {
      const state = providerDetail(item, "State")?.toLowerCase();
      return state === "exited"
        ? { icon: FileCheck2, runningLabel: t("chatActivity.leavingReviewMode"), completedLabel: t("chatActivity.leftReviewMode"), failedLabel: t("chatActivity.couldnTLeaveReviewMode"), interruptedLabel: t("chatActivity.reviewModeChangeStopped"), detail }
        : { icon: FileCheck2, runningLabel: t("chatActivity.enteringReviewMode"), completedLabel: t("chatActivity.enteredReviewMode"), failedLabel: t("chatActivity.couldnTEnterReviewMode"), interruptedLabel: t("chatActivity.reviewModeChangeStopped"), detail };
    }
    case "hook":
    case "safety": {
      const governance = governancePresentation(item)!;
      return {
        icon: governance.icon,
        runningLabel: governance.label,
        completedLabel: governance.label,
        failedLabel: governance.label,
        interruptedLabel: governance.label,
        detail: governance.detail,
        tone: governance.tone,
        note: governance.note,
      };
    }
    case "memory":
      return { icon: BookOpen, runningLabel: t("chatActivity.checkingMemory"), completedLabel: t("chatActivity.referencedMemory"), failedLabel: t("chatActivity.memoryLookupFailed"), interruptedLabel: t("chatActivity.memoryLookupStopped"), detail };
    case "terminal":
      return { icon: TerminalSquare, runningLabel: t("chatActivity.sendingTerminalInput"), completedLabel: t("chatActivity.sentTerminalInput"), failedLabel: t("chatActivity.terminalInputFailed"), interruptedLabel: t("chatActivity.terminalInputStopped"), detail };
    case "wait": {
      const planned = durationLabel(providerDetail(item, "Planned Duration Ms"));
      const elapsed = durationLabel(providerDetail(item, "Elapsed Duration Ms"));
      return {
        icon: Clock3,
        runningLabel: planned ? t("chatActivity.waiting", { duration: planned }) : t("chatTools.waiting"),
        completedLabel: elapsed ?? planned ? t("chatActivity.waited", { duration: elapsed ?? planned }) : t("chatTools.finishedWaiting"),
        failedLabel: t("chatActivity.waitFailed"),
        interruptedLabel: elapsed ? t("chatActivity.stoppedWaiting", { duration: elapsed }) : t("chatActivity.waitStopped"),
      };
    }
    case "verification": {
      const status = providerDetail(item, "Status");
      return {
        icon: status === "passed" ? CircleCheck : status === "failed" ? CircleX : CircleDashed,
        runningLabel: t("chatActivity.runningACheck"),
        completedLabel: status === "not_run" ? t("chatActivity.checkNotRun") : t("chatActivity.checkPassed"),
        failedLabel: t("chatTools.checkFailed"),
        interruptedLabel: t("chatActivity.checkNotRun"),
        detail: item.summary,
      };
    }
    case "provider_notice":
      return { icon: providerNoticeSeverity(item) === "info" ? Info : AlertTriangle, runningLabel: t("chatActivity.providerNotice"), completedLabel: t("chatActivity.providerNotice"), failedLabel: t("chatTools.providerError"), interruptedLabel: t("chatActivity.providerNotice"), detail };
  }
}

function workspaceChangePresentation(item: TaskChatWorkspaceChangeItem): TaskChatActivityPresentation {
  const count = item.totals.files || item.files.length;
  const detail = count > 0 ? t("chatActivity.fileCount", { count }) : undefined;
  return { icon: FilePenLine, runningLabel: t("chatActivity.editingFiles"), completedLabel: t("chatTools.editedFiles"), detail };
}

function workspaceFilePresentation(item: TaskChatWorkspaceFileItem): TaskChatActivityPresentation {
  return {
    icon: FileText,
    runningLabel: t("chatActivity.referencingAFile"),
    completedLabel: t("chatActivity.referencedAFile"),
    detail: item.line == null ? item.path : `${item.path}:${item.line}`,
  };
}

function resourcePresentation(item: TaskChatMaterializedResourceItem): TaskChatActivityPresentation {
  return {
    icon: item.resourceKind === "document" ? FileText : PackageCheck,
    runningLabel: t("chatActivity.savingAResource"),
    completedLabel: item.resourceKind === "document" ? t("chatActivity.addedADocument") : t("chatActivity.addedADeliverable"),
    detail: item.title,
  };
}

export function protocolActivityPresentation(item: TaskChatProtocolItem): TaskChatActivityPresentation | null {
  switch (item.surface) {
    case "provider_activity": return providerActivityPresentation(item);
    case "workspace_change": return workspaceChangePresentation(item);
    case "workspace_file": return workspaceFilePresentation(item);
    case "resource": return resourcePresentation(item);
    case "runtime_request":
    case "run_result":
    case "run_terminal":
      return null;
  }
}

export function protocolActivityIsRunning(item: TaskChatProtocolItem): boolean {
  if (item.surface === "provider_activity") return item.status === "running";
  if (item.surface === "workspace_change") return !item.complete;
  return false;
}

export function protocolActivityLabel(item: TaskChatProtocolItem, presentation: TaskChatActivityPresentation): string {
  if (item.surface !== "provider_activity") {
    return protocolActivityIsRunning(item) ? presentation.runningLabel : presentation.completedLabel;
  }
  if (item.status === "failed") return presentation.failedLabel ?? t("issues.text.failedActivity", { label: presentation.completedLabel });
  if (item.status === "interrupted") return presentation.interruptedLabel ?? t("issues.text.interruptedActivity", { label: presentation.completedLabel });
  return item.status === "running" ? presentation.runningLabel : presentation.completedLabel;
}
