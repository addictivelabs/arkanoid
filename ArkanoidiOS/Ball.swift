import SpriteKit

class Ball: SKShapeNode {
    init(radius: CGFloat) {
        super.init()
        self.path = CGPath(ellipseIn: CGRect(x: -radius, y: -radius, width: radius * 2, height: radius * 2), transform: nil)
        self.fillColor = .white
        self.glowWidth = 2
        self.strokeColor = .clear
        
        physicsBody = SKPhysicsBody(circleOfRadius: radius)
        physicsBody?.isDynamic = true
        physicsBody?.allowsRotation = false
        physicsBody?.restitution = 1.0
        physicsBody?.friction = 0
        physicsBody?.linearDamping = 0
        physicsBody?.categoryBitMask = PhysicsCategories.ball
        physicsBody?.contactTestBitMask = PhysicsCategories.paddle | PhysicsCategories.brick | PhysicsCategories.wall
        physicsBody?.collisionBitMask = PhysicsCategories.paddle | PhysicsCategories.brick | PhysicsCategories.wall
    }
    
    required init?(coder aDecoder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
}
