// ==UserScript==
// @name         Discourse Word UI
// @namespace    codex.local
// @version      0.3.2
// @description  Turn a Discourse site into a local Word-like document reader.
// @author       Codex
// @match        https://linux.do/*
// @homepageURL  https://github.com/gbxhq/discourse-word-ui
// @updateURL    https://raw.githubusercontent.com/gbxhq/discourse-word-ui/main/discourse-word-ui.user.js
// @downloadURL  https://raw.githubusercontent.com/gbxhq/discourse-word-ui/main/discourse-word-ui.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const STYLE_ID = "dw-word-ui-style";
  const SHELL_ID = "dw-word-ui-shell";
  const VERSION = "0.3.2";

  const CSS = String.raw`
    :root {
      --dw-word-blue: #185abd;
      --dw-word-blue-dark: #0f4c9d;
      --dw-word-blue-light: #dbeafe;
      --dw-canvas: #e5e5e5;
      --dw-panel: #f7f7f7;
      --dw-paper: #ffffff;
      --dw-border: #d6d6d6;
      --dw-text: #202020;
      --dw-muted: #666666;
      --dw-unread: #0f6cbd;
      --dw-shell-height: 112px;
      --dw-sidebar-width: 250px;
      --dw-page-width: 980px;
      --dw-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
    }

    html.dw-word-mode,
    html.dw-word-mode body {
      background: var(--dw-canvas) !important;
      color: var(--dw-text) !important;
      font-family: "Segoe UI", Calibri, "Microsoft YaHei", Arial, sans-serif !important;
      letter-spacing: 0 !important;
    }

    html.dw-word-mode body {
      padding-top: var(--dw-shell-height) !important;
    }

    html.dw-word-mode a {
      color: inherit;
    }

    html.dw-word-mode #dw-word-ui-shell {
      position: fixed;
      inset: 0 0 auto 0;
      z-index: 9999;
      height: var(--dw-shell-height);
      color: #1f1f1f;
      background: #fff;
      box-shadow: 0 1px 0 rgba(0, 0, 0, 0.16);
      user-select: none;
    }

    .dw-titlebar {
      height: 36px;
      display: grid;
      grid-template-columns: minmax(190px, 1fr) minmax(240px, 2fr) minmax(190px, 1fr);
      align-items: center;
      padding: 0 10px;
      color: #fff;
      background: var(--dw-word-blue);
      font-size: 12px;
    }

    .dw-titlebar__left,
    .dw-titlebar__right,
    .dw-titlebar__center {
      display: flex;
      align-items: center;
      min-width: 0;
    }

    .dw-titlebar__left { gap: 9px; }
    .dw-titlebar__center { justify-content: center; }
    .dw-titlebar__right {
      justify-content: flex-end;
      gap: 4px;
      padding-right: 34px;
    }

    .dw-word-mark {
      width: 22px;
      height: 22px;
      display: grid;
      place-items: center;
      background: #fff;
      color: var(--dw-word-blue);
      font-weight: 700;
      font-size: 15px;
      box-shadow: inset -5px 0 0 #dbeafe;
    }

    .dw-autosave {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      opacity: 0.92;
    }

    .dw-switch {
      width: 28px;
      height: 14px;
      position: relative;
      border: 1px solid rgba(255,255,255,.7);
      border-radius: 8px;
    }

    .dw-switch::after {
      content: "";
      position: absolute;
      top: 2px;
      right: 2px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #fff;
    }

    .dw-document-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 400;
    }

    .dw-title-button {
      width: 32px;
      height: 28px;
      display: grid;
      place-items: center;
      padding: 0;
      border: 0;
      color: #fff;
      background: transparent;
      font: inherit;
      cursor: pointer;
    }

    .dw-title-button:hover { background: rgba(255, 255, 255, 0.14); }

    .dw-ribbon-tabs {
      height: 30px;
      display: flex;
      align-items: stretch;
      gap: 2px;
      padding: 0 12px;
      border-bottom: 1px solid #ececec;
      background: #fff;
    }

    .dw-tab {
      min-width: 48px;
      padding: 0 12px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: #333;
      font: 12px/28px "Segoe UI", "Microsoft YaHei", sans-serif;
      cursor: default;
    }

    .dw-tab:first-child {
      margin-left: -12px;
      color: #fff;
      background: var(--dw-word-blue);
    }

    .dw-tab.is-active {
      color: var(--dw-word-blue);
      border-bottom-color: var(--dw-word-blue);
      font-weight: 600;
    }

    .dw-ribbon {
      height: 46px;
      display: flex;
      align-items: stretch;
      padding: 4px 12px 3px;
      background: #fff;
      overflow: hidden;
    }

    .dw-group {
      display: flex;
      align-items: center;
      gap: 3px;
      padding: 0 10px;
      border-right: 1px solid #e5e5e5;
    }

    .dw-group:first-child { padding-left: 0; }

    .dw-command {
      min-width: 34px;
      height: 34px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 0 8px;
      border: 1px solid transparent;
      border-radius: 2px;
      background: transparent;
      color: #333;
      font: 12px "Segoe UI", "Microsoft YaHei", sans-serif;
      cursor: pointer;
    }

    .dw-command:hover {
      border-color: #c7c7c7;
      background: #f2f2f2;
    }

    .dw-command__glyph {
      color: var(--dw-word-blue);
      font-family: Georgia, serif;
      font-size: 17px;
      font-weight: 700;
      line-height: 1;
    }

    .dw-command__glyph.is-italic { font-style: italic; }
    .dw-command__glyph.is-underline { text-decoration: underline; }

    html.dw-word-mode .d-header-wrap,
    html.dw-word-mode .d-header {
      top: var(--dw-shell-height) !important;
      height: 0 !important;
      min-height: 0 !important;
      overflow: visible !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    html.dw-word-mode .d-header .contents,
    html.dw-word-mode .d-header .panel,
    html.dw-word-mode .d-header .home-logo-wrapper-outlet,
    html.dw-word-mode .d-header .title,
    html.dw-word-mode .d-header #toggle-hamburger-menu {
      visibility: hidden !important;
      pointer-events: none !important;
    }

    html.dw-word-mode #main-outlet-wrapper {
      max-width: none !important;
      width: 100% !important;
      min-height: calc(100vh - var(--dw-shell-height)) !important;
      padding: 0 !important;
      background: var(--dw-canvas) !important;
    }

    html.dw-word-mode .sidebar-wrapper {
      top: var(--dw-shell-height) !important;
      width: var(--dw-sidebar-width) !important;
      height: calc(100vh - var(--dw-shell-height)) !important;
      background: var(--dw-panel) !important;
      border-right: 1px solid #cfcfcf !important;
      box-shadow: none !important;
    }

    html.dw-word-mode .sidebar-wrapper::before {
      display: none;
    }

    html.dw-word-mode .sidebar-container::before {
      content: "导航";
      display: block;
      padding: 16px 18px 9px;
      color: #333;
      font-size: 17px;
      font-weight: 400;
    }

    html.dw-word-mode .sidebar-container {
      background: var(--dw-panel) !important;
      min-width: 0 !important;
    }

    html.dw-word-mode .sidebar-section-header-text,
    html.dw-word-mode .sidebar-section-link-content-text,
    html.dw-word-mode .sidebar-section-link-prefix,
    html.dw-word-mode .sidebar-section-link-suffix {
      font-family: "Segoe UI", "Microsoft YaHei", sans-serif !important;
    }

    html.dw-word-mode .sidebar-section-link-wrapper .sidebar-section-link {
      min-height: 31px !important;
      border-radius: 0 !important;
      color: #3d3d3d !important;
    }

    html.dw-word-mode .sidebar-section-link-wrapper .sidebar-section-link:hover,
    html.dw-word-mode .sidebar-section-link-wrapper .sidebar-section-link.active {
      background: #e5e5e5 !important;
    }

    html.dw-word-mode .sidebar-section-link-wrapper .sidebar-section-link.active {
      box-shadow: inset 3px 0 0 var(--dw-word-blue);
    }

    html.dw-word-mode .sidebar-section-link-suffix.icon.unread,
    html.dw-word-mode .sidebar-section-link-suffix.icon.new {
      width: 7px !important;
      height: 7px !important;
      min-width: 7px !important;
      border-radius: 50% !important;
      background: var(--dw-unread) !important;
      color: transparent !important;
    }

    html.dw-word-mode #main-outlet {
      box-sizing: border-box;
      width: auto !important;
      max-width: calc(var(--dw-page-width) + 64px) !important;
      margin: 0 auto !important;
      padding: 38px 32px 70px !important;
      background: transparent !important;
    }

    html.dw-word-mode.has-sidebar-page #main-outlet {
      margin-left: max(var(--dw-sidebar-width), calc((100vw - var(--dw-page-width)) / 2)) !important;
      margin-right: auto !important;
    }

    html.dw-word-mode .list-controls,
    html.dw-word-mode .navigation-container,
    html.dw-word-mode .topic-list,
    html.dw-word-mode #topic-title,
    html.dw-word-mode .container.posts > .row,
    html.dw-word-mode .more-topics__container,
    html.dw-word-mode .alert.alert-info,
    html.dw-word-mode .custom-search-banner-wrap {
      background: var(--dw-paper) !important;
    }

    html.dw-word-mode .list-controls,
    html.dw-word-mode .navigation-container,
    html.dw-word-mode .topic-list,
    html.dw-word-mode #topic-title,
    html.dw-word-mode .container.posts > .row,
    html.dw-word-mode .more-topics__container {
      box-shadow: var(--dw-shadow) !important;
    }

    html.dw-word-mode .list-controls {
      margin: 0 !important;
      padding: 24px 34px 8px !important;
      border: 0 !important;
    }

    html.dw-word-mode .navigation-container {
      margin: 0 !important;
      padding: 0 34px 14px !important;
      border: 0 !important;
      box-shadow: 0 3px 4px -4px rgba(0,0,0,.25) !important;
    }

    html.dw-word-mode .nav-pills > li > a,
    html.dw-word-mode .nav-pills > li > button {
      border-radius: 0 !important;
      color: #444 !important;
    }

    html.dw-word-mode .nav-pills > li.active > a,
    html.dw-word-mode .nav-pills > li > a.active,
    html.dw-word-mode .nav-pills > li.active > button {
      color: var(--dw-word-blue) !important;
      background: transparent !important;
      box-shadow: inset 0 -2px 0 var(--dw-word-blue);
    }

    html.dw-word-mode .topic-list {
      width: 100% !important;
      margin: 0 !important;
      border-collapse: collapse !important;
      border-top: 1px solid var(--dw-border) !important;
    }

    html.dw-word-mode .topic-list-header th {
      height: 35px;
      padding: 7px 12px !important;
      border-bottom: 1px solid #cfcfcf !important;
      color: #5a5a5a !important;
      background: #f7f7f7 !important;
      font-size: 12px !important;
      font-weight: 600 !important;
    }

    html.dw-word-mode .topic-list-item {
      position: relative;
      background: #fff !important;
      border-bottom: 1px solid #dedede !important;
    }

    html.dw-word-mode .topic-list-item:hover {
      background: #f5f9ff !important;
      box-shadow: inset 3px 0 0 #8bb8ea;
    }

    html.dw-word-mode .topic-list-item td {
      min-height: 54px;
      padding-top: 10px !important;
      padding-bottom: 10px !important;
      color: #333 !important;
    }

    html.dw-word-mode .topic-list-item .main-link {
      padding-left: 20px !important;
    }

    html.dw-word-mode .topic-list-item .title,
    html.dw-word-mode .topic-list-item .link-top-line a.title {
      color: #1f1f1f !important;
      font-size: 15px !important;
      font-weight: 400 !important;
      line-height: 1.35 !important;
    }

    html.dw-word-mode .topic-list-item.unseen-topic .main-link::before,
    html.dw-word-mode .topic-list-item .badge-notification,
    html.dw-word-mode .topic-list-item .badge-notification.new-topic {
      display: inline-block !important;
      width: 8px !important;
      height: 8px !important;
      min-width: 8px !important;
      padding: 0 !important;
      border: 2px solid #fff !important;
      border-radius: 50% !important;
      background: var(--dw-unread) !important;
      box-shadow: 0 0 0 1px var(--dw-unread) !important;
      color: transparent !important;
      font-size: 0 !important;
      line-height: 0 !important;
      vertical-align: 2px !important;
    }

    html.dw-word-mode .topic-list-item.unseen-topic .main-link::before {
      content: "";
      margin: 0 9px 0 -15px;
    }

    html.dw-word-mode .topic-list-item.unseen-topic .badge-notification {
      display: none !important;
    }

    html.dw-word-mode .topic-list-item .topic-excerpt,
    html.dw-word-mode .topic-list-item .discourse-tags,
    html.dw-word-mode .topic-list-item .category-name {
      color: #707070 !important;
      font-size: 11px !important;
    }

    html.dw-word-mode .topic-list-item .posters img {
      width: 25px !important;
      height: 25px !important;
      border: 1px solid #fff;
      box-shadow: 0 0 0 1px #d0d0d0;
    }

    html.dw-word-mode .btn,
    html.dw-word-mode .select-kit-header {
      border-radius: 2px !important;
      box-shadow: none !important;
    }

    html.dw-word-mode .btn-primary,
    html.dw-word-mode .btn.btn-primary {
      border-color: var(--dw-word-blue) !important;
      background: var(--dw-word-blue) !important;
      color: #fff !important;
    }

    html.dw-word-mode #topic-title {
      box-sizing: border-box;
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 48px 66px 20px !important;
      border: 0 !important;
    }

    html.dw-word-mode #topic-title h1,
    html.dw-word-mode #topic-title .fancy-title {
      color: #202020 !important;
      font-family: Calibri, "Segoe UI", "Microsoft YaHei", sans-serif !important;
      font-size: 28px !important;
      font-weight: 400 !important;
      line-height: 1.25 !important;
    }

    html.dw-word-mode .container.posts {
      width: 100% !important;
      max-width: none !important;
    }

    html.dw-word-mode .container.posts > .row {
      box-sizing: border-box;
      width: 100% !important;
      margin: 0 !important;
      padding: 0 66px 74px !important;
    }

    html.dw-word-mode #topic,
    html.dw-word-mode .topic-area,
    html.dw-word-mode .posts-wrapper,
    html.dw-word-mode .post-stream {
      width: 100% !important;
      max-width: none !important;
    }

    html.dw-word-mode .topic-post {
      margin: 0 !important;
      border-top: 1px solid #dedede !important;
      background: #fff !important;
    }

    html.dw-word-mode .topic-post:first-child { border-top: 0 !important; }

    html.dw-word-mode article.boxed {
      position: relative;
      background: #fff !important;
    }

    html.dw-word-mode .topic-post .post__row {
      display: grid !important;
      grid-template-columns: 48px minmax(0, 1fr) !important;
      column-gap: 14px !important;
      padding: 20px 0 15px !important;
    }

    html.dw-word-mode .topic-post .topic-avatar {
      width: 48px !important;
      padding: 0 !important;
      border: 0 !important;
    }

    html.dw-word-mode .topic-post .topic-avatar img.avatar {
      width: 38px !important;
      height: 38px !important;
    }

    html.dw-word-mode .topic-post .topic-body {
      float: none !important;
      width: auto !important;
      min-width: 0 !important;
      padding: 0 !important;
      border: 0 !important;
    }

    html.dw-word-mode .topic-meta-data {
      min-height: 30px !important;
      padding: 0 0 9px !important;
      color: var(--dw-muted) !important;
      font-size: 12px !important;
    }

    html.dw-word-mode .topic-meta-data .names span:first-child a {
      color: #2b2b2b !important;
      font-weight: 600 !important;
    }

    html.dw-word-mode .topic-post .cooked {
      color: #202020 !important;
      font-family: Calibri, "Segoe UI", "Microsoft YaHei", sans-serif !important;
      font-size: 16px !important;
      line-height: 1.72 !important;
    }

    html.dw-word-mode .topic-post .cooked p {
      margin: 0 0 10px !important;
    }

    html.dw-word-mode .topic-post .cooked img:not(.emoji) {
      max-width: 100% !important;
      border: 1px solid #d5d5d5;
    }

    html.dw-word-mode .topic-post .post-controls {
      opacity: 0.45;
      transition: opacity 120ms ease;
    }

    html.dw-word-mode .topic-post:hover .post-controls { opacity: 1; }

    html.dw-word-mode .topic-meta-data .read-state:not(.read) {
      display: inline-block !important;
      position: relative !important;
      inset: auto !important;
      width: 8px !important;
      height: 8px !important;
      min-width: 8px !important;
      margin: 0 5px !important;
      border: 2px solid #fff !important;
      border-radius: 50% !important;
      background: var(--dw-unread) !important;
      box-shadow: 0 0 0 1px var(--dw-unread) !important;
      vertical-align: middle !important;
    }

    html.dw-word-mode .topic-meta-data .read-state.read {
      display: none !important;
    }

    html.dw-word-mode .topic-meta-data .read-state:not(.read)::after {
      content: "未读";
      position: absolute;
      top: -21px;
      left: 50%;
      display: none;
      transform: translateX(-50%);
      padding: 2px 5px;
      color: #fff;
      background: #333;
      font-size: 10px;
      white-space: nowrap;
    }

    html.dw-word-mode .topic-meta-data .read-state:not(.read):hover::after {
      display: block;
    }

    html.dw-word-mode .timeline-container {
      right: -84px !important;
    }

    html.dw-word-mode .topic-timeline .timeline-scrollarea {
      border-color: #b4c7dc !important;
    }

    html.dw-word-mode .topic-timeline .timeline-handle,
    html.dw-word-mode .topic-timeline .timeline-scroller-content {
      color: var(--dw-word-blue) !important;
    }

    html.dw-word-mode .more-topics__container {
      margin-top: 28px !important;
      padding: 26px 34px !important;
    }

    html.dw-word-mode .alert.alert-info {
      border: 1px solid #b9d5f5 !important;
      border-radius: 0 !important;
      color: #174e84 !important;
      background: #edf5ff !important;
    }

    html.dw-word-mode .search-banner,
    html.dw-word-mode .custom-search-banner-wrap {
      border-radius: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    html.dw-word-mode.dw-focus-mode .sidebar-wrapper {
      display: none !important;
    }

    html.dw-word-mode.dw-focus-mode #main-outlet {
      margin-left: auto !important;
    }

    /* Document view: the forum chrome stays available through the ribbon, while
       the default viewport reads like a Word document rather than a forum. */
    html.dw-word-mode .sidebar-wrapper {
      display: none !important;
    }

    html.dw-word-mode.dw-nav-open .sidebar-wrapper {
      display: block !important;
    }

    html.dw-word-mode #main-outlet-wrapper {
      display: block !important;
    }

    html.dw-word-mode.dw-nav-open #main-outlet-wrapper {
      display: grid !important;
      grid-template-columns: var(--dw-sidebar-width) minmax(0, 1fr) !important;
    }

    html.dw-word-mode #main-outlet {
      width: min(var(--dw-page-width), calc(100vw - 36px)) !important;
      max-width: var(--dw-page-width) !important;
      min-height: calc(100vh - var(--dw-shell-height)) !important;
      margin: 0 auto !important;
      padding: 0 72px 90px !important;
      background: var(--dw-paper) !important;
      box-shadow: 0 0 18px rgba(0, 0, 0, 0.15) !important;
    }

    html.dw-word-mode.has-sidebar-page #main-outlet,
    html.dw-word-mode.dw-nav-open #main-outlet {
      margin: 0 auto !important;
    }

    html.dw-word-mode .welcome-banner,
    html.dw-word-mode .custom-search-banner-wrap,
    html.dw-word-mode .list-controls,
    html.dw-word-mode .navigation-container,
    html.dw-word-mode .topic-replies-toggle-wrapper,
    html.dw-word-mode .above-main-container-outlet,
    html.dw-word-mode .alert.alert-info,
    html.dw-word-mode .topic-list-header,
    html.dw-word-mode .topic-list .topic-list-header {
      display: none !important;
    }

    html.dw-word-mode #list-area {
      width: 100% !important;
      margin: 0 !important;
      padding: 34px 0 0 !important;
    }

    html.dw-word-mode #list-area::before {
      content: "文档";
      display: block;
      padding: 0 0 24px;
      color: #202020;
      font-family: Calibri, "Segoe UI", "Microsoft YaHei", sans-serif;
      font-size: 25px;
      font-weight: 400;
    }

    html.dw-word-mode .container.list-container,
    html.dw-word-mode .container.list-container.--topic-list,
    html.dw-word-mode #list-area .row,
    html.dw-word-mode #list-area .contents {
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      background: transparent !important;
    }

    html.dw-word-mode table.topic-list {
      width: 100% !important;
      table-layout: fixed !important;
      border: 0 !important;
      box-shadow: none !important;
      background: transparent !important;
    }

    html.dw-word-mode .topic-list-item {
      display: table-row !important;
      height: 48px !important;
      background: transparent !important;
      border: 0 !important;
    }

    html.dw-word-mode .topic-list-item td.main-link {
      display: table-cell !important;
      width: 100% !important;
      height: 48px !important;
      padding: 0 !important;
      border-bottom: 1px solid #e2e2e2 !important;
      vertical-align: middle !important;
    }

    html.dw-word-mode .topic-list-item td:not(.main-link),
    html.dw-word-mode .topic-list-item .topic-statuses,
    html.dw-word-mode .topic-list-item .link-bottom-line,
    html.dw-word-mode .topic-list-item .posters,
    html.dw-word-mode .topic-list-item .num,
    html.dw-word-mode .topic-list-item .views,
    html.dw-word-mode .topic-list-item .activity,
    html.dw-word-mode .topic-list-item .relative-date {
      display: none !important;
    }

    html.dw-word-mode .topic-list-item .link-top-line {
      display: flex !important;
      align-items: center !important;
      width: 100% !important;
      min-width: 0 !important;
      padding: 0 !important;
    }

    html.dw-word-mode .topic-list-item .link-top-line a.title,
    html.dw-word-mode .topic-list-item .link-top-line a.raw-topic-link {
      display: block !important;
      min-width: 0 !important;
      overflow: hidden !important;
      color: #202020 !important;
      font-family: Calibri, "Segoe UI", "Microsoft YaHei", sans-serif !important;
      font-size: 16px !important;
      font-weight: 400 !important;
      line-height: 1.35 !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }

    html.dw-word-mode .topic-list-item:hover td.main-link {
      background: #f4f7fb !important;
      box-shadow: inset 3px 0 0 #8bb8ea !important;
    }

    html.dw-word-mode .topic-list-item .topic-post-badges {
      display: inline-flex !important;
      flex: 0 0 11px !important;
      width: 11px !important;
      height: 11px !important;
      margin-left: 10px !important;
      align-items: center !important;
    }

    html.dw-word-mode .topic-list-item .topic-post-badges > * {
      display: none !important;
    }

    html.dw-word-mode .topic-list-item .topic-post-badges > a.badge-notification {
      display: block !important;
      width: 7px !important;
      height: 7px !important;
      min-width: 7px !important;
      padding: 0 !important;
      border: 2px solid #fff !important;
      border-radius: 50% !important;
      background: var(--dw-unread) !important;
      box-shadow: 0 0 0 1px var(--dw-unread) !important;
      color: transparent !important;
      font-size: 0 !important;
      line-height: 0 !important;
    }

    html.dw-word-mode .topic-list-item.unseen-topic .main-link::before {
      display: none !important;
      content: none !important;
    }

    html.dw-word-mode #topic-title {
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 54px 0 22px !important;
      background: #fff !important;
      box-shadow: none !important;
    }

    html.dw-word-mode #topic-title h1,
    html.dw-word-mode #topic-title .fancy-title {
      max-width: none !important;
      color: #202020 !important;
      font-family: Calibri, "Segoe UI", "Microsoft YaHei", sans-serif !important;
      font-size: 30px !important;
      font-weight: 400 !important;
      line-height: 1.25 !important;
    }

    html.dw-word-mode #topic-title .topic-category,
    html.dw-word-mode #topic-title .discourse-tags,
    html.dw-word-mode #topic-title .topic-statuses,
    html.dw-word-mode #topic-title .topic-title-outlet,
    html.dw-word-mode #topic-title .topic-above-footer-buttons {
      display: none !important;
    }

    html.dw-word-mode .container.posts,
    html.dw-word-mode .container.posts > .row,
    html.dw-word-mode .posts-wrapper,
    html.dw-word-mode .post-stream,
    html.dw-word-mode .topic-area,
    html.dw-word-mode #topic {
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding-left: 0 !important;
      padding-right: 0 !important;
      background: #fff !important;
      box-shadow: none !important;
    }

    html.dw-word-mode .topic-post,
    html.dw-word-mode article.boxed,
    html.dw-word-mode .topic-post:first-child {
      width: 100% !important;
      margin: 0 !important;
      border: 0 !important;
      border-top: 1px solid #e2e2e2 !important;
      background: #fff !important;
      box-shadow: none !important;
    }

    html.dw-word-mode .topic-post .post__row {
      display: block !important;
      width: 100% !important;
      padding: 24px 0 30px !important;
    }

    html.dw-word-mode .topic-post .topic-avatar,
    html.dw-word-mode .topic-post .post-avatar,
    html.dw-word-mode .topic-post .avatar {
      display: none !important;
    }

    html.dw-word-mode .topic-post .topic-body {
      display: block !important;
      width: 100% !important;
      min-width: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    html.dw-word-mode .topic-meta-data {
      display: flex !important;
      align-items: baseline !important;
      min-height: 23px !important;
      margin: 0 0 13px !important;
      padding: 0 !important;
      color: #777 !important;
      font-family: "Segoe UI", "Microsoft YaHei", sans-serif !important;
      font-size: 12px !important;
    }

    html.dw-word-mode .topic-meta-data .names,
    html.dw-word-mode .topic-meta-data .post-infos,
    html.dw-word-mode .topic-meta-data .post-info {
      display: inline-flex !important;
      align-items: baseline !important;
      gap: 8px !important;
    }

    html.dw-word-mode .topic-meta-data .names a,
    html.dw-word-mode .topic-meta-data .names span:first-child a {
      color: #333 !important;
      font-weight: 600 !important;
    }

    html.dw-word-mode .topic-meta-data .read-state:not(.read) {
      display: inline-block !important;
      position: static !important;
      width: 8px !important;
      height: 8px !important;
      min-width: 8px !important;
      margin: 0 3px 0 1px !important;
      border: 2px solid #fff !important;
      border-radius: 50% !important;
      background: var(--dw-unread) !important;
      box-shadow: 0 0 0 1px var(--dw-unread) !important;
      vertical-align: middle !important;
    }

    html.dw-word-mode .topic-meta-data .read-state.read {
      display: none !important;
    }

    html.dw-word-mode .topic-post .cooked {
      max-width: none !important;
      color: #202020 !important;
      font-family: Calibri, "Segoe UI", "Microsoft YaHei", sans-serif !important;
      font-size: 16px !important;
      line-height: 1.82 !important;
    }

    html.dw-word-mode .topic-post .cooked p {
      margin: 0 0 14px !important;
    }

    html.dw-word-mode .topic-post .cooked h1,
    html.dw-word-mode .topic-post .cooked h2,
    html.dw-word-mode .topic-post .cooked h3,
    html.dw-word-mode .topic-post .cooked h4 {
      color: #1f1f1f !important;
      font-family: Calibri, "Segoe UI", "Microsoft YaHei", sans-serif !important;
      font-weight: 600 !important;
    }

    html.dw-word-mode .topic-post .cooked blockquote {
      margin: 16px 0 !important;
      padding: 8px 18px !important;
      border-left: 3px solid #8bb8ea !important;
      background: #f5f7fa !important;
      color: #555 !important;
    }

    html.dw-word-mode .topic-post .cooked pre,
    html.dw-word-mode .topic-post .cooked code {
      border-radius: 0 !important;
      font-family: Consolas, "Courier New", monospace !important;
    }

    html.dw-word-mode .topic-post .cooked pre {
      border: 1px solid #d8dde5 !important;
      background: #f7f8fa !important;
    }

    html.dw-word-mode .topic-post .post-controls,
    html.dw-word-mode .topic-post .post-actions,
    html.dw-word-mode .topic-post .actions,
    html.dw-word-mode .topic-post .topic-reply,
    html.dw-word-mode .topic-footer-main-buttons,
    html.dw-word-mode .topic-map,
    html.dw-word-mode .timeline-container,
    html.dw-word-mode .topic-timeline {
      display: none !important;
    }

    html.dw-word-mode .topic-post .cooked img.avatar,
    html.dw-word-mode .topic-post .cooked img.emoji {
      display: inline !important;
    }

    html.dw-word-mode .topic-post .post-menu-area,
    html.dw-word-mode .topic-post .post__actions {
      display: none !important;
    }

    /* Keep the real Discourse controls wired up, but present them as a small
       document toolbar below each post. */
    html.dw-word-mode .topic-post .post__menu-area,
    html.dw-word-mode .topic-post .post-menu-area {
      display: block !important;
      width: 100% !important;
      min-height: 30px !important;
      margin: 18px 0 0 !important;
      padding: 0 !important;
    }

    html.dw-word-mode .topic-post .post-controls {
      display: flex !important;
      justify-content: flex-end !important;
      width: 100% !important;
      min-height: 30px !important;
      margin: 0 !important;
      padding: 0 !important;
      opacity: 1 !important;
    }

    html.dw-word-mode .topic-post .post-controls .actions {
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 6px !important;
      width: auto !important;
      margin: 0 !important;
    }

    html.dw-word-mode .topic-post .post-controls .actions > * {
      display: none !important;
      margin: 0 !important;
    }

    html.dw-word-mode .topic-post .post-controls .actions > .discourse-reactions-actions-button-shim,
    html.dw-word-mode .topic-post .post-controls .actions > .post-action-menu__reply {
      display: flex !important;
    }

    html.dw-word-mode .topic-post .discourse-reactions-actions-button-shim,
    html.dw-word-mode .topic-post .discourse-reactions-actions,
    html.dw-word-mode .topic-post .discourse-reactions-reaction-button {
      display: flex !important;
      align-items: center !important;
    }

    html.dw-word-mode .topic-post .discourse-reactions-reaction-button .reaction-button {
      width: auto !important;
      min-width: 30px !important;
      height: 30px !important;
      justify-content: center !important;
      padding: 0 !important;
      border: 1px solid #c9c9c9 !important;
      border-radius: 2px !important;
      color: #444 !important;
      background: #fff !important;
      font-size: 12px !important;
      line-height: 28px !important;
    }

    html.dw-word-mode .topic-post .discourse-reactions-reaction-button .reaction-button:hover,
    html.dw-word-mode .topic-post .discourse-reactions-reaction-button .reaction-button:focus-visible {
      border-color: var(--dw-word-blue) !important;
      color: var(--dw-word-blue) !important;
      background: #f3f7fd !important;
    }

    html.dw-word-mode .topic-post .post-action-menu__reply {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 30px !important;
      height: 30px !important;
      padding: 0 !important;
      border: 1px solid #c9c9c9 !important;
      border-radius: 2px !important;
      color: #444 !important;
      background: #fff !important;
      font-size: 14px !important;
    }

    html.dw-word-mode .topic-post .post-action-menu__reply .d-button-label {
      display: none !important;
    }

    html.dw-word-mode .topic-post .post-action-menu__reply svg {
      display: block !important;
      width: 14px !important;
      height: 14px !important;
      font-size: 14px !important;
    }

    html.dw-word-mode .topic-post .post-action-menu__reply:hover,
    html.dw-word-mode .topic-post .post-action-menu__reply:focus-visible {
      border-color: var(--dw-word-blue) !important;
      color: var(--dw-word-blue) !important;
      background: #f3f7fd !important;
    }

    html.dw-word-mode .topic-footer-main-buttons {
      display: block !important;
      margin: 22px 0 0 !important;
      padding: 16px 0 0 !important;
      border-top: 1px solid #e2e2e2 !important;
    }

    html.dw-word-mode .topic-footer-main-buttons__actions {
      display: flex !important;
      justify-content: flex-end !important;
      gap: 8px !important;
    }

    html.dw-word-mode .topic-footer-main-buttons__actions > * {
      display: none !important;
    }

    html.dw-word-mode .topic-footer-main-buttons__actions > .create.topic-footer-button {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 32px !important;
      height: 32px !important;
      padding: 0 !important;
      border: 1px solid var(--dw-word-blue) !important;
      border-radius: 2px !important;
      background: var(--dw-word-blue) !important;
      color: #fff !important;
      font-size: 14px !important;
    }

    html.dw-word-mode .topic-footer-main-buttons__actions > .create.topic-footer-button .d-button-label {
      display: none !important;
    }

    html.dw-word-mode .topic-footer-main-buttons__actions > .create.topic-footer-button svg {
      display: block !important;
      width: 15px !important;
      height: 15px !important;
      font-size: 15px !important;
    }

    /* Reuse the real Discourse account control so avatar badges and the full
       notification menu remain native and functional. */
    html.dw-word-mode .d-header .panel {
      display: flex !important;
      position: fixed !important;
      top: 0 !important;
      right: 8px !important;
      z-index: 10001 !important;
      width: auto !important;
      height: 36px !important;
      align-items: center !important;
      overflow: visible !important;
      visibility: visible !important;
      pointer-events: auto !important;
    }

    html.dw-word-mode .d-header-wrap {
      z-index: 10002 !important;
      pointer-events: none !important;
    }

    html.dw-word-mode .d-header {
      pointer-events: none !important;
    }

    html.dw-word-mode .d-header .panel > .header-buttons,
    html.dw-word-mode .d-header .d-header-icons > li:not(#current-user) {
      display: none !important;
    }

    html.dw-word-mode .d-header .d-header-icons,
    html.dw-word-mode .d-header #current-user,
    html.dw-word-mode .d-header #toggle-current-user {
      display: flex !important;
      align-items: center !important;
      overflow: visible !important;
      visibility: visible !important;
      pointer-events: auto !important;
    }

    html.dw-word-mode .d-header .d-header-icons {
      height: 36px !important;
      margin: 0 !important;
    }

    html.dw-word-mode .d-header #current-user,
    html.dw-word-mode .d-header #toggle-current-user {
      width: 30px !important;
      height: 30px !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
    }

    html.dw-word-mode .d-header #toggle-current-user img.avatar {
      display: block !important;
      width: 26px !important;
      height: 26px !important;
      min-width: 26px !important;
      border: 1px solid rgba(255, 255, 255, 0.72) !important;
      border-radius: 50% !important;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.14) !important;
    }

    html.dw-word-mode .d-header #current-user .badge-notification {
      visibility: visible !important;
      pointer-events: none !important;
    }

    html.dw-word-mode .d-header .user-menu-dropdown-wrapper,
    html.dw-word-mode .d-header .user-menu-dropdown-wrapper .user-menu,
    html.dw-word-mode .d-header .user-menu-dropdown-wrapper .menu-panel {
      overflow: visible !important;
      visibility: visible !important;
      pointer-events: auto !important;
    }

    html.dw-word-mode .d-header .user-menu-dropdown-wrapper .user-menu {
      top: 36px !important;
      right: 0 !important;
      max-height: calc(100vh - 44px) !important;
      color: #202020 !important;
    }

    @media (max-width: 640px) {
      :root {
        --dw-shell-height: 92px;
        --dw-sidebar-width: 0px;
      }

      .dw-titlebar {
        grid-template-columns: auto minmax(120px, 1fr) auto;
      }

      .dw-autosave,
      .dw-tab:nth-child(n+5),
      .dw-group:nth-child(n+4),
      .dw-command__label {
        display: none !important;
      }

      .dw-ribbon { height: 34px; padding-top: 1px; }
      .dw-command { height: 30px; min-width: 30px; padding: 0 5px; }
      html.dw-word-mode .sidebar-wrapper { display: none !important; }
      html.dw-word-mode.has-sidebar-page #main-outlet,
      html.dw-word-mode #main-outlet {
        width: 100% !important;
        margin: 0 !important;
        padding: 14px 8px 44px !important;
      }
      html.dw-word-mode #topic-title { padding: 28px 22px 15px !important; }
      html.dw-word-mode #topic-title h1,
      html.dw-word-mode #topic-title .fancy-title { font-size: 22px !important; }
      html.dw-word-mode .container.posts > .row { padding: 0 20px 44px !important; }
      html.dw-word-mode .topic-post .post__row {
        grid-template-columns: 36px minmax(0, 1fr) !important;
        column-gap: 9px !important;
      }
      html.dw-word-mode .topic-post .topic-avatar { width: 36px !important; }
      html.dw-word-mode .topic-post .topic-avatar img.avatar {
        width: 30px !important;
        height: 30px !important;
      }
      html.dw-word-mode .timeline-container { display: none !important; }
    }

    @media print {
      #dw-word-ui-shell,
      .sidebar-wrapper,
      .timeline-container,
      .post-controls,
      .topic-footer-main-buttons { display: none !important; }
      html.dw-word-mode body { padding-top: 0 !important; background: #fff !important; }
      html.dw-word-mode #main-outlet { margin: 0 auto !important; padding: 0 !important; }
      html.dw-word-mode #topic-title,
      html.dw-word-mode .container.posts > .row { box-shadow: none !important; }
    }
  `;

  const SHELL_HTML = `
    <div class="dw-titlebar">
      <div class="dw-titlebar__left">
        <span class="dw-word-mark" aria-hidden="true">W</span>
        <span class="dw-autosave"><span>自动保存</span><span class="dw-switch" aria-hidden="true"></span></span>
      </div>
      <div class="dw-titlebar__center">
        <span class="dw-document-title">论坛阅读.docx - Word</span>
      </div>
      <div class="dw-titlebar__right">
        <button class="dw-title-button" type="button" data-dw-action="search" title="搜索" aria-label="搜索">⌕</button>
      </div>
    </div>
    <div class="dw-ribbon-tabs" aria-label="Word 功能区">
      <span class="dw-tab">文件</span>
      <span class="dw-tab is-active">开始</span>
      <span class="dw-tab">插入</span>
      <span class="dw-tab">布局</span>
      <span class="dw-tab">引用</span>
      <span class="dw-tab">审阅</span>
      <span class="dw-tab">视图</span>
    </div>
    <div class="dw-ribbon">
      <div class="dw-group">
        <button class="dw-command" type="button" data-dw-action="home" title="打开话题列表"><span class="dw-command__glyph">W</span><span class="dw-command__label">话题</span></button>
        <button class="dw-command" type="button" data-dw-action="new" title="新建话题"><span class="dw-command__glyph">＋</span><span class="dw-command__label">新建</span></button>
      </div>
      <div class="dw-group" aria-label="文本格式示意">
        <span class="dw-command" title="粗体"><span class="dw-command__glyph">B</span></span>
        <span class="dw-command" title="斜体"><span class="dw-command__glyph is-italic">I</span></span>
        <span class="dw-command" title="下划线"><span class="dw-command__glyph is-underline">U</span></span>
      </div>
      <div class="dw-group">
        <button class="dw-command" type="button" data-dw-action="unread" title="查看未读话题"><span class="dw-command__glyph">•</span><span class="dw-command__label">未读</span></button>
        <button class="dw-command" type="button" data-dw-action="latest" title="查看最新话题"><span class="dw-command__glyph">≡</span><span class="dw-command__label">最新</span></button>
      </div>
      <div class="dw-group">
        <button class="dw-command" type="button" data-dw-action="nav" title="显示或隐藏导航窗格"><span class="dw-command__glyph">▤</span><span class="dw-command__label">导航窗格</span></button>
        <button class="dw-command" type="button" data-dw-action="print" title="打印当前文档"><span class="dw-command__glyph">▣</span><span class="dw-command__label">打印</span></button>
      </div>
    </div>
  `;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function findAndClick(selectors) {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element instanceof HTMLElement) {
        element.click();
        return true;
      }
    }
    return false;
  }

  function go(path) {
    const target = new URL(path, location.origin).href;
    if (location.href !== target) location.assign(target);
  }

  function handleAction(action) {
    switch (action) {
      case "home":
      case "latest":
        go("/latest");
        break;
      case "unread":
        go("/unread");
        break;
      case "new":
        if (!findAndClick(["#create-topic", ".create-topic", "button[title*='新话题']"])) go("/new-topic");
        break;
      case "search":
        findAndClick(["button[aria-label='搜索']", ".search-dropdown", ".header-dropdown-toggle.search-dropdown"]);
        break;
      case "account":
        findAndClick(["button[aria-label='通知和帐户']", ".header-dropdown-toggle.current-user"]);
        break;
      case "nav":
        document.documentElement.classList.toggle("dw-nav-open");
        break;
      case "print":
        window.print();
        break;
      default:
        break;
    }
  }

  function updateDocumentTitle() {
    const title = document.querySelector("#topic-title h1, #topic-title .fancy-title, .list-controls h1");
    const value = title?.textContent?.trim() || "论坛阅读";
    const label = document.querySelector("#dw-word-ui-shell .dw-document-title");
    if (label) label.textContent = `${value}.docx - Word`;
  }

  function injectShell() {
    if (!document.body || document.getElementById(SHELL_ID)) return;
    const shell = document.createElement("div");
    shell.id = SHELL_ID;
    shell.innerHTML = SHELL_HTML;
    shell.addEventListener("click", (event) => {
      const button = event.target.closest("[data-dw-action]");
      if (button) handleAction(button.dataset.dwAction);
    });
    document.body.prepend(shell);
    updateDocumentTitle();
  }

  function boot() {
    document.documentElement.classList.add("dw-word-mode");
    document.documentElement.dataset.dwVersion = VERSION;
    injectStyle();
    injectShell();

    let scheduled = false;
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        injectShell();
        updateDocumentTitle();
      });
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener("DOMContentLoaded", () => {
        injectShell();
        observer.observe(document.body, { childList: true, subtree: true });
      }, { once: true });
    }
  }

  boot();
})();
