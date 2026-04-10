import { matchRule } from './rules.js'

// 从页面标题生成简短摘要
function generateSummary(title) {
  if (!title) return ''
  // 去掉常见的网站后缀
  const cleaned = title
    .replace(/\s*[-|–—·]\s*(GitHub|知乎|哔哩哔哩|YouTube|掘金|微博|百度|Google).*$/i, '')
    .replace(/\s*[-|–—]\s*[^-|–—]+$/, '')
    .trim()
  // 截断到 30 个字符
  return cleaned.length > 30 ? cleaned.slice(0, 30) + '...' : cleaned
}

// 对 tab 列表进行规则分类
export function classifyTabs(tabs) {
  const classified = []
  const unclassified = []

  for (const tab of tabs) {
    // 跳过 chrome:// 等内部页面
    if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('about:')) {
      continue
    }

    const category = matchRule(tab.url)
    const item = {
      title: tab.title || '无标题',
      url: tab.url,
      summary: generateSummary(tab.title),
      favIconUrl: tab.favIconUrl || '',
      windowId: tab.windowId,
    }

    if (category) {
      item.category = category
      classified.push(item)
    } else {
      item.category = '未分类'
      unclassified.push(item)
    }
  }

  return { classified, unclassified }
}

// 将分类结果按类别分组
export function groupByCategory(items) {
  const groups = {}
  for (const item of items) {
    if (!groups[item.category]) {
      groups[item.category] = []
    }
    groups[item.category].push(item)
  }
  return groups
}

// 合并 AI 分析结果到分类数据
export function mergeAIResults(unclassifiedItems, aiResults) {
  const merged = []
  for (let i = 0; i < unclassifiedItems.length; i++) {
    const item = { ...unclassifiedItems[i] }
    const aiResult = aiResults[i]
    if (aiResult) {
      item.category = aiResult.category || '未分类'
      item.summary = aiResult.summary || item.summary
    }
    merged.push(item)
  }
  return merged
}
