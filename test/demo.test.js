const { expect } = require("chai");
const { ethers, network } = require("hardhat");
const { execSync } = require("child_process");
const { PUBLIC_TEST_KEYS, assertLocalOnly } = require("../scripts/lib/demo-keys");

describe("钱包安全科普 Demo", function () {
  it("使用的是 Hardhat 默认公开测试账户 #0 和 #1", async function () {
    const signers = await ethers.getSigners();
    expect(new ethers.Wallet(PUBLIC_TEST_KEYS.victim).address).to.equal(signers[0].address);
    expect(new ethers.Wallet(PUBLIC_TEST_KEYS.attacker).address).to.equal(signers[1].address);
  });

  it("安全护栏：非本地网络会被拒绝", async function () {
    await assertLocalOnly("hardhat", ethers.provider);
    let err;
    try {
      await assertLocalOnly("mainnet", ethers.provider);
    } catch (e) {
      err = e;
    }
    expect(err && err.message).to.match(/拒绝运行/);
  });

  it("用泄露的私钥可以把受害者的 DEMO 和 ETH 全部转走", async function () {
    const provider = ethers.provider;
    const victim = new ethers.Wallet(PUBLIC_TEST_KEYS.victim, provider);
    const attacker = new ethers.Wallet(PUBLIC_TEST_KEYS.attacker, provider);
    const token = await (await ethers.getContractFactory("DemoToken")).deploy();
    await token.mint(victim.address, ethers.parseUnits("5000", 18));

    const stolen = new ethers.Wallet(PUBLIC_TEST_KEYS.victim, provider);
    expect(stolen.address).to.equal(victim.address);
    const attackerTokBefore = await token.balanceOf(attacker.address);
    await (await token.connect(stolen).transfer(attacker.address, await token.balanceOf(victim.address))).wait();

    const bal = await provider.getBalance(victim.address);
    const fee = await provider.getFeeData();
    const gasPrice = fee.gasPrice;
    await (await stolen.sendTransaction({ to: attacker.address, value: bal - 21000n * gasPrice, gasLimit: 21000n, gasPrice })).wait();

    expect(await token.balanceOf(victim.address)).to.equal(0n);
    expect((await token.balanceOf(attacker.address)) - attackerTokBefore).to.equal(ethers.parseUnits("5000", 18));
    expect(await provider.getBalance(victim.address)).to.equal(0n);
  });

  it("npm run demo 能完整跑通并输出中文叙事", function () {
    this.timeout(120000);
    const out = execSync("npx hardhat run scripts/demo.js", {
      cwd: __dirname + "/..",
      env: { ...process.env, DEMO_FAST: "1" },
      encoding: "utf8",
    });
    for (const s of ["PUBLIC TEST KEYS ONLY", "第 4 步：模拟私钥泄露", "第 6 步", "安全建议", "免责声明"]) {
      expect(out).to.include(s);
    }
  });
});
