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
  backOutline?: readonly SectionPoint[];
}

export interface CellSection {
  elevation: number;
  // 局部剖面法线方向的深度，低于此值时使用背面轮廓。
  surfaceSplit: number;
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

// 模型没有独立的膜网格。用壁内侧的浅色窄带示意细胞膜，壁的内边界和膜的外边界共用。
const PLANT_MEMBRANE: readonly SectionPoint[] = [
  [300,65],[340,66],[365,68],[390,72],[414,77],[436,82],[451,87],[465,94],
  [478,104],[488,114],[496,127],[503,141],[510,160],[518,194],[524,222],
  [529,253],[532,283],[532,320],[530,347],[525,379],[519,409],[511,439],
  [505,458],[497,473],[487,484],[475,494],[460,501],[441,509],[416,517],
  [390,524],[363,529],[336,533],[300,534],[264,533],[237,529],[210,524],
  [184,517],[159,509],[140,501],[125,494],[113,484],[103,473],[95,458],
  [89,439],[81,409],[75,379],[70,347],[68,320],[68,283],[71,253],[76,222],
  [82,194],[90,160],[97,141],[104,127],[112,114],[122,104],[135,94],[149,87],
  [164,82],[186,77],[210,72],[235,68],[260,66],
];
const PLANT_INTERIOR: readonly SectionPoint[] = [
  [300,72],[340,73],[365,76],[390,80],[414,84],[438,90],[453,95],[467,103],
  [478,114],[487,126],[495,142],[501,160],[510,200],[517,237],[521,272],
  [523,303],[521,340],[517,378],[509,419],[500,455],[493,468],[483,480],
  [472,489],[458,496],[439,502],[416,508],[390,514],[365,520],[340,525],
  [323,528],[300,530],[277,528],[260,525],[235,520],[210,514],[184,508],
  [161,502],[142,496],[128,489],[117,480],[107,468],[100,455],[91,419],
  [83,378],[79,340],[77,303],[79,272],[83,237],[90,200],[99,160],[105,142],
  [113,126],[122,114],[133,103],[147,95],[162,90],[186,84],[210,80],[235,76],[260,73],
];

const PLANT_NUCLEOLUS = [[250, 150], [275, 149], [294, 162], [298, 187], [289, 203], [265, 214], [244, 206], [240, 189]] as const;
const ANIMAL_NUCLEOLUS = [[279, 308], [303, 302], [322, 315], [332, 341], [322, 362], [301, 371], [278, 361], [263, 345], [268, 323]] as const;

export const CELL_SECTIONS: Readonly<Partial<Record<string, CellSection>>> = {
  'plant-cell': {
    elevation: 0,
    surfaceSplit: -0.026,
    structures: [
      {
        id: 'cell-wall',
        observation: '沿细胞膜外侧看黄绿色的厚边。深色接缝两侧分别是主细胞和相邻细胞的细胞壁，选中时会一起亮起。',
        backOutline: OUTER_BOUNDS,
        regions: [{ anchor: [300, 61, 0.086], outline: OUTER_BOUNDS, cutout: PLANT_MEMBRANE }],
      },
      {
        id: 'cell-membrane',
        observation: '细胞壁内侧紧贴细胞质的一圈浅色细线。模型用加宽的窄带示意它的位置，转到背面时会被细胞壁挡住。',
        regions: [{ anchor: [300, 67, 0.079], outline: PLANT_MEMBRANE, cutout: PLANT_INTERIOR }],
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
    surfaceSplit: 0.01,
    structures: [
      {
        id: 'cell-membrane',
        observation: '沿剖面边缘看浅蓝紫色的薄边，转到侧面和背面可以看到连续的膜表面，紫色突起示意膜蛋白。',
        backOutline: OUTER_BOUNDS,
        regions: [{
          anchor: [305, 43, 0.135],
          outline: OUTER_BOUNDS,
          cutout: [[300,54],[343,55],[385,62],[410,69],[431,79],[452,91],[478,112],
            [499,135],[514,161],[529,200],[537,230],[547,251],[551,280],[554,310],
            [548,320],[549,330],[553,343],[550,370],[539,400],[526,435],[522,450],
            [506,460],[499,470],[485,490],[476,500],[455,520],[430,537],[415,551],
            [400,561],[387,559],[380,566],[366,569],[350,574],[335,580],[310,583],
            [280,582],[260,578],[230,568],[205,558],[183,550],[165,536],[145,516],
            [125,505],[115,499],[100,480],[83,450],[67,420],[55,380],[51,354],
            [52,310],[55,300],[48,270],[51,247],[62,215],[78,180],[96,151],
            [119,120],[142,98],[171,79],[195,69],[233,62],[266,57]],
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

// R 通道存剖面，G 通道存背面。点选和着色读取同一张表，保证窄带边缘一致。
const labelMaps = new WeakMap<CellSection, Uint8Array>();

export function getSectionLabels(section: CellSection) {
  const cached = labelMaps.get(section);
  if (cached) return cached;

  const labels = new Uint8Array(size * size * 2);
  // 按像素中心扫描，轮廓和内孔的交点按奇偶配对。先定义的结构优先。
  function paint(label: number, channel: 0 | 1, contours: readonly (readonly SectionPoint[])[]) {
    const crossings: number[] = [];
    for (let row = 0; row < size; row++) {
      const y = start + row + 0.5;
      crossings.length = 0;
      for (const contour of contours) {
        let [x0, y0] = contour[contour.length - 1];
        for (const [x1, y1] of contour) {
          if ((y0 > y) !== (y1 > y)) {
            crossings.push(x0 + (y - y0) * (x1 - x0) / (y1 - y0));
          }
          x0 = x1;
          y0 = y1;
        }
      }
      crossings.sort((a, b) => a - b);
      for (let i = 0; i < crossings.length; i += 2) {
        const left = Math.max(0, Math.ceil(crossings[i] - start - 0.5));
        const right = Math.min(size, Math.ceil(crossings[i + 1] - start - 0.5));
        for (let col = left; col < right; col++) {
          labels[(row * size + col) * 2 + channel] = label;
        }
      }
    }
  }

  for (let i = section.structures.length - 1; i >= 0; i--) {
    const { regions, backOutline } = section.structures[i];
    for (const { outline, cutout } of regions) {
      paint(i + 1, 0, cutout ? [outline, cutout] : [outline]);
    }
    if (backOutline) paint(i + 1, 1, [backOutline]);
  }
  labelMaps.set(section, labels);
  return labels;
}

export function findStructureAt(section: CellSection, point: { x: number; y: number; z: number }) {
  const sin = Math.sin(section.elevation);
  const cos = Math.cos(section.elevation);
  const depth = point.x * cos + point.y * sin;
  const { center, pixelsPerUnit } = SECTION_MAP;
  const col = Math.floor(center - point.z * pixelsPerUnit - start);
  const row = Math.floor(center - (point.y * cos - point.x * sin) * pixelsPerUnit - start);
  if (col < 0 || col >= size || row < 0 || row >= size) return;
  const channel = depth < section.surfaceSplit ? 1 : 0;
  const label = getSectionLabels(section)[(row * size + col) * 2 + channel];
  return section.structures[label - 1]?.id;
}

export function getStructureView(section: CellSection, id: StructureId) {
  const structure = section.structures.find((item) => item.id === id);
  if (!structure) return;
  const { regions } = structure;
  if (id === 'cell-wall' || id === 'cell-membrane') {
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
