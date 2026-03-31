# Arkanoid iOS

A classic Arkanoid/Breakout game built for iOS using Swift and SpriteKit.

## Features

- **Touch Controls** - Drag your finger to move the paddle
- **Multi-hit Bricks** - Top rows require 2 hits to destroy
- **Score System** - Earn points based on brick difficulty
- **Lives System** - 3 lives per game
- **Physics-based Gameplay** - Realistic ball bouncing with angle control
- **Landscape Orientation** - Optimized for landscape play

## Requirements

- iOS 16.0+
- Xcode 15.0+
- Swift 5.0+

## Getting Started

1. Clone the repository
2. Open `ArkanoidiOS/ArkanoidiOS.xcodeproj` in Xcode
3. Select your target device/simulator
4. Build and run (⌘R)

## How to Play

1. **Tap** to launch the ball
2. **Drag** left/right to move the paddle
3. Break all bricks to win
4. Don't let the ball fall below the paddle!

## Project Structure

```
ArkanoidiOS/
├── ArkanoidiOS/
│   ├── AppDelegate.swift          # App lifecycle
│   ├── GameViewController.swift   # SpriteKit view controller
│   ├── GameScene.swift            # Main game logic
│   ├── Ball.swift                 # Ball physics and rendering
│   ├── Paddle.swift               # Paddle controls
│   ├── Brick.swift                # Brick with multi-hit support
│   ├── PhysicsCategories.swift    # Collision categories
│   └── Assets.xcassets/           # App icons and images
├── ArkanoidiOSTests/
│   └── ArkanoidiOSTests.swift     # Unit tests
└── .github/workflows/
    └── ios-ci.yml                 # CI pipeline
```

## CI/CD

The project includes a GitHub Actions workflow that:
- Builds the project on every push/PR to main
- Runs unit tests on iOS simulator
- Uses Xcode 15 on macOS 14 runners

## Fastlane (Optional)

For automated TestFlight deployment, set up Fastlane:

```bash
bundle install
fastlane beta
```

## License

MIT
