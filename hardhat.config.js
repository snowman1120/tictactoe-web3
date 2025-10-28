import "@nomicfoundation/hardhat-toolbox";
import path from 'path';

export default {
  solidity: "0.8.20",
  paths: {
    sources: path.resolve("./contracts"),
    tests: path.resolve("./test"),
    cache: path.resolve("./node_modules/.cache/hardhat")
  },
  defaultNetwork: 'localhost'
}

