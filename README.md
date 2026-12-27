# 图样 Studio 3

**给深度学习结构图逐层选样式的浏览器工作台。** 在一张图里分别调整分组、算子、特征张量和连线，再把同一套外观用到下一张图。

**[打开在线工作台](https://lym250772-hue.github.io/tuyang-studio/)** · [在线使用指南](https://lym250772-hue.github.io/tuyang-studio/使用指南.html) · [下载离线版 ZIP](https://github.com/lym250772-hue/tuyang-studio/archive/refs/heads/main.zip)

在线版无需登录。网页在浏览器内处理图片和工程，在线版与本机离线版的暂存相互独立。切换前先点 **保存工程**，再到另一端点 **导入**。

[图文使用指南](docs/使用指南.md) · [快速使用](快速使用.md) · [模型清单示例](示例/model_graph.json) · [配套 Skill](skills/module-style-bridge/SKILL.md)

![工作台预览，左侧为图层，右侧为选中模块的样式选项](工作台预览.png)

## 第一次使用

1. 点击上方 **打开在线工作台**。要离线使用，可以下载 ZIP，解压后双击根目录的 `index.html`，无需安装 Python。双击 [使用指南.html](使用指南.html) 可以查看带目录、图片放大和提示词复制功能的离线教程。
2. 在默认的 SC-Gate 样图中，点第一行的 **1×1** 卷积。确认右侧选中 **仅此处**。
3. 下方选择 **外形 → 立体块**，把右侧实体色改为 `#F8D9B8`。只有第一行改变。按 **Shift** 可多选同种图层。
4. 点 **我的样式 → 收藏当前样式**，换到另一个模型后点 **应用**。用 **保存工程** 留下可恢复的版本。

![三条支路中仅第一行的 1×1 卷积改为浅杏立体样式](docs/images/after.png)

## 准备交付什么

| 目标 | 工作台入口 | 文件 |
|---|---|---|
| 接着编辑同一张图 | 保存工程 | `studio_project.json`，可含图片 |
| 在多篇文章或多个模型间共用风格 | 导出 → 通用样式 | `style_spec.json`，含角色默认值与收藏 |
| 让绘图模型保留本图每个节点的个性设置 | 提示词 → 这张图 → 下载配套 JSON | `diagram_spec.json`，搭配原结构清单 |
| 用于论文排版 | 导出 → 可编辑 SVG | `diagram.svg`，保留可编辑文字 |
| 发给合作者快速看图 | 导出 → 预览 PNG | `preview_2400.png`，宽 2400 像素 |

## 自己的模型

点 **接入自己的模型**，复制结构要求，让熟悉模型代码的绘图工具或大模型返回 `model_graph.json`。鼠标点 **导入** 选择文件即可。工作台不会运行神经网络。坐标齐全时按图预览，缺少坐标时按分组展示样式清单和连线列表。

工作台包含 4 张结构样图和 1 张组件样张，提供 48 套配色、18 种节点外形、6 种分组轮廓、12 种材质、12 种底纹和 22 套推荐组合。图例中的网格、颜色与矩阵只用于示意。

**分享前检查素材。** 工程、SVG、PNG 可能携带真实图片。通用样式不含图片，单图配置保留素材名称。浏览器自动暂存仅用于本机恢复。

## 开发与验证

前端源文件在 [src](src)。构建脚本仅使用 Python 标准库，同时生成网页与 Skill 的离线副本。以下命令在仓库根目录运行。已在 Windows、Python 3.11 和 Edge 下验证。

```powershell
python build.py
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python tests/test_studio.py
python docs/capture.py
python docs/build_guide.py
```

已安装可供 Playwright 启动的 Edge 时可以跳过 Chromium 下载。测试输出写入 `tests/artifacts/`，不纳入版本管理。浏览器回归测试覆盖局部修改、撤销、样式复用、工程回读、SVG/PNG 下载、素材隔离以及 2592 种节点组合的 SVG 解析。解析通过只说明格式有效，论文定稿仍需人工核对实际布局。

配套渲染器可直接使用一份带坐标的清单和通用样式。

```powershell
python skills/module-style-bridge/scripts/render.py --graph 示例/model_graph.json --style 示例/通用收藏样式.json --out out
```

如需安装配套 Skill，把 [module-style-bridge](skills/module-style-bridge) 文件夹整体复制到目标项目的 `.agents/skills/` 下。
