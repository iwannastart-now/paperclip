import { Trans } from "react-i18next";
import { t, useTranslation } from "@/i18n";
import type { ReactNode } from "react";
import { ResponsibleUserDenialNotice } from "@/components/ResponsibleUserDenialNotice";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

/**
 * UX lab for PAP-12462 (P7): run "on behalf of {user}" surfacing + responsible-user
 * denial copy. Renders before/after of both surfaces with real design tokens so the
 * states can be captured for UX review. Route: /ux-lab/responsible-user-denial
 */

function LabSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border/70 bg-background/85 p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">{children}</div>
    </section>
  );
}

function BeforeAfter({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="text-(length:--text-micro) font-semibold uppercase tracking-(--tracking-caps) text-muted-foreground">
        {label}
      </div>
      <Card className="block border-border/60 p-3">{children}</Card>
    </div>
  );
}

/** A faithful copy of a run ledger row header (see IssueRunLedger.tsx). */
function RunLedgerRow({
  onBehalfOf,
  denial,
}: {
  onBehalfOf?: string | null;
  denial?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <article className="space-y-1.5 rounded-lg border border-border/60 px-3 py-2 text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-medium text-foreground">{t("denialLab.run")}</span>
        <span className="min-w-0 max-w-full truncate font-mono text-foreground">a1b2c3d4</span>
        <span>{t("denialLab.byCodexCoder")}</span>
        {onBehalfOf ? (
          <span className="min-w-0 max-w-full truncate text-muted-foreground">
            {t("common.onBehalfOf")} <span className="text-foreground">{onBehalfOf}</span>
          </span>
        ) : null}
        <span className="rounded-md border border-border px-1.5 py-0.5 text-(length:--text-micro) capitalize text-muted-foreground">
          {denial ? t("denialLab.failed") : t("denialLab.succeeded")}
        </span>
        <span className="ml-auto shrink-0">{t("denialLab.2mAgo")}</span>
      </div>
      <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
        <div className="min-w-0">
          <span className="text-foreground">{t("runLedger.elapsed")}</span> 1m 4s
        </div>
        <div className="min-w-0">
          <span className="text-foreground">{t("runLedger.lastUsefulAction")}</span> {t("denialLab.2mAgo")}
        </div>
        <div className="min-w-0">
          <span className="text-foreground">{t("issues.thread.stop")}</span> {denial ? t("runs.transcript.denied") : t("apps.channels.completed")}
        </div>
      </div>
      {denial}
    </article>
  );
}

/** A faithful copy of the run-detail header identity block (see AgentDetail.tsx RunDetail). */
function RunDetailHeader({ onBehalfOf, denial }: { onBehalfOf?: string | null; denial?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-lg font-semibold text-foreground">{t("denialLab.runA1b2c3d4")}</span>
        <span className="rounded-md border border-border px-1.5 py-0.5 text-(length:--text-micro) capitalize text-muted-foreground">
          {denial ? "failed" : "succeeded"}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-(length:--text-micro) text-muted-foreground">
        <span className="rounded bg-muted px-1.5 py-0.5 text-(length:--text-nano) font-medium uppercase tracking-wide">
          codex local
        </span>
        <span>anthropic/claude-opus-4-8</span>
      </div>
      {onBehalfOf ? (
        <div className="text-xs text-muted-foreground">
          {t("agents.detail.onBehalfOf")} <span className="text-foreground">{onBehalfOf}</span>
        </div>
      ) : null}
      {denial}
    </div>
  );
}

export function ResponsibleUserDenialUxLab() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-muted/20 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header>
          <div className="text-(length:--text-micro) font-semibold uppercase tracking-(--tracking-caps) text-muted-foreground">
            PAP-12462 · P7
          </div>
          <h1 className="mt-1 text-xl font-semibold text-foreground">
            {t("denialLab.runOnBehalfOfSurfacingDenialCopy")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("denialLab.beforeAfterOfTheTwoRunSurfacesAndTheFourDenialRelatedStates")}
          </p>
        </header>

        <LabSection
          title={t("denialLab.1RunIdentityOnBehalfOfUser")}
          description={t("denialLab.aRunActingForAHumanNowNamesThatUserOnBothTheIssueRunLedgerAndTheRunDetailHeader")}
        >
          <BeforeAfter label={t("denialLab.beforeRunLedger")}>
            <RunLedgerRow />
          </BeforeAfter>
          <BeforeAfter label={t("denialLab.afterRunLedger")}>
            <RunLedgerRow onBehalfOf="Ada Lovelace" />
          </BeforeAfter>
          <BeforeAfter label={t("denialLab.beforeRunDetail")}>
            <RunDetailHeader />
          </BeforeAfter>
          <BeforeAfter label={t("denialLab.afterRunDetail")}>
            <RunDetailHeader onBehalfOf="Ada Lovelace" />
          </BeforeAfter>
        </LabSection>

        <LabSection
          title={t("denialLab.2DenialStateResponsibleUserNotAuthorized")}
          description={t("denialLab.theAgentIsAllowedButTheUserTheRunActsForIsNotDistinctFromAPlainAgentLacksPermissionFailure")}
        >
          <BeforeAfter label={t("denialLab.beforeGenericFailureText")}>
            <div className="text-xs">
              <span className="text-red-600 dark:text-red-400">
                {t("denialLab.forbiddenActionNotPermitted")}
              </span>
              <span className="ml-1 text-muted-foreground">(RESPONSIBLE_USER_UNAUTHORIZED)</span>
            </div>
          </BeforeAfter>
          <BeforeAfter label={t("denialLab.afterActionableDenialCopy")}>
            <ResponsibleUserDenialNotice
              code="RESPONSIBLE_USER_UNAUTHORIZED"
              userName="Ada Lovelace"
            />
          </BeforeAfter>
        </LabSection>

        <LabSection
          title={t("denialLab.3DenialStateAgentLacksPermissionUnchanged")}
          description={t("denialLab.aDenialThatIsNOTAResponsibleUserCodeKeepsTheExistingGenericErrorCopyNob89221")}
        >
          <BeforeAfter label={t("denialLab.agentLacksPermissionFailure")}>
            <div className="text-xs">
              <span className="text-red-600 dark:text-red-400">
                {t("denialLab.forbiddenAgentIsNotPermittedToPerformThisAction")}
              </span>
              <span className="ml-1 text-muted-foreground">(deny_missing_membership)</span>
            </div>
          </BeforeAfter>
          <BeforeAfter label={t("denialLab.noResponsibleUserNoticeRendered")}>
            <div className="text-xs text-muted-foreground">
              {t("denialLab.responsibleUserDenialNoticeIntentionallyAbsentForNonResponsibleUserCodes")}
            </div>
          </BeforeAfter>
        </LabSection>

        <LabSection
          title={t("denialLab.4DenialStateResponsibleUserUnavailable")}
          description={t("denialLab.theUserThisRunActsForWasRemovedOrDeactivatedSteersTheAgentToMarkWorkBlocked")}
        >
          <BeforeAfter label={t("denialLab.beforeGenericFailureText")}>
            <div className="text-xs">
              <span className="text-red-600 dark:text-red-400">
                {t("denialLab.forbiddenResponsibleUserUnavailable")}
              </span>
              <span className="ml-1 text-muted-foreground">(RESPONSIBLE_USER_UNAVAILABLE)</span>
            </div>
          </BeforeAfter>
          <BeforeAfter label={t("denialLab.afterActionableDenialCopy")}>
            <ResponsibleUserDenialNotice
              code="RESPONSIBLE_USER_UNAVAILABLE"
              userName="Grace Hopper"
            />
          </BeforeAfter>
        </LabSection>

        <LabSection
          title={t("denialLab.inContextDenialInsideAFailedRunLedgerRow")}
          description={t("denialLab.howTheNoticeReadsWithinARunRowOnTheIssueTimeline")}
        >
          <BeforeAfter label={t("denialLab.unauthorized")}>
            <RunLedgerRow
              onBehalfOf="Ada Lovelace"
              denial={
                <ResponsibleUserDenialNotice
                  code="RESPONSIBLE_USER_UNAUTHORIZED"
                  userName="Ada Lovelace"
                />
              }
            />
          </BeforeAfter>
          <BeforeAfter label={t("agents.detail.unavailable")}>
            <RunLedgerRow
              onBehalfOf="Grace Hopper"
              denial={
                <ResponsibleUserDenialNotice
                  code="RESPONSIBLE_USER_UNAVAILABLE"
                  userName="Grace Hopper"
                />
              }
            />
          </BeforeAfter>
        </LabSection>

        <p className={cn("text-center text-(length:--text-micro) text-muted-foreground")}><Trans i18nKey="denialLab.source" components={[<code />]} /></p>
      </div>
    </div>
  );
}
