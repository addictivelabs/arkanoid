export interface Vector2D {
  x: number;
  y: number;
}

export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

export interface Paddle extends GameObject {
  speed: number;
}

export interface Ball extends GameObject {
  velocity: Vector2D;
  speed: number;
  radius: number;
}

export interface Brick extends GameObject {
  health: number;
  maxHealth: number;
  points: number;
}

export interface GameState {
  score: number;
  lives: number;
  level: number;
  isRunning: boolean;
  isGameOver: boolean;
  isPaused: boolean;
  isWon: boolean;
}
