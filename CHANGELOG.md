# RainTabby 开发记录

按时间倒序记录。点击提交号可查看代码差异。仅撤销功能时保留此记录和项目开发约定。

## 2026-12-14 · 0.3.0 Windows x64 预览版

| 回退点 | 对应内容 |
| --- | --- |
| [5024fccf4](https://github.com/xsenrain/Rain_tabby/commit/5024fccf48765856ccca8df32b1c0d9c2fb232c3) | 首个 RainTabby 独立版本，含源码、图标、构建脚本与测试 |
| [4f0654da4](https://github.com/xsenrain/Rain_tabby/commit/4f0654da4b95ed5b68a34abd09e15d268535c82d) | 二开前原版基线 |

### 本次修改

- 独立应用标识、图标、URL 协议、Windows 右键菜单、配置目录及 SSH 凭据前缀。移除旧版卸载和自动迁移逻辑。
- 中文默认界面、会话树、欢迎页和启动页。关闭原版遥测入口，更新源改为本仓库，默认不自动更新。
- 独立版本管理、Windows 构建脚本、便携数据目录、回归测试。详见 [Windows 构建说明](docs/RainTabby-Windows.md)。
- 从本次开始采用 [项目开发约定](AGENTS.md)，每次修改均记录、提交并推送。本次开发约定及日志单独提交，标题为“docs: 记录 RainTabby 开发流程和 0.3.0 回退点”。

### 验证与限制

31 项 SSH 测试、98 项单元测试、ESLint、Windows 编译打包、ZIP 完整性和安装包摘要校验通过。独立目录启动及便携版解压启动均加载 12 个插件，完成中文欢迎页与配置写入验证。ConPTY 回显和本机模拟 SSH 通过。未签名，未验证真实串口、真实远程设备、安装升级、线上更新和其他平台。

以下 SHA-256 对应本地构建产物。未发布安装包。

- RainTabby-Setup-0.3.0-x64.exe 为 743F4DFD675B50562C93C435F242B6148B5C8922B6DC504C420FB97B2DA21FBC
- RainTabby-Portable-0.3.0-x64.zip 为 5073E20FC6FABFF2B0C622E0B2288F75B4D05C8B270DD341C8D85345FE9F1B2A

### 回退方式

需要撤销本次二开时，先确认工作区干净并备份应用数据。以下命令新增一笔撤销提交，保留开发记录。若有后续依赖改动，先检查差异并按从新到旧的顺序处理。

    git switch master
    git pull --ff-only origin master
    git revert --no-edit 5024fccf48765856ccca8df32b1c0d9c2fb232c3

复核回退结果、补记回退原因和验证结果后再推送。代码回退不会恢复本地配置或已安装程序。原版构建使用 git describe --tags，新克隆需补齐上游标签 v1.0.238。
