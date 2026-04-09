/**
 * NEON SNAKE - Core Game Logic
 */

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const currentScoreElement = document.getElementById('current-score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');
const overlay = document.getElementById('game-overlay');
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Game Constants
const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
canvas.width = CANVAS_SIZE;
canvas.height = CANVAS_SIZE;

// Game State
let snake = [];
let food = { x: 0, y: 0 };
let dx = GRID_SIZE;
let dy = 0;
let nextDx = GRID_SIZE;
let nextDy = 0;
let score = 0;
let highScore = localStorage.getItem('snake-high-score') || 0;
let gameRunning = false;
let gameLoopTimeout;
let gameSpeed = 120; // Initial speed in ms

// Initialize High Score Display
highScoreElement.textContent = String(highScore).padStart(3, '0');

/**
 * Game Controls
 */
function handleKeydown(e) {
    const key = e.key;
    const isUp = key === 'ArrowUp' || key === 'w' || key === 'W';
    const isDown = key === 'ArrowDown' || key === 's' || key === 'S';
    const isLeft = key === 'ArrowLeft' || key === 'a' || key === 'A';
    const isRight = key === 'ArrowRight' || key === 'd' || key === 'D';

    if (isUp && dy === 0) { nextDx = 0; nextDy = -GRID_SIZE; }
    if (isDown && dy === 0) { nextDx = 0; nextDy = GRID_SIZE; }
    if (isLeft && dx === 0) { nextDx = -GRID_SIZE; nextDy = 0; }
    if (isRight && dx === 0) { nextDx = GRID_SIZE; nextDy = 0; }
}

document.addEventListener('keydown', handleKeydown);

/**
 * Sound Simulation (Visual Feedback)
 */
function triggerHaptic(type) {
    // In a real browser, we might use Vibration API or Audio
    // For now, we'll simulate a "pulse" on the score
    currentScoreElement.style.transform = 'scale(1.2)';
    currentScoreElement.style.color = '#fff';
    setTimeout(() => {
        currentScoreElement.style.transform = 'scale(1)';
        currentScoreElement.style.color = 'var(--accent-blue)';
    }, 100);
}

/**
 * Game Mechanics
 */
function createSnake() {
    snake = [
        { x: GRID_SIZE * 5, y: GRID_SIZE * 5 },
        { x: GRID_SIZE * 4, y: GRID_SIZE * 5 },
        { x: GRID_SIZE * 3, y: GRID_SIZE * 5 }
    ];
}

function createFood() {
    food = {
        x: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)) * GRID_SIZE,
        y: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)) * GRID_SIZE
    };
    
    // Ensure food doesn't spawn on snake
    for (let part of snake) {
        if (part.x === food.x && part.y === food.y) {
            createFood();
            break;
        }
    }
}

function advanceSnake() {
    dx = nextDx;
    dy = nextDy;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Wall wrapping logic (Optional: change to game over if preferred)
    if (head.x < 0) head.x = CANVAS_SIZE - GRID_SIZE;
    if (head.x >= CANVAS_SIZE) head.x = 0;
    if (head.y < 0) head.y = CANVAS_SIZE - GRID_SIZE;
    if (head.y >= CANVAS_SIZE) head.y = 0;

    snake.unshift(head);

    const didEatFood = snake[0].x === food.x && snake[0].y === food.y;
    if (didEatFood) {
        score += 10;
        currentScoreElement.textContent = String(score).padStart(3, '0');
        triggerHaptic('eat');
        createFood();
        // Speed up slightly
        if (gameSpeed > 50) gameSpeed -= 1;
    } else {
        snake.pop();
    }
}

function checkGameOver() {
    // Self collision
    for (let i = 4; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
    }
    return false;
}

/**
 * Rendering
 */
function clearCanvas() {
    ctx.fillStyle = "rgba(5, 10, 15, 0.4)"; // Slight trail effect
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        const isHead = index === 0;
        ctx.fillStyle = isHead ? '#fff' : 'var(--accent-green)';
        ctx.shadowBlur = isHead ? 15 : 5;
        ctx.shadowColor = 'var(--accent-green)';
        
        // Rounded rectangles for smooth look
        const r = 4;
        const x = part.x + 1;
        const y = part.y + 1;
        const w = GRID_SIZE - 2;
        const h = GRID_SIZE - 2;
        
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
    });
    ctx.shadowBlur = 0; // Reset shadow for next draw
}

function drawFood() {
    ctx.fillStyle = 'var(--accent-red)';
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'var(--accent-red)';
    
    ctx.beginPath();
    ctx.arc(food.x + GRID_SIZE / 2, food.y + GRID_SIZE / 2, GRID_SIZE / 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
}

/**
 * Main Loop
 */
function main() {
    if (checkGameOver()) {
        endGame();
        return;
    }

    gameLoopTimeout = setTimeout(function onTick() {
        clearCanvas();
        drawFood();
        advanceSnake();
        drawSnake();
        main();
    }, gameSpeed);
}

/**
 * Game State Management
 */
function startGame() {
    score = 0;
    dx = GRID_SIZE;
    dy = 0;
    nextDx = GRID_SIZE;
    nextDy = 0;
    gameSpeed = 120;
    currentScoreElement.textContent = '000';
    
    startScreen.classList.add('hidden');
    overlay.classList.add('hidden');
    
    createSnake();
    createFood();
    gameRunning = true;
    main();
}

function endGame() {
    gameRunning = false;
    clearTimeout(gameLoopTimeout);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snake-high-score', highScore);
        highScoreElement.textContent = String(highScore).padStart(3, '0');
    }
    
    finalScoreElement.textContent = score;
    overlay.classList.remove('hidden');
    document.getElementById('overlay-title').textContent = "GAME OVER";
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// Initial Draw
clearCanvas();
