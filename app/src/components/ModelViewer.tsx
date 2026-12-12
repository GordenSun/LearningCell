import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CellModel } from '../data/models';
import type { CellSection, StructureSelection } from '../data/cellSections';
import type { StructureId } from '../data/cellStructures';
import { useModel } from '../hooks/useModel';
import { loadModel } from '../lib/modelLoader';
import { ModelScene } from './ModelScene';
import { ProgressOverlay } from './ProgressOverlay';

interface Props {
  model: CellModel;
  section?: CellSection;
  selection: StructureSelection | null;
  onSelectStructure: (id: StructureId | null) => void;
  autoRotate: boolean;
  onToggleRotation: () => void;
}

export function ModelViewer({
  model,
  section,
  selection,
  onSelectStructure,
  autoRotate,
  onToggleRotation,
}: Props) {
  const { status, progress, entry } = useModel(model.modelUrl, {
    autoStart: true,
    fileSize: model.fileSize,
  });
  const [skippedFocus, setSkippedFocus] = useState<StructureSelection | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const elevation = section?.elevation ?? 0;
  const camera = useMemo(() => ({
    position: [0, 4.4 * Math.sin(elevation), 4.4 * Math.cos(elevation)] as [number, number, number],
    fov: 45,
  }), [elevation]);

  const isReady = status === 'done' && !!entry?.gltf;

  const handleReset = () => {
    setSkippedFocus(selection);
    controlsRef.current?.reset();
  };

  const handleToggleRotation = () => {
    if (!autoRotate) setSkippedFocus(selection);
    onToggleRotation();
  };

  return (
    <div className="viewer">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={camera}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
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

        {isReady && entry?.gltf && (
          <ModelScene
            gltf={entry.gltf}
            initialRotationY={model.defaultRotationY}
            displayScale={model.displayScale}
            section={section}
            selection={selection}
            focusEnabled={selection !== skippedFocus}
            onSelectStructure={onSelectStructure}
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
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={1.5}
          maxDistance={9}
          autoRotate={autoRotate}
          autoRotateSpeed={0.7}
        />
      </Canvas>

      {/* 浮层标题（左上） */}
      <div className="overlay-heading">
        <h2 className="overlay-title">{model.name}</h2>
        <p className="overlay-sub">{model.subtitle}</p>
        {section && isReady && <p className="structure-hint">点按模型查看结构</p>}
      </div>

      {/* 浮层提示（弱化为左下角的灰色细字） */}
      <p className="overlay-tip" aria-hidden="true">
        拖拽旋转 · 滚轮缩放 · 右键平移
      </p>

      {/* 浮层工具栏（底部居中） */}
      <div className="overlay-toolbar">
        <button
          type="button"
          className={`tool-btn${autoRotate ? ' active' : ''}`}
          onClick={handleToggleRotation}
        >
          <RotateIcon />
          {autoRotate ? '暂停旋转' : '自动旋转'}
        </button>
        <button type="button" className="tool-btn" onClick={handleReset}>
          <ResetIcon />
          复位视角
        </button>
      </div>

      {!isReady && (
        <ProgressOverlay
          progress={progress}
          status={status}
          modelName={model.name}
          error={entry?.error}
          onRetry={() => {
            void loadModel(model.modelUrl, { fileSize: model.fileSize, retry: true }).promise.catch(() => undefined);
          }}
        />
      )}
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
