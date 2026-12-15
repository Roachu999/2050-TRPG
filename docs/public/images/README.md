# 插图资源目录（`docs/public/images/`）

将图片放入本目录对应子文件夹后，可在任意 Markdown 文档中通过 **Frontmatter 首卡插图接口** 或 **`<Illust />` 正文插图组件** 直接调用（自动适配本地与 GitHub Pages 路径）。

## 推荐子目录约定

- `docs/public/images/races/` —— 种族与变体种族立绘（建议比例 `3/4` 或 `4/5`）
- `docs/public/images/classes/` —— 职业角色立绘（建议比例 `3/4` 或 `4/5`）
- `docs/public/images/lore/` —— 特区地理、异界与组织概念横图（建议比例 `16/9` 或 `21/9`）
- `docs/public/images/equipment/` —— 义体、机铠、武器与道具设定图

## 调用方式 1：页面 Frontmatter 首卡主视觉接口

在任意 `.md` 顶部 Frontmatter 中添加（未配图前保持注释或省略即可，不会显示空白框）：

```yaml
---
title: 人类（Human）
levels: 10
illust: /images/races/human.webp          # 图片路径（对应 docs/public/images/races/human.webp）
illustCaption: 特区常见人类行动人员概念图     # 可选：图注
illustLayout: side                        # 可选：side（右侧立绘，适合种族/职业）或 banner（宽幅横图，适合地理/异界）
# illustPlaceholder: true                 # 可选：设为 true 时即使尚未放图也会显示取景框占位
---
```

## 调用方式 2：正文任意位置插入 `<Illust />`

```md
<!-- 已有图片 -->
<Illust src="/images/lore/babel.webp" caption="巴别塔与南侧立体物流高墙" code="FIG.01" ratio="21/9" />

<!-- 右侧环绕立绘 -->
<Illust src="/images/classes/magical-girl.webp" caption="魔法少女·星光" align="right" ratio="3/4" width="240px" />

<!-- 仅预留构图取景框占位 -->
<Illust placeholder caption="插图预留 // 事像显界 v1.026 义肢结构图" ratio="16/9" />
```
