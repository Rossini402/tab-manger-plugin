// AI 服务商配置
const PROVIDERS = {
  openai: {
    name: 'OpenAI',
    defaultBaseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1-nano'],
    // OpenAI 格式的请求
    buildRequest(messages, model) {
      return {
        model,
        messages,
        temperature: 0.3,
        response_format: { type: 'json_object' },
      }
    },
    buildHeaders(apiKey) {
      return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      }
    },
    getEndpoint(baseUrl) {
      return `${baseUrl}/chat/completions`
    },
    parseResponse(data) {
      return data.choices[0].message.content
    },
  },
  claude: {
    name: 'Anthropic Claude',
    defaultBaseUrl: 'https://api.anthropic.com',
    models: ['claude-haiku-4-5-20251001', 'claude-sonnet-4-5-20250514'],
    buildRequest(messages, model) {
      // 将 OpenAI 格式转为 Claude 格式
      const systemMsg = messages.find(m => m.role === 'system')
      const userMsg = messages.find(m => m.role === 'user')
      return {
        model,
        max_tokens: 4096,
        system: systemMsg?.content || '',
        messages: [{ role: 'user', content: userMsg?.content || '' }],
      }
    },
    buildHeaders(apiKey) {
      return {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      }
    },
    getEndpoint(baseUrl) {
      return `${baseUrl}/v1/messages`
    },
    parseResponse(data) {
      return data.content[0].text
    },
  },
  custom: {
    name: '自定义（OpenAI 兼容）',
    defaultBaseUrl: '',
    models: [],
    // 自定义 endpoint 使用 OpenAI 兼容格式，不发送额外参数以保证兼容性
    buildRequest(messages, model) {
      return {
        model: model || 'default',
        messages,
      }
    },
    buildHeaders(apiKey) {
      return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      }
    },
    getEndpoint(baseUrl) {
      return `${baseUrl}/chat/completions`
    },
    parseResponse(data) {
      return data.choices[0].message.content
    },
  },
}

// 构建分析 prompt
function buildPrompt(tabs) {
  const tabList = tabs.map((tab, i) =>
    `${i + 1}. 标题：${tab.title} | URL：${tab.url}`
  ).join('\n')

  const systemPrompt = `你是一个浏览器标签页分类助手。请分析用户提供的标签页列表，为每个标签页返回合适的分类和简要中文摘要。

分类可以是以下类别或你认为合适的其他类别：开发、技术文档、技术问答、视频、阅读/知识、邮件、文档/协作、社交媒体、购物、搜索、AI 工具、音乐、新闻、工具、游戏、学习。

请严格按 JSON 格式返回，不要包含其他文本：
{"results": [{"index": 0, "category": "分类名", "summary": "15字以内的中文摘要"}]}`

  const userPrompt = `请分析以下 ${tabs.length} 个标签页：\n\n${tabList}`

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]
}

// 调用 AI 分析未分类的 tab
export async function analyzeTabs(tabs, config) {
  const provider = PROVIDERS[config.aiProvider]
  if (!provider) {
    throw new Error(`不支持的 AI 服务商: ${config.aiProvider}`)
  }

  const baseUrl = config.aiBaseUrl || provider.defaultBaseUrl
  if (!baseUrl) {
    throw new Error('请配置 API Base URL')
  }

  const messages = buildPrompt(tabs)
  const model = config.aiModel || provider.models[0]
  const requestBody = provider.buildRequest(messages, model)
  const headers = provider.buildHeaders(config.aiApiKey)
  const endpoint = provider.getEndpoint(baseUrl)

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`API 请求失败 (${response.status}): ${errorText.slice(0, 200)}`)
  }

  const data = await response.json()
  const content = provider.parseResponse(data)

  // 解析 JSON 结果
  try {
    const parsed = JSON.parse(content)
    const results = parsed.results || parsed
    // 按 index 映射回 tab 列表
    const mapped = tabs.map((_, i) => {
      const result = results.find(r => r.index === i)
      return result ? { category: result.category, summary: result.summary } : null
    })
    return mapped
  } catch (e) {
    throw new Error('AI 返回的结果格式异常，无法解析')
  }
}

// 测试 AI 连接
export async function testConnection(config) {
  const provider = PROVIDERS[config.aiProvider]
  if (!provider) {
    throw new Error(`不支持的 AI 服务商: ${config.aiProvider}`)
  }

  const baseUrl = config.aiBaseUrl || provider.defaultBaseUrl
  const model = config.aiModel || provider.models[0]
  const messages = [
    { role: 'system', content: '回复 OK' },
    { role: 'user', content: '测试连接' },
  ]
  const requestBody = provider.buildRequest(messages, model)
  const headers = provider.buildHeaders(config.aiApiKey)
  const endpoint = provider.getEndpoint(baseUrl)

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`连接失败 (${response.status}): ${errorText.slice(0, 200)}`)
  }

  return true
}

// 获取服务商信息
export function getProviders() {
  return Object.entries(PROVIDERS).map(([key, provider]) => ({
    key,
    name: provider.name,
    models: provider.models,
    defaultBaseUrl: provider.defaultBaseUrl,
  }))
}
