import { t } from "@/i18n";
import type {
  WorkspaceOperation,
  WorkspaceReadiness,
  WorkspaceReadinessState,
  WorkspaceRuntimeService,
} from "@paperclipai/shared";

/**
 * Derives the workspace access state the UI shows (PAP-17572).
 *
 * The board cannot read a cloned workspace's protected health directly, so state
 * comes from three server-side facts it *can* see: the live runtime rows, the
 * workspace operation log, and the readiness the control plane reported when it
 * last tried to mint a login handoff.
 *
 * Every state carries one concrete next action. The failure this replaces was a
 * generic "Load failed" (or worse, a green badge) that told an operator nothing
 * about whether to wait, start, repair, or read a log.
 */

export type WorkspaceAccessActionKind =
  | "open"
  | "start"
  | "repair"
  | "view_logs"
  /** Nothing to do but wait for a running operation. */
  | "wait";

export type WorkspaceAccessAction = {
  kind: WorkspaceAccessActionKind;
  label: string;
};

export type WorkspaceAccessNotice = {
  title: string;
  description: string;
  action: WorkspaceAccessAction;
};

export type WorkspaceAccessDisplayState = WorkspaceReadinessState | "stopped";

export type WorkspaceAccessState = {
  state: WorkspaceAccessDisplayState;
  title: string;
  description: string;
  action: WorkspaceAccessAction;
  /** True when a password-independent handoff is the expected way in. */
  handoffAvailable: boolean;
  /** A non-blocking historical failure that is still useful to inspect. */
  secondaryNotice?: WorkspaceAccessNotice;
};

/** What the control plane said the last time a handoff was requested. */
export type WorkspaceLoginHandoffFailureInfo = {
  reason: string;
  detail?: string | null;
  readiness?: WorkspaceReadiness | null;
};

function latestOperation(operations: WorkspaceOperation[], phase: WorkspaceOperation["phase"]) {
  return operations.find((operation) => operation.phase === phase) ?? null;
}

function describeSeedPhase(readiness: WorkspaceReadiness | null | undefined): string | null {
  if (!readiness?.failurePhase && !readiness?.seedPhase) return null;
  return readiness.failurePhase ?? readiness.seedPhase ?? null;
}

function timestampMs(value: Date | string | null | undefined): number | null {
  if (!value) return null;
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

function failedRepairNotice(repair: WorkspaceOperation): WorkspaceAccessNotice {
  const phase = typeof repair.metadata?.repairPhase === "string" ? repair.metadata.repairPhase : null;
  return {
    title: t("issues.detail.repairFailed"),
    description: phase
      ? t("runtimeGuidance.dynamic.theRepairStoppedDuringValue0ThePreRepairBackupWasKept", { value0: phase })
      : t("workspaceGuidance.theRepairStoppedBeforeTheWorkspaceBecameUsableThePreRepairBackupWasKept"),
    action: { kind: "view_logs", label: t("remainingMetadata.viewRepairLog") },
  };
}

function failedProvisionNotice(provision: WorkspaceOperation): WorkspaceAccessNotice {
  const phase = typeof provision.metadata?.seedFailurePhase === "string"
    ? provision.metadata.seedFailurePhase
    : null;
  return {
    title: t("remainingMetadata.databaseProvisioningFailed"),
    description: phase
      ? t("runtimeGuidance.dynamic.theEarlierCloneAttemptFailedDuringValue0TheWorkspaceLaterBecameUsable", { value0: phase })
      : t("workspaceGuidance.anEarlierCloneAttemptFailedButTheWorkspaceLaterBecameUsable"),
    action: { kind: "view_logs", label: t("remainingMetadata.viewProvisioningLog") },
  };
}

const HANDOFF_REASON_COPY: Record<string, string> = {
  get handoff_not_configured() { return t("workspaceGuidance.thisInstanceHasNoWorkspaceLoginHandoffConfiguredSoOpeningTheBoardFalls8bcd22"); },
  get no_board_identity() { return t("workspaceGuidance.yourSessionHasNoClonedUserToSignInAsSoOpeningTheBoardFallsBackToSnapshotLocalCredentials"); },
  get runtime_not_running() { return t("workspaceGuidance.noHealthyRuntimeServiceIsPublishingAURLForThisWorkspaceYet"); },
  get runtime_url_unusable() { return t("workspaceGuidance.theRuntimeRowIsPublishingAURLPaperclipCannotOpen"); },
  get workspace_not_ready() { return t("workspaceGuidance.theClonedDatabaseIsNotReadyToAcceptALoginYet"); },
};

const READINESS_FAILURE_COPY: Record<string, string> = {
  get database_unreachable() { return t("workspaceGuidance.theIsolatedDatabaseIsNotAnswering"); },
  get clone_data_missing() { return t("workspaceGuidance.theCloneRestoredNoOrganizationOrIssueRows"); },
  get clone_data_unreadable() { return t("workspaceGuidance.theClonedProductTablesCouldNotBeRead"); },
  get cloned_membership_missing() { return t("workspaceGuidance.noClonedUserHasAnActiveOrganizationMembership"); },
  get cloned_identity_unreadable() { return t("workspaceGuidance.theClonedIdentityTablesCouldNotBeRead"); },
  get auth_handoff_not_configured() { return t("workspaceGuidance.theWorkspaceWasStartedWithoutALoginHandoffKey"); },
  get seed_manifest_unreadable() { return t("workspaceGuidance.theSeedManifestIsUnreadableSoTheRestoreCannotBeTrusted"); },
};

/**
 * Human cause for a readiness rejection, preferring the specific recorded phase
 * over a generic sentence so the copy names what to fix.
 */
export function describeWorkspaceReadinessCause(
  failure: WorkspaceLoginHandoffFailureInfo | null | undefined,
): string | null {
  if (!failure) return null;
  const phase = describeSeedPhase(failure.readiness);
  if (phase && READINESS_FAILURE_COPY[phase]) return READINESS_FAILURE_COPY[phase];
  if (phase) return `Last recorded phase: ${phase}.`;
  if (failure.detail && READINESS_FAILURE_COPY[failure.detail]) return READINESS_FAILURE_COPY[failure.detail];
  return HANDOFF_REASON_COPY[failure.reason] ?? null;
}

export function resolveWorkspaceAccessState(input: {
  runtimeServices: WorkspaceRuntimeService[] | null | undefined;
  operations: WorkspaceOperation[] | null | undefined;
  handoffFailure?: WorkspaceLoginHandoffFailureInfo | null;
}): WorkspaceAccessState {
  const operations = input.operations ?? [];
  const runtimeServices = input.runtimeServices ?? [];
  const repair = latestOperation(operations, "workspace_repair");
  const provision =
    latestOperation(operations, "workspace_seed")
    ?? latestOperation(operations, "workspace_runtime_provision")
    ?? latestOperation(operations, "workspace_provision");
  const failure = input.handoffFailure ?? null;
  const cause = describeWorkspaceReadinessCause(failure);
  const handoffAvailable = failure?.reason !== "handoff_not_configured" && failure?.reason !== "no_board_identity";
  const servingService = runtimeServices.find(
    (service) => service.status === "running" && service.healthStatus === "healthy" && service.url,
  );
  const startingService = runtimeServices.find(
    (service) => service.status === "provisioning" || service.status === "starting",
  );
  const repairFinishedAt = timestampMs(repair?.finishedAt);
  const servingServiceStartedAt = timestampMs(servingService?.startedAt);
  const provisionFinishedAt = timestampMs(provision?.finishedAt);
  const readinessConfirmsServing = Boolean(servingService && failure?.readiness?.state === "ready");
  const runtimeStartedAfterRepair = repairFinishedAt !== null
    && servingServiceStartedAt !== null
    && repairFinishedAt < servingServiceStartedAt;
  const repairFailureWasSuperseded = repair?.status === "failed" && Boolean(
    servingService
    && (readinessConfirmsServing || runtimeStartedAfterRepair),
  );
  const successfulRepairFinishedAt = repair?.status === "succeeded"
    ? timestampMs(repair.finishedAt)
    : null;
  // A failed seed is historical once the workspace is demonstrably serving,
  // or once a later repair has replaced and revalidated that database.
  const provisionFailureWasSuperseded = provision?.status === "failed" && Boolean(
    servingService
    || (
      provisionFinishedAt !== null
      && successfulRepairFinishedAt !== null
      && provisionFinishedAt < successfulRepairFinishedAt
    ),
  );
  const secondaryNotice = repair?.status === "failed" && repairFailureWasSuperseded
    ? failedRepairNotice(repair)
    : provision?.status === "failed" && provisionFailureWasSuperseded
      ? failedProvisionNotice(provision)
      : undefined;

  // A live repair outranks everything: it is already changing the answer.
  if (repair?.status === "running") {
    const phase = typeof repair.metadata?.repairPhase === "string" ? repair.metadata.repairPhase : null;
    return {
      state: "repairing",
      title: t("remainingMetadata.repairingWorkspaceDatabase"),
      description: phase
        ? t("runtimeGuidance.dynamic.onlyTheIsolatedDatabaseIsReplacedTheGitWorktreeAndYourFilesArePreservedCurrentPhaseValue0", { value0: phase })
        : t("workspaceGuidance.onlyTheIsolatedDatabaseIsReplacedTheGitWorktreeAndYourFilesArePreserved"),
      action: { kind: "wait", label: t("remainingMetadata.repairInProgress") },
      handoffAvailable,
    };
  }
  if (repair?.status === "failed" && !repairFailureWasSuperseded) {
    const notice = failedRepairNotice(repair);
    return {
      state: "failed",
      ...notice,
      handoffAvailable,
    };
  }

  if (provision?.status === "running") {
    return {
      state: "provisioning",
      title: t("remainingMetadata.provisioningDatabase"),
      description: t("remainingMetadata.restoringTheIsolatedDatabaseCloneForThisWorkspaceThisRunsOnceBeforeTheFirstStart"),
      action: { kind: "wait", label: t("workspaceAccess.provisioning") },
      handoffAvailable,
    };
  }
  if (provision?.status === "failed" && !provisionFailureWasSuperseded) {
    const seedPhase = typeof provision.metadata?.seedFailurePhase === "string"
      ? provision.metadata.seedFailurePhase
      : null;
    return {
      state: "failed",
      title: t("remainingMetadata.databaseProvisioningFailed"),
      description: seedPhase
        ? t("runtimeGuidance.dynamic.theCloneFailedDuringValue0RepairingReplacesOnlyTheIsolatedDatabase", { value0: seedPhase })
        : t("workspaceGuidance.theCloneDidNotFinishSoThisWorkspaceHasNoUsableDatabaseYet"),
      action: { kind: "repair", label: t("recovery.repairWorkspace") },
      handoffAvailable,
    };
  }

  // Readiness the control plane actually observed beats anything inferred from
  // runtime rows, because it is the only signal that looked inside the clone.
  const staleNotReadyFailure = failure?.reason === "workspace_not_ready" && readinessConfirmsServing;
  if (failure && !staleNotReadyFailure) {
    if (failure.reason === "runtime_not_running" && !servingService && !startingService) {
      return {
        state: "stopped",
        title: t("remainingMetadata.workspaceIsNotRunning"),
        description: t("remainingMetadata.startTheWorkspaceRuntimeToPublishItsBoard"),
        action: { kind: "start", label: t("remainingMetadata.startWorkspace") },
        handoffAvailable,
      };
    }
    if (failure.reason === "workspace_not_ready" || failure.reason === "runtime_url_unusable") {
      const readinessState = failure.readiness?.state;
      const validating = readinessState === "validating" || readinessState === "provisioning";
      return {
        state: validating ? "validating" : "degraded",
        title: validating ? t("workspaceGuidance.validatingClone") : t("remainingMetadata.workspaceIsDegraded"),
        description: [
          cause ?? t("workspaceGuidance.theWorkspaceIsServingButItsCloneDidNotPassTheReadinessContract"),
          validating ? t("workspaceGuidance.paperclipIsStillConfirmingTheClone") : t("workspaceGuidance.oneBoundedRepairReplacesTheIsolatedDatabase"),
        ].join(" "),
        action: validating
          ? { kind: "wait", label: t("remainingMetadata.validating") }
          : { kind: "repair", label: t("recovery.repairWorkspace") },
        handoffAvailable,
      };
    }
    if (!handoffAvailable) {
      return {
        state: servingService ? "ready" : "degraded",
        title: servingService ? t("workspaceGuidance.readySnapshotLocalSignIn") : t("remainingMetadata.workspaceIsDegraded"),
        description: cause ?? t("workspaceGuidance.openingTheBoardWillAskForTheCredentialsCapturedInThisSnapshot"),
        action: servingService
          ? { kind: "open", label: t("remainingMetadata.openWorkspace") }
          : { kind: "start", label: t("remainingMetadata.startWorkspace") },
        handoffAvailable: false,
        secondaryNotice,
      };
    }
  }

  if (startingService) {
    return {
      state: "provisioning",
      title: t("remainingMetadata.workspaceIsStarting"),
      description: t("remainingMetadata.paperclipIsStartingTheWorkspaceRuntimeAndWaitingForItsBoardURL"),
      action: { kind: "wait", label: t("remainingMetadata.startingWorkspace") },
      handoffAvailable,
    };
  }

  if (servingService) {
    return {
      state: "ready",
      title: t("resourceStatus.ready"),
      description: t("remainingMetadata.openingTheWorkspaceSignsYouInToTheClonedBoardWithoutAPassword"),
      action: { kind: "open", label: t("remainingMetadata.openWorkspace") },
      handoffAvailable,
      secondaryNotice,
    };
  }

  const unhealthyService = runtimeServices.find(
    (service) => service.status === "running" && service.healthStatus !== "healthy",
  );
  if (unhealthyService) {
    return {
      state: "degraded",
      title: t("remainingMetadata.workspaceIsDegraded"),
      description: cause
        ?? t("workspaceGuidance.theRuntimeIsUpButDidNotReportAUsableDatabaseSoPaperclipWillNotPublishItAsReady"),
      action: { kind: "repair", label: t("recovery.repairWorkspace") },
      handoffAvailable,
    };
  }

  return {
    state: "stopped",
    title: t("remainingMetadata.workspaceIsNotRunning"),
    description: t("remainingMetadata.startTheWorkspaceRuntimeToPublishItsBoard"),
    action: { kind: "start", label: t("remainingMetadata.startWorkspace") },
    handoffAvailable,
  };
}
