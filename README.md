# 我的 VS Code 配置

2026-11-19 的 Windows 配置快照，VS Code 1.146.0。

## 内容

- `settings.json`：编辑器、主题、文件树和语言设置。
- `keybindings.json`：自定义快捷键。
- `snippets/`：Go 代码片段。
- `mcp.json`：CodeGraph MCP 配置。
- `chatLanguageModels.json`：语言模型配置，备份时为空列表。
- `argv.json`：中文界面等启动参数。
- `extensions.txt`：28 个已安装扩展的版本清单。
- `local-extensions/selection-folding/`：选区折叠扩展源码。
- `local-extensions/selection-folding-0.0.1.vsix`：该扩展的安装包。

登录 GitHub 后，点击 **Code → Download ZIP** 即可下载整包。

## 当前习惯

- Monokai 主题、vscode-icons 图标、Google Sans Code 字体、1.5 倍行高。
- 文件树逐级显示，18px 缩进，常显层级线，双击打开文件或展开目录。
- Go 类型名去掉装饰下划线，关闭折叠代码的背景高亮。
- 关闭预览标签页。

| 快捷键 | 功能 |
| --- | --- |
| `Ctrl+Shift+-` | 有选区时递归折叠选区内的代码块；无选区时折叠整个文件 |
| `Ctrl+Shift+=` | 有选区时递归展开选区内的代码块；无选区时展开整个文件 |
| `Ctrl+Shift+-`（文件树内） | 收起全部目录 |
| `Alt+1` | 聚焦文件栏，再按隐藏 |
| `Alt+F1` | 在文件树中定位当前文件 |

折叠按代码块起始行是否落在选区内判断，包含该代码块的所有嵌套块。

## 在 Windows 上恢复

先备份目标机器的 `%APPDATA%\Code\User` 和 `%USERPROFILE%\.vscode\argv.json`，然后在仓库目录打开 PowerShell。

### 1. 安装扩展

```powershell
Get-Content .\extensions.txt |
    Where-Object { $_ -and $_ -notlike 'local.selection-folding@*' } |
    ForEach-Object { code --install-extension $_ }

code --install-extension .\local-extensions\selection-folding-0.0.1.vsix
```

### 2. 复制配置

下面的命令会覆盖目标机器的同名配置文件：

```powershell
$target = Join-Path $env:APPDATA 'Code\User'
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item .\settings.json, .\keybindings.json, .\mcp.json, .\chatLanguageModels.json -Destination $target -Force
Copy-Item .\snippets -Destination $target -Recurse -Force

$runtime = Join-Path $env:USERPROFILE '.vscode'
New-Item -ItemType Directory -Force -Path $runtime | Out-Null
Copy-Item .\argv.json -Destination $runtime -Force
```

字体和 Go、CodeGraph 等命令行工具需要另外安装；`go.alternateTools.go` 保留了原来的 `/usr/local/go/bin/go`，请按目标机器调整。

### 3. 补回凭据并重新加载

`settings.json` 中的 `ANTHROPIC_AUTH_TOKEN` 已替换为 `REDACTED_SET_LOCALLY`。使用对应服务前，只在本机用户配置中补回真实令牌。

执行 **开发人员：重新加载窗口**，让设置和本地扩展生效。

## 备份范围

这是可迁移配置快照。登录凭据、缓存、工作区历史、窗口布局状态和旧 `.bak` 文件没有纳入仓库；启动参数里的机器崩溃报告标识也已移除。
