# RainTabby 开发记录

按时间倒序记录。点击提交号可查看代码差异。仅撤销功能时保留此记录和项目开发约定。

## 2026-12-16 · Apple Design 后续界面改造

| 提交 | 范围 |
| --- | --- |
| [f88649939](https://github.com/xsenrain/Rain_tabby/commit/f88649939178aebe4227508babcd92d661c13a87) | 独立设置导航、窗口和停靠、终端外观与行为、配色、快捷键、保险库、同步、插件和管理界面 |
| [0a198012c](https://github.com/xsenrain/Rain_tabby/commit/0a198012c23a02c0a7bd0b19b4255f2a882fc066) | 会话模板、编辑、复制、分组、图标颜色、命令面板；窄窗表单内部滚动、固定页脚与自动补全 |
| [252ca692a](https://github.com/xsenrain/Rain_tabby/commit/252ca692a3f1e26300451f7ba9a870f6aaa80b89) | 本地终端、分屏、查找、断线、串口/Telnet 工具栏、SSH 认证/主机密钥/转发界面和传输菜单 |
| [3304c8df7](https://github.com/xsenrain/Rain_tabby/commit/3304c8df7a10bdb6690862572090aecb41a3c396) | 改造前基线 |

Apple Design 依然可选；经典主题、现有配置键和协议流程继续保留。Apple 配色编辑支持草稿预览、取消不写入，快捷键显示与搜索使用实际绑定。未配置同步地址时，设置页不再误发读取请求。传输菜单显示实际进度，**SFTP 底部面板原样保留，右侧并排延期**。

### 验证与限制

- Windows 全量开发编译通过，设置最后修正确认重编，Webpack 有 Sass 弃用、未使用源文件等警告。最终复测 31 项 SSH 测试、121 项单元测试与 ESLint 通过。
- 本机隔离 Electron：设置/会话 91 项、SSH/终端 48 项通过；940×610 下验证表单页脚可见、内部滚动、分组联想可鼠标点选。覆盖默认主题回退、深浅模式、配色草稿、快捷键、回环 SSH、旧/新主机指纹、端口转发和原 SFTP 列目录。未访问实际服务器、真实串口或外网同步、发布和插件服务；部分页面用离线数据，未验证其他操作系统。
- 原生右键菜单、多行粘贴、ZMODEM 和敏感操作的系统确认照旧。概念中无对应功能的控件未仿造。原 SSH 拒绝主机密钥后可能再提示一次，本轮未改重试规则；本机拒绝试验没有进入认证或保存密钥。未打包、发布、创建标签或替换已安装程序。

### 回退方式

只恢复外观时，在“设置 → 窗口 → 主题”选择“依照配色方案”。需要回退整个批次时，在干净工作区按 `252ca692a`、`0a198012c`、`f88649939` 顺序执行 `git revert`，保留项目日志并复测后推送。

## 2026-12-16 · Apple Design 第 2.5 阶段：主界面与终端工具栏

| 提交 | 范围 |
| --- | --- |
| [1b85517c4](https://github.com/xsenrain/Rain_tabby/commit/1b85517c42c4a8dee4c6f8afb2ebe80556bcb885) | 对齐起始页标签、会话栏开关、标签和工具栏；补齐传输入口、状态文字和回归测试 |
| [fae484277](https://github.com/xsenrain/Rain_tabby/commit/fae484277347ea9e151f53a43f7a7e4e38aa81f9) | 起始页波纹、按实际配置显示快捷键、会话树线条图标 |
| [af935c7de](https://github.com/xsenrain/Rain_tabby/commit/af935c7dec82f030c0d133f794f8c3754deda841) | 本轮修改前基线 |

Apple Design 继续为可选主题。会话树保持 29 像素单行，标签编号和图标选项独立。窄窗打开标签时滚入可视区，收展会话栏不抢终端输入焦点。SSH、Telnet 和串口现有工具栏接入实际查找、向右分屏和更多操作，原主题与本地终端保留原有工具布局。文件传输菜单补充空状态、操作标签和清空前的任务快照，不取消确认时新到的任务。

### 验证与限制

- 本机 Windows 全量开发编译及本批改动模块复编译通过；Webpack 有 Sass 弃用、未使用测试源等警告。31 项 SSH 测试、110 项单元测试及 ESLint 通过。
- Electron 43.7.0 使用隔离配置，124 项断言通过：440/670/940/1280 像素宽度、四个标签位置、深浅与默认主题、活动标签滚入、侧栏焦点、标签关闭、查找、分屏和菜单。使用本机回环 SSH/Telnet、SFTP 列目录及模拟传输任务检查界面；未连接实际远端、真实串口或运行上传下载，并未测试 Windows 标题栏物理按钮、安装器及其他系统。
- 概念对照确认起始页卡片较窄、背景蓝光更淡；SSH 保留实际终端配色、连接状态和工作目录提示。SFTP 仍是底部面板，不是概念中的右侧并排；设置中心不在本轮。未打包、发布、创建标签或替换安装。

### 回退方式

仅恢复外观时，在“设置 → 窗口 → 主题”选择“依照配色方案”。回退代码时，从干净工作区依次执行 `git revert --no-edit 1b85517c42c4a8dee4c6f8afb2ebe80556bcb885` 和（若也需撤销起始页与会话树）`git revert --no-edit fae484277347ea9e151f53a43f7a7e4e38aa81f9`。保留更改记录，复测后推送。

## 2026-12-15 · Apple Design 前两阶段 Windows x64 测试包

构建基线 [e07dc22dc](https://github.com/xsenrain/Rain_tabby/commit/e07dc22dc900ed5d3a94b763346ef4952bd02df2)，包含 [bdef17366](https://github.com/xsenrain/Rain_tabby/commit/bdef17366e7b273ed2c4f675d837e7d0fcecfbe5) 和 [7a31360a4](https://github.com/xsenrain/Rain_tabby/commit/7a31360a48c136d7d72f24256182b66d1872fc62)。记录提交标题为“docs: 记录 Apple Design 测试包与概念图对照结果”。沿用 0.4.0，在“设置 → 窗口 → 主题”选择 Apple Design。仅本地打包，未签名，未发布或创建标签。

- 核对安装包 SHA-512 和便携 ZIP 结构。解出两包，逐项比对主程序、app.asar 和 12 个内置插件的入口文件，摘要一致。用 NSIS 解出的程序及临时配置验证中文启动、主题切换、本机 SSH 登录及 SFTP 目录读取。未执行安装向导、覆盖安装或卸载，未连接外部设备。
- 对照 7 组 1280 × 800 画面。SSH 标签与工具栏保留原有命令布局，起始页缺波纹与快捷键提示。深浅窗口设置保留会话树与设置双导航，配色方案为单列，主机密钥确认仍用纵排按钮。SFTP 面板自底部覆盖终端区域 80% 高度，尚未实现右侧并排布局。本次未修改界面代码。
- 安装包 RainTabby-Setup-0.4.0-x64.exe 的 SHA-256 为 `D2F766DEBFD717475D57B37DAC80819845BE81F7A102C939D4535DAC3D86AF65`。
- 便携包 RainTabby-Portable-0.4.0-x64.zip 的 SHA-256 为 `9E63D0F2A27699EDD5FE727F70FCF88DAF23DC0976BA9CB4A3508AB8AB6BD462`。

如需恢复原版外观，选择“依照配色方案”。如需回退测试包，先备份配置，再使用本机 `dist/archive/0.4.0-20261215-897d12a76/` 中的旧包，按下方汉化测试包记录核对校验值。

## 2026-12-15 · Apple Design 第一、二阶段

| 提交 | 范围 |
| --- | --- |
| [7a31360a4](https://github.com/xsenrain/Rain_tabby/commit/7a31360a48c136d7d72f24256182b66d1872fc62) | 第二阶段，主窗口、起始页、单行会话树、标签栏、终端工具栏 |
| [bdef17366](https://github.com/xsenrain/Rain_tabby/commit/bdef17366e7b273ed2c4f675d837e7d0fcecfbe5) | 第一阶段，新增可选主题、界面模式、基础控件、中文说明及窗口按钮颜色适配 |
| [31a9d07d3](https://github.com/xsenrain/Rain_tabby/commit/31a9d07d38d45e17ee5191a7286b3f761c9278e1) | 本轮修改前基线 |

原版主题保持默认。在“设置 → 窗口 → 主题”中选择 Apple Design，界面可跟随系统或固定为深色、浅色。终端继续使用自己的配色方案。会话树保留 29 像素行高，连接状态不改变会话条目的图标和颜色。

### 验证与限制

- 编译 tabby-core、tabby-settings、tabby-electron 通过，Webpack 有 Sass 弃用和未使用文件等警告。105 项单元测试、31 项 SSH 测试和 ESLint 通过。
- Windows x64 的 Electron 使用独立临时配置，验证主题往返切换、三种界面模式、配置写入、终端底色、组合搜索、展开折叠及本机 Telnet 回环连接与断开。检查了四个标签栏位置及 1280 × 800 和 940 × 610 窗口。截图使用示例会话和本机测试数据。
- 设置中心、各协议编辑页及 SFTP 等专属布局留待后续阶段。未验证 macOS、Linux、真实远端、物理串口和第三方主题。未修改版本号，未打包。

### 回退方式

仅切换外观时选择“依照配色方案”。回退代码时先执行 `git revert --no-edit 7a31360a48c136d7d72f24256182b66d1872fc62`，保留第一阶段。需要完整撤销时再执行 `git revert --no-edit bdef17366e7b273ed2c4f675d837e7d0fcecfbe5`。复测并记录回退原因后推送。

## 2026-12-15 · Windows x64 汉化测试包

构建基线 [897d12a76](https://github.com/xsenrain/Rain_tabby/commit/897d12a76a1bff979e48ad65e3ae4d589411cd68)，记录提交标题为“docs: 记录 0.4.0 汉化测试包及校验结果”。沿用 0.4.0 版本号，包含单行会话样式及简体中文更新。仅本地打包，未发布安装包或标签。

- 已核对安装包 SHA-512，解压 NSIS 内的应用和便携 ZIP，核对程序、app.asar 及 12 个插件的文件摘要。两种程序均用临时数据目录启动，验证中文欢迎页与会话管理。另在安装包内的程序验证单行会话、悬停信息及中文搜索提示。
- 未签名，未运行安装向导，未测试覆盖安装和卸载。以下 SHA-256 可用于区分同名构建。

- RainTabby-Setup-0.4.0-x64.exe 为 29EAD9A158B0F71CFC51F9A639B58F56F815F7A6743689EF8122E9E6DB4D7E88
- RainTabby-Portable-0.4.0-x64.zip 为 B1F213F998E85FFB505788CA6DC32207C6D4C8CCA02CBE7227205943146CA1E2

如需回退到 12 月 14 日同名包，请先备份配置，再使用本机 `dist/archive/0.4.0-20261214-0827007f0/` 中的旧包，按当日记录核对 SHA-256。本次未变更应用代码，无需回退源码。

## 2026-12-15 · 简体中文补全

| 提交 | 范围 |
| --- | --- |
| [ec4309a33](https://github.com/xsenrain/Rain_tabby/commit/ec4309a339fe9ac3916d1bfe381002e8a9763caa) | SSH、Telnet 和串口的客户端连接与认证提示，保留协议名及远端返回的文本 |
| [b4270880e](https://github.com/xsenrain/Rain_tabby/commit/b4270880e8fb3bf2a9fce87c5867c05268826d48) | 会话树、模板、分组、编辑与重命名弹窗、设置、文件传输、提示文字和语言包回归测试 |
| [d7d548afc](https://github.com/xsenrain/Rain_tabby/commit/d7d548afcff691c5b186b5cb6199e12ffdfafa2b) | 本轮修改前基线 |

简体中文默认词典新增或恢复可用词条 175 条，调整 23 条译文。统一使用“会话”指代连接条目，保留原有布局、单行图标和配色。未修改连接流程和配置格式。

### 验证与限制

- 全量编译通过，后续有修改的模块另行编译通过。Webpack 有警告。31 项 SSH 测试、104 项单元测试和 ESLint 通过。
- 核对 61 个内置 Pug 模板中标记翻译的静态文本、语言包与命名参数。使用临时配置在 Electron 验证父分组、会话模板、SSH 连接方式、重命名、搜索及收藏。本机 Telnet 回环显示中文提示，连接前后及断开后会话图标、配色、29 像素行高保持一致。
- 未逐项验证真实远程设备、物理串口及第三方插件。程序名称、技术标识、命令输出及底层错误原文可能包含英文。未打包。

### 回退方式

工作区干净时，执行 `git revert --no-edit ec4309a339fe9ac3916d1bfe381002e8a9763caa` 可仅撤销连接提示汉化。需要回到本轮修改前，再执行 `git revert --no-edit b4270880e8fb3bf2a9fce87c5867c05268826d48`。复测并补记回退原因后推送。

## 2026-12-15 · 恢复会话原有图标和配色

- 功能提交 [1dc2cabd6](https://github.com/xsenrain/Rain_tabby/commit/1dc2cabd6adb6c5860ef48d86f8e53e57c12f4e5)，修改前基线 [ff165dba7](https://github.com/xsenrain/Rain_tabby/commit/ff165dba75fed3887e383e81700df7447c8fd15e)。
- 会话树直接使用配置中的图标和颜色，取消连接变色、活动行蓝底和悬停状态文字。保留地址、端口、备注及搜索选中提示。移除专用于该显示的状态统计和对应单元测试。
- 核心及终端模块编译通过，Webpack 有警告。31 项 SSH 测试、102 项单元测试和 ESLint 通过。使用 Electron 临时配置与本机 Telnet 回环验证连接前、已连接和断开后图标、颜色、背景及悬停文字一致，复核最近连接、搜索和收藏。未连接真实远程设备，未打包。
- 回退时在干净工作区执行 `git revert --no-edit 1dc2cabd6adb6c5860ef48d86f8e53e57c12f4e5`，复测并记录后推送。

## 2026-12-14 · 按需打包

基线为 [8d8822aae](https://github.com/xsenrain/Rain_tabby/commit/8d8822aaee2b38343cb507137e4031b8ab4d4245)，提交标题为“docs: 仅在用户明确要求时打包”。在 AGENTS.md 中明确日常开发跳过打包，保留测试、记录和推送流程。仅修改文档，已检查差异，未运行应用测试或打包。回退时对该文档提交执行 `git revert`。

## 2026-12-14 · 0.4.0 会话管理

| 回退点 | 对应内容 |
| --- | --- |
| [0827007f0](https://github.com/xsenrain/Rain_tabby/commit/0827007f06f0126b40ff0038154212366d93baa7) | 会话树、配置编辑、连接状态、测试和 Windows 使用说明 |
| [f7ba25c07](https://github.com/xsenrain/Rain_tabby/commit/f7ba25c076934eed8f042f7f16129f8f8360c6d1) | 独立修复新标签页的分屏拖放区域初始化报错，也是会话树改动前基线 |
| [194b34f6f](https://github.com/xsenrain/Rain_tabby/commit/194b34f6ff96ff2865a4c07aaf9dab320d57e2b9) | 本轮开发前的 0.3.0 基线 |

### 本次修改

- 保留原版的单行会话条目，常态只显示图标和名称。双击打开，悬停查看地址、端口、备注和状态。当前会话高亮，图标颜色提示连接状态。仅汇总当前窗口中的标签和分屏，不主动探测设备。
- 右键新建会话、分组或子分组，支持复制、编辑、重命名、确认删除和收藏。收藏为空时隐藏，最近连接默认折叠，已保存的自定义会话按 ID 读取最新配置。
- 支持全部展开或折叠，按名称、地址、端口、备注、分组和类型组合搜索。支持方向键、回车和 Esc。详见 [Windows 使用说明](docs/RainTabby-Windows.md)。
- 等待 Angular 绑定分屏和拖放区域后再计算布局，修复新建终端时读取未初始化坐标的异常。

### 验证与限制

31 项 SSH 测试、103 项单元测试、ESLint 和 Windows x64 编译通过。Webpack 有警告。使用临时配置和模拟菜单、确认框验证收藏、分组、复制、重命名、删除、搜索和本地终端状态。打包后实测会话行高 29 像素，只有一个图标和名称，地址和备注位于悬停提示。

安装包摘要及 ZIP 完整性校验通过。独立目录及解压后的便携版均加载 12 个内置插件，验证了中文欢迎页和配置写入。未签名，未验证真实远程设备、串口、安装升级及其他平台。以下 SHA-256 对应本地构建，未发布安装包。

- RainTabby-Setup-0.4.0-x64.exe 为 19D0C811B8401EB89E9434E33D921AAC337D4081980D6D0C6DF89DC37D923C3D
- RainTabby-Portable-0.4.0-x64.zip 为 036E000D999213D1DD1FD731A0F6FADD894AF616767354945C08F3A8D25EA7CB

### 回退方式

先备份应用数据，并确认工作区干净。旧版最近连接使用不同的数据格式，降级后可从原会话列表重新打开。只撤销会话管理时执行以下命令。

    git switch master
    git pull --ff-only origin master
    git revert --no-edit 0827007f06f0126b40ff0038154212366d93baa7

如需一并撤销分屏修复，再执行 `git revert --no-edit f7ba25c076934eed8f042f7f16129f8f8360c6d1`。复核差异、重新测试并补记回退原因后推送。代码回退不会恢复本地配置或已安装的程序。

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
