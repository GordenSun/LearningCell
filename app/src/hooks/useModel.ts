import { useEffect, useSyncExternalStore } from 'react';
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

interface Options {
  /** 当 entry 不存在时是否立即启动下载（默认 true） */
  autoStart?: boolean;
  fileSize: number;
}

/**
 * 订阅一个模型的加载状态。
 * autoStart 为 false 时只观察下载进度。
 */
export function useModel(url: string, opts: Options): UseModelState {
  const { autoStart = true, fileSize } = opts;
  const getVersion = () => getLoadEntry(url)?.version ?? 0;
  useSyncExternalStore(subscribeCache, getVersion, getVersion);

  useEffect(() => {
    if (autoStart) void loadModel(url, { fileSize }).promise.catch(() => undefined);
  }, [url, fileSize, autoStart]);

  const entry = getLoadEntry(url);
  if (!entry) {
    return { status: 'idle', progress: 0 };
  }
  return { status: entry.status, progress: entry.progress, entry };
}
