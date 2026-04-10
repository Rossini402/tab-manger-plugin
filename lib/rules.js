// 域名-分类规则映射表
// 匹配逻辑：检查 tab URL 的 hostname 是否包含 pattern
export const RULES = [
  // 开发
  { pattern: 'github.com', category: '开发' },
  { pattern: 'gitlab.com', category: '开发' },
  { pattern: 'bitbucket.org', category: '开发' },
  { pattern: 'npmjs.com', category: '开发' },
  { pattern: 'pypi.org', category: '开发' },
  { pattern: 'crates.io', category: '开发' },
  { pattern: 'hub.docker.com', category: '开发' },
  { pattern: 'vercel.com', category: '开发' },
  { pattern: 'netlify.com', category: '开发' },
  { pattern: 'railway.app', category: '开发' },
  { pattern: 'render.com', category: '开发' },
  { pattern: 'codepen.io', category: '开发' },
  { pattern: 'codesandbox.io', category: '开发' },
  { pattern: 'replit.com', category: '开发' },

  // 技术文档
  { pattern: 'developer.mozilla.org', category: '技术文档' },
  { pattern: 'devdocs.io', category: '技术文档' },
  { pattern: 'docs.python.org', category: '技术文档' },
  { pattern: 'docs.rs', category: '技术文档' },
  { pattern: 'vuejs.org', category: '技术文档' },
  { pattern: 'react.dev', category: '技术文档' },
  { pattern: 'nextjs.org', category: '技术文档' },
  { pattern: 'tailwindcss.com', category: '技术文档' },
  { pattern: 'typescriptlang.org', category: '技术文档' },

  // 技术问答/社区
  { pattern: 'stackoverflow.com', category: '技术问答' },
  { pattern: 'segmentfault.com', category: '技术问答' },
  { pattern: 'juejin.cn', category: '技术问答' },
  { pattern: 'v2ex.com', category: '技术问答' },
  { pattern: 'reddit.com', category: '技术问答' },
  { pattern: 'dev.to', category: '技术问答' },
  { pattern: 'hashnode.com', category: '技术问答' },

  // 视频
  { pattern: 'bilibili.com', category: '视频' },
  { pattern: 'youtube.com', category: '视频' },
  { pattern: 'youku.com', category: '视频' },
  { pattern: 'iqiyi.com', category: '视频' },
  { pattern: 'douyin.com', category: '视频' },
  { pattern: 'tiktok.com', category: '视频' },
  { pattern: 'twitch.tv', category: '视频' },
  { pattern: 'vimeo.com', category: '视频' },

  // 阅读/知识
  { pattern: 'zhihu.com', category: '阅读/知识' },
  { pattern: 'medium.com', category: '阅读/知识' },
  { pattern: 'sspai.com', category: '阅读/知识' },
  { pattern: 'substack.com', category: '阅读/知识' },
  { pattern: 'wikipedia.org', category: '阅读/知识' },
  { pattern: 'mp.weixin.qq.com', category: '阅读/知识' },

  // 邮件
  { pattern: 'mail.google.com', category: '邮件' },
  { pattern: 'outlook.live.com', category: '邮件' },
  { pattern: 'outlook.office.com', category: '邮件' },
  { pattern: 'mail.qq.com', category: '邮件' },
  { pattern: 'mail.163.com', category: '邮件' },
  { pattern: 'mail.126.com', category: '邮件' },

  // 文档/协作
  { pattern: 'docs.google.com', category: '文档/协作' },
  { pattern: 'sheets.google.com', category: '文档/协作' },
  { pattern: 'slides.google.com', category: '文档/协作' },
  { pattern: 'notion.so', category: '文档/协作' },
  { pattern: 'notion.site', category: '文档/协作' },
  { pattern: 'feishu.cn', category: '文档/协作' },
  { pattern: 'yuque.com', category: '文档/协作' },
  { pattern: 'airtable.com', category: '文档/协作' },
  { pattern: 'figma.com', category: '文档/协作' },
  { pattern: 'miro.com', category: '文档/协作' },
  { pattern: 'confluence.com', category: '文档/协作' },

  // 社交媒体
  { pattern: 'twitter.com', category: '社交媒体' },
  { pattern: 'x.com', category: '社交媒体' },
  { pattern: 'weibo.com', category: '社交媒体' },
  { pattern: 'instagram.com', category: '社交媒体' },
  { pattern: 'facebook.com', category: '社交媒体' },
  { pattern: 'linkedin.com', category: '社交媒体' },
  { pattern: 'threads.net', category: '社交媒体' },

  // 购物
  { pattern: 'taobao.com', category: '购物' },
  { pattern: 'tmall.com', category: '购物' },
  { pattern: 'jd.com', category: '购物' },
  { pattern: 'amazon.com', category: '购物' },
  { pattern: 'amazon.co.jp', category: '购物' },
  { pattern: 'pinduoduo.com', category: '购物' },
  { pattern: 'shopee.com', category: '购物' },

  // 搜索
  { pattern: 'google.com/search', category: '搜索', matchUrl: true },
  { pattern: 'baidu.com/s', category: '搜索', matchUrl: true },
  { pattern: 'bing.com/search', category: '搜索', matchUrl: true },
  { pattern: 'duckduckgo.com', category: '搜索' },

  // AI 工具
  { pattern: 'chat.openai.com', category: 'AI 工具' },
  { pattern: 'chatgpt.com', category: 'AI 工具' },
  { pattern: 'claude.ai', category: 'AI 工具' },
  { pattern: 'gemini.google.com', category: 'AI 工具' },
  { pattern: 'poe.com', category: 'AI 工具' },
  { pattern: 'perplexity.ai', category: 'AI 工具' },
  { pattern: 'huggingface.co', category: 'AI 工具' },

  // 音乐
  { pattern: 'music.163.com', category: '音乐' },
  { pattern: 'spotify.com', category: '音乐' },
  { pattern: 'music.apple.com', category: '音乐' },
  { pattern: 'y.qq.com', category: '音乐' },

  // 新闻
  { pattern: 'news.ycombinator.com', category: '新闻' },
  { pattern: 'bbc.com', category: '新闻' },
  { pattern: 'cnn.com', category: '新闻' },
  { pattern: 'thepaper.cn', category: '新闻' },
  { pattern: 'toutiao.com', category: '新闻' },
  { pattern: 'xinhuanet.com', category: '新闻' },
]

// 根据 URL 匹配分类规则
export function matchRule(url) {
  try {
    const urlObj = new URL(url)
    const hostname = urlObj.hostname
    const fullUrl = urlObj.hostname + urlObj.pathname

    for (const rule of RULES) {
      if (rule.matchUrl) {
        // 匹配完整 URL 路径
        if (fullUrl.includes(rule.pattern)) {
          return rule.category
        }
      } else {
        // 匹配 hostname
        if (hostname.includes(rule.pattern) || hostname.endsWith('.' + rule.pattern)) {
          return rule.category
        }
      }
    }
  } catch (e) {
    // chrome:// 等特殊 URL 解析失败时忽略
  }
  return null
}
