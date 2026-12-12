# 月湾街

[English](README.md) · **简体中文**

[沿河逛逛](https://puzi12138.github.io/?lang=zh) · [看夜景](https://puzi12138.github.io/?lang=zh&time=night) · [进书屋](https://puzi12138.github.io/?lang=zh&shop=book)

河边有一条像素小街。锅里的汤还热着，橘猫占了一张凳子，红信箱里藏着一道题。

## 逛街指南

- 在夜食小摊和星河书屋之间切换。街景默认跟随访客当地时间，也可以手动选择清晨、白天、黄昏或夜晚。
- 贡献日历下方有三扇橱窗。点望远镜翻阅数学研究，点电脑查看最近的开源贡献，点红信箱拆开一封谜题信。
- 在「项目目录」中可以用中英文搜索。切换语言后，项目链接也会指向对应语言的介绍。
- 用 Tab 和回车键浏览，用左右方向键在三扇橱窗间移动，按 Esc 返回街景。暂停按钮可以停止动画，初次打开时会尊重系统的减少动态效果设置。

## 本地预览

在仓库根目录运行 `python -m http.server 8000`，打开[本地页面](http://localhost:8000/)。站点使用原生 HTML、CSS 和 JavaScript。

## 公开数据

[每日工作流](.github/workflows/refresh.yml)运行[同步脚本](scripts/sync.py)，从[个人主页仓库](https://github.com/puzi12138/puzi12138)读取双语目录、贡献统计和日历，再汇总本人公开的非 fork 仓库，以及在其他账号的仓库中最近更新的 12 个公开 PR。更新失败时保留上次已发布的数据。

站点使用[缝合像素字体](fonts/SOURCE.md)，仓库内附字体文件和许可声明。
