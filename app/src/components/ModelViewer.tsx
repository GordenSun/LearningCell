import { Suspense, useLayoutEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CellModel } from '../data/models';
import type { CellSection, StructureSelection } from '../data/cellSections';
import { CELL_STRUCTURES } from '../data/cellStructures';
import type { Explorer } from '../hooks/useExplorer';
import { PerspectiveCamera } from 'three';
import { useModel } from '../hooks/useModel';
import { loadModel } from '../lib/modelLoader';
import { ModelScene } from './ModelScene';
import { ProgressOverlay } from './ProgressOverlay';
import type { StructureHover } from './CellSectionInteraction';
import { StructureIcon } from './StructureIcon';

interface Props {
  model: CellModel;
  section?: CellSection;
  explorer: Explorer;
}

// 保留上下工具区，窄屏按短边适配，避免初始剖面和复位视角被裁切。
function FitCamera({ resetId, animal }: { resetId: number; animal: boolean }) {
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null;
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    // 动物细胞底部有突出的膜蛋白，工具栏上下留出相同的安全距离。
    const margin = height <= 460 ? 58 : 94;
    const available = Math.min(width * 0.94, height - 2 * margin);
    const fraction = Math.min(0.81, Math.max(0.3, available / height)) * (animal ? 0.93 : 1);
    camera.setFocalLength(camera.getFilmHeight() * fraction / (2 * Math.tan(Math.PI / 8) * 0.81));
  }, [camera, width, height, animal]);

  // 与聚焦动画在同一 Canvas 中更新，切题时先取消上一帧的位移。
  useLayoutEffect(() => {
    controls?.reset();
  }, [controls, resetId]);
  return null;
}

export function ModelViewer({ model, section, explorer }: Props) {
  const { selection, pick, autoRotate, rotate, resetId, reset, practice, target } = explorer;
  const { status, progress, entry } = useModel(model.preview);
  const original = useModel(model.original, false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [hover, setHover] = useState<StructureHover | null>(null);
  const canHover = !practice && !autoRotate;
  const [skippedFocus, setSkippedFocus] = useState<StructureSelection | null>(null);
  const elevation = section?.elevation ?? 0;
  const camera = useMemo(() => ({
    position: [0, 4.4 * Math.sin(elevation), 4.4 * Math.cos(elevation)] as [number, number, number],
    fov: 45,
  }), [elevation]);

  const originalReady = showOriginal && original.status === 'done';
  const originalPending = showOriginal && (original.status === 'downloading' || original.status === 'parsing');
  const gltf = originalReady ? original.entry?.gltf : entry?.gltf;
  const isReady = !!gltf;

  const handleQuality = () => {
    setShowOriginal(!originalReady);
    if (!originalReady) {
      void loadModel(model.original, { retry: original.status === 'error' }).promise.catch(() => undefined);
    }
  };

  const handleToggleRotation = () => {
    if (!autoRotate) setSkippedFocus(selection);
    rotate();
  };

  return (
    <div className="viewer">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={camera}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <FitCamera resetId={resetId} animal={model.id === 'animal-cell'} />
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[5, 6, 4]}
          intensity={1.1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-3, 2, -4]} intensity={0.35} />

        <Suspense fallback={null}>
          <Environment preset="studio" environmentIntensity={0.55} />
        </Suspense>

        {gltf && (
          <ModelScene
            gltf={gltf}
            initialRotationY={model.defaultRotationY}
            displayScale={model.displayScale}
            section={section}
            selection={selection}
            highlightMode={explorer.highlightMode}
            focusEnabled={selection !== skippedFocus}
            onSelectStructure={pick}
            onHover={canHover ? setHover : undefined}
          />
        )}

        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.32}
          scale={6}
          blur={2.4}
          far={3.2}
        />

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={1.5}
          maxDistance={9}
          autoRotate={autoRotate}
          autoRotateSpeed={0.7}
        />
      </Canvas>

      {canHover && hover && <StructureTooltip {...hover} />}

      <div className={selection ? 'overlay-heading focused' : 'overlay-heading'}>
        <h2 className="overlay-title">{model.name}</h2>
        {target && !selection ? (
          <span className="structure-hint">找一找 · {CELL_STRUCTURES[target.id].name}</span>
        ) : selection ? (
          <span className="structure-hint">
            {CELL_STRUCTURES[selection.id].name}
            {!practice && (
              <button type="button" aria-label="清除选择" title="清除选择并返回全貌 (Esc)" onClick={reset}>×</button>
            )}
          </span>
        ) : section && isReady && !practice ? (
          <span className="structure-tip"><span>悬停预览 · </span>点按剖面探索结构</span>
        ) : null}
      </div>

      {!selection && <p className="overlay-tip" aria-hidden="true">
        <span>拖拽旋转 · 滚轮缩放 · 右键平移</span>
        <span>单指旋转 · 双指缩放或平移</span>
      </p>}

      {/* 浮层工具栏（底部居中） */}
      <div className="overlay-toolbar">
        <button
          type="button"
          className={`tool-btn${autoRotate ? ' active' : ''}`}
          aria-pressed={autoRotate}
          onClick={handleToggleRotation}
        >
          <RotateIcon />
          {autoRotate ? '暂停旋转' : '自动旋转'}
        </button>
        <button type="button" className="tool-btn" onClick={() => { setSkippedFocus(selection); reset(); }}>
          <ResetIcon />
          复位视角
        </button>
        {isReady && (
          <button type="button" className="tool-btn" onClick={handleQuality} disabled={originalPending} aria-busy={originalPending}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5"/>
            </svg>
            {originalPending ? `高清 ${Math.round(original.progress * 100)}%`
              : originalReady ? '快速模型'
              : original.status === 'error' ? '重试高清'
              : '高清模型'}
          </button>
        )}
      </div>

      {!isReady && (
        <ProgressOverlay
          progress={progress}
          status={status}
          modelName={model.name}
          error={entry?.error}
          onRetry={() => {
            void loadModel(model.preview, { retry: true }).promise.catch(() => undefined);
          }}
        />
      )}
    </div>
  );
}

function StructureTooltip({ id, x, y }: StructureHover) {
  const { name, english, summary } = CELL_STRUCTURES[id];
  // 优先向模型外侧展开，纵向始终留出指针所在的位置。
  const position = {
    [x < 0.5 ? 'right' : 'left']: `min(${Math.max(x, 1 - x) * 100}% + 16px, 100% - var(--tip-width) - 12px)`,
    [y < 0.5 ? 'top' : 'bottom']: `calc(${Math.min(y, 1 - y) * 100}% + 16px)`,
  };
  return (
    <div className="structure-tooltip" role="tooltip" style={position}>
      <div>
        <StructureIcon id={id} />
        <strong>{name}</strong>
        <span lang="en">{english}</span>
      </div>
      {summary}
    </div>
  );
}

function RotateIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-3-6.7" />
      <polyline points="21 4 21 10 15 10" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 12 6 9 9 12" />
      <path d="M6 9v6a6 6 0 0 0 6 6h3" />
      <path d="M21 12l-3 3-3-3" />
      <path d="M18 15V9a6 6 0 0 0-6-6H9" />
    </svg>
  );
}
