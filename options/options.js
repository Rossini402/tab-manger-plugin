import { getProviders, testConnection } from '../lib/ai-providers.js'

// DOM 元素
const providerSelect = document.getElementById('provider')
const apiKeyInput = document.getElementById('api-key')
const btnToggleKey = document.getElementById('btn-toggle-key')
const baseUrlGroup = document.getElementById('base-url-group')
const baseUrlInput = document.getElementById('base-url')
const modelInput = document.getElementById('model')
const btnTest = document.getElementById('btn-test')
const btnSave = document.getElementById('btn-save')
const messageEl = document.getElementById('message')

const providers = getProviders()

// 显示消息
function showMessage(text, type = 'info') {
  messageEl.textContent = text
  messageEl.className = `message message--${type}`
  messageEl.hidden = false
  if (type === 'success') {
    setTimeout(() => { messageEl.hidden = true }, 3000)
  }
}

// 初始化服务商下拉
function initProviderSelect() {
  for (const p of providers) {
    const option = document.createElement('option')
    option.value = p.key
    option.textContent = p.name
    providerSelect.appendChild(option)
  }
}

// 服务商切换时更新模型列表和 Base URL 显示
function onProviderChange() {
  const key = providerSelect.value
  const provider = providers.find(p => p.key === key)

  // 切换服务商时填入默认模型名称
  if (provider && provider.models.length > 0) {
    modelInput.placeholder = `如 ${provider.models.join('、')}`
    if (!modelInput.value) {
      modelInput.value = provider.models[0]
    }
  } else {
    modelInput.placeholder = '请输入模型名称'
  }

  // 自定义服务商显示 Base URL
  baseUrlGroup.hidden = key !== 'custom'

  // 自动填充默认 Base URL
  if (provider && provider.defaultBaseUrl) {
    baseUrlInput.value = baseUrlInput.value || provider.defaultBaseUrl
  }
}

// 切换 API Key 显示/隐藏
btnToggleKey.addEventListener('click', () => {
  const isPassword = apiKeyInput.type === 'password'
  apiKeyInput.type = isPassword ? 'text' : 'password'
})

// 服务商变更
providerSelect.addEventListener('change', onProviderChange)

// 测试连接
btnTest.addEventListener('click', async () => {
  const config = getFormValues()
  if (!config.aiProvider || !config.aiApiKey) {
    showMessage('请先选择服务商并输入 API Key', 'error')
    return
  }

  btnTest.disabled = true
  btnTest.textContent = '测试中...'
  messageEl.hidden = true

  try {
    await testConnection(config)
    showMessage('连接成功！', 'success')
  } catch (err) {
    showMessage(`连接失败: ${err.message}`, 'error')
  } finally {
    btnTest.disabled = false
    btnTest.textContent = '测试连接'
  }
})

// 保存配置
btnSave.addEventListener('click', () => {
  const config = getFormValues()
  if (!config.aiProvider) {
    showMessage('请选择 AI 服务商', 'error')
    return
  }
  if (!config.aiApiKey) {
    showMessage('请输入 API Key', 'error')
    return
  }

  chrome.storage.local.set(config, () => {
    showMessage('配置已保存', 'success')
  })
})

// 获取表单数据
function getFormValues() {
  return {
    aiProvider: providerSelect.value,
    aiApiKey: apiKeyInput.value.trim(),
    aiBaseUrl: baseUrlInput.value.trim(),
    aiModel: modelInput.value.trim(),
  }
}

// 加载已保存的配置
function loadConfig() {
  chrome.storage.local.get(['aiProvider', 'aiApiKey', 'aiBaseUrl', 'aiModel'], (result) => {
    if (result.aiProvider) {
      providerSelect.value = result.aiProvider
      onProviderChange()
    }
    if (result.aiApiKey) {
      apiKeyInput.value = result.aiApiKey
    }
    if (result.aiBaseUrl) {
      baseUrlInput.value = result.aiBaseUrl
    }
    if (result.aiModel) {
      modelInput.value = result.aiModel
    }
  })
}

// 初始化
initProviderSelect()
loadConfig()
