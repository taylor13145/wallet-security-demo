/**
 * ============================================================================
 *  ⚠️  公 开 测 试 私 钥  ⚠️   PUBLIC HARDHAT TEST KEYS — 仅限本地演示
 * ----------------------------------------------------------------------------
 *  下面几个私钥是 Hardhat 官方文档中公开的默认测试账户私钥，全世界都知道。
 *  它们只能用于本地 Hardhat 链（chainId 31337），绝对不能用于主网或任何
 *  存有真实资产的账户！任何转入这些地址的真实资产都可能被任何人转走。
 *  本项目只在本地演示“私钥泄露”的后果，不连接任何公共网络，也不会读取、
 *  收集或使用任何其他人的私钥。
 * ============================================================================
 */
const PUBLIC_TEST_KEYS = {
  // Hardhat 默认账户 #0 —— 本 Demo 中扮演“受害者”
  victim: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
  // Hardhat 默认账户 #1 —— 本 Demo 中扮演“攻击者”（收款地址）
  attacker: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
  // Hardhat 默认账户 #2 —— 本 Demo 中扮演“水龙头 / 部署者”，只负责准备演示资产
  faucet: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a",
};

const LOCAL_CHAIN_ID = 31337n;
const ALLOWED_NETWORKS = new Set(["hardhat", "localhost"]);

const BANNER = [
  "╔══════════════════════════════════════════════════════════════════════╗",
  "║  ⚠️  PUBLIC TEST KEYS ONLY ⚠️   以下为 Hardhat 公开的测试私钥          ║",
  "║  仅用于本地 Hardhat 链教学演示，绝对不要用于真实资产 / 主网！            ║",
  "╚══════════════════════════════════════════════════════════════════════╝",
].join("\n");

/** 安全护栏：只允许在本地 Hardhat 网络（chainId 31337）上运行。 */
async function assertLocalOnly(networkName, provider) {
  if (!ALLOWED_NETWORKS.has(networkName)) {
    throw new Error(`拒绝运行：网络 "${networkName}" 不是本地网络。本 Demo 只能在本地 Hardhat 链上运行。`);
  }
  const { chainId } = await provider.getNetwork();
  if (chainId !== LOCAL_CHAIN_ID) {
    throw new Error(`拒绝运行：chainId=${chainId}，只允许本地链 31337。`);
  }
}

module.exports = { PUBLIC_TEST_KEYS, BANNER, LOCAL_CHAIN_ID, assertLocalOnly };
