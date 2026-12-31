# CAT4 分类题库（按文件夹浏览）

纯静态网站，无需构建、无需后端，可直接双击 `index.html` 离线使用，或部署到 GitHub Pages。

## 内容概览

- **首页按原始文件夹分类**：年级 G1 → G9 → 级别/册别（A-B / C-D / E-F / G × Basic / Premium）→ 套题类别 → 具体试题，共 309 份试题文件
- **题目库**：2,922 道题、127 套唯一详解，含原题图、官方答案、逐题中文详解、教学提示、官方英文解析原文；878 道言语题配题干中文翻译与 A–E 五选项中英对照
- **词汇表**：2,327 个词条，按 21 个语义主题 × 四阶难度整理
- **逐份解析 Word**：307 份，镜像原目录结构，每份试题页可直接打开对应文档
- **讲义**：四阶完整版备课讲义（HTML / DOCX）、词汇对照表与备课规划

## 目录结构

```
.
├── index.html          # 入口，hash 路由（file:// 直接打开可用）
├── .nojekyll           # 让 GitHub Pages 原样发布中文目录与下划线文件
├── 404.html            # 未找到页面时返回首页
├── assets/             # 样式与前端脚本
├── data/               # 目录、题目、词汇数据（JS 全局变量，避免 fetch/CORS）
├── images/             # 2,922 张原题图
├── 讲义/                # 四阶完整版讲义与词汇表
└── 逐份解析/            # 307 份按原文件夹镜像的逐卷解析 Word
```

## 部署到 GitHub Pages

1. 在 GitHub 新建一个公开仓库（例如 `cat4-bank`），不要勾选初始化 README / .gitignore / License。
2. 在本目录执行（把地址换成你的仓库）：

```bash
./deploy.sh https://github.com/<你的用户名>/<仓库名>.git
```

或手动执行：

```bash
git init
git add .
git commit -m "CAT4 分类题库"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

3. 打开仓库 **Settings → Pages → Build and deployment**，Source 选 **Deploy from a branch**，Branch 选 **main / (root)**，保存。
4. 等待 1–3 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

> 首次推送约 473 MB（单文件最大约 33 MB，低于 GitHub Pages 单文件 100 MB 与仓库 1 GB 建议上限），视网络情况可能需要几分钟。

## 轻量版（可选）

如果只想快速上传核心题库，可删除 `讲义/`（204 MB）与 `逐份解析/`（174 MB），保留约 **94 MB** 的核心站点；此时首页「解析 Word」按钮与「讲义索引」中的下载链接会失效，但站内逐题详解、答案速查、词汇表全部正常。
