import { t, useTranslation } from "@/i18n";
import { describeError } from "@/api/errors";
import { ShieldCheck, ShieldX, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";

export interface ProjectAccessNoticeProps {
  agentName?: string;
  projectName?: string;
  ready: boolean;
  canManage: boolean;
  canRetry: boolean;
  onManage: () => void;
  onRetry: () => void;
  error?: Error | null;
  className?: string;
}

export function ProjectAccessNotice({ agentName = t("projects.accessNotice.thisAgent"), projectName, ready, canManage, canRetry, onManage, onRetry, error, className }: ProjectAccessNoticeProps) {
  const { t } = useTranslation();
  return <section role={ready ? "status" : "alert"} aria-label={t("projects.accessNotice.projectAccess")} className={cn("space-y-4 rounded-lg border border-border p-4", className)}>
    <div className="flex items-start gap-3">
      {ready ? <ShieldCheck className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden /> : <ShieldX className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />}
      <div className="min-w-0 space-y-2">
        <h3 className="text-sm font-semibold">{ready ? t("projects.accessNotice.projectAccessIsReady") : t("projects.dynamic.noAccess", { agent: agentName })}</h3>
        <p className="text-sm text-muted-foreground">{ready
          ? t("projects.accessNotice.theAgentCanNowAccessTheRequiredProjectRetryToContinueWithYourSavedMessage")
          : t("projects.dynamic.outsideScope", { project: projectName ?? t("projects.dynamic.aProject") })}</p>
        {!ready && !canManage && <p className="text-sm text-muted-foreground">{t("projects.accessNotice.aPersonWithAgentManagementPermissionCanAddThisProjectInTheAgentSPermissionsTrustSettings")}</p>}
      </div>
    </div>
    <div className="flex flex-wrap gap-2 pl-8">
      {ready ? canRetry && <Button size="sm" onClick={onRetry}>{t("projects.accessNotice.retryTask")}<ArrowRight className="size-4" aria-hidden /></Button>
        : <Button size="sm" variant="outline" onClick={onManage}>{canManage ? t("projects.accessNotice.manageProjectAccess") : t("projects.accessNotice.viewAgentAccess")}<ArrowRight className="size-4" aria-hidden /></Button>}
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{describeError(error).body}</p>}
    {!ready && <details className="pl-8 text-xs text-muted-foreground"><summary className="cursor-pointer">{t("projects.accessNotice.runDetails")}</summary>
      <dl className="mt-3 grid grid-cols-2 gap-2"><dt>{t("projects.accessNotice.stoppedDuring")}</dt><dd>{t("projects.accessNotice.workspaceSetup")}</dd><dt>{t("projects.accessNotice.reason")}</dt><dd>{t("projects.accessNotice.projectOutsideAllowedScope")}</dd><dt>{t("projects.accessNotice.providerStarted")}</dt><dd>{t("projects.accessNotice.no")}</dd></dl>
    </details>}
  </section>;
}
