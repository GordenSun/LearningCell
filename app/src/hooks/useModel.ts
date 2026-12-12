import { useEffect, useSyncExternalStore } from 'react';
import type { ModelAsset } from '../data/models';
import {
  getLoadEntry,
  loadModel,
  subscribeCache,
  type LoadEntry,
  type LoadStatus,
} from '../lib/modelLoader';

export interface UseModelState {
  status: LoadStatus;
  progress: number;
  entry?: LoadEntry;
}

/**
 * 订阅一个模型的加载状态。
 * autoStart 为 false 时只观察下载进度。
 */
export function useModel(asset: ModelAsset, autoStart = true): UseModelState {
  const getVersion = () => getLoadEntry(asset.url)?.version ?? 0;
  useSyncExternalStore(subscribeCache, getVersion, getVersion);

  useEffect(() => {
    if (autoStart) void loadModel(asset).promise.catch(() => undefined);
  }, [asset, autoStart]);

  const entry = getLoadEntry(asset.url);
  if (!entry) {
    return { status: 'idle', progress: 0 };
  }
  return { status: entry.status, progress: entry.progress, entry };
}
