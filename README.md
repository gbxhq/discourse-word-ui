# Discourse Word UI

这是一个运行在浏览器本地的 Tampermonkey / Violentmonkey 用户脚本。它不会修改 Discourse 站点，只会改变当前浏览器看到的界面。

当前版本针对 `https://linux.do/*`，默认进入完整的 Word 文档视图，包含：

- Word 风格标题栏、功能区和灰色工作区
- 默认隐藏论坛侧栏和欢迎横幅，需要时可从功能区打开导航窗格
- 列表页只保留一行一个标题，去掉头像、分类、浏览量和回复统计
- 主题页改为连续白色文档页，评论按作者、时间、正文的段落流展示
- 隐藏头像、操作按钮、时间线等非正文元素
- 保留正文中的代码、引用和必要图片
- 在每段正文底部恢复纯图标的“赞”和“回复”按钮，点击仍由 Discourse 原生逻辑处理
- 在主题末尾保留纯图标的“回复”按钮
- 在 Word 标题栏右上角保留真实用户头像、未读徽标和完整通知菜单
- 列表未读话题蓝点
- 帖子正文未读蓝点，并保留“未读”悬浮提示
- 真实可用的“话题 / 新建 / 未读 / 最新 / 搜索 / 导航窗格 / 打印”入口
- SPA 页面切换后的自动重新识别

## 安装

1. 安装 Tampermonkey 或 Violentmonkey。
2. 新建用户脚本。
3. 将 `discourse-word-ui.user.js` 的完整内容粘贴进去并保存。
4. 重新打开或刷新 `linux.do`。

也可以直接打开 [最新版 Raw 脚本](https://raw.githubusercontent.com/gbxhq/discourse-word-ui/main/discourse-word-ui.user.js)，由用户脚本扩展安装。脚本已包含 `@updateURL` 和 `@downloadURL`，后续会从 GitHub 检查更新。

如果要用于其他 Discourse 站点，请把脚本头部的：

```text
// @match        https://linux.do/*
```

改成目标站点域名，例如：

```text
// @match        https://forum.example.com/*
```

## 说明

脚本使用的是 Discourse 的常见 DOM 类名。站点升级、安装特殊主题或大幅修改前端结构后，选择器可能需要调整。它不会改变服务器端的阅读状态、访问记录或网络请求，也不能让访问行为对站点或网络监控不可见。
