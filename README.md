# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

## GitHub Actions 部署

工作流位于 `.github/workflows/deploy.yml`。推送到 `main` 后自动安装依赖、构建并部署，也可在仓库的 Actions 页面选择 **Build and Deploy Stock → Run workflow → main** 手动运行。

在 GitHub 仓库 **Settings → Secrets and variables → Actions → New repository secret** 中配置：

| Secret | 内容 |
| --- | --- |
| `HOSTIP` | `47.111.155.201`，不带协议和端口 |
| `HOSTUSER` | SSH 登录用户名 |
| `CFJ` | SSH 私钥全文，包含 BEGIN/END 行；对应公钥需加入服务器用户的 `~/.ssh/authorized_keys` |
| `HOSTPORT` | 可选，SSH 端口，默认 `22` |
| `HOSTKEYPASS` | 可选，SSH 私钥的解密口令 |

上述配置保存到 **Secrets → Repository secrets**。`remote_host` 是部署插件的参数名，它通过 `${{ secrets.HOSTIP }}` 读取服务器地址；无需新增名为 `remote_host` 或 `DEPLOY_HOST` 的 Secret，后者只是工作流内部变量。

若部署报错 `Error loading key "(stdin)": error in libcrypto: unsupported`，先检查 `CFJ` 是否误填了公钥。`ssh-rsa`、`ssh-ed25519` 或 `ecdsa-sha2-...` 开头的一行内容是公钥，应保存在 `HOSTUSER` 对应服务器用户的 `~/.ssh/authorized_keys` 中。GitHub 的 `CFJ` 必须使用对应私钥，例如 `id_rsa.pub` 对应 `id_rsa`、`id_ed25519.pub` 对应 `id_ed25519`；复制完整多行内容及 `-----BEGIN ... PRIVATE KEY-----`、`-----END ... PRIVATE KEY-----`，保留真实换行。不要将私钥提交到仓库或粘贴到聊天、日志中。

如果私钥设置过解密口令，将口令保存为 `HOSTKEYPASS`；它不是服务器登录密码。如果对应私钥已丢失，无法从公钥恢复，需要重新生成一对密钥，并同时更新服务器公钥和 GitHub 私钥。

若配置保存在 **Settings → Environments → 某个环境** 中，需要在工作流的 `jobs.deploy` 下增加 `environment: 实际环境名称`，或将配置放到上述仓库级别位置。仅创建 Environment 中的配置不会自动提供给此工作流。

修改工作流后，提交并推送到 `main` 触发新的运行，或在 Actions 页面选择 **Run workflow → main**。旧运行的 **Re-run jobs** 仍使用旧提交的工作流；如果只修改了 GitHub 中的 Secrets/Variables 值而没有改脚本，则可以直接重跑旧任务。

使用 Node.js 22、pnpm 10.34.4 和 `pnpm-lock.yaml` 安装依赖，执行 `pnpm build`，构建时读取 `.env.production`。

部署将 `dist/` 中的文件同步到 `/www/stock/dist/`，并删除目标目录中已不在构建产物中的文件；`.well-known/` 和 `.user.ini` 会保留。请确保这是该前端的专用目录；若部署其他站点，请修改工作流中的 `remote_path`。

网站访问地址为 `http://47.111.155.201:8084/`。`8084` 是网站 HTTP 端口，SSH 部署端口由 `HOSTPORT` 指定，默认 `22`；请按服务器实际 SSH 端口配置。

服务器需要安装 `rsync`，允许 GitHub Actions 运行器通过 SSH 连接，且登录用户对目标目录有写入权限。若使用 Vue Router history 模式，站点 Nginx 还需配置 `try_files $uri $uri/ /index.html;` 以支持刷新子路由。
