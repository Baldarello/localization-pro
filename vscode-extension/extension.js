// TnT LocalizationPro — adds the MCP server entry to .vscode/mcp.json
const vscode = require("vscode");
const fs = require("fs");
const path = require("path");

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand("tnt.addMcpServer", async () => {
      const ws = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0];
      if (!ws) { vscode.window.showErrorMessage("Open a folder first."); return; }
      const dir = path.join(ws.uri.fsPath, ".vscode");
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, "mcp.json");
      let json = { inputs: [], servers: {} };
      if (fs.existsSync(file)) {
        try { json = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { /* overwrite */ }
      }
      json.servers = json.servers || {};
      json.servers["localizationpro"] = {
        type: "http",
        url: "https://localizationpro-api.tnl.one/api/v1/mcp",
        headers: { "X-Api-Key-Prefix": "{{input:tnt-api-key-prefix}}", Authorization: "Bearer {{input:tnt-api-key-secret}}" },
      };
      json.inputs = json.inputs || [];
      if (!json.inputs.some((i) => i.id === "tnt-api-key-prefix"))
        json.inputs.push({ type: "promptString", id: "tnt-api-key-prefix", description: "LocalizationPro API key prefix (visible part, e.g. tnt_pk_...)" });
      if (!json.inputs.some((i) => i.id === "tnt-api-key-secret"))
        json.inputs.push({ type: "promptString", id: "tnt-api-key-secret", description: "LocalizationPro API key secret", password: true });
      fs.writeFileSync(file, JSON.stringify(json, null, 2) + "\n");
      vscode.window.showInformationMessage("TnT: added LocalizationPro MCP server to .vscode/mcp.json");
    })
  );
}

function deactivate() {}
module.exports = { activate, deactivate };
