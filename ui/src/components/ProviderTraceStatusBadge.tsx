import { t , useTranslation } from "@/i18n";
import type { ProviderTraceMetadata } from "@paperclipai/shared";
import { Bug, CircleOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function runRequestedProviderTrace(
  contextSnapshot: Record<string, unknown> | null | undefined,
) {
  if (!contextSnapshot) return false;
  const debug = contextSnapshot.debug;
  return (
    typeof debug === "object" &&
    debug !== null &&
    !Array.isArray(debug) &&
    (debug as Record<string, unknown>).providerTrace === "raw"
  );
}

export function ProviderTraceStatusBadge({
  trace,
  requested = false,
  showOff = false,
  className,
}: {
  trace?: ProviderTraceMetadata | null;
  requested?: boolean;
  showOff?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const status = trace?.status;
  const expired = trace
    ? new Date(trace.expiresAt).getTime() <= Date.now()
    : false;
  const label = expired
    ? t("traceUi.expired")
    : status === "capturing"
      ? t("traceUi.rawEnabled")
      : status === "complete"
        ? t("traceUi.captured")
        : status === "incomplete"
          ? t("traceUi.incomplete")
          : status === "truncated"
            ? t("traceUi.truncated")
            : status === "expired"
              ? t("traceUi.expired")
              : status === "deleted"
                ? t("traceUi.deleted")
                : requested
                  ? t("traceUi.requested")
                  : showOff
                    ? t("traceUi.off")
                    : null;
  if (!label) return null;
  const warning =
    status === "incomplete" ||
    status === "truncated" ||
    status === "expired" ||
    status === "deleted" ||
    expired;
  const Icon = label === t("traceUi.off") ? CircleOff : Bug;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-(length:--text-micro) font-medium",
        label === t("traceUi.off") || label === t("traceUi.deleted") || label === t("traceUi.expired")
          ? "border-border bg-background text-muted-foreground"
          : warning
            ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
            : "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200",
        className,
      )}
      title={
        trace
          ? t("lastDynamic.text37", { value0: trace.frameCount, value1: trace.byteCount, value2: new Date(trace.expiresAt).toLocaleString() })
          : requested
            ? t("traceUi.requestedSensitive")
            : t("traceUi.disabled")
      }
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}
