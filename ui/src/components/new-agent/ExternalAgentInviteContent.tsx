import { t, useTranslation } from "@/i18n";
import { useId } from "react";
import { AGENT_ROLES, AGENT_ROLE_LABELS } from "@paperclipai/shared";
import type { MuseInvitationDraft } from "@/lib/muse-invitation-draft";
import { Input } from "../ui/input";
import { Link } from "@/lib/router";
import { ArrowLeft, Bot, Check, Circle, CircleAlert, Loader2 } from "lucide-react";
import { AdapterMark } from "../AdapterMark";
import { AgentSetupPrompt } from "../AgentSetupPrompt";
import { Button } from "../ui/button";
import { DialogDescription, DialogTitle } from "../ui/dialog";
import { cn } from "@/lib/utils";

export type ExternalAgentPreset = "dot" | "grok_bot" | "muse" | "hermes" | "other";
export type DotConnectionState = {
  phase: "waiting" | "connected" | "subscribed" | "testing" | "finishing" | "ready";
  problem?: "event_timeout" | "prompt_unavailable" | "offline" | "agent_unavailable";
};

const presets = [
  { id: "dot", name: "Dot", adapter: "openai_dot", get description() { return t("agents.external.yourDotInChatGPT"); } },
  { id: "grok_bot", name: "Grok Bot", adapter: "grok_bot", get description() { return t("agents.external.anExistingBotInGrok"); } },
  { id: "muse", get name() { return t("agents.external.musePersonalAgent"); }, adapter: "muse", get description() { return t("agents.external.yourPersonalMuseAtMuseAi"); } },
  { id: "hermes", name: "Hermes", adapter: "hermes_gateway", get description() { return t("agents.external.anExistingHermesAgent"); } },
  { id: "other", get name() { return t("agents.external.other"); }, adapter: "http", get description() { return t("agents.external.anyAgentThatCanConnectToPaperclip"); } },
] as const;

export function ExternalAgentPresetPicker({ onSelect, dotDisabledReason, grokDisabledReason, museEnabled = false }: { onSelect: (preset: ExternalAgentPreset) => void; dotDisabledReason?: string; grokDisabledReason?: string; museEnabled?: boolean }) {
  return <div className={cn("grid grid-cols-2 gap-3", !museEnabled && "sm:grid-cols-4")}>
    {presets.filter(preset => preset.id !== "muse" || museEnabled).map(preset => <button
      key={preset.id}
      type="button"
      onClick={() => onSelect(preset.id)}
      disabled={preset.id === "dot" && !!dotDisabledReason || preset.id === "grok_bot" && !!grokDisabledReason}
      title={preset.id === "dot" ? dotDisabledReason : preset.id === "grok_bot" ? grokDisabledReason : undefined}
      className="flex aspect-square flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card px-3 py-4 text-center transition-colors disabled:opacity-50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <AdapterMark type={preset.adapter} className="size-8" />
      <span className="text-sm font-medium">{preset.name}</span>
      <span className="sr-only">{preset.description}</span>
    </button>)}
  </div>;
}

const checks = [
  { get title() { return t("agents.external.connectedToPaperclip"); }, get description() { return t("agents.external.yourDotHasConnectedToThisAgent"); } },
  { get title() { return t("agents.external.taskUpdatesEnabled"); }, get description() { return t("agents.external.yourDotIsSubscribedToNewAssignmentsAndMessages"); } },
  { get title() { return t("agents.external.testEventConfirmed"); }, get description() { return t("agents.external.yourDotReceivedOurTestAndRepliedToPaperclip"); } },
];

/** Controlled by server evidence in the invite controller, never by copying a prompt. */
export function DotConnectionChecks({ state }: { state: DotConnectionState }) {
  const { t } = useTranslation();
  const completed = { waiting: 0, connected: 1, subscribed: 2, testing: 2, finishing: 3, ready: 3 }[state.phase];
  const message = state.problem === "agent_unavailable" ? t("agents.external.connectionChecksPassedButThisAgentCannotReceiveTasksResolveTheAgentSSe3d1c1c")
    : state.problem === "offline" ? t("agents.external.connectionUpdatesPausedReconnectToCheckTheLatestStatus")
    : state.problem === "prompt_unavailable" ? t("agents.external.thisSetupPromptWasReplacedInAnotherWindowCreateAFreshPromptToContinue")
    : state.problem === "event_timeout" ? t("agents.external.yourDotConnectedButHasnTConfirmedTheTestEventAskItToCheckPaperclipThenRetry")
    : state.phase === "finishing" ? t("agents.external.yourDotConfirmedTheTestEventPaperclipIsFinishingAgentSetup")
    : state.phase === "ready" ? t("agents.external.yourDotIsReadyForTasksMessagesCanTravelBothWays")
    : state.phase === "waiting" ? t("agents.external.watchingForYourDotUpdatesWillAppearHereAutomatically")
    : state.phase === "connected" ? t("agents.external.yourDotConnectedWaitingForItToEnableTaskUpdates")
    : t("agents.external.waitingForYourDotToConfirmATestEventNoTaskWillBeCreated");
  return <section aria-label={t("agents.external.dotConnectionChecks")} className="space-y-4">
    <ol className="space-y-4">
      {checks.map((check, index) => {
        const done = index < completed;
        const failed = index === completed && state.problem === "event_timeout";
        const active = index === completed && !state.problem;
        const Icon = done ? Check : failed ? CircleAlert : active ? Loader2 : Circle;
        return <li key={check.title} className="flex items-start gap-3" aria-current={active ? "step" : undefined}>
          <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", done ? "bg-accent text-foreground" : failed ? "text-destructive" : "text-muted-foreground")}>
            <Icon className={cn("size-4", active && "animate-spin motion-reduce:animate-none")} />
          </span>
          <div className="min-w-0 pt-0.5">
            <p className={cn("text-sm", done || active || failed ? "font-medium" : "text-muted-foreground")}>
              {check.title}<span className="sr-only">{done ? t("agents.external.complete") : failed ? t("agents.external.needsAttention") : active ? t("agents.external.inProgress") : t("agents.external.waiting")}</span>
            </p>
            {done && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{check.description}</p>}
          </div>
        </li>;
      })}
    </ol>
    <p role={state.problem && state.problem !== "prompt_unavailable" ? "alert" : "status"} aria-live="polite" className={cn("text-sm leading-relaxed", state.problem && state.problem !== "prompt_unavailable" ? "text-destructive" : "text-muted-foreground")}>{message}</p>
  </section>;
}

export type MuseConnectionState = {
  paired: boolean;
  receiverDetected: boolean;
  backgroundReplyVerified: boolean;
  ready: boolean;
  finishing?: boolean;
  testing?: boolean;
  problem?: "no_recent_response" | "prompt_unavailable" | "offline" | "agent_unavailable" | "disconnected" | "disabled" | "connection_expired";
};

/** Receiver contact is separate from an authenticated, independent worker reply. */
export function MuseConnectionChecks({ state }: { state: MuseConnectionState }) {
  const { t } = useTranslation();
  const milestones = [
    { title: t("agents.external.pairedWithPaperclip"), done: state.paired, description: t("agents.external.paperclipAuthorizedTheScopedMuseAgentConnection") },
    { title: t("agents.external.receiverDetected"), done: state.receiverDetected, description: t("agents.external.paperclipObservedAPublicReceiverCheckOnlyAnAuthenticatedReplyConfirmsMuseCanWork") },
    { title: t("agents.external.backgroundReplyVerified"), done: state.backgroundReplyVerified, description: t("agents.external.museRepliedToAnIndependentBackgroundTest") },
  ];
  const checksPassed = milestones.every(item => item.done);
  const message = state.problem === "offline" ? t("agents.external.connectionUpdatesPausedRefreshToCheckTheLatestEvidence")
    : state.problem === "disconnected" ? t("agents.external.disconnectedTheseAreTheLastObservedConnectionChecksDetectorCleanupAndW365aca")
    : state.problem === "connection_expired" ? t("agents.external.thisMuseConnectionExpiredReconnectMuseWithAFreshSetupPromptPreviousChed71352")
    : state.problem === "disabled" ? t("agents.external.museIsDisabledTheseAreTheLastObservedConnectionChecksNewWorkCannotStart")
    : state.problem === "prompt_unavailable" ? t("agents.external.thisSetupPromptWasReplacedOrExpiredCreateAFreshPromptToContinue")
    : state.problem === "agent_unavailable" ? t("agents.external.connectionChecksPassedResolveThisAgentSSetupOrApprovalBlockerBeforeAssigningTasks")
    : state.problem === "no_recent_response" ? t("agents.external.noRecentResponseOpenMuseToCheckTheCurrentConversationAndHostnamePermis83ee90")
    : state.testing ? t("agents.external.waitingForMuseToReplyToTheCurrentBackgroundTest")
    : checksPassed && state.ready ? t("agents.external.museIsReadyForTasksAllConnectionChecksAndAgentSetupPassed")
    : checksPassed ? t("agents.external.allConnectionChecksPassedPaperclipIsFinishingAgentSetup")
    : !state.paired ? t("agents.external.watchingForMuseToPairCopyTheSetupPromptIntoYourCurrentMuseConversation")
    : !state.receiverDetected ? t("agents.external.museIsPairedWaitingForTheFirstPersistedReceiverContact")
    : t("agents.external.receiverDetectedWaitingForMuseToReplyToTheBackgroundTest");
  return <section aria-label={t("agents.external.museConnectionChecks")} className="space-y-4">
    <ol className="space-y-4">
      {milestones.map(item => <li key={item.title} className="flex items-start gap-3">
        <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", item.done ? "bg-accent text-foreground" : "text-muted-foreground")}>
          {item.done ? <Check className="size-4" /> : <Circle className="size-4" />}
        </span>
        <div className="min-w-0 pt-0.5">
          <p className={cn("text-sm", item.done ? "font-medium" : "text-muted-foreground")}>
            {item.title}<span className="sr-only">{item.done ? t("agents.external.complete") : t("agents.external.waiting")}</span>
          </p>
          {item.done && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>}
        </div>
      </li>)}
    </ol>
    <p role="status" aria-live="polite" className="text-sm leading-relaxed text-muted-foreground">{message}</p>
  </section>;
}

/** Shared presentation for the invitation flow. The caller owns invitations and watching. */
export function ExternalAgentInviteContent({
  preset, prompt, companyName, connection, onSelect, onBack, onClose, onCopied, onRetry, onNewPrompt,
  dotDisabledReason, grokDisabledReason, busy = false, error, approvalHref, museEnabled = false, museConnection, museDraft, onMuseDraftChange, onMuseContinue,
}: {
  museEnabled?: boolean;
  museConnection?: MuseConnectionState;
  museDraft?: MuseInvitationDraft;
  onMuseDraftChange?: (draft: MuseInvitationDraft) => void;
  onMuseContinue?: () => void;
  dotDisabledReason?: string;
  grokDisabledReason?: string;
  busy?: boolean;
  error?: string;
  approvalHref?: string;
  preset: ExternalAgentPreset | null;
  prompt: string;
  companyName: string;
  connection: DotConnectionState;
  onSelect: (preset: ExternalAgentPreset) => void;
  onBack: () => void;
  onClose: () => void;
  onCopied: () => void;
  onRetry: () => void;
  onNewPrompt: () => void;
}) {
  const { t } = useTranslation();
  const detailsId = useId();
  const muse = preset === "muse";
  const museDetails = muse && !!museDraft;
  const museAwaitingInvitation = muse && !museDetails && !museConnection && !approvalHref;
  const museReady = muse && !!museConnection?.ready && museConnection.paired && museConnection.receiverDetected && museConnection.backgroundReplyVerified && !museConnection.problem && !museConnection.testing;
  const provider = presets.find(item => item.id === preset);
  const dot = preset === "dot";
  const ready = museReady || (dot && connection.phase === "ready" && !connection.problem);
  const connecting = dot && connection.phase !== "waiting";
  const progressLabel = connection.problem === "agent_unavailable" ? t("agents.external.agentUnavailable")
    : connection.problem === "offline" ? t("agents.external.updatesPaused")
    : connection.problem === "event_timeout" ? t("agents.external.needsAttentiond6f57")
    : connection.phase === "finishing" ? t("agents.external.finishingSetup")
    : connection.phase === "connected" ? t("aiConnections.connecting") : t("agents.external.confirmingConnection");
  return <>
    <div className="min-h-0 space-y-6 overflow-y-auto px-6 pb-6 pt-8 sm:px-8">
      <div className="space-y-3 pr-5">
        {muse && <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="size-4" />{t("common.back")}</Button>}
        {provider && <AdapterMark type={provider.adapter} className="size-10" />}
        <div className="space-y-2">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {!provider ? t("agents.external.inviteAnExternalAgent") : muse ? ready ? t("agents.external.museIsConnected") : museDetails || museAwaitingInvitation ? t("agents.external.inviteYourMuse") : t("agents.external.connectYourMuse") : dot ? ready ? t("agents.external.yourDotIsConnected") : t("agents.external.connectYourDot") : preset === "hermes" ? t("agents.external.inviteYourHermesAgent") : t("agents.external.inviteYourAgent")}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {!provider ? t("agents.externalText.bringAgent", { company: companyName })
              : muse ? museDetails ? t("agents.externalText.nameMuse", { company: companyName })
              : museAwaitingInvitation ? t("agents.external.museRequiresAnAuthenticatedPaperclipInstanceWithAPublicHTTPSURLAndACompanyOperatorAccount")
              : ready ? t("agents.externalText.museReady", { company: companyName })
              : !prompt && !museConnection?.paired ? t("agents.external.weReCheckingWhetherThisInstanceCanPrepareMuseSetup")
              : t("agents.external.pasteTheSetupPromptIntoYourCurrentMuseConversationCompleteConnectPaperbb93f2")
              : ready ? t("agents.externalText.dotReady", { company: companyName })
              : connection.problem === "agent_unavailable" ? t("agents.external.yourDotIsConnectedThisAgentMustBeAvailableInPaperclipBeforeItCanReceiveAssignments")
              : connection.phase === "finishing" ? t("agents.external.yourDotHasConnectedAndConfirmedTaskUpdatesPaperclipIsPreparingItForAssignments")
              : connecting ? t("agents.external.yourDotHasConnectedWeReCheckingThatTaskUpdatesCanTravelBothWays")
              : dot ? t("agents.external.copyTheSetupPromptAndSendItToYourDotInChatGPTYourDotWillConnectItselfWeLlWatchForItHere")
              : preset === "hermes" ? t("agents.externalText.inviteHermes") : t("agents.externalText.inviteAgent")}
          </DialogDescription>
        </div>
      </div>
      {error && <div role="alert" className="space-y-3 text-sm text-destructive"><p>{error}</p>{!museAwaitingInvitation && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("agents.detail.tryAgain")}</Button>}</div>}
      {!provider ? <><ExternalAgentPresetPicker onSelect={onSelect} dotDisabledReason={dotDisabledReason} grokDisabledReason={grokDisabledReason} museEnabled={museEnabled} />
        {dotDisabledReason && <p className="text-sm text-muted-foreground">{dotDisabledReason}</p>}{grokDisabledReason && grokDisabledReason !== dotDisabledReason && <p className="text-sm text-muted-foreground">{grokDisabledReason}</p>}</>
        : approvalHref ? <p className="text-sm text-muted-foreground">{t("agents.externalText.approvalNeeded", { provider: muse ? "Muse" : "Dot" })}</p>
        : museAwaitingInvitation ? busy ? <p role="status" className="text-sm text-muted-foreground">{t("agents.external.loadingMuseInvitation")}</p> : null
        : muse && busy && !museDetails && !prompt && !museConnection?.paired ? <p role="status" className="text-sm text-muted-foreground">{t("agents.external.loadingMuseSetup")}</p>
        : museDetails ? <form id={detailsId} className="space-y-4" onSubmit={event => { event.preventDefault(); if (museDraft.name.trim() && !busy) onMuseContinue?.(); }}>
          <div className="space-y-2">
            <label htmlFor={`${detailsId}-name`} className="text-sm font-medium">{t("agents.config.agentName")}</label>
            <Input id={`${detailsId}-name`} disabled={busy} autoFocus maxLength={100} value={museDraft.name} placeholder="Muse" onChange={event => onMuseDraftChange?.({ ...museDraft, name: event.target.value })} />
          </div>
          <div className="space-y-2">
            <label htmlFor={`${detailsId}-role`} className="text-sm font-medium">{t("agents.properties.role")}</label>
            <select id={`${detailsId}-role`} disabled={busy} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={museDraft.role} onChange={event => {
              const role = AGENT_ROLES.find(value => value === event.target.value);
              if (role) onMuseDraftChange?.({ ...museDraft, role });
            }}>{AGENT_ROLES.map(role => <option key={role} value={role}>{AGENT_ROLE_LABELS[role]}</option>)}</select>
          </div>
          <p className="text-xs text-muted-foreground">{t("agents.external.museUsesItsOwnApprovedToolsProviderUsageAndCostAreUnavailableToPaperclip")}</p>
        </form>
        : muse && museConnection ? <>
          <MuseConnectionChecks state={museConnection} />
          {museConnection.problem === "no_recent_response" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("agents.external.testBackgroundReply")}</Button>}
          {museConnection.problem === "offline" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("agents.external.refreshConnection")}</Button>}
          {!museConnection.paired && <a href="https://muse.ai" target="_blank" rel="noopener noreferrer" className="inline-flex text-sm text-foreground underline underline-offset-4">{t("agents.external.openMuse")}</a>}
          <p className="text-xs text-muted-foreground">{t("agents.external.receiverContactIsPersistedInBatchesAndMayLagSetupNeverCreatesATaskProv645f34")}</p>
        </>
        : busy && !prompt && connection.phase === "waiting" ? <p role="status" className="text-sm text-muted-foreground">{t("agents.external.preparingYourInvitation")}</p> : dot ? <>
        <div className="border-t pt-6"><DotConnectionChecks state={connection} />
          {connection.phase === "waiting" && <p className="mt-4 text-xs text-muted-foreground">{t("agents.external.dotUsesYourOpenAIAccountProviderUsageAndCostArenTReportedToPaperclip")}</p>}</div>
        {connection.problem === "event_timeout" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("agents.external.retryTestEvent")}</Button>}
        {connection.problem === "offline" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("agents.external.reconnectUpdates")}</Button>}
      </> : <p className="text-sm leading-relaxed text-muted-foreground">{t("agents.externalText.invitationDescription", { company: companyName })}</p>}
    </div>
    <div className="flex items-center justify-between gap-3 border-t px-6 py-4 sm:px-8">
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={muse ? onClose : provider ? onBack : onClose}>
          {provider && !muse && <ArrowLeft className="size-4" />}{muse ? ready ? t("agents.external.close") : t("agents.external.saveExit") : provider ? t("agents.external.back") : t("agents.external.cancel")}
        </Button>
      </div>
      {provider && (approvalHref ? <Button asChild><Link to={approvalHref} onClick={onClose}>{t("agents.external.reviewApproval")}</Link></Button>
        : museDetails ? <Button type="submit" form={detailsId} disabled={busy || !museDraft.name.trim()}>{busy ? t("agents.external.preparing") : t("agents.external.continue")}</Button>
        : ready ? <Button onClick={onClose}>{t("agents.select.done")}</Button>
        : museAwaitingInvitation ? <Button disabled={busy} onClick={onRetry}>{busy ? t("agents.external.loadingSetup") : t("agents.external.refreshSetup")}</Button>
        : muse ? museConnection?.problem === "disconnected" || museConnection?.problem === "connection_expired" ? <Button disabled={busy} onClick={onNewPrompt}>{t("agents.external.reconnectMuse")}</Button>
          : museConnection?.problem === "prompt_unavailable" ? <Button disabled={busy} onClick={onNewPrompt}>{t("agents.external.createANewPrompt")}</Button>
          : !museConnection?.paired && prompt ? <AgentSetupPrompt key={prompt} prompt={prompt} label={t("agents.external.copySetupPrompt")} title={t("agents.external.connectYourMuse")} agent={{ name: "Muse", icon: <Bot className="size-5" /> }} description={t("agents.external.sendThisWholePromptToYourCurrentMuseConversation")} align="end" className="min-w-0 shrink" onCopied={onCopied} />
          : busy ? <Button disabled>{t("agents.external.preparing")}</Button>
          : <Button asChild><a href="https://muse.ai" target="_blank" rel="noopener noreferrer">{t("agents.external.openMuse")}</a></Button>
        : connecting ? <Button disabled aria-live="polite">
          {!connection.problem && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {progressLabel}
        </Button>
        : dot && connection.problem === "prompt_unavailable" ? <Button disabled={busy} onClick={onNewPrompt}>{t("agents.external.createANewPrompt")}</Button>
        : !prompt || busy ? <Button disabled>{busy ? t("agents.external.preparing") : t("agents.external.waitingForDot")}</Button>
        : <AgentSetupPrompt
          key={preset}
          prompt={prompt}
          label={dot ? t("agents.external.copySetupPrompt") : t("agents.external.copyInvitationPrompt")}
          title={dot ? t("agents.external.connectYourDot") : t("agents.external.inviteYourAgent")}
          description={dot ? t("agents.external.sendThisWholePromptToYourDotInChatGPT") : t("agents.external.sendThisWholePromptToYourAgent")}
          agent={dot ? { name: "Dot", src: "/brands/adapters/openai-dot.svg" } : undefined}
          align="end"
          className="min-w-0 shrink"
          onCopied={onCopied}
        />)}
    </div>
  </>;
}
