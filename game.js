// Main Game Logic
class Game {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.physics = new PhysicsEngine();
        this.vehicle = null;
        this.camera = new Camera();
        this.collectibles = [];
        this.gameRunning = false;
        this.lastTime = 0;
        this.keys = {};
        this.distance = 0;
        this.score = 0;
        
        // Game settings
        this.spawnDistance = 200;
        this.lastCollectibleSpawn = 0;
        
        // Mobile controls - ensure they start as false
        this.touchControls = {
            accelerate: false,
            reverse: false
        };
    }

    init() {
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Game canvas not found');
            return false;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Initialize game objects
        this.setupGame();
        
        return true;
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    setupEventListeners() {
        // Resize handling
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
        
        // Mobile touch controls
        const accelerateBtn = document.getElementById('accelerateBtn');
        const reverseBtn = document.getElementById('reverseBtn');
        
        if (accelerateBtn && reverseBtn) {
            accelerateBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchControls.accelerate = true;
            });
            
            accelerateBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.touchControls.accelerate = false;
            });
            
            accelerateBtn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.touchControls.accelerate = true;
            });
            
            accelerateBtn.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.touchControls.accelerate = false;
            });
            
            reverseBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchControls.reverse = true;
            });
            
            reverseBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.touchControls.reverse = false;
            });
            
            reverseBtn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.touchControls.reverse = true;
            });
            
            reverseBtn.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.touchControls.reverse = false;
            });
        }
    }

    setupGame() {
        // Create vehicle based on selection
        const vehicleType = window.gameState?.selectedVehicle || 'car';
        this.vehicle = new Vehicle(100, 200, vehicleType);
        
        // Reset camera
        this.camera.x = 0;
        this.camera.y = 0;
        
        // Clear collectibles
        this.collectibles = [];
        this.lastCollectibleSpawn = 0;
        this.distance = 0;
        this.score = 0;
        
        // Reset input states
        this.keys = {};
        this.touchControls = {
            accelerate: false,
            reverse: false
        };
        
        // Generate initial collectibles
        this.generateCollectibles();
        
        // Reset fuel
        this.vehicle.fuel = this.vehicle.maxFuel;
        this.updateFuelDisplay();
    }

    generateCollectibles() {
        const startX = this.lastCollectibleSpawn;
        const endX = this.vehicle.x + 2000;
        
        for (let x = startX; x < endX; x += this.spawnDistance + Math.random() * 100) {
            const groundY = this.physics.getGroundHeight(x, null);
            
            // Spawn aura coins - much closer to ground
            if (Math.random() < 0.7) {
                this.collectibles.push(new Collectible(
                    x,
                    groundY - 30 - Math.random() * 20, // Much closer to ground
                    'aura'
                ));
            }
            
            // Spawn fuel less frequently - also closer to ground
            if (Math.random() < 0.3) {
                this.collectibles.push(new Collectible(
                    x + 50,
                    groundY - 25 - Math.random() * 15, // Closer to ground
                    'fuel'
                ));
            }
        }
        
        this.lastCollectibleSpawn = endX;
    }

    update(deltaTime) {
        if (!this.gameRunning) return;
        
        // Handle input
        this.handleInput();
        
        // Update vehicle physics
        this.updateVehicle(deltaTime);
        
        // Update collectibles
        this.updateCollectibles();
        
        // Update camera
        this.camera.follow(this.vehicle);
        
        // Generate more collectibles if needed
        if (this.vehicle.x > this.lastCollectibleSpawn - 1000) {
            this.generateCollectibles();
        }
        
        // Update distance and score
        this.distance = Math.max(this.distance, this.vehicle.x / 10);
        
        // Check fuel
        if (this.vehicle.fuel <= 0 && this.vehicle.velocityX <= 0) {
            this.gameOver();
        }
    }

    handleInput() {
        let accelerating = false;
        let reversing = false;
        
        // Keyboard input - only if keys are explicitly pressed
        if (this.keys['ArrowRight'] === true || this.keys['KeyD'] === true) {
            accelerating = true;
        }
        if (this.keys['ArrowLeft'] === true || this.keys['KeyA'] === true) {
            reversing = true;
        }
        
        // Touch input - only if explicitly activated
        if (this.touchControls.accelerate === true) {
            accelerating = true;
        }
        if (this.touchControls.reverse === true) {
            reversing = true;
        }
        
        // Apply forces only when input is active
        if (accelerating) {
            const force = this.vehicle.accelerate();
            this.physics.applyEngineForce(this.vehicle, force);
            this.vehicle.consumeFuel();
            this.updateFuelDisplay();
            
            // Play engine sound
            if (typeof playSound === 'function') {
                playSound('engine');
            }
        }
        
        if (reversing) {
            const force = this.vehicle.brake();
            this.physics.applyEngineForce(this.vehicle, force);
            this.vehicle.consumeFuel();
            this.updateFuelDisplay();
        }
    }

    updateVehicle(deltaTime) {
        // Apply physics
        this.physics.applyGravity(this.vehicle);
        this.physics.applyFriction(this.vehicle);
        this.physics.checkTerrainCollision(this.vehicle, null);
        this.physics.updatePosition(this.vehicle);
        
        // Update rotation based on terrain
        this.vehicle.rotation = this.physics.calculateRotation(this.vehicle, null);
        
        // Check if vehicle is stuck or upside down
        if (this.physics.isUpsideDown(this.vehicle.rotation)) {
            this.camera.shake(3, 200);
            // Could implement a reset mechanism here
        }
    }

    updateCollectibles() {
        this.collectibles.forEach(collectible => {
            collectible.update();
            
            if (!collectible.collected && collectible.checkCollision(this.vehicle)) {
                collectible.collect();
                
                if (collectible.type === 'aura') {
                    window.gameState.auraPoints += 10;
                    this.score += 10;
                    if (typeof updateAuraDisplay === 'function') {
                        updateAuraDisplay();
                    }
                    if (typeof saveGameState === 'function') {
                        saveGameState();
                    }
                    if (typeof playSound === 'function') {
                        playSound('collect');
                    }
                } else if (collectible.type === 'fuel') {
                    this.vehicle.refuel(25);
                    this.updateFuelDisplay();
                    if (typeof playSound === 'function') {
                        playSound('fuel');
                    }
                }
                
                // Save progress
                if (typeof saveGameState === 'function') {
                    saveGameState();
                }
            }
        });
        
        // Remove collected items that are far behind
        this.collectibles = this.collectibles.filter(collectible => 
            !collectible.collected || collectible.x > this.vehicle.x - 500
        );
    }

    render() {
        if (!this.ctx) return;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background
        this.drawBackground();
        
        // Draw terrain
        this.drawTerrain();
        
        // Draw collectibles
        this.collectibles.forEach(collectible => {
            collectible.draw(this.ctx, this.camera);
        });
        
        // Draw vehicle
        this.vehicle.draw(this.ctx, this.camera);
        
        // Draw UI elements
        this.drawUI();
    }

    drawBackground() {
        const selectedMap = window.gameState?.selectedMap || 'normal';
        const currentTime = Date.now() * 0.001; // Current time in seconds
        
        // Day/Night cycle based on distance (every 500 meters)
        const isNight = Math.floor(this.distance / 500) % 2 === 1;
        
        if (selectedMap === 'space') {
            // Space background
            this.ctx.fillStyle = '#000011';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Animated stars
            this.ctx.fillStyle = '#ffffff';
            for (let i = 0; i < 150; i++) {
                const x = (i * 73 + currentTime * 10) % this.canvas.width;
                const y = (i * 97) % this.canvas.height;
                const twinkle = Math.sin(currentTime * 2 + i) * 0.5 + 0.5;
                this.ctx.globalAlpha = 0.3 + twinkle * 0.7;
                this.ctx.fillRect(x, y, 1, 1);
            }
            this.ctx.globalAlpha = 1;
            
            // Distant planets
            this.ctx.fillStyle = '#ff0080';
            this.ctx.beginPath();
            this.ctx.arc(this.canvas.width * 0.8, this.canvas.height * 0.2, 30, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = '#00ffff';
            this.ctx.beginPath();
            this.ctx.arc(this.canvas.width * 0.2, this.canvas.height * 0.3, 20, 0, Math.PI * 2);
            this.ctx.fill();
        } else {
            // Dynamic day/night background
            let gradient;
            if (isNight) {
                // Night colors
                gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
                gradient.addColorStop(0, '#000033');
                gradient.addColorStop(0.3, '#001166');
                gradient.addColorStop(0.7, '#002299');
                gradient.addColorStop(1, '#000428');
            } else {
                // Day colors
                gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
                gradient.addColorStop(0, '#ff0080');
                gradient.addColorStop(0.5, '#8000ff');
                gradient.addColorStop(1, '#000428');
            }
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Dynamic clouds
            this.drawClouds(currentTime, isNight);
            
            // Dynamic sun/moon
            if (isNight) {
                // Moon
                this.ctx.fillStyle = '#eeeeee';
                const moonX = this.canvas.width * 0.8;
                const moonY = this.canvas.height * 0.2;
                this.ctx.beginPath();
                this.ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Moon craters
                this.ctx.fillStyle = '#cccccc';
                this.ctx.beginPath();
                this.ctx.arc(moonX - 8, moonY - 5, 4, 0, Math.PI * 2);
                this.ctx.arc(moonX + 6, moonY + 8, 3, 0, Math.PI * 2);
                this.ctx.arc(moonX - 4, moonY + 12, 2, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Stars in night sky
                this.ctx.fillStyle = '#ffffff';
                for (let i = 0; i < 80; i++) {
                    const x = (i * 83) % this.canvas.width;
                    const y = (i * 127) % (this.canvas.height * 0.6);
                    const twinkle = Math.sin(currentTime * 3 + i) * 0.3 + 0.7;
                    this.ctx.globalAlpha = twinkle;
                    this.ctx.fillRect(x, y, 1, 1);
                }
                this.ctx.globalAlpha = 1;
            } else {
                // Sun
                this.ctx.fillStyle = '#ffff00';
                const sunX = this.canvas.width * 0.8;
                const sunY = this.canvas.height * 0.2;
                this.ctx.beginPath();
                this.ctx.arc(sunX, sunY, 40, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Animated sun rays
                this.ctx.strokeStyle = '#ffff00';
                this.ctx.lineWidth = 2;
                for (let i = 0; i < 12; i++) {
                    const angle = (i * Math.PI * 2) / 12 + currentTime * 0.5;
                    const rayLength = 60 + Math.sin(currentTime * 2 + i) * 10;
                    const startX = sunX + Math.cos(angle) * 50;
                    const startY = sunY + Math.sin(angle) * 50;
                    const endX = sunX + Math.cos(angle) * rayLength;
                    const endY = sunY + Math.sin(angle) * rayLength;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(startX, startY);
                    this.ctx.lineTo(endX, endY);
                    this.ctx.stroke();
                }
            }
            
            // Flying birds (day only)
            if (!isNight) {
                this.drawBirds(currentTime);
            }
        }
    }
    
    drawClouds(time, isNight) {
        const cloudColor = isNight ? 'rgba(100, 100, 150, 0.4)' : 'rgba(255, 255, 255, 0.6)';
        this.ctx.fillStyle = cloudColor;
        
        // Multiple cloud layers with different speeds - positioned above terrain
        for (let layer = 0; layer < 3; layer++) {
            const speed = (layer + 1) * 15;
            const yOffset = layer * 40 + 50; // Higher up to avoid terrain
            
            for (let i = 0; i < 8; i++) {
                const x = ((i * 200 + time * speed) % (this.canvas.width + 100)) - 50;
                const y = yOffset + Math.sin(time * 0.5 + i) * 15;
                
                // Only draw clouds in the upper portion of screen (above terrain)
                if (y < this.canvas.height * 0.4) {
                    this.drawCloud(x, y, 35 + layer * 8);
                }
            }
        }
    }
    
    drawCloud(x, y, size) {
        this.ctx.beginPath();
        // Main cloud body
        this.ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.3, y, size * 0.4, 0, Math.PI * 2);
        this.ctx.arc(x - size * 0.3, y, size * 0.4, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.1, y - size * 0.3, size * 0.3, 0, Math.PI * 2);
        this.ctx.arc(x - size * 0.1, y - size * 0.2, size * 0.25, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawBirds(time) {
        this.ctx.strokeStyle = '#333333';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i < 6; i++) {
            const x = ((i * 150 + time * 30) % (this.canvas.width + 50)) - 25;
            const y = 100 + i * 20 + Math.sin(time * 2 + i) * 15;
            const wingPhase = Math.sin(time * 8 + i * 0.5);
            
            // Bird body (simple V shape)
            this.ctx.beginPath();
            this.ctx.moveTo(x - 3, y);
            this.ctx.lineTo(x - 8, y - 3 + wingPhase);
            this.ctx.moveTo(x - 3, y);
            this.ctx.lineTo(x + 2, y - 3 - wingPhase);
            this.ctx.stroke();
        }
    }

    drawTerrain() {
        const startX = this.camera.x - 100;
        const endX = this.camera.x + this.canvas.width + 100;
        
        // Draw terrain line
        this.ctx.strokeStyle = '#00ff00';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        
        let firstPoint = true;
        let terrainPoints = [];
        
        for (let x = startX; x < endX; x += 5) {
            const y = this.physics.getGroundHeight(x, null);
            const screenX = x - this.camera.x;
            const screenY = y - this.camera.y;
            
            terrainPoints.push({x: screenX, y: screenY});
            
            if (firstPoint) {
                this.ctx.moveTo(screenX, screenY);
                firstPoint = false;
            } else {
                this.ctx.lineTo(screenX, screenY);
            }
        }
        
        this.ctx.stroke();
        
        // Fill area below terrain (underground)
        this.ctx.beginPath();
        this.ctx.moveTo(terrainPoints[0].x, terrainPoints[0].y);
        
        for (let i = 1; i < terrainPoints.length; i++) {
            this.ctx.lineTo(terrainPoints[i].x, terrainPoints[i].y);
        }
        
        this.ctx.lineTo(endX - this.camera.x, this.canvas.height);
        this.ctx.lineTo(startX - this.camera.x, this.canvas.height);
        this.ctx.closePath();
        
        // Underground gradient
        const undergroundGradient = this.ctx.createLinearGradient(0, terrainPoints[0].y, 0, this.canvas.height);
        undergroundGradient.addColorStop(0, 'rgba(139, 69, 19, 0.3)'); // Brown
        undergroundGradient.addColorStop(0.5, 'rgba(101, 67, 33, 0.5)'); // Darker brown
        undergroundGradient.addColorStop(1, 'rgba(62, 39, 35, 0.8)'); // Very dark brown
        
        this.ctx.fillStyle = undergroundGradient;
        this.ctx.fill();
        
        // Fill area above terrain (sky)
        this.ctx.beginPath();
        this.ctx.moveTo(terrainPoints[0].x, terrainPoints[0].y);
        
        for (let i = 1; i < terrainPoints.length; i++) {
            this.ctx.lineTo(terrainPoints[i].x, terrainPoints[i].y);
        }
        
        this.ctx.lineTo(endX - this.camera.x, 0);
        this.ctx.lineTo(startX - this.camera.x, 0);
        this.ctx.closePath();
        
        // Sky gradient overlay
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, terrainPoints[0].y);
        skyGradient.addColorStop(0, 'rgba(138, 43, 226, 0.1)'); // Purple tint
        skyGradient.addColorStop(0.7, 'rgba(255, 0, 128, 0.05)'); // Pink tint
        skyGradient.addColorStop(1, 'rgba(0, 255, 255, 0.1)'); // Cyan tint
        
        this.ctx.fillStyle = skyGradient;
        this.ctx.fill();
    }

    drawUI() {
        // Distance indicator
        this.ctx.fillStyle = '#00ffff';
        this.ctx.font = 'bold 16px monospace';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`Distance: ${Math.floor(this.distance)}m`, this.canvas.width - 20, 40);
        this.ctx.fillText(`Score: ${this.score}`, this.canvas.width - 20, 60);
    }

    updateFuelDisplay() {
        const fuelLevel = document.getElementById('fuelLevel');
        if (fuelLevel) {
            const percentage = (this.vehicle.fuel / this.vehicle.maxFuel) * 100;
            fuelLevel.style.width = percentage + '%';
            
            // Change color based on fuel level
            if (percentage > 50) {
                fuelLevel.style.background = 'linear-gradient(90deg, var(--neon-green), var(--neon-blue))';
            } else if (percentage > 25) {
                fuelLevel.style.background = 'linear-gradient(90deg, #ffff00, var(--neon-green))';
            } else {
                fuelLevel.style.background = 'linear-gradient(90deg, #ff0000, #ff6600)';
            }
        }
    }

    gameLoop(currentTime) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        if (!window.gamePaused) {
            this.update(deltaTime);
        }
        
        this.render();
        
        if (this.gameRunning) {
            requestAnimationFrame((time) => this.gameLoop(time));
        }
    }

    start() {
        if (!this.init()) {
            console.error('Failed to initialize game');
            return;
        }
        
        this.gameRunning = true;
        window.gamePaused = false;
        this.lastTime = performance.now();
        
        requestAnimationFrame((time) => this.gameLoop(time));
        
        // Play background music
        if (typeof playBackgroundMusic === 'function') {
            playBackgroundMusic();
        }
    }

    stop() {
        this.gameRunning = false;
        window.gamePaused = false;
        
        // Stop background music
        if (typeof stopBackgroundMusic === 'function') {
            stopBackgroundMusic();
        }
    }

    gameOver() {
        this.stop();
        alert(`Game Over! Distance: ${Math.floor(this.distance)}m, Score: ${this.score}`);
        
        // Return to main menu
        if (typeof showScreen === 'function') {
            showScreen('mainMenu');
        }
    }
}

// Keyboard event handlers
function handleKeyDown(event) {
    game.keys[event.code] = true;
}

function handleKeyUp(event) {
    game.keys[event.code] = false;
}

// Global game instance
let game = new Game();

// Global functions for main script
function startGame() {
    game.start();
}

function stopGame() {
    game.stop();
}

// Export for use in other modules
window.game = game;
window.startGame = startGame;
window.stopGame = stopGame;
window.handleKeyDown = handleKeyDown;
window.handleKeyUp = handleKeyUp;
