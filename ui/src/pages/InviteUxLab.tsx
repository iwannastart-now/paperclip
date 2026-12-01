import { Trans } from "react-i18next";
import { t, useTranslation } from "@/i18n";
// token-extraction: allowlisted — intentional one-off decoration (DECISION-SHEET.md B1
// user ruling). The bg-[...gradient...] / shadow-[...] literals in this demo/UX-lab page
// are deliberate one-off decoration, reverted from --gradient-extract-*/--shadow-extract-*
// tokens; the file is on the check-token-gates allowlist in ui/src/index.css.
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CompanyPatternIcon } from "@/components/CompanyPatternIcon";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Check,
  Clock3,
  ExternalLink,
  FlaskConical,
  KeyRound,
  Link2,
  Loader2,
  MailPlus,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";

const inviteRoleOptions = [
  {
    value: "viewer",
    get label() { return t("settings.invites.viewer"); },
    get description() { return t("settings.invites.canViewOrganizationWorkAndFollowAlong"); },
    get gets() { return t("inviteLab.roleAccess.viewOnlyOrganizationMembership"); },
  },
  {
    value: "operator",
    get label() { return t("remainingUi.operator"); },
    get description() { return t("settings.invites.canEditOrganizationWorkAndInvitePeople"); },
    get gets() { return t("inviteLab.roleAccess.fullEditingAndAuditAccessCannotApproveJoinRequestsOrManageMemberPermissions"); },
  },
  {
    value: "admin",
    get label() { return t("remainingUi.admin"); },
    get description() { return t("settings.invites.recommendedForOperatorsWhoNeedToInvitePeopleCreateAgentsAndApproveJoins"); },
    get gets() { return t("inviteLab.roleAccess.canCreateAgentsInviteUsersAssignTasksAndApproveJoinRequests"); },
  },
  {
    value: "owner",
    get label() { return t("settings.members.roles.owner"); },
    get description() { return t("settings.invites.fullOrganizationAccessIncludingMembershipManagement"); },
    get gets() { return t("inviteLab.roleAccess.everythingInAdminPlusManagingMembers"); },
  },
] as const;

const inviteHistory = [
  {
    id: "invite-active",
    state: "Active",
    humanRole: "operator",
    invitedBy: "Board User 25",
    email: "board25@paperclip.local",
    createdAt: "Apr 25, 2026, 9:00 AM",
    action: "Revoke",
    relatedLabel: "Review request",
  },
  {
    id: "invite-accepted",
    state: "Accepted",
    humanRole: "viewer",
    invitedBy: "Board User 24",
    email: "board24@paperclip.local",
    createdAt: "Apr 24, 2026, 8:15 AM",
    action: "Inactive",
    relatedLabel: "—",
  },
  {
    id: "invite-revoked",
    state: "Revoked",
    humanRole: "admin",
    invitedBy: "Board User 20",
    email: "board20@paperclip.local",
    createdAt: "Apr 20, 2026, 2:45 PM",
    action: "Inactive",
    relatedLabel: "—",
  },
  {
    id: "invite-expired",
    state: "Expired",
    humanRole: "owner",
    invitedBy: "Board User 19",
    email: "board19@paperclip.local",
    createdAt: "Apr 19, 2026, 7:10 PM",
    action: "Inactive",
    relatedLabel: "—",
  },
] as const;

const fieldClassName =
  "w-full border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-500";
const panelClassName = "border border-zinc-800 bg-zinc-950/95 p-6";

function LabSection({
  eyebrow,
  title,
  description,
  accentClassName,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  accentClassName?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-(--rad-28) border border-border/70 bg-background/80 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:p-5",
        accentClassName,
      )}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-(length:--text-micro) font-semibold uppercase tracking-(--tracking-caps) text-muted-foreground">
            {eyebrow}
          </div>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function StatusCard({
  icon,
  title,
  body,
  tone = "default",
}: {
  icon: ReactNode;
  title: string;
  body: string;
  tone?: "default" | "warn" | "success" | "error";
}) {
  const toneClassName = {
    default: "border-border/70 bg-background/85",
    warn: "border-amber-400/40 bg-amber-500/[0.08]",
    success: "border-emerald-400/40 bg-emerald-500/[0.08]",
    error: "border-rose-400/40 bg-rose-500/[0.08]",
  }[tone];

  return (
    <Card className={cn("rounded-(--rad-24) shadow-none", toneClassName)}>
      <CardHeader className="space-y-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-current/10 bg-background/70 text-muted-foreground">
          {icon}
        </div>
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription className="mt-2 text-sm leading-6">{body}</CardDescription>
        </div>
      </CardHeader>
    </Card>
  );
}

function InviteLandingShell({
  left,
  right,
}: {
  left: ReactNode;
  right: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-(--rad-28) border border-zinc-800 bg-zinc-950 shadow-[0_30px_80px_rgba(2,6,23,0.55)]">
      <div className="grid gap-px bg-zinc-800 lg:grid-cols-(--gtc-37)">
        <section className={cn(panelClassName, "space-y-6 bg-zinc-950")}>{left}</section>
        <section className={cn(panelClassName, "h-full bg-zinc-950")}>{right}</section>
      </div>
    </div>
  );
}

function InviteSummaryPanel({
  title,
  description,
  inviteMessage,
  requestedAccess,
  signedInLabel,
}: {
  title: string;
  description: string;
  inviteMessage?: string;
  requestedAccess: string;
  signedInLabel?: string;
}) {
  const { t } = useTranslation();
  return (
    <>
      <div className="flex items-start gap-4">
        <CompanyPatternIcon
          companyName="Acme Robotics"
          logoUrl="/api/invites/pcp_invite_test/logo"
          className="h-16 w-16 rounded-none border border-zinc-800"
        />
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-(--tracking-caps) text-zinc-500">{t("invites.landing.youVeBeenInvitedToJoinPaperclip")}</p>
          <h3 className="mt-2 text-2xl font-semibold text-zinc-100">{title}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-300">{description}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <MetaCard label={t("inviteLab.organization")} value="Acme Robotics" />
        <MetaCard label={t("settings.invites.invitedBy")} value="Board User" />
        <MetaCard label={t("auth.cli.requestedAccess")} value={requestedAccess} />
        <MetaCard label={t("invites.landing.inviteExpires")} value="Mar 7, 2027" />
      </div>

      {inviteMessage ? (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4">
          <div className="text-xs uppercase tracking-(--tracking-caps) text-amber-200/80">{t("invites.landing.messageFromInviter")}</div>
          <p className="mt-2 text-sm leading-6 text-amber-50">{inviteMessage}</p>
        </div>
      ) : null}

      {signedInLabel ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-50">
          <Trans i18nKey="invites.landing.signedInAs" values={{ name: signedInLabel }} components={[<span className="font-medium" />]} />
        </div>
      ) : null}
    </>
  );
}

function MetaCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-zinc-800 p-3">
      <div className="text-xs uppercase tracking-(--tracking-caps) text-zinc-500">{label}</div>
      <div className="mt-1 text-sm text-zinc-100">{value}</div>
    </div>
  );
}

function InlineAuthPreview({
  mode,
  feedback,
  working,
}: {
  mode: "sign_up" | "sign_in";
  feedback?: { tone: "info" | "error"; text: string };
  working?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-zinc-100">
          {mode === "sign_up" ? t("invites.landing.createYourAccount") : t("invites.landing.signInToContinue")}
        </h3>
        <p className="mt-1 text-sm text-zinc-400">
          {mode === "sign_up"
            ? t("remainingUi.startWithAPaperclipAccountAfterThatYouLlComeRightBackHereToAcceptTheInviteForAcmeRobotics")
            : t("invites.landing.useThePaperclipAccountThatAlreadyMatchesThisInviteIfYouDoNotHaveOneYetefcec0")}
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          className={cn(
            "flex-1 border px-3 py-2 text-sm transition-colors",
            mode === "sign_up"
              ? "border-zinc-100 bg-zinc-100 text-zinc-950"
              : "border-zinc-800 text-zinc-300 hover:border-zinc-600",
          )}
        >
          {t("invites.landing.createAccount")}
        </button>
        <button
          type="button"
          className={cn(
            "flex-1 border px-3 py-2 text-sm transition-colors",
            mode === "sign_in"
              ? "border-zinc-100 bg-zinc-100 text-zinc-950"
              : "border-zinc-800 text-zinc-300 hover:border-zinc-600",
          )}
        >
          {t("invites.landing.iAlreadyHaveAnAccount")}
        </button>
      </div>

      <form className="space-y-4">
        {mode === "sign_up" ? (
          <label className="block text-sm">
            <span className="mb-1 block text-zinc-400">{t("agents.config.name")}</span>
            <input name="name" className={fieldClassName} defaultValue="Jane Example" readOnly />
          </label>
        ) : null}
        <label className="block text-sm">
          <span className="mb-1 block text-zinc-400">{t("inviteLab.email")}</span>
          <input name="email" type="email" className={fieldClassName} defaultValue="jane@example.com" readOnly />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-zinc-400">{t("auth.signIn.password")}</span>
          <input name="password" type="password" className={fieldClassName} defaultValue="supersecret" readOnly />
        </label>
        {feedback ? (
          <p className={cn("text-xs", feedback.tone === "info" ? "text-amber-300" : "text-red-400")}>
            {feedback.text}
          </p>
        ) : null}
        <Button type="button" className="w-full rounded-none" disabled={working}>
          {working ? t("threadMessages.working") : mode === "sign_in" ? t("invites.landing.signInAndContinue") : t("invites.landing.createAccountAndContinue")}
        </Button>
      </form>

      <p className="text-xs leading-5 text-zinc-500">
        {mode === "sign_up"
          ? t("invites.landing.alreadySignedUpBeforeUseTheExistingAccountOptionInsteadSoTheInviteLandf3ac6f")
          : t("invites.landing.noAccountYetSwitchBackToCreateAccountSoYouCanAcceptTheInviteWithANewLogin")}
      </p>
    </div>
  );
}

function AgentRequestPreview() {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-zinc-100">{t("invites.landing.submitAgentDetails")}</h3>
        <p className="mt-1 text-sm text-zinc-400">
          {t("inviteLab.thisInviteWillCreateAnApprovalRequestForANewAgentInAcmeRobotics")}
        </p>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block text-zinc-400">{t("agents.config.agentName")}</span>
        <input className={fieldClassName} defaultValue="Acme Ops Agent" readOnly />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-zinc-400">{t("invites.landing.adapterType")}</span>
        <select className={fieldClassName} defaultValue="codex_local" disabled>
          <option value="codex_local">Codex</option>
          <option value="claude_local">Claude Code</option>
          <option value="cursor">Cursor</option>
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-zinc-400">{t("agents.detail.capabilities")}</span>
        <textarea
          className={fieldClassName}
          rows={4}
          defaultValue="Reviews invites, triages requests, and keeps the board queue moving."
          readOnly
        />
      </label>
      <Button type="button" className="w-full rounded-none">
        {t("invites.landing.submitRequest")}
      </Button>
    </div>
  );
}

function AcceptInvitePreview({
  autoAccept,
  isCurrentMember,
  error,
}: {
  autoAccept?: boolean;
  isCurrentMember?: boolean;
  error?: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-zinc-100">{t("invites.landing.acceptOrganizationInvite")}</h3>
        <p className="mt-1 text-sm text-zinc-400">
          {autoAccept
            ? t("remainingUi.grantingYourAccessToAcmeRobotics")
            : isCurrentMember
              ? t("remainingUi.thisAccountAlreadyBelongsToAcmeRobotics")
              : t("remainingUi.thisWillGrantOrCompleteYourAccessToAcmeRobotics")}
        </p>
      </div>
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
      {autoAccept ? (
        <div className="text-sm text-zinc-400">{t("invites.landing.submittingRequest")}</div>
      ) : (
        <Button type="button" className="w-full rounded-none" disabled={isCurrentMember}>
          {t("invites.landing.acceptInvite")}
        </Button>
      )}
    </div>
  );
}

function InviteResultPreview({
  title,
  description,
  claimSecret,
  onboardingTextUrl,
  joinedNow = false,
}: {
  title: string;
  description: string;
  claimSecret?: string;
  onboardingTextUrl?: string;
  joinedNow?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md border border-zinc-800 bg-zinc-950 p-6 text-zinc-100">
      <div className="flex items-center gap-3">
        <CompanyPatternIcon
          companyName="Acme Robotics"
          logoUrl="/api/invites/pcp_invite_test/logo"
          className="h-12 w-12 rounded-none border border-zinc-800"
        />
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <div className="mt-4 space-y-3">
        <p className="text-sm text-zinc-400">{description}</p>
        {joinedNow ? (
          <Button type="button" className="w-full rounded-none">
            {t("auth.boardClaim.openBoard")}
          </Button>
        ) : (
          <>
            <div className="border border-zinc-800 p-3">
              <p className="mb-1 text-xs text-zinc-500">{t("invites.landing.approvalPage")}</p>
              <a className="text-sm text-zinc-200 underline underline-offset-2" href="/company/settings/members">
                {t("invites.landing.settingsMembers")}
              </a>
            </div>
            <p className="text-xs text-zinc-500">
              {t("invites.landing.refreshThisPageAfterYouVeBeenApprovedYouLlBeRedirectedAutomatically")}
            </p>
          </>
        )}
        {claimSecret ? (
          <div className="space-y-1 border border-zinc-800 p-3 text-xs text-zinc-400">
            <div className="text-zinc-200">{t("invites.landing.claimSecret")}</div>
            <div className="font-mono break-all">{claimSecret}</div>
            <div className="font-mono break-all">POST /api/agents/claim-api-key</div>
          </div>
        ) : null}
        {onboardingTextUrl ? (
          <div className="text-xs text-zinc-400">
            {t("invites.landing.onboarding")} <span className="font-mono break-all">{onboardingTextUrl}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function AuthScreenPreview({ mode, error }: { mode: "sign_in" | "sign_up"; error?: string }) {
  const { t } = useTranslation();
  return (
    <div className="overflow-hidden rounded-(--rad-28) border border-border/70 bg-background shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
      <div className="grid gap-px bg-border/60 md:grid-cols-2">
        <div className="flex min-h-(--sz-420px) flex-col justify-center bg-background px-8 py-10">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Paperclip</span>
            </div>
            <h3 className="text-xl font-semibold">
              {mode === "sign_in" ? t("auth.signIn.signInToPaperclip") : t("auth.signIn.createYourPaperclipAccount")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "sign_in"
                ? t("auth.signIn.useYourEmailAndPasswordToAccessThisInstance")
                : t("auth.signIn.createAnAccountForThisInstanceEmailConfirmationIsNotRequiredInV1")}
            </p>
            <div className="mt-6 space-y-4">
              {mode === "sign_up" ? (
                <label className="block">
                  <span className="mb-1 block text-xs text-muted-foreground">{t("agents.config.name")}</span>
                  <input
                    className="w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm"
                    defaultValue="Jane Example"
                    readOnly
                  />
                </label>
              ) : null}
              <label className="block">
                <span className="mb-1 block text-xs text-muted-foreground">{t("inviteLab.email")}</span>
                <input
                  className="w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm"
                  defaultValue="jane@example.com"
                  readOnly
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-muted-foreground">{t("auth.signIn.password")}</span>
                <input
                  className="w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm"
                  defaultValue="supersecret"
                  readOnly
                />
              </label>
              {error ? <p className="text-xs text-destructive">{error}</p> : null}
              <Button type="button" className="w-full">
                {mode === "sign_in" ? t("auth.signIn.signIn") : t("auth.signIn.createAccount")}
              </Button>
            </div>
            <div className="mt-5 text-sm text-muted-foreground">
              {mode === "sign_in" ? t("auth.signIn.needAnAccount") : t("auth.signIn.alreadyHaveAnAccount")}{" "}
              <span className="font-medium text-foreground underline underline-offset-2">
                {mode === "sign_in" ? t("auth.signIn.createOne") : t("agents.config.signIn")}
              </span>
            </div>
          </div>
        </div>
        <div className="hidden min-h-(--sz-420px) items-center justify-center bg-[radial-gradient(circle_at_top,rgba(8,145,178,0.18),transparent_48%),linear-gradient(180deg,rgba(15,23,42,0.96),rgba(2,6,23,1))] px-8 py-10 md:flex">
          <div className="max-w-sm space-y-4 text-zinc-200">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/[0.08] px-3 py-1 text-(length:--text-nano) uppercase tracking-(--tracking-caps) text-cyan-200">
              {t("inviteLab.authPreview")}
            </div>
            <div className="text-2xl font-semibold">{t("inviteLab.sideBySideSignupStylingReview")}</div>
            <p className="text-sm leading-6 text-zinc-400">
              {t("inviteLab.thisFrameMirrorsTheProductionAuthSurfaceSoSpacingLabelDensityButtonTrea1840c")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompanyInvitesPreview() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-5 xl:grid-cols-(--gtc-38)">
      <Card className="rounded-(--rad-28) shadow-none">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MailPlus className="h-4 w-4" />
            {t("inviteLab.organizationInvites")}
          </div>
          <div>
            <CardTitle>{t("settings.invites.createInvite")}</CardTitle>
            <CardDescription className="mt-2">
              {t("settings.invites.generateAHumanInviteLinkAndChooseTheDefaultAccessItShouldRequest")}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">{t("settings.invites.chooseARole")}</legend>
            <div className="rounded-2xl border border-border">
              {inviteRoleOptions.map((option, index) => (
                <label
                  key={option.value}
                  className={cn("flex cursor-default gap-3 px-4 py-4", index > 0 && "border-t border-border")}
                >
                  <input
                    type="radio"
                    readOnly
                    checked={option.value === "operator"}
                    className="mt-1 h-4 w-4 border-border text-foreground"
                  />
                  <span className="min-w-0 space-y-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{option.label}</span>
                      {option.value === "operator" ? (
                        <Badge variant="outline" className="border-border text-muted-foreground">
                          {t("agents.config.default")}
                        </Badge>
                      ) : null}
                    </span>
                    <span className="block max-w-2xl text-sm text-muted-foreground">{option.description}</span>
                    <span className="block text-sm text-foreground">{option.gets}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground">
            {t("settings.invites.eachInviteLinkIsSingleUseHumanInviteesGetTheSelectedRoleImmediatelyAft522b50")}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button">{t("settings.invites.createInvite")}</Button>
            <span className="text-sm text-muted-foreground">{t("settings.invites.inviteHistoryBelowKeepsTheAuditTrail")}</span>
          </div>

          <div className="space-y-3 rounded-2xl border border-border px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium">{t("settings.invites.latestInviteLink")}</div>
                <div className="text-sm text-muted-foreground">
                  {t("settings.invites.thisURLIncludesTheCurrentPaperclipDomainReturnedByTheServer")}
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                <Check className="h-3.5 w-3.5" />
                {t("common.copied")}
              </div>
            </div>
            <button
              type="button"
              className="w-full rounded-md border border-border bg-muted/60 px-3 py-2 text-left text-sm break-all"
            >
              https://paperclip.local/invite/new-token
            </button>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline">
                <ExternalLink className="h-4 w-4" />
                {t("inviteLab.openInvite")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-(--rad-28) shadow-none">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>{t("settings.invites.inviteHistory")}</CardTitle>
              <CardDescription className="mt-2">
                {t("inviteLab.reviewInviteStatusRoleInviterAndAnyLinkedJoinRequest")}
              </CardDescription>
            </div>
            <a href="/inbox/requests" className="text-sm underline underline-offset-4">
              {t("settings.invites.openJoinRequestQueue")}
            </a>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 font-medium text-muted-foreground">{t("settings.invites.state")}</th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">{t("adapters.config.role")}</th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">{t("settings.invites.invitedBy")}</th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">{t("agents.detail.created")}</th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">{t("decisions.presentation.joinRequest")}</th>
                  <th className="px-5 py-3 text-right font-medium text-muted-foreground">{t("settings.invites.action")}</th>
                </tr>
              </thead>
              <tbody>
                {inviteHistory.map((invite) => (
                  <tr key={invite.id} className="border-b border-border last:border-b-0">
                    <td className="px-5 py-3 align-top">
                      <Badge variant="outline" className="border-border text-muted-foreground">
                        {invite.state}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 align-top">{invite.humanRole}</td>
                    <td className="px-5 py-3 align-top">
                      <div>{invite.invitedBy}</div>
                      <div className="text-xs text-muted-foreground">{invite.email}</div>
                    </td>
                    <td className="px-5 py-3 align-top text-muted-foreground">{invite.createdAt}</td>
                    <td className="px-5 py-3 align-top">
                      {invite.relatedLabel === "Review request" ? (
                        <a href="/inbox/requests" className="underline underline-offset-4">
                          {invite.relatedLabel}
                        </a>
                      ) : (
                        <span className="text-muted-foreground">{invite.relatedLabel}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right align-top">
                      {invite.action === "Revoke" ? (
                        <Button type="button" size="sm" variant="outline">
                          {t("agents.detail.revoke")}
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">{t("settings.invites.inactive")}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-border p-4">
              <div className="text-sm font-medium">{t("inviteLab.emptyHistoryState")}</div>
              <div className="mt-2 text-sm text-muted-foreground">
                {t("settings.invites.noInvitesHaveBeenCreatedForThisOrganizationYet")}
              </div>
            </div>
            <div className="rounded-2xl border border-rose-400/40 bg-rose-500/[0.07] p-4">
              <div className="text-sm font-medium text-foreground">{t("inviteLab.permissionError")}</div>
              <div className="mt-2 text-sm text-muted-foreground">
                {t("settings.invites.youDoNotHavePermissionToManageOrganizationInvites")}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function InviteUxLab() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-(--rad-32) border border-border/70 bg-[linear-gradient(135deg,rgba(8,145,178,0.10),transparent_28%),linear-gradient(180deg,rgba(245,158,11,0.10),transparent_44%),var(--background)] shadow-[0_30px_80px_rgba(15,23,42,0.10)]">
        <div className="grid gap-6 lg:grid-cols-(--gtc-39)">
          <div className="p-6 sm:p-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/[0.08] px-3 py-1 text-(length:--text-nano) font-semibold uppercase tracking-(--tracking-caps) text-cyan-700 dark:text-cyan-300">
              <FlaskConical className="h-3.5 w-3.5" />
              {t("inviteLab.inviteUXLab")}
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">{t("inviteLab.inviteAndSignupUXReviewSurface")}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
              {t("inviteLab.thisPageCollectsTheCurrentInviteLandingSignupApprovalResultAndOrganiza176453")}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="rounded-full px-3 py-1 text-(length:--text-nano) uppercase tracking-(--tracking-caps)">
                /tests/ux/invites
              </Badge>
              <Badge variant="outline" className="rounded-full px-3 py-1 text-(length:--text-nano) uppercase tracking-(--tracking-caps)">
                {t("inviteLab.signupInviteStates")}
              </Badge>
              <Badge variant="outline" className="rounded-full px-3 py-1 text-(length:--text-nano) uppercase tracking-(--tracking-caps)">
                {t("inviteLab.fixtureBackedPreview")}
              </Badge>
            </div>
          </div>

          <aside className="border-t border-border/60 bg-background/70 p-6 lg:border-l lg:border-t-0">
            <div className="mb-4 text-(length:--text-micro) font-semibold uppercase tracking-(--tracking-caps) text-muted-foreground">
              {t("inviteLab.coveredStates")}
            </div>
            <div className="space-y-3">
              {[
                t("inviteLab.inviteLoadingAccessCheckMissingTokenAndUnavailableStates"),
                t("inviteLab.inlineAccountCreationAndSignInVariantsIncludingFeedbackErrorCopy"),
                t("inviteLab.humanAcceptAgentRequestAndAutoAcceptTransitions"),
                t("inviteLab.pendingApprovalJoinedNowClaimSecretAndOnboardingResultScreens"),
                t("inviteLab.organizationInviteCreationCopiedLinkHistoryEmptyAndPermissionErrorStates"),
              ].map((highlight) => (
                <div
                  key={highlight}
                  className="rounded-2xl border border-border/70 bg-background/85 px-4 py-3 text-sm text-muted-foreground"
                >
                  {highlight}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>

      <LabSection
        eyebrow={t("uiAttributes.topLevelStates")}
        title={t("inviteLab.landingStateCoverage")}
        description={t("inviteLab.smallCardsForTheFastReturnInviteStatesThatDoNotRenderTheFullSplitScreenLayout")}
        accentClassName="bg-[linear-gradient(180deg,rgba(59,130,246,0.05),transparent_30%),var(--background)]"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatusCard
            icon={<Loader2 className="h-4 w-4 animate-spin" />}
            title={t("inviteLab.loadingInvite")}
            body={t("inviteLab.shownWhileInviteSummaryDeploymentModeOrAuthSessionDataIsStillLoading")}
          />
          <StatusCard
            icon={<Clock3 className="h-4 w-4" />}
            title={t("inviteLab.checkingYourAccess")}
            body={t("inviteLab.shownAfterSignInWhileTheAppVerifiesWhetherTheCurrentUserAlreadyBelongs4494e7")}
          />
          <StatusCard
            icon={<KeyRound className="h-4 w-4" />}
            title={t("inviteLab.invalidInviteToken")}
            body={t("inviteLab.theTokenIsMissingEntirelySoThePageShortCircuitsBeforeAnyInviteLookup")}
            tone="error"
          />
          <StatusCard
            icon={<Link2 className="h-4 w-4" />}
            title={t("invites.landing.inviteNotAvailable")}
            body={t("inviteLab.usedForExpiredRevokedAlreadyConsumedOrOtherwiseMissingInvites")}
            tone="warn"
          />
          <StatusCard
            icon={<ShieldCheck className="h-4 w-4" />}
            title={t("invites.landing.bootstrapComplete")}
            body={t("inviteLab.resultScreenForBootstrapCEOInvitesAfterSetupHasBeenAcceptedSuccessfully")}
            tone="success"
          />
          <StatusCard
            icon={<ArrowRight className="h-4 w-4" />}
            title={t("inviteLab.autoAcceptInProgress")}
            body={t("inviteLab.signedInHumanUsersSkipTheExtraButtonClickAndMoveStraightIntoJoinSubmission")}
          />
          <StatusCard
            icon={<Users className="h-4 w-4" />}
            title={t("inviteLab.alreadyAMember")}
            body={t("inviteLab.acceptanceStaysDisabledAndThePageRedirectsIntoTheOrganizationOnceMembershipIsConfirmed")}
          />
          <StatusCard
            icon={<UserPlus className="h-4 w-4" />}
            title={t("inviteLab.inviteResultSurfaces")}
            body={t("inviteLab.bothPendingApprovalAndJoinedNowConfirmationsAreIncludedBelowWithClaimAndOnboardingExtras")}
            tone="success"
          />
        </div>
      </LabSection>

      <LabSection
        eyebrow={t("uiAttributes.inviteLanding")}
        title={t("inviteLab.splitScreenInviteFlows")}
        description={t("inviteLab.theseFramesMirrorTheProductionInviteSurfaceCloselyEnoughToReviewSpacin2a2b78")}
        accentClassName="bg-[linear-gradient(180deg,rgba(234,179,8,0.06),transparent_28%),var(--background)]"
      >
        <div className="space-y-5">
          <InviteLandingShell
            left={
              <InviteSummaryPanel
                title={t("inviteLab.joinAcmeRobotics")}
                description={t("invites.landing.createYourPaperclipAccountFirstIfYouAlreadyHaveOneSwitchToSignInAndCon33d874")}
                inviteMessage={t("remainingAttributes.welcomeAboard")}
                requestedAccess={t("remainingUi.operator")}
              />
            }
            right={<InlineAuthPreview mode="sign_up" />}
          />

          <InviteLandingShell
            left={
              <InviteSummaryPanel
                title={t("inviteLab.joinAcmeRobotics")}
                description={t("invites.landing.createYourPaperclipAccountFirstIfYouAlreadyHaveOneSwitchToSignInAndCon33d874")}
                inviteMessage={t("remainingAttributes.welcomeAboard")}
                requestedAccess={t("remainingUi.operator")}
              />
            }
            right={
              <InlineAuthPreview
                mode="sign_in"
                feedback={{
                  tone: "info",
                  text: t("remainingMetadata.anAccountAlreadyExistsForJaneExampleComSignInBelowToContinueWithThisInvite"),
                }}
              />
            }
          />

          <InviteLandingShell
            left={
              <InviteSummaryPanel
                title={t("inviteLab.joinAcmeRobotics")}
                description={t("invites.landing.yourAccountIsReadyReviewTheInviteDetailsThenAcceptItToContinue")}
                inviteMessage={t("remainingAttributes.welcomeAboard")}
                requestedAccess={t("remainingUi.operator")}
                signedInLabel="Jane Example"
              />
            }
            right={<AcceptInvitePreview autoAccept />}
          />

          <InviteLandingShell
            left={
              <InviteSummaryPanel
                title={t("inviteLab.joinAcmeRobotics")}
                description={t("invites.landing.reviewTheInviteDetailsThenSubmitTheAgentInformationBelowToStartTheJoinRequest")}
                requestedAccess="Agent join request"
              />
            }
            right={<AgentRequestPreview />}
          />

          <InviteLandingShell
            left={
              <InviteSummaryPanel
                title={t("inviteLab.joinAcmeRobotics")}
                description={t("invites.landing.yourAccountIsReadyReviewTheInviteDetailsThenAcceptItToContinue")}
                requestedAccess={t("remainingUi.operator")}
                signedInLabel="Jane Example"
              />
            }
            right={<AcceptInvitePreview error={t("invites.landing.thisAccountAlreadyBelongsToTheOrganization")} isCurrentMember />}
          />
        </div>
      </LabSection>

      <LabSection
        eyebrow={t("uiAttributes.resultStates")}
        title={t("inviteLab.approvalAndCompletionScreens")}
        description={t("inviteLab.theseAreThePostSubmitStatesReturnedFromInviteAcceptanceIncludingOptiona2e99b")}
        accentClassName="bg-[linear-gradient(180deg,rgba(16,185,129,0.06),transparent_30%),var(--background)]"
      >
        <div className="grid gap-5 xl:grid-cols-3">
          <InviteResultPreview
            title={t("inviteLab.requestToJoinAcmeRobotics")}
            description={t("inviteLab.boardUserMustApproveYourRequestToJoin")}
            claimSecret="pcp_claim_secret_demo"
            onboardingTextUrl="/api/invites/pcp_invite_test/onboarding.txt"
          />
          <InviteResultPreview
            title={t("invites.landing.youJoinedTheOrganization")}
            description={t("inviteLab.yourAccountAlreadyMatchedTheApprovedInviteSoTheBoardCanBeOpenedImmediately")}
            joinedNow
          />
          <InviteResultPreview
            title={t("inviteLab.requestToJoinAcmeRobotics")}
            description={t("inviteLab.askThemToVisitSettingsMembersToApproveYourRequest")}
          />
        </div>
      </LabSection>

      <LabSection
        eyebrow={t("uiAttributes.standaloneAuth")}
        title={t("inviteLab.authPageStates")}
        description={t("inviteLab.theGeneralAuthPageUsesADifferentCompositionFromInviteLandingThesePrevica250b")}
        accentClassName="bg-[linear-gradient(180deg,rgba(168,85,247,0.06),transparent_28%),var(--background)]"
      >
        <div className="space-y-5">
          <AuthScreenPreview mode="sign_in" error={t("inviteLab.invalidEmailOrPassword")} />
          <AuthScreenPreview mode="sign_up" />
        </div>
      </LabSection>

      <LabSection
        eyebrow={t("uiAttributes.settings")}
        title={t("inviteLab.organizationInviteManagement")}
        description={t("inviteLab.thisSectionCapturesTheBoardSideInviteCreationFlowCopiedLinkStateAuditT185535")}
        accentClassName="bg-[linear-gradient(180deg,rgba(244,114,182,0.06),transparent_28%),var(--background)]"
      >
        <CompanyInvitesPreview />
      </LabSection>
    </div>
  );
}
