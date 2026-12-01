import { t, useTranslation } from "@/i18n";
import type { DeploymentExposure, DeploymentMode } from "@paperclipai/shared";
import { Badge } from "@/components/ui/badge";

export function ModeBadge({
  deploymentMode,
  deploymentExposure,
}: {
  deploymentMode?: DeploymentMode;
  deploymentExposure?: DeploymentExposure;
}) {
  const { t } = useTranslation();
  if (!deploymentMode) return null;

  const label =
    deploymentMode === "local_trusted"
      ? t("settings.mode.localTrusted")
      : t("settings.finish.authenticated", { exposure: deploymentExposure === "public" ? t("settings.finish.public") : t("settings.finish.private") });

  return <Badge variant="outline">{label}</Badge>;
}
