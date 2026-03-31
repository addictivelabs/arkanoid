import { Ball, Paddle, Brick, GameState } from './types';
import { updateBall, handleWallCollision, handlePaddleCollision, handleBrickCollision, resetBall } from './ball';
import { updatePaddle, createPaddle } from './paddle';
import { createBricks } from './bricks';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private ball: Ball;
  private paddle: Paddle;
  private bricks: Brick[];
  private state: GameState;
  private keys: Set<string> = new Set();
  private lastTime: number = 0;
  private animationId: number = 0;
  private mouseX: number | null = null;

  constructor(canvasId: string) {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas context');
    this.ctx = ctx;

    this.ball = { x: 0, y: 0, width: 0, height: 0, color: '', radius: 0, speed: 0, velocity: { x: 0, y: 0 } };
    this.paddle = createPaddle();
    this.bricks = [];
    this.state = this.createInitialState();

    this.setupInputHandlers();
  }

  private createInitialState(): GameState {
    return {
      score: 0,
      lives: 3,
      level: 1,
      isRunning: false,
      isGameOver: false,
      isPaused: false,
      isWon: false,
    };
  }

  private setupInputHandlers(): void {
    document.addEventListener('keydown', (e) => {
      this.keys.add(e.key);
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        this.togglePause();
      }
      if (e.key === 'Enter' && (this.state.isGameOver || this.state.isWon)) {
        this.restart();
      }
    });

    document.addEventListener('keyup', (e) => {
      this.keys.delete(e.key);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      this.mouseX = (e.clientX - rect.left) * scaleX;
    });

    this.canvas.addEventListener('click', () => {
      if (!this.state.isRunning) {
        this.state.isRunning = true;
      }
    });
  }

  private togglePause(): void {
    if (this.state.isGameOver || this.state.isWon) return;
    this.state.isPaused = !this.state.isPaused;
  }

  start(): void {
    this.ball = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 100, width: 16, height: 16, color: '#ffffff', radius: 8, speed: 5, velocity: { x: 0, y: -5 } };
    this.paddle = createPaddle();
    this.bricks = createBricks();
    this.state = this.createInitialState();
    this.state.isRunning = true;
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  restart(): void {
    cancelAnimationFrame(this.animationId);
    this.start();
  }

  private gameLoop = (timestamp: number): void => {
    const deltaTime = Math.min((timestamp - this.lastTime) / 16.67, 2);
    this.lastTime = timestamp;

    if (!this.state.isPaused && this.state.isRunning) {
      this.update(deltaTime);
    }
    this.render();

    this.animationId = requestAnimationFrame(this.gameLoop);
  };

  private update(deltaTime: number): void {
    if (this.mouseX !== null) {
      this.paddle.x = this.mouseX - this.paddle.width / 2;
      this.paddle.x = Math.max(0, Math.min(CANVAS_WIDTH - this.paddle.width, this.paddle.x));
    } else {
      updatePaddle(this.paddle, this.keys, CANVAS_WIDTH);
    }

    updateBall(this.ball, deltaTime);

    const wallCollision = handleWallCollision(this.ball, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (wallCollision === 'bottom') {
      this.state.lives--;
      if (this.state.lives <= 0) {
        this.state.isGameOver = true;
        this.state.isRunning = false;
      } else {
        resetBall(this.ball);
      }
    }

    handlePaddleCollision(this.ball, this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);

    for (let i = this.bricks.length - 1; i >= 0; i--) {
      const brick = this.bricks[i];
      if (!brick) continue;
      const collision = handleBrickCollision(this.ball, brick.x, brick.y, brick.width, brick.height);
      if (collision) {
        brick.health--;
        if (brick.health <= 0) {
          this.state.score += brick.points;
          this.bricks.splice(i, 1);
        }
      }
    }

    if (this.bricks.length === 0) {
      this.state.isWon = true;
      this.state.isRunning = false;
    }
  }

  private render(): void {
    this.ctx.fillStyle = '#0a0a0a';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.drawBricks();
    this.drawPaddle();
    this.drawBall();
    this.drawUI();

    if (!this.state.isRunning && !this.state.isGameOver && !this.state.isWon) {
      this.drawStartMessage();
    }
    if (this.state.isPaused) {
      this.drawPausedMessage();
    }
    if (this.state.isGameOver) {
      this.drawGameOverMessage();
    }
    if (this.state.isWon) {
      this.drawWinMessage();
    }
  }

  private drawBall(): void {
    this.ctx.beginPath();
    this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = this.ball.color;
    this.ctx.fill();
    this.ctx.closePath();

    this.ctx.beginPath();
    this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius + 2, 0, Math.PI * 2);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.closePath();
  }

  private drawPaddle(): void {
    this.ctx.fillStyle = this.paddle.color;
    this.ctx.shadowColor = this.paddle.color;
    this.ctx.shadowBlur = 10;
    this.ctx.beginPath();
    this.ctx.roundRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height, 8);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  private drawBricks(): void {
    for (const brick of this.bricks) {
      this.ctx.fillStyle = brick.color;
      this.ctx.shadowColor = brick.color;
      this.ctx.shadowBlur = 5;
      this.ctx.beginPath();
      this.ctx.roundRect(brick.x, brick.y, brick.width, brick.height, 4);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }
  }

  private drawUI(): void {
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '16px "Segoe UI", sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`Score: ${this.state.score}`, 10, 25);

    this.ctx.textAlign = 'center';
    this.ctx.fillText(`Level: ${this.state.level}`, CANVAS_WIDTH / 2, 25);

    this.ctx.textAlign = 'right';
    let livesText = '';
    for (let i = 0; i < this.state.lives; i++) {
      livesText += '❤️ ';
    }
    this.ctx.fillText(livesText, CANVAS_WIDTH - 10, 25);
  }

  private drawStartMessage(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 36px "Segoe UI", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('ARKANOID', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);

    this.ctx.font = '18px "Segoe UI", sans-serif';
    this.ctx.fillText('Click to start', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);

    this.ctx.font = '14px "Segoe UI", sans-serif';
    this.ctx.fillStyle = '#888888';
    this.ctx.fillText('Use arrow keys or mouse to move the paddle', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
    this.ctx.fillText('Press SPACE to pause', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);
  }

  private drawPausedMessage(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 36px "Segoe UI", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  }

  private drawGameOverMessage(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.fillStyle = '#ff4444';
    this.ctx.font = 'bold 36px "Segoe UI", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '20px "Segoe UI", sans-serif';
    this.ctx.fillText(`Final Score: ${this.state.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);

    this.ctx.font = '16px "Segoe UI", sans-serif';
    this.ctx.fillText('Press ENTER to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60);
  }

  private drawWinMessage(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.fillStyle = '#44ff44';
    this.ctx.font = 'bold 36px "Segoe UI", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('YOU WIN!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '20px "Segoe UI", sans-serif';
    this.ctx.fillText(`Final Score: ${this.state.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);

    this.ctx.font = '16px "Segoe UI", sans-serif';
    this.ctx.fillText('Press ENTER to play again', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60);
  }
}
