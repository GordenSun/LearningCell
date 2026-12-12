# 细胞结构工坊 · Cell Architecture Studio

一个面向中文课堂的交互式 3D 生物教学网页，支持对五个真实尺寸的细胞 / 分子模型进行旋转、缩放与观察。

> 🌱 _在显微镜下探索生命之美_

## 模型清单

| 概念 | 模型文件 | 简介 |
| --- | --- | --- |
| 植物细胞 | `app/public/models/plant-cell.glb` | 含细胞壁、叶绿体、大液泡等结构 |
| 动物细胞 | `app/public/models/animal-cell.glb` | 含细胞膜、内质网、高尔基体等 |
| 白细胞 | `app/public/models/white-blood-cell.glb` | 免疫系统的卫士 |
| 神经元 | `app/public/models/neuron.glb` | 树突、轴突与突触结构 |
| DNA 双螺旋 | `app/public/models/dna.glb` | 双螺旋骨架与碱基对 |

默认显示 `app/public/models/preview/` 中的轻量 3D 模型，单个约 1.7–2.1 MB。工具栏的「高清模型」按需下载上述原始文件，约 6–11 MB。

## 探索细胞结构

打开植物细胞或动物细胞，直接点按剖面上的结构即可高亮，点按空白处可取消选择。也可以从讲解栏的「探索细胞结构」列表选择，让镜头转到对应的观察位置。讲解栏会显示中英文名称、构造与位置、主要功能，以及在模型中的辨认方法。点按「复位视角」可回到整个细胞的剖面。

- 鼠标在结构上短暂停留即可预览中英文名称和功能简介，不改变当前选择或探索进度。移动鼠标或按 Esc 可关闭预览。自动旋转和「找一找」练习期间暂停预览。
- 选中结构后，默认「暗化其他」，保留选中结构原有的颜色和纹理。可在讲解栏切换到「提亮选中」，提亮所选结构并适度压暗周围。切换模型和画质时保留本次选择的高亮方式。
- 使用讲解中的左右箭头逐个浏览。焦点在结构按钮上时也可以用键盘左右键切换。点按结构名称旁的 × 或按 Esc 返回全貌。
- 植物细胞有 9 种可探索结构，动物细胞有 8 种。勾选标记表示本次已查看，切换模型时保留，刷新页面后重置。
- 翻到背面也能点选植物主细胞的外露细胞壁和动物细胞膜。植物模型用细胞壁内侧的浅色窄带示意细胞膜，没有独立的膜网格。点选主细胞或相邻细胞的细胞壁，两者会一起高亮。
- 点「找一找」进入剖面辨认练习。每题可以查看位置提示，也可以直接查看答案。每个靠自己点出的结构记 1 分，直接查看答案不计分。按 Esc 或点「退出练习」返回自由探索。

结构讲解参考 [OpenStax 真核细胞](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells)和 [OpenStax 内膜系统](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins)。

## 技术栈

- ⚡️ **Vite + React 19 + TypeScript** — 现代化前端工程
- 🎨 **three.js / @react-three/fiber / @react-three/drei** — WebGL 3D 渲染
- 🗜 **DRACOLoader（自带本地 wasm 解码器）** — 离线可用，无需访问 gstatic
- 🎯 **自定义流式加载器** — 用 `fetch + ReadableStream` 真实统计下载进度

## 本地开发

```bash
cd app
npm install
npm run dev
```

构建：

```bash
cd app
npm run build
npm run preview   # 本地预览构建产物
```

## 部署到 GitHub Pages

仓库内已经提供 `.github/workflows/deploy.yml`，把仓库推到 GitHub 后：

1. 进入 **Settings → Pages**
2. **Source** 选择 **GitHub Actions**
3. 推送到 `main` 分支即可自动构建并发布

工作流默认按 `/<仓库名>/` 作为站点根（兼容 `https://<user>.github.io/<repo>/`）。如果你要部署到根域名（自定义域名或用户主页 `user.github.io`），把 workflow 里的 `VITE_BASE` 改成 `"/"` 即可。

## 加载策略

- **优先加载**：进入页面后先下载植物细胞的轻量模型（约 1.7 MB），下载过程显示真实进度。
- **后台静默**：首个模型解析完成后，其它轻量模型才会依次低优先级下载。
- **原始细节**：选择「高清模型」后才下载该模型的原始版本，期间可继续查看轻量模型。
- **超时重试**：连续 45 秒未收到模型数据时，页面会停止等待并提供重新下载按钮。
- **缓存命中**：浏览器对 `.glb` 启用 `force-cache`，再次访问几乎无需等待。
- **手动切换**：选择尚未加载的模型会立即请求该模型。已在下载的模型会继续下载，舞台显示它的进度。

### 通过对象存储或 CDN 提供模型

将 `app/public/models/` 上传为对象存储中的 `models/` 目录，保留 `models/preview/`。构建时设置资源前缀，例如 `VITE_MODEL_BASE_URL=https://assets.example.com/cells/v1 npm run build`。模型请求会优先访问该前缀，失败时从站点自身读取。Draco 解码器随页面部署。

跨域资源需允许网页来源发起 `GET`。使用 CDN 时，在 CDN 上配置 CORS 或让其传递源站的 CORS 响应头。模型更新时可使用新版本前缀刷新缓存。参见 [阿里云 OSS 与 CDN 配置](https://www.alibabacloud.com/help/en/oss/user-guide/cdn-acceleration)。

## 目录结构

```
.
├── .github/workflows/deploy.yml   # GitHub Pages 自动部署
├── README.md
├── app/                           # Vite 前端工程
│   ├── public/
│   │   ├── draco/                 # 自带的 Draco 解码器
│   │   ├── images/                # 细胞缩略图（已压缩）
│   │   └── models/                # 5 个 .glb 模型
│   ├── src/
│   │   ├── components/            # UI 组件（侧栏、3D 查看器、信息面板等）
│   │   ├── data/models.ts         # 5 个生物概念的数据
│   │   ├── hooks/useModel.ts      # 加载状态订阅 hook
│   │   ├── lib/modelLoader.ts     # 流式下载 + Draco 解析 + 缓存
│   │   ├── App.tsx
│   │   └── ...
│   └── package.json
└── （根目录其它是源文件备份，例如未压缩的 PNG 与 .draco.glb 原始资源）
```

## 许可与说明

本仓库的模型与图片源文件来自仓库作者本人提供的教学素材，仅用于课堂教学与科普展示。

Made with 🌱 for biology classrooms.
