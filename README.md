# 幻兽纪元官网

《幻兽纪元》专属静态官网，参考 `https://huang-0614.github.io/CUBE/` 的深色渐变、星空光晕、发光卡片、加载动画、三步下载区和 FAQ 风格重做。

## 部署（GitHub Pages）

1. 在 GitHub 新建一个空仓库（建议名 `HSJY`，Public）。
2. 把本目录**全部**文件上传到仓库根目录（`index.html`、`README.md`、`site.txt`、`.nojekyll`、`css/`、`js/`、`assets/`）。`.nojekyll` 是空文件，GitHub 网页上传时要选「Create a new file」再命名为 `.nojekyll`，或用 Git 客户端提交。
3. 仓库 **Settings → Pages → Build and deployment → Source** 选 `Deploy from a branch`，分支 `main`、目录 `/(root)`，保存。
4. 约 1 分钟后访问 `https://huang-0614.github.io/HSJY/`。

改完 `site.txt` 只要提交（commit + push）到 `main`，Pages 会在一两分钟内重新部署并生效。

## 本地预览

直接双击 `index.html` 即可浏览；也可以在本目录执行：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000/`。本地预览建议用本地服务器而不是双击打开：`site.txt` 通过 `fetch` 读取，`file://` 协议下浏览器会拦截，此时页面会回退到内置默认内容（游戏图标等资源仍正常）。

## 文件结构

- `index.html`：页面结构与内容
- `css/style.css`：深色渐变主题、光晕、卡片、响应式布局与动效
- `js/main.js`：加载动画、进度条、星空、鼠标光晕、滚动显现、FAQ、卡片倾斜、图鉴交互、任务路线、复制链接、回到顶部
- `js/pet-data.js`：从游戏源码 `PetDatabase` 提取的 166 只幻兽属性数据
- `assets/icon.png`：游戏图标，已用于加载页、favicon、导航游戏图标和作者区游戏图标角标
- `assets/chaoshen-trademark.jpg`：实力之超神商标，参照 MagicCube Train 官网用于导航 Logo 和“关于创作者”主头像

## 页面内容

- 幻兽图鉴：支持按名字或特性搜索、按属性筛选、按种族值/速度/HP 排序，点击卡片查看完整面板。
- 冒险路线：按游戏内任务日志顺序展示 22 段主线，包含真实地点、目标、解锁等级与奖励。
- 全部宠物数据直接提取自 `D:\小熊猫C++\代码\C++小游戏\幻兽纪元 v1.0.4.cpp` 的 `PetDatabase`，不是演示数据。
- 导航栏新增醒目的「完整源码 ¥7.8」入口，点击直达源码介绍区。
- 友情链接：极速网盘霓猫云、魔方训练程序、文件夹压缩加密。
- 实力之超神商标：按 MagicCube Train 官网方式放入顶部导航与作者卡片，作者区同时保留游戏图标角标。

## 下载入口

下载按钮指向官方分享页：`https://vitalitycat.com/s/smxkiysflf76727u2oazaxe`。该地址已收进 `site.txt` 的 `下载链接=`，改这一处即可同时更新下载按钮和复制链接。

## 实时内容文本（`site.txt`）

网页的可编辑内容集中在根目录的 `site.txt`，这是**唯一需要手动维护的文件**：版本号、更新内容、公告、下载链接、全部文案都在里面。

- 读取链路（`js/main.js` 顶部 `LIVE_LOCAL_TEXT` / `LIVE_SHARE_APIS`）：先读同目录 `site.txt`（GitHub Pages 上就是仓库里的这份，改完提交即生效）；读不到时再试霓猫云分享接口；都失败则保留页面内置默认内容。
- 每次打开都带 `_t=时间戳` 与 `cache: 'no-store'`，确保每次打开都拿到最新文本。
- 文本格式两种都支持：
  - `键=值` 格式（推荐，见下表），可控制整页文案；
  - 纯文本更新说明：第一行若是「v1.0.5 更新内容：」这类标题会自动识别为更新标题与版本，其余每行作为一条更新内容。
- 键=值 格式说明：每行 `键=值`，`#` 开头为注释，`[段落名]` 切换段落，同名键多行即列表，列表字段用 `|` 分隔，反引号 `文字` 渲染为代码样式。
- 全局键：`页面标题`、`页面描述`、`版本`、`公告`（可留空）、`更新标题`、`更新内容`（可重复多行）、`下载链接`。
- 分段 `[hero]` `[stats]` `[features]` `[dex]` `[gameplay]` `[journey]` `[toolbox]` `[changelog]` `[download]` `[about]` `[faq]` `[source]` `[friends]`，覆盖首屏文案、数据卡、特色卡片、图鉴区、玩法模式、冒险路线标题、工具箱与自动更新说明、更新日志区、下载区、创作者资料、FAQ、源码价格/条目/流程、友情链接。
- 占位符：`{版本}`、`{幻兽数量}`（自动取 `js/pet-data.js` 的条目数）、`{主线数量}`（自动取 `MISSIONS` 数量）。
- 未放进文本的结构化数据：幻兽图鉴的 166 只数据在 `js/pet-data.js`，22 段主线任务与章节在 `js/main.js` 的 `MISSIONS` / `CHAPTERS`；导航链接、按钮微文案等固定文字仍在 `index.html`。
- 霓猫云分享（可选备用源）：把 `更新.txt` 上传到霓猫云分享，把 token 填进 `js/main.js` 的 `LIVE_SHARE_TOKEN`，并把分享地址加进 `LIVE_SHARE_APIS`。分享里的文件 id 会自动识别，换文件名或重新上传都不用改代码；读取走文本接口 `/item/<id>/text`（只读，不产生下载次数）。
  - 跨域说明：官网部署在 GitHub Pages（`huang-0614.github.io`）与云盘不同域，需要云盘后端 `/api/public` 返回 `Access-Control-Allow-Origin`（本地源码 `C:\Users\HUAWEI\OneDrive\Desktop\clouddrive\src\share.js` 已加 CORS 中间件，部署后生效）。
- 修改内容后：改 `site.txt` → 提交到 GitHub `main`；同时同步一份到 `G:\幻兽纪元\网站\site.txt`（U 盘副本）保持一致。

本站无外部依赖，不需要构建步骤。
