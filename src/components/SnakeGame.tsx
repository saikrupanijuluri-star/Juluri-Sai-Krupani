import { useEffect, useRef, useState, useCallback } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const UP = { x: 0, y: -1 };
const DOWN = { x: 0, y: 1 };
const LEFT = { x: -1, y: 0 };
const RIGHT = { x: 1, y: 0 };
const TICK_RATE = 110;

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [nextDirection, setNextDirection] = useState<Point>(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setNextDirection(INITIAL_DIRECTION);
    setGameOver(false);
    setIsPaused(false);
    setScore(0);
    onScoreChange(0);
    generateFood(INITIAL_SNAKE);
  };

  const generateFood = (currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // Ensure food doesn't spawn on the snake
      const isOnSnake = currentSnake.some(
        segment => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    setFood(newFood);
  };

  useEffect(() => {
    generateFood(INITIAL_SNAKE);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Main Game Loop
  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        // Apply pending direction change
        const currentDir = nextDirection;
        setDirection(currentDir);

        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        // Collision: Wall
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Collision: Self
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Eat food
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          generateFood(newSnake);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, TICK_RATE);
    return () => clearInterval(intervalId);
  }, [direction, nextDirection, food, gameOver, isPaused, score, onScoreChange]);

  // Handle Input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      // If game over, any direction key or space restarts
      if (gameOver && e.key !== 'Escape') {
        resetGame();
        return;
      }

      setNextDirection((prevNext) => {
        // Evaluate input against CURRENT direction so we don't reverse
        switch (e.key) {
          case 'ArrowUp':
          case 'w':
            return direction.y === 1 ? prevNext : UP;
          case 'ArrowDown':
          case 's':
            return direction.y === -1 ? prevNext : DOWN;
          case 'ArrowLeft':
          case 'a':
            return direction.x === 1 ? prevNext : LEFT;
          case 'ArrowRight':
          case 'd':
            return direction.x === -1 ? prevNext : RIGHT;
          default:
            return prevNext;
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameOver]);


  // Rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // We use a fixed canvas size logic, but CSS scales it
    const rect = canvas.getBoundingClientRect();
    const pixelWidth = canvas.width;
    const pixelHeight = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, pixelWidth, pixelHeight);

    const cellWidth = pixelWidth / GRID_SIZE;
    const cellHeight = pixelHeight / GRID_SIZE;

    // Draw Grid (optional, adds to the aesthetic)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellWidth, 0);
        ctx.lineTo(i * cellWidth, pixelHeight);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellHeight);
        ctx.lineTo(pixelWidth, i * cellHeight);
        ctx.stroke();
    }

    // Draw Food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#e879f9'; // fuchsia-400
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(
        food.x * cellWidth + cellWidth/2,
        food.y * cellHeight + cellHeight/2,
        cellWidth * 0.4,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    snake.forEach((segment, index) => {
      ctx.shadowBlur = index === 0 ? 15 : 5;
      ctx.shadowColor = '#22d3ee'; // cyan-400
      ctx.fillStyle = index === 0 ? '#fff' : '#22d3ee';
      
      const padding = 1;
      ctx.fillRect(
        segment.x * cellWidth + padding,
        segment.y * cellHeight + padding,
        cellWidth - padding * 2,
        cellHeight - padding * 2
      );
    });
    
    // Reset shadow
    ctx.shadowBlur = 0;

  }, [snake, food, gameOver, isPaused]);

  return (
    <div className="relative w-full max-w-[500px] aspect-square bg-slate-900 border-2 border-cyan-500/30 rounded-lg shadow-[0_0_50px_rgba(34,211,238,0.1)] overflow-hidden">
      <div className="absolute inset-0 grid grid-cols-[repeat(20,minmax(0,1fr))] grid-rows-[repeat(20,minmax(0,1fr))] opacity-10 pointer-events-none">
          {Array.from({length: 400}).map((_, i) => (
             <div key={i} className="w-full h-full border-r border-b border-slate-700" />
          ))}
      </div>
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="w-full h-full relative z-10"
      />

      {gameOver && (
        <div className="absolute z-20 inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center rounded">
          <h2 className="text-4xl font-mono font-bold text-fuchsia-500 mb-4 tracking-widest drop-shadow-[0_0_15px_rgba(217,70,239,0.5)]">SYSTEM FAILURE</h2>
          <p className="text-slate-300 font-mono text-sm mb-6 uppercase tracking-widest">Score Captured: {score.toString().padStart(4, '0')}</p>
          <button 
            onClick={resetGame}
            className="px-6 py-3 border border-cyan-400 text-cyan-400 font-mono hover:bg-cyan-400 hover:text-slate-900 transition-colors rounded shadow-[0_0_10px_rgba(34,211,238,0.3)] hover:shadow-[0_0_20px_rgba(34,211,238,0.6)]"
          >
            REBOOT SYSTEM
          </button>
        </div>
      )}

      {isPaused && !gameOver && (
         <div className="absolute z-20 inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center rounded">
            <h2 className="text-3xl font-mono font-bold text-cyan-400 tracking-[0.2em] animate-pulse drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">PAUSED</h2>
         </div>
      )}
    </div>
  );
}
