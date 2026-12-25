# 67餐厅（中式特色餐馆网站设计）

本项目为《Web 前端开发技术》课程大作业——“特色餐馆网站设计”的完整实现。网站主题为中餐馆 **67餐厅（陆离百味 · 柒时雅宴）**，严格遵循 **HTML、CSS、JavaScript、JSON 分离编码** 原则，共包含 **9 个独立页面**，覆盖考核方案与课程设计报告模板中的全部功能模块。

## 目录结构

```text
67_restaurant/
├── index.html           # 网站首页（品牌主视觉、亮点数据、精选主菜、酒水甜点速览、食客口碑）
├── dishes.html          # 推荐主菜（菜系筛选、关键词搜索、原料标签、赏味清单收藏）
├── dish-detail.html     # 菜品详情（动态读取 JSON，展示菜肴渊源、主要原料与主厨建议）
├── drinks.html          # 酒水饮料（功夫茗茶、古法特调、中式佳酿，分类筛选与价格排序）
├── services.html        # 其他服务（餐后甜点、经典主食供应、宋韵雅厢与宴席定制）
├── chefs.html           # 厨师品牌（行政总厨及名厨团队的从厨经历、擅长流派与荣誉造诣）
├── about.html           # 品牌文化（67餐厅创立故事、用餐环境画廊、发展历程时间轴）
├── contact.html         # 联系方式（餐馆地址名片、营业时间、交通指引、在线席位预订与留言建议）
├── auth.html            # 会员中心（登录 / 注册切换、表单校验与本地持久化状态）
├── css/
│   ├── common.css       # 全局样式、新中式色彩变量、导航栏、页脚、响应式布局
│   ├── home.css         # 首页专属样式
│   ├── menu.css         # 主菜、菜品详情、酒水饮料、其他服务样式
│   └── brand.css        # 厨师品牌、品牌文化、联系方式、会员登录注册样式
├── js/
│   ├── common.js        # JSON 加载封装、导航高亮、会员状态同步、收藏与 Toast 提示
│   ├── home.js          # 首页数据渲染
│   ├── dishes.js        # 推荐主菜筛选与搜索逻辑
│   ├── dish-detail.js   # URL 参数解析与菜品详情渲染
│   ├── drinks.js        # 酒水饮料筛选与排序
│   ├── services.js      # 甜点、主食与雅厢服务模块切换
│   ├── chefs.js         # 厨师档案渲染
│   ├── about.js         # 品牌故事与时间轴渲染
│   ├── contact.js       # 门店名片渲染、订座表单校验、留言板持久化
│   └── auth.js          # 会员登录注册校验与 localStorage 状态管理
├── data/
│   ├── site-info.json   # 品牌资料、联系方式名片、历程与评价
│   ├── dishes.json      # 8 道招牌中式主菜数据（含渊源与原料）
│   ├── drinks.json      # 6 款酒水茶饮数据（含价格与佐餐推荐）
│   ├── services.json    # 餐后甜点、经典主食、包厢定制服务数据
│   └── chefs.json       # 4 位核心名厨资料数据
└── images/              # 真实中餐菜品、茶饮、甜点、厨师与餐厅环境摄影素材
```

## 运行方式

本项目采用 **双模式兼容设计**，无论老师如何批改均可直接完整打开：

1. **直接双击打开（无需任何环境、无需联网）**：解压后直接双击 `index.html` 即可在 Chrome / Edge / Firefox 中正常浏览全部 9 个页面、图片与交互功能（内部通过 `js/data-fallback.js` 自动兼容浏览器 `file://` 协议下的 JSON 加载限制）。
2. **本地服务器 / Live Server 打开**：右键 `index.html` 选择 VS Code **Open with Live Server**，或在项目目录执行 `python -m http.server 8000` 访问 `http://localhost:8000`，此时将直接通过标准 `fetch()` 读取 `data/*.json`。
