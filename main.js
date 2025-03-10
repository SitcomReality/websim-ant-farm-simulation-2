import { AntFarm } from './antFarm.js';

let antFarm;
let isSimulationRunning = false;
let animationFrameId = null;

// DOM elements
const canvas = document.getElementById('antFarm');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');

// Configuration
const config = {
    width: 100,       // Grid width
    height: 80,       // Grid height
    cellSize: 6,      // Size of each cell in pixels
    antCount: 10,     // Number of ants
    fps: 30           // Frames per second
};

// Initialize the ant farm
function init() {
    // Set canvas dimensions
    canvas.width = config.width * config.cellSize;
    canvas.height = config.height * config.cellSize;
    
    // Create the ant farm simulation
    antFarm = new AntFarm(canvas, config);
    
    // Initialize event listeners
    startBtn.addEventListener('click', toggleSimulation);
    resetBtn.addEventListener('click', resetSimulation);
    
    // Initial render
    antFarm.render();
}

// Toggle simulation start/pause
function toggleSimulation() {
    isSimulationRunning = !isSimulationRunning;
    startBtn.textContent = isSimulationRunning ? 'Pause' : 'Start';
    
    if (isSimulationRunning) {
        startSimulation();
    } else {
        pauseSimulation();
    }
}

// Start the simulation
function startSimulation() {
    if (animationFrameId) return;
    
    const frameInterval = 1000 / config.fps;
    let lastFrameTime = 0;
    
    function gameLoop(timestamp) {
        if (!isSimulationRunning) return;
        
        animationFrameId = requestAnimationFrame(gameLoop);
        
        const elapsed = timestamp - lastFrameTime;
        
        if (elapsed > frameInterval) {
            lastFrameTime = timestamp - (elapsed % frameInterval);
            
            // Update and render the simulation
            antFarm.update();
            antFarm.render();
        }
    }
    
    animationFrameId = requestAnimationFrame(gameLoop);
}

// Pause the simulation
function pauseSimulation() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

// Reset the simulation
function resetSimulation() {
    pauseSimulation();
    isSimulationRunning = false;
    startBtn.textContent = 'Start';
    antFarm = new AntFarm(canvas, config);
    antFarm.render();
}

// Initialize when the page loads
window.addEventListener('load', init);

