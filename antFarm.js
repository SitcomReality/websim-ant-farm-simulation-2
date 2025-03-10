import { Ant } from './ant.js';
import { Dirt } from './dirt.js';

export class AntFarm {
    constructor(canvas, config) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = config.width;
        this.height = config.height;
        this.cellSize = config.cellSize;
        
        // Initialize grid with dirt
        this.grid = this.initializeGrid();
        
        // Create ants
        this.ants = [];
        for (let i = 0; i < config.antCount; i++) {
            this.ants.push(new Ant(
                Math.floor(this.width / 2), // Start in middle horizontally
                Math.floor(this.height / 5), // Start near the top
                this
            ));
        }
    }
    
    initializeGrid() {
        const grid = new Array(this.width);
        
        for (let x = 0; x < this.width; x++) {
            grid[x] = new Array(this.height);
            
            for (let y = 0; y < this.height; y++) {
                // Skip a small area at the top for ants to start
                if (y < this.height / 10) {
                    grid[x][y] = null;
                } else {
                    grid[x][y] = new Dirt(x, y, this.getDirtColor(y));
                }
            }
        }
        
        return grid;
    }
    
    // Get color for dirt based on depth
    getDirtColor(y) {
        // Calculate interpolation factor (0 at top, 1 at bottom)
        const factor = y / this.height;
        
        // Interpolate between colors
        const r = Math.floor(139 - (factor * 30));  // Decreasing red
        const g = Math.floor(69 + (factor * 20));   // Increasing green
        const b = Math.floor(19 - (factor * 10));   // Decreasing blue
        
        return `rgb(${r}, ${g}, ${b})`;
    }
    
    // Update the simulation
    update() {
        // Update each ant
        for (const ant of this.ants) {
            ant.update();
        }
    }
    
    // Render the simulation
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw dirt
        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                const dirt = this.grid[x][y];
                if (dirt) {
                    this.ctx.fillStyle = dirt.color;
                    this.ctx.fillRect(
                        x * this.cellSize, 
                        y * this.cellSize, 
                        this.cellSize, 
                        this.cellSize
                    );
                }
            }
        }
        
        // Draw ants
        for (const ant of this.ants) {
            ant.render(this.ctx, this.cellSize);
        }
    }
    
    // Check if position is within grid bounds
    isInBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }
    
    // Get dirt at position
    getDirt(x, y) {
        if (this.isInBounds(x, y)) {
            return this.grid[x][y];
        }
        return null;
    }
    
    // Set dirt at position
    setDirt(x, y, dirt) {
        if (this.isInBounds(x, y)) {
            this.grid[x][y] = dirt;
        }
    }
    
    // Remove dirt at position
    removeDirt(x, y) {
        if (this.isInBounds(x, y)) {
            this.grid[x][y] = null;
            return true;
        }
        return false;
    }
    
    // Check if a position is empty
    isEmpty(x, y) {
        return this.isInBounds(x, y) && this.grid[x][y] === null;
    }
    
    // Check if a position has dirt
    hasDirt(x, y) {
        return this.isInBounds(x, y) && this.grid[x][y] !== null;
    }
    
    // Get adjacent positions
    getAdjacentPositions(x, y) {
        const positions = [
            { x: x-1, y: y },   // Left
            { x: x+1, y: y },   // Right
            { x: x, y: y-1 },   // Up
            { x: x, y: y+1 },   // Down
            { x: x-1, y: y-1 }, // Top-left
            { x: x+1, y: y-1 }, // Top-right
            { x: x-1, y: y+1 }, // Bottom-left
            { x: x+1, y: y+1 }  // Bottom-right
        ];
        
        return positions.filter(pos => this.isInBounds(pos.x, pos.y));
    }
}

