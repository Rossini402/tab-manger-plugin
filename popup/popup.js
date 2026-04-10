import { classifyTabs, groupByCategory, mergeAIResults } from '../lib/classifier.js'
import { generateMarkdown, downloadMarkdown, copyMarkdown } from '../lib/markdown.js'
import { analyzeTabs } from '../lib/ai-providers.js'

// DOM 元素
const statTotal = document.getElementById('stat-total')
const statClassified = document.getElementById('stat-classified')
const statUnclassified = document.getElementById('stat-unclassified')
const loadingEl = document.getElementById('loading')
const emptyEl = document.getElementById('empty')
const categoryListEl = document.getElementById('category-list')
const btnAI = document.getElementById('btn-ai')
const btnCopy = document.getElementById('btn-copy')
const btnDownload = document.getElementById('btn-download')
const btnSettings = document.getElementById('btn-settings')
const btnPopout = document.getElementById('btn-popout')
const btnHistory = document.getElementById('btn-history')
const btnHistoryBack = document.getElementById('btn-history-back')
const historyPanel = document.getElementById('history-panel')
const historyList = document.getElementById('history-list')
const historyEmpty = document.getElementById('history-empty')
const toastEl = document.getElementById('toast')

// 主视图元素（历史面板切换时隐藏/显示）
const mainViewEls = [
  document.querySelector('.stats'),
  loadingEl,
  emptyEl,
  categoryListEl,
  document.querySelector('.actions'),
]

// 状态
let classifiedItems = []
let unclassifiedItems = []
let allGroups = {}
let totalCount = 0

// 独立窗口模式检测：如果当前页面不是 popup（通过 URL 参数标记）
const isWindowed = new URLSearchParams(location.search).has('windowed')
if (isWindowed) {
  document.body.classList.add('windowed')
  btnPopout.hidden = true
}

// 显示 toast 提示
function showToast(message, duration = 2000) {
  toastEl.textContent = message
  toastEl.hidden = false
  setTimeout(() => { toastEl.hidden = true }, duration)
}

// 渲染分类列表
function renderCategories(groups) {
  categoryListEl.innerHTML = ''

  const categories = Object.keys(groups).sort((a, b) => {
    if (a === '未分类') return 1
    if (b === '未分类') return -1
    return groups[b].length - groups[a].length
  })

  for (const category of categories) {
    const items = groups[category]
    const categoryEl = document.createElement('div')
    categoryEl.className = 'category'

    categoryEl.innerHTML = `
      <button class="category__header">
        <span class="category__name">
          ${category}
          <span class="category__count">${items.length}</span>
        </span>
        <span class="category__arrow">&#9654;</span>
      </button>
      <div class="category__items">
        ${items.map(item => `
          <div class="tab-item">
            ${item.favIconUrl
              ? `<img class="tab-item__icon" src="${item.favIconUrl}" alt="" data-fallback>`
              : ''
            }
            <div class="tab-item__info">
              <div class="tab-item__title" title="${item.title}">${item.title}</div>
              <div class="tab-item__url" title="${item.url}">${item.url}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `

    const headerBtn = categoryEl.querySelector('.category__header')
    headerBtn.addEventListener('click', () => {
      categoryEl.classList.toggle('category--expanded')
    })

    categoryEl.querySelectorAll('img[data-fallback]').forEach(img => {
      img.addEventListener('error', () => { img.style.display = 'none' })
    })

    categoryListEl.appendChild(categoryEl)
  }
}

// 更新统计数据
function updateStats() {
  const classifiedCount = classifiedItems.length
  const unclassifiedCount = unclassifiedItems.length
  totalCount = classifiedCount + unclassifiedCount

  statTotal.textContent = totalCount
  statClassified.textContent = classifiedCount
  statUnclassified.textContent = unclassifiedCount
}

// 构建分组并渲染
function buildAndRender() {
  const allItems = [...classifiedItems, ...unclassifiedItems]
  allGroups = groupByCategory(allItems)
  updateStats()
  renderCategories(allGroups)
}

// 检查 AI 配置状态
async function checkAIConfig() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['aiProvider', 'aiApiKey'], (result) => {
      if (result.aiProvider && result.aiApiKey) {
        btnAI.disabled = false
        btnAI.title = '使用 AI 分析未分类的标签页'
        resolve(true)
      } else {
        btnAI.disabled = true
        btnAI.title = '请先在设置中配置 AI 服务'
        resolve(false)
      }
    })
  })
}

// --- 历史记录 ---

// 保存分析结果到历史
async function saveToHistory(groups, total) {
  const markdown = generateMarkdown(groups, total)
  const now = new Date()
  const record = {
    id: Date.now(),
    time: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    tabCount: total,
    markdown,
  }

  const { analysisHistory = [] } = await chrome.storage.local.get('analysisHistory')
  // 最多保留 20 条历史
  analysisHistory.unshift(record)
  if (analysisHistory.length > 20) analysisHistory.length = 20
  await chrome.storage.local.set({ analysisHistory })
}

// 渲染历史记录列表
async function renderHistory() {
  const { analysisHistory = [] } = await chrome.storage.local.get('analysisHistory')

  historyList.innerHTML = ''
  historyEmpty.hidden = analysisHistory.length > 0

  for (const record of analysisHistory) {
    const itemEl = document.createElement('div')
    itemEl.className = 'history-item'

    itemEl.innerHTML = `
      <button class="history-item__header">
        <span class="history-item__time">${record.time}</span>
        <span class="history-item__count">${record.tabCount} 个标签页</span>
      </button>
      <div class="history-item__actions">
        <button class="history-item__btn history-item__btn--copy" data-id="${record.id}">复制 Markdown</button>
        <button class="history-item__btn history-item__btn--delete" data-id="${record.id}">删除</button>
      </div>
    `

    const headerBtn = itemEl.querySelector('.history-item__header')
    headerBtn.addEventListener('click', () => {
      itemEl.classList.toggle('history-item--expanded')
    })

    const copyBtn = itemEl.querySelector('.history-item__btn--copy')
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(record.markdown)
        showToast('已复制到剪贴板')
      } catch {
        showToast('复制失败')
      }
    })

    const deleteBtn = itemEl.querySelector('.history-item__btn--delete')
    deleteBtn.addEventListener('click', async () => {
      const { analysisHistory = [] } = await chrome.storage.local.get('analysisHistory')
      const updated = analysisHistory.filter(r => r.id !== record.id)
      await chrome.storage.local.set({ analysisHistory: updated })
      renderHistory()
      showToast('已删除')
    })

    historyList.appendChild(itemEl)
  }
}

// 切换主视图和历史面板
function showHistoryPanel() {
  mainViewEls.forEach(el => { if (el) el.hidden = true })
  historyPanel.hidden = false
  renderHistory()
}

function hideHistoryPanel() {
  historyPanel.hidden = true
  mainViewEls.forEach(el => { if (el) el.hidden = false })
  // 恢复 loading 隐藏状态
  loadingEl.hidden = true
  // 如果是空状态需要恢复
  if (totalCount === 0) {
    emptyEl.hidden = false
    categoryListEl.hidden = true
  } else {
    emptyEl.hidden = true
  }
}

// --- AI 分析 ---

async function handleAIAnalyze() {
  if (unclassifiedItems.length === 0) {
    showToast('没有未分类的标签页')
    return
  }

  const originalText = btnAI.innerHTML
  btnAI.disabled = true
  btnAI.innerHTML = `<div class="loading__spinner" style="width:14px;height:14px;border-width:2px"></div> AI 分析中...`

  try {
    const config = await new Promise((resolve) => {
      chrome.storage.local.get(['aiProvider', 'aiApiKey', 'aiBaseUrl', 'aiModel'], resolve)
    })

    const aiResults = await analyzeTabs(unclassifiedItems, config)
    const mergedItems = mergeAIResults(unclassifiedItems, aiResults)

    const newClassified = mergedItems.filter(item => item.category !== '未分类')
    const stillUnclassified = mergedItems.filter(item => item.category === '未分类')

    classifiedItems = [...classifiedItems, ...newClassified]
    unclassifiedItems = stillUnclassified

    buildAndRender()

    // 保存到历史记录
    await saveToHistory(allGroups, totalCount)

    showToast(`AI 分析完成，${newClassified.length} 个标签页已归类`)
  } catch (err) {
    showToast(`AI 分析失败: ${err.message}`, 3000)
  } finally {
    btnAI.disabled = false
    btnAI.innerHTML = originalText
    await checkAIConfig()
  }
}

// --- 初始化 ---

async function init() {
  loadingEl.hidden = false
  categoryListEl.innerHTML = ''
  emptyEl.hidden = true

  try {
    const tabs = await chrome.tabs.query({})
    const result = classifyTabs(tabs)
    classifiedItems = result.classified
    unclassifiedItems = result.unclassified

    loadingEl.hidden = true

    if (classifiedItems.length === 0 && unclassifiedItems.length === 0) {
      emptyEl.hidden = false
      return
    }

    buildAndRender()

    const firstCategory = categoryListEl.querySelector('.category')
    if (firstCategory) {
      firstCategory.classList.add('category--expanded')
    }

    await checkAIConfig()
  } catch (err) {
    loadingEl.hidden = true
    showToast(`获取标签页失败: ${err.message}`, 3000)
  }
}

// --- 事件绑定 ---

btnSettings.addEventListener('click', () => {
  chrome.runtime.openOptionsPage()
})

btnPopout.addEventListener('click', () => {
  chrome.windows.create({
    url: chrome.runtime.getURL('popup/popup.html?windowed=1'),
    type: 'popup',
    width: 460,
    height: 620,
  })
  window.close()
})

btnHistory.addEventListener('click', showHistoryPanel)
btnHistoryBack.addEventListener('click', hideHistoryPanel)

btnCopy.addEventListener('click', async () => {
  const md = generateMarkdown(allGroups, totalCount)
  try {
    await copyMarkdown(md)
    showToast('已复制到剪贴板')
  } catch (err) {
    showToast('复制失败，请重试')
  }
})

btnDownload.addEventListener('click', () => {
  const md = generateMarkdown(allGroups, totalCount)
  downloadMarkdown(md)
  showToast('文件已下载')
})

btnAI.addEventListener('click', handleAIAnalyze)

// 启动
init()
