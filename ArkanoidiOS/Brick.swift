import SpriteKit

class Brick: SKShapeNode {
    var hits: Int
    let maxHits: Int
    let points: Int
    
    init(size: CGSize, color: SKColor, hits: Int = 1) {
        self.hits = hits
        self.maxHits = hits
        self.points = hits * 10
        super.init()
        
        self.path = CGPath(roundedRect: CGRect(x: -size.width / 2, y: -size.height / 2, width: size.width, height: size.height), cornerWidth: 4, cornerHeight: 4, transform: nil)
        self.fillColor = color
        self.glowWidth = 0
        self.strokeColor = .clear
        
        physicsBody = SKPhysicsBody(rectangleOf: size)
        physicsBody?.isDynamic = false
        physicsBody?.categoryBitMask = PhysicsCategories.brick
        physicsBody?.contactTestBitMask = PhysicsCategories.ball
        physicsBody?.collisionBitMask = PhysicsCategories.ball
    }
    
    required init?(coder aDecoder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    func hit() {
        hits -= 1
        if hits > 0 {
            self.fillColor = self.fillColor.withAlphaComponent(0.6)
        }
    }
}
