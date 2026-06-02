import { useMemo } from 'react';
import { useAppStore } from '@/stores/appStore';
import { useDataStore } from '@/stores/dataStore';

export function useFilteredData() {
  const globalFilters = useAppStore((s) => s.globalFilters);
  const campaigns = useDataStore((s) => s.campaigns);
  const placements = useDataStore((s) => s.placements);
  const assets = useDataStore((s) => s.assets);
  const tasks = useDataStore((s) => s.tasks);
  const auditLogs = useDataStore((s) => s.auditLogs);
  const ganttTasks = useDataStore((s) => s.ganttTasks);

  const filtered = useMemo(() => {
    const cid = globalFilters.campaignId;
    const channels = globalFilters.channels;
    const regions = globalFilters.regions;

    let filteredPlacements = placements;
    let filteredAssets = assets;
    let filteredTasks = tasks;
    let filteredGantt = ganttTasks;
    let filteredAuditLogs = auditLogs;

    if (cid) {
      filteredPlacements = filteredPlacements.filter((p) => p.campaignId === cid);
      filteredAssets = filteredAssets.filter((a) => a.campaignId === cid);
      filteredTasks = filteredTasks.filter((t) => t.campaignId === cid);
      filteredGantt = filteredGantt.filter((g) => g.campaignId === cid);
      // Filter audit logs by objects belonging to the selected campaign
      const campaignTaskIds = new Set(filteredTasks.map((t) => t.taskId));
      const campaignPlacementIds = new Set(filteredPlacements.map((p) => p.placementId));
      const campaignAssetIds = new Set(filteredAssets.map((a) => a.assetId));
      filteredAuditLogs = filteredAuditLogs.filter(
        (log) =>
          log.objectType === 'campaign' && log.objectId === cid ||
          log.objectType === 'monitor_task' && campaignTaskIds.has(log.objectId) ||
          log.objectType === 'placement' && campaignPlacementIds.has(log.objectId) ||
          log.objectType === 'asset' && campaignAssetIds.has(log.objectId) ||
          !cid // if no campaign filter, show all
      );
    }

    if (channels.length > 0) {
      filteredPlacements = filteredPlacements.filter((p) => channels.includes(p.channel));
    }

    if (regions.length > 0) {
      filteredPlacements = filteredPlacements.filter((p) => regions.includes(p.region));
    }

    return {
      campaigns,
      placements: filteredPlacements,
      assets: filteredAssets,
      tasks: filteredTasks,
      auditLogs: filteredAuditLogs,
      ganttTasks: filteredGantt,
    };
  }, [globalFilters, campaigns, placements, assets, tasks, auditLogs, ganttTasks]);

  return filtered;
}
