# shiyaoyiya.github.io

个人安卓应用小站：首页 + 两个应用详情页（FitNote、一帧）。纯手写静态站点，零构建、零第三方依赖，直接由 GitHub Pages 从 `main` 分支根目录发布。

- 线上地址：<https://shiyaoyiya.github.io>
- FitNote 详情页：<https://shiyaoyiya.github.io/fitnote/>
- 一帧详情页：<https://shiyaoyiya.github.io/yizhen/>

## 目录

```
index.html              首页（双应用切换舞台：顶栏分段切换，整页换肤）
fitnote/index.html      FitNote 详情页（浅色液态玻璃）
yizhen/index.html       一帧详情页（深色放映间 + 琥珀黄）
404.html                404 页
favicon.svg             站点图标
assets/css/site.css     全站共用样式（含首页双主题）
assets/css/fitnote.css  FitNote 页专属样式
assets/css/yizhen.css   一帧页专属样式
assets/js/site.js       首页双主题切换、图标飞入、滚动入场（全站唯一的 JS，约 7 KB）
assets/img/shots/       实拍截图 WebP（900×2000）
assets/img/og-*.png     分享卡片（1200×630）
assets/img/icon-*.png   两个应用的图标
```

首页把两款应用放进同一个「舞台」：顶栏分段切换器（或页面底部「我还做了这个」卡片）点击后，按点击位置做圆形扩散换肤（`clip-path`，650 ms），顶栏图标飞向 Hero，内容重新错峰入场；地址栏同步 `#fitnote` / `#yizhen`，带 hash 打开直接落到对应主题。两套主题各有一份静态 DOM（`.only-fit` / `.only-yz` 按 `data-app` 显隐），不是模拟 App 界面，所有界面图仍是实拍截图；`/fitnote/`、`/yizhen/` 两个详情页结构与原来一致。

两个详情页的版式一样：Hero →「上手流程」步骤带（真实截图 + 短句，纯静态）→ 功能亮点 → 数据/隐私说明 → 截图画廊 → 规格与技术 → 更新日志 → 底部 CTA。站上没有任何模拟 App 界面的控件，展示出来的都是实拍截图。

## APK 下载走国内服务器

站内所有「下载 APK」主按钮指向自家云服务器的镜像，GitHub Releases 作为备用线路保留在详情页（Hero 的「GitHub 备用下载」和底部 CTA 的「改用 GitHub 下载」）。

| 应用 | 站内下载（主） | 备用（GitHub Release） |
| --- | --- | --- |
| FitNote | `http://47.106.64.79:5303/apk/fitnote-v1.0.0.apk` | `https://github.com/shiyaoyiya/FitNote-Android/releases/download/v1.0.0/FitNote-v1.0.0.apk` |
| 一帧 | `http://47.106.64.79:5303/apk/yizhen-v1.1.0.apk` | `https://github.com/shiyaoyiya/Yizhen/releases/download/v1.1.0/yizhen-v1.1.0.apk` |

服务器侧（47.106.64.79）：

- 文件放在 `/opt/shiyaoyiya/apk/`（权限 644），与两个文件同名；`sha256sum` 必须和 GitHub Release 资产的 digest 一致。
- nginx 在 `/etc/nginx/sites-enabled/fitnote` 的 5303 站点里加了 `location /apk/ { alias /opt/shiyaoyiya/apk/; ... }`，返回 `application/vnd.android.package-archive`，`Cache-Control: public, max-age=86400`。改完配置记得 `nginx -t && nginx -s reload`；备份文件不要留在 `sites-enabled/` 里（会被当成站点加载）。
- 不要动 `/opt/fitnote/update/` 和 `update.json`——那是 FitNote App 内检查更新用的目录（`/fitnote/` 路径）。
- 服务器出口带宽约 5 Mbps（实测 ~0.7 MB/s，8 MB 的包约 12 秒）；GitHub 在部分地区会慢或断流，所以两条线路都保留。

## 发新版时改哪里

站内所有版本号、大小、下载链接目前都是**手写**的，发新版时全局搜索旧版本号逐处替换：

1. **下载链接**——
   - 把新 APK 先发到 GitHub Release，再把同一个文件传到服务器 `/opt/shiyaoyiya/apk/<应用>-v<版本>.apk` 并核对 sha256
   - 主按钮换成新的服务器地址：首页 Hero、详情页顶栏「下载 APK」、Hero 主按钮、底部 CTA 主按钮
   - 备用线路换成新的 GitHub 资产地址：首页 Hero「GitHub 备用下载」、详情页 Hero 的「GitHub 备用下载」、底部 CTA 的「改用 GitHub 下载」
   - 底部 CTA 下方 `.fine` 里写的文件名（`FitNote-vX.Y.Z.apk` / `yizhen-vX.Y.Z.apk`）同步改
2. **版本 / 大小 / 系统要求**——
   - 各页 Hero 的 `chips`、下载按钮里的 `.btn-meta`、规格卡片里的「版本 / 发布日期 / 安装包」、页脚版本行
   - 首页 Hero 的 `.btn-meta`、`.chip`（两套主题各一份，`.only-fit` / `.only-yz` 里都要改）
3. **更新日志**——在各页「更新日志」区块加一条新版本（新的 `<span class="ver">vX.Y.Z</span>`），把旧版本保留在下面也可以。
4. **分享卡片**——如果新版本界面变化明显，重跑截图和 OG 图后替换 `assets/img/og-*.png`。

> 发布脚本更新完 APK 后，记得顺手改站点这 4 处，重新 `git commit && git push` 即可，Pages 会自动重新发布（约 1 分钟）。

## 重拍截图（脚本化流程备忘）

1. 启动 1080×2400、420dpi 的模拟器（如 `Medium_Phone`），安装要截的正式版 APK。
2. FitNote：用「备份」页的本地目录备份导入一份演示数据（4 周训练记录 + 3 套模板 + 体重曲线）。备份文件在本机其他位置，仓库里不放私人数据。
3. 一帧：把 `D:\一帧\samples` 里的测试片推到模拟器 `/sdcard/Movies/YizhenDemo/`，用「从文件选择」精确指定片源（相册网格里部分缩略图会对应不准）。
4. `adb exec-out screencap -p > xxx.png` 截图；注意模拟器的 x86 软件解码器播不了 8K HEVC / HDR10（预览会全黑），这两类不要放到站上。
5. 用 Python + Pillow 把 PNG 转 WebP：宽 900、质量 82，存到 `assets/img/shots/`。文件名沿用现有的 `fitnote-1..6.webp`、`yizhen-1..6.webp`，替换后「上手流程」步骤带、功能亮点和截图画廊会一起更新。
6. `fitnote-7.webp` 是统计页「部位概览」人体热力图的截图，取自 v1.1 开发版（v1.0.0 正式版还没有这个界面），站上已标注「v1.1 开发版」。等 v1.1 正式发布、正式版装上也有这张图后，把标注去掉，并把「上手流程」步骤 04 和截图画廊里的统计图换成它即可。

## 性能预算（验收线）

- 零外部依赖：无 CDN、无外链字体、无统计脚本
- 首屏（不含截图）< 150 KB；整页含图 < 2.5 MB
- JS 只有 `assets/js/site.js` 一个文件（约 7 KB）；动效只动 `transform / opacity / clip-path`（圆形扩散换肤只在点击切换那一刻跑一次 650 ms）
- 遵守 `prefers-reduced-motion`
- 性能红线（电脑端卡顿的教训，别再引回来）：**不用 `backdrop-filter`、不给大块元素加 `filter: blur()`、不做跟随指针的 blur 光晕 rAF、不注册跨文档 View Transitions**。玻璃感用半透明渐变 + 高光描边 + 阴影表现；柔光只用 `radial-gradient` 画，不用 blur 滤镜；跨页直接原生跳转
- 首页整页底色直接挂在 `body.home-stage[data-app]` 的 `background-color` 上，固定层（`stage-bg` / `stage-decor`）只负责渐变与装饰；即使固定层不绘制（整页截图、打印），正文依然可读

## 本地预览

```powershell
cd D:\shiyaoyiya.github.io
python -m http.server 8765
# 打开 http://localhost:8765/
```

页面里的资源都用根路径（`/assets/...`），请从站点根目录起服务，不要直接双击 `index.html`。