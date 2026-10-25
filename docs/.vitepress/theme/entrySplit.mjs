/**
 * 条目拆分算法（纯函数，无 DOM 依赖，便于单测）
 * ---------------------------------------------------------------------------
 * 输入统一为「节点描述」数组：{ tagName: 'H2', textContent: '核心能力' }
 * 输出为卡片序列：
 *   { level: null,  nodes: [...] }                      普通卡片（导语 / 章节）
 *   { level: n,     nodes: [...] }                      等级卡片（1级、2级…）
 *   { level: n,     nodes: [...], needsPlaceholder }    有标题无正文的等级卡（补占位）
 *   { level: n,     placeholder: true }                 缺失等级（整卡占位）
 *
 * 等级模式由页面 frontmatter 的 `levels: N` 开启：
 *   首张卡 = 页面标题 + 导语；之后按 1..N 级逐个成卡，缺内容的等级自动补占位卡。
 *   等级之前的纯标题（如 `## 核心能力` 这种伞形标题）在等级模式下省略。
 */

/** 结构标题：h2 / h3 视为新条目的起点（h4 及以下保留为条目内小标题） */
export const STRUCT_TAG = /^H[23]$/
/** 等级标题：「1级」「10级」 */
export const LEVEL_RE = /^(\d+)\s*级$/

/** 标题纯文本：去掉空白与零宽字符（VitePress 标题里的锚点会带一个 U+200B） */
export function normalizeHeadingText(text) {
  return String(text || '').replace(/[\s\u200B-\u200D\uFEFF]+/g, '')
}

export function isLevelHeading(node) {
  if (!node || !/^H[2-4]$/.test(node.tagName)) return false
  return LEVEL_RE.test(normalizeHeadingText(node.textContent))
}

export function isEntryStart(node) {
  return STRUCT_TAG.test(node.tagName) || isLevelHeading(node)
}

/** 只有标题、没有正文的条目（例如 `## 核心能力` 这种伞形标题） */
export function isHeadingOnly(group) {
  return group.nodes.length === 1
}

export function groupNodes(nodes) {
  const groups = []
  let bucket = { nodes: [] }
  nodes.forEach((node) => {
    if (isEntryStart(node)) {
      groups.push(bucket)
      bucket = { nodes: [node] }
    } else {
      bucket.nodes.push(node)
    }
  })
  groups.push(bucket)
  return groups.filter((group) => group.nodes.length > 0)
}

export function toEntries(groups) {
  return groups.map((group) => {
    const first = group.nodes[0]
    const match = isLevelHeading(first) ? LEVEL_RE.exec(normalizeHeadingText(first.textContent)) : null
    return { level: match ? Number(match[1]) : null, nodes: group.nodes }
  })
}

/**
 * 取真实内容节点：VitePress 的 <Content /> 会把整页 Markdown 渲染在一个包裹 div 里，
 * 这里剥掉这一层，返回真正的顶层节点（否则整页内容会被当成一个节点）。
 */
export function resolveContentNodes(container) {
  if (!container) return []
  let children = Array.from(container.children || [])
  // <Content /> 与 Markdown 页面组件可能各自生成一个 div 根节点，
  // 因此需要剥掉连续的单子 div 包装层，直到拿到真实 Markdown 节点。
  while (children.length === 1 && children[0].tagName === 'DIV' && children[0].children) {
    children = Array.from(children[0].children)
  }
  return children
}

/** 无等级模式：把「只有标题」的伞形标题并入下一个条目，避免空卡片 */
export function mergeHeadingOnly(entries) {
  const out = []
  let carry = []
  entries.forEach((entry) => {
    if (isHeadingOnly(entry) && entry.level == null) {
      carry.push(entry.nodes[0])
      return
    }
    out.push({
      level: entry.level,
      nodes: [...carry, ...entry.nodes],
      needsPlaceholder: entry.level != null && isHeadingOnly(entry)
    })
    carry = []
  })
  if (carry.length) out.push({ level: null, nodes: carry })
  return out
}

/** 等级模式：首卡为导语，之后 1..N 级逐个成卡，缺失等级补占位卡 */
export function composeLevelEntries(entries, levelMax) {
  const pre = []
  const levelCards = new Map()
  const tail = []
  let seenLevel = false

  entries.forEach((entry) => {
    if (entry.level != null) {
      seenLevel = true
      if (!levelCards.has(entry.level)) levelCards.set(entry.level, entry)
      else tail.push({ level: entry.level, nodes: entry.nodes })
      return
    }
    if (!seenLevel) {
      // 等级之前的条目：省略「只有标题」的伞形标题（如 `## 核心能力`）；
      // 但页面标题卡（第一张）始终保留，即使页面还没写正文
      if (!isHeadingOnly(entry) || pre.length === 0) {
        pre.push({ level: null, nodes: entry.nodes })
      }
      return
    }
    tail.push({ level: null, nodes: entry.nodes })
  })

  const ordered = pre.map((entry) => ({ ...entry }))
  const highest = Math.max(levelMax, ...Array.from(levelCards.keys()))
  for (let lv = 1; lv <= highest; lv += 1) {
    const found = levelCards.get(lv)
    if (found) {
      ordered.push({ level: lv, nodes: found.nodes, needsPlaceholder: isHeadingOnly(found) })
    } else {
      ordered.push({ level: lv, placeholder: true })
    }
  }
  tail.forEach((entry) => ordered.push(entry))
  return ordered
}

/** 统一入口：levelMax > 0 走等级模式，否则走普通条目模式 */
export function buildEntries(nodes, levelMax) {
  const entries = toEntries(groupNodes(nodes))
  return levelMax > 0 ? composeLevelEntries(entries, levelMax) : mergeHeadingOnly(entries)
}
