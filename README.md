# Duet 需求文档与网页原型

关系占星 App「Duet」的需求基线和可点击网页原型，前端结构与纹身 AI PRD 站一致。

- **在线需求文档（GitHub Pages）**：https://chialed1105-cmd.github.io/duet-prd/
- **在线原型**：https://chialed1105-cmd.github.io/duet-prd/web-prototype/ （`?reset` 清存档、`?zh` 中文、`?m101` 预览 1.0.1 付费版）
- 需求文档 Markdown 镜像：[docs/Duet需求文档.md](docs/Duet需求文档.md)（内容以网站 index.html 为准）

## 结构

- `index.html`：需求文档站点首页（版本面板 + 模块文章），直接编辑
- `version-layout.css` / `layout-v2.css` / `navigation.js` / `layout-v2.js`：文档站前端系统（复用自 tattoo-ai-prd，主题色改为紫）
- `modules-meta.js`：模块元数据（状态/待确认数/依赖），改模块时同步更新
- `assets/shots/`：原型实拍截图
- `web-prototype/`：纯静态网页原型，无构建。本地运行 `cd web-prototype && python3 -m http.server 8010`

原型里的画像、顾问、手相扫描和购买均为演示，不接真实模型或支付。
