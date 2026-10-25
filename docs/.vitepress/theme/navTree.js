/**
 * 站点目录树（单一数据源）
 * ---------------------------------------------------------------------------
 * 同时供三处使用：
 *   1. 首页折叠目录侧边栏（CollageHome.vue）
 *   2. 子页面条目式版式的侧边栏（CollageDoc.vue）
 *   3. 未来可能新增的其它亚克力版式
 * 结构需与 docs/.vitepress/config.mjs 的 sidebar 保持一致（改这里时同步 config.mjs）。
 *
 * 节点字段：
 *   text     显示文案
 *   link     站内路径（交给 withBase() 拼 base）
 *   key      折叠状态键（仅分组/嵌套分组需要，须唯一）
 *   open     默认展开（缺省视为展开）
 *   items    子条目
 */
export const NAV_TREE = [
  { text: '引言', link: '/intro' },
  { text: '真相：帷幕之下', link: '/truth' },
  {
    text: '📖 核心系统',
    key: 'core',
    open: true,
    items: [
      { text: '规则 (早期测试)', link: '/core/rules' },
      { text: '影响度与破坏力', link: '/core/influence' },
      { text: '动作系统', link: '/core/actions' },
      {
        text: '绝技 (Maneuvers)',
        link: '/core/maneuvers',
        key: 'maneuvers',
        open: true,
        items: [
          { text: '通用绝技', link: '/core/maneuvers/general' },
          { text: '格斗家绝技', link: '/core/maneuvers/fighter' },
          { text: '枪手绝技', link: '/core/maneuvers/gunslinger' }
        ]
      },
      { text: '类型系统', link: '/core/types' },
      { text: '检定与动作轮', link: '/core/mechanics' },
      { text: '属性系统', link: '/core/attributes' }
    ]
  },
  {
    text: '🧬 种族 (Bio 1-10)',
    key: 'race',
    open: true,
    items: [
      { text: '人类', link: '/characters/human' },
      { text: '精灵（Animus）', link: '/characters/animism' },
      { text: '半神 (Demigod)', link: '/characters/demigod' },
      { text: '人形 (Android)', link: '/characters/android' },
      { text: '第二类恶魔 (Type-II Demon)', link: '/characters/demon' },
      {
        text: '变体种族',
        link: '/characters/ancestries',
        key: 'ancestries',
        open: false,
        items: [
          { text: '银之臂（Airgetlám）', link: '/characters/airgetlam' },
          { text: '晋升恶魔（Ascended Demon）', link: '/characters/ascended-demon' }
        ]
      }
    ]
  },
  {
    text: '⚔️ 职业 (Class 1-10)',
    key: 'classes',
    open: true,
    items: [
      { text: '英雄（Hero）', link: '/classes/hero' },
      { text: '格斗家（Fighter）', link: '/classes/fighter' },
      { text: '灵修士（Esotericist）', link: '/classes/occultist' },
      { text: '机装（Armiger）', link: '/classes/armiger' },
      {
        text: '施法者 (Casters)',
        link: '/classes/casters',
        key: 'casters',
        open: true,
        items: [
          { text: '法师 (Mage)', link: '/classes/mage' },
          { text: '术士 (Sorcerer)', link: '/classes/sorcerer' },
          { text: '超能力者 (Psion)', link: '/classes/psion' },
          { text: '现实扭曲者 (Reality Warper)', link: '/classes/reality-warper' }
        ]
      },
      { text: '特殊职业规划 [WIP]', link: '/classes/roadmap' }
    ]
  },
  {
    text: '🌐 世界观与势力 [WIP]',
    key: 'lore',
    open: false,
    items: [{ text: '组织阵营概览', link: '/lore/factions' }]
  },
  { text: '开发日志', link: '/dev-log' }
]
