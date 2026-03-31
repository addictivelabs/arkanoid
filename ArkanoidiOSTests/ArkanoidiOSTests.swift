import XCTest
@testable import ArkanoidiOS

class ArkanoidiOSTests: XCTestCase {
    func testPhysicsCategories() {
        XCTAssertEqual(PhysicsCategories.ball, 0x1)
        XCTAssertEqual(PhysicsCategories.paddle, 0x2)
        XCTAssertEqual(PhysicsCategories.brick, 0x4)
        XCTAssertEqual(PhysicsCategories.wall, 0x8)
    }
    
    func testBallCreation() {
        let ball = Ball(radius: 10)
        XCTAssertNotNil(ball.physicsBody)
        XCTAssertTrue(ball.physicsBody?.isDynamic ?? false)
    }
    
    func testBrickHits() {
        let brick = Brick(size: CGSize(width: 70, height: 25), color: .red, hits: 2)
        XCTAssertEqual(brick.hits, 2)
        brick.hit()
        XCTAssertEqual(brick.hits, 1)
        brick.hit()
        XCTAssertEqual(brick.hits, 0)
    }
}
