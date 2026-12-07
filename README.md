# OpenAI Responses provider for agent runtime

一个把 DSH 模型请求接入 **OpenAI Responses API** 的插件。上游站点只提供
`POST /v1/responses`，不支持 Chat Completions；本插件只发 Responses 请求。

安装后会在模型选择器中新增一个 provider：**OI Responses**，包含 6 个模型。

## 文件结构

```text
dsh-oidebug/
├─ package.json          # bundle 声明
├─ cordis.patch.yml      # 安装时插入的插件条目与默认配置
├─ index.js              # Host 插件入口
├─ README.md
├─ src/
│  ├─ adapter.js         # LlmAdapter 实现
│  ├─ runtime.js         # 内联的 User-Agent  attribution 辅助
│  ├─ models.js          # 模型与思考强度白名单
│  ├─ protocol.js        # GenerateOptions → /responses 请求体
│  ├─ sse.js             # Responses SSE 读取（忽略 keep-alive）
│  ├─ stream.js          # SSE → DSH StreamChunk
│  └─ errors.js          # 错误码映射
├─ locale/
│  ├─ en.json
│  └─ zh.json
├─ docs/DETAIL.md        # 插件详情页
└─ icon.svg
```

## 安装

### 命令行（推荐）

```sh
dsh plugin --profile web add dsh-oidebug
```

或者让 agent 安装：

> 安装 npm 包 `dsh-oidebug`

安装后执行 `dsh plugin list`，确认 `oi-responses` 条目为 `active`。新开一个会话，在模型选择器里选择 **OI Responses** 下的任意模型即可使用。

### 从源码安装（开发）

```sh
git clone https://github.com/zhangruixiangFPS/dsh-oidebug.git
dsh plugin --profile web add github:zhangruixiangFPS/dsh-oidebug
```

## 配置 API Key

插件从凭据 `OI_RESPONSES_API_KEY` 读取 `sk-...`，配置里只存引用名，不存密钥。

**推荐：在设置界面直接填（最简单）**

打开 **Settings（设置）→ OI Responses**，在 **API Key** 输入框里粘贴你的 `sk-...` Key。
该字段是密钥类型，界面以密码框遮蔽显示，保存后立即生效，无需重启。

> 首次安装/升级后请**刷新 Web 页面**一次，让新的设置卡片加载到页面里。
> 设置卡片注册在「设置 → OI Responses」分区。

设置页还有：
- `apiKeyEnv`：凭据引用名（默认 `OI_RESPONSES_API_KEY`），作为 API Key 为空时的备用来源
- `baseURL`：上游地址（默认 `https://oi-debug.mywwzh.top/v1`）
- `timeoutMs`：请求超时（默认 180000）

## 账户额度（5 小时 / 30 天）

在 **设置 → OI Responses → 账户额度** 里，粘贴你在浏览器登录 `oi-debug.mywwzh.top` 后的 Cookie，点「检测登录并查看额度」即可查看：

- **5 小时窗口**已用百分比
- **30 天窗口**已用百分比
- 订阅组（如 Pro 订阅）

获取 Cookie：浏览器打开并登录该站 → `F12` →「网络」→ 刷新 → 点任意一条 `oi-debug.mywwzh.top` 的请求 →「标头」→ 复制 `Cookie:` 整行值。

Cookie 只保存在本机设置（遮蔽显示），仅用于请求该站 `/api/quota`，不会发往别处。点击「检测」才会查询一次；平时不轮询。

此外，输入框下方的**常驻额度胶囊**会显示最近一次已知额度：它从模型请求自带的上游流事件里搭便车读取（`codex.rate_limits`），**不产生任何额外请求**。

**其他方式（任选）**

- 直接编辑你的 DSH 凭据文件（默认位于用户主目录下的 `.dsh/.credentials.yaml`，即 `%USERPROFILE%\.dsh\.credentials.yaml`），在顶层加：
  ```yaml
  version: 1
  refs:
    OI_RESPONSES_API_KEY: sk-你的Key
  records:
    ...
  ```
  保存后自动重载（约 100ms）。
- 环境变量：启动 dsh 前设置 `OI_RESPONSES_API_KEY=sk-你的Key` 并重启。

> 优先级：设置页 API Key > 凭据引用 > 环境变量。
> 明文 Key 只放在设置页的密钥字段、凭据文件或环境变量中，不要写进 `cordis.patch.yml`。

没设置时调用会报 `MISSING_CREDENTIAL`；Key 无效会报 `AUTH`。

其他可配置项在 `cordis.patch.yml`（或在 profile 的 patch 层覆盖）：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `baseURL` | `https://oi-debug.mywwzh.top/v1` | 上游地址 |
| `apiKeyRef` | `OI_RESPONSES_API_KEY` | 凭据引用名 |
| `timeoutMs` | `180000` | 单次请求超时（毫秒） |

## 使用

**新开一个会话**，在模型选择器里选 **OI Responses**，再选具体模型：

| 模型 | 标识 | 思考强度（固定） |
| --- | --- | --- |
| GPT-6 Luna | `gpt-6-luna` | xhigh |
| GPT-6.1 Terra | `gpt-6.1-terra` | medium |
| GPT-6.2 Sol | `gpt-6.2-sol` | high |
| GPT-6.2 Astra | `gpt-6.2-astra` | xhigh |
| Claude Haiku 5.5 | `claude-haiku-5-5` | high |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | xhigh |

每个模型只接受表格中的那一档思考强度，默认即该档；传其他值会被本地拒绝，不会发网络请求。

发一条消息测试，例如「你好，请介绍一下你自己」。

## 行为说明

- 只请求 `POST /v1/responses`，使用 `input` / `instructions`，从不发 `messages`。
- 强制 `stream: true`；排队期间上游发 `: keep-alive` 心跳，插件会忽略并继续等待首个 token。
- `max_output_tokens` 上限 200000。
- 系统提示放在 `instructions`；工具调用使用 `function_call` / `function_call_output`。
- 用量从 `input_tokens`、`output_tokens`、`cached_tokens`、`reasoning_tokens` 映射。
- 错误映射：`AUTH` / `INVALID_REQUEST` / `UNSUPPORTED_REASONING_EFFORT` /
  `MODEL_UNSUPPORTED` / `QUOTA` / `RATE_LIMIT` / `SERVER` / `TRANSPORT`。
- 文本路由；图片附件以占位文本表示，不发送图片字节。

## 故障排查

| 现象 | 原因与处理 |
| --- | --- |
| `MISSING_CREDENTIAL` | 没设置 `OI_RESPONSES_API_KEY`，按上面配置 API Key |
| `AUTH` | Key 无效或已撤销，更换 Key |
| `RATE_LIMIT` | 非流式队列等待超过 90 秒或限流，稍后重试 |
| `QUOTA` | 订阅额度不足 |
| `MODEL_UNSUPPORTED` | 当前订阅组不含该模型，或模型标识写错 |
| 模型选择器里没有 OI Responses | 插件未启用，执行 `dsh plugin list` 检查 |
