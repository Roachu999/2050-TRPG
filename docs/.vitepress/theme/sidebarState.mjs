/**
 * 侧边栏折叠状态持久化（localStorage）
 * ---------------------------------------------------------------------------
 * 首页（CollageHome）与条目式文档页（CollageDoc）共用同一份折叠状态：
 * 在任一页面折叠/展开分组后，切到其它页面仍保持。
 *
 * SSR 阶段没有 localStorage，读取返回 {}；组件应在客户端钩子里再应用
 * （见 applySavedSidebarState），避免水合不一致。
 */

export const SIDEBAR_GROUPS_KEY = '2050-trpg:collage:sidebar-groups'

/** 读取已保存的折叠状态；解析失败或存储不可用时返回空对象 */
export function readSidebarGroups() {
  if (typeof window === 'undefined' || !window.localStorage) return {}
  try {
    const raw = window.localStorage.getItem(SIDEBAR_GROUPS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (err) {
    return {}
  }
}

/** 保存折叠状态（只保存布尔值；隐私模式等异常情况静默忽略） */
export function saveSidebarGroups(state) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    const plain = {}
    Object.keys(state || {}).forEach((key) => {
      if (typeof state[key] === 'boolean') plain[key] = state[key]
    })
    window.localStorage.setItem(SIDEBAR_GROUPS_KEY, JSON.stringify(plain))
  } catch (err) {
    /* 存储被禁用或超出配额时忽略 */
  }
}

/** 把已保存的状态合并进默认状态（只接受布尔值，未知键忽略） */
export function mergeSidebarGroups(defaults, saved) {
  const out = { ...defaults }
  const source = saved && typeof saved === 'object' ? saved : {}
  Object.keys(out).forEach((key) => {
    if (typeof source[key] === 'boolean') out[key] = source[key]
  })
  return out
}
