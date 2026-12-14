# RainTabby 0.3.0 · Windows x64

本地预览版基于提交 `4f0654da4`。桌面应用的版本号由 app/package.json 管理，构建不再依赖上游 Git 标签。

## 使用

- 安装版为 dist/RainTabby-Setup-0.3.0-x64.exe，默认数据目录为 %APPDATA%\RainTabby。
- 便携版为 dist/RainTabby-Portable-0.3.0-x64.zip。解压到可写目录，保留 data 文件夹并运行 RainTabby.exe。更新前备份 data，避免覆盖已有配置。
- RAINTABBY_CONFIG_DIRECTORY 可覆盖数据路径，优先于便携目录。RAINTABBY_PLUGINS 可指定额外的插件目录，Windows 用分号分隔。
- 默认使用简体中文，显示会话树。首次运行可在欢迎页选择外观、语言和全局快捷键。
- RainTabby 使用独立的系统凭据名称，不会自动复制旧客户端密码。便携目录中的配置不包含系统凭据管理器里的密码。
- 更新仓库为 xsenrain/Rain_tabby。默认关闭自动更新，构建不上传产物。此次未发布 GitHub Release。
- 首版保留 Tabby 插件接口和原 MIT 声明。原始 Tabby 说明见 README.zh-CN.md。

## 开发

使用 Windows x64、Node.js 22、Yarn Classic 1.22、Python 3、Visual Studio C++ 桌面工具和 Windows SDK。MSVC 需要匹配工具集的 x64 Spectre 缓解库。本机使用同级 RainTabby-tools 目录中的 Node 22.24.0、Yarn 1.22.22 和已校验的 VC 库，系统默认 Node 不变。其他机器可使用系统工具链。

在项目根目录用 PowerShell 运行。首次安装需要网络下载 Electron、构建工具与依赖。已装过依赖时可跳过 Install。

```powershell
.\scripts\raintabby.ps1 -Tasks Install
.\scripts\raintabby.ps1 -Tasks Build,Test
.\scripts\raintabby.ps1 -Tasks Run
.\scripts\raintabby.ps1 -Tasks Package
.\scripts\raintabby.ps1 -Tasks Verify
```

Package 会编译 UAC 助手，校验 VC++ 运行库签名，准备内置插件，生成 NSIS 与 ZIP，然后给 ZIP 添加 data 目录并生成 SHA256SUMS.txt。Verify 会核对安装包与 latest.yml 的 SHA-512、检查 ZIP 内容并重新计算 SHA-256。发布前另行完成签名、安装升级和卸载验证。

## 验证范围

- 原版和定制版均完成 Windows 编译、打包与隔离启动。定制版通过 SSH 31 项、单元测试 98 项及 ESLint。
- 使用临时目录验证桌面程序、解压后的便携程序和 12 个内置插件，确认欢迎页和会话树显示中文，首次设置写入各自目录。
- 通过 Electron 运行时测试 ConPTY 回显、回环 SSH 主机密钥校验、认证和命令通道。未连接真实远程设备。
- 未验证真实串口、线上更新、覆盖安装、长时间负载及其他平台。当前包未签名。
