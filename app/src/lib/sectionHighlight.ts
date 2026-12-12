import { DataTexture, Mesh, MeshStandardMaterial, RGFormat, Vector2, type Group } from 'three';
import { getSectionLabels, SECTION_MAP, type CellSection } from '../data/cellSections';
import type { StructureId } from '../data/cellStructures';

export type HighlightMode = 'dim' | 'brighten';

const vertexProjection = `
  uniform vec2 sectionAngle;
  uniform vec2 sectionScaleOrigin;
  varying vec3 sectionPosition;
`;

const projectSurface = `
  #include <begin_vertex>
  float sectionHeight = position.y * sectionAngle.x - position.x * sectionAngle.y;
  float sectionDepth = position.x * sectionAngle.x + position.y * sectionAngle.y;
  sectionPosition = vec3(
    sectionScaleOrigin.y - vec2(position.z, sectionHeight) * sectionScaleOrigin.x,
    sectionDepth
  );
`;

const fragmentSelection = `
  uniform sampler2D sectionLabels;
  uniform vec2 sectionSelection;
  uniform bool sectionDimOthers;
  uniform float sectionSurfaceSplit;
  uniform float sectionTexelSize;
  varying vec3 sectionPosition;

  float sectionMatch(vec2 uv) {
    vec2 layers = texture2D(sectionLabels, uv).rg;
    float layer = sectionPosition.z < sectionSurfaceSplit ? layers.g : layers.r;
    float label = floor(layer * 255.0 + 0.5);
    return float(label == sectionSelection.x || label == sectionSelection.y);
  }

  float sectionNeighbors(vec2 uv, vec2 radius) {
    return 0.25 * (
      sectionMatch(uv + vec2(radius.x, 0.0)) + sectionMatch(uv - vec2(radius.x, 0.0)) +
      sectionMatch(uv + vec2(0.0, radius.y)) + sectionMatch(uv - vec2(0.0, radius.y))
    );
  }
`;

// 在色调映射后调整对比度，让不同材质和光照下的背景都能稳定变暗。
const shadeSelection = `
  #include <colorspace_fragment>
  if (sectionSelection.x > 0.0) {
    vec2 uv = sectionPosition.xy;
    vec2 radius = clamp(fwidth(uv) * 0.75, vec2(sectionTexelSize), vec2(sectionTexelSize * 2.0));
    float selected = sectionMatch(uv);
    vec3 color = gl_FragColor.rgb;
    if (!sectionDimOthers) {
      // 中间色提亮更多，高光处保留纹理，避免反光部分变成纯白。
      vec3 lift = (1.0 - color) * (vec3(0.10, 0.065, 0.03) + 0.70 * color);
      float coverage = mix(selected, sectionNeighbors(uv, radius), 0.28);
      gl_FragColor.rgb = mix(color * 0.69, color + lift, coverage);
    } else if (selected < 0.5) {
      // 仅在轮廓外侧过渡，采样结构编号，不模糊模型纹理。
      float edge = sectionNeighbors(uv, radius) + sectionNeighbors(uv, radius * 2.5) * 0.55;
      float keep = min(edge, 0.85);
      float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));
      vec3 dimmed = mix(color, vec3(gray), 0.52) * 0.38;
      gl_FragColor.rgb = mix(dimmed, color, keep);
    }
  }
`;

export function addSectionHighlight(scene: Group, section: CellSection) {
  const { pixelsPerUnit, center, start, size } = SECTION_MAP;
  const labels = new DataTexture(getSectionLabels(section), size, size, RGFormat);
  labels.needsUpdate = true;
  const selection = new Vector2(0, -1);
  const uniforms = {
    sectionLabels: { value: labels },
    sectionSelection: { value: selection },
    sectionDimOthers: { value: true },
    sectionAngle: { value: new Vector2(Math.cos(section.elevation), Math.sin(section.elevation)) },
    sectionScaleOrigin: { value: new Vector2(pixelsPerUnit / size, (center - start) / size) },
    sectionSurfaceSplit: { value: section.surfaceSplit },
    sectionTexelSize: { value: 1 / size },
  };

  const restoreMaterials: (() => void)[] = [];
  scene.traverse((object) => {
    if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return;
    const original = object.material;
    const material = original.clone();
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = vertexProjection + shader.vertexShader.replace('#include <begin_vertex>', projectSurface);
      shader.fragmentShader = fragmentSelection + shader.fragmentShader
        .replace('#include <colorspace_fragment>', shadeSelection);
    };
    material.customProgramCacheKey = () => 'cell-section-highlight';
    object.material = material;
    restoreMaterials.push(() => {
      object.material = original;
      material.dispose();
    });
  });

  const labelFor = (id: StructureId) => section.structures.findIndex((item) => item.id === id) + 1;

  return {
    select(id: StructureId | undefined, mode: HighlightMode) {
      uniforms.sectionDimOthers.value = mode === 'dim';
      // 核仁可单独选择，亦属于整个细胞核的高亮范围。
      const nucleolusLabel = labelFor('nucleolus');
      selection.set(id ? labelFor(id) : 0, id === 'nucleus' && nucleolusLabel > 0 ? nucleolusLabel : -1);
    },
    dispose() {
      restoreMaterials.forEach((restore) => restore());
      labels.dispose();
    },
  };
}
