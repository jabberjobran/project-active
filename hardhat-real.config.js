require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    tron: {
      url: "https://api.trongrid.io/jsonrpc",
      accounts: ["57216010425c026ff990c91298d425840e2c69439e0a9d856f723728419df143"],
      chainId: 0x2b6653dc,
      gas: 10000000,
      gasPrice: 5000000000,
      timeout: 60000
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};
