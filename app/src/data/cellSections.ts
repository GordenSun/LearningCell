import type { StructureId } from './cellStructures';

type SectionPoint = readonly [x: number, y: number];

interface StructureRegion {
  anchor: readonly [x: number, y: number, depth: number];
  outline: readonly SectionPoint[];
  cutout?: readonly SectionPoint[];
}

interface SectionStructure {
  id: StructureId;
  observation: string;
  regions: readonly StructureRegion[];
}

export interface CellSection {
  elevation: number;
  minDepth: number;
  structures: readonly SectionStructure[];
}

export interface StructureSelection {
  id: StructureId;
  focus: boolean;
}

// 两个 GLB 都只有一张网格。轮廓以模型正面 1.1 个本地单位宽的 600 × 600
// 正投影图为基准，锚点的第三个数值是实测的网格表面深度。
export const SECTION_MAP = { pixelsPerUnit: 600 / 1.1, center: 300, start: -40, size: 680 };
const { start, size } = SECTION_MAP;
const end = start + size;
const OUTER_BOUNDS = [[start, start], [end, start], [end, end], [start, end]] as const;

const PLANT_NUCLEOLUS = [[250, 150], [275, 149], [294, 162], [298, 187], [289, 203], [265, 214], [244, 206], [240, 189]] as const;
const ANIMAL_NUCLEOLUS = [[279, 308], [303, 302], [322, 315], [332, 341], [322, 362], [301, 371], [278, 361], [263, 345], [268, 323]] as const;

export const CELL_SECTIONS: Readonly<Partial<Record<string, CellSection>>> = {
  'plant-cell': {
    elevation: 0,
    minDepth: 0.015,
    structures: [
      {
        id: 'cell-wall',
        observation: '剖面最外侧连续的厚绿色边框，四角向外突出。',
        regions: [{
          anchor: [305, 53, 0.087],
          outline: OUTER_BOUNDS,
          cutout: [[118, 94], [195, 78], [300, 68], [401, 73], [482, 94], [518, 167], [534, 269],
            [535, 342], [518, 420], [494, 482], [458, 509], [355, 529], [247, 531], [134, 504],
            [99, 476], [75, 403], [68, 326], [72, 247], [87, 155]],
        }],
      },
      {
        id: 'chloroplast',
        observation: '左侧、右下和底部的绿色椭圆，打开的剖面里能看到层叠的绿色薄片。',
        regions: [
          { anchor: [114, 277, 0.111], outline: [[100, 207], [126, 212], [144, 239], [153, 275], [147, 318], [127, 347], [105, 355], [87, 341], [81, 306], [83, 265], [89, 228]] },
          { anchor: [459, 440, 0.106], outline: [[476, 374], [495, 376], [507, 393], [505, 417], [491, 448], [469, 477], [439, 498], [415, 503], [398, 492], [396, 468], [413, 439], [437, 413], [456, 385]] },
          { anchor: [303, 515, 0.089], outline: [[247, 505], [263, 493], [310, 490], [341, 495], [355, 506], [352, 522], [334, 528], [277, 528], [251, 521]] },
        ],
      },
      {
        id: 'vacuole',
        observation: '下半部面积最大的浅蓝色囊状区域。',
        regions: [{
          anchor: [293, 393, 0.086],
          outline: [[155, 341], [181, 318], [222, 310], [263, 322], [303, 330], [356, 316],
            [397, 307], [424, 318], [444, 343], [448, 376], [437, 416], [413, 452],
            [380, 475], [335, 488], [282, 490], [230, 481], [186, 461], [156, 428], [140, 388], [140, 363]],
        }],
      },
      {
        id: 'nucleus',
        observation: '上半部的大块紫色结构，剖开的内部露出了更深色的核仁。',
        regions: [{
          anchor: [297, 129, 0.099],
          outline: [[180, 126], [204, 105], [241, 89], [284, 90], [316, 104], [342, 133], [356, 164],
            [361, 204], [347, 238], [325, 263], [282, 281], [242, 285], [207, 271], [182, 249],
            [169, 218], [164, 184], [169, 152]],
          cutout: PLANT_NUCLEOLUS,
        }],
      },
      {
        id: 'nucleolus',
        observation: '细胞核剖面内的深紫色圆团。',
        regions: [{ anchor: [263, 182, 0.125], outline: PLANT_NUCLEOLUS }],
      },
      {
        id: 'mitochondrion',
        observation: '左下和右侧的橙色豆形结构，内部有波浪状的膜褶皱。',
        regions: [
          { anchor: [130, 447, 0.080], outline: [[98, 407], [111, 394], [127, 391], [142, 397], [159, 418], [174, 446], [176, 465], [166, 478], [149, 483], [129, 472], [113, 455], [103, 433]] },
          { anchor: [487, 323, 0.075], outline: [[473, 293], [488, 281], [504, 285], [514, 303], [517, 325], [509, 347], [495, 363], [478, 371], [465, 368], [458, 354], [462, 326]] },
        ],
      },
      {
        id: 'endoplasmic-reticulum',
        observation: '围绕细胞核的蓝色弯曲膜片，以及向右上方伸出的蓝色管状部分。',
        regions: [{
          anchor: [308, 297, 0.096],
          outline: [[133, 150], [151, 112], [177, 91], [237, 84], [310, 84], [350, 95],
            [365, 85], [391, 92], [419, 99], [423, 118], [404, 135], [380, 132], [390, 158],
            [387, 206], [378, 239], [362, 287], [343, 309], [304, 324], [271, 325],
            [223, 310], [183, 292], [155, 263], [137, 237], [128, 196]],
        }],
      },
      {
        id: 'golgi',
        observation: '右上方橙金色的膜囊堆，弯曲的扁囊附近散布着小囊泡。',
        regions: [{
          anchor: [430, 223, 0.099],
          outline: [[412, 155], [436, 148], [452, 155], [472, 180], [484, 210], [481, 241],
            [473, 270], [451, 292], [428, 300], [400, 297], [383, 283], [384, 266],
            [399, 240], [401, 217], [396, 191], [399, 173]],
        }],
      },
    ],
  },
  'animal-cell': {
    elevation: Math.PI / 4,
    minDepth: 0.015,
    structures: [
      {
        id: 'cell-membrane',
        observation: '沿细胞边缘连续分布的浅蓝紫色薄边，边上点缀着紫色的膜蛋白示意。',
        regions: [{
          anchor: [305, 43, 0.135],
          outline: OUTER_BOUNDS,
          cutout: [[99, 158], [131, 118], [174, 84], [229, 67], [308, 57], [380, 66], [448, 88],
            [502, 140], [532, 201], [548, 281], [549, 344], [529, 416], [505, 470],
            [456, 519], [399, 549], [344, 569], [280, 572], [218, 553], [160, 524],
            [108, 480], [83, 429], [61, 357], [54, 295], [64, 227]],
        }],
      },
      {
        id: 'nucleus',
        observation: '中央最大的紫色圆形结构，核膜上有小孔，剖面能看到核仁。',
        regions: [{
          anchor: [312, 249, 0.270],
          outline: [[210, 253], [237, 232], [275, 216], [320, 214], [354, 221], [382, 239],
            [403, 265], [413, 305], [410, 347], [392, 385], [361, 416], [328, 423], [279, 424],
            [246, 412], [218, 391], [200, 362], [194, 328], [196, 293]],
          cutout: ANIMAL_NUCLEOLUS,
        }],
      },
      {
        id: 'nucleolus',
        observation: '细胞核剖面内明显的深紫色圆团。',
        regions: [{ anchor: [301, 337, 0.204], outline: ANIMAL_NUCLEOLUS }],
      },
      {
        id: 'mitochondrion',
        observation: '散布在细胞内的亮橙色豆形结构，打开的内部能看到曲折的嵴。',
        regions: [
          { anchor: [107, 353, 0.092], outline: [[95, 302], [111, 294], [123, 301], [127, 321], [126, 349], [137, 374], [138, 393], [126, 406], [109, 402], [94, 384], [84, 357], [83, 326]] },
          { anchor: [239, 137, 0.148], outline: [[193, 159], [198, 144], [224, 135], [239, 122], [250, 104], [263, 99], [276, 109], [282, 127], [277, 146], [263, 162], [240, 174], [211, 181], [197, 176]] },
          { anchor: [507, 250, 0.100], outline: [[476, 224], [486, 211], [501, 210], [515, 225], [528, 247], [536, 275], [530, 289], [517, 294], [502, 286], [487, 267], [478, 248]] },
          { anchor: [475, 438, 0.095], outline: [[442, 444], [454, 428], [472, 411], [491, 400], [506, 400], [517, 411], [515, 427], [502, 447], [483, 467], [463, 477], [447, 476], [438, 464]] },
          { anchor: [240, 514, 0.122], outline: [[185, 496], [198, 486], [215, 488], [235, 500], [257, 505], [270, 517], [269, 533], [260, 545], [245, 550], [219, 544], [198, 533], [185, 516]] },
        ],
      },
      {
        id: 'endoplasmic-reticulum',
        observation: '环绕细胞核的蓝色多层膜片。膜上点状颗粒对应粗面内质网上的核糖体。',
        regions: [{
          anchor: [273, 454, 0.119],
          outline: [[150, 269], [177, 222], [201, 200], [232, 180], [269, 168], [304, 165],
            [322, 175], [324, 197], [348, 204], [388, 208], [418, 224], [453, 249],
            [472, 294], [479, 330], [468, 375], [449, 406], [416, 438], [386, 453],
            [350, 463], [320, 482], [282, 487], [241, 476], [203, 455], [173, 422],
            [153, 376], [144, 329]],
        }],
      },
      {
        id: 'golgi',
        observation: '右上方粉红色的弯曲扁囊，层层堆叠，周围有小型运输囊泡的示意。',
        regions: [{
          anchor: [377, 148, 0.178],
          outline: [[319, 142], [329, 116], [349, 104], [367, 94], [392, 107], [422, 109], [448, 130],
            [458, 156], [462, 182], [466, 202], [447, 216], [418, 222], [396, 211], [371, 200],
            [354, 190], [335, 179], [333, 158]],
        }],
      },
      {
        id: 'lysosome',
        observation: '剖面左上方的小型绿色囊泡区，较大的一个露出了颗粒状内部。',
        regions: [
          { anchor: [142, 194, 0.123], outline: [[118, 178], [129, 162], [146, 156], [163, 164], [170, 177], [169, 198], [157, 220], [141, 230], [125, 227], [115, 212], [114, 193]] },
          { anchor: [96, 250, 0.052], outline: [[81, 245], [88, 235], [102, 234], [112, 243], [113, 256], [104, 265], [90, 268], [81, 259]] },
          { anchor: [136, 255, 0.054], outline: [[125, 250], [132, 244], [141, 245], [147, 253], [145, 263], [136, 267], [127, 263]] },
        ],
      },
      {
        id: 'centrosome',
        observation: '核下方的一对金黄色短柱，周围有向外辐射的细线，分别示意中心粒和微管。',
        regions: [{
          anchor: [360, 500, 0.124],
          outline: [[340, 475], [353, 470], [368, 479], [378, 494], [391, 510], [382, 521],
            [366, 523], [362, 534], [343, 538], [335, 529], [332, 507], [339, 493]],
        }],
      },
    ],
  },
};

function containsPoint(outline: readonly SectionPoint[], x: number, y: number) {
  let inside = false;
  let [previousX, previousY] = outline[outline.length - 1];

  for (const [nextX, nextY] of outline) {
    if ((previousY > y) !== (nextY > y) &&
        x < previousX + (nextX - previousX) * (y - previousY) / (nextY - previousY)) {
      inside = !inside;
    }
    previousX = nextX;
    previousY = nextY;
  }

  return inside;
}

export function findStructureAt(section: CellSection, point: { x: number; y: number; z: number }) {
  const sin = Math.sin(section.elevation);
  const cos = Math.cos(section.elevation);
  const depth = point.x * cos + point.y * sin;
  if (depth < section.minDepth) return;

  const { center, pixelsPerUnit } = SECTION_MAP;
  const x = center - point.z * pixelsPerUnit;
  const y = center - (point.y * cos - point.x * sin) * pixelsPerUnit;

  return section.structures.find(({ regions }) => regions.some(({ outline, cutout }) =>
    containsPoint(outline, x, y) && (!cutout || !containsPoint(cutout, x, y)),
  ))?.id;
}

export function getStructureView(section: CellSection, id: StructureId) {
  const structure = section.structures.find((item) => item.id === id);
  if (!structure) return;
  const { regions } = structure;
  if (regions[0].outline === OUTER_BOUNDS) {
    return { center: [0, 0, 0] as const, width: 1, height: 1, overview: true };
  }

  const { center, pixelsPerUnit } = SECTION_MAP;
  const outline = regions.flatMap((region) => region.outline);
  const xs = outline.map(([x]) => x);
  const ys = outline.map(([, y]) => y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const depth = regions.reduce((sum, { anchor }) => sum + anchor[2], 0) / regions.length;
  const height = (center - (minY + maxY) / 2) / pixelsPerUnit;
  const sin = Math.sin(section.elevation);
  const cos = Math.cos(section.elevation);

  return {
    center: [
      depth * cos - height * sin,
      depth * sin + height * cos,
      (center - (minX + maxX) / 2) / pixelsPerUnit,
    ] as const,
    width: (maxX - minX) / pixelsPerUnit,
    height: (maxY - minY) / pixelsPerUnit,
    overview: false,
  };
}
