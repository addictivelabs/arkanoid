import SpriteKit
import UIKit

class GameScene: SKScene, SKPhysicsContactDelegate {
    private var ball: Ball!
    private var paddle: Paddle!
    private var bricks: [Brick] = []
    private var scoreLabel: SKLabelNode!
    private var livesLabel: SKLabelNode!
    private var score: Int = 0 {
        didSet {
            scoreLabel.text = "Score: \(score)"
        }
    }
    private var lives: Int = 3 {
        didSet {
            livesLabel.text = "Lives: \(lives)"
            if lives <= 0 {
                endGame(won: false)
            }
        }
    }
    private var scenePaused = false
    private var gameStarted = false
    
    override func didMove(to view: SKView) {
        physicsWorld.contactDelegate = self
        physicsWorld.gravity = CGVector.zero
        
        setupBackground()
        setupLabels()
        setupPaddle()
        setupBall()
        setupBricks()
    }
    
    private func setupBackground() {
        backgroundColor = SKColor(red: 0.15, green: 0.15, blue: 0.25, alpha: 1.0)
        
        let wallThickness: CGFloat = 10
        let wallColor = SKColor(red: 0.3, green: 0.3, blue: 0.5, alpha: 1.0)
        
        let leftWall = SKSpriteNode(color: wallColor, size: CGSize(width: wallThickness, height: size.height))
        leftWall.position = CGPoint(x: wallThickness / 2, y: size.height / 2)
        leftWall.physicsBody = SKPhysicsBody(rectangleOf: leftWall.size)
        leftWall.physicsBody?.isDynamic = false
        leftWall.physicsBody?.categoryBitMask = PhysicsCategories.wall
        leftWall.physicsBody?.contactTestBitMask = PhysicsCategories.ball
        addChild(leftWall)
        
        let rightWall = SKSpriteNode(color: wallColor, size: CGSize(width: wallThickness, height: size.height))
        rightWall.position = CGPoint(x: size.width - wallThickness / 2, y: size.height / 2)
        rightWall.physicsBody = SKPhysicsBody(rectangleOf: rightWall.size)
        rightWall.physicsBody?.isDynamic = false
        rightWall.physicsBody?.categoryBitMask = PhysicsCategories.wall
        rightWall.physicsBody?.contactTestBitMask = PhysicsCategories.ball
        addChild(rightWall)
        
        let topWall = SKSpriteNode(color: wallColor, size: CGSize(width: size.width, height: wallThickness))
        topWall.position = CGPoint(x: size.width / 2, y: size.height - wallThickness / 2)
        topWall.physicsBody = SKPhysicsBody(rectangleOf: topWall.size)
        topWall.physicsBody?.isDynamic = false
        topWall.physicsBody?.categoryBitMask = PhysicsCategories.wall
        topWall.physicsBody?.contactTestBitMask = PhysicsCategories.ball
        addChild(topWall)
    }
    
    private func setupLabels() {
        scoreLabel = SKLabelNode(fontNamed: "Avenir-Heavy")
        scoreLabel.text = "Score: 0"
        scoreLabel.fontSize = 24
        scoreLabel.fontColor = .white
        scoreLabel.position = CGPoint(x: 100, y: size.height - 40)
        scoreLabel.horizontalAlignmentMode = .left
        addChild(scoreLabel)
        
        livesLabel = SKLabelNode(fontNamed: "Avenir-Heavy")
        livesLabel.text = "Lives: 3"
        livesLabel.fontSize = 24
        livesLabel.fontColor = .white
        livesLabel.position = CGPoint(x: size.width - 100, y: size.height - 40)
        livesLabel.horizontalAlignmentMode = .right
        addChild(livesLabel)
        
        let startLabel = SKLabelNode(fontNamed: "Avenir-Heavy")
        startLabel.text = "Tap to Start"
        startLabel.fontSize = 32
        startLabel.fontColor = .yellow
        startLabel.position = CGPoint(x: size.width / 2, y: size.height / 2)
        startLabel.name = "startLabel"
        addChild(startLabel)
    }
    
    private func setupPaddle() {
        paddle = Paddle(size: CGSize(width: 120, height: 20))
        paddle.position = CGPoint(x: size.width / 2, y: 60)
        addChild(paddle)
    }
    
    private func setupBall() {
        ball = Ball(radius: 10)
        ball.position = CGPoint(x: size.width / 2, y: 100)
        addChild(ball)
    }
    
    private func setupBricks() {
        let brickWidth: CGFloat = 70
        let brickHeight: CGFloat = 25
        let brickPadding: CGFloat = 5
        let rows = 5
        let cols = Int((size.width - 40) / (brickWidth + brickPadding))
        let totalWidth = CGFloat(cols) * (brickWidth + brickPadding) - brickPadding
        let startX = (size.width - totalWidth) / 2 + brickWidth / 2
        let startY = size.height - 120
        
        let colors: [SKColor] = [.red, .orange, .yellow, .green, .blue]
        
        for row in 0..<rows {
            for col in 0..<cols {
                let brick = Brick(
                    size: CGSize(width: brickWidth, height: brickHeight),
                    color: colors[row % colors.count],
                    hits: row < 2 ? 2 : 1
                )
                brick.position = CGPoint(
                    x: startX + CGFloat(col) * (brickWidth + brickPadding),
                    y: startY - CGFloat(row) * (brickHeight + brickPadding)
                )
                bricks.append(brick)
                addChild(brick)
            }
        }
    }
    
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        if !gameStarted {
            gameStarted = true
            if let startLabel = childNode(withName: "startLabel") {
                startLabel.removeFromParent()
            }
            launchBall()
            return
        }
        
        if scenePaused {
            scenePaused = false
            view?.isPaused = false
            return
        }
    }
    
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first, gameStarted, !scenePaused else { return }
        let location = touch.location(in: self)
        paddle.move(toX: location.x, withinBounds: size)
    }
    
    private func launchBall() {
        let randomAngle = Double.random(in: -0.3...0.3)
        let speed: CGFloat = 300
        let dx = sin(randomAngle) * speed
        let dy = -cos(randomAngle) * speed
        ball.physicsBody?.velocity = CGVector(dx: dx, dy: dy)
    }
    
    func didBegin(_ contact: SKPhysicsContact) {
        let collision = contact.bodyA.categoryBitMask | contact.bodyB.categoryBitMask
        
        if collision == PhysicsCategories.ball | PhysicsCategories.paddle {
            handleBallPaddleCollision(contact)
        } else if collision == PhysicsCategories.ball | PhysicsCategories.brick {
            handleBallBrickCollision(contact)
        }
    }
    
    private func handleBallPaddleCollision(_ contact: SKPhysicsContact) {
        let ballNode = contact.bodyA.categoryBitMask == PhysicsCategories.ball ? contact.bodyA.node : contact.bodyB.node
        guard let ballNode = ballNode else { return }
        
        let relativeIntersectX = (paddle.position.x - ballNode.position.x) / (paddle.size.width / 2)
        let bounceAngle = relativeIntersectX * (Double.pi / 3)
        
        let currentVelocity = ball.physicsBody!.velocity
        let speed = sqrt(currentVelocity.dx * currentVelocity.dx + currentVelocity.dy * currentVelocity.dy)
        let newDx = -sin(bounceAngle) * speed
        let newDy = cos(bounceAngle) * speed
        
        ball.physicsBody?.velocity = CGVector(dx: newDx, dy: abs(newDy))
    }
    
    private func handleBallBrickCollision(_ contact: SKPhysicsContact) {
        let brickNode = contact.bodyA.categoryBitMask == PhysicsCategories.brick ? contact.bodyA.node : contact.bodyB.node
        guard let brick = brickNode as? Brick else { return }
        
        brick.hit()
        
        if brick.hits <= 0 {
            let fadeOut = SKAction.fadeOut(withDuration: 0.2)
            let remove = SKAction.removeFromParent()
            brick.run(SKAction.sequence([fadeOut, remove]))
            bricks.removeAll { $0 === brick }
            score += brick.points
        }
        
        if bricks.isEmpty {
            endGame(won: true)
        }
    }
    
    override func update(_ currentTime: TimeInterval) {
        guard gameStarted, !scenePaused else { return }
        
        if ball.position.y < -50 {
            lives -= 1
            if lives > 0 {
                resetBall()
            }
        }
    }
    
    private func resetBall() {
        ball.position = CGPoint(x: size.width / 2, y: 100)
        ball.physicsBody?.velocity = CGVector.zero
        gameStarted = false
        
        let startLabel = SKLabelNode(fontNamed: "Avenir-Heavy")
        startLabel.text = "Tap to Continue"
        startLabel.fontSize = 28
        startLabel.fontColor = .yellow
        startLabel.position = CGPoint(x: size.width / 2, y: size.height / 2)
        startLabel.name = "startLabel"
        addChild(startLabel)
    }
    
    private func endGame(won: Bool) {
        scenePaused = true
        view?.isPaused = true
        
        let messageLabel = SKLabelNode(fontNamed: "Avenir-Heavy")
        messageLabel.text = won ? "You Win!" : "Game Over"
        messageLabel.fontSize = 48
        messageLabel.fontColor = won ? .green : .red
        messageLabel.position = CGPoint(x: size.width / 2, y: size.height / 2)
        addChild(messageLabel)
        
        let restartLabel = SKLabelNode(fontNamed: "Avenir-Heavy")
        restartLabel.text = "Tap to Restart"
        restartLabel.fontSize = 28
        restartLabel.fontColor = .white
        restartLabel.position = CGPoint(x: size.width / 2, y: size.height / 2 - 60)
        restartLabel.name = "restartLabel"
        addChild(restartLabel)
    }
}
