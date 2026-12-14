# RainTabby 0.4.0 · Windows x64

本版基于 RainTabby 0.3.0 开发。桌面应用的版本号由 app/package.json 管理，构建不再依赖上游 Git 标签。

## 使用

- 安装版为 dist/RainTabby-Setup-0.4.0-x64.exe，默认数据目录为 %APPDATA%\RainTabby。
- 便携版为 dist/RainTabby-Portable-0.4.0-x64.zip。解压到可写目录，保留 data 文件夹并运行 RainTabby.exe。更新前备份 data，避免覆盖已有配置。
- RAINTABBY_CONFIG_DIRECTORY 可覆盖数据路径，优先于便携目录。RAINTABBY_PLUGINS 可指定额外的插件目录，Windows 用分号分隔。
- 默认使用简体中文，显示会话树。首次运行可在欢迎页选择外观、语言和全局快捷键。
- RainTabby 使用独立的系统凭据名称，不会自动复制旧客户端密码。便携目录中的配置不包含系统凭据管理器里的密码。
- 更新仓库为 xsenrain/Rain_tabby。默认关闭自动更新，构建不上传产物。此次未发布 GitHub Release。
- 首版保留 Tabby 插件接口和原 MIT 声明。原始 Tabby 说明见 README.zh-CN.md。

## 会话管理

- 每条会话只显示图标和名称。双击打开，悬停查看地址、端口、备注和状态。绿色图标表示已连接，黄色表示连接中。状态来自当前窗口的终端和分屏，不会主动探测主机。
- 右键会话可收藏或复制，已保存的自定义会话还可编辑、重命名和删除。收藏为空时隐藏该分组，最近连接默认折叠。
- 右键自定义分组可在其中新建会话或子分组。顶部加号用于新建，双箭头用于全部展开或折叠。
- 搜索可输入名称、地址、端口、分组、类型或备注，用空格组合条件。上下键选择，回车打开，Esc 清空。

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

- 0.4.0 完成 Windows 编译、打包与隔离启动，通过 SSH 31 项、单元测试 103 项及 ESLint。
- 使用临时目录验证桌面程序、解压后的便携程序和 12 个内置插件，确认欢迎页和会话树显示中文，首次设置写入各自目录。
- 0.4.0 使用临时会话验证单行显示、悬停详情、搜索、右键操作和本地终端状态。0.3.0 验证过 ConPTY 回显和回环 SSH。未连接真实远程设备。
- 未验证真实串口、线上更新、覆盖安装、长时间负载及其他平台。当前包未签名。
