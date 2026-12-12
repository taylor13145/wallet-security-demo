# 钱包安全科普 Demo：私钥泄露，资产被“秒转走”

一个面向普通用户和开发者的**钱包安全教学演示项目**：在**本地 Hardhat 链**上，用 Hardhat 公开的测试账户，一步步演示“私钥一旦泄露，攻击者就能立刻转走这个地址上的全部资产”，并给出安全建议。适合用作公众号「Dapp开发」、课程或社群分享的演示素材。

> ⚠️ **公开测试私钥警告**：本项目脚本和前端中写死的私钥，全部是 **Hardhat 官方公开的默认测试账户私钥**，全世界都知道。它们**只能用于本地 Hardhat 链**，**绝对不要**用于主网或任何存有真实资产的账户。

> ⚠️ **未经审计警告**：本项目代码**未经任何第三方审计**，仅供教学演示，请勿用于真实资产。

## 这个 Demo 演示什么

- 区块链“只认签名，不认人”：谁拿到私钥，谁就能以这个地址的身份发起交易，不需要密码、手机或本人确认。
- 常见的泄露途径：把私钥写进 `.env` 并误提交到公开的 GitHub 仓库、截图、存网盘、发给假“客服”等。
- 泄露之后资产会在几秒内被转走，而且链上交易**不可撤销**。

## 技术栈

- Hardhat 2 + ethers.js v6（命令行演示脚本）
- 演示代币：`contracts/DemoToken.sol`，一个极简 ERC20（DEMO），仅用于本地演示
- 前端：单文件静态页面 `frontend/index.html` + ethers.js v6（CDN 引入并带 SRI 完整性校验，无框架）
- 本地链：Hardhat Network（chainId `31337`）

## 演示角色

| 角色 | Hardhat 账户 | 地址 | 说明 |
|------|------|------|------|
| 受害者 | Account #0 | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | 私钥被泄露的一方 |
| 攻击者 | Account #1 | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | 接收被转走资产的地址 |
| 水龙头 / 部署者 | Account #2 | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` | 只负责部署演示代币、准备演示资产 |

以上全部是 Hardhat 公开测试账户。

## 快速开始

需要 Node.js 18 或更高版本。

```bash
cd wallet-security-demo
npm install
npm run demo
```

`npm run demo` 会在 Hardhat 进程内的本地链上运行，不需要另外启动节点，也不会连接任何公共网络。
如果想跳过分步停顿，可以运行 `DEMO_FAST=1 npm run demo`。

### 命令行演示的故事流程

1. **启动本地链**：在本机内存中的 Hardhat 链（chainId 31337）上运行。
2. **准备资产**：部署演示代币 DEMO，水龙头给受害者 5 ETH，并铸造 5000 DEMO。
3. **泄露前余额**：打印受害者和攻击者的 ETH、DEMO 余额。
4. **模拟泄露**：讲述新手开发者把私钥写进 `.env`、误提交到公开 GitHub 的情景，并展示被公开的 `.env`（内容是 Hardhat 公开测试私钥）。
5. **资产被转走**：攻击者用泄露的私钥恢复出受害者的钱包，先转走全部 DEMO，再转走几乎全部 ETH（只留下支付 gas 的零头）。
6. **泄露后余额**：受害者 ETH 和 DEMO 归零，资产到了攻击者地址。
7. **安全建议**：不要提交 `.env`、不要分享私钥/助记词、使用硬件钱包、开发只用测试账户、撤销无用授权、怀疑泄露立即转移到新钱包等。

脚本开头和结尾都会打印 **PUBLIC TEST KEYS ONLY** 警告横幅。脚本内置安全护栏：只允许在本地网络（`hardhat` / `localhost`，chainId 31337）上运行。

### 可选：可视化前端

前端需要一个正在运行的本地节点：

```bash
# 终端 1：启动本地链
npm run node

# 终端 2：启动前端静态服务
npm run frontend
```

然后在浏览器打开 http://127.0.0.1:3000 ：

1. 点击 **「① 连接本地链并准备资产」**：页面连接 `http://127.0.0.1:8545`，检查 chainId 是否为 31337，部署演示代币并给受害者准备 ETH 和 DEMO。
2. 点击 **「② 模拟私钥泄露并被转走」**：页面按同样的故事逐步展示泄露过程和余额变化，受害者余额条会降到 0。
3. 演示结束后可点击 **「↺ 重新准备资产」** 再演示一次。

前端不连接 MetaMask，也不会要求输入任何私钥。页面需要联网加载 CDN 上的 ethers.js。
如果修改了 `DemoToken.sol`，请运行 `npm run export:frontend` 重新导出前端使用的 ABI 和字节码。

### 测试

```bash
npm test
```

测试会检查：使用的确实是 Hardhat 默认账户 #0 / #1、非本地网络会被安全护栏拒绝、泄露私钥后资产被全部转走、`npm run demo` 能完整跑通。

## 常用命令

| 命令 | 作用 |
|------|------|
| `npm run demo` | 运行命令行演示（推荐） |
| `npm run compile` | 编译合约 |
| `npm test` | 运行测试 |
| `npm run node` | 启动本地 Hardhat 节点（前端需要） |
| `npm run frontend` | 启动前端静态服务（端口 3000） |
| `npm run export:frontend` | 编译并把 DemoToken 的 ABI / 字节码导出到前端 |

## 目录结构

```
wallet-security-demo/
├── contracts/DemoToken.sol        # 演示用 ERC20（DEMO），仅本地使用
├── scripts/
│   ├── demo.js                    # 命令行演示脚本（npm run demo）
│   ├── export-frontend.js         # 导出前端所需的合约 ABI / 字节码
│   └── lib/demo-keys.js           # Hardhat 公开测试私钥 + 本地链安全护栏
├── test/demo.test.js              # 测试
├── frontend/
│   ├── index.html                 # 可视化演示页面
│   └── demo-token-artifact.js     # 自动生成的 ABI / 字节码
├── .env.example                   # 只写明“永远不要放入真实私钥”
├── hardhat.config.js              # 只配置本地网络
└── package.json
```

## 安全建议（演示要点）

- 永远不要把 `.env`、私钥、助记词提交到 Git / GitHub；把 `.env` 写进 `.gitignore`，提交前检查。
- 永远不要把私钥或助记词告诉任何人，不要截图、存网盘或发给“客服”。
- 大额资产使用硬件钱包，日常交互使用单独的小额钱包。
- 开发测试只用专门的测试账户和测试链。
- 定期检查并撤销不再需要的代币授权（approve），警惕陌生网站和链接。
- 怀疑私钥泄露时，立刻把剩余资产转移到全新钱包，旧地址不要再使用。

## 免责声明

- 本项目**仅用于教学演示和安全科普**。
- **只在本地 Hardhat 测试链上运行**，不连接测试网或主网，不发送任何真实交易。
- 项目中出现的私钥均为 **Hardhat 公开测试私钥**，不得用于真实资产。
- 本项目**不会**收集、读取或保存任何其他人的私钥或助记词。
- 代码**未经审计**。
- **禁止**将本项目用于真实资产或任何恶意用途；因不当使用造成的损失，作者不承担责任。

## 相关项目

- [simple-staking-dapp](https://github.com/taylor13145/simple-staking-dapp)：面向初学者的质押 DApp 示例

## License

MIT，见 [LICENSE](./LICENSE)。© 2026 taylor13145 · 深圳市链向科技
