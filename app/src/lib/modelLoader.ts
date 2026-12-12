import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { ModelAsset } from '../data/models';

const BASE = import.meta.env.BASE_URL;

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath(`${BASE}draco/`.replace(/\/+/g, '/'));
// 优先使用 wasm；浏览器不支持时 three.js 会自动回退到 js 解码器
dracoLoader.setDecoderConfig({ type: 'wasm' });
dracoLoader.preload();

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

export type LoadStatus = 'idle' | 'downloading' | 'parsing' | 'done' | 'error';

export interface LoadEntry {
  status: LoadStatus;
  version: number;
  /** 0 ~ 1 */
  progress: number;
  gltf?: GLTF;
  error?: unknown;
  promise: Promise<GLTF>;
  listeners: Set<() => void>;
}

const cache = new Map<string, LoadEntry>();
const cacheListeners = new Set<() => void>();
const DOWNLOAD_IDLE_TIMEOUT = 45_000;
const REMOTE_FIRST_BYTE_TIMEOUT = 8_000;

function notifyEntry(entry: LoadEntry) {
  entry.version++;
  entry.listeners.forEach((fn) => fn());
  notifyCache();
}

function notifyCache() {
  cacheListeners.forEach((fn) => fn());
}

export function subscribeCache(listener: () => void): () => void {
  cacheListeners.add(listener);
  return () => {
    cacheListeners.delete(listener);
  };
}

async function fetchWithProgress(
  url: string,
  options: LoadOptions & { fileSize: number; firstByteTimeout?: number },
  onProgress: (loaded: number, total: number) => void,
): Promise<ArrayBuffer> {
  const controller = new AbortController();
  const abortDownload = () => controller.abort(new Error('模型下载长时间未收到数据，请重试。'));
  let timer = setTimeout(abortDownload, options.firstByteTimeout ?? DOWNLOAD_IDLE_TIMEOUT);

  try {
    const response = await fetch(url, {
      cache: options.retry ? 'reload' : 'force-cache',
      priority: options.priority ?? 'high',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`模型下载失败（HTTP ${response.status}）。`);
    }
    const headerTotal = Number(response.headers.get('Content-Length')) || 0;
    const total = headerTotal > 0 ? headerTotal : options.fileSize;

    if (!response.body) {
      const buffer = await response.arrayBuffer();
      onProgress(buffer.byteLength, total || buffer.byteLength);
      return buffer;
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value?.byteLength) continue;
      clearTimeout(timer);
      timer = setTimeout(abortDownload, DOWNLOAD_IDLE_TIMEOUT);
      chunks.push(value);
      loaded += value.length;
      onProgress(loaded, Math.max(total, loaded));
    }

    const buffer = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks) {
      buffer.set(chunk, offset);
      offset += chunk.length;
    }
    return buffer.buffer;
  } catch (error) {
    throw controller.signal.aborted ? controller.signal.reason : error;
  } finally {
    clearTimeout(timer);
  }
}

function parseGLTF(buffer: ArrayBuffer, base: string): Promise<GLTF> {
  return new Promise((resolve, reject) => {
    gltfLoader.parse(buffer, base, resolve, reject);
  });
}

export interface LoadOptions {
  priority?: 'high' | 'low';
  retry?: boolean;
}

/**
 * 启动一次加载（如已加载过则直接复用缓存）。
 * 调用方需要显式触发，以便上层决定加载顺序和优先级。
 */
export function loadModel({ url, remoteUrl, fileSize }: ModelAsset, options: LoadOptions = {}): LoadEntry {
  const existing = cache.get(url);
  if (existing && !(options.retry && existing.status === 'error')) return existing;

  const entry: LoadEntry = existing ?? {
    status: 'downloading',
    version: 1,
    progress: 0,
    listeners: new Set(),
    promise: Promise.resolve() as unknown as Promise<GLTF>,
  };
  entry.status = 'downloading';
  entry.progress = 0;
  entry.error = undefined;

  const updateProgress = (loaded: number, total: number) => {
    entry.status = 'downloading';
    entry.progress = Math.min(0.95, (loaded / Math.max(1, total)) * 0.95);
    notifyEntry(entry);
  };

  const loadFrom = async (source: string, firstByteTimeout?: number) => {
    const buffer = await fetchWithProgress(source, { ...options, fileSize, firstByteTimeout }, updateProgress);
    entry.status = 'parsing';
    entry.progress = 0.97;
    notifyEntry(entry);
    return parseGLTF(buffer, '');
  };

  entry.promise = (async () => {
    try {
      let gltf: GLTF | undefined;
      if (remoteUrl) {
        try {
          gltf = await loadFrom(remoteUrl, REMOTE_FIRST_BYTE_TIMEOUT);
        } catch {
          updateProgress(0, fileSize);
        }
      }
      gltf ??= await loadFrom(url);
      entry.gltf = gltf;
      entry.status = 'done';
      entry.progress = 1;
      notifyEntry(entry);
      return gltf;
    } catch (error) {
      entry.status = 'error';
      entry.error = error;
      notifyEntry(entry);
      throw error;
    }
  })();

  if (existing) {
    notifyEntry(entry);
  } else {
    cache.set(url, entry);
    notifyCache();
  }
  return entry;
}

export function getLoadEntry(url: string): LoadEntry | undefined {
  return cache.get(url);
}

/** 后台静默预加载（不会抛错） */
export function preloadModel(asset: ModelAsset) {
  return loadModel(asset, { priority: 'low' }).promise.catch(() => undefined);
}

/** 克隆 GLTF.scene 一份以便每个 Canvas 实例使用 */
export function cloneScene(gltf: GLTF): THREE.Group {
  const cloned = gltf.scene.clone(true);
  cloned.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
  return cloned;
}
