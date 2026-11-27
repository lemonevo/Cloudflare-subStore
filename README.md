# Sub-Store Cloudflare

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/workers/)
[![D1](https://img.shields.io/badge/Storage-D1-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/d1/)
[![Workers Free](https://img.shields.io/badge/Designed_for-Workers_Free-2F7DFF)](docs/upstream-compatibility.md)

基于 **Cloudflare Workers + Static Assets + D1 + Worker Secrets** 的云端订阅聚合与分流模板管理系统。无需自建服务器，也不依赖 KV、R2、Durable Objects、Queues 或 Cron，完全兼容 Cloudflare 免费版配额。

English: [README.en.md](README.en.md)

## 核心特性

- **桌面端优先管理面板**：现代化左右分栏布局，包含订阅管理、兼容工具（一次性转换 / 独立分享链接 / 回收站）和系统设置三大模块。
- **账号密码登录 + 在线修改凭证**：支持账号密码登录（HMAC-SHA256 30 天会话 Token，密码以加盐 PBKDF2-SHA256 哈希存于 D1）以及 Admin Token 备用登录；可在「设置 -> 管理员账号与密码」随时自定义修改账号和密码。
- **三种订阅更新模式**：支持「客户端触发更新」、「网页定时更新」与「不更新（仅手动）」三种模式；手动或定时模式下会将订阅快照与上游流量元数据持久化到 D1，列表页支持一键「更新订阅」。
- **多协议解析与全客户端输出**：支持 JSON/JSON5、Mihomo YAML、URI、Surge/Loon/Quantumult X 输入，输出 Mihomo、Stash、Surge、Surge Mac、Surfboard、Loon、Egern、Shadowrocket、Quantumult X、sing-box、v2ray、URI 与 JSON。
- **安全配置备份与恢复**：支持一键导出/恢复订阅源、组合订阅、自定义规则模板与请求设置（自动过滤管理员密码哈希，不会泄露或覆盖登录凭证）。

---

## Cloudflare 部署指南（可直接交给 AI 执行）

> 本节为标准、无歧义的 Cloudflare Workers + D1 部署流程。你可以直接将本仓库和此文档交给其他 AI（如 Codex、Claude Code 等）按步骤执行部署。

### 前置条件

- **Node.js**：22+
- **包管理器**：`pnpm`（若本机 `pnpm` 版本与 `package.json` 不一致，可在命令前加 `pnpm_config_manage_package_manager_versions=false`）
- **Cloudflare 登录态**：已运行 `pnpm --dir cloudflare exec wrangler login`，或在环境中配置了 `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID`

### 第 1 步：安装依赖并构建前端

在项目根目录执行：

```bash
pnpm install
pnpm run scripts:generate
pnpm run check:frontend
```

说明：
- `scripts:generate` 会生成 Worker 构建时脚本注册表；
- `check:frontend` 会校验中英文语言包一致性，并将前端打包到 `frontend/dist`（供 Workers Static Assets 托管）。

### 第 2 步：创建 D1 数据库并更新 Wrangler 配置

1. 在你的 Cloudflare 账号下创建 D1 数据库：

```bash
pnpm --dir cloudflare exec wrangler d1 create sub-store-cloudflare
```

命令输出中会包含类似如下的 `database_id`：

```text
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

2. 编辑根目录的 `wrangler.jsonc`（或复制一份不被 Git 提交的 `cloudflare/wrangler.deploy.local.jsonc`）：
   - 将 `d1_databases[0].database_id` 替换为上一步返回的**你自己的 `database_id`**；
   - **访问域名配置（二选一）**：
     - **方式 A：使用 Cloudflare 默认 `*.workers.dev` 域名** — 将 `"workers_dev": false` 改为 `"workers_dev": true`；
     - **方式 B：绑定自定义域名（推荐）** — 保持 `"workers_dev": false`，并添加 `routes` 字段：
       ```jsonc
       "routes": [
         { "pattern": "sub.yourdomain.com", "custom_domain": true }
       ]
       ```
       如果希望将订阅下载链接固定到独立域名，可在 `vars.SUB_STORE_PUBLIC_DOWNLOAD_HOSTS` 中填入该域名（例如 `"sub.yourdomain.com"`，留空则使用当前访问域名）。

### 第 3 步：执行远程 D1 数据库迁移

将建表 SQL 迁移应用到远端 D1 数据库（如使用 `wrangler.deploy.local.jsonc`，将 `--config` 替换为对应路径）：

```bash
pnpm --dir cloudflare exec wrangler d1 migrations apply DB --remote --config ../wrangler.jsonc
```

### 第 4 步：生成并配置 Worker Secrets

先生成两个**不同**的高强度随机 Token（第一行用于 `SUB_STORE_ADMIN_TOKEN`，第二行用于 `SUB_STORE_PUBLIC_DOWNLOAD_TOKEN`）：

```bash
node --input-type=module -e "import{randomBytes as r}from'node:crypto';console.log('SUB_STORE_ADMIN_TOKEN=' + r(32).toString('base64url'));console.log('SUB_STORE_PUBLIC_DOWNLOAD_TOKEN=' + r(32).toString('base64url'))"
```

依次写入 Cloudflare Worker Secrets：

```bash
# 1. 必填：管理端 Token（同时用于签发 30 天登录会话，切勿与下载 Token 相同）
pnpm --dir cloudflare exec wrangler secret put SUB_STORE_ADMIN_TOKEN --config ../wrangler.jsonc

# 2. 必填：订阅下载 Token（用于 /download/* 链接鉴权）
pnpm --dir cloudflare exec wrangler secret put SUB_STORE_PUBLIC_DOWNLOAD_TOKEN --config ../wrangler.jsonc

# 3. 推荐：初始管理员账号（不设则默认为 admin）
pnpm --dir cloudflare exec wrangler secret put SUB_STORE_ADMIN_USERNAME --config ../wrangler.jsonc

# 4. 推荐：初始管理员密码（设置后即可直接用账号密码登录，后续可在网页「设置」页随时修改）
pnpm --dir cloudflare exec wrangler secret put SUB_STORE_ADMIN_PASSWORD --config ../wrangler.jsonc
```

> **环境变量说明**：
> - `SUB_STORE_ADMIN_TOKEN`（**必填**）：用于 `/api/*` 鉴权及签发登录会话；
> - `SUB_STORE_PUBLIC_DOWNLOAD_TOKEN`（**必填**）：用于 `/download/*` 订阅下载鉴权，必须与管理 Token 不同；
> - `SUB_STORE_ADMIN_USERNAME` / `SUB_STORE_ADMIN_PASSWORD`（**推荐**）：设置后首次打开网页即可直接使用账号密码登录；若未设置，可先切换到「Token 登录」填入 `SUB_STORE_ADMIN_TOKEN` 进入后台，再在「设置 -> 管理员账号与密码」中设置并保存到 D1。

### 第 5 步：部署到 Cloudflare Workers

```bash
pnpm --dir cloudflare exec wrangler deploy --config ../wrangler.jsonc
```

（若已将配置写入 `wrangler.jsonc` 且尚未执行迁移，也可直接运行根目录的一键脚本 `pnpm run deploy`，它会自动依次执行构建、远程 D1 迁移和部署。）

### 第 6 步：部署后验收检查

部署完成后，建议按以下清单逐项验证：

1. **检查鉴权状态接口**：
   ```bash
   curl -s https://<你的域名>/api/auth/status
   ```
   预期返回 `{"status":"success","data":{"passwordEnabled":true}}`（若未设置初始密码则为 `false`）。
2. **打开管理面板**：浏览器访问 `https://<你的域名>/`，使用管理员账号密码（或 Admin Token）登录。
3. **验证订阅与流量**：在「订阅管理」添加一个远程订阅源，确认流量/到期时间正常显示，并在卡片「更多 -> 更新订阅」中测试同步快照。
4. **验证客户端下载链接**：点击「客户端链接」复制 Mihomo / sing-box / Surge 等格式的订阅地址，确认代理客户端可正常拉取节点。
5. **导出初始备份**：在「设置 -> 备份与恢复」点击「备份」，妥善保存配置备份文件以及两个随机 Token。

---

## 其他部署方式

| 你的情况 | 推荐方式 | 入口 |
| --- | --- | --- |
| 交给 AI 或手动执行 Wrangler 部署（推荐） | 手动 Wrangler | 见上方「Cloudflare 部署指南」 |
| 想在终端按交互提示自动部署 | 交互式 CLI | `pnpm run install:cloudflare` |
| 想快速部署空应用再在网页配置 | CLI 快速模式 | `pnpm run install:quick` |
| 想让本地 Agent 自动导入私有配置 | Agent 安装脚本 | [agent/install.prompt.md](agent/install.prompt.md) |

---

## 本地开发

```bash
pnpm install
cp cloudflare/.dev.vars.example cloudflare/.dev.vars
pnpm run scripts:generate
pnpm run build:frontend
pnpm run dev
```

默认监听 `http://localhost:8787`，可用 `cloudflare/.dev.vars` 中配置的 `SUB_STORE_ADMIN_USERNAME` / `SUB_STORE_ADMIN_PASSWORD` 或 `SUB_STORE_ADMIN_TOKEN` 登录。

## 常用检查命令

```bash
pnpm run check          # Worker 类型检查 + 多语言键校验 + 前端构建
pnpm run check:tests    # 运行 Worker 单元测试
pnpm run deploy:dry-run # 离线预演部署打包
```

## 常用文档

- [五分钟快速开始](docs/quick-start.md)
- [部署说明](docs/deployment.md)
- [升级指南](docs/upgrading.md)
- [AI Agent 安装](docs/ai-agent-install.md)
- [JavaScript Filter / Operator](docs/script-plugins.md)
- [原版兼容矩阵](docs/upstream-compatibility.md)
- [产品边界](docs/product-scope.md)
- [故障排查](docs/troubleshooting.md)
- [架构说明](docs/architecture.md)
- [测试与发布检查](docs/testing.md)
- [变更记录](CHANGELOG.md)

全部文档见 [docs/README.md](docs/README.md)。

## 隐私与安全

- 请勿向 Git 仓库提交订阅 URL、节点 URI、Token、`cloudflare/.dev.vars` 或私有 `database_id`。
- 管理端 `/api/*` 与订阅下载 `/download/*` 使用相互独立的 Token 隔离权限。
- 备份导出会自动剔除管理员密码哈希，恢复备份不会覆盖当前登录凭证。
- 项目不会从网页、D1 或远程 URL 动态执行任意 JavaScript。
- 详见 [SECURITY.md](SECURITY.md)。

## 致谢与许可

本项目基于并致敬 [sub-store-org/Sub-Store](https://github.com/sub-store-org/Sub-Store) 与 [realchendahuang/sub-store-cloudflare](https://github.com/realchendahuang/sub-store-cloudflare)。

见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。
