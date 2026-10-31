# Re:Call — MEMORA

MEMORA 官方宣传及演示预约网站。项目使用 React、Vite、TypeScript、Tailwind CSS、Framer Motion 与 i18next，支持韩语、英语和中文。

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

## 素材位置

- `public/images/logo.png`
- `public/images/group-poster.png`
- `public/images/floor-1.png` 至 `floor-5.png`
- `public/images/members/member-01.png` 至 `member-09.png`
- `public/videos/floor-1-tour.mp4`
- `public/videos/idol-promo-01.mp4`
- `public/videos/idol-promo-02.mp4`
- `public/images/about-visual.png`
- `public/references/member-profiles.pdf`

所有运行时素材路径均通过 `import.meta.env.BASE_URL` 生成，当前 GitHub Pages 基础路径为 `/Hey_Studio/`。若仓库名变化，请同步更新 `vite.config.ts` 的 `base`。

## 成员映射

| 文件 | 成员 |
| --- | --- |
| member-01.png | ZENA |
| member-02.png | NOBA |
| member-03.png | AURA |
| member-04.png | NERI |
| member-05.png | LUMI |
| member-06.png | NABI |
| member-07.png | XIA |
| member-08.png | YILIN |
| member-09.png | YUJU |

预约流程明确标记为演示，不会提交到后端或创建真实预约。

## 当前待补素材

上传压缩包超过当前执行环境的 32 MiB 单文件读取上限，以下文件需要单独补入后再发布：

- `public/images/floor-1.png`
- `public/videos/floor-1-tour.mp4`
- `public/videos/idol-promo-01.mp4`
- `public/videos/idol-promo-02.mp4`

页面已为这些路径完成播放器、比例、错误提示和响应式布局；补入原文件后不需要修改代码。
