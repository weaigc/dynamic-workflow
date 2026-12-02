# Dynamic Workflow Skill

将带类型的 Mermaid 流程图作为 agent 工作流：支持串行、并行、验收分支、失败暂停和 HTML 报告。

此 skill 内置自包含 JavaScript 引擎，运行只需 Node.js 18 或更新版本，无需安装 npm 包。

## 安装

通过 skills.sh 的官方 CLI 安装（按提示选择目标 agent）：

```bash
npx skills add weaigc/dynamic-workflow --skill dynamic-workflow
```

安装器的 Node.js 版本要求以 skills CLI 为准；skill 引擎本身支持 Node.js 18+。也可以将本仓库完整放入你的 agent 支持的 skills 目录，保持目录名为 `dynamic-workflow`：

```bash
git clone https://github.com/weaigc/dynamic-workflow.git <你的skills目录>/dynamic-workflow
```

入口是 `SKILL.md`，运行脚本是 `scripts/dw.cjs`。请保留这两个文件的相对位置。

## 使用

先将 `DW_CLI` 设为该 skill 内脚本的绝对路径，再切换到目标项目目录执行：

```bash
export DW_CLI="/absolute/path/to/dynamic-workflow/scripts/dw.cjs"
node "$DW_CLI" --help
node "$DW_CLI" create "你的任务描述" --json
node "$DW_CLI" doctor workflow.md --json
node "$DW_CLI" run workflow.md --json
```

`create` 生成用于编写工作流的提示词，之后由 agent 编写 Markdown 定义。`run` 输出当前节点的任务和 attempt ID；agent 完成任务后通过 `submit` 交付产物及验证命令，再继续推进。完整格式、并行、验收及暂停协议见 [SKILL.md](SKILL.md)。

试用示例：先把 [examples/basic.md](examples/basic.md) 复制到项目目录，再运行 `doctor` 和 `run`。示例不会自动执行任务；由 agent 或使用者完成节点提示中的工作。

连续两次验收失败会暂停。只有在使用者决定后，才通过 `--choice retry` 或 `--choice stop` 恢复或结束。

## 验证

```bash
node tests/smoke.cjs
```

测试在临时目录执行，覆盖独立运行、验证失败、串行验收、分支、并行等待、失败暂停、恢复和停止，不使用你的正式会话目录。

## 报告与运行条件

CLI 本身不需要网络。HTML 报告的图表从 jsDelivr 加载 Mermaid，显示图表需要网络。验证命令在本机执行，工作流仍需遵守用户授权的文件与外部操作范围。

默认会话存储在 `~/.dynamic-workflow/sessions`，可通过 `DW_SESSIONS_DIR` 指定其他目录。

许可证：[MIT](LICENSE)。内置依赖的版权说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
