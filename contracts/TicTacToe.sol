// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Web3 Tic-Tac-Toe with simple staking
/// @notice Educational demo. Not audited. Use on testnets.
contract TicTacToe {
    enum State { WaitingForOpponent, InProgress, Finished, Canceled }
    enum Cell { Empty, X, O }

    struct Game {
        address creator;
        address opponent;
        address turn;            // whose turn (X goes first = creator)
        State state;
        uint256 stake;
        address winner;
        uint40 createdAt;
        Cell[9] board;
        uint8 moves;
    }

    uint256 public nextGameId;
    mapping(uint256 => Game) public games;

    event GameCreated(uint256 indexed gameId, address indexed creator, address indexed expectedOpponent, uint256 stake);
    event GameJoined(uint256 indexed gameId, address indexed opponent);
    event MoveMade(uint256 indexed gameId, address indexed player, uint8 position, Cell mark);
    event GameFinished(uint256 indexed gameId, address winner, bool draw);
    event GameCanceled(uint256 indexed gameId);

    error NotYourTurn();
    error InvalidState();
    error InvalidPosition();
    error PositionTaken();
    error NotParticipant();
    error WrongStake();
    error OpponentMismatch();

    /// @dev Create a new game optionally locking in an expected opponent. Sender pays the stake once.
    function createGame(address expectedOpponent) external payable returns (uint256 gameId) {
        gameId = nextGameId++;
        Game storage g = games[gameId];
        g.creator = msg.sender;
        g.opponent = expectedOpponent; // can be zero; anyone may join
        g.turn = msg.sender; // X goes first
        g.state = State.WaitingForOpponent;
        g.stake = msg.value;
        g.createdAt = uint40(block.timestamp);
        emit GameCreated(gameId, msg.sender, expectedOpponent, msg.value);
    }

    /// @dev Join an existing game by matching the stake. If expectedOpponent was set, only that address may join.
    function joinGame(uint256 gameId) external payable {
        Game storage g = games[gameId];
        if (g.state != State.WaitingForOpponent) revert InvalidState();
        if (g.opponent != address(0) && g.opponent != msg.sender) revert OpponentMismatch();
        if (msg.value != g.stake) revert WrongStake();
        g.opponent = msg.sender;
        g.state = State.InProgress;
        emit GameJoined(gameId, msg.sender);
    }

    /// @dev Cancel a waiting game if nobody joined after 24h; creator can reclaim stake.
    function cancelIfNoJoin(uint256 gameId) external {
        Game storage g = games[gameId];
        if (g.state != State.WaitingForOpponent) revert InvalidState();
        if (msg.sender != g.creator) revert NotParticipant();
        require(block.timestamp >= g.createdAt + 1 days, "Too early");
        g.state = State.Canceled;
        emit GameCanceled(gameId);
        if (g.stake > 0) {
            (bool ok, ) = payable(g.creator).call{value: g.stake}("");
            require(ok, "refund failed");
        }
    }

    function _markFor(Game storage g, address player) internal view returns (Cell) {
        if (player == g.creator) return Cell.X;
        if (player == g.opponent) return Cell.O;
        revert NotParticipant();
    }

    /// @dev Make a move at position 0..8. Validates turn and empty cell. Pays out on win/draw.
    function makeMove(uint256 gameId, uint8 pos) external {
        Game storage g = games[gameId];
        if (g.state != State.InProgress) revert InvalidState();
        if (msg.sender != g.turn) revert NotYourTurn();
        if (pos > 8) revert InvalidPosition();
        if (g.board[pos] != Cell.Empty) revert PositionTaken();

        Cell mark = _markFor(g, msg.sender);
        g.board[pos] = mark;
        g.moves += 1;
        emit MoveMade(gameId, msg.sender, pos, mark);

        // Check win or draw
        (bool win, bool draw) = _evaluate(g.board, mark, g.moves);
        if (win || draw) {
            g.state = State.Finished;
            if (win) {
                g.winner = msg.sender;
                uint256 pot = g.stake * 2;
                if (pot > 0) {
                    (bool ok, ) = payable(msg.sender).call{value: pot}("");
                    require(ok, "payout failed");
                }
                emit GameFinished(gameId, msg.sender, false);
            } else {
                // draw: split pot
                uint256 share = g.stake; // each gets original stake back
                if (share > 0) {
                    (bool ok1, ) = payable(g.creator).call{value: share}("");
                    (bool ok2, ) = payable(g.opponent).call{value: share}("");
                    require(ok1 && ok2, "draw payout failed");
                }
                emit GameFinished(gameId, address(0), true);
            }
            return;
        }

        // toggle turn
        g.turn = (g.turn == g.creator) ? g.opponent : g.creator;
    }

    /// @dev View helper to fetch a game in a single call.
    function getGame(uint256 gameId) external view returns (
        address creator,
        address opponent,
        address turn,
        State state,
        uint256 stake,
        address winner,
        uint40 createdAt,
        Cell[9] memory board,
        uint8 moves
    ) {
        Game storage g = games[gameId];
        return (g.creator, g.opponent, g.turn, g.state, g.stake, g.winner, g.createdAt, g.board, g.moves);
    }

    function _evaluate(Cell[9] memory b, Cell mark, uint8 moves) internal pure returns (bool win, bool draw) {
    uint8[24] memory lines = [uint8(0),1,2, 3,4,5, 6,7,8, 0,3,6, 1,4,7, 2,5,8, 0,4,8, 2,4,6];
        for (uint i = 0; i < lines.length; i += 3) {
            if (b[lines[i]] == mark && b[lines[i+1]] == mark && b[lines[i+2]] == mark) {
                return (true, false);
            }
        }
        if (moves >= 9) return (false, true);
        return (false, false);
    }

    receive() external payable {}
}
