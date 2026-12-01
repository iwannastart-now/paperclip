import { t, useTranslation } from "@/i18n";
import type { ReactNode } from "react";
import type { ProviderFailure } from "@paperclipai/shared";
import { InlineBanner } from "./InlineBanner";

const labels: Record<ProviderFailure["category"], string> = {
  get rate_limit() { return t("providerFailure.rateLimitReached"); }, get quota_exhausted() { return t("providerFailure.usageAllowanceExhausted"); },
  get authentication() { return t("providerFailure.authenticationFailed"); }, get permission() { return t("providerFailure.accessDenied"); },
  get model_unavailable() { return t("providerFailure.modelUnavailable"); }, get invalid_request() { return t("providerFailure.requestRejected"); },
  get overloaded() { return t("providerFailure.providerAtCapacity"); }, get timeout() { return t("providerFailure.providerTimedOut"); }, get unknown() { return t("providerFailure.providerError"); },
};

export function ProviderFailureNotice({ failure, actions, children, className }: {
  failure: ProviderFailure; actions?: ReactNode; children?: ReactNode; className?: string;
}) {
  const { t } = useTranslation();
  const provider = ({ anthropic: "Claude", openai: "OpenAI", sandbox: t("providerFailure.sandboxProvider") } as Record<string, string>)[failure.provider] ?? failure.provider;
  return (
    <InlineBanner tone="danger" title={`${provider}: ${labels[failure.category]}`} actions={actions} className={className}>
      <div className="flex flex-col gap-2">
        <p className="whitespace-pre-wrap break-words">{failure.message}</p>
        <p className="text-xs text-muted-foreground">
          {failure.phase === "startup" ? t("providerFailure.failedBeforeWorkStarted") : t("providerFailure.failedDuringWork")}
          {failure.httpStatus ? ` · HTTP ${failure.httpStatus}` : ""}
          {failure.providerCode ? ` · ${failure.providerCode}` : ""}
        </p>
        {failure.requestId && <p className="font-mono text-xs text-muted-foreground">{t("providerFailure.requestId", { id: failure.requestId })}</p>}
        {children}
      </div>
    </InlineBanner>
  );
}
