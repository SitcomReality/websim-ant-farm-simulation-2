export class Ant {
    constructor(x, y, farm) {
        this.x = x;
        this.y = y;
        this.farm = farm;
        this.carryingDirt = null;
        this.state = 'idle';
        this.direction = this.getRandomDirection();
        this.stateTimer = 0;
        this.sensingRadius = 2;
        this.digDesire = Math.random(); // Random initial desire to dig
    }
    
    update() {
        this.stateTimer++;
        
        switch (this.state) {
            case 'idle':
                this.updateIdle();
                break;
            case 'digging':
                this.updateDigging();
                break;
            case 'carrying':
                this.updateCarrying();
                break;
            case 'depositing':
                this.updateDepositing();
                break;
        }
    }
    
    render(ctx, cellSize) {
        // Draw the ant
        ctx.fillStyle = this.carryingDirt ? '#DD4444' : '#333333';
        ctx.fillRect(
            this.x * cellSize + cellSize * 0.25, 
            this.y * cellSize + cellSize * 0.25, 
            cellSize * 0.5, 
            cellSize * 0.5
        );
    }
    
    updateIdle() {
        // Move randomly
        if (this.stateTimer % 2 === 0) {
            this.move();
        }
        
        // Change direction occasionally
        if (Math.random() < 0.1) {
            this.direction = this.getRandomDirection();
        }
        
        // Check for digging opportunities
        this.checkForDiggingOpportunities();
    }
    
    updateDigging() {
        // Try to pick up dirt
        const adjacentPositions = this.getSortedAdjacentPositions();
        
        for (const pos of adjacentPositions) {
            if (this.farm.hasDirt(pos.x, pos.y)) {
                // Pick up the dirt
                this.carryingDirt = this.farm.getDirt(pos.x, pos.y);
                this.farm.removeDirt(pos.x, pos.y);
                this.state = 'carrying';
                return;
            }
        }
        
        // If we couldn't find dirt to dig, go back to idle
        this.state = 'idle';
    }
    
    updateCarrying() {
        // Move randomly while looking for a place to deposit
        if (this.stateTimer % 2 === 0) {
            this.move();
        }
        
        // Change direction occasionally
        if (Math.random() < 0.1) {
            this.direction = this.getRandomDirection();
        }
        
        // Check for deposit opportunities
        this.checkForDepositOpportunities();
    }
    
    updateDepositing() {
        if (!this.carryingDirt) {
            this.state = 'idle';
            return;
        }
        
        const adjacentPositions = this.getSortedAdjacentPositions();
        
        for (const pos of adjacentPositions) {
            if (this.farm.isEmpty(pos.x, pos.y)) {
                // Deposit the dirt
                this.carryingDirt.moveTo(pos.x, pos.y);
                this.farm.setDirt(pos.x, pos.y, this.carryingDirt);
                this.carryingDirt = null;
                this.state = 'idle';
                this.digDesire = Math.random() * 0.5; // Reset dig desire
                return;
            }
        }
        
        // If we couldn't find a place to deposit, keep carrying
        this.state = 'carrying';
    }
    
    move() {
        const newX = this.x + this.direction.dx;
        const newY = this.y + this.direction.dy;
        
        // Check if the new position is within bounds
        if (this.farm.isInBounds(newX, newY)) {
            // If there's dirt, change direction
            if (this.farm.hasDirt(newX, newY)) {
                this.direction = this.getRandomDirection();
                return;
            }
            
            // Move to the new position
            this.x = newX;
            this.y = newY;
        } else {
            // If out of bounds, change direction
            this.direction = this.getRandomDirection();
        }
    }
    
    getRandomDirection() {
        const directions = [
            { dx: -1, dy: 0 },  // Left
            { dx: 1, dy: 0 },   // Right
            { dx: 0, dy: -1 },  // Up
            { dx: 0, dy: 1 },   // Down
            { dx: -1, dy: -1 }, // Up-left
            { dx: 1, dy: -1 },  // Up-right
            { dx: -1, dy: 1 },  // Down-left
            { dx: 1, dy: 1 }    // Down-right
        ];
        
        return directions[Math.floor(Math.random() * directions.length)];
    }
    
    getSortedAdjacentPositions() {
        const positions = this.farm.getAdjacentPositions(this.x, this.y);
        
        // Sort positions based on priority for current state
        if (this.state === 'idle' || this.state === 'digging') {
            // Prioritize positions with dirt
            positions.sort((a, b) => {
                const aHasDirt = this.farm.hasDirt(a.x, a.y) ? 1 : 0;
                const bHasDirt = this.farm.hasDirt(b.x, b.y) ? 1 : 0;
                return bHasDirt - aHasDirt;
            });
        } else if (this.state === 'carrying' || this.state === 'depositing') {
            // Prioritize empty positions
            positions.sort((a, b) => {
                const aIsEmpty = this.farm.isEmpty(a.x, a.y) ? 1 : 0;
                const bIsEmpty = this.farm.isEmpty(b.x, b.y) ? 1 : 0;
                return bIsEmpty - aIsEmpty;
            });
        }
        
        return positions;
    }
    
    checkForDiggingOpportunities() {
        // Increase desire to dig over time
        this.digDesire += 0.005;
        
        // If desire to dig is high enough, switch to digging state
        if (this.digDesire > 0.8) {
            const adjacentPositions = this.getSortedAdjacentPositions();
            
            for (const pos of adjacentPositions) {
                if (this.farm.hasDirt(pos.x, pos.y)) {
                    this.state = 'digging';
                    return;
                }
            }
        }
        
        // Sense nearby dirt to potentially dig
        const positions = this.getSensingPositions();
        for (const pos of positions) {
            if (this.farm.hasDirt(pos.x, pos.y)) {
                // If dirt is isolated or at edge of a tunnel, increase desire to dig
                const adjacentEmpty = this.countAdjacentEmpty(pos.x, pos.y);
                if (adjacentEmpty > 0 && Math.random() < adjacentEmpty / 8 * this.digDesire) {
                    // Move toward the dirt
                    this.direction = {
                        dx: Math.sign(pos.x - this.x),
                        dy: Math.sign(pos.y - this.y)
                    };
                    
                    // If we're adjacent to dirt, switch to digging
                    if (Math.abs(pos.x - this.x) <= 1 && Math.abs(pos.y - this.y) <= 1) {
                        this.state = 'digging';
                    }
                    return;
                }
            }
        }
    }
    
    checkForDepositOpportunities() {
        const positions = this.getSensingPositions();
        
        // Look for a good place to deposit (preferably creating a tunnel)
        for (const pos of positions) {
            if (this.farm.isEmpty(pos.x, pos.y)) {
                // Count adjacent dirt to find good deposit spot
                const adjacentDirt = this.countAdjacentDirt(pos.x, pos.y);
                
                // Prefer places with some but not too much dirt (tunnel formation)
                if (adjacentDirt >= 3 && adjacentDirt <= 5 && Math.random() < 0.3) {
                    // Move toward the empty spot
                    this.direction = {
                        dx: Math.sign(pos.x - this.x),
                        dy: Math.sign(pos.y - this.y)
                    };
                    
                    // If we're adjacent to the empty spot, switch to depositing
                    if (Math.abs(pos.x - this.x) <= 1 && Math.abs(pos.y - this.y) <= 1) {
                        this.state = 'depositing';
                    }
                    return;
                }
            }
        }
        
        // If we've been carrying for too long, just try to deposit anywhere
        if (this.stateTimer > 50) {
            this.state = 'depositing';
        }
    }
    
    getSensingPositions() {
        const positions = [];
        
        for (let dx = -this.sensingRadius; dx <= this.sensingRadius; dx++) {
            for (let dy = -this.sensingRadius; dy <= this.sensingRadius; dy++) {
                if (dx === 0 && dy === 0) continue;
                
                const x = this.x + dx;
                const y = this.y + dy;
                
                if (this.farm.isInBounds(x, y)) {
                    positions.push({ x, y });
                }
            }
        }
        
        return positions;
    }
    
    countAdjacentEmpty(x, y) {
        let count = 0;
        const positions = this.farm.getAdjacentPositions(x, y);
        
        for (const pos of positions) {
            if (this.farm.isEmpty(pos.x, pos.y)) {
                count++;
            }
        }
        
        return count;
    }
    
    countAdjacentDirt(x, y) {
        let count = 0;
        const positions = this.farm.getAdjacentPositions(x, y);
        
        for (const pos of positions) {
            if (this.farm.hasDirt(pos.x, pos.y)) {
                count++;
            }
        }
        
        return count;
    }
}

