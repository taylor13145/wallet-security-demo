require("@nomicfoundation/hardhat-toolbox");

// 仅配置本地 Hardhat 网络：本项目是教学演示，不连接测试网或主网。
/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
  networks: {
    hardhat: { chainId: 31337 },
    localhost: { url: "http://127.0.0.1:8545", chainId: 31337 },
  },
};
