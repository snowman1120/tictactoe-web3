const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('Compiling...')
  await hre.run('compile')

  const Tic = await hre.ethers.getContractFactory('TicTacToe')
  console.log('Deploying TicTacToe...')

  const tic = await Tic.deploy();
  console.log('Contract deployment result:', tic);
  const address = tic.address || tic.target || tic.contractAddress;
  console.log('TicTacToe deployed to:', address);

  const envPath = path.resolve(__dirname, '..', 'frontend', '.env');
  const envContent = `VITE_CONTRACT_ADDRESS=${address}\n`;
  try {
    fs.writeFileSync(envPath, envContent, { encoding: 'utf8' });
    console.log('Wrote contract address to', envPath);
  } catch (err) {
    console.warn('Could not write to frontend/.env:', err.message);
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
