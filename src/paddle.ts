import { Paddle } from './types';

const PADDLE_WIDTH = 120;
const PADDLE_HEIGHT = 16;
const PADDLE_SPEED = 8;
const PADDLE_Y = 560;

export function createPaddle(): Paddle {
  return {
    x: 400 - PADDLE_WIDTH / 2,
    y: PADDLE_Y,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: '#00aaff',
    speed: PADDLE_SPEED,
  };
}

export function updatePaddle(paddle: Paddle, keys: Set<string>, canvasWidth: number): void {
  if (keys.has('ArrowLeft') || keys.has('a')) {
    paddle.x -= paddle.speed;
  }
  if (keys.has('ArrowRight') || keys.has('d')) {
    paddle.x += paddle.speed;
  }

  paddle.x = Math.max(0, Math.min(canvasWidth - paddle.width, paddle.x));
}

export function handlePaddleMouse(paddle: Paddle, mouseX: number, canvasWidth: number): void {
  paddle.x = mouseX - paddle.width / 2;
  paddle.x = Math.max(0, Math.min(canvasWidth - paddle.width, paddle.x));
}
