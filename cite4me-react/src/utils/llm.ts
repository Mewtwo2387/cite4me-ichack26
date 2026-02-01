export type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export type LLMProviderConfig = {
  endpoint: string
  model: string
  /** 'openai' = OpenAI-compatible API; 'anthropic' = Anthropic Messages API */
  format?: 'openai' | 'anthropic'
  /** localStorage key for the API token (e.g. 'github_token', 'anthropic_token') */
  tokenKey: string
}

export type ChatCompletionOptions = {
  temperature?: number
  top_p?: number
}

export const LLM_PROVIDERS = {
  GITHUB_OPENAI_GPT4: {
    endpoint: 'https://models.github.ai/inference/chat/completions',
    model: 'openai/gpt-4.1',
    format: 'openai' as const,
    tokenKey: 'github_token',
  },
  ANTHROPIC_CLAUDE: {
    endpoint: 'https://api.anthropic.com/v1/messages',
    model: 'claude-sonnet-4-5-20250929',
    format: 'anthropic' as const,
    tokenKey: 'anthropic_token',
  },
} as const satisfies Record<string, LLMProviderConfig>

export type LLMProviderId = keyof typeof LLM_PROVIDERS

/** Display labels for provider selection in the UI */
export const LLM_PROVIDER_LABELS: Record<LLMProviderId, string> = {
  GITHUB_OPENAI_GPT4: 'GPT-4 (Github)',
  ANTHROPIC_CLAUDE: 'Claude Sonnet 4.5 (Anthropic)',
}

/** Default provider used when none is specified. */
export const DEFAULT_LLM_PROVIDER: LLMProviderId = 'GITHUB_OPENAI_GPT4'

type OpenAICompatibleResponse = {
  choices: {
    message: {
      content: string
    }
  }[]
}

type AnthropicResponse = {
  content: Array<{ type: string; text?: string }>
}

function callGithub(
  messages: ChatMessage[],
  config: LLMProviderConfig,
  token: string,
  options: ChatCompletionOptions
): Promise<string> {
  const { temperature = 0.3, top_p = 1 } = options
  return fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      messages,
      temperature,
      top_p,
      model: config.model,
    }),
  }).then(async (response) => {
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }
    const data = (await response.json()) as OpenAICompatibleResponse
    const content = data.choices[0]?.message?.content
    if (content == null) {
      throw new Error('Invalid API response: missing choices[0].message.content')
    }
    return content
  })
}

function callAnthropic(
  messages: ChatMessage[],
  config: LLMProviderConfig,
  token: string,
  options: ChatCompletionOptions
): Promise<string> {
  const { temperature = 0.3 } = options
  const systemMsg = messages.find((m) => m.role === 'system')
  const apiMessages = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }))

  const body: Record<string, unknown> = {
    model: config.model,
    max_tokens: 4096,
    messages: apiMessages,
    temperature,
  }
  if (systemMsg) {
    body.system = systemMsg.content
  }

  return fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': token,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(body),
  }).then(async (response) => {
    if (!response.ok) {
      let detail = response.statusText
      try {
        const errJson = (await response.json()) as {
          error?: { type?: string; message?: string }
          message?: string
        }
        const msg = errJson.error?.message ?? errJson.message
        if (msg) detail = msg
      } catch {
        detail = 'unable to parse error response';
      }
      throw new Error(`Anthropic API error (${response.status}): ${detail}`)
    }
    const data = (await response.json()) as AnthropicResponse
    const textBlock = data.content?.find((b) => b.type === 'text')
    const content = textBlock?.text
    if (content == null) {
      throw new Error('Invalid API response: missing content[].text')
    }
    return content
  })
}

/** Calls the LLM chat completion API and returns the assistant message content. */
export async function chatCompletion(
  messages: ChatMessage[],
  config: LLMProviderConfig,
  token: string,
  options: ChatCompletionOptions = {}
): Promise<string> {
  if (!token.trim()) {
    throw new Error('Token is required')
  }

  const format = config.format ?? 'openai'
  console.log('[LLM] call start', {
    endpoint: config.endpoint,
    model: config.model,
    format,
    messageCount: messages.length,
    messages,
    ...options,
  })

  const content =
    format === 'anthropic'
      ? await callAnthropic(messages, config, token, options)
      : await callGithub(messages, config, token, options)

  console.log('[LLM] call ok', { responseLength: content.length, content })
  return content
}

/** chat completion using the default provider */
export async function chatCompletionWithDefault(
  messages: ChatMessage[],
  token: string,
  options?: ChatCompletionOptions
): Promise<string> {
  const config = LLM_PROVIDERS[DEFAULT_LLM_PROVIDER]
  return chatCompletion(messages, config, token, options)
}

/** chat completion using a specific provider; token is looked up from localStorage via the provider's tokenKey */
export async function chatCompletionWithProvider(
  providerId: LLMProviderId,
  messages: ChatMessage[],
  options?: ChatCompletionOptions
): Promise<string> {
  const config = LLM_PROVIDERS[providerId]
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem(config.tokenKey) : null
  if (!token?.trim()) {
    throw new Error(
      providerId === 'ANTHROPIC_CLAUDE'
        ? 'Anthropic API key is required. Add it in API Keys settings.'
        : 'GitHub token is required. Add it in API Keys settings.'
    )
  }
  return chatCompletion(messages, config, token, options)
}
