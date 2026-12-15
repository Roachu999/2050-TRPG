import { defineConfig } from 'vitepress'

const SITE_HOST = 'https://roachu999.github.io'
const SITE_BASE = '/2050-TRPG/'

export default defineConfig({
  // GitHub Pages 子路径部署（https://<user>.github.io/2050-TRPG/）
  base: SITE_BASE,
  lang: 'zh-CN',
  appearance: false,
  srcExclude: ['public/**'],
  title: '2050 TRPG 规则不全书',
  description: '都市奇幻 TRPG 规则框架 —— 双等级系统（生物 10 级 + 职业 10 级）共同构建 20 级角色',

  // 自动生成 sitemap.xml（构建后位于 /2050-TRPG/sitemap.xml）
  sitemap: {
    hostname: `${SITE_HOST}${SITE_BASE}`
  },

  head: [
    // Google Search Console HTML 标记验证预留位（拿到 content 后取消注释即可）：
    // ['meta', { name: 'google-site-verification', content: '你的验证码' }]
  ],

  // 为每个页面注入 canonical 规范链接与基础 Open Graph 元信息
  transformHead({ pageData, siteData }) {
    if (pageData.isNotFound) return
    const rel = pageData.relativePath.replace(/(?:(^|\/)index)?\.md$/, (_, slash) => (slash ? '/' : ''))
    const pagePath = rel ? `${rel}.html` : ''
    const canonicalUrl = `${SITE_HOST}${SITE_BASE}${pagePath.replace(/\.html\.html$/, '.html')}`
    const title = pageData.title ? `${pageData.title} | ${siteData.title}` : siteData.title
    const description = pageData.frontmatter?.description || pageData.description || siteData.description

    return [
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:locale', content: 'zh_CN' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: canonicalUrl }]
    ]
  },

  vite: {
    server: {
      watch: {
        ignored: [
          /\.tmpdir[\\/]/, // 原子保存的临时目录，如 .Hero.md.<pid>.<uuid>.tmpdir
          /\.tmp$/,
          (p) => {
            const norm = String(p).replace(/\\/g, '/')
            if (!/\.[^/]+$/.test(norm)) return false // 目录仍需监视（递归遍历）
            return !/\.(md|mdx|vue|js|cjs|mjs|ts|tsx|jsx|css|scss|sass|less|html|json|ya?ml|txt|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|eot)$/i.test(norm)
          }
        ]
      }
    }
  }
})
