const vscode = require('vscode');

exports.activate = context => {
  for (const action of ['fold', 'unfold']) {
    context.subscriptions.push(vscode.commands.registerCommand(`selectionFolding.${action}`, async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      const selections = editor.selections;
      const selected = selections.filter(selection => !selection.isEmpty);

      try {
        if (!selected.length) {
          await vscode.commands.executeCommand(`editor.${action}All`);
          return;
        }

        const version = editor.document.version;
        const ranges = await vscode.commands.executeCommand('vscode.executeFoldingRangeProvider', editor.document.uri);
        // 获取折叠范围期间可能切换文件、编辑内容或移动选区，不能将旧结果应用到新状态。
        if (vscode.window.activeTextEditor !== editor || editor.document.version !== version ||
            editor.selections.length !== selections.length ||
            !editor.selections.every((selection, index) => selection.isEqual(selections[index]))) return;

        const selectionLines = [];
        let coveredThrough = -1;
        for (const range of (ranges ?? []).sort((a, b) => a.start - b.start || b.end - a.end)) {
          if (range.start <= coveredThrough) continue;
          if (selected.some(selection => {
            // 选区终点在下一行行首时，那一行并没有被选中。
            const end = selection.end.line - (selection.end.character === 0 ? 1 : 0);
            return range.start >= selection.start.line && range.start <= end;
          })) {
            selectionLines.push(range.start);
            coveredThrough = range.end;
          }
        }

        // 内置命令收到空行号数组会操作整个文件，因此空结果必须直接返回。
        if (!selectionLines.length) return;
        await vscode.commands.executeCommand(`editor.${action}`, {
          selectionLines,
          levels: editor.document.lineCount,
          direction: 'down'
        });
      } catch (error) {
        await vscode.window.showErrorMessage(`无法${action === 'fold' ? '折叠' : '展开'}代码：${error.message ?? error}`);
      }
    }));
  }
};
