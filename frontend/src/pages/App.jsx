import React, { useEffect, useMemo, useState } from 'react'
import { ethers } from 'ethers'
import ABI from '../abi/TicTacToe.json'
import '../styles.css'

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS

function useEthers() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [account, setAccount] = useState(null)
  useEffect(() => {
    if (!window.ethereum) return
    const prov = new ethers.BrowserProvider(window.ethereum)
    setProvider(prov)
    window.ethereum.on?.('accountsChanged', () => window.location.reload())
    window.ethereum.on?.('chainChanged', () => window.location.reload())
  }, [])
  const connect = async () => {
    if (!provider) throw new Error('No provider')
    const accs = await provider.send('eth_requestAccounts', [])
    const s = await provider.getSigner()
    setSigner(s)
    setAccount(accs[0])
  }
  return { provider, signer, account, connect }
}

function cellLabel(v) {
  if (v === 1) return 'X'
  if (v === 2) return 'O'
  return ''
}

export default function App() {
  const { signer, account, connect } = useEthers()
  const [gameId, setGameId] = useState('')
  const [expectedOpponent, setExpectedOpponent] = useState('')
  const [stakeEth, setStakeEth] = useState('0.01')
  const [game, setGame] = useState(null)
  const [board, setBoard] = useState(Array(9).fill(0))
  const [status, setStatus] = useState('')

  const contract = useMemo(() => {
    if (!signer || !CONTRACT_ADDRESS) return null
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer)
  }, [signer])

  const refresh = async () => {
    if (!contract || gameId === '') return
    try {
      const g = await contract.getGame(gameId)
      // g.board is array of BigInt enums
      const b = g[7].map(x => Number(x))
      setBoard(b)
      setGame({
        creator: g[0],
        opponent: g[1],
        turn: g[2],
        state: Number(g[3]),
        stake: g[4],
        winner: g[5],
        createdAt: Number(g[6]),
        moves: Number(g[8]),
      })
    } catch (e) {
      console.error(e)
      setStatus('Could not fetch game')
    }
  }

  useEffect(() => {
    const id = setInterval(refresh, 2000)
    return () => clearInterval(id)
  }, [contract, gameId])

  const createGame = async () => {
    if (!contract) return alert('Connect wallet and set VITE_CONTRACT_ADDRESS')
    setStatus('Creating game...')
    try {
      const tx = await contract.createGame(
        expectedOpponent || ethers.ZeroAddress,
        { value: ethers.parseEther(stakeEth) }
      )
      const rc = await tx.wait()
      const ev = rc.logs.find(l => l.fragment?.name === 'GameCreated')
      const gid = ev?.args?.gameId?.toString()
      setGameId(gid ?? '')
      setStatus(`Game created with id ${gid}`)
    } catch (e) {
      console.error(e)
      setStatus(e.shortMessage || e.message)
    }
  }

  const joinGame = async () => {
    setStatus('Joining game...')
    try {
      const stake = ethers.parseEther(stakeEth)
      const tx = await contract.joinGame(gameId, { value: stake })
      await tx.wait()
      setStatus('Joined!')
      await refresh()
    } catch (e) {
      console.error(e)
      setStatus(e.shortMessage || e.message)
    }
  }

  const makeMove = async (pos) => {
    setStatus('Sending move...')
    try {
      const tx = await contract.makeMove(gameId, pos)
      await tx.wait()
      setStatus('Move sent')
      await refresh()
    } catch (e) {
      console.error(e)
      setStatus(e.shortMessage || e.message)
    }
  }

  const myTurn = account && game && game.turn?.toLowerCase() === account.toLowerCase()
  const symbol = account && game ? (account.toLowerCase() === game.creator?.toLowerCase() ? 'X' : (account.toLowerCase() === game.opponent?.toLowerCase() ? 'O' : '?')) : '?'

  const stateLabel = ['WaitingForOpponent','InProgress','Finished','Canceled'][game?.state ?? 0]

  return (
    <div className="container">
      <h1>Web3 Tic-Tac-Toe</h1>

      {!account && <button className="primary" onClick={connect}>Connect Wallet</button>}

      <section>
        <h2>Create Game</h2>
        <label>Expected Opponent (optional)</label>
        <input placeholder="0x..." value={expectedOpponent} onChange={e=>setExpectedOpponent(e.target.value)} />
        <label>Stake (ETH)</label>
        <input value={stakeEth} onChange={e=>setStakeEth(e.target.value)} />
        <button onClick={createGame}>Create</button>
      </section>

      <section>
        <h2>Join / Load Game</h2>
        <label>Game ID</label>
        <input value={gameId} onChange={e=>setGameId(e.target.value)} />
        <div className="row">
          <button onClick={joinGame}>Join</button>
          <button onClick={refresh}>Refresh</button>
        </div>
        {game && (
          <div className="info">
            <p><b>State:</b> {stateLabel}</p>
            <p><b>Creator (X):</b> {game.creator}</p>
            <p><b>Opponent (O):</b> {game.opponent || '(none yet)'}</p>
            <p><b>Your symbol:</b> {symbol}</p>
            <p><b>Turn:</b> {game.turn}</p>
            <p><b>Stake (wei):</b> {game.stake?.toString?.()}</p>
            {game.winner && <p><b>Winner:</b> {game.winner}</p>}
          </div>
        )}
      </section>

      <section>
        <h2>Board</h2>
        <div className="board">
          {board.map((v, i) => (
            <button
              key={i}
              className="cell"
              disabled={!myTurn || v !== 0 || (game?.state !== 1)}
              onClick={() => makeMove(i)}>
              {cellLabel(v)}
            </button>
          ))}
        </div>
        <p className="status">{status}</p>
      </section>
    </div>
  )
}
