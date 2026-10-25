<script setup>
/**
 * 子页面 / 条目式拼贴文档版式（Entry-list Collage Doc）
 * ---------------------------------------------------------------------------
 * 视觉语言与首页一致：等高线+雷达底层、仿 VitePress 导航、乳白亚克力材质、
 * 左侧折叠目录侧边栏。区别在于正文采用「正常的纵向列表」——
 * 每个条目（按 h2 / h3 / h4 分节）各自渲染为一张独立的亚克力拼贴卡片。
 *
 * 实现方式：正文仍然交给 VitePress 的 <Content /> 渲染（Badge、::: warning
 * 自定义容器、表格、标题锚点全部原样保留），挂载后按标题层级把内容节点
 * 移动进各张卡片。因此不依赖额外 Markdown 解析器，也不会改变原文语义。
 *
 * 启用方式：页面 frontmatter 写 `layout: collage-doc`（目前仅 docs/classes/hero.md）。
 */
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { onContentUpdated, useData, withBase } from 'vitepress'
import AcrylicBackdrop from './AcrylicBackdrop.vue'
import { NAV_TREE } from './navTree.js'
import { buildEntries, resolveContentNodes } from './entrySplit.mjs'
import { mergeSidebarGroups, readSidebarGroups, saveSidebarGroups } from './sidebarState.mjs'

const { page, frontmatter } = useData()

/* ===========================================================================
   一、折叠目录侧边栏（与首页共用 navTree.js）
   =========================================================================== */
function collectGroups(nodes, acc = {}) {
  nodes.forEach((node) => {
    if (node.items) {
      acc[node.key] = node.open !== false
      collectGroups(node.items, acc)
    }
  })
  return acc
}

const groupOpen = reactive(collectGroups(NAV_TREE))
const anyGroupOpen = computed(() => Object.values(groupOpen).some(Boolean))

/** 挂载后应用 localStorage 里保存的折叠状态（客户端才有存储，避免水合不一致） */
function applySavedSidebarState() {
  const merged = mergeSidebarGroups({ ...groupOpen }, readSidebarGroups())
  Object.keys(merged).forEach((key) => {
    groupOpen[key] = merged[key]
  })
}

function toggleGroup(key) {
  groupOpen[key] = !groupOpen[key]
  saveSidebarGroups(groupOpen)
}

function toggleAllGroups(open) {
  Object.keys(groupOpen).forEach((key) => {
    groupOpen[key] = open
  })
  saveSidebarGroups(groupOpen)
}

/* 当前页路径，用于高亮侧边栏中的当前条目 */
const currentPath = computed(() => {
  const rel = page.value.relativePath || ''
  let path = '/' + rel.replace(/\.md$/, '')
  if (path.endsWith('/index')) path = path.slice(0, -'/index'.length) || '/'
  return path
})

const pageTitle = computed(() => page.value.title || frontmatter.value.title || '')

/* ===========================================================================
   二、把 <Content /> 拆成「一张卡片一个条目」
   =========================================================================== */
const entryListRef = ref(null)
const entryCount = ref(0)

/** 占位内容：[-w-占位符] */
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

/** 缺失等级的占位标题（与正文卡片的 h2 视觉一致） */
function buildLevelTitle(level) {
  const title = document.createElement('h2')
  title.className = 'entry-level-title'
  title.textContent = `${level}级`
  return title
}

function splitIntoEntries() {
  const root = entryListRef.value
  if (!root) return
  // 已拆分过就跳过，避免重复包装（例如 HMR / 重复挂载）
  if (root.querySelector('.entry-card')) return

  // <Content /> 渲染时会包一层 div，先剥掉再按标题切分
  const nodes = resolveContentNodes(root)
  // VitePress 的 <Content /> 可能先于 Markdown DOM 完成挂载；此时不要把等级
  // 全部误判为缺失并生成永久占位卡。
  if (!nodes.length || !nodes.some((node) => /^H[1-4]$/.test(node.tagName))) return

  const ordered = buildEntries(nodes, Number(frontmatter.value.levels) || 0)
  const frag = document.createDocumentFragment()

  ordered.forEach((entry, index) => {
    const card = document.createElement('article')
    card.className = 'acrylic-card entry-card'
    if (index === 0) card.className += ' entry-hero-card'
    if (entry.placeholder) card.className += ' entry-card-empty'

    // 四角构成主义准星
    ;['tl', 'tr', 'bl', 'br'].forEach((corner) => {
      const mark = document.createElement('span')
      mark.className = 'corner-mark corner-' + corner
      card.appendChild(mark)
    })

    // 条目编号栏
    const head = document.createElement('div')
    head.className = 'entry-head'
    const num = document.createElement('span')
    num.className = 'entry-num'
    num.textContent = String(index + 1).padStart(2, '0')
    const tag = document.createElement('span')
    tag.className = 'entry-tag'
    tag.textContent = entry.placeholder
      ? 'PLACEHOLDER'
      : entry.level != null
        ? 'LEVEL'
        : index === 0
          ? 'DOSSIER'
          : 'SECTION'
    head.appendChild(num)
    head.appendChild(tag)
    card.appendChild(head)

    if (entry.placeholder) {
      card.appendChild(buildLevelTitle(entry.level))
      card.appendChild(buildPlaceholder())
    } else {
      // 原样搬运渲染好的内容节点（保留锚点 id 与组件渲染结果）
      entry.nodes.forEach((node) => card.appendChild(node))
      if (entry.needsPlaceholder) card.appendChild(buildPlaceholder())
    }

    frag.appendChild(card)
  })

  root.replaceChildren(frag)
  entryCount.value = ordered.length
}

// 折叠状态：挂载后应用一次（客户端才有 localStorage）
onMounted(() => {
  applySavedSidebarState()
})

// VitePress 在 Markdown 路由组件真正挂入 DOM 后触发此回调；用它代替 onMounted，
// 避免过早读取 <Content /> 的空包装层。
onContentUpdated(() => {
  nextTick(splitIntoEntries)
})
</script>

<template>
  <div class="collage-root">
    <AcrylicBackdrop />

    <!-- 顶部导航（与首页同款，但去掉拼贴模式开关） -->
    <header class="vp-nav">
      <div class="vp-nav-left">
        <span class="brand-badge">2050</span>
        <a class="brand-title" :href="withBase('/')" style="text-decoration: none;">2050 TRPG 规则不全书</a>
      </div>

      <div class="vp-nav-right">
        <nav class="vp-nav-links">
          <a :href="withBase('/')">首页</a>
          <a :href="withBase('/core/rules')">核心系统</a>
          <a :href="withBase('/dev-log')">开发日志</a>
        </nav>
        <span class="doc-view-tag">DOC // ENTRY LIST</span>
      </div>
    </header>

    <main class="stage-shell">
      <!-- 左侧折叠目录 -->
      <aside class="acrylic-card index-sidebar">
        <span class="corner-mark corner-tl"></span>
        <span class="corner-mark corner-tr"></span>
        <span class="corner-mark corner-bl"></span>
        <span class="corner-mark corner-br"></span>

        <div class="sidebar-head">
          <div class="sidebar-title">
            <span class="num-box">IDX</span>
            <span>ARCHIVE INDEX // 目录</span>
          </div>
          <button
            type="button"
            class="sidebar-mini-btn"
            :title="anyGroupOpen ? '收起所有分组' : '展开所有分组'"
            @click="toggleAllGroups(!anyGroupOpen)"
          >
            {{ anyGroupOpen ? '全部收起' : '全部展开' }}
          </button>
        </div>

        <nav class="sidebar-nav" aria-label="站点目录">
          <ul class="sidebar-list">
            <template v-for="node in NAV_TREE" :key="node.text">
              <li v-if="!node.items">
                <a
                  class="sidebar-link sidebar-link-top"
                  :class="{ 'is-active': currentPath === node.link }"
                  :href="withBase(node.link)"
                >{{ node.text }}</a>
              </li>

              <li v-else class="sidebar-group">
                <button
                  type="button"
                  class="sidebar-group-head"
                  :aria-expanded="String(!!groupOpen[node.key])"
                  @click="toggleGroup(node.key)"
                >
                  <span class="chev" :class="{ open: groupOpen[node.key] }">▸</span>
                  <span class="sidebar-group-text">{{ node.text }}</span>
                </button>

                <div class="sidebar-collapse" :class="{ open: groupOpen[node.key] }">
                  <div class="sidebar-collapse-inner">
                    <ul class="sidebar-sublist">
                      <template v-for="item in node.items" :key="item.text">
                        <li v-if="!item.items">
                          <a
                            class="sidebar-link"
                            :class="{ 'is-active': currentPath === item.link }"
                            :href="withBase(item.link)"
                          >{{ item.text }}</a>
                        </li>

                        <li v-else class="sidebar-nested">
                          <div class="sidebar-nested-row">
                            <a
                              v-if="item.link"
                              class="sidebar-link"
                              :class="{ 'is-active': currentPath === item.link }"
                              :href="withBase(item.link)"
                            >{{ item.text }}</a>
                            <span v-else class="sidebar-link">{{ item.text }}</span>
                            <button
                              type="button"
                              class="chev-btn"
                              :aria-expanded="String(!!groupOpen[item.key])"
                              @click="toggleGroup(item.key)"
                            >
                              <span class="chev" :class="{ open: groupOpen[item.key] }">▸</span>
                            </button>
                          </div>

                          <div class="sidebar-collapse" :class="{ open: groupOpen[item.key] }">
                            <div class="sidebar-collapse-inner">
                              <ul class="sidebar-sublist sidebar-sublist-2">
                                <li v-for="leaf in item.items" :key="leaf.text">
                                  <a
                                    class="sidebar-link"
                                    :class="{ 'is-active': currentPath === leaf.link }"
                                    :href="withBase(leaf.link)"
                                  >{{ leaf.text }}</a>
                                </li>
                              </ul>
                              <div v-if="!item.items.length" class="sidebar-empty">STANDBY // 暂无子项</div>
                            </div>
                          </div>
                        </li>
                      </template>
                    </ul>
                  </div>
                </div>
              </li>
            </template>
          </ul>
        </nav>
      </aside>

      <!-- 正文区：正常纵向列表，每个条目一张独立拼贴卡 -->
      <div class="stage-container doc-stage">
        <div class="stage-statusbar">
          <div class="status-left">
            <span class="status-dot"></span>
            <span><strong>{{ pageTitle }}</strong> // 条目列表</span>
          </div>
          <div class="status-right">
            <span v-if="entryCount">{{ entryCount }} ENTRIES</span>
            <span>LAYOUT: ENTRY_COLLAGE</span>
          </div>
        </div>

        <div class="entry-list" ref="entryListRef">
          <Content />
        </div>
      </div>
    </main>
  </div>
</template>
