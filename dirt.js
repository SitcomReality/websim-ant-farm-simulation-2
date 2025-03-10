export class Dirt {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.originalX = x;
        this.originalY = y;
        this.color = color;
    }
    
    // Move dirt to a new position
    moveTo(x, y) {
        this.x = x;
        this.y = y;
    }
}

