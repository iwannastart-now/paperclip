import { t } from "@/i18n";
import type { AgentConfigurationDocument } from "@paperclipai/shared";
import { chatEndpointsApi } from "../../api/chatEndpoints";
import { equal, type AgentConfigurationSnapshot } from "./load";
import { requireItem, requireExplicitFields, unique, type AddConfigurationStep } from "./steps";

export function planChannelChanges(snapshot: AgentConfigurationSnapshot, document: AgentConfigurationDocument, add: AddConfigurationStep) {
  const { id: agentId, companyId } = snapshot.agent;
  const before = snapshot.document.spec.channels!;
  const next = document.spec.channels;
  if (next) {
    unique(next.map(row => row.id), "channels");
    for (const row of next) {
      const previous = requireItem(before, channel => channel.id === row.id, t("configuration.dynamic.channelValue0", { value0: row.id }));
      if (row.provider !== previous.provider) throw new Error(t("configuration.copy.aChannelProviderCannotBeChangedCreateANewChannelInstead"));
      unique(row.resources.map(resource => resource.id), `channels.${row.id}.resources`);
      for (const resource of row.resources) {
        const existing = requireItem(previous.resources, value => value.id === resource.id, t("configuration.dynamic.channelResourceValue0", { value0: resource.id }));
        requireExplicitFields(existing, resource, `channels.${row.id}.resources.${resource.id}`);
      }
      if (!equal(previous.settings, row.settings)) {
        requireExplicitFields(previous.settings, row.settings, `channels.${row.id}.settings`);
        const changes = Object.fromEntries(Object.entries(row.settings).filter(([key, value]) =>
          !equal(value, previous.settings[key as keyof typeof previous.settings])));
        add(t("configuration.dynamic.channelSettingsValue0", { value0: row.id }), () => chatEndpointsApi.update(row.id, changes));
      }
      const resources = previous.resources.map(resource => row.resources.find(value => value.id === resource.id) ?? { ...resource, enabled: false });
      if (!equal(previous.resources, resources)) {
        add(t("configuration.dynamic.channelResourcesValue0", { value0: row.id }), () => chatEndpointsApi.updateResources(row.id, resources));
      }
    }
    for (const previous of before) if (!next.some(row => row.id === previous.id)) {
      add(t("configuration.dynamic.removeChannelValue0", { value0: previous.id }), () => chatEndpointsApi.setup(previous.id, { action: "remove" }));
    }
  }
  const operations = document.spec.channelOperations;
  if (!operations) return;
  unique(operations.setup.map(row => row.id), "channelOperations.setup");
  for (const input of operations.create) add(t("configuration.dynamic.createValue0Channel", { value0: input.provider }), () => chatEndpointsApi.create(companyId, { ...input, assignedAgentId: agentId }));
  for (const operation of operations.setup) {
    const previous = requireItem(before, channel => channel.id === operation.id, t("configuration.dynamic.channelValue0", { value0: operation.id }));
    if (operation.input.action === "remove" && next && !equal(next.find(row => row.id === operation.id), previous)) throw new Error(t("configuration.dynamic.channelValue0CannotBeEditedAndRemovedInTheSameSave", { value0: operation.id }));
    if (next && !next.some(row => row.id === operation.id)) throw new Error(t("configuration.dynamic.channelValue0IsBothRemovedAndConfigured", { value0: operation.id }));
    add(t("configuration.dynamic.channelValue0Value1", { value0: operation.input.action, value1: operation.id }), () => chatEndpointsApi.setup(operation.id, operation.input));
  }
  unique(operations.revokeIdentityLinks.map(row => `${row.endpointId}/${row.principalId}`), "channelOperations.revokeIdentityLinks");
  for (const operation of operations.revokeIdentityLinks) {
    if ((next && !next.some(row => row.id === operation.endpointId)) || operations.setup.some(row => row.id === operation.endpointId && row.input.action === "remove")) throw new Error(t("configuration.dynamic.channelValue0CannotBeRemovedAndHaveItsIdentitiesEditedInTheSameSave", { value0: operation.endpointId }));
    const channel = requireItem(snapshot.channels, row => row.detail.id === operation.endpointId, t("configuration.dynamic.channelValue0", { value0: operation.endpointId }));
    requireItem(channel.principals, row => row.principalId === operation.principalId, t("configuration.dynamic.identityValue0", { value0: operation.principalId }));
    add(t("configuration.dynamic.revokeChannelIdentityValue0", { value0: operation.principalId }), () => chatEndpointsApi.revokeLink(operation.endpointId, operation.principalId));
  }
}
