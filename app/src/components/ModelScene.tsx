import { useMemo } from 'react';
import * as THREE from 'three';
import { type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { cloneScene } from '../lib/modelLoader';
import type { CellSection, StructureSelection } from '../data/cellSections';
import type { StructureId } from '../data/cellStructures';
import type { HighlightMode } from '../lib/sectionHighlight';
import { CellSectionInteraction, type StructureHover } from './CellSectionInteraction';

interface Props {
  gltf: GLTF;
  /** 初始绕 Y 轴的旋转角度（弧度），默认 0（完全正面） */
  initialRotationY?: number;
  /** 在标准化基础上的额外缩放倍率，用于让不同模型默认大小不同 */
  displayScale?: number;
  section?: CellSection;
  selection: StructureSelection | null;
  highlightMode: HighlightMode;
  focusEnabled: boolean;
  onSelectStructure: (id: StructureId | null) => void;
  onHover?: (hover: StructureHover | null) => void;
}

/**
 * 将 GLTF.scene 居中、缩放到合适大小后渲染。
 */
export function ModelScene({
  gltf,
  initialRotationY = 0,
  displayScale = 1,
  section,
  selection,
  highlightMode,
  focusEnabled,
  onSelectStructure,
  onHover,
}: Props) {
  const { centeredScene, scale } = useMemo(() => {
    const cloned = cloneScene(gltf);

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);

    cloned.position.x -= center.x;
    cloned.position.y -= center.y;
    cloned.position.z -= center.z;

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 2.0;
    return {
      centeredScene: cloned,
      scale: (targetSize / maxDim) * displayScale,
    };
  }, [gltf, displayScale]);

  return (
    <group scale={scale} rotation={[0, initialRotationY, 0]}>
      <primitive object={centeredScene} />
      {section && (
        <CellSectionInteraction
          scene={centeredScene}
          section={section}
          selection={selection}
          highlightMode={highlightMode}
          focusEnabled={focusEnabled}
          onSelect={onSelectStructure}
          onHover={onHover}
        />
      )}
    </group>
  );
}
