# Web3 Tic-Tac-Toe (Testnet Demo)

A minimal Tic-Tac-Toe smart contract with a Vite + React frontend. Players stake ETH, X (creator) goes first. Winner takes the pot; draws split the stakes.

**Educational only — not audited. Use Sepolia testnet.**

## 1) Deploy the contract (Remix)
1. Go to https://remix.ethereum.org (no plugin installs needed).
2. Create a new file `TicTacToe.sol` and paste the code from `contracts/TicTacToe.sol`.
3. Compile with 0.8.20 (or compatible).
4. Switch MetaMask to **Sepolia** and get test ETH from a faucet.
5. Deploy the contract.
6. Copy the deployed **contract address**.

## 2) Configure frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env and set VITE_CONTRACT_ADDRESS
npm run dev
```
Open the printed local URL in your browser and connect MetaMask (Sepolia).

## Gameplay
- **Create game**: set optional expected opponent, choose stake (e.g., 0.01), click *Create*. This locks your stake and waits.
- **Join game**: enter the game id and click *Join*, matching the same stake.
- **Play**: X (creator) and O (opponent) alternate turns by clicking cells.
- **Payouts**: winner receives 2x stake; draws refund each stake.
- **Timeout**: creator can cancel and refund if nobody joins after 24 hours.

## Notes
- Contract emits events: `GameCreated`, `GameJoined`, `MoveMade`, `GameFinished`.
- Frontend polls every 2s for the selected game id.
- For production-grade safety: add reentrancy guards, more thorough input validation, better error surface, and unit tests.
