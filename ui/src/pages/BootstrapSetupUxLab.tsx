import { Trans } from "react-i18next";
import { t, useTranslation } from "@/i18n";
import type { ReactElement, ReactNode } from "react";
import { Loader2, ShieldCheck, Terminal, TriangleAlert } from "lucide-react";
import { BOOTSTRAP_FALLBACK_COMMAND } from "@/bootstrapSetup";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type LabFixtureKey =
  | "signed-out-private"
  | "signed-in-private"
  | "claiming"
  | "claim-error"
  | "claim-success"
  | "public-invite-only";

const FIXTURE_LABELS: Record<LabFixtureKey, string> = {
  get "signed-out-private"() { return t("bootstrapLab.1AuthenticatedPrivateSignedOutBrowserClaimAvailable"); },
  get "signed-in-private"() { return t("bootstrapLab.2AuthenticatedPrivateSignedInClaimCTAPrimary"); },
  get claiming() { return t("bootstrapLab.3AuthenticatedPrivateClaimInFlight"); },
  get "claim-error"() { return t("bootstrapLab.4AuthenticatedPrivateClaimErrorEG409AlreadyClaimed"); },
  get "claim-success"() { return t("bootstrapLab.5AuthenticatedPrivateClaimSucceededRedirectPending"); },
  get "public-invite-only"() { return t("bootstrapLab.6AuthenticatedPublicInviteOnlyNoBrowserClaim"); },
};

const FIXTURE_ORDER: LabFixtureKey[] = [
  "signed-out-private",
  "signed-in-private",
  "claiming",
  "claim-error",
  "claim-success",
  "public-invite-only",
];

function CliFallback({ hasActiveInvite }: { hasActiveInvite: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="mt-6 border-t border-border pt-5">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Terminal className="size-4 text-muted-foreground" aria-hidden />
        <span>{t("auth.bootstrap.preferToFinishSetupFromTheHost")}</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {hasActiveInvite
          ? t("bootstrapLab.aBootstrapInviteIsAlreadyActiveCheckYourPaperclipStartupLogsForTheFirs2df6cc")
          : t("bootstrapLab.runThisCommandOnTheHostThatRunsPaperclipToPrintAOneTimeFirstAdminInviteURL")}
      </p>
      <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-muted/30 p-3 font-mono text-xs">
{BOOTSTRAP_FALLBACK_COMMAND}
      </pre>
    </div>
  );
}

function StateChrome({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl py-10">
      <Card className="block p-6">{children}</Card>
    </div>
  );
}

function SignedOutPrivate() {
  const { t } = useTranslation();
  return (
    <StateChrome>
      <h1 className="text-xl font-semibold">{t("auth.bootstrap.finishSettingUpThisPaperclip")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("auth.bootstrap.noAdminHasClaimedThisInstanceYetSignInOrCreateYourPaperclipAccountToBec00578")}
      </p>
      <div className="mt-5">
        <Button asChild>
          <a href="/auth?next=/">{t("mcp.connect.signInCreateAccount")}</a>
        </Button>
      </div>
      <CliFallback hasActiveInvite={false} />
    </StateChrome>
  );
}

function SignedInPrivate() {
  const { t } = useTranslation();
  return (
    <StateChrome>
      <h1 className="text-xl font-semibold">{t("auth.bootstrap.finishSettingUpThisPaperclip")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("auth.bootstrap.noAdminHasClaimedThisInstanceYetClaimItNowToBecomeTheFirstAdminAndStartOnboarding")}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button>{t("auth.bootstrap.claimThisInstance")}</Button>
        <span className="text-sm text-muted-foreground"><Trans i18nKey="bootstrapLab.signedIn" components={[<span className="font-medium text-foreground" />]} /></span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {t("auth.bootstrap.wrongAccount")}{" "}
        <a href="/auth?next=/" className="underline underline-offset-2">
          {t("auth.bootstrap.switchAccount")}
        </a>
        .
      </p>
      <CliFallback hasActiveInvite={false} />
    </StateChrome>
  );
}

function ClaimingPrivate() {
  const { t } = useTranslation();
  return (
    <StateChrome>
      <h1 className="text-xl font-semibold">{t("auth.bootstrap.finishSettingUpThisPaperclip")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("auth.bootstrap.noAdminHasClaimedThisInstanceYetClaimItNowToBecomeTheFirstAdminAndStartOnboarding")}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button disabled>
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
          {t("bootstrapLab.claiming")}
        </Button>
        <span className="text-sm text-muted-foreground"><Trans i18nKey="bootstrapLab.signedIn" components={[<span className="font-medium text-foreground" />]} /></span>
      </div>
      <CliFallback hasActiveInvite={false} />
    </StateChrome>
  );
}

function ClaimErrorPrivate() {
  const { t } = useTranslation();
  return (
    <StateChrome>
      <h1 className="text-xl font-semibold">{t("auth.bootstrap.finishSettingUpThisPaperclip")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("auth.bootstrap.noAdminHasClaimedThisInstanceYetClaimItNowToBecomeTheFirstAdminAndStartOnboarding")}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button>{t("auth.bootstrap.claimThisInstance")}</Button>
        <span className="text-sm text-muted-foreground"><Trans i18nKey="bootstrapLab.signedIn" components={[<span className="font-medium text-foreground" />]} /></span>
      </div>
      <div
        role="alert"
        className="mt-4 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
      >
        <TriangleAlert className="mt-0.5 size-4 flex-shrink-0" aria-hidden />
        <div>
          <p className="font-medium">{t("auth.bootstrap.someoneElseHasAlreadyClaimedThisInstance")}</p>
          <p className="mt-1 text-destructive/90"><Trans i18nKey="bootstrapLab.refreshInvite" components={[<span className="font-mono" />]} /></p>
        </div>
      </div>
      <CliFallback hasActiveInvite={false} />
    </StateChrome>
  );
}

function ClaimSuccess() {
  const { t } = useTranslation();
  return (
    <StateChrome>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-9 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="size-5" aria-hidden />
        </div>
        <div>
          <h1 className="text-xl font-semibold">{t("bootstrapLab.youReTheInstanceAdmin")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("bootstrapLab.setupIsCompleteTakingYouToOnboardingToCreateYourFirstOrganization")}
          </p>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <Loader2 className="size-4 animate-spin text-muted-foreground" aria-hidden />
        <span className="text-sm text-muted-foreground">{t("bootstrapLab.redirecting")}</span>
      </div>
      <div className="mt-5">
        <Button asChild variant="outline">
          <a href="/">{t("auth.bootstrap.continueToDashboard")}</a>
        </Button>
      </div>
    </StateChrome>
  );
}

function PublicInviteOnly() {
  const { t } = useTranslation();
  return (
    <StateChrome>
      <h1 className="text-xl font-semibold">{t("auth.bootstrap.thisPaperclipIsWaitingOnItsFirstAdmin")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("bootstrapLab.thisInstanceRunsInInviteOnlyModeTheOperatorMustGenerateAOneTimeFirstAdd8ebf2")}
      </p>
      <CliFallback hasActiveInvite />
      <p className="mt-4 text-xs text-muted-foreground">
        {t("bootstrapLab.browserBasedClaimIsIntentionallyDisabledInPublicModeSoAnyoneOnTheNetwo264a8b")}
      </p>
    </StateChrome>
  );
}

const FIXTURE_BODIES: Record<LabFixtureKey, ReactElement> = {
  "signed-out-private": <SignedOutPrivate />,
  "signed-in-private": <SignedInPrivate />,
  claiming: <ClaimingPrivate />,
  "claim-error": <ClaimErrorPrivate />,
  "claim-success": <ClaimSuccess />,
  "public-invite-only": <PublicInviteOnly />,
};

export function BootstrapSetupUxLab() {
  const { t } = useTranslation();
  return (
    <div className="bg-background min-h-screen pb-16">
      <header className="border-b border-border bg-muted/20">
        <div className="mx-auto max-w-3xl px-6 py-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("bootstrapLab.uxLab")}</p>
          <h1 className="mt-1 text-2xl font-semibold">{t("bootstrapLab.bootstrapPendingSetupStates")}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground"><Trans i18nKey="bootstrapLab.reference" components={[<span className="font-mono" />, <a className="underline underline-offset-2" href="/PAP/issues/PAP-10113" />, <a className="underline underline-offset-2" href="/PAP/issues/PAP-10114" />, <span className="font-mono" />, <span className="font-mono" />]} /></p>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-12 px-6 pt-10">
        {FIXTURE_ORDER.map((key) => (
          <section key={key} aria-labelledby={`lab-${key}`}>
            <h2
              id={`lab-${key}`}
              className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground"
            >
              {FIXTURE_LABELS[key]}
            </h2>
            <div className="rounded-lg border border-dashed border-border/70 bg-muted/10 p-2">
              {FIXTURE_BODIES[key]}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
