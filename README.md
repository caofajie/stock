# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

## GitHub Actions 部署

工作流位于 `.github/workflows/deploy.yml`。推送到 `main` 后自动安装依赖、构建并部署，也可在仓库的 Actions 页面选择 **Build and Deploy Stock → Run workflow → main** 手动运行。

在 GitHub 仓库 **Settings → Secrets and variables → Actions → New repository secret** 中配置：

| Secret | 内容 |
| --- | --- |
| `remote_host` | `47.111.155.201`，不带协议和端口；使用 GitHub 中已配置的 Secret |
| `HOSTUSER` | SSH 登录用户名 |
| `CFJ` | SSH 私钥全文，包含 BEGIN/END 行；对应公钥需加入服务器用户的 `~/.ssh/authorized_keys` |
| `HOSTPORT` | 可选，SSH 端口，默认 `22` |
| `HOSTKEYPASS` | 可选，SSH 私钥的解密口令 |

使用 Node.js 22、pnpm 10.34.4 和 `pnpm-lock.yaml` 安装依赖，执行 `pnpm build`，构建时读取 `.env.production`。

部署将 `dist/` 中的文件同步到 `/www/stock/dist/`，并删除目标目录中已不在构建产物中的文件；`.well-known/` 和 `.user.ini` 会保留。请确保这是该前端的专用目录；若部署其他站点，请修改工作流中的 `remote_path`。

网站访问地址为 `http://47.111.155.201:8084/`。`8084` 是网站 HTTP 端口，SSH 部署端口由 `HOSTPORT` 指定，默认 `22`；请按服务器实际 SSH 端口配置。

服务器需要安装 `rsync`，允许 GitHub Actions 运行器通过 SSH 连接，且登录用户对目标目录有写入权限。若使用 Vue Router history 模式，站点 Nginx 还需配置 `try_files $uri $uri/ /index.html;` 以支持刷新子路由。
