import { t } from "@/i18n";
/** Presentation metadata only. Each provider will have its own catalog entry and connection. */
export type RemoteMcpProviderId = "zapier" | "arcade" | "composio" | "executor";

export interface RemoteMcpProvider {
  id: RemoteMcpProviderId;
  name: string;
  description: string;
  instructions: string[];
  setupUrl: string;
  dashboardUrl: string;
  defaultUrl: string;
  placeholder: string;
  urlHelp: string;
  authHelp: string;
  supportsBrowserAuth: boolean;
}

export const remoteMcpProviders: Record<RemoteMcpProviderId, RemoteMcpProvider> = {
  zapier: {
    id: "zapier", name: "Zapier", supportsBrowserAuth: false,
    get description() { return t("apps.remoteMcp.providerHelp.useTheAppsAndActionsOnYourZapierMCPServer"); },
    get instructions() { return [t("apps.remoteMcp.providerInstruction0"), t("apps.remoteMcp.providerInstruction1"), t("apps.remoteMcp.providerInstruction2")]; },
    setupUrl: "https://docs.zapier.com/mcp/get-started/connect/other",
    dashboardUrl: "https://mcp.zapier.com",
    defaultUrl: "", get placeholder() { return t("apps.remoteMcp.providerHelp.pasteTheFullURLFromZapier"); },
    get urlHelp() { return t("apps.remoteMcp.providerHelp.theFullServerURLCanContainASecretTokenPasteItExactlyAsZapierProvidesIt"); },
    get authHelp() { return t("apps.remoteMcp.providerHelp.forASeparateTokenUseHttpsMcpZapierComApiV1ConnectAndChooseBearerToken"); },
  },
  arcade: {
    id: "arcade", name: "Arcade", supportsBrowserAuth: true,
    get description() { return t("apps.remoteMcp.providerHelp.useTheToolsExposedByYourArcadeGateway"); },
    get instructions() { return [t("apps.remoteMcp.providerInstruction3"), t("apps.remoteMcp.providerInstruction4"), t("apps.remoteMcp.providerInstruction5")]; },
    setupUrl: "https://docs.arcade.dev/en/operate/governance/mcp-gateways",
    dashboardUrl: "https://app.arcade.dev",
    defaultUrl: "", placeholder: "https://api.arcade.dev/mcp/your-gateway",
    get urlHelp() { return t("apps.remoteMcp.providerHelp.copyTheMCPGatewayURLFromArcadeAppAuthorizationMayBeRequiredTheFirstTimeYouUseATool"); },
    get authHelp() { return t("apps.remoteMcp.providerHelp.forArcadeHeadersUseAnAPIKeyAsTheBearerTokenAndAddTheArcadeUserIDHeaderForTheActingUser"); },
  },
  composio: {
    id: "composio", name: "Composio", supportsBrowserAuth: true,
    get description() { return t("apps.remoteMcp.providerHelp.discoverAndUseYourAppsThroughComposioConnect"); },
    get instructions() { return [t("apps.remoteMcp.providerInstruction6"), t("apps.remoteMcp.providerInstruction7")]; },
    setupUrl: "https://docs.composio.dev/docs/composio-connect",
    dashboardUrl: "https://dashboard.composio.dev",
    defaultUrl: "https://connect.composio.dev/mcp", placeholder: "https://connect.composio.dev/mcp",
    get urlHelp() { return t("apps.remoteMcp.providerHelp.pasteTheMCPURLFromYourExistingComposioSessionIfItRequiresHeadersAddThemUnderChange"); },
    get authHelp() { return t("apps.remoteMcp.providerHelp.sessionURLsAndHeadersComeFromYourExternalComposioSetupDirectToolsSessi24e4cd"); },
  },
  executor: {
    id: "executor", name: "Executor", supportsBrowserAuth: true,
    get description() { return t("apps.remoteMcp.providerHelp.runToolsThroughYourExecutorWorkspace"); },
    get instructions() { return [t("apps.remoteMcp.providerInstruction8"), t("apps.remoteMcp.providerInstruction9"), t("apps.remoteMcp.providerInstruction10")]; },
    setupUrl: "https://executor.sh/docs/mcp-proxy",
    dashboardUrl: "https://executor.sh",
    defaultUrl: "", get placeholder() { return t("apps.remoteMcp.providerHelp.pasteYourExecutorWorkspaceMCPURL"); },
    get urlHelp() { return t("apps.remoteMcp.providerHelp.useTheHostedWorkspaceURLOrASelfHostedHTTPEndpointReachableFromPapercli5907c3"); },
    get authHelp() { return t("apps.remoteMcp.providerHelp.keepAnyOptionsInTheCopiedURLIfUsingAnAPIKeyUseAUserKeyWorkspaceAndOrgacdf832"); },
  },
};
