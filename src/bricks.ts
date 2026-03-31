import { Brick } from './types';

const BRICK_ROWS = 6;
const BRICK_COLS = 10;
const BRICK_PADDING = 4;
const BRICK_OFFSET_TOP = 40;
const BRICK_OFFSET_LEFT = 35;
const BRICK_WIDTH = 72;
const BRICK_HEIGHT = 20;

const ROW_COLORS = [
  { color: '#ff4444', points: 60 },
  { color: '#ff8844', points: 50 },
  { color: '#ffcc44', points: 40 },
  { color: '#44cc44', points: 30 },
  { color: '#4488ff', points: 20 },
  { color: '#8844ff', points: 10 },
];

export function createBricks(): Brick[] {
  const bricks: Brick[] = [];

  for (let row = 0; row < BRICK_ROWS; row++) {
    const rowConfig = ROW_COLORS[row]!;
    for (let col = 0; col < BRICK_COLS; col++) {
      bricks.push({
        x: BRICK_OFFSET_LEFT + col * (BRICK_WIDTH + BRICK_PADDING),
        y: BRICK_OFFSET_TOP + row * (BRICK_HEIGHT + BRICK_PADDING),
        width: BRICK_WIDTH,
        height: BRICK_HEIGHT,
        color: rowConfig.color,
        health: 1,
        maxHealth: 1,
        points: rowConfig.points,
      });
    }
  }

  return bricks;
}

export function getBrickDimensions(): { width: number; height: number; padding: number; offsetTop: number; offsetLeft: number } {
  return {
    width: BRICK_WIDTH,
    height: BRICK_HEIGHT,
    padding: BRICK_PADDING,
    offsetTop: BRICK_OFFSET_TOP,
    offsetLeft: BRICK_OFFSET_LEFT,
  };
}
