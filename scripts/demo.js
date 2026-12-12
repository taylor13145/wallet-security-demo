/**
 * 钱包安全科普 Demo —— 命令行叙事脚本（npm run demo）
 * 仅在 Hardhat 进程内本地链上运行，使用 Hardhat 公开测试账户。
 */
const hre = require("hardhat");
const { ethers, network } = hre;
const { PUBLIC_TEST_KEYS, BANNER, assertLocalOnly } = require("./lib/demo-keys");

const line = (s = "") => console.log(s);
const step = (n, title) => {
  line();
  line(`━━━ 第 ${n} 步：${title} ━━━`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PAUSE = process.env.DEMO_FAST === "1" ? 0 : 600;

const fmtEth = (v) => `${Number(ethers.formatEther(v)).toFixed(4)} ETH`;
const fmtTok = (v) => `${Number(ethers.formatUnits(v, 18)).toFixed(2)} DEMO`;

async function printBalances(provider, token, victim, attacker, label) {
  const rows = [
    ["受害者 (Account #0)", victim],
    ["攻击者 (Account #1)", attacker],
  ];
  line(`  【${label}】`);
  line("  角色                  地址                                          ETH 余额        DEMO 代币");
  for (const [name, addr] of rows) {
    const eth = await provider.getBalance(addr);
    const tok = await token.balanceOf(addr);
    line(`  ${name.padEnd(20)}  ${addr}  ${fmtEth(eth).padStart(12)}  ${fmtTok(tok).padStart(12)}`);
  }
}

async function main() {
  const provider = ethers.provider;
  await assertLocalOnly(network.name, provider);

  line();
  line(BANNER);
  line("  钱包安全科普 Demo —— 私钥一旦泄露，资产会被“秒转走”");
  line("  深圳市链向科技 · 仅教学演示 · 仅本地 Hardhat 链 · 未经审计");
  line(BANNER);
  await sleep(PAUSE);

  step(1, "启动本地 Hardhat 链");
  const { chainId } = await provider.getNetwork();
  const victim = new ethers.Wallet(PUBLIC_TEST_KEYS.victim, provider);
  const attacker = new ethers.Wallet(PUBLIC_TEST_KEYS.attacker, provider);
  line(`  网络：${network.name}（chainId ${chainId}），完全在本机内存中运行，不连接任何公共网络。`);
  line(`  受害者地址：${victim.address}`);
  line(`  攻击者地址：${attacker.address}`);
  await sleep(PAUSE);

  step(2, "给受害者准备演示资产");
  // 由 Hardhat 默认账户 #2 充当“水龙头”部署代币，避免花费受害者的 ETH
  const faucet = new ethers.Wallet(PUBLIC_TEST_KEYS.faucet, provider);
  const Token = await ethers.getContractFactory("DemoToken", faucet);
  const token = await Token.deploy();
  await token.waitForDeployment();
  const tokenAddr = await token.getAddress();
  await (await faucet.sendTransaction({ to: victim.address, value: ethers.parseEther("5") })).wait();
  await (await token.mint(victim.address, ethers.parseUnits("5000", 18))).wait();
  line(`  已部署演示代币 DemoToken（DEMO）：${tokenAddr}`);
  line("  水龙头给受害者转入 5 ETH，并铸造了 5000 DEMO 给受害者。");
  line("  （这些都是本地测试资产，没有任何价值。）");
  await sleep(PAUSE);

  step(3, "查看泄露前的余额");
  await printBalances(provider, token, victim.address, attacker.address, "泄露前");
  await sleep(PAUSE);

  step(4, "模拟私钥泄露（情景故事）");
  line("  小向是一名新手开发者，调试 DApp 时把钱包私钥写进了项目的 .env 文件。");
  line("  提交代码时忘了把 .env 加进 .gitignore，于是 .env 被一起推送到了公开的 GitHub 仓库。");
  line("  几分钟后，自动化扫描机器人就在公开代码里发现了这串私钥……");
  line();
  line("  ┌─ 被公开的 .env（示意）─────────────────────────────────────────────┐");
  line("  │ RPC_URL=https://...                                                │");
  line(`  │ PRIVATE_KEY=${PUBLIC_TEST_KEYS.victim} │`);
  line("  └────────────────────────────────────────────────────────────────────┘");
  line("  ⚠️ 上面是 Hardhat 公开测试私钥，仅用于演示；真实私钥绝不能出现在任何文件、聊天或截图里。");
  await sleep(PAUSE);

  step(5, "攻击者用泄露的私钥转走全部资产");
  // 关键点：攻击者并不需要受害者的授权或密码，只要拿到私钥就能以受害者身份签名。
  const stolenWallet = new ethers.Wallet(PUBLIC_TEST_KEYS.victim, provider);
  line(`  攻击者用这把私钥恢复出钱包：${stolenWallet.address}（就是受害者的地址！）`);
  line("  区块链只认签名：谁拿着私钥，谁就能控制这个地址，不需要任何密码或确认。");

  // 5a. 先转走代币（转 ETH 会花掉 gas，所以先转代币）
  const tokBal = await token.balanceOf(victim.address);
  const txTok = await token.connect(stolenWallet).transfer(attacker.address, tokBal);
  const rcTok = await txTok.wait();
  line(`  ① 转走全部 DEMO 代币：${fmtTok(tokBal)} → 攻击者   交易哈希 ${rcTok.hash}`);

  // 5b. 再转走 ETH：余额 - gas 费用，做到“几乎归零”
  const ethBal = await provider.getBalance(victim.address);
  const fee = await provider.getFeeData();
  const gasPrice = fee.gasPrice ?? ethers.parseUnits("1", "gwei");
  const gasLimit = 21000n;
  const gasCost = gasLimit * gasPrice;
  const value = ethBal - gasCost;
  const txEth = await stolenWallet.sendTransaction({
    to: attacker.address,
    value,
    gasLimit,
    gasPrice,
  });
  const rcEth = await txEth.wait();
  line(`  ② 转走几乎全部 ETH：${fmtEth(value)} → 攻击者（留下 ${Number(ethers.formatEther(gasCost)).toFixed(6)} ETH 支付 gas）  交易哈希 ${rcEth.hash}`);
  line(`  两笔交易分别在区块 #${rcTok.blockNumber} 和 #${rcEth.blockNumber} 被确认，整个过程只需几秒钟。`);
  await sleep(PAUSE);

  step(6, "查看泄露后的余额");
  await printBalances(provider, token, victim.address, attacker.address, "泄露后");
  const vEth = await provider.getBalance(victim.address);
  const vTok = await token.balanceOf(victim.address);
  line();
  line(`  结果：受害者剩下 ${fmtEth(vEth)}、${fmtTok(vTok)}；资产已经全部到了攻击者地址。`);
  line("  链上交易不可撤销，资产一旦被转走，基本无法追回。");
  await sleep(PAUSE);

  step(7, "安全建议");
  const lessons = [
    "永远不要把 .env、私钥、助记词提交到 Git / GitHub：把 .env 写进 .gitignore，提交前用 git status 检查。",
    "永远不要把私钥或助记词告诉任何人，不要截图、不要存网盘、不要发给“客服”，官方人员不会索要它们。",
    "大额资产使用硬件钱包；日常交互使用单独的小额“热钱包”，与存放大额资产的钱包分开。",
    "开发测试只用专门的测试账户和测试链，不要把存有真实资产的私钥用于开发。",
    "定期检查并撤销不再需要的代币授权（approve），警惕要求签名或授权的陌生网站和链接。",
    "一旦怀疑私钥泄露：立刻用新钱包把剩余资产转走，旧地址不要再使用。",
    "如果私钥已经上传到公开仓库，即使马上删除也没用——它可能早已被机器人记录。",
  ];
  lessons.forEach((t, i) => line(`  ${i + 1}. ${t}`));

  line();
  line(BANNER);
  line("  免责声明：本 Demo 仅用于教学演示，只在本地 Hardhat 链运行，使用 Hardhat 公开测试私钥。");
  line("  代码未经审计，禁止用于真实资产或任何恶意用途。");
  line(BANNER);
  line();
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  });
