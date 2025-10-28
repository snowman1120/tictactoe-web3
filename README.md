**Web3 Tic‑Tac‑Toe**

- Minimal on‑chain Tic‑Tac‑Toe with optional staking and a Vite + React frontend.
- Built with Hardhat (solidity 0.8.20) and ethers v6.
- Educational demo — not audited. Use local chain or testnets only.

**Tech Stack**
- `contracts`: Solidity smart contract (`contracts/TicTacToe.sol:1`).
- `hardhat`: Compile/deploy scripts (`hardhat.config.js:1`, `scripts/deploy.cjs:1`, `scripts/deploy.js:1`).
- `frontend`: Vite + React dapp using ethers v6 (`frontend/package.json:1`, `frontend/src/pages/App.jsx:1`).

**Project Structure**
- `contracts/TicTacToe.sol` — core game logic with simple staking and events.
- `scripts/deploy.cjs` — deploys contract to the selected Hardhat network and writes `frontend/.env` with `VITE_CONTRACT_ADDRESS`.
- `frontend/` — UI to create/join games and play on chain.

**Prerequisites**
- Node.js 18+ and npm.
- MetaMask (or compatible) in your browser.

**Quickstart (Local Hardhat + Frontend)**
- Install deps (root and frontend):
  - `npm install`
  - `cd frontend && npm install`
- Start a local Hardhat node in one terminal:
  - `npm run node` (from repo root)
- Deploy the contract to localhost in another terminal:
  - `npm run deploy:local` (from repo root)
  - This writes `frontend/.env` with `VITE_CONTRACT_ADDRESS=...`
- Run the frontend:
  - `cd frontend && npm run dev`
  - Open the printed URL and connect MetaMask.

**MetaMask (Localhost 8545)**
- Add a network with RPC `http://127.0.0.1:8545` and chain id `31337`.
- Import a private key from one of the Hardhat accounts printed in the node logs.

**Using an Existing/Testnet Deployment**
- Option A: Deploy via Remix using the source at `contracts/TicTacToe.sol`.
- Option B: Extend Hardhat networks and deploy with your keys (not included by default).
- Then set the frontend address:
  - Create `frontend/.env` with `VITE_CONTRACT_ADDRESS=0xYourDeployedAddress`.
  - Start the app: `cd frontend && npm run dev`.

**Core Contract** (`contracts/TicTacToe.sol:1`)
- Game lifecycle: `createGame(expectedOpponent)` → `joinGame(gameId)` → `makeMove(gameId, pos)`.
- States: WaitingForOpponent, InProgress, Finished, Canceled.
- Payouts: winner gets 2× stake; draws refund each stake; creator can cancel after 24h if no join.
- Events: `GameCreated`, `GameJoined`, `MoveMade`, `GameFinished`, `GameCanceled`.

**Frontend Notes** (`frontend/src/pages/App.jsx:1`)
- Uses ethers v6 and polls every 2s for the selected game id.
- Requires `VITE_CONTRACT_ADDRESS` in `frontend/.env`.
- Actions: create game with optional expected opponent + stake (ETH), join by id, click cells to move.

**NPM Scripts**
- Root:
  - `npm run node` — start local Hardhat node.
  - `npm run deploy:local` — compile and deploy, then write `frontend/.env`.
- Frontend:
  - `npm run dev` — Vite dev server.
  - `npm run build` — production build.
  - `npm run preview` — preview built app.

**Troubleshooting**
- “Connect wallet and set VITE_CONTRACT_ADDRESS”: ensure you deployed and `frontend/.env` exists, or set the address manually.
- Wrong network: switch MetaMask to Localhost 8545 (31337) or the testnet you deployed to.
- Ethers v5/v6 differences: frontend assumes v6; deploy scripts handle both wait styles.

**Security & Disclaimer**
- This code is for learning. It is not audited. Do not use with real funds.

