import { Ball, Vector2D } from './types';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const BALL_RADIUS = 8;
const BALL_SPEED = 5;

export function createBall(): Ball {
  return {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT - 100,
    width: BALL_RADIUS * 2,
    height: BALL_RADIUS * 2,
    color: '#ffffff',
    radius: BALL_RADIUS,
    speed: BALL_SPEED,
    velocity: normalizeVelocity(BALL_SPEED),
  };
}

function normalizeVelocity(speed: number): Vector2D {
  const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI / 3;
  return {
    x: Math.cos(angle) * speed,
    y: Math.sin(angle) * speed,
  };
}

export function updateBall(ball: Ball, deltaTime: number): void {
  ball.x += ball.velocity.x * deltaTime;
  ball.y += ball.velocity.y * deltaTime;
}

export function handleWallCollision(ball: Ball, canvasWidth: number, canvasHeight: number): string | null {
  if (ball.x - ball.radius <= 0) {
    ball.x = ball.radius;
    ball.velocity.x = Math.abs(ball.velocity.x);
    return 'left';
  }
  if (ball.x + ball.radius >= canvasWidth) {
    ball.x = canvasWidth - ball.radius;
    ball.velocity.x = -Math.abs(ball.velocity.x);
    return 'right';
  }
  if (ball.y - ball.radius <= 0) {
    ball.y = ball.radius;
    ball.velocity.y = Math.abs(ball.velocity.y);
    return 'top';
  }
  if (ball.y - ball.radius >= canvasHeight) {
    return 'bottom';
  }
  return null;
}

export function handlePaddleCollision(ball: Ball, paddleX: number, paddleY: number, paddleWidth: number, paddleHeight: number): boolean {
  const ballLeft = ball.x - ball.radius;
  const ballRight = ball.x + ball.radius;
  const ballTop = ball.y - ball.radius;
  const ballBottom = ball.y + ball.radius;

  const paddleLeft = paddleX;
  const paddleRight = paddleX + paddleWidth;
  const paddleTop = paddleY;
  const paddleBottom = paddleY + paddleHeight;

  if (
    ballRight >= paddleLeft &&
    ballLeft <= paddleRight &&
    ballBottom >= paddleTop &&
    ballTop <= paddleBottom
  ) {
    const hitPosition = (ball.x - (paddleX + paddleWidth / 2)) / (paddleWidth / 2);
    const angle = hitPosition * (Math.PI / 3);

    ball.velocity.x = Math.sin(angle) * ball.speed;
    ball.velocity.y = -Math.cos(angle) * ball.speed;

    ball.y = paddleTop - ball.radius;
    return true;
  }
  return false;
}

export function handleBrickCollision(ball: Ball, brickX: number, brickY: number, brickWidth: number, brickHeight: number): string | null {
  const ballLeft = ball.x - ball.radius;
  const ballRight = ball.x + ball.radius;
  const ballTop = ball.y - ball.radius;
  const ballBottom = ball.y + ball.radius;

  if (
    ballRight >= brickX &&
    ballLeft <= brickX + brickWidth &&
    ballBottom >= brickY &&
    ballTop <= brickY + brickHeight
  ) {
    const overlapLeft = ballRight - brickX;
    const overlapRight = brickX + brickWidth - ballLeft;
    const overlapTop = ballBottom - brickY;
    const overlapBottom = brickY + brickHeight - ballTop;

    const minOverlapX = Math.min(overlapLeft, overlapRight);
    const minOverlapY = Math.min(overlapTop, overlapBottom);

    if (minOverlapX < minOverlapY) {
      ball.velocity.x = -ball.velocity.x;
      return 'horizontal';
    } else {
      ball.velocity.y = -ball.velocity.y;
      return 'vertical';
    }
  }
  return null;
}

export function resetBall(ball: Ball): void {
  ball.x = CANVAS_WIDTH / 2;
  ball.y = CANVAS_HEIGHT - 100;
  ball.velocity = normalizeVelocity(ball.speed);
}
