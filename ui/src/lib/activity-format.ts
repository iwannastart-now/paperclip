import { t } from "@/i18n";
import type { Agent } from "@paperclipai/shared";
import type { CompanyUserProfile } from "./company-members";
import { formatReviewPolicyValue } from "./review-policy";

type ActivityDetails = Record<string, unknown> | null | undefined;

type ActivityParticipant = {
  type: "agent" | "user";
  agentId?: string | null;
  userId?: string | null;
};

type ActivityIssueReference = {
  id?: string | null;
  identifier?: string | null;
  title?: string | null;
};

interface ActivityFormatOptions {
  agentMap?: Map<string, Agent>;
  userProfileMap?: Map<string, CompanyUserProfile>;
  currentUserId?: string | null;
}

const ACTIVITY_ROW_VERBS: Record<string, string> = {
  get "case.created"() { return t("activity.verbs.created"); },
  get "case.updated"() { return t("activity.verbs.updated"); },
  get "case.fields_changed"() { return t("activity.verbs.updatedDetailsOn"); },
  get "case.status_changed"() { return t("activity.verbs.changedStatusOn"); },
  get "case.issue_linked"() { return t("activity.verbs.linkedATaskTo"); },
  get "case.issue_unlinked"() { return t("activity.verbs.unlinkedATaskFrom"); },
  get "case.child_linked"() { return t("activity.verbs.linkedAChildTo"); },
  get "case.attachment_added"() { return t("activity.verbs.attachedAFileTo"); },
  get "case.label_added"() { return t("activity.verbs.addedALabelTo"); },
  get "case.label_removed"() { return t("activity.verbs.removedALabelFrom"); },
  get "case.document_revised"() { return t("activity.verbs.updatedADocumentOn"); },
  get "case.handoff_requested"() { return t("activity.verbs.requestedAHandoffFor"); },
  get "case.handoff_applied"() { return t("activity.verbs.handedOff"); },
  get "case.handoff_delivered"() { return t("activity.verbs.deliveredAHandoffFor"); },
  get "case.handoff_retry_requested"() { return t("activity.verbs.retriedAHandoffFor"); },
  get "case.handoff_cancelled"() { return t("activity.verbs.cancelledAHandoffFor"); },
  get "case.handoff_completed"() { return t("activity.verbs.completed"); },
  get "issue.created"() { return t("activity.verbs.created"); },
  get "issue.updated"() { return t("activity.verbs.updated"); },
  get "issue.read_marked"() { return t("activity.verbs.read"); },
  get "issue.read_unmarked"() { return t("activity.verbs.markedUnread"); },
  get "issue.checked_out"() { return t("activity.verbs.checkedOut"); },
  get "issue.released"() { return t("activity.verbs.released"); },
  get "issue.comment_added"() { return t("activity.verbs.commentedOn"); },
  get "issue.comment_cancelled"() { return t("activity.verbs.cancelledAQueuedCommentOn"); },
  get "issue.queued_comment_edited"() { return t("activity.verbs.editedAQueuedCommentOn"); },
  get "issue.queued_comments_reordered"() { return t("activity.verbs.reorderedQueuedCommentsOn"); },
  get "issue.queued_comment_discarded"() { return t("activity.verbs.discardedAQueuedCommentOn"); },
  get "issue.comment_deleted"() { return t("activity.verbs.deletedACommentOn"); },
  get "issue.attachment_added"() { return t("activity.verbs.attachedFileTo"); },
  get "issue.attachment_removed"() { return t("activity.verbs.removedAttachmentFrom"); },
  get "issue.document_created"() { return t("activity.verbs.createdDocumentFor"); },
  get "issue.document_updated"() { return t("activity.verbs.updatedDocumentOn"); },
  get "issue.document_locked"() { return t("activity.verbs.lockedDocumentOn"); },
  get "issue.document_unlocked"() { return t("activity.verbs.unlockedDocumentOn"); },
  get "issue.document_deleted"() { return t("activity.verbs.deletedDocumentFrom"); },
  get "issue.monitor_scheduled"() { return t("activity.verbs.scheduledMonitorOn"); },
  get "issue.monitor_triggered"() { return t("activity.verbs.triggeredMonitorFor"); },
  get "issue.monitor_cleared"() { return t("activity.verbs.clearedMonitorOn"); },
  get "issue.monitor_skipped"() { return t("activity.verbs.skippedMonitorFor"); },
  get "issue.monitor_exhausted"() { return t("activity.verbs.exhaustedMonitorOn"); },
  get "issue.monitor_recovery_wake_queued"() { return t("activity.verbs.queuedMonitorRecoveryFor"); },
  get "issue.monitor_recovery_issue_created"() { return t("activity.verbs.createdMonitorRecoveryFor"); },
  get "issue.monitor_escalated_to_board"() { return t("activity.verbs.escalatedMonitorFor"); },
  get "issue.commented"() { return t("activity.verbs.commentedOn"); },
  get "issue.deleted"() { return t("activity.verbs.deleted"); },
  get "issue.successful_run_handoff_required"() { return t("activity.verbs.flaggedMissingNextStepOn"); },
  get "issue.successful_run_handoff_resolved"() { return t("activity.verbs.recordedNextStepChosenOn"); },
  get "issue.successful_run_handoff_escalated"() { return t("activity.verbs.escalatedMissingNextStepOn"); },
  get "issue.accepted_plan_decomposition_updated"() { return t("activity.verbs.updatedAcceptedPlanDecompositionOn"); },
  get "issue.recovery_action_opened"() { return t("activity.verbs.openedARecoveryActionOn"); },
  get "issue.workspace_recovered"() { return t("activity.verbs.recoveredSavedWorkFor"); },
  get "issue.workspace_recovery_requested"() { return t("activity.verbs.requestedWorkspaceRecoveryFor"); },
  get "issue.recovery_action_resolved"() { return t("activity.verbs.resolvedTheRecoveryActionOn"); },
  get "issue.recovery_action_escalated"() { return t("activity.verbs.escalatedTheRecoveryActionOn"); },
  get "agent.created"() { return t("activity.verbs.created"); },
  get "agent.updated"() { return t("activity.verbs.updated"); },
  get "agent.paused"() { return t("activity.verbs.paused"); },
  get "agent.resumed"() { return t("activity.verbs.resumed"); },
  get "agent.error_cleared"() { return t("activity.verbs.clearedErrorOn"); },
  get "agent.terminated"() { return t("activity.verbs.terminated"); },
  get "agent.key_created"() { return t("activity.verbs.createdAPIKeyFor"); },
  get "agent.budget_updated"() { return t("activity.verbs.updatedBudgetFor"); },
  get "agent.runtime_session_reset"() { return t("activity.verbs.resetSessionFor"); },
  get "heartbeat.invoked"() { return t("activity.verbs.invokedHeartbeatFor"); },
  get "heartbeat.cancelled"() { return t("activity.verbs.cancelledHeartbeatFor"); },
  get "heartbeat.output_stale_source_resolved"() { return t("activity.verbs.systemFoldedStaleRunOn"); },
  get "heartbeat.output_stale_recovery_recursion_refused"() { return t("activity.verbs.refusedRecoveryOnRecoveryFor"); },
  get "approval.created"() { return t("activity.verbs.requestedApproval"); },
  get "approval.approved"() { return t("activity.verbs.approved"); },
  get "approval.rejected"() { return t("activity.verbs.rejected"); },
  // Interaction outcomes (PAP-16506). An agent may now resolve one — including a
  // review of its own work — so these must read as outcomes in the feed instead
  // of falling through to the raw "issue thread interaction accepted" action id.
  // `details.interactionKind` sharpens the wording; see INTERACTION_OUTCOME_LABELS.
  get "issue.thread_interaction_created"() { return t("activity.verbs.askedForADecisionOn"); },
  get "issue.thread_interaction_accepted"() { return t("activity.verbs.acceptedTheRequestOn"); },
  get "issue.thread_interaction_rejected"() { return t("activity.verbs.rejectedTheRequestOn"); },
  get "issue.thread_interaction_answered"() { return t("activity.verbs.answeredTheRequestOn"); },
  get "issue.thread_interaction_withdrawn"() { return t("activity.verbs.withdrewTheRequestOn"); },
  get "issue.thread_interaction_cancelled"() { return t("activity.verbs.cancelledTheRequestOn"); },
  get "issue.thread_interaction_skipped"() { return t("activity.verbs.skippedTheRequestOn"); },
  get "issue.thread_interaction_dismissed"() { return t("activity.verbs.deferredTheRequestOn"); },
  get "issue.thread_interaction_expired"() { return t("activity.verbs.expiredTheRequestOn"); },
  get "issue.thread_interaction_item_verdicts_submitted"() { return t("activity.verbs.submittedVerdictsOn"); },
  get "issue.stalled_review_decided"() { return t("activity.verbs.recordedAReviewVerdictOn"); },
  get "project.created"() { return t("activity.verbs.created"); },
  get "project.updated"() { return t("activity.verbs.updated"); },
  get "project.deleted"() { return t("activity.verbs.deleted"); },
  get "goal.created"() { return t("activity.verbs.created"); },
  get "goal.updated"() { return t("activity.verbs.updated"); },
  get "goal.deleted"() { return t("activity.verbs.deleted"); },
  get "cost.reported"() { return t("activity.verbs.reportedCostFor"); },
  get "cost.recorded"() { return t("activity.verbs.recordedCostFor"); },
  get "company.created"() { return t("activity.verbs.createdOrganization"); },
  get "company.updated"() { return t("activity.verbs.updatedOrganization"); },
  get "company.archived"() { return t("activity.verbs.archived"); },
  get "company.reactivated"() { return t("activity.verbs.reactivated"); },
  get "company.budget_updated"() { return t("activity.verbs.updatedBudgetFor"); },
  get "audit.exported"() { return t("activity.verbs.exportedTheAgentAuditLogFor"); },
  get "tool_app.connected"() { return t("activity.verbs.connected"); },
  get "tool_app.oauth_connected"() { return t("activity.verbs.connectedCredentialsFor"); },
  get "tool_app.oauth_failed"() { return t("activity.verbs.failedToConnectCredentialsFor"); },
  get "tool_app.oauth_access_finalized"() { return t("activity.verbs.finishedCredentialAccessFor"); },
  get "tool_app.finished"() { return t("activity.verbs.finishedSetupFor"); },
  get "tool_app.reconnected"() { return t("activity.verbs.reconnected"); },
  get "tool_connection.created"() { return t("activity.verbs.created"); },
  get "tool_connection.updated"() { return t("activity.verbs.updated"); },
  get "tool_connection.archived"() { return t("activity.verbs.removed"); },
  get "tool_connection.catalog_refresh"() { return t("activity.verbs.refreshedActionsFor"); },
  get "tool_connection.installs_synced"() { return t("activity.verbs.changedAgentInstallsFor"); },
  get "tool_connection.install_access_extended"() { return t("activity.verbs.extendedAgentAccessFor"); },
  get "tool_connection.grant_audience_replaced"() { return t("activity.verbs.changedHumanAccessFor"); },
  get "tool_connection.grant_added"() { return t("activity.verbs.addedCredentialsTo"); },
  get "tool_connection.grant_revoked"() { return t("activity.verbs.revokedCredentialsFrom"); },
  get "tool_connection.grant_delegated"() { return t("activity.verbs.delegatedCredentialsFor"); },
  get "tool_connection.grant_delegation_revoked"() { return t("activity.verbs.revokedCredentialDelegationFor"); },
};

const ISSUE_ACTIVITY_LABELS: Record<string, string> = {
  get "issue.created"() { return t("activity.verbs.createdTheIssue"); },
  get "issue.updated"() { return t("activity.verbs.updatedTheIssue"); },
  get "issue.checked_out"() { return t("activity.verbs.checkedOutTheIssue"); },
  get "issue.released"() { return t("activity.verbs.releasedTheIssue"); },
  get "issue.comment_added"() { return t("activity.verbs.addedAComment"); },
  get "issue.comment_cancelled"() { return t("activity.verbs.cancelledAQueuedComment"); },
  get "issue.queued_comment_edited"() { return t("activity.verbs.editedAQueuedComment"); },
  get "issue.queued_comments_reordered"() { return t("activity.verbs.reorderedQueuedComments"); },
  get "issue.queued_comment_discarded"() { return t("activity.verbs.discardedAQueuedComment"); },
  get "issue.comment_deleted"() { return t("activity.verbs.deletedAComment"); },
  get "issue.feedback_vote_saved"() { return t("activity.verbs.savedFeedbackOnAnAIOutput"); },
  get "issue.attachment_added"() { return t("activity.verbs.addedAnAttachment"); },
  get "issue.attachment_removed"() { return t("activity.verbs.removedAnAttachment"); },
  get "issue.document_created"() { return t("activity.verbs.createdADocument"); },
  get "issue.document_updated"() { return t("activity.verbs.updatedADocument"); },
  get "issue.document_locked"() { return t("activity.verbs.lockedADocument"); },
  get "issue.document_unlocked"() { return t("activity.verbs.unlockedADocument"); },
  get "issue.document_deleted"() { return t("activity.verbs.deletedADocument"); },
  get "issue.monitor_scheduled"() { return t("activity.verbs.scheduledAMonitor"); },
  get "issue.monitor_triggered"() { return t("activity.verbs.triggeredAMonitor"); },
  get "issue.monitor_cleared"() { return t("activity.verbs.clearedAMonitor"); },
  get "issue.monitor_skipped"() { return t("activity.verbs.skippedAMonitor"); },
  get "issue.monitor_exhausted"() { return t("activity.verbs.exhaustedAMonitor"); },
  get "issue.monitor_recovery_wake_queued"() { return t("activity.verbs.queuedAMonitorRecoveryWake"); },
  get "issue.monitor_recovery_issue_created"() { return t("activity.verbs.createdAMonitorRecoveryIssue"); },
  get "issue.monitor_escalated_to_board"() { return t("activity.verbs.escalatedAMonitorToTheBoard"); },
  get "issue.deleted"() { return t("activity.verbs.deletedTheIssue"); },
  get "issue.successful_run_handoff_required"() { return t("activity.verbs.runFinishedWithoutAClearNextStep"); },
  get "issue.successful_run_handoff_resolved"() { return t("activity.verbs.nextStepChosen"); },
  get "issue.successful_run_handoff_escalated"() { return t("activity.verbs.runFinishedWithoutANextStepRecoveryEscalated"); },
  get "issue.cross_issue_influence_cap_rejected"() { return t("activity.verbs.hitThePerRunCrossTaskWriteCap"); },
  get "issue.cross_issue_influence_observed"() { return t("activity.verbs.madeACrossTaskWrite"); },
  get "issue.attribution_spoof_rejected"() { return t("activity.verbs.triedToChooseItsOwnResponsibleUser"); },
  get "issue.recovery_action_opened"() { return t("activity.verbs.openedASourceScopedRecoveryAction"); },
  get "issue.workspace_recovered"() { return t("activity.verbs.savedWorkRecovered"); },
  get "issue.workspace_recovery_requested"() { return t("activity.verbs.requestedWorkspaceRecovery"); },
  get "issue.recovery_action_resolved"() { return t("activity.verbs.resolvedTheRecoveryAction"); },
  get "issue.recovery_action_escalated"() { return t("activity.verbs.escalatedTheRecoveryAction"); },
  get "issue.accepted_plan_decomposition_updated"() { return t("activity.verbs.updatedTheAcceptedPlanDecomposition"); },
  get "agent.created"() { return t("activity.verbs.createdAnAgent"); },
  get "agent.updated"() { return t("activity.verbs.updatedTheAgent"); },
  get "agent.paused"() { return t("activity.verbs.pausedTheAgent"); },
  get "agent.resumed"() { return t("activity.verbs.resumedTheAgent"); },
  get "agent.error_cleared"() { return t("activity.verbs.clearedTheAgentError"); },
  get "agent.terminated"() { return t("activity.verbs.terminatedTheAgent"); },
  get "heartbeat.invoked"() { return t("activity.verbs.invokedAHeartbeat"); },
  get "heartbeat.cancelled"() { return t("activity.verbs.cancelledAHeartbeat"); },
  get "heartbeat.output_stale_source_resolved"() { return t("activity.verbs.systemFoldedAStaleRun"); },
  get "heartbeat.output_stale_recovery_recursion_refused"() { return t("activity.verbs.refusedRecoveryOnRecoveryEscalation"); },
  get "approval.created"() { return t("activity.verbs.requestedApproval"); },
  get "approval.approved"() { return t("activity.verbs.approved"); },
  get "approval.rejected"() { return t("activity.verbs.rejected"); },
  get "issue.thread_interaction_created"() { return t("activity.verbs.askedForADecision"); },
  get "issue.thread_interaction_accepted"() { return t("activity.verbs.acceptedTheRequest"); },
  get "issue.thread_interaction_rejected"() { return t("activity.verbs.rejectedTheRequest"); },
  get "issue.thread_interaction_answered"() { return t("activity.verbs.answeredTheRequest"); },
  get "issue.thread_interaction_withdrawn"() { return t("activity.verbs.withdrewTheRequest"); },
  get "issue.thread_interaction_cancelled"() { return t("activity.verbs.cancelledTheRequest"); },
  get "issue.thread_interaction_skipped"() { return t("activity.verbs.skippedTheRequest"); },
  get "issue.thread_interaction_dismissed"() { return t("activity.verbs.deferredTheRequest"); },
  get "issue.thread_interaction_expired"() { return t("activity.verbs.expiredTheRequest"); },
  get "issue.thread_interaction_item_verdicts_submitted"() { return t("activity.verbs.submittedVerdictsOnTheRequest"); },
  get "issue.stalled_review_decided"() { return t("activity.verbs.recordedAReviewVerdict"); },
};

/**
 * `issue.stalled_review_decided` carries the verb the actor chose, so the line
 * names the verdict ("approved the review") rather than the generic action.
 * Mirrors `StalledReviewDecisionAction` in shared.
 */
const STALLED_REVIEW_DECISION_LABELS: Record<string, string> = {
  get approve() { return t("activity.verbs.approvedTheReview"); },
  get request_changes() { return t("activity.verbs.requestedChangesOnTheReview"); },
  get send_back() { return t("activity.verbs.sentTheReviewBackToWork"); },
};

/**
 * `issue.thread_interaction_accepted` / `_rejected` fire for *every* interaction
 * kind, not only for a review. A task suggestion or a question is accepted, not
 * approved, so the kind on the event picks the verb. Kinds absent from a map
 * keep the neutral "accepted the request" wording from the tables above, which
 * is also the fallback for an event that carries no kind.
 */
const INTERACTION_ACCEPTED_LABELS: Record<string, string> = {
  get request_confirmation() { return t("activity.verbs.approvedTheRequest"); },
  get request_checkbox_confirmation() { return t("activity.verbs.approvedTheRequest"); },
  get suggest_tasks() { return t("activity.verbs.acceptedTheTaskSuggestions"); },
  get ask_user_questions() { return t("activity.verbs.acceptedTheAnswers"); },
};

const INTERACTION_REJECTED_LABELS: Record<string, string> = {
  get request_confirmation() { return t("activity.verbs.rejectedTheRequest"); },
  get request_checkbox_confirmation() { return t("activity.verbs.rejectedTheRequest"); },
  get suggest_tasks() { return t("activity.verbs.declinedTheTaskSuggestions"); },
  get ask_user_questions() { return t("activity.verbs.declinedTheQuestions"); },
};

/**
 * Kind-aware wording for an interaction outcome, or `null` when the tables
 * above already say it well enough.
 */
function formatInteractionOutcomeLabel(action: string, details: ActivityDetails): string | null {
  const table = action === "issue.thread_interaction_accepted"
    ? INTERACTION_ACCEPTED_LABELS
    : action === "issue.thread_interaction_rejected"
      ? INTERACTION_REJECTED_LABELS
      : null;
  if (!table) return null;
  const kind = typeof details?.interactionKind === "string" ? details.interactionKind : null;
  return kind ? table[kind] ?? null : null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function humanizeValue(value: unknown): string {
  if (typeof value !== "string") return value == null ? t("activity.values.none") : String(value);
  return t(`activity.values.${value}`, { defaultValue: value.replace(/_/g, " ") });
}

function isActivityParticipant(value: unknown): value is ActivityParticipant {
  const record = asRecord(value);
  if (!record) return false;
  return record.type === "agent" || record.type === "user";
}

function isActivityIssueReference(value: unknown): value is ActivityIssueReference {
  return asRecord(value) !== null;
}

function readParticipants(details: ActivityDetails, key: string): ActivityParticipant[] {
  const value = details?.[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isActivityParticipant);
}

function readIssueReferences(details: ActivityDetails, key: string): ActivityIssueReference[] {
  const value = details?.[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isActivityIssueReference);
}

function formatUserLabel(userId: string | null | undefined, options: ActivityFormatOptions = {}): string {
  if (!userId || userId === "local-board") return t("activity.verbs.board");
  if (options.currentUserId && userId === options.currentUserId) return t("activity.verbs.you");
  const profile = options.userProfileMap?.get(userId);
  if (profile) return profile.label;
  return t("activity.dynamic.user", { id: userId.slice(0, 5) });
}

function formatParticipantLabel(participant: ActivityParticipant, options: ActivityFormatOptions): string {
  if (participant.type === "agent") {
    const agentId = participant.agentId ?? "";
    return options.agentMap?.get(agentId)?.name ?? t("activity.dynamic.agent");
  }
  return formatUserLabel(participant.userId, options);
}

function formatIssueReferenceLabel(reference: ActivityIssueReference): string {
  if (reference.identifier) return reference.identifier;
  if (reference.title) return reference.title;
  if (reference.id) return reference.id.slice(0, 8);
  return t("activity.dynamic.task");
}

function formatChangedEntityLabel(
  singular: string,
  plural: string,
  labels: string[],
): string {
  if (labels.length <= 0) return plural;
  if (labels.length === 1) return `${singular} ${labels[0]}`;
  return `${labels.length} ${plural}`;
}

function readNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return null;
}

function readStringArrayLength(value: unknown): number {
  if (!Array.isArray(value)) return 0;
  return value.filter((entry) => typeof entry === "string" && entry.length > 0).length;
}

function formatAcceptedPlanDecompositionDetail(details: ActivityDetails): string | null {
  if (!details) return null;
  const status = typeof details.status === "string" ? details.status : null;
  const requested = readNumber(details.requestedChildCount);
  const totalChildren = readStringArrayLength(details.childIssueIds);
  const newlyCreated = readStringArrayLength(details.newlyCreatedChildIssueIds);
  const reused = Math.max(0, totalChildren - newlyCreated);
  const parts: string[] = [];
  if (newlyCreated > 0) parts.push(t("activity.dynamic.createdNew", { count: newlyCreated }));
  if (reused > 0) parts.push(t("activity.dynamic.reusedExisting", { count: reused }));
  if (parts.length === 0 && requested !== null) parts.push(t("activity.dynamic.requestedCount", { count: requested }));
  const summary = parts.length > 0 ? parts.join(", ") : null;
  if (status === "completed" && summary) return t("activity.dynamic.decompositionSummary", { summary });
  if (status === "completed") return t("activity.verbs.decompositionCompleted");
  if (status === "in_flight" && summary) return t("activity.dynamic.decompositionFlight", { summary });
  return summary;
}

function formatIssueUpdatedVerb(details: ActivityDetails): string | null {
  if (!details) return null;
  const previous = asRecord(details._previous) ?? {};
  if (details.status !== undefined) {
    const from = previous.status;
    const to = humanizeValue(details.status === "in_review" && details.externalConversationState === "waiting" ? "idle" : details.status);
    return from
      ? t("activity.dynamic.statusFromOn", { from: humanizeValue(from), to })
      : t("activity.dynamic.statusToOn", { to });
  }
  if (details.priority !== undefined) {
    const from = previous.priority;
    return from
      ? t("activity.dynamic.priorityFromOn", { from: humanizeValue(from), to: humanizeValue(details.priority) })
      : t("activity.dynamic.priorityToOn", { to: humanizeValue(details.priority) });
  }
  return null;
}

function formatAssigneeName(details: ActivityDetails, options: ActivityFormatOptions): string | null {
  if (!details) return null;
  const agentId = details.assigneeAgentId;
  const userId = details.assigneeUserId;
  if (typeof agentId === "string" && agentId) {
    return options.agentMap?.get(agentId)?.name ?? t("activity.dynamic.agent");
  }
  if (typeof userId === "string" && userId) {
    return formatUserLabel(userId, options);
  }
  return null;
}

function formatIssueUpdatedAction(details: ActivityDetails, options: ActivityFormatOptions = {}): string | null {
  if (!details) return null;
  const previous = asRecord(details._previous) ?? {};
  const parts: string[] = [];

  if (details.status !== undefined) {
    const from = previous.status;
    const to = humanizeValue(details.status === "in_review" && details.externalConversationState === "waiting" ? "idle" : details.status);
    parts.push(
      from
        ? t("activity.dynamic.statusFrom", { from: humanizeValue(from), to })
        : t("activity.dynamic.statusTo", { to }),
    );
  }
  if (details.priority !== undefined) {
    const from = previous.priority;
    parts.push(
      from
        ? t("activity.dynamic.priorityFrom", { from: humanizeValue(from), to: humanizeValue(details.priority) })
        : t("activity.dynamic.priorityTo", { to: humanizeValue(details.priority) }),
    );
  }
  if (details.assigneeAgentId !== undefined || details.assigneeUserId !== undefined) {
    const assigneeName = formatAssigneeName(details, options);
    parts.push(assigneeName ? t("activity.dynamic.assignee", { name: assigneeName }) : t("activity.verbs.clearedTheResponsible"));
  }
  if (details.reviewPolicy !== undefined) {
    // `null` is the default ("anyone can approve"), so it must not read as
    // "changed the review policy to none" (PAP-16506).
    parts.push(t("activity.dynamic.reviewPolicy", { policy: formatReviewPolicyValue(details.reviewPolicy) }));
  }
  if (details.title !== undefined) parts.push(t("activity.verbs.updatedTheTitle"));
  if (details.description !== undefined) parts.push(t("activity.verbs.updatedTheDescription"));

  return parts.length > 0 ? parts.join(", ") : null;
}

function formatStructuredIssueChange(input: {
  action: string;
  details: ActivityDetails;
  options: ActivityFormatOptions;
  forIssueDetail: boolean;
}): string | null {
  const details = input.details;
  if (!details) return null;

  if (input.action === "issue.blockers_updated") {
    const added = readIssueReferences(details, "addedBlockedByIssues").map(formatIssueReferenceLabel);
    const removed = readIssueReferences(details, "removedBlockedByIssues").map(formatIssueReferenceLabel);
    if (added.length > 0 && removed.length === 0) {
      const changed = formatChangedEntityLabel(t("activity.verbs.blocker"), t("activity.verbs.blockers"), added);
      return input.forIssueDetail ? t("activity.dynamic.added", { item: changed }) : t("activity.dynamic.addedTo", { item: changed });
    }
    if (removed.length > 0 && added.length === 0) {
      const changed = formatChangedEntityLabel(t("activity.verbs.blocker"), t("activity.verbs.blockers"), removed);
      return input.forIssueDetail ? t("activity.dynamic.removed", { item: changed }) : t("activity.dynamic.removedFrom", { item: changed });
    }
    return input.forIssueDetail ? t("activity.verbs.updatedBlockers") : t("activity.verbs.updatedBlockersOn");
  }

  if (input.action === "issue.reviewers_updated" || input.action === "issue.approvers_updated") {
    const added = readParticipants(details, "addedParticipants").map((participant) => formatParticipantLabel(participant, input.options));
    const removed = readParticipants(details, "removedParticipants").map((participant) => formatParticipantLabel(participant, input.options));
    const singular = input.action === "issue.reviewers_updated" ? t("activity.verbs.reviewer") : t("activity.verbs.approver");
    const plural = input.action === "issue.reviewers_updated" ? t("activity.verbs.reviewers") : t("activity.verbs.approvers");
    if (added.length > 0 && removed.length === 0) {
      const changed = formatChangedEntityLabel(singular, plural, added);
      return input.forIssueDetail ? t("activity.dynamic.added", { item: changed }) : t("activity.dynamic.addedTo", { item: changed });
    }
    if (removed.length > 0 && added.length === 0) {
      const changed = formatChangedEntityLabel(singular, plural, removed);
      return input.forIssueDetail ? t("activity.dynamic.removed", { item: changed }) : t("activity.dynamic.removedFrom", { item: changed });
    }
    return input.forIssueDetail ? t("activity.dynamic.updated", { items: plural }) : t("activity.dynamic.updatedOn", { items: plural });
  }

  return null;
}

export function formatActivityVerb(
  action: string,
  details?: Record<string, unknown> | null,
  options: ActivityFormatOptions = {},
): string {
  if (action.startsWith("tool_gateway.")) {
    const rawTool = typeof details?.tool === "string"
      ? details.tool
      : typeof details?.upstreamToolName === "string"
        ? details.upstreamToolName
        : t("activity.verbs.anAppAction");
    const tool = rawTool.replace(/[._-]+/g, " ");
    const isTest = details?.source === "test";
    if (action === "tool_gateway.call_completed") return t("activity.dynamic.toolCompleted", { verb: isTest ? t("activity.verbs.tested") : t("activity.verbs.used"), tool });
    if (action === "tool_gateway.call_allowed") return t("activity.dynamic.toolAllowed", { verb: isTest ? t("activity.verbs.startedATestOf") : t("activity.verbs.wasAllowedToUse"), tool });
    if (action === "tool_gateway.call_denied") return t("activity.dynamic.toolBlocked", { tool });
    if (action === "tool_gateway.approval_requested") return t("activity.dynamic.toolAsked", { tool });
    if (action === "tool_gateway.session_created") return t("activity.verbs.openedAnAppSessionFor");
    if (action === "tool_gateway.session_rejected") return t("activity.verbs.wasBlockedFromOpeningAnAppSessionFor");
    if (action === "tool_gateway.discovery") return t("activity.verbs.discoveredAppActionsFor");
  }

  if (action === "issue.updated") {
    const issueUpdatedVerb = formatIssueUpdatedVerb(details);
    if (issueUpdatedVerb) return issueUpdatedVerb;
  }

  if (action === "issue.stalled_review_decided") {
    const decision = typeof details?.action === "string" ? details.action : null;
    const label = decision ? STALLED_REVIEW_DECISION_LABELS[decision] : null;
    if (label) return t("activity.dynamic.outcomeOn", { label });
  }

  const outcomeLabel = formatInteractionOutcomeLabel(action, details);
  if (outcomeLabel) return t("activity.dynamic.outcomeOn", { label: outcomeLabel });

  const structuredChange = formatStructuredIssueChange({
    action,
    details,
    options,
    forIssueDetail: false,
  });
  if (structuredChange) return structuredChange;

  return ACTIVITY_ROW_VERBS[action] ?? action.replace(/[._]/g, " ");
}

export function formatIssueActivityAction(
  action: string,
  details?: Record<string, unknown> | null,
  options: ActivityFormatOptions = {},
): string {
  if (action === "issue.updated") {
    const issueUpdatedAction = formatIssueUpdatedAction(details, options);
    if (issueUpdatedAction) return issueUpdatedAction;
  }

  const structuredChange = formatStructuredIssueChange({
    action,
    details,
    options,
    forIssueDetail: true,
  });
  if (structuredChange) return structuredChange;

  if (action === "issue.accepted_plan_decomposition_updated") {
    const detail = formatAcceptedPlanDecompositionDetail(details);
    if (detail) return detail;
  }

  if (action === "issue.stalled_review_decided") {
    const decision = typeof details?.action === "string" ? details.action : null;
    const label = decision ? STALLED_REVIEW_DECISION_LABELS[decision] : null;
    if (label) return label;
  }

  const outcomeLabel = formatInteractionOutcomeLabel(action, details);
  if (outcomeLabel) return outcomeLabel;

  if (action.startsWith("issue.monitor_") && details) {
    const serviceName = typeof details.serviceName === "string" && details.serviceName.trim()
      ? details.serviceName.trim()
      : null;
    const base = ISSUE_ACTIVITY_LABELS[action] ?? action.replace(/[._]/g, " ");
    return serviceName ? t("activity.dynamic.monitorService", { action: base, service: serviceName }) : base;
  }

  if (
    (
      action === "issue.document_created" ||
      action === "issue.document_updated" ||
      action === "issue.document_locked" ||
      action === "issue.document_unlocked" ||
      action === "issue.document_deleted"
    ) &&
    details
  ) {
    const key = typeof details.key === "string" ? details.key : t("activity.dynamic.document");
    const title = typeof details.title === "string" && details.title ? ` (${details.title})` : "";
    return `${ISSUE_ACTIVITY_LABELS[action] ?? action} ${key}${title}`;
  }

  return ISSUE_ACTIVITY_LABELS[action] ?? action.replace(/[._]/g, " ");
}
