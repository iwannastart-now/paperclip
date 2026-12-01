import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function source(relativePath: string) {
  return readFileSync(new URL(relativePath, import.meta.url), "utf8");
}

describe("Apps agent selector contract", () => {
  it("keeps every agent chooser under /apps searchable", () => {
    const appConnect = source("./AppsConnect.tsx");
    const connectionSetupFlow = source("../../features/connections/ConnectionSetupFlow.tsx");
    const permissions = source("./app-detail/PermissionsPanel.tsx");
    const tester = source("./app-detail/ActionTestDialog.tsx");
    const profiles = source("../tools/ProfilesTab.tsx");
    const audit = source("../tools/AuditTab.tsx");

    expect(appConnect).toContain("<ConnectionSetupFlow");
    expect(connectionSetupFlow).toContain("<AgentMultiSelect");
    expect(permissions).toContain("<AgentMultiSelect");
    const placeholderKeys = [...tester.matchAll(/placeholder=\{t\("([^"]+)"\)\}/g)].map((match) => match[1]);
    const english = JSON.parse(source("../../i18n/locales/en.json"));
    const indonesian = JSON.parse(source("../../i18n/locales/id.json"));
    const translatedPlaceholders = (messages: Record<string, unknown>) => placeholderKeys.map((key) =>
      key.split(".").reduce<unknown>((value, part) =>
        value && typeof value === "object" ? (value as Record<string, unknown>)[part] : undefined, messages),
    );
    expect(translatedPlaceholders(english)).toContain("Search agents…");
    expect(translatedPlaceholders(indonesian)).toContain("Cari agen…");

    expect(profiles.match(/<AgentSelect/g)).toHaveLength(2);
    expect(profiles).not.toContain("<Select value={agentId}");
    expect(profiles).not.toContain("<Select value={targetAgentId}");

    expect(audit).toContain("<AgentSelect");
    expect(audit).not.toContain("<Select value={agent}");
  });
});
