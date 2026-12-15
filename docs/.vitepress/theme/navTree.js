/**
 * 站点导航单一数据源（按标准 TRPG 核心规则书阅读动线编排）
 * ---------------------------------------------------------------------------
 * 动线顺序：
 *   卷首导读（引言 / 真相）
 *   → 核心系统（规则总纲 → 属性 → 技能 → 类型 → 检定与动作轮 → 动作 → 绝技 → 资产与支出 → 影响度与破坏力）
 *   → 种族 Bio 1-10（种族总览 → 7 大主种族 → 变体种族）
 *   → 职业 Class 1-10（职业总览 → 8 大武职/专职 → 四系施法者 → 特殊职业规划）
 *   → 世界观与势力（特区的地理 → 异界 → 组织阵营概览）
 *   → 开发日志
 */
export const TOP_NAV = [
  { text: '首页', link: '/' },
  { text: '卷首引言', link: '/intro' },
  { text: '核心系统', link: '/core/rules' },
  { text: '种族总览', link: '/characters/bio-rules' },
  { text: '职业总览', link: '/classes/overview' },
  { text: '开发日志', link: '/dev-log' }
]

export const NAV_TREE = [
  { text: '引言：帷幕之下', link: '/intro' },
  { text: '真相：企业与特区政府', link: '/truth' },
  {
    text: '核心系统',
    icon: 'core',
    key: 'core',
    open: true,
    items: [
      { text: '规则总纲（早期测试）', link: '/core/rules' },
      { text: '属性系统', link: '/core/attributes' },
      { text: '技能系统', link: '/core/skills' },
      { text: '类型系统', link: '/core/types' },
      { text: '检定与动作轮', link: '/core/mechanics' },
      { text: '动作系统', link: '/core/actions' },
      {
        text: '绝技（Maneuvers）',
        link: '/core/maneuvers',
        key: 'maneuvers',
        open: false,
        items: [
          { text: '通用绝技', link: '/core/maneuvers/general' },
          { text: '格斗家绝技', link: '/core/maneuvers/fighter' },
          { text: '枪手绝技', link: '/core/maneuvers/gunslinger' }
        ]
      },
      {
        text: '资产与支出',
        link: '/core/expenses',
        key: 'expenses',
        open: true,
        items: [
          { text: '住处与酒店', link: '/core/expenses/housing' },
          { text: '食品', link: '/core/expenses/food' },
          { text: '弹药', link: '/core/expenses/ammo' },
          { text: '义体', link: '/core/expenses/cyberware' }
        ]
      },
      { text: '影响度与破坏力', link: '/core/influence' }
    ]
  },
  {
    text: '种族（Bio 1-10）',
    icon: 'race',
    key: 'race',
    open: true,
    items: [
      { text: '种族总览与生物等级', link: '/characters/bio-rules' },
      { text: '人类（Human）', link: '/characters/human' },
      { text: '精灵（Animus）', link: '/characters/animism' },
      { text: '半神（Demigod）', link: '/characters/demigod' },
      { text: '人形（Android）', link: '/characters/android' },
      { text: '第二类恶魔（Type-II Demon）', link: '/characters/demon' },
      { text: '吸血鬼（Vampire）', link: '/characters/vampire' },
      { text: '魔女（Witch）', link: '/characters/witch' },
      {
        text: '变体种族（Variants）',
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
    text: '职业（Class 1-10）',
    icon: 'classes',
    key: 'classes',
    open: true,
    items: [
      { text: '职业总览', link: '/classes/overview' },
      { text: '英雄（Hero）', link: '/classes/hero' },
      { text: '格斗家（Fighter）', link: '/classes/fighter' },
      { text: '浪客（Flâneur）', link: '/classes/flaneur' },
      { text: '枪手（Gunslinger）', link: '/classes/gunslinger' },
      { text: '机装（Armiger）', link: '/classes/armiger' },
      { text: '灵修士（Esotericist）', link: '/classes/occultist' },
      { text: '魔法少女（Mahou☆Shoujo）', link: '/classes/magical-girl' },
      { text: '炼金术士（Alchemist）', link: '/classes/alchemist' },
      {
        text: '施法者（Casters）',
        link: '/classes/casters',
        key: 'casters',
        open: true,
        items: [
          { text: '法师（Mage）', link: '/classes/mage' },
          { text: '术士（Sorcerer）', link: '/classes/sorcerer' },
          { text: '超能力者（Psion）', link: '/classes/psion' },
          { text: '现实扭曲者（Reality Warper）', link: '/classes/reality-warper' }
        ]
      },
      { text: '特殊职业规划 [WIP]', link: '/classes/roadmap' }
    ]
  },
  {
    text: '世界观与势力 [WIP]',
    icon: 'lore',
    key: 'lore',
    open: true,
    items: [
      { text: '特区概览与三层结构', link: '/lore/special-zone' },
      {
        text: '特区的地理',
        link: '/lore/geography',
        key: 'geography',
        open: true,
        items: [
          { text: '核心区', link: '/lore/geography/core-district' },
          { text: '巴别塔与高墙', link: '/lore/geography/babel' },
          { text: '城区（14区）', link: '/lore/geography/urban' },
          { text: '企业群（皇冠区）', link: '/lore/geography/corporate' },
          { text: '工业区', link: '/lore/geography/industrial' },
          { text: '迷宫区', link: '/lore/geography/labyrinth' },
          { text: '绿区', link: '/lore/geography/green-zone' },
          { text: '里特区', link: '/lore/geography/reverse-zone' }
        ]
      },
      {
        text: '异界',
        link: '/lore/otherworld',
        key: 'otherworld',
        open: true,
        items: [
          { text: '1-7-092 原子丧尸宇宙', link: '/lore/otherworld/1-7-092' },
          { text: '埃洛鲁兹密藏大图书馆', link: '/lore/otherworld/aeloruz' }
        ]
      },
      {
        text: '组织阵营概览',
        link: '/lore/factions',
        key: 'factions',
        open: true,
        items: [
          { text: 'Argon 公司', link: '/lore/factions/argon' },
          { text: '圣爱学园（圣艾尔摩学院）', link: '/lore/factions/st-elmo' }
        ]
      },
      {
        text: '帷幕侧记（短篇集）',
        link: '/lore/stories',
        key: 'stories',
        open: true,
        items: [
          { text: '特区小故事：异界之一', link: '/lore/stories/alley-otherworld' },
          { text: '特区小故事：里特区之一', link: '/lore/stories/elevator-to-reverse' }
        ]
      }
    ]
  },
  { text: '开发日志', link: '/dev-log' }
]

/** 展平目录树，用于计算当前页所属分类与上下篇翻页 */
export function flattenNavTree(nodes = NAV_TREE, section = '', acc = []) {
  nodes.forEach((node) => {
    const nextSection = node.items ? node.text.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+\s*/, '') : section
    if (node.link) {
      acc.push({
        text: node.text,
        link: node.link,
        section: section || '档案总览'
      })
    }
    if (node.items) {
      flattenNavTree(node.items, nextSection, acc)
    }
  })
  return acc
}
