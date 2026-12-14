# OpenAI Responses provider

This plugin adds a model provider route named `oi-responses` to DeepSeek Harness.
It translates DSH model calls into `POST /v1/responses` requests against
`https://oi-debug.mywwzh.top/v1` and streams the Responses SSE events back into
the harness stream.

The upstream exposes only the OpenAI Responses API. Chat Completions requests
(`/v1/chat/completions`) are not supported and are never sent by this plugin.

## Configuration

Open **Settings → OI Responses** to configure the provider:

- `apiKey` — paste your `sk-...` key here (masked in the UI, highest priority)
- `apiKeyEnv` — credential reference fallback, default `OI_RESPONSES_API_KEY`
- `baseURL` — `https://oi-debug.mywwzh.top/v1`
- `timeoutMs` — `180000`

The key is resolved in order: the Settings `apiKey` field, then the credential
reference, then the launch environment. It is sent as
`Authorization: Bearer sk-...` and is never written into `cordis.patch.yml`.

## Available models

| Model | Identifier | Reasoning effort |
| --- | --- | --- |
| GPT-6 Luna | `gpt-6-luna` | `xhigh` |
| GPT-6.1 Terra | `gpt-6.1-terra` | `high` |
| GPT-6.2 Sol | `gpt-6.2-sol` | `high` |
| GPT-6.2 Astra | `gpt-6.2-astra` | `xhigh` |
| Claude Haiku 5.5 | `claude-haiku-5-5` | `high` |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | `xhigh` |

Each model advertises one or more reasoning efforts; the first is the default.
The table above shows the built-in defaults, which follow the upstream. You can
override them from **Settings → OI Responses → Reasoning efforts** with a JSON
map (`{"gpt-6.1-terra":"high"}`), multiple efforts per model
(`{"gpt-6.1-terra":"medium,high"}`), or a semicolon list
(`gpt-6.1-terra=high; gpt-6-luna=medium,xhigh`). Valid values are
`minimal`, `low`, `medium`, `high`, `xhigh`. The adapter rejects any other value
locally, before a network request is made. Actual availability depends on the
current subscription group.

## Agent model display

The plugin annotates the subagent catalog dropdown in the conversation header.
The menu is widened, and each child agent row shows the provider, model, and
reasoning effort that agent is actually using, directly beneath its name. The
labels are read-only and follow each session's model-selection state as agents
run.

## Behavior and limits

- Requests always use `stream: true`. The upstream keeps a shared queue and may
  send `: keep-alive` heartbeat comments; the plugin ignores them and waits for
  the first token. Non-streaming requests can time out after 90 seconds.
- `max_output_tokens` is capped at 200000.
- System prompts are sent in the Responses `instructions` field.
- Tool calls use Responses `function_call` / `function_call_output` items.
- Usage is mapped from `input_tokens`, `output_tokens`,
  `input_tokens_details.cached_tokens`, and `output_tokens_details.reasoning_tokens`.
- Upstream error codes are mapped to DSH failure codes such as `AUTH`,
  `QUOTA`, `RATE_LIMIT`, `SERVER`, and `TRANSPORT`.
- Images are supported: the adapter reads the request bytes from the Host
  attachment store and sends each image as an `input_image` item with a
  base64-encoded data URL (the format the Responses API accepts). If the bytes
  cannot be resolved, a deterministic placeholder is used instead.
