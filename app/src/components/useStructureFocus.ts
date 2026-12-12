import { useFrame, useThree } from '@react-three/fiber';
import { useEffectEvent, useLayoutEffect, useMemo, useRef } from 'react';
import { PerspectiveCamera, Spherical, Vector3, type Group } from 'three';
import type { OrbitControls } from 'three-stdlib';
import { getStructureView, type CellSection, type StructureSelection } from '../data/cellSections';

interface CameraMove {
  fromTarget: Vector3;
  toTarget: Vector3;
  fromOrbit: Spherical;
  toOrbit: Spherical;
  elapsed: number;
}

const FOCUS_DURATION = 0.65;

export function useStructureFocus(scene: Group, section: CellSection, request: StructureSelection | null) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const motion = useRef<CameraMove | null>(null);
  const offset = useMemo(() => new Vector3(), []);
  const orbit = useMemo(() => new Spherical(), []);

  // 仅在新的定位请求开始时读取模型变换。切换清晰度时沿用当前镜头和未完成的动画。
  const currentScene = useEffectEvent(() => scene);

  useLayoutEffect(() => {
    if (!request?.focus || !controls || !(camera instanceof PerspectiveCamera)) return;
    const view = getStructureView(section, request.id);
    if (!view) return;

    const scene = currentScene();
    scene.updateWorldMatrix(true, false);
    const scale = scene.getWorldScale(new Vector3()).x;
    const toTarget = scene.localToWorld(new Vector3(...view.center));
    const direction = new Vector3(
      Math.cos(section.elevation),
      Math.sin(section.elevation),
      view.center[2] * 0.18,
    ).transformDirection(scene.matrixWorld);

    // FitCamera 已按短边调整镜头，使用原始视场角计算放大倍数。
    const extent = Math.max(view.height, view.width) * scale;
    const distance = view.overview
      ? 4.4
      : Math.max(1.75, extent * 0.72 / Math.tan(Math.PI / 8));
    const radius = Math.min(controls.maxDistance, Math.max(controls.minDistance, distance));
    const toPosition = direction.multiplyScalar(radius);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      controls.target.copy(toTarget);
      camera.position.copy(toTarget).add(toPosition);
      controls.update();
      return;
    }

    const fromOrbit = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const toOrbit = new Spherical().setFromVector3(toPosition);
    const azimuthChange = toOrbit.theta - fromOrbit.theta;
    toOrbit.theta = fromOrbit.theta + Math.atan2(Math.sin(azimuthChange), Math.cos(azimuthChange));
    motion.current = { fromTarget: controls.target.clone(), toTarget, fromOrbit, toOrbit, elapsed: 0 };

    const cancel = () => { motion.current = null; };
    controls.addEventListener('start', cancel);
    return () => {
      cancel();
      controls.removeEventListener('start', cancel);
    };
  }, [camera, controls, request, section]);

  useFrame((_, delta) => {
    const move = motion.current;
    if (!move || !controls) return;
    move.elapsed += delta;
    const progress = Math.min(1, move.elapsed / FOCUS_DURATION);
    const t = progress * progress * (3 - 2 * progress);
    const { fromOrbit, toOrbit } = move;

    // 沿球面转动，在翻到剖面时镜头仍从模型外侧绕行。
    orbit.set(
      fromOrbit.radius + (toOrbit.radius - fromOrbit.radius) * t,
      fromOrbit.phi + (toOrbit.phi - fromOrbit.phi) * t,
      fromOrbit.theta + (toOrbit.theta - fromOrbit.theta) * t,
    );
    controls.target.lerpVectors(move.fromTarget, move.toTarget, t);
    camera.position.copy(controls.target).add(offset.setFromSpherical(orbit));
    controls.update();
    if (progress === 1) motion.current = null;
  });
}
