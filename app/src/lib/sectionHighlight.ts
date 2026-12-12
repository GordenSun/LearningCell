import { DataTexture, Mesh, MeshStandardMaterial, RedFormat, Vector2, type Group } from 'three';
import { SECTION_MAP, type CellSection } from '../data/cellSections';
import type { StructureId } from '../data/cellStructures';

function createSectionLabels(section: CellSection) {
  const { size, start } = SECTION_MAP;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;

  const labels = new Uint8Array(size * size);

  // 较早定义的区域优先，与点按检测一致。每一类保留独立编号，避免选区相互覆盖。
  for (let index = section.structures.length - 1; index >= 0; index--) {
    context.clearRect(0, 0, size, size);
    for (const { outline, cutout } of section.structures[index].regions) {
      context.beginPath();
      for (const contour of cutout ? [outline, cutout] : [outline]) {
        const [first, ...rest] = contour;
        context.moveTo(first[0] - start, first[1] - start);
        for (const [x, y] of rest) context.lineTo(x - start, y - start);
        context.closePath();
      }
      context.fill('evenodd');
    }
    const mask = context.getImageData(0, 0, size, size).data;
    for (let pixel = 0; pixel < labels.length; pixel++) {
      if (mask[pixel * 4 + 3] >= 128) labels[pixel] = index + 1;
    }
  }

  const texture = new DataTexture(labels, size, size, RedFormat);
  texture.needsUpdate = true;
  return texture;
}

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
  uniform float sectionMinDepth;
  uniform float sectionTexelSize;
  varying vec3 sectionPosition;

  float sectionMatch(vec2 uv) {
    float label = floor(texture2D(sectionLabels, uv).r * 255.0 + 0.5);
    return float(label == sectionSelection.x || label == sectionSelection.y);
  }
`;

const shadeSelection = `
  if (sectionSelection.x > 0.0) {
    float front = smoothstep(sectionMinDepth, sectionMinDepth + 0.025, sectionPosition.z);
    vec2 uv = sectionPosition.xy;
    float center = sectionMatch(uv);
    vec2 stepUV = max(fwidth(uv) * 0.7, vec2(sectionTexelSize * 1.6));
    float neighbors = 0.25 * (
      sectionMatch(uv + vec2(stepUV.x, 0.0)) + sectionMatch(uv - vec2(stepUV.x, 0.0)) +
      sectionMatch(uv + vec2(0.0, stepUV.y)) + sectionMatch(uv - vec2(0.0, stepUV.y))
    );
    float fill = mix(center, neighbors, 0.34);
    float insideEdge = max(0.0, center - neighbors);
    vec3 backdrop = outgoingLight * (1.0 - 0.36 * front);
    vec3 litTexture = outgoingLight * 1.17 + vec3(0.075, 0.041, 0.012);
    outgoingLight = mix(backdrop, litTexture, fill * front)
      + vec3(0.28, 0.145, 0.035) * insideEdge * front;
  }
  #include <opaque_fragment>
`;

export function addSectionHighlight(scene: Group, section: CellSection) {
  const labels = createSectionLabels(section);
  if (!labels) return;
  const { pixelsPerUnit, center, start, size } = SECTION_MAP;
  const selection = new Vector2(0, -1);
  const uniforms = {
    sectionLabels: { value: labels },
    sectionSelection: { value: selection },
    sectionAngle: { value: new Vector2(Math.cos(section.elevation), Math.sin(section.elevation)) },
    sectionScaleOrigin: { value: new Vector2(pixelsPerUnit / size, (center - start) / size) },
    sectionMinDepth: { value: section.minDepth },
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
      shader.fragmentShader = fragmentSelection + shader.fragmentShader.replace('#include <opaque_fragment>', shadeSelection);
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
    select(id: StructureId | undefined) {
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
