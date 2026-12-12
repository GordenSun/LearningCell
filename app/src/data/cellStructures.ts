interface StructureDetails {
  name: string;
  english: string;
  summary: string;
  anatomy: string;
  function: string;
}

export const CELL_STRUCTURES = {
  'cell-wall': {
    name: '细胞壁',
    english: 'Cell wall',
    summary: '支撑和保护细胞，帮助维持形状。',
    anatomy: '位于细胞膜外侧。植物的初生细胞壁以纤维素微纤丝为骨架，微纤丝嵌在含果胶和半纤维素的基质中。',
    function: '支撑并保护细胞。细胞吸水时，细胞壁抵抗内部膨压，使细胞保持形状。幼嫩细胞的初生细胞壁也能随细胞生长而伸展。',
  },
  'cell-membrane': {
    name: '细胞膜',
    english: 'Plasma membrane',
    summary: '选择性地控制物质进出细胞。',
    anatomy: '包围细胞的薄层，由磷脂双分子层和嵌入其中的蛋白质组成。膜上的蛋白质可充当通道、载体或受体。',
    function: '选择性地控制物质进出。水和离子可经特定通道移动，部分物质则需载体或消耗能量的泵跨膜。膜上的受体还能接收细胞外信号。',
  },
  chloroplast: {
    name: '叶绿体',
    english: 'Chloroplast',
    summary: '利用光能合成糖，并释放氧气。',
    anatomy: '常见于叶片等绿色组织，外面有两层膜。内部的类囊体可叠成基粒，叶绿素等光合色素位于类囊体膜上。',
    function: '在类囊体膜上捕获光能，生成 ATP 和 NADPH，同时释放氧气。叶绿体基质中的反应利用这些产物固定二氧化碳，为合成糖提供原料。',
  },
  vacuole: {
    name: '中央液泡',
    english: 'Central vacuole',
    summary: '储存水和溶质，帮助细胞保持膨压。',
    anatomy: '许多成熟植物细胞中有一个占据细胞大部分空间的中央液泡。液泡膜包围着含水、离子及其他溶质的细胞液。',
    function: '储存水、离子、色素和部分代谢产物，并参与分解与回收。液泡吸水使细胞产生膨压，有助于叶片和嫩茎保持挺立。',
  },
  nucleus: {
    name: '细胞核',
    english: 'Nucleus',
    summary: '储存细胞中大部分的遗传信息。',
    anatomy: '由双层核膜包围。核孔贯穿核膜，调节 RNA 和蛋白质在细胞核与细胞质之间的运输。核内包含染色质和核仁。',
    function: '储存细胞的大部分 DNA，进行 DNA 复制和基因转录。转录产生的 RNA 经核孔离开细胞核后，可参与蛋白质合成。',
  },
  nucleolus: {
    name: '核仁',
    english: 'Nucleolus',
    summary: '合成和加工大部分核糖体 RNA，组装核糖体亚基。',
    anatomy: '细胞核内较致密的区域，由 RNA、蛋白质及相关染色质组成，外面没有独立的膜。',
    function: '合成和加工大部分核糖体 RNA（rRNA），并将它们与核糖体蛋白组装成核糖体亚基。亚基进入细胞质后参与蛋白质合成。',
  },
  mitochondrion: {
    name: '线粒体',
    english: 'Mitochondrion',
    summary: '通过有氧呼吸产生 ATP，为细胞供能。',
    anatomy: '由外膜和内膜包围，内膜向内折叠形成嵴。折叠使内膜具有更大的表面积，内膜围起来的空间称为线粒体基质。',
    function: '参与有氧细胞呼吸。内膜上的电子传递链建立质子梯度，ATP 合酶利用该梯度产生 ATP，供细胞活动使用。植物细胞也进行细胞呼吸。',
  },
  'endoplasmic-reticulum': {
    name: '内质网',
    english: 'Endoplasmic reticulum',
    summary: '参与蛋白质的合成与折叠，也合成脂质。',
    anatomy: '由相互连通的膜囊和膜管组成，与核膜外层相连。粗面内质网上附着核糖体，光面内质网上缺少这类附着的核糖体。',
    function: '粗面内质网参与合成和折叠分泌蛋白与膜蛋白，再由囊泡将它们运往高尔基体。光面内质网参与脂质合成，部分细胞也用它储存钙离子。',
  },
  golgi: {
    name: '高尔基体',
    english: 'Golgi apparatus',
    summary: '加工、分拣和包装蛋白质与脂质。',
    anatomy: '由多层扁平膜囊堆叠而成，周围常有运输囊泡。朝向内质网的一侧接收物质，另一侧将经过处理的物质送出。',
    function: '修饰、分拣和包装来自内质网的蛋白质和脂质，再把它们送往细胞膜、其他细胞区室或细胞外。植物的高尔基体还参与合成部分细胞壁多糖。',
  },
  lysosome: {
    name: '溶酶体',
    english: 'Lysosome',
    summary: '分解细胞摄入的物质和受损的细胞组分。',
    anatomy: '由单层膜包围，内部呈酸性，含多种能分解蛋白质、脂质和核酸等物质的水解酶。',
    function: '消化细胞摄入的物质，并分解老化或受损的细胞组分。分解产生的小分子可以回到细胞质，供细胞再利用。',
  },
  centrosome: {
    name: '中心体',
    english: 'Centrosome',
    summary: '组织微管，在细胞分裂时协助形成纺锤体。',
    anatomy: '在许多动物细胞中位于细胞核附近。典型中心体包含一对近乎垂直排列的中心粒及周围的蛋白质基质。',
    function: '组织细胞质中的微管，影响细胞内部的运输和布局。细胞分裂时，复制后的两个中心体有助于建立双极纺锤体，使染色体分到两个子细胞。',
  },
} satisfies Record<string, StructureDetails>;

export type StructureId = keyof typeof CELL_STRUCTURES;
