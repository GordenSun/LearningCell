import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { Raycaster, Vector2, type Group } from 'three';
import type { OrbitControls } from 'three-stdlib';
import { findStructureAt, type CellSection, type StructureSelection } from '../data/cellSections';
import type { StructureId } from '../data/cellStructures';
import { addSectionHighlight, type HighlightMode } from '../lib/sectionHighlight';
import { useStructureFocus } from './useStructureFocus';

const TAP_DISTANCE = 7;
const HOVER_DELAY = 180;

export interface StructureHover {
  id: StructureId;
  x: number;
  y: number;
}

interface Props {
  scene: Group;
  section: CellSection;
  selection: StructureSelection | null;
  highlightMode: HighlightMode;
  focusEnabled: boolean;
  onSelect: (id: StructureId | null) => void;
  onHover?: (hover: StructureHover | null) => void;
}

export function CellSectionInteraction({ scene, section, selection, highlightMode, focusEnabled, onSelect, onHover }: Props) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as OrbitControls | null;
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
    highlight.current?.select(selectedId, highlightMode);
  }, [scene, section, selectedId, highlightMode]);

  useEffect(() => {
    const raycaster = new Raycaster();
    const pointer = new Vector2();
    let press: { id: number; x: number; y: number } | null = null;
    let timer: number | undefined;
    let showing = false;

    const hitTest = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;

      camera.updateMatrixWorld();
      pointer.set(x * 2 - 1, 1 - y * 2);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(scene, true)[0];
      const id = hit && findStructureAt(section, scene.worldToLocal(hit.point));
      return { id, x, y };
    };

    const clearHover = () => {
      window.clearTimeout(timer);
      if (showing) onHover?.(null);
      showing = false;
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (showing) event.preventDefault();
      clearHover();
    };

    const handleDown = (event: PointerEvent) => {
      clearHover();
      press = event.isPrimary && event.button === 0
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null;
    };

    const checkDrag = (event: PointerEvent) => {
      if (press?.id === event.pointerId &&
          Math.hypot(event.clientX - press.x, event.clientY - press.y) > TAP_DISTANCE) {
        press = null;
      }
    };

    const handleMove = (event: PointerEvent) => {
      checkDrag(event);
      clearHover();
      if (!onHover || event.pointerType !== 'mouse' || event.buttons || press) return;

      // 高面数模型只在指针停稳后检测一次，避免移动时逐帧遍历网格。
      timer = window.setTimeout(() => {
        const hit = hitTest(event);
        if (!hit?.id) return;
        showing = true;
        onHover({ ...hit, id: hit.id });
      }, HOVER_DELAY);
    };

    const handleCancel = () => {
      press = null;
      clearHover();
    };

    const handleUp = (event: PointerEvent) => {
      checkDrag(event);
      if (press?.id !== event.pointerId) return;
      press = null;
      const hit = hitTest(event);
      if (hit) onSelect(hit.id ?? null);
    };

    eventTarget.addEventListener('pointerdown', handleDown);
    eventTarget.addEventListener('pointermove', handleMove);
    eventTarget.addEventListener('pointerup', handleUp);
    eventTarget.addEventListener('pointercancel', handleCancel);
    eventTarget.addEventListener('lostpointercapture', handleCancel);
    eventTarget.addEventListener('pointerleave', clearHover);
    controls?.addEventListener('change', clearHover);
    window.addEventListener('blur', handleCancel);
    window.addEventListener('resize', clearHover);
    window.addEventListener('keydown', handleKey, true);

    return () => {
      clearHover();
      eventTarget.removeEventListener('pointerdown', handleDown);
      eventTarget.removeEventListener('pointermove', handleMove);
      eventTarget.removeEventListener('pointerup', handleUp);
      eventTarget.removeEventListener('pointercancel', handleCancel);
      eventTarget.removeEventListener('lostpointercapture', handleCancel);
      eventTarget.removeEventListener('pointerleave', clearHover);
      controls?.removeEventListener('change', clearHover);
      window.removeEventListener('blur', handleCancel);
      window.removeEventListener('resize', clearHover);
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [camera, canvas, controls, eventTarget, onHover, onSelect, scene, section]);

  return null;
}
