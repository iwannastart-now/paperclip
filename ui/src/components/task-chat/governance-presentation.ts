import { t } from "@/i18n";
import { Shield, ShieldAlert, ShieldCheck, ShieldX, Webhook } from "lucide-react";
import type { TaskChatProviderActivityItem } from "./task-chat-model";
import type { ToolIcon } from "./tool-taxonomy";

/**
 * Governance rows: automatic approval reviews and harness hooks. They render
 * as small grey activity rows so automatic decisions stay auditable. A row
 * that stopped the agent (denied, blocked, timed out) is tinted and carries
 * its reason on a second line, because that reason explains what the agent
 * did next.
 */
export type GovernanceTone = "neutral" | "blocked" | "failed";

export interface GovernancePresentation {
  icon: ToolIcon;
  label: string;
  detail?: string;
  tone: GovernanceTone;
  /** The provider's reason, shown under the row when the action was stopped. */
  note?: string;
}

function detail(item: TaskChatProviderActivityItem, label: string): string | undefined {
  const value = item.details.find((entry) => entry.label === label)?.value?.trim();
  return value ? value : undefined;
}

function joined(...parts: Array<string | undefined | null | false>): string | undefined {
  const value = parts.filter((part): part is string => Boolean(part)).join(" · ");
  return value || undefined;
}

/** "preToolUse" (Codex) and "PreToolUse" (Claude) both read as "PreToolUse". */
export function hookEventLabel(value: string | undefined): string | undefined {
  if (!value || value === "unknown") return undefined;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function durationLabel(value: string | undefined): string | undefined {
  const ms = value ? Number(value) : Number.NaN;
  if (!Number.isFinite(ms) || ms < 0) return undefined;
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

function riskLabel(value: string | undefined): string | undefined {
  return value ? t("issues.cards.risk", { risk: t(`issues.priority.${value}`, { defaultValue: value }).toLowerCase() }) : undefined;
}

function blockedSubject(eventName: string | undefined): string {
  const event = eventName?.toLowerCase();
  if (event === "pretooluse" || event === "permissionrequest") return t("chatActivity.toolCall");
  if (event === "userpromptsubmit") return t("chatActivity.prompt");
  return t("chatActivity.action");
}

function hookPresentation(item: TaskChatProviderActivityItem): GovernancePresentation {
  const eventName = hookEventLabel(detail(item, "Event"));
  const subject = eventName ? t("chatActivity.eventHook", { event: eventName }) : t("chatActivity.hook");
  const tool = detail(item, "Tool Name");
  const outcome = detail(item, "Outcome") ?? detail(item, "Status");
  const message = item.summary?.trim() || detail(item, "Message");
  const source = detail(item, "Source");
  const duration = durationLabel(detail(item, "Duration Ms"));
  // The run ended before the hook reported a result.
  if (item.status === "interrupted") {
    return { icon: ShieldAlert, label: t("chatActivity.stoppedNoResult", { subject }), detail: joined(tool, source), tone: "neutral" };
  }
  if (item.status === "running" || outcome === "running") {
    return { icon: Webhook, label: eventName ? t("chatActivity.runningHook", { event: eventName }) : t("chatActivity.runningAHook"), detail: joined(tool, source), tone: "neutral" };
  }
  if (outcome === "blocked") {
    return {
      icon: ShieldX,
      label: t("chatActivity.blocked", { subject, tool: tool ?? blockedSubject(eventName) }),
      detail: joined(source, duration),
      tone: "blocked",
      note: message,
    };
  }
  if (outcome === "stopped") {
    return { icon: ShieldX, label: t("chatActivity.stoppedTurn", { subject }), detail: joined(source, duration), tone: "blocked", note: message };
  }
  if (outcome === "failed" || item.status === "failed") {
    return { icon: ShieldAlert, label: t("chatActivity.failed", { subject }), detail: joined(source, duration), tone: "failed", note: message };
  }
  if (outcome === "feedback") {
    return { icon: Webhook, label: t("chatActivity.feedback", { subject }), detail: joined(message, source), tone: "neutral" };
  }
  if (outcome === "context") {
    return { icon: Webhook, label: t("chatActivity.context", { subject }), detail: joined(message, source), tone: "neutral" };
  }
  return { icon: Webhook, label: t("chatActivity.ran", { subject }), detail: joined(tool, source, duration), tone: "neutral" };
}

function safetyPresentation(item: TaskChatProviderActivityItem): GovernancePresentation {
  const decision = detail(item, "Decision");
  const action = detail(item, "Action");
  const risk = riskLabel(detail(item, "Risk Level"));
  const rationale = item.summary?.trim() || detail(item, "Rationale");
  // The run ended before the reviewer reported a decision.
  if (item.status === "interrupted") {
    return { icon: ShieldAlert, label: t("chatActivity.autoReviewStoppedWithoutADecision"), detail: action, tone: "neutral" };
  }
  if (item.status === "running" || decision === "pending") {
    return { icon: Shield, label: t("chatActivity.autoReviewing"), detail: action, tone: "neutral" };
  }
  if (decision === "allowed") {
    return { icon: ShieldCheck, label: t("issues.chatCards.autoReviewApproved"), detail: joined(action, risk), tone: "neutral" };
  }
  if (decision === "denied") {
    return { icon: ShieldX, label: t("chatActivity.autoReviewDenied"), detail: joined(action, risk), tone: "blocked", note: rationale };
  }
  if (decision === "timed_out") {
    return { icon: ShieldAlert, label: t("chatActivity.autoReviewTimedOut"), detail: action, tone: "blocked", note: rationale ?? t("chatActivity.theActionDidNotRun") };
  }
  if (decision === "aborted") {
    return { icon: ShieldAlert, label: t("chatActivity.autoReviewStopped"), detail: action, tone: "neutral" };
  }
  if (decision === "user_required") {
    return { icon: ShieldAlert, label: t("chatActivity.autoReviewAskedForApproval"), detail: joined(action, risk), tone: "neutral", note: rationale };
  }
  return { icon: ShieldCheck, label: t("chatActivity.autoReviewFinished"), detail: action, tone: "neutral" };
}

export function governancePresentation(item: TaskChatProviderActivityItem): GovernancePresentation | null {
  if (item.family === "hook") return hookPresentation(item);
  if (item.family === "safety") return safetyPresentation(item);
  return null;
}
