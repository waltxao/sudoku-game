// ===== 数独游戏逻辑 =====

class Sudoku {
    constructor() {
        this.board = [];
        this.solution = [];
        this.selectedCell = null;
        this.history = [];
        this.timer = null;
        this.seconds = 0;
        this.currentLevel = 'easy';
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.bindEvents();
        this.newGame();
    }
    
    // 生成完整的数独解
    generateSolution() {
        const board = Array(9).fill(null).map(() => Array(9).fill(0));
        this.solveSudoku(board);
        return board;
    }
    
    // 解数独（回溯法）
    solveSudoku(board) {
        const empty = this.findEmpty(board);
        if (!empty) return true;
        
        const [row, col] = empty;
        const nums = this.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        
        for (const num of nums) {
            if (this.isValid(board, row, col, num)) {
                board[row][col] = num;
                if (this.solveSudoku(board)) return true;
                board[row][col] = 0;
            }
        }
        return false;
    }
    
    // 找空位
    findEmpty(board) {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (board[r][c] === 0) return [r, c];
            }
        }
        return null;
    }
    
    // 检查数字是否有效
    isValid(board, row, col, num) {
        // 检查行
        for (let c = 0; c < 9; c++) {
            if (board[row][c] === num) return false;
        }
        
        // 检查列
        for (let r = 0; r < 9; r++) {
            if (board[r][col] === num) return false;
        }
        
        // 检查3x3宫
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                if (board[r][c] === num) return false;
            }
        }
        
        return true;
    }
    
    // 洗牌数组
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    // 挖空（根据难度）
    createPuzzle(board, level) {
        const puzzle = board.map(row => [...row]);
        let attempts;
        
        switch(level) {
            case 'easy':
                attempts = 30;
                break;
            case 'medium':
                attempts = 45;
                break;
            case 'hard':
                attempts = 55;
                break;
            default:
                attempts = 30;
        }
        
        while (attempts > 0) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            if (puzzle[row][col] !== 0) {
                puzzle[row][col] = 0;
                attempts--;
            }
        }
        
        return puzzle;
    }
    
    // 创建游戏面板
    createBoard() {
        const board = document.getElementById('board');
        board.innerHTML = '';
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            board.appendChild(cell);
        }
    }
    
    // 绑定事件
    bindEvents() {
        // 格子点击
        document.getElementById('board').addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                this.selectCell(e.target);
            }
        });
        
        // 数字键盘
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.dataset.num);
                this.fillNumber(num);
            });
        });
        
        // 难度选择
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentLevel = btn.dataset.level;
                this.newGame();
            });
        });
        
        // 操作按钮
        document.getElementById('newGame').addEventListener('click', () => this.newGame());
        document.getElementById('undo').addEventListener('click', () => this.undo());
        document.getElementById('erase').addEventListener('click', () => this.erase());
        document.getElementById('hint').addEventListener('click', () => this.hint());
        
        // 键盘输入
        document.addEventListener('keydown', (e) => {
            if (e.key >= '1' && e.key <= '9') {
                this.fillNumber(parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                this.erase();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
                       e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                this.moveSelection(e.key);
            }
        });
    }
    
    // 选择格子
    selectCell(cell) {
        // 清除之前的选择
        document.querySelectorAll('.cell').forEach(c => {
            c.classList.remove('selected', 'highlight', 'same-number');
        });
        
        this.selectedCell = cell;
        cell.classList.add('selected');
        
        // 高亮相关格子
        const value = cell.textContent;
        if (value) {
            const num = parseInt(value);
            document.querySelectorAll('.cell').forEach(c => {
                if (c.textContent == num && c !== cell) {
                    c.classList.add('same-number');
                }
            });
        }
        
        // 高进行列和宫
        const index = parseInt(cell.dataset.index);
        const row = Math.floor(index / 9);
        const col = index % 9;
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        document.querySelectorAll('.cell').forEach(c => {
            const i = parseInt(c.dataset.index);
            const r = Math.floor(i / 9);
            const co = i % 9;
            const br = Math.floor(r / 3) * 3;
            const bc = Math.floor(co / 3) * 3;
            
            if ((r === row || co === col || (br === boxRow && bc === boxCol)) && c !== cell) {
                c.classList.add('highlight');
            }
        });
    }
    
    // 填充数字
    fillNumber(num) {
        if (!this.selectedCell) return;
        
        const index = parseInt(this.selectedCell.dataset.index);
        const row = Math.floor(index / 9);
        const col = index % 9;
        
        // 保存历史
        this.history.push({
            cell: this.selectedCell,
            oldValue: this.board[row][col],
            newValue: num
        });
        
        // 更新数据
        this.board[row][col] = num;
        this.selectedCell.textContent = num || '';
        
        // 清除错误标记
        this.selectedCell.classList.remove('error');
        
        // 检查是否填满
        this.checkComplete();
        
        // 重新高亮
        this.selectCell(this.selectedCell);
    }
    
    // 清除
    erase() {
        if (!this.selectedCell) return;
        if (this.selectedCell.classList.contains('fixed')) return;
        
        const index = parseInt(this.selectedCell.dataset.index);
        const row = Math.floor(index / 9);
        const col = index % 9;
        
        this.history.push({
            cell: this.selectedCell,
            oldValue: this.board[row][col],
            newValue: 0
        });
        
        this.board[row][col] = 0;
        this.selectedCell.textContent = '';
        this.selectedCell.classList.remove('error');
        
        this.selectCell(this.selectedCell);
    }
    
    // 撤销
    undo() {
        if (this.history.length === 0) {
            this.showMessage('没有可撤销的操作', 'error');
            return;
        }
        
        const last = this.history.pop();
        const index = parseInt(last.cell.dataset.index);
        const row = Math.floor(index / 9);
        const col = index % 9;
        
        this.board[row][col] = last.oldValue;
        last.cell.textContent = last.oldValue || '';
        last.cell.classList.remove('error');
        
        // 检查是否固定
        if (this.solution[row][col] === last.oldValue) {
            last.cell.classList.add('fixed');
        }
        
        this.selectCell(last.cell);
    }
    
    // 提示
    hint() {
        if (!this.selectedCell) {
            this.showMessage('请先选择一个空格', 'error');
            return;
        }
        
        const cell = this.selectedCell;
        if (cell.classList.contains('fixed')) {
            this.showMessage('这个格子不能修改', 'error');
            return;
        }
        
        const index = parseInt(cell.dataset.index);
        const row = Math.floor(index / 9);
        const col = index % 9;
        const correct = this.solution[row][col];
        
        this.history.push({
            cell: cell,
            oldValue: this.board[row][col],
            newValue: correct
        });
        
        this.board[row][col] = correct;
        cell.textContent = correct;
        cell.classList.add('highlight');
        setTimeout(() => cell.classList.remove('highlight'), 1000);
        
        this.checkComplete();
    }
    
    // 检查完成
    checkComplete() {
        let filled = true;
        let correct = true;
        
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.board[r][c] === 0) filled = false;
                if (this.board[r][c] !== this.solution[r][c]) correct = false;
            }
        }
        
        if (filled) {
            if (correct) {
                this.victory();
            } else {
                this.showMessage('填写错误，请检查！', 'error');
            }
        }
    }
    
    // 胜利
    victory() {
        clearInterval(this.timer);
        
        // 标记所有格子
        document.querySelectorAll('.cell').forEach(c => {
            c.classList.add('victory');
        });
        
        this.showMessage('🎉 恭喜！你赢了！', 'success');
    }
    
    // 新游戏
    newGame() {
        // 重置
        this.board = [];
        this.solution = [];
        this.history = [];
        this.selectedCell = null;
        this.seconds = 0;
        
        clearInterval(this.timer);
        
        // 生成数独
        this.solution = this.generateSolution();
        this.board = this.createPuzzle(this.solution, this.currentLevel);
        
        // 渲染
        this.render();
        
        // 开始计时
        this.startTimer();
        
        this.showMessage('新游戏开始！', 'success');
    }
    
    // 渲染棋盘
    render() {
        const cells = document.querySelectorAll('.cell');
        
        cells.forEach((cell, index) => {
            const row = Math.floor(index / 9);
            const col = index % 9;
            const value = this.board[row][col];
            
            cell.textContent = value || '';
            cell.classList.remove('fixed', 'selected', 'highlight', 'same-number', 'error', 'victory');
            
            if (this.solution[row][col] === value && value !== 0) {
                cell.classList.add('fixed');
            }
        });
    }
    
    // 计时器
    startTimer() {
        document.getElementById('time').textContent = '00:00';
        
        this.timer = setInterval(() => {
            this.seconds++;
            const min = Math.floor(this.seconds / 60).toString().padStart(2, '0');
            const sec = (this.seconds % 60).toString().padStart(2, '0');
            document.getElementById('time').textContent = `${min}:${sec}`;
        }, 1000);
    }
    
    // 移动选择
    moveSelection(key) {
        if (!this.selectedCell) return;
        
        let index = parseInt(this.selectedCell.dataset.index);
        let row = Math.floor(index / 9);
        let col = index % 9;
        
        switch(key) {
            case 'ArrowUp': row = Math.max(0, row - 1); break;
            case 'ArrowDown': row = Math.min(8, row + 1); break;
            case 'ArrowLeft': col = Math.max(0, col - 1); break;
            case 'ArrowRight': col = Math.min(8, col + 1); break;
        }
        
        const newIndex = row * 9 + col;
        const newCell = document.querySelector(`.cell[data-index="${newIndex}"]`);
        this.selectCell(newCell);
    }
    
    // 显示消息
    showMessage(text, type = '') {
        const msg = document.getElementById('message');
        msg.textContent = text;
        msg.className = 'message show ' + type;
        
        setTimeout(() => {
            msg.classList.remove('show');
        }, 2000);
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    new Sudoku();
});