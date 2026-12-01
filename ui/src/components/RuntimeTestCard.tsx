import { t, useTranslation } from "@/i18n";
import {
  CircleCheck,
  CircleAlert,
  Loader2,
  Play,
  ChevronRight,
} from "lucide-react";
import type { AdapterEnvironmentTestResult } from "@paperclipai/shared";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
export type TestState = "idle" | "running" | "pass" | "fail";

const copy = {
  idle: {
    get title() { return t("runtimeTestCard.testYourAgent"); },
    get description() { return t("runtimeTestCard.checkThatYourRuntimeAndModelCanRespond"); },
    get action() { return t("runtimeTestCard.runTest"); },
  },
  running: {
    get title() { return t("runtimeTestCard.testingConnection"); },
    get description() { return t("runtimeTestCard.checkingTheRuntimeAndWaitingForAModelResponse"); },
    get action() { return t("runtimeTestCard.testing"); },
  },
  pass: {
    get title() { return t("runtimeTestCard.connectionSuccessful"); },
    get description() { return t("runtimeTestCard.yourRuntimeChecksPassedReviewTheDetailsBelow"); },
    get action() { return t("runtimeTestCard.testAgain"); },
  },
  warn: {
    get title() { return t("runtimeTestCard.connectionNeedsAttention"); },
    get description() { return t("runtimeTestCard.reviewTheTestDetailsBeforeRunningYourAgent"); },
    get action() { return t("runtimeTestCard.testAgain"); },
  },
  fail: {
    get title() { return t("runtimeTestCard.couldnTConnect"); },
    get description() { return t("runtimeTestCard.checkYourModelAndProviderConnectionThenTryAgain"); },
    get action() { return t("runtimeTestCard.retryTest"); },
  },
} as const;

const prerequisiteCopy = {
  idle: { get title() { return t("runtimeTestCard.checkPrerequisites"); }, get description() { return t("runtimeTestCard.checkInstanceSettingsAndPublicConnectionConfiguration"); }, get action() { return t("runtimeTestCard.checkSetup"); } },
  running: { get title() { return t("runtimeTestCard.checkingPrerequisites"); }, get description() { return t("runtimeTestCard.checkingInstanceSettingsAndPublicConnectionConfiguration"); }, get action() { return t("runtimeTestCard.checking"); } },
  pass: { get title() { return t("runtimeTestCard.setupChecksPassed"); }, get description() { return t("runtimeTestCard.reviewTheSetupDetailsBeforeAssigningWork"); }, get action() { return t("runtimeTestCard.checkAgain"); } },
  warn: { get title() { return t("runtimeTestCard.pairingRequired"); }, get description() { return t("runtimeTestCard.createThisAgentThenPairItAndVerifyEventDelivery"); }, get action() { return t("runtimeTestCard.checkAgain"); } },
  fail: { get title() { return t("runtimeTestCard.prerequisiteCheckFailed"); }, get description() { return t("runtimeTestCard.reviewTheSetupDetailsAndRetry"); }, get action() { return t("runtimeTestCard.retryCheck"); } },
} as const;

export function RuntimeTestCard({
  state,
  result,
  error,
  onTest,
  disabled = false,
  variant = "connection",
  metadataOnly = false,
  tone = "card",
}: {
  state: TestState | "warn";
  result: AdapterEnvironmentTestResult | null;
  error?: string | null;
  onTest: () => void;
  disabled?: boolean;
  variant?: "connection" | "prerequisites";
  metadataOnly?: boolean;
  tone?: "card" | "tile";
}) {
  const { t } = useTranslation();
  const missingRuntime = state === "fail"
    ? result?.checks.find(check => check.code === "acpx_runtime_package_missing")
    : undefined;
  const content = missingRuntime
    ? { ...copy.fail, title: t("runtimeTestCard.runtimeMissing"), description: missingRuntime.message }
    : (variant === "prerequisites" ? prerequisiteCopy : copy)[state];
  const description = metadataOnly && state === "idle"
    ? t("runtimeTestCard.verifyYourSavedTokenRuntimeInstallationAndSelectedModelWithoutSendingAModelPrompt")
    : metadataOnly && state === "running"
      ? t("runtimeTestCard.checkingTheSavedTokenRuntimeAndSelectedModel")
      : content.description;
  const Icon =
    state === "running"
      ? Loader2
      : state === "pass"
        ? CircleCheck
        : state === "fail" || state === "warn"
          ? CircleAlert
          : Play;
  return (
    <section
      aria-label={t("uiAttributes.runtimeTest")}
      data-agent-tile={tone === "tile" ? "" : undefined}
      className={tone === "tile" ? "rounded-lg bg-(--agent-detail-tile)" : "rounded-lg border border-border bg-card"}
    >
      <div className={cn("flex items-start gap-3 sm:items-center", tone === "tile" ? "p-(--agent-detail-module-inset)" : "p-4")}>
        <span
          aria-hidden="true"
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full bg-muted",
            state === "pass"
              ? "text-green-600 dark:text-green-400"
              : state === "fail"
                ? "text-destructive"
                : "text-muted-foreground",
          )}
        >
          <Icon
            className={cn(
              "size-4",
              state === "running" && "animate-spin motion-reduce:animate-none",
            )}
          />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role={state === "fail" ? "alert" : "status"}
            aria-atomic="true"
            className="min-w-0 space-y-1"
          >
            <h3 className="text-sm font-medium">{content.title}</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {state === "fail" && error ? error : description}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0 self-start sm:self-center"
            disabled={disabled || state === "running"}
            onClick={onTest}
          >
            {content.action}
          </Button>
        </div>
      </div>
      {result && result.checks.length > 0 && (
        <details
          key={`${state}:${result.testedAt}`}
          className="group border-t border-border"
        >
          <summary className="flex cursor-pointer list-none items-center gap-1.5 px-4 py-2.5 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <ChevronRight
              aria-hidden="true"
              className="size-3 transition-transform group-open:rotate-90"
            />
            {t("remainingUi.testDetails")}
          </summary>
          <ul className="space-y-3 px-4 pb-4">
            {result.checks.map((check) => (
              <li
                key={check.code}
                className="flex gap-2 text-xs leading-relaxed"
              >
                {check.level === "error" || check.level === "warn" ? (
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-destructive"
                  />
                ) : (
                  <CircleCheck
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                  />
                )}
                <div className="min-w-0 space-y-1">
                  <p className="break-words text-foreground">{check.message}</p>
                  {check.detail && (
                    <p className="break-all text-muted-foreground">
                      {check.detail}
                    </p>
                  )}
                  {check.hint && (
                    <p className="text-muted-foreground">{check.hint}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
