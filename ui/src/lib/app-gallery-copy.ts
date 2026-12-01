import { t } from "@/i18n";
/**
 * Prosumer copy for the Apps surface (PAP-10856).
 *
 * The P1a gallery manifest carries developer-flavoured taglines and credential
 * labels (e.g. "Connect Zapier-hosted MCP actions", "Zapier MCP token"). Those
 * strings would fail the vocabulary gate from PAP-10827 — no "MCP", "server",
 * "profile", "policy", "gateway", or "transport" anywhere on this surface. So
 * the UI never renders the raw manifest copy directly: it looks up plain copy
 * here, and `sanitizeProsumerCopy` is a final backstop for any free-text we do
 * surface (app names, fallback taglines).
 */

/** Words that must never appear in prosumer-facing copy on the Apps surface. */
const BANNED_WORDS = [
  "mcp",
  "server",
  "profile",
  "policy",
  "gateway",
  "transport",
  "stdio",
  "endpoint",
];

const BANNED_RE = new RegExp(`\\b(${BANNED_WORDS.join("|")})s?\\b`, "gi");

/**
 * Strip banned vocabulary from a free-text string as a last-resort backstop.
 * Prefer curated copy below; this only protects against manifest text we can't
 * fully control (e.g. a newly added gallery app with no curated entry yet).
 */
export function sanitizeProsumerCopy(text: string): string {
  return text
    .replace(BANNED_RE, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,])/g, "$1")
    .trim();
}

export interface AppCopy {
  /** Two short lines for the gallery card (M2). */
  tagline: string;
  /** Single line for the connect step header (M3b). */
  short: string;
}

/**
 * Curated prosumer copy keyed by gallery key. Taken from the M-series wires
 * (https://happy-grove-jzyc.here.now/). Apps without an entry fall back to a
 * generic, gate-safe line.
 */
const APP_COPY: Record<string, AppCopy> = {
  zapier: {
    get tagline() { return t("apps.galleryCopy.reach9000AppsYourTeamAlreadyUses"); },
    get short() { return t("apps.galleryCopy.reach9000AppsFromYourAgents"); },
  },
  github: {
    get tagline() { return t("apps.galleryCopy.readCodeAndPullRequestsCommentOnIssues"); },
    get short() { return t("apps.galleryCopy.readCodeAndPullRequestsCommentOnIssues"); },
  },
  slack: {
    get tagline() { return t("apps.galleryCopy.sendAndReadMessagesInYourTeamSChannels"); },
    get short() { return t("apps.galleryCopy.sendAndReadMessagesInYourChannels"); },
  },
  notion: {
    get tagline() { return t("apps.galleryCopy.readAndUpdatePagesInYourWorkspace"); },
    get short() { return t("apps.galleryCopy.readAndUpdatePagesInYourWorkspace"); },
  },
  railway: {
    get tagline() { return t("apps.galleryCopy.inspectServicesReadLogsAndManageDeployments"); },
    get short() { return t("apps.galleryCopy.connectRailwayForDeploymentsLogsAndContainerAccess"); },
  },
  posthog: {
    get tagline() { return t("apps.galleryCopy.exploreProductUsageErrorsFlagsAndExperiments"); },
    get short() { return t("apps.galleryCopy.signInWithPostHogProjectPinningAndAccessControlsAreOptional"); },
  },
  ditto: {
    get tagline() { return t("apps.galleryCopy.reuseApprovedProductCopyAndFollowYourStyleGuide"); },
    get short() { return t("apps.galleryCopy.signInWithDittoAPIKeysAreOptional"); },
  },
  gauge: {
    get tagline() { return t("apps.galleryCopy.trackYourBrandInAIAnswersAndRunContentWorkflows"); },
    get short() { return t("apps.galleryCopy.signInWithGaugeAndPickAnOrganizationAPIKeysAreOptional"); },
  },
  neon: {
    get tagline() { return t("apps.galleryCopy.managePostgresProjectsBranchesAndQueries"); },
    get short() { return t("apps.galleryCopy.neonOptions"); },
  },
  superagent: {
    get tagline() { return t("apps.galleryCopy.securityChecks"); },
    get short() { return t("apps.galleryCopy.superagentKey"); },
  },
  linear: {
    get tagline() { return t("apps.galleryCopy.createUpdateAndReadTickets"); },
    get short() { return t("apps.galleryCopy.createUpdateAndReadTickets"); },
  },
  "google-sheets": {
    get tagline() { return t("apps.galleryCopy.readAndUpdateSelectedSpreadsheets"); },
    get short() { return t("apps.galleryCopy.readSpreadsheetsOrUpdateTheFilesYouChoose"); },
  },
  gmail: {
    get tagline() { return t("apps.galleryCopy.readMailAndCreateDraftsForYourReview"); },
    get short() { return t("apps.galleryCopy.readMailAndCreateDraftsForYourReview"); },
  },
  "google-drive": {
    get tagline() { return t("apps.galleryCopy.findReadAndCreateFilesInDrive"); },
    get short() { return t("apps.galleryCopy.findReadAndCreateFilesInDrive"); },
  },
  "google-docs": {
    get tagline() { return t("apps.galleryCopy.readAndUpdateDocuments"); },
    get short() { return t("apps.galleryCopy.readAndUpdateDocuments"); },
  },
  "google-slides": {
    get tagline() { return t("apps.galleryCopy.readAndUpdatePresentations"); },
    get short() { return t("apps.galleryCopy.readAndUpdatePresentations"); },
  },
  "google-calendar": {
    get tagline() { return t("apps.galleryCopy.reviewCalendarsAndManageEvents"); },
    get short() { return t("apps.galleryCopy.reviewCalendarsAndManageEvents"); },
  },
  "google-chat": {
    get tagline() { return t("apps.galleryCopy.readConversationsAndSendMessages"); },
    get short() { return t("apps.galleryCopy.readConversationsAndSendMessages"); },
  },
  "google-people": {
    get tagline() { return t("apps.galleryCopy.lookUpContactsAndPeopleInYourDirectory"); },
    get short() { return t("apps.galleryCopy.lookUpContactsAndPeopleInYourDirectory"); },
  },
  "google-workspace-search": {
    get tagline() { return t("apps.galleryCopy.searchAcrossYourGoogleWorkspace"); },
    get short() { return t("apps.galleryCopy.searchAcrossYourGoogleWorkspace"); },
  },
  hubspot: {
    get tagline() { return t("apps.galleryCopy.lookUpContactsAndUpdateDealStages"); },
    get short() { return t("apps.galleryCopy.lookUpContactsAndUpdateDealStages"); },
  },
  intercom: {
    get tagline() { return t("apps.galleryCopy.readAndReplyToCustomerConversations"); },
    get short() { return t("apps.galleryCopy.readAndReplyToCustomerConversations"); },
  },
  figma: {
    get tagline() { return t("apps.galleryCopy.readFilesAndPostCommentsOnFrames"); },
    get short() { return t("apps.galleryCopy.readFilesAndPostCommentsOnFrames"); },
  },
  stripe: {
    get tagline() { return t("apps.galleryCopy.readCustomersInvoicesAndPayouts"); },
    get short() { return t("apps.galleryCopy.readCustomersInvoicesAndPayouts"); },
  },
  context7: {
    get tagline() { return t("apps.galleryCopy.lookUpUpToDateDocsForYourLibraries"); },
    get short() { return t("apps.galleryCopy.lookUpUpToDateDocsForYourLibraries"); },
  },
};

const GENERIC: AppCopy = {
  get tagline() { return t("apps.galleryCopy.giveYourAgentsAccessToThisApp"); },
  get short() { return t("apps.galleryCopy.giveYourAgentsAccessToThisApp"); },
};

/** Curated, gate-safe copy for a gallery app. */
export function appCopyFor(key: string, fallbackTagline?: string | null): AppCopy {
  const curated = APP_COPY[key];
  if (curated) return curated;
  if (fallbackTagline) {
    const cleaned = sanitizeProsumerCopy(fallbackTagline);
    if (cleaned) return { tagline: cleaned, short: cleaned };
  }
  return GENERIC;
}

/**
 * Label for a single credential field on the key-paste step (M3b). The raw
 * manifest label can contain banned vocab ("Zapier MCP token"), so for the
 * common single-field case we present "Your {App} key" per the wires; multi-
 * field apps fall back to a sanitized version of the manifest label.
 */
export function credentialFieldLabel(
  appName: string,
  rawLabel: string,
  fieldCount: number,
): string {
  if (/^Paste your\b/.test(rawLabel)) return sanitizeProsumerCopy(rawLabel);
  if (fieldCount <= 1) return t("apps.galleryCopy.yourAppKey", { app: appName });
  const cleaned = sanitizeProsumerCopy(rawLabel);
  return cleaned || t("apps.galleryCopy.yourAppKey", { app: appName });
}
