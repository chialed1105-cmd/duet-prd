# Duet 需求文档与网页原型

关系占星 App「Duet」的需求基线和可点击网页原型，前端结构与纹身 AI PRD 站一致。

- **在线需求文档（GitHub Pages）**：https://chialed1105-cmd.github.io/duet-prd/
- **在线原型**：https://chialed1105-cmd.github.io/duet-prd/web-prototype/ （`?reset` 清存档、`?zh` 中文、`?m101` 预览 1.0.1 付费版）

## 维护

需求内容在 `src/`，改完运行 `python3 build.py` 生成 `index.html` 与 `modules-meta.js`，再提交推送即发布（Pages 约 1 分钟）。

- `src/v100.html`、`src/v101.html`：各版本的模块文章（`<article class="feature" data-ver data-open data-dep data-nav>`；`data-open` 是待确认条数，build 会同步到总览表和元数据）
- `src/header.html`、`src/tail.html`、`src/shell.html`、`src/style.css`：页头、变更记录、页面外壳、样式
- `version-layout.css` / `layout-v2.css` / `navigation.js` / `layout-v2.js`：文档站前端系统（复用自 tattoo-ai-prd，主题色改为紫）
- `assets/shots/`：截图（`a-*` 是 0.12.1 真机截图，`m101-*` 与其他是网页原型实拍）
- `web-prototype/`：纯静态网页原型，无构建；本地运行 `cd web-prototype && python3 -m http.server 8010`

原型里的画像、顾问、手相扫描和购买均为演示，不接真实模型或支付。
