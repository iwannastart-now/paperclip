import { t, useTranslation } from "@/i18n";
import { InlineBanner } from "@/components/InlineBanner";
import { webhookUrlWarningReason } from "@/lib/webhook-url-warning";

const warnings = {
  loopback: {
    get title() { return t("routines.webhookWarnings.otherAppsCanTReachThisLocalhostURL"); },
    get message() { return t("routines.webhookWarnings.thisAddressPointsBackToTheMachineSendingTheRequestServicesSuchAsGitHub05bf92"); },
  },
  private: {
    get title() { return t("routines.webhookWarnings.thisWebhookURLAppearsToBePrivate"); },
    get message() { return t("routines.webhookWarnings.onlySendersWithAccessToThisNetworkCanReachThisAddressAppsOnThePublicIn1f005f"); },
  },
  tailscale: {
    get title() { return t("routines.webhookWarnings.thisTailscaleURLMayNotBePublic"); },
    get message() { return t("routines.webhookWarnings.tailscaleServeIsPrivateToYourTailnetEvenWithHTTPSAppsOutsideYourTailnecde332"); },
  },
  https: {
    get title() { return t("routines.webhookWarnings.useHTTPSForWebhooksFromOtherApps"); },
    get message() { return t("routines.webhookWarnings.thisURLUsesHTTPManyAppsRequireHTTPSAndHTTPDoesNotEncryptWebhookCredentialsOrPayloads"); },
  },
  invalid: {
    get title() { return t("routines.webhookWarnings.checkTheWebhookURL"); },
    get message() { return t("routines.webhookWarnings.thisIsNotAValidHTTPOrHTTPSURLYourSendingAppNeedsACompleteAddressItCanReach"); },
  },
};

export function WebhookUrlWarning({ url }: { url: string }) {
  const { t } = useTranslation();
  const reason = webhookUrlWarningReason(url);
  if (!reason) return null;
  const warning = warnings[reason];
  return <InlineBanner tone="warning" title={warning.title}>
    <div className="space-y-2">
      <p>{warning.message}</p>
      <p>{t("routines.webhookWarnings.youCanContinueForLocalOrPrivateNetworkUseForPublicSendersUseAPubliclyReachableHTTPSURL")}</p>
      <a className="underline underline-offset-4" href="https://docs.paperclip.ing/reference/deploy/https/" target="_blank" rel="noopener noreferrer">{t("routines.webhookWarnings.learnHowToSetUpHTTPSAndPublicAccess")}</a>
    </div>
  </InlineBanner>;
}
