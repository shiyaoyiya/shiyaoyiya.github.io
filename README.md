# shiyaoyiya.github.io

个人安卓应用小站：首页 + 两个应用详情页（FitNote、一帧）。纯手写静态站点，零构建、零第三方依赖，直接由 GitHub Pages 从 `main` 分支根目录发布。

- 线上地址：<https://shiyaoyiya.github.io>
- FitNote 详情页：<https://shiyaoyiya.github.io/fitnote/>
- 一帧详情页：<https://shiyaoyiya.github.io/yizhen/>

## 目录

```
index.html              首页（暗色展柜 + 两张应用卡）
fitnote/index.html      FitNote 详情页（浅色液态玻璃）
yizhen/index.html       一帧详情页（深色放映间 + 琥珀黄）
404.html                404 页
favicon.svg             站点图标
assets/css/site.css     全站共用样式（含首页）
assets/css/fitnote.css  FitNote 页专属样式
assets/css/yizhen.css   一帧页专属样式
assets/js/site.js       顶栏滚动态、滚动入场、首页光晕
assets/js/fitnote-demo.js  液态玻璃底栏弹簧指示器演示
assets/js/yizhen-demo.js   可拖动胶片轴演示
assets/img/shots/       实拍截图 WebP（900×2000）
assets/img/frames/      胶片轴演示用 120 帧 WebP（640×360，来自 1080p 测试片）
assets/img/og-*.png     分享卡片（1200×630）
assets/img/icon-*.png   两个应用的图标
```

## 发新版时改哪里

站内所有版本号、大小、下载链接目前都是**手写**的，发新版时全局搜索旧版本号逐处替换：

1. **下载链接**（`releases/download/<tag>/<asset>`）——
   - `index.html`：两张应用卡的主下载按钮
   - `fitnote/index.html`、`yizhen/index.html`：顶栏「下载 APK」、Hero 主按钮、底部 CTA 主按钮
2. **版本 / 大小 / 系统要求**——
   - 各页 Hero 的 `chips`、下载按钮里的 `.btn-meta`、规格卡片里的「版本 / 发布日期 / 安装包」、页脚版本行
   - 首页应用卡的 `.btn-meta` 与 `.app-req`
3. **更新日志**——在各页「更新日志」区块加一条新版本（新的 `<span class="ver">vX.Y.Z</span>`），把旧版本保留在下面也可以。
4. **分享卡片**——如果新版本界面变化明显，重跑截图和 OG 图后替换 `assets/img/og-*.png`。

> 发布脚本更新完 APK 后，记得顺手改站点这 4 处，重新 `git commit && git push` 即可，Pages 会自动重新发布（约 1 分钟）。

## 重拍截图（脚本化流程备忘）

1. 启动 1080×2400、420dpi 的模拟器（如 `Medium_Phone`），安装要截的正式版 APK。
2. FitNote：用「备份」页的本地目录备份导入一份演示数据（4 周训练记录 + 3 套模板 + 体重曲线）。备份文件在本机其他位置，仓库里不放私人数据。
3. 一帧：把 `D:\一帧\samples` 里的测试片推到模拟器 `/sdcard/Movies/YizhenDemo/`，用「从文件选择」精确指定片源（相册网格里部分缩略图会对应不准）。
4. `adb exec-out screencap -p > xxx.png` 截图；注意模拟器的 x86 软件解码器播不了 8K HEVC / HDR10（预览会全黑），这两类不要放到站上。
5. 用 Python + Pillow 把 PNG 转 WebP：宽 900、质量 82，存到 `assets/img/shots/`。
6. 胶片轴演示帧：用 `D:\一帧\samples\1080p_h264_30.mp4` 抽 120 帧，`scale=640:-2`，WebP 质量 62，存到 `assets/img/frames/f000.webp … f119.webp`。

## 性能预算（验收线）

- 零外部依赖：无 CDN、无外链字体、无统计脚本
- 首屏（不含截图）< 150 KB；整页含图 < 2.5 MB（胶片轴 120 帧 961 KB，接近视口才装入）
- 手写 JS 总量 < 15 KB；动效只动 `transform / opacity`
- 遵守 `prefers-reduced-motion`
- 性能红线（电脑端卡顿的教训，别再引回来）：**不用 `backdrop-filter`、不给大块元素加 `filter: blur()`、不做跟随指针的 blur 光晕 rAF、不注册跨文档 View Transitions**。玻璃感用半透明渐变 + 高光描边 + 阴影表现；跨页直接原生跳转

## 本地预览

```powershell
cd D:\shiyaoyiya.github.io
python -m http.server 8765
# 打开 http://localhost:8765/
```

页面里的资源都用根路径（`/assets/...`），请从站点根目录起服务，不要直接双击 `index.html`。