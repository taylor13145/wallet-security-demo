/**
 * 把编译好的 DemoToken ABI 和字节码导出到 frontend/demo-token-artifact.js，
 * 让前端页面可以直接在本地链上部署演示代币（npm run export:frontend）。
 */
const fs = require("fs");
const path = require("path");

const artifactPath = path.join(__dirname, "..", "artifacts", "contracts", "DemoToken.sol", "DemoToken.json");
if (!fs.existsSync(artifactPath)) {
  console.error("找不到编译产物，请先运行 npm run compile");
  process.exit(1);
}
const { abi, bytecode } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
const out = path.join(__dirname, "..", "frontend", "demo-token-artifact.js");
const header =
  "// 由 scripts/export-frontend.js 自动生成，请勿手改。DemoToken 仅用于本地教学演示，未经审计。\n";
fs.writeFileSync(out, header + "const DEMO_TOKEN_ARTIFACT = " + JSON.stringify({ abi, bytecode }) + ";\n");
console.log("已写入", path.relative(process.cwd(), out));
