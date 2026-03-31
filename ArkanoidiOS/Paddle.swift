import SpriteKit

class Paddle: SKShapeNode {
    private let paddleWidth: CGFloat
    private let paddleHeight: CGFloat
    
    init(size: CGSize) {
        paddleWidth = size.width
        paddleHeight = size.height
        super.init()
        
        self.path = CGPath(roundedRect: CGRect(x: -size.width / 2, y: -size.height / 2, width: size.width, height: size.height), cornerWidth: 10, cornerHeight: 10, transform: nil)
        self.fillColor = SKColor(red: 0.2, green: 0.8, blue: 1.0, alpha: 1.0)
        self.glowWidth = 3
        self.strokeColor = .clear
        
        physicsBody = SKPhysicsBody(rectangleOf: size)
        physicsBody?.isDynamic = false
        physicsBody?.categoryBitMask = PhysicsCategories.paddle
        physicsBody?.contactTestBitMask = PhysicsCategories.ball
        physicsBody?.collisionBitMask = PhysicsCategories.ball
    }
    
    required init?(coder aDecoder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    func move(toX x: CGFloat, withinBounds size: CGSize) {
        let halfWidth = paddleWidth / 2 + 5
        let clampedX = max(halfWidth, min(size.width - halfWidth, x))
        self.position = CGPoint(x: clampedX, y: self.position.y)
    }
}
