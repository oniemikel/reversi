class Reversi {
    constructor() {
        this.board = [];
        this.currentPlayer = 1;
        this.initBoard();
        this.initUI();
        this.undoStack = [];
        this.difficulty = 'easy'; // 仮設定
        this.timer = null;
        this.startTime = null;
    }

    initBoard() {
        this.board = Array.from({ length: 8 }, () => Array(8).fill(0));
        this.board[3][3] = this.board[4][4] = 1;
        this.board[3][4] = this.board[4][3] = 2;
        this.renderBoard();
    }

    initUI() {
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.initBoard();
            this.clearMessage();
            this.stopTimer();
        });

        document.getElementById('undoBtn').addEventListener('click', () => {
            this.undoMove();
        });
    }

    renderBoard() {
        const boardElement = document.getElementById('board');
        boardElement.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                cell.addEventListener('click', () => this.handleMove(i, j));

                if (this.board[i][j] === 1) {
                    const piece = document.createElement('div');
                    piece.className = 'piece piece-black';
                    cell.appendChild(piece);
                } else if (this.board[i][j] === 2) {
                    const piece = document.createElement('div');
                    piece.className = 'piece piece-white';
                    cell.appendChild(piece);
                }

                boardElement.appendChild(cell);
            }
        }
    }

    handleMove(row, col) {
        if (this.isValidMove(row, col, this.currentPlayer)) {
            this.saveBoardState();
            this.makeMove(row, col, this.currentPlayer);
            this.renderBoard();
            this.switchPlayer();

            const winner = this.getWinner();
            if (winner !== 0) {
                this.showWinner(winner);
                this.stopTimer();
            } else {
                this.startTimer();
                if (this.currentPlayer === 2) {
                    this.makeAIMove();
                }
            }
        }
    }

    isValidMove(row, col, player) {
        if (this.board[row][col] !== 0) return false;

        const opponent = player === 1 ? 2 : 1;
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1], [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];

        for (const [dx, dy] of directions) {
            let x = row + dx;
            let y = col + dy;
            let hasOpponentBetween = false;

            while (x >= 0 && x < 8 && y >= 0 && y < 8 && this.board[x][y] === opponent) {
                x += dx;
                y += dy;
                hasOpponentBetween = true;
            }

            if (hasOpponentBetween && x >= 0 && x < 8 && y >= 0 && y < 8 && this.board[x][y] === player) {
                return true;
            }
        }
        return false;
    }

    makeMove(row, col, player) {
        const opponent = player === 1 ? 2 : 1;
        this.board[row][col] = player;

        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1], [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];

        for (const [dx, dy] of directions) {
            let x = row + dx;
            let y = col + dy;
            const flipPositions = [];

            while (x >= 0 && x < 8 && y >= 0 && y < 8 && this.board[x][y] === opponent) {
                flipPositions.push([x, y]);
                x += dx;
                y += dy;
            }

            if (flipPositions.length > 0 && x >= 0 && x < 8 && y >= 0 && y < 8 && this.board[x][y] === player) {
                for (const [fx, fy] of flipPositions) {
                    this.board[fx][fy] = player;
                }
            }
        }
    }

    getWinner() {
        let black = 0, white = 0;
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                if (this.board[i][j] === 1) black++;
                if (this.board[i][j] === 2) white++;
            }
        }

        const total = black + white;
        if (total === 64 || black === 0 || white === 0) {
            if (black > white) return 1;
            else if (white > black) return 2;
            else return 3;
        }
        return 0;
    }

    undoMove() {
        if (this.undoStack.length > 0) {
            this.board = this.undoStack.pop();
            this.renderBoard();
            this.switchPlayer();
            this.clearMessage();
            this.stopTimer();
        }
    }

    saveBoardState() {
        const state = JSON.parse(JSON.stringify(this.board));
        this.undoStack.push(state);
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    }

    showWinner(winner) {
        const msg = document.getElementById('message');
        if (winner === 1) msg.textContent = '黒（Player 1）の勝ち！';
        else if (winner === 2) msg.textContent = '白（Player 2）の勝ち！';
        else msg.textContent = '引き分け！';
    }

    clearMessage() {
        document.getElementById('message').textContent = '';
    }

    startTimer() {
        if (this.timer) return;
        this.startTime = Date.now();
        this.timer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            document.getElementById('timer').textContent = `経過時間: ${elapsed}秒`;
        }, 1000);
    }

    stopTimer() {
        clearInterval(this.timer);
        this.timer = null;
        document.getElementById('timer').textContent = '';
    }

    makeAIMove() {
        // 簡易AI: 有効手の中からランダムに選ぶ
        const validMoves = [];
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                if (this.isValidMove(i, j, this.currentPlayer)) validMoves.push([i, j]);
            }
        }
        if (validMoves.length === 0) return;

        const [row, col] = validMoves[Math.floor(Math.random() * validMoves.length)];
        setTimeout(() => {
            this.handleMove(row, col);
        }, 500);
    }
}

const game = new Reversi();
