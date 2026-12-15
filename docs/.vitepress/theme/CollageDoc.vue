<script setup>
/**
 * 全站文档页 / 条目式亚克力拼贴版式（Entry-list Collage Doc）
 * ---------------------------------------------------------------------------
 * 所有非首页文档页（以及 404 页面）统一使用本版式：
 *   - 底层固定层：AcrylicBackdrop（等高线 + 雷达环 + 通信数据流）
 *   - 顶栏 + 左侧折叠目录：与首页共享 navTree.js 与 AcrylicSidebar
 *   - 正文区：把 <Content /> 按标题拆分为独立的乳白亚克力条目卡
 *   - 增强：卡片快速跳转栏、宽表格横向滚动容器、上下篇翻页、404 档案卡
 */
import { computed, nextTick, ref } from 'vue'
import { onContentUpdated, useData, withBase } from 'vitepress'
import AcrylicBackdrop from './AcrylicBackdrop.vue'
import AcrylicSidebar from './AcrylicSidebar.vue'
import BrandLogo from './BrandLogo.vue'
import { TOP_NAV, flattenNavTree } from './navTree.js'
import { buildEntries, normalizeHeadingText, resolveContentNodes } from './entrySplit.mjs'

const { page, frontmatter } = useData()

const isNotFound = computed(() => Boolean(page.value.isNotFound))

/* 当前页路径，用于高亮侧边栏与计算上下篇 */
const currentPath = computed(() => {
  if (isNotFound.value) return ''
  const rel = page.value.relativePath || ''
  let path = '/' + rel.replace(/\.md$/, '')
  if (path.endsWith('/index')) path = path.slice(0, -'/index'.length) || '/'
  return path
})

const flatNav = flattenNavTree()

const navIndex = computed(() => flatNav.findIndex((item) => item.link === currentPath.value))
const currentSection = computed(() =>
  navIndex.value >= 0 ? flatNav[navIndex.value].section : '规则档案'
)
const prevPage = computed(() => (navIndex.value > 0 ? flatNav[navIndex.value - 1] : null))
const nextPage = computed(() =>
  navIndex.value >= 0 && navIndex.value < flatNav.length - 1 ? flatNav[navIndex.value + 1] : null
)

const pageTitle = computed(() => {
  if (isNotFound.value) return '404 // 档案未找到'
  return page.value.title || frontmatter.value.title || '2050 TRPG'
})

/* ===========================================================================
   正文拆卡（一张卡片一个条目）+ 页内快捷跳转索引
   =========================================================================== */
const entryListRef = ref(null)
const entryCount = ref(0)
const quickLinks = ref([])

function buildPlaceholder() {
  const wrap = document.createElement('div')
  wrap.className = 'entry-placeholder'
  const mark = document.createElement('span')
  mark.className = 'entry-placeholder-mark'
  mark.textContent = '[-w-占位符]'
  const hint = document.createElement('span')
  hint.className = 'entry-placeholder-hint'
  hint.textContent = 'CONTENT PENDING // 施工中'
  wrap.appendChild(mark)
  wrap.appendChild(hint)
  return wrap
}

function buildLevelTitle(level) {
  const title = document.createElement('h2')
  title.className = 'entry-level-title'
  title.id = `level-${level}`
  title.textContent = `${level}级`
  return title
}

/** 宽表格套一层横向滚动容器，避免窄屏撑破亚克力卡片 */
function wrapTables(card) {
  const tables = card.querySelectorAll('table')
  tables.forEach((table) => {
    if (table.parentElement && table.parentElement.classList.contains('entry-table-wrap')) return
    const wrapper = document.createElement('div')
    wrapper.className = 'entry-table-wrap'
    table.parentNode.insertBefore(wrapper, table)
    wrapper.appendChild(table)
  })
}

/** 提取卡片的简短跳转标签（用于页内快捷跳转条） */
function extractJumpLabel(entry, index) {
  if (entry.level != null) return `${entry.level}级`
  if (index === 0) return '概览'
  const first = entry.nodes && entry.nodes[0]
  if (!first) return `条目 ${index + 1}`
  const raw = normalizeHeadingText(first.textContent)
  if (!raw) return `条目 ${index + 1}`
  // 去掉括号副标题，保持胶囊简洁
  const compact = raw.replace(/[（(].*?[）)]/g, '').replace(/——.*$/, '').trim()
  return (compact || raw).slice(0, 12)
}

function scrollToCard(id) {
  if (typeof document === 'undefined') return
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function buildHeroIllustDom() {
  const fm = frontmatter.value || {}
  const rawSrc = typeof fm.illust === 'string' ? fm.illust.trim() : ''
  const wantPlaceholder = Boolean(fm.illustPlaceholder)
  if (!rawSrc && !wantPlaceholder) return null

  const layout = fm.illustLayout || (Number(fm.levels) > 0 ? 'side' : 'banner')
  const ratio = fm.illustRatio || (layout === 'side' ? '3 / 4' : '21 / 9')
  const caption = fm.illustCaption || ''
  const code = fm.illustCode || (layout === 'side' ? 'PORTRAIT // 立绘档案' : 'SCENE // 视觉档案')
  const resolved = rawSrc
    ? /^(https?:)?\/\//i.test(rawSrc) || rawSrc.startsWith('data:')
      ? rawSrc
      : withBase(rawSrc.startsWith('/') ? rawSrc : '/' + rawSrc)
    : ''

  const fig = document.createElement('figure')
  fig.className = `acrylic-illust entry-front-illust entry-front-illust--${layout}`
  if (!resolved) fig.className += ' is-placeholder'

  const vp = document.createElement('div')
  vp.className = 'acrylic-illust-viewport'
  vp.style.aspectRatio = ratio

  ;['tl', 'tr', 'bl', 'br'].forEach((c) => {
    const r = document.createElement('span')
    r.className = `illust-reticle reticle-${c}`
    vp.appendChild(r)
  })

  const renderEmpty = (missingPath) => {
    const empty = document.createElement('div')
    empty.className = 'acrylic-illust-empty'
    const label = document.createElement('span')
    label.className = 'illust-empty-code'
    label.textContent = 'ARTWORK SLOT // 插图接口预留'
    empty.appendChild(label)
    if (missingPath) {
      const hint = document.createElement('span')
      hint.className = 'illust-empty-path'
      hint.textContent = `待放入: public${missingPath.startsWith('/') ? missingPath : '/' + missingPath}`
      empty.appendChild(hint)
    }
    vp.appendChild(empty)
  }

  if (resolved) {
    const img = document.createElement('img')
    img.src = resolved
    img.alt = fm.illustAlt || caption || pageTitle.value
    img.loading = 'lazy'
    img.addEventListener('error', () => {
      img.remove()
      fig.classList.add('is-placeholder')
      renderEmpty(rawSrc)
    })
    vp.appendChild(img)
  } else {
    renderEmpty('')
  }

  fig.appendChild(vp)

  const cap = document.createElement('figcaption')
  cap.className = 'acrylic-illust-caption'
  const codeEl = document.createElement('span')
  codeEl.className = 'illust-code'
  codeEl.textContent = code
  cap.appendChild(codeEl)
  if (caption) {
    const textEl = document.createElement('span')
    textEl.className = 'illust-text'
    textEl.textContent = caption
    cap.appendChild(textEl)
  }
  fig.appendChild(cap)

  return { fig, layout }
}

function splitIntoEntries() {
  if (isNotFound.value) return
  const root = entryListRef.value
  if (!root) return
  if (root.querySelector('.entry-card')) return

  const nodes = resolveContentNodes(root)
  if (!nodes.length || !nodes.some((node) => /^H[1-4]$/.test(node.tagName))) return

  const ordered = buildEntries(nodes, Number(frontmatter.value.levels) || 0)
  const frag = document.createDocumentFragment()
  const jumps = []

  ordered.forEach((entry, index) => {
    const card = document.createElement('article')
    const cardId = entry.level != null ? `entry-lv-${entry.level}` : `entry-${index + 1}`
    card.id = cardId
    card.className = 'acrylic-card entry-card'
    if (index === 0) card.className += ' entry-hero-card'
    if (entry.level != null) card.className += ' entry-level-card'
    if (entry.placeholder) card.className += ' entry-card-empty'

    ;['tl', 'tr', 'bl', 'br'].forEach((corner) => {
      const mark = document.createElement('span')
      mark.className = 'corner-mark corner-' + corner
      card.appendChild(mark)
    })

    const head = document.createElement('div')
    head.className = 'entry-head'
    const num = document.createElement('span')
    num.className = 'entry-num'
    num.textContent = String(index + 1).padStart(2, '0')
    const tag = document.createElement('span')
    tag.className = 'entry-tag'
    if (entry.placeholder) {
      tag.textContent = `LEVEL ${String(entry.level).padStart(2, '0')} // PENDING`
    } else if (entry.level != null) {
      tag.textContent = `LEVEL ${String(entry.level).padStart(2, '0')}`
    } else if (index === 0) {
      tag.textContent = 'DOSSIER // 档案总览'
    } else {
      tag.textContent = 'SECTION // 条目章节'
    }
    head.appendChild(num)
    head.appendChild(tag)
    card.appendChild(head)

    if (entry.placeholder) {
      card.appendChild(buildLevelTitle(entry.level))
      card.appendChild(buildPlaceholder())
    } else if (index === 0) {
      const heroIllust = buildHeroIllustDom()
      if (heroIllust && heroIllust.layout === 'side') {
        const splitWrap = document.createElement('div')
        splitWrap.className = 'entry-hero-split'
        const bodyCol = document.createElement('div')
        bodyCol.className = 'entry-hero-body'
        entry.nodes.forEach((node) => bodyCol.appendChild(node))
        if (entry.needsPlaceholder) bodyCol.appendChild(buildPlaceholder())
        splitWrap.appendChild(bodyCol)
        splitWrap.appendChild(heroIllust.fig)
        card.appendChild(splitWrap)
      } else {
        entry.nodes.forEach((node, nIdx) => {
          card.appendChild(node)
          if (heroIllust && heroIllust.layout === 'banner' && nIdx === 0 && node.tagName === 'H1') {
            card.appendChild(heroIllust.fig)
          }
        })
        if (heroIllust && heroIllust.layout === 'banner' && !heroIllust.fig.parentNode) {
          card.appendChild(heroIllust.fig)
        }
        if (entry.needsPlaceholder) card.appendChild(buildPlaceholder())
      }
      wrapTables(card)
    } else {
      entry.nodes.forEach((node) => card.appendChild(node))
      if (entry.needsPlaceholder) card.appendChild(buildPlaceholder())
      wrapTables(card)
    }

    jumps.push({
      id: cardId,
      num: String(index + 1).padStart(2, '0'),
      label: extractJumpLabel(entry, index),
      placeholder: Boolean(entry.placeholder)
    })

    frag.appendChild(card)
  })

  root.replaceChildren(frag)
  entryCount.value = ordered.length
  quickLinks.value = jumps

  // 若 URL 带有锚点，拆卡后再对齐滚动位置
  if (typeof window !== 'undefined' && window.location.hash) {
    const targetId = decodeURIComponent(window.location.hash.slice(1))
    const targetEl = document.getElementById(targetId)
    if (targetEl) targetEl.scrollIntoView({ block: 'start' })
  }
}

onContentUpdated(() => {
  nextTick(splitIntoEntries)
})
</script>

<template>
  <div class="collage-root">
    <AcrylicBackdrop />

    <header class="vp-nav">
      <BrandLogo />

      <div class="vp-nav-right">
        <nav class="vp-nav-links" aria-label="顶部导航">
          <a
            v-for="item in TOP_NAV"
            :key="item.link"
            :href="withBase(item.link)"
            :class="{ 'is-active': currentPath === item.link }"
          >{{ item.text }}</a>
        </nav>
        <span class="doc-view-tag">{{ isNotFound ? 'ERR // 404' : 'DOC // ENTRY LIST' }}</span>
      </div>
    </header>

    <main class="stage-shell">
      <AcrylicSidebar :current-path="currentPath" />

      <div class="stage-container doc-stage">
        <div class="stage-statusbar">
          <div class="status-left">
            <span class="status-dot"></span>
            <span>
              <span class="status-section">{{ currentSection }}</span>
              <span class="status-sep"> / </span>
              <strong>{{ pageTitle }}</strong>
            </span>
          </div>
          <div class="status-right">
            <span v-if="entryCount">{{ entryCount }} ENTRIES</span>
            <span>LAYOUT: ACRYLIC_DOSSIER</span>
          </div>
        </div>

        <!-- 404 亚克力档案卡 -->
        <article v-if="isNotFound" class="acrylic-card entry-card entry-hero-card entry-404-card">
          <span class="corner-mark corner-tl"></span>
          <span class="corner-mark corner-tr"></span>
          <span class="corner-mark corner-bl"></span>
          <span class="corner-mark corner-br"></span>

          <div class="entry-head">
            <span class="entry-num">404</span>
            <span class="entry-tag">SIGNAL LOST // ARCHIVE NOT FOUND</span>
          </div>

          <h1>档案未找到</h1>
          <p>
            你访问的页面可能已被移动、重命名，或仍处于「帷幕」之下尚未解禁。
            请从左侧目录重新选择条目，或返回主档案台。
          </p>
          <div class="hero-actions" style="margin-top: 16px;">
            <a :href="withBase('/')" class="vp-btn-primary">
              <span>返回首页工作台</span>
              <span>→</span>
            </a>
            <a :href="withBase('/core/rules')" class="vp-btn-secondary">
              <span>前往核心系统</span>
            </a>
          </div>
        </article>

        <template v-else>
          <!-- 页内快速跳转条（条目 ≥ 3 时显示） -->
          <nav
            v-if="quickLinks.length >= 3"
            class="entry-jump-bar"
            aria-label="页内条目跳转"
          >
            <span class="jump-prefix">JUMP //</span>
            <button
              v-for="item in quickLinks"
              :key="item.id"
              type="button"
              class="jump-chip"
              :class="{ 'is-empty': item.placeholder }"
              @click="scrollToCard(item.id)"
            >
              <span class="jump-num">{{ item.num }}</span>
              <span>{{ item.label }}</span>
            </button>
          </nav>

          <div class="entry-list" ref="entryListRef">
            <Content />
          </div>

          <!-- 底部上下篇翻页卡 -->
          <nav v-if="prevPage || nextPage" class="doc-pager" aria-label="上下篇导航">
            <a
              v-if="prevPage"
              :href="withBase(prevPage.link)"
              class="acrylic-card pager-card pager-prev"
            >
              <span class="pager-dir">← PREV // 上一篇</span>
              <span class="pager-title">{{ prevPage.text }}</span>
            </a>
            <div v-else class="pager-spacer"></div>

            <a
              v-if="nextPage"
              :href="withBase(nextPage.link)"
              class="acrylic-card pager-card pager-next"
            >
              <span class="pager-dir">NEXT // 下一篇 →</span>
              <span class="pager-title">{{ nextPage.text }}</span>
            </a>
            <div v-else class="pager-spacer"></div>
          </nav>
        </template>
      </div>
    </main>
  </div>
</template>
