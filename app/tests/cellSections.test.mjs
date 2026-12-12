import assert from 'node:assert/strict';
import test from 'node:test';
import { runnerImport } from 'vite';

const { module: sections } = await runnerImport('./src/data/cellSections.ts', { configFile: false });
const { CELL_SECTIONS, SECTION_MAP, findStructureAt, getStructureView } = sections;
const plant = CELL_SECTIONS['plant-cell'];
const animal = CELL_SECTIONS['animal-cell'];

// 将正投影采样点还原为射线命中点，动物细胞的剖面倾斜了 45°。
function pick(section, col, row, depth) {
  const { center, pixelsPerUnit } = SECTION_MAP;
  const height = (center - row) / pixelsPerUnit;
  const sin = Math.sin(section.elevation);
  const cos = Math.cos(section.elevation);
  return findStructureAt(section, {
    x: depth * cos - height * sin,
    y: depth * sin + height * cos,
    z: (center - col) / pixelsPerUnit,
  });
}

test('剖面各区域的采样点均命中对应结构，背面不会误选细胞器', () => {
  for (const section of [plant, animal]) {
    for (const { id, regions } of section.structures) {
      for (const { anchor } of regions) {
        assert.equal(pick(section, ...anchor), id);
      }
    }
  }
  assert.equal(pick(plant, 263, 182, -0.15), 'cell-wall');
  assert.equal(pick(plant, 293, 393, -0.16), 'cell-wall');
  assert.equal(pick(animal, 301, 337, -0.39), 'cell-membrane');
  assert.equal(pick(animal, 300, 300, 0), 'cell-membrane');
});

test('植物主细胞和相邻细胞的壁在正面、侧面、四角和背面均可选中', () => {
  for (const [x, y] of [[300, 47], [51, 300], [547, 300], [300, 551],
    [62, 62], [538, 62], [62, 538], [538, 538]]) {
    for (const depth of [0.084, 0, -0.04]) {
      assert.equal(pick(plant, x, y, depth), 'cell-wall');
    }
  }
});

test('主细胞壁和紧贴内侧的膜可分别点选', () => {
  for (const [x, y] of [[300, 61], [65, 300], [535, 300], [300, 536],
    [110, 110], [490, 110], [110, 488], [490, 488]]) {
    assert.equal(pick(plant, x, y, 0.085), 'cell-wall');
  }
  for (const [x, y] of [[300, 68], [73, 300], [527, 300], [300, 532]]) {
    assert.equal(pick(plant, x, y, 0.066), 'cell-membrane');
  }
  assert.equal(getStructureView(plant, 'cell-wall').overview, true);
  assert.equal(getStructureView(plant, 'cell-membrane').overview, true);
});

test('动物细胞膜覆盖边缘和背面，避开下缘内侧的细胞质', () => {
  assert.equal(pick(animal, 300, 589, 0.097), 'cell-membrane');
  assert.equal(pick(animal, 300, 575, 0.036), undefined);
  assert.equal(pick(animal, 300, 575, -0.04), 'cell-membrane');
  assert.equal(pick(animal, 556, 366, 0.068), 'cell-membrane');
  assert.equal(pick(animal, 541, 366, 0.017), undefined);
});
