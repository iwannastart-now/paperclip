import { t, useTranslation } from "@/i18n";
import { useId } from "react";
import { Check, Circle, Loader2 } from "lucide-react";
import { AGENT_ROLES, type CreateGrokInvitation, type DotPairing, type GrokConnection } from "@paperclipai/shared";
import { AdapterMark } from "../AdapterMark";
import { AgentSetupPrompt } from "../AgentSetupPrompt";
import { Button, buttonVariants } from "../ui/button";
import { CopyText } from "../CopyText";
import { Input } from "../ui/input";
import { NativeSelect } from "../ui/select";
import { DialogDescription, DialogTitle } from "../ui/dialog";
import { buildGrokAccessPrompt, buildGrokRoutinePrompt } from "@/lib/grok-bot-setup-prompt";
import { Link } from "@/lib/router";

export type GrokSetupStep = 0 | 1 | 2 | 3;
export interface GrokBotSetupContentProps {
  step: GrokSetupStep; companyName: string; details: CreateGrokInvitation;
  created: boolean; loading?: boolean; busy?: boolean; error?: string;
  managers: Array<{ id: string; name: string }>;
  connection?: GrokConnection; pairing: DotPairing | null; approvalHref?: string;
  webhookUrl: string; webhookKey: string; editingCredentials?: boolean;
  onEditCredentials?: () => void;
  onDetails: (details: CreateGrokInvitation) => void;
  onCredentials: (url: string, key: string) => void;
  onBack: () => void; onExit: () => void; onNext: () => void; onRetry: () => void;
}
const steps = ["agents.grokSetup.identifyBot", "agents.grokSetup.connectAccess", "agents.grokSetup.enableAssignments", "agents.grokSetup.verify"];
export function GrokBotSetupContent(p: GrokBotSetupContentProps) {
  const { t } = useTranslation();
  const pairingCodeId = useId();
  const binding = p.connection?.binding;
  const routine = binding?.routine;
  const exchange = routine?.lastExchange;
  const delivered = exchange?.status === "accepted" || exchange?.status === "acknowledged";
  const replied = !!routine?.verified && exchange?.status === "acknowledged";
  const ready = replied && p.connection?.agentLifecycleState === "ready" && !!p.connection.canConfigureConnection && !routine?.recoveryNeeded;
  const pending = exchange && ["prepared", "sending", "accepted"].includes(exchange.status) && Date.parse(exchange.expiresAt) > Date.now();
  const nextDisabled = p.busy || p.loading || !!p.approvalHref
    || p.step === 0 && (!p.details.name.trim() || !p.details.botName.trim())
    || p.step === 1 && !binding?.connected
    || p.step === 2 && ((!routine?.configured || p.editingCredentials) && (!p.webhookUrl || !p.webhookKey))
    || p.step === 3 && !ready && (!!pending || !!routine?.recoveryNeeded || !!replied);
  return <>
    <div className="min-h-0 space-y-6 overflow-y-auto px-6 pb-6 pt-8 sm:px-8">
      <div className="space-y-3 pr-5">
        <AdapterMark type="grok_bot" className="size-10" />
        <DialogTitle className="text-xl font-semibold tracking-tight">{ready ? t("agents.grokSetup.yourGrokBotIsConnected") : t("agents.grokSetup.connectYourGrokBot")}</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed">{ready ? t("agents.grokText.ready", { bot: p.details.botName, company: p.companyName }) : t("agents.grokText.bringBot", { company: p.companyName })}</DialogDescription>
      </div>
      <ol aria-label={t("agents.grokSetup.grokBotSetup")} className="grid grid-cols-4 gap-2 text-xs text-muted-foreground">
        {steps.map((label, index) => <li key={label} aria-current={p.step === index ? "step" : undefined} className={p.step === index ? "font-medium text-foreground" : ""}>{index + 1}. {t(label)}</li>)}
      </ol>
      {p.error && <div role="alert" className="space-y-2 text-sm text-destructive"><p>{p.error}</p><Button variant="outline" disabled={p.busy} onClick={p.onRetry}>{t("agents.detail.tryAgain")}</Button></div>}
      {p.loading ? <p role="status" className="text-sm text-muted-foreground">{t("agents.grokSetup.restoringSavedSetup")}</p> : p.approvalHref ? <p className="text-sm text-muted-foreground">{t("agents.grokSetup.anOrganizationAdminNeedsToApproveThisAgentSetupIsSavedAndWillResumeAfterApproval")}</p> : <>
        {p.step === 0 && <div className="space-y-4">
          <label className="block space-y-2 text-sm"><span>{t("agents.grokSetup.paperclipName")}</span><Input value={p.details.name} disabled={p.created} onChange={e => p.onDetails({ ...p.details, name: e.target.value })} autoComplete="off" maxLength={100} /></label>
          <label className="block space-y-2 text-sm"><span>{t("agents.grokSetup.botNameInGrok")}</span><Input value={p.details.botName} disabled={p.created} onChange={e => p.onDetails({ ...p.details, botName: e.target.value })} autoComplete="off" maxLength={100} /></label>
          <p className="text-xs text-muted-foreground">{t("agents.grokSetup.useTheNameShownInTheGrokBotDesktopAppBotWebLinksMayNoLongerWork")}</p>
          <label className="block space-y-2 text-sm"><span>{t("agents.properties.role")}</span><NativeSelect disabled={p.created} value={p.details.role ?? "general"} onChange={e => p.onDetails({ ...p.details, role: e.target.value as CreateGrokInvitation["role"] })}>{AGENT_ROLES.map(role => <option key={role} value={role}>{role.replaceAll("_", " ")}</option>)}</NativeSelect></label>
          <label className="block space-y-2 text-sm"><span>{t("agents.grokSetup.manager")}</span><NativeSelect disabled={p.created} value={p.details.reportsTo ?? ""} onChange={e => p.onDetails({ ...p.details, reportsTo: e.target.value || null })}><option value="">{t("agents.manager.noManager")}</option>{p.managers.map(manager => <option key={manager.id} value={manager.id}>{manager.name}</option>)}</NativeSelect></label>
        </div>}
        {p.step === 1 && <div className="space-y-4 text-sm">
          <p>{t("agents.grokSetup.copyTheConnectionInstructionsIntoYourBotSChatAddTheCustomMCPPluginAndCa24eed")}</p>
          {p.connection?.resourceUrl && <AgentSetupPrompt prompt={buildGrokAccessPrompt(p.connection.resourceUrl, p.details.botName)} label={t("agents.grokSetup.copyConnectionInstructions")} title={t("agents.grokSetup.connectPaperclipAccess")} description={t("agents.grokSetup.sendTheseInstructionsToYourBotThePairingCodeStaysInYourBrowser")} />}
          {!binding?.connected && p.pairing && <div className="space-y-2">
            <label htmlFor={pairingCodeId}>{t("agents.grokSetup.oneUsePairingCode")}</label>
            <div className="flex items-center gap-2">
              <Input id={pairingCodeId} value={p.pairing.pairingCode} readOnly type="password" autoComplete="off" />
              <CopyText text={p.pairing.pairingCode} ariaLabel={t("agents.grokSetup.copyPairingCode")} className={buttonVariants({ variant: "outline", size: "sm" })}>{t("agents.config.copyCode")}</CopyText>
            </div>
            <p className="text-xs text-muted-foreground">{t("agents.grokText.pairingExpiry", { time: new Date(p.pairing.expiresAt).toLocaleTimeString() })}</p>
          </div>}
          <p role="status" aria-live="polite" className="text-muted-foreground">{binding?.connected ? t("agents.grokSetup.agentAccessConnected") : t("agents.grokSetup.watchingForAuthorizationThisConnectionWorksAsTheNamedAgent")}</p>
          <p className="text-xs text-muted-foreground">{t("agents.grokSetup.grokPluginsAreAccountWideLinkingOneBotDoesNotIsolateItsCredentialsFromfc6724")}</p>
        </div>}
        {p.step === 2 && <div className="space-y-4 text-sm">
          <p>{t("agents.grokSetup.askYourBotToCreateAWebhookOnlyRoutineThenOpenItsWebhookPanelInTheDesktopApp")}</p>
          {binding && <AgentSetupPrompt prompt={buildGrokRoutinePrompt(binding.id, p.details.botName)} label={t("agents.grokSetup.copyRoutineInstructions")} title="agents.grokSetup.enableAssignments" description={t("agents.grokSetup.sendThisToTheConnectedBotTheRoutineWakesItWhenPaperclipWorkChanges")} />}
          <p className="text-xs text-muted-foreground">{t("agents.grokSetup.ifClickingTheRoutineDoesNothingUseTheWebhookURLNavigationLinkTheBotSupplies")}</p>
          {routine?.configured && !p.editingCredentials && !p.webhookUrl && !p.webhookKey ? <div className="space-y-2"><p role="status" className="text-muted-foreground">{t("agents.grokSetup.routineCredentialsAreStoredContinueToVerifyBothDirections")}</p>{p.onEditCredentials && <Button variant="outline" onClick={p.onEditCredentials} disabled={p.busy}>{t("agents.grokSetup.replaceRoutineCredentials")}</Button>}</div> : <>
            <label className="block space-y-2"><span>{t("adapters.config.webhookURL")}</span><Input value={p.webhookUrl} onChange={e => p.onCredentials(e.target.value, p.webhookKey)} type="password" autoComplete="off" spellCheck={false} /></label>
            <label className="block space-y-2"><span>{t("agents.grokSetup.webhookKey")}</span><Input value={p.webhookKey} onChange={e => p.onCredentials(p.webhookUrl, e.target.value)} type="password" autoComplete="off" spellCheck={false} /></label>
          </>}
          <p className="text-xs text-muted-foreground">{t("agents.grokSetup.copyTheseFieldsDirectlyFromGrokIntoPaperclipCredentialsAreStoredSecure1de4d4")}</p>
        </div>}
        {p.step === 3 && <section aria-label={t("agents.grokSetup.grokConnectionChecks")} className="space-y-4 text-sm">
          {[{ label: t("agents.grokSetup.assignmentDelivered"), done: delivered }, { label: t("agents.grokSetup.replyReceived"), done: replied }].map(check => <p key={check.label} className="flex items-center gap-3">{check.done ? <Check className="size-4" /> : pending ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" /> : <Circle className="size-4 text-muted-foreground" />}{check.label}<span className="text-muted-foreground">{check.done ? t("agents.grokSetup.complete") : t("agents.grokSetup.waiting")}</span></p>)}
          <p role="status" aria-live="polite" className="text-muted-foreground">{routine?.recoveryNeeded ? t("agents.grokSetup.recoveryNeededInspectGrokSActivityInThisAgentSConfigurationBeforeAnotherDelivery") : ready ? t("agents.grokSetup.bothDirectionsVerifiedYourBotIsReadyForTasks") : replied ? t("agents.grokSetup.bothDirectionsVerifiedPaperclipIsFinishingAgentSetup") : exchange?.status === "rejected" ? t("agents.grokSetup.theRoutineRejectedDeliveryCheckItsURLAndKeyThenTryAgain") : delivered ? t("agents.grokSetup.theRoutineAcceptedDeliveryWaitingForAnAuthenticatedReplyToPaperclip") : t("agents.grokSetup.sendAHarmlessChallengeThisCreatesNoTask")}</p>
          <p className="text-xs text-muted-foreground">{t("agents.grokSetup.grokRunsExternallyUsageAndSpendingAreNotReportedPaperclipContactDoesNo7b840f")}</p>
        </section>}
      </>}
    </div>
    <div className="flex items-center justify-between gap-3 border-t px-6 py-4 sm:px-8">
      <div className="flex items-center gap-2"><Button variant="ghost" onClick={p.onBack} disabled={p.busy}>{t("common.back")}</Button><Button variant="ghost" onClick={p.onExit} disabled={p.busy}>{t("agents.grokSetup.saveExit")}</Button></div>
      {p.approvalHref ? <Button asChild><Link to={p.approvalHref} onClick={p.onExit}>{t("agents.grokSetup.reviewApproval")}</Link></Button> : <Button onClick={p.onNext} disabled={nextDisabled}>{p.busy ? t("agents.advanced.saving") : ready ? t("agents.grokSetup.done") : p.step === 3 ? pending ? t("agents.grokSetup.waitingForReply") : replied ? t("agents.grokSetup.finishingSetup") : t("agents.grokSetup.verifyConnection") : t("agents.grokSetup.continue")}</Button>}
    </div>
  </>;
}
