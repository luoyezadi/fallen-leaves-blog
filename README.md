# 落叶砸地

使用 Astro 构建并托管在 GitHub Pages 的个人博客。文章位于 `content/posts/`，图片位于 `public/media/`，页面由 GitHub Actions 生成。

## 在线写文章

- **Pages CMS**。访问 [Pages CMS](https://app.pagescms.org/)，用 GitHub 登录，将它的 GitHub App 授权给本仓库，然后打开默认分支的「文章」。填写标题和日期，选择分类、标签和草稿状态，在正文编辑器中写作或切换到 Markdown 源码模式。图片可以从编辑器上传。
- **GitHub 网页编辑器**。在仓库中打开 `content/posts/`，新建或编辑 `.md` 文件并提交到 `main`。可用仓库页面的句号键打开 `github.dev`，在浏览器里同时编辑多份文件。GitHub Actions 会验证并发布每次默认分支的提交。

设为草稿的文章只会从网站构建中排除。公开仓库的 Markdown 文件仍然可以看到。

```markdown
---
title: 我的新文章
date: '2026-11-28T09:00:00'
author: LZH
categories: [随笔]
tags: [Markdown]
draft: false
---

正文从这里开始。

![图片说明](/media/photo.jpg)
```

## 首次发布

在仓库的 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**。在 **Actions → Build and publish blog** 运行工作流，部署任务会给出实际站点地址。后续提交会自动触发。

## 迁移记录

文章来自旧博客的 `source/_posts/`，保留目录、作者、标题、原有时间、标签和分类。仅迁移 Markdown 与正文实际引用的 10 张可恢复图片。四篇测试或占位文章设为草稿。

工作流每次发布前会检查 Markdown 文章与生成文章页的数量、站内页面和图片链接，以及项目子路径。要在开发环境复现，使用 Node.js 24 和 `npm ci`，随后运行 `npm run build` 和 `npm test`。这套命令由 GitHub 执行，日常写作无需在本地运行。
