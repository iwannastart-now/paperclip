import { Trans } from "react-i18next";
import { t, useTranslation } from "@/i18n";
import { useState } from "react";
import { AlertTriangle, CircleHelp, ExternalLink, Loader2 } from "lucide-react";
import type { ChatEndpoint } from "@/api/chatEndpoints";
import { chatEndpointsApi } from "@/api/chatEndpoints";
import { CopyText } from "@/components/CopyText";
import { SetupWizardFooter } from "@/components/SetupWizard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Link } from "@/lib/router";
import { gitHubAppSettingsUrl } from "./GitHubAppIdentity";

export function GitHubConnectionRecoveryNotice({ endpoint }: { endpoint: ChatEndpoint }) {
  const { t } = useTranslation();
  if (!["attention", "revoked"].includes(endpoint.status)) return null;
  return (
    <section aria-label={t("apps.githubRecovery.githubConnectionNeedsRepair")} className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="min-w-0 space-y-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">{endpoint.status === "revoked" ? t("apps.githubRecovery.githubBotIsDisconnected") : t("apps.githubRecovery.githubConnectionNeedsRepair")}</h2>
          <p className="text-sm">{t("apps.githubRecovery.reconnectThisBotToRestoreGitHubReviewsAndMentionsStartWithTheAppAlreadySavedInPaperclip")}</p>
        </div>
        <Button asChild><Link to={`/apps/chat/connect?provider=github&resume=${endpoint.id}&reconnect=1`}>{t("apps.githubRecovery.reconnectGitHub")}</Link></Button>
        {(endpoint.lastError || endpoint.healthMessage) && <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground">{t("apps.githubRecovery.connectionDetails")}</summary>
          <p className="mt-2 break-words">{endpoint.lastError ?? endpoint.healthMessage}</p>
        </details>}
      </div>
    </section>
  );
}

export const GITHUB_APP_CREDENTIAL_FIELDS = ["privateKey", "webhookSecret", "clientSecret"] as const;
export type GitHubAppCredentialField = typeof GITHUB_APP_CREDENTIAL_FIELDS[number];
export type GitHubAppCredentials = { appId: string; privateKey: string; webhookSecret: string; clientSecret?: string };

function CredentialLabel({ id, label, help }: { id: string; label: string; help: string }) {
  const { t } = useTranslation();
  return <div className="flex items-center gap-1.5">
    <Label htmlFor={id}>{label}</Label>
    <Tooltip><TooltipTrigger asChild><button type="button" aria-label={t("apps.githubRecovery.helpWith", { label })} className="rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <CircleHelp className="size-3.5" aria-hidden="true" />
    </button></TooltipTrigger><TooltipContent className="max-w-xs">{help}</TooltipContent></Tooltip>
  </div>;
}

export function GitHubAppRecovery({ endpoint, reconnect, credentialFields, requireAllCredentialFields = false, rotateWebhookSecret = false, rotationAlreadyCommitted = false, onConnect, onExit }: {
  endpoint: ChatEndpoint;
  reconnect: boolean;
  credentialFields?: readonly GitHubAppCredentialField[];
  requireAllCredentialFields?: boolean;
  rotateWebhookSecret?: boolean;
  rotationAlreadyCommitted?: boolean;
  onConnect: (credentials?: GitHubAppCredentials) => Promise<void>;
  onExit: () => void;
}) {
  const { t } = useTranslation();
  const [replace, setReplace] = useState(!!credentialFields || !reconnect);
  const [credentials, setCredentials] = useState<GitHubAppCredentials>({ appId: endpoint.botExternalId ?? "", privateKey: "", webhookSecret: "" });
  const [privateKeyDraft, setPrivateKeyDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [rotationSecret, setRotationSecret] = useState("");
  const [rotationGeneration, setRotationGeneration] = useState<string | null>(null);
  const [rotationUncertain, setRotationUncertain] = useState(false);
  const needsPrivateKey = !credentialFields || credentialFields.includes("privateKey");
  const needsWebhookSecret = credentialFields ? credentialFields.includes("webhookSecret") : !reconnect && !["active", "paused", "revoked"].includes(endpoint.status);
  const appName = endpoint.botLabel ?? endpoint.setup?.github?.appName ?? t("apps.githubRecovery.yourExistingApp");
  const appIdInvalid = !!credentials.appId.trim() && !/^\d+$/.test(credentials.appId.trim());
  const keyInvalid = !!credentials.privateKey.trim() && !/-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(credentials.privateKey);
  const keyLoaded = !!credentials.privateKey.trim() && !keyInvalid && !privateKeyDraft;
  const incomplete = credentialFields
    ? !credentialFields.length || appIdInvalid || keyInvalid || (requireAllCredentialFields
      ? credentialFields.some(field => !credentials[field]?.trim())
      : credentialFields.every(field => !credentials[field]?.trim()))
    : replace && (!credentials.appId.trim() || !credentials.privateKey.trim() || appIdInvalid || keyInvalid || (needsWebhookSecret && !credentials.webhookSecret.trim()));
  const actionLabel = pending ? t("apps.githubRecovery.checkingGitHub") : replace ? (reconnect ? t("apps.githubRecovery.verifyAndReconnect") : t("apps.githubRecovery.connectExistingApp")) : t("apps.githubRecovery.reconnectSavedApp");
  async function connect() {
    setPending(true);
    setError("");
    try { await onConnect(replace ? credentials : undefined); }
    catch (cause) { setError(cause instanceof Error ? cause.message : t("apps.githubRecovery.couldNotReconnectGitHubTryAgain")); }
    finally { setPending(false); }
  }
  async function checkSavedRotation(expected: string | null | undefined) {
    try {
      const saved = await chatEndpointsApi.get(endpoint.id);
      if (expected !== undefined && (saved.setup?.credentialRotationId ?? null) === expected) {
        setRotationUncertain(false);
        return true;
      }
      setRotationSecret("");
      setRotationGeneration(null);
      setError(t("apps.githubRecovery.theWebhookSecretChangedButThisPageDidNotReceiveItGenerateAnotherSecretAndUpdateGitHub"));
    } catch {
      // A failed status read cannot establish that the earlier secret is current.
    }
    setRotationUncertain(true);
    return false;
  }
  async function generateSecret() {
    const previousGeneration = rotationGeneration ?? (rotationSecret ? undefined : endpoint.setup?.credentialRotationId ?? null);
    setPending(true);
    setError("");
    try {
      const result = await chatEndpointsApi.generateSetupSecret(endpoint.id);
      setRotationSecret(result.webhookSecret);
      setRotationGeneration(result.credentialRotationId ?? null);
      setRotationUncertain(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("apps.githubRecovery.couldNotGenerateTheWebhookSecretTryAgain"));
      setRotationUncertain(true);
      await checkSavedRotation(previousGeneration);
    }
    finally { setPending(false); }
  }
  return <div className="space-y-6">
    {reconnect && <div className="space-y-3">
      <p className="text-sm"><Trans i18nKey="apps.githubRecovery.rich0" values={{ value0: appName }} components={[<strong />]} /></p>
      <p className="text-sm text-muted-foreground">{t("apps.githubRecovery.yourAgentRepositoryChoicesReviewSettingsAndTaskHistoryStayAttachedToTh526262")}</p>
    </div>}
    {rotateWebhookSecret && <section aria-label={t("apps.githubRecovery.rotateWebhookSecret")} className="space-y-3">
      <h2 className="text-base font-semibold">{t("apps.githubRecovery.rotateTheWebhookSecret")}</h2>
      <p className="text-sm">{rotationAlreadyCommitted ? t("apps.githubRecovery.theRotatedSecretIsSavedReconnectUsingThatValuePaperclipWillCheckGitHubSSignedDelivery") : <><Trans i18nKey="apps.githubRecovery.rotateHelp" components={[<a href={gitHubAppSettingsUrl(endpoint)} target="_blank" rel="noreferrer" className="underline" />]} /></>}</p>
      <p className="text-sm text-muted-foreground">{t("apps.githubRecovery.generatingImmediatelyInvalidatesThePreviousSecretThisValueIsShownOnlyHe5dbcc")}</p>
      <Button type="button" variant="outline" disabled={pending} onClick={() => void generateSecret()}>{rotationSecret || rotationAlreadyCommitted ? t("apps.githubRecovery.generateAnotherSecret") : t("apps.githubRecovery.generateWebhookSecret")}</Button>
      {rotationUncertain && <p role="status" className="text-sm">{t("apps.githubRecovery.theActiveSecretIsNotConfirmedCheckItsSavedStatusBeforeUsingAnEarlierValue")}</p>}
      {rotationUncertain && rotationSecret && <Button type="button" variant="outline" disabled={pending} onClick={async () => {
        setPending(true);
        try { if (await checkSavedRotation(rotationGeneration ?? undefined)) setError(""); }
        finally { setPending(false); }
      }}>{t("apps.githubRecovery.checkSavedSecretStatus")}</Button>}
      {rotationSecret && !rotationUncertain && <div className="space-y-2">
        <Label htmlFor="github-rotation-secret">{t("apps.githubRecovery.newWebhookSecret")}</Label>
        <Input id="github-rotation-secret" type="password" autoComplete="off" disabled={pending} readOnly value={rotationSecret} />
        {!pending && <CopyText text={rotationSecret} ariaLabel={t("apps.githubRecovery.copyWebhookSecret")} className="text-sm underline">{t("apps.githubRecovery.copyWebhookSecret")}</CopyText>}
      </div>}
    </section>}
    {error && <div role="alert" className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
      <p className="font-medium">{rotateWebhookSecret ? t("apps.githubRecovery.couldNotFinishSecretRotation") : replace ? t("apps.githubRecovery.couldNotReconnectThisApp") : t("apps.githubRecovery.couldNotReconnectTheSavedApp")}</p>
      <p className="break-words">{error}</p>
      <p>{rotateWebhookSecret ? t("apps.githubRecovery.useTheNewestSecretInGitHubAppSettingsThenRetryReconnectingAfterGitHubVerifiesDelivery") : t("apps.githubRecovery.tryAgainIfTheServiceIsTemporarilyUnavailableIfGitHubRejectedTheSavedKe48a51c")}</p>
    </div>}
    {reconnect && !rotateWebhookSecret && !credentialFields && <Button variant="link" className="h-auto p-0" disabled={pending} onClick={() => { setReplace(!replace); setError(""); }}>
      {replace ? t("apps.githubRecovery.useSavedCredentialsInstead") : t("apps.githubRecovery.replaceAppCredentials")}
    </Button>}
    {replace && <div className="space-y-6">
      <div className="space-y-2 text-sm">
        <h2 className="text-base font-semibold">{reconnect ? t("apps.githubRecovery.replaceCredentialsForTheSameApp") : t("apps.githubRecovery.connectYourExistingGitHubApp")}</h2>
        <p><Trans i18nKey="apps.githubRecovery.rich1" values={{ value0: t("apps.githubRecovery.openGitHubAppSettings"), value1: appName }} components={[<a href={gitHubAppSettingsUrl(endpoint)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline" />, <ExternalLink className="size-3.5" />, <strong />]} /></p>
        <p className="text-muted-foreground">{t("apps.githubRecovery.ifItSOwnedByAnOrganizationOpenThatOrganizationSSettingsDeveloperSettin841188")}</p>
        {credentialFields && <p className="text-muted-foreground">{t("apps.githubRecovery.enterTheRequestedCredentialsBelowOtherSavedCredentialsStayInPlace")}</p>}
      </div>
      {needsPrivateKey && <div className="space-y-2">
        <CredentialLabel id="github-app-id" label={t("apps.githubRecovery.appID")} help={t("apps.githubRecovery.theNumericAppIDOnTheGitHubAppSSettingsPageThisIsDifferentFromItsClientIDOrInstallationID")} />
        <p id="github-app-id-help" className="text-sm text-muted-foreground"><Trans i18nKey="apps.githubRecovery.rich2" values={{ value0: t("apps.githubRecovery.appID"), value1: reconnect && t("apps.githubRecovery.theSavedIDIsFilledInWhenAvailable") }} components={[<strong />]} /></p>
        <Input id="github-app-id" aria-describedby="github-app-id-help" inputMode="numeric" value={credentials.appId} disabled={pending} aria-invalid={appIdInvalid} onChange={event => setCredentials({ ...credentials, appId: event.target.value })} />
        {appIdInvalid && <p role="alert" className="text-sm text-destructive">{t("apps.githubRecovery.useTheNumericAppIDNotTheClientID")}</p>}
      </div>}
      {needsPrivateKey && <div className="space-y-2">
        <CredentialLabel id="github-private-key" label={t("apps.githubRecovery.privateKey")} help={t("apps.githubRecovery.uploadThePemFileDownloadedFromThisGitHubAppOrPasteItsEntireContentsInc149450")} />
        <ol id="github-private-key-help" className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li><Trans i18nKey="apps.githubRecovery.rich3" components={[<strong />, <strong />]} /></li>
          <li><Trans i18nKey="apps.githubRecovery.rich4" components={[<strong />]} /></li>
        </ol>
        <p className="text-sm text-muted-foreground">{t("apps.githubRecovery.youCanReuseAPemFileYouAlreadySavedGitHubCannotShowAnOldPrivateKeyAgaindac88b")}</p>
        <Input type="file" accept=".pem" aria-label={t("apps.githubRecovery.uploadPrivateKeyPEMFile")} disabled={pending} onChange={async event => {
          const file = event.target.files?.[0];
          if (!file) return;
          setFileError("");
          try {
            const privateKey = await file.text();
            setCredentials(current => ({ ...current, privateKey }));
            setPrivateKeyDraft("");
          } catch { setFileError(t("apps.githubRecovery.couldNotReadThisFileTryAgainOrPasteTheKeyBelow")); }
        }} />
        <Input id="github-private-key" type="password" autoComplete="off" placeholder={keyLoaded ? t("apps.githubRecovery.pasteAReplacementPEMKey") : t("apps.githubRecovery.orPasteTheCompletePEMKey")} aria-describedby="github-private-key-help" disabled={pending} value={privateKeyDraft} aria-invalid={keyInvalid}
          onPaste={event => { event.preventDefault(); setCredentials({ ...credentials, privateKey: event.clipboardData.getData("text") }); setPrivateKeyDraft(""); setFileError(""); }}
          onChange={event => { setPrivateKeyDraft(event.target.value); setCredentials({ ...credentials, privateKey: event.target.value }); }} />
        {keyLoaded && <p role="status" className="text-sm">{t("apps.githubRecovery.privateKeyLoadedPasteOrUploadAnotherKeyToReplaceIt")}</p>}
        {keyInvalid && <p role="alert" className="text-sm text-destructive">{t("apps.githubRecovery.useAPEMPrivateKeyIncludingItsBEGINAndENDLinesATokenOrClientSecretWonTWorkHere")}</p>}
        {fileError && <p role="alert" className="text-sm text-destructive">{fileError}</p>}
        <a className="inline-flex items-center gap-1 text-sm underline" href="https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/managing-private-keys-for-github-apps" target="_blank" rel="noreferrer">{t("apps.githubRecovery.githubSPrivateKeyInstructions")}<ExternalLink className="size-3.5" /></a>
      </div>}
      {needsWebhookSecret && <div className="space-y-2">
        <CredentialLabel id="github-webhook-secret" label={t("apps.githubRecovery.webhookSecret")} help={t("apps.githubRecovery.theSecretConfiguredForThisAppSWebhookItMustMatchGitHubExactly")} />
        <p className="text-sm text-muted-foreground">{t("apps.githubRecovery.useTheSecretSavedWhenYouConfiguredThisAppSWebhookIfYouNoLongerHaveItCh325878")}</p>
        <Input id="github-webhook-secret" type="password" autoComplete="off" disabled={pending} value={credentials.webhookSecret} onChange={event => setCredentials({ ...credentials, webhookSecret: event.target.value })} />
      </div>}
      {credentialFields?.includes("clientSecret") && <div className="space-y-2">
        <CredentialLabel id="github-client-secret" label={t("apps.githubRecovery.clientSecret")} help={t("apps.githubRecovery.theClientSecretForThisGitHubAppSUserAuthenticationLeaveTheSavedPrivateKeyInPlace")} />
        <Input id="github-client-secret" type="password" autoComplete="off" disabled={pending} value={credentials.clientSecret ?? ""} onChange={event => setCredentials({ ...credentials, clientSecret: event.target.value })} />
      </div>}
    </div>}
    <SetupWizardFooter onSaveExit={onExit} disabled={pending}>
      <Button aria-label={actionLabel} disabled={pending || incomplete || rotationUncertain || (rotateWebhookSecret && !rotationSecret && !rotationAlreadyCommitted)} onClick={() => void connect()}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        <span className="sm:hidden" aria-hidden="true">{pending ? t("apps.githubRecovery.checking") : reconnect ? t("apps.githubRecovery.reconnect") : t("apps.githubRecovery.connect")}</span>
        <span className="hidden sm:inline" aria-hidden="true">{actionLabel}</span>
      </Button>
    </SetupWizardFooter>
  </div>;
}
