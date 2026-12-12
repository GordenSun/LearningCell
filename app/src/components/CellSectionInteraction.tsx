import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { Raycaster, Vector2, type Group } from 'three';
import { findStructureAt, type CellSection, type StructureSelection } from '../data/cellSections';
import type { StructureId } from '../data/cellStructures';
import { addSectionHighlight } from '../lib/sectionHighlight';
import { useStructureFocus } from './useStructureFocus';

const TAP_DISTANCE = 7;

interface Props {
  scene: Group;
  section: CellSection;
  selection: StructureSelection | null;
  focusEnabled: boolean;
  onSelect: (id: StructureId | null) => void;
}

export function CellSectionInteraction({ scene, section, selection, focusEnabled, onSelect }: Props) {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const eventTarget = useThree((state) => state.events.connected) ?? canvas;
  const highlight = useRef<ReturnType<typeof addSectionHighlight>>(undefined);
  const selectedId = selection?.id;

  useStructureFocus(scene, section, focusEnabled ? selection : null);

  useLayoutEffect(() => {
    const decoration = addSectionHighlight(scene, section);
    highlight.current = decoration;
    return () => { decoration?.dispose(); };
  }, [scene, section]);

  useLayoutEffect(() => {
    highlight.current?.select(selectedId);
  }, [scene, section, selectedId]);

  useEffect(() => {
    const raycaster = new Raycaster();
    const pointer = new Vector2();
    let press: { id: number; x: number; y: number } | null = null;

    const handleDown = (event: PointerEvent) => {
      press = event.isPrimary && event.button === 0
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null;
    };

    const handleMove = (event: PointerEvent) => {
      if (press?.id === event.pointerId &&
          Math.hypot(event.clientX - press.x, event.clientY - press.y) > TAP_DISTANCE) {
        press = null;
      }
    };

    const handleCancel = () => { press = null; };

    const handleUp = (event: PointerEvent) => {
      handleMove(event);
      if (press?.id !== event.pointerId) return;
      press = null;

      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;

      // 只在点按结束时对模型做射线检测，拖动时不遍历这张高面数网格。
      camera.updateMatrixWorld();
      pointer.set(x * 2 - 1, 1 - y * 2);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(scene, true)[0];
      const id = hit && findStructureAt(section, scene.worldToLocal(hit.point));
      onSelect(id ?? null);
    };

    eventTarget.addEventListener('pointerdown', handleDown);
    eventTarget.addEventListener('pointermove', handleMove);
    eventTarget.addEventListener('pointerup', handleUp);
    eventTarget.addEventListener('pointercancel', handleCancel);
    eventTarget.addEventListener('lostpointercapture', handleCancel);

    return () => {
      eventTarget.removeEventListener('pointerdown', handleDown);
      eventTarget.removeEventListener('pointermove', handleMove);
      eventTarget.removeEventListener('pointerup', handleUp);
      eventTarget.removeEventListener('pointercancel', handleCancel);
      eventTarget.removeEventListener('lostpointercapture', handleCancel);
    };
  }, [camera, canvas, eventTarget, onSelect, scene, section]);

  return null;
}
