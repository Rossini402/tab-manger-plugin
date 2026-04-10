// 将分类分组数据生成 Markdown 文本
export function generateMarkdown(groups, totalCount) {
  const now = new Date()
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  let md = `# Tab 整理报告\n\n`
  md += `> 生成时间：${timeStr}\n`
  md += `> 总计：${totalCount} 个标签页\n\n`

  // 「未分类」放到最后
  const categoryNames = Object.keys(groups).sort((a, b) => {
    if (a === '未分类') return 1
    if (b === '未分类') return -1
    return 0
  })

  for (const category of categoryNames) {
    const items = groups[category]
    md += `## ${category} (${items.length})\n\n`
    md += `| 标题 | URL | 摘要 |\n`
    md += `|------|-----|------|\n`
    for (const item of items) {
      // 转义 Markdown 表格中的管道符
      const title = item.title.replace(/\|/g, '\\|')
      const summary = (item.summary || '').replace(/\|/g, '\\|')
      md += `| ${title} | ${item.url} | ${summary} |\n`
    }
    md += `\n`
  }

  return md
}

// 触发 Markdown 文件下载
export function downloadMarkdown(markdownText) {
  const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const now = new Date()
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const filename = `tab-report-${dateStr}.md`

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// 复制 Markdown 到剪贴板
export async function copyMarkdown(markdownText) {
  await navigator.clipboard.writeText(markdownText)
}
