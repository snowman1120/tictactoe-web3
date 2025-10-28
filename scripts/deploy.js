const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('Compiling...')
  await hre.run('compile')

  const Tic = await hre.ethers.getContractFactory('TicTacToe')
  console.log('Deploying TicTacToe...')
  const tic = await Tic.deploy()

  // support ethers v5 and v6 wait methods
  if (typeof tic.waitForDeployment === 'function') {
    await tic.waitForDeployment()
  } else if (typeof tic.deployed === 'function') {
    await tic.deployed()
  }

  console.log('TicTacToe deployed to:', tic.address)

  // write address into frontend/.env
  const envPath = path.resolve(__dirname, '..', 'frontend', '.env')
  const envContent = `VITE_CONTRACT_ADDRESS=${tic.address}\n`
  try {
    fs.writeFileSync(envPath, envContent, { encoding: 'utf8' })
    console.log('Wrote contract address to', envPath)
  } catch (err) {
    console.warn('Could not write to frontend/.env:', err.message)
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
