// @vitest-environment jsdom

import { act } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import { i18n } from "@/i18n";
import { AddConnectionDialog } from "./connection-dialogs";

vi.mock("@/context/ToastContext", () => ({ useToast: () => ({ pushToast: vi.fn() }) }));
vi.mock("@/api/tools", () => ({ toolsApi: {
  listApplications: vi.fn(async () => []),
  listStdioTemplates: vi.fn(async () => ({ templates: [] })),
} }));
vi.mock("@/api/secrets", () => ({ secretsApi: { list: vi.fn(async () => []) } }));

it("keeps the HTTP Authorization header name unchanged in Indonesian and when switching languages", async () => {
  const language = i18n.language;
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  try {
    await act(async () => {
      await i18n.changeLanguage("id");
      root.render(<QueryClientProvider client={client}>
        <AddConnectionDialog companyId="company" defaultApplicationId="application" onClose={() => {}} />
      </QueryClientProvider>);
    });
    const headerInput = Array.from(document.querySelectorAll<HTMLInputElement>("input"))
      .find(input => input.value === "Authorization");
    expect(headerInput).toBeDefined();
    expect(document.querySelector('input[value="Otorisasi"]')).toBeNull();
    await act(async () => { await i18n.changeLanguage("en"); });
    expect(headerInput?.value).toBe("Authorization");
  } finally {
    await act(async () => { root.unmount(); await i18n.changeLanguage(language); });
    client.clear();
    container.remove();
  }
});
