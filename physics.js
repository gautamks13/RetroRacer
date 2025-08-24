// Physics Engine for Hill Climb Racing
class PhysicsEngine {
    constructor() {
        this.gravity = 0.5;
        this.groundFriction = 0.1;
        this.airResistance = 0.02;
        this.bounceDamping = 0.7;
        this.maxVelocity = 15;
    }

    // Apply gravity to an object
    applyGravity(object) {
        if (!object.onGround) {
            object.velocityY += this.gravity;
        }
    }

    // Apply friction when object is on ground
    applyFriction(object) {
        if (object.onGround) {
            object.velocityX *= (1 - this.groundFriction);
        } else {
            // Air resistance
            object.velocityX *= (1 - this.airResistance);
            object.velocityY *= (1 - this.airResistance);
        }
    }

    // Update object position based on velocity
    updatePosition(object) {
        object.x += object.velocityX;
        object.y += object.velocityY;
        
        // Limit maximum velocity
        object.velocityX = Math.max(-this.maxVelocity, Math.min(this.maxVelocity, object.velocityX));
        object.velocityY = Math.max(-this.maxVelocity, Math.min(this.maxVelocity, object.velocityY));
    }

    // Check collision with terrain
    checkTerrainCollision(object, terrain) {
        const groundY = this.getGroundHeight(object.x, terrain);
        
        // Adjust collision to account for vehicle bottom (not including protruding wheels)
        const vehicleBottom = object.y + object.height - 8; // 8px margin for wheels
        
        if (vehicleBottom >= groundY) {
            object.y = groundY - object.height + 8;
            
            if (object.velocityY > 0) {
                object.velocityY *= -this.bounceDamping;
                
                // Stop small bounces
                if (Math.abs(object.velocityY) < 1) {
                    object.velocityY = 0;
                    object.onGround = true;
                }
            }
        } else {
            object.onGround = false;
        }
    }

    // Get ground height at specific x position
    getGroundHeight(x, terrain) {
        // Simple terrain generation - can be enhanced
        const baseHeight = 400;
        const amplitude = 100;
        const frequency = 0.01;
        
        // Add some hills and valleys
        let height = baseHeight;
        height += Math.sin(x * frequency) * amplitude;
        height += Math.sin(x * frequency * 2) * (amplitude * 0.5);
        height += Math.sin(x * frequency * 0.5) * (amplitude * 1.5);
        
        return height;
    }

    // Apply engine force to vehicle
    applyEngineForce(object, force) {
        if (object.onGround) {
            object.velocityX += force;
        } else {
            // Reduced effect in air
            object.velocityX += force * 0.3;
        }
    }

    // Calculate vehicle rotation based on terrain
    calculateRotation(object, terrain) {
        const lookAhead = 20;
        const currentHeight = this.getGroundHeight(object.x, terrain);
        const futureHeight = this.getGroundHeight(object.x + lookAhead, terrain);
        
        const angle = Math.atan2(futureHeight - currentHeight, lookAhead);
        return angle;
    }

    // Check if vehicle is upside down
    isUpsideDown(rotation) {
        const normalizedRotation = ((rotation % (Math.PI * 2)) + (Math.PI * 2)) % (Math.PI * 2);
        return normalizedRotation > Math.PI * 0.5 && normalizedRotation < Math.PI * 1.5;
    }

    // Reset object to stable position
    resetObject(object) {
        object.velocityX = 0;
        object.velocityY = 0;
        object.rotation = 0;
        object.onGround = false;
    }
}

// Vehicle Physics Class
class Vehicle {
    constructor(x, y, type = 'car') {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 30;
        this.velocityX = 0;
        this.velocityY = 0;
        this.rotation = 0;
        this.onGround = false;
        this.type = type;
        this.fuel = 100;
        this.maxFuel = 100;
        
        // Vehicle-specific properties
        this.setupVehicleProperties();
    }

    setupVehicleProperties() {
        switch(this.type) {
            case 'car':
                this.enginePower = 0.3;
                this.brakePower = 0.5;
                this.fuelConsumption = 0.05;
                this.width = 60;
                this.height = 30;
                break;
            case 'bike':
                this.enginePower = 0.4;
                this.brakePower = 0.3;
                this.fuelConsumption = 0.03;
                this.width = 40;
                this.height = 25;
                break;
        }
    }

    accelerate() {
        if (this.fuel > 0) {
            return this.enginePower;
        }
        return 0;
    }

    brake() {
        return -this.brakePower;
    }

    consumeFuel() {
        if (this.fuel > 0) {
            this.fuel -= this.fuelConsumption;
            this.fuel = Math.max(0, this.fuel);
        }
    }

    refuel(amount) {
        this.fuel = Math.min(this.maxFuel, this.fuel + amount);
    }

    draw(ctx, camera) {
        ctx.save();
        
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        
        ctx.translate(screenX + this.width/2, screenY + this.height/2);
        ctx.rotate(this.rotation);
        
        // Draw vehicle based on type
        if (this.type === 'car') {
            this.drawCar(ctx);
        } else if (this.type === 'bike') {
            this.drawBike(ctx);
        }
        
        ctx.restore();
    }

    drawCar(ctx) {
        // Realistic car body with proper proportions
        const bodyWidth = this.width;
        const bodyHeight = this.height - 8;
        const roofHeight = bodyHeight * 0.4;
        const windowHeight = roofHeight * 0.8;
        
        // Main car body (lower section)
        const bodyGradient = ctx.createLinearGradient(-bodyWidth/2, -bodyHeight/2, bodyWidth/2, bodyHeight/2);
        bodyGradient.addColorStop(0, '#ff0080');
        bodyGradient.addColorStop(0.3, '#ff3399');
        bodyGradient.addColorStop(0.7, '#cc0066');
        bodyGradient.addColorStop(1, '#aa0055');
        ctx.fillStyle = bodyGradient;
        
        // Car body shape (rounded rectangle for realism)
        ctx.beginPath();
        ctx.roundRect(-bodyWidth/2, -bodyHeight/2 + roofHeight/2, bodyWidth, bodyHeight - roofHeight/2, 3);
        ctx.fill();
        
        // Car roof section
        const roofGradient = ctx.createLinearGradient(-bodyWidth/3, -bodyHeight/2, bodyWidth/3, -bodyHeight/2 + roofHeight);
        roofGradient.addColorStop(0, '#ff3399');
        roofGradient.addColorStop(1, '#ff0080');
        ctx.fillStyle = roofGradient;
        
        ctx.beginPath();
        ctx.roundRect(-bodyWidth/3, -bodyHeight/2, bodyWidth * 2/3, roofHeight, 5);
        ctx.fill();
        
        // Windshield and windows
        ctx.fillStyle = '#001a33';
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 1;
        
        // Front windshield
        ctx.beginPath();
        ctx.moveTo(bodyWidth/3 - 5, -bodyHeight/2 + 2);
        ctx.lineTo(bodyWidth/2 - 8, -bodyHeight/2 + roofHeight - 2);
        ctx.lineTo(-bodyWidth/6, -bodyHeight/2 + roofHeight - 2);
        ctx.lineTo(-bodyWidth/6, -bodyHeight/2 + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Rear window
        ctx.beginPath();
        ctx.moveTo(-bodyWidth/3 + 5, -bodyHeight/2 + 2);
        ctx.lineTo(-bodyWidth/2 + 8, -bodyHeight/2 + roofHeight - 2);
        ctx.lineTo(bodyWidth/6, -bodyHeight/2 + roofHeight - 2);
        ctx.lineTo(bodyWidth/6, -bodyHeight/2 + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Side windows
        ctx.fillRect(-bodyWidth/6 - 2, -bodyHeight/2 + 2, 4, roofHeight - 4);
        ctx.strokeRect(-bodyWidth/6 - 2, -bodyHeight/2 + 2, 4, roofHeight - 4);
        
        // Hood details
        ctx.strokeStyle = '#ff66b3';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bodyWidth/2 - 5, -bodyHeight/2 + roofHeight/2 + 2);
        ctx.lineTo(bodyWidth/2 - 15, -bodyHeight/2 + roofHeight/2 + 2);
        ctx.moveTo(bodyWidth/2 - 5, -bodyHeight/2 + roofHeight/2 + 6);
        ctx.lineTo(bodyWidth/2 - 15, -bodyHeight/2 + roofHeight/2 + 6);
        ctx.stroke();
        
        // Grille
        ctx.fillStyle = '#333';
        ctx.fillRect(bodyWidth/2 - 3, -bodyHeight/2 + roofHeight/2, 2, bodyHeight/3);
        ctx.strokeStyle = '#666';
        ctx.strokeRect(bodyWidth/2 - 3, -bodyHeight/2 + roofHeight/2, 2, bodyHeight/3);
        
        // Headlights (more realistic)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(bodyWidth/2 - 2, -bodyHeight/2 + roofHeight/2 + 3, 3, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.ellipse(bodyWidth/2 - 2, -bodyHeight/2 + roofHeight/2 + 8, 3, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Taillights
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.ellipse(-bodyWidth/2 + 2, -bodyHeight/2 + roofHeight/2 + 5, 2, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#aa0000';
        ctx.stroke();
        
        // Door handles and lines
        ctx.strokeStyle = '#ff66b3';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(-bodyWidth/4, -bodyHeight/2 + roofHeight - 2);
        ctx.lineTo(-bodyWidth/4, bodyHeight/2 - roofHeight/2);
        ctx.moveTo(bodyWidth/4, -bodyHeight/2 + roofHeight - 2);
        ctx.lineTo(bodyWidth/4, bodyHeight/2 - roofHeight/2);
        ctx.stroke();
        
        // Realistic wheels with proper positioning
        const wheelRadius = 9;
        const wheelY = this.height/2 - 3;
        
        // Wheel wells
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(-bodyWidth/2 + 15, wheelY, wheelRadius + 2, 0, Math.PI * 2);
        ctx.arc(bodyWidth/2 - 15, wheelY, wheelRadius + 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Tires
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(-bodyWidth/2 + 15, wheelY, wheelRadius, 0, Math.PI * 2);
        ctx.arc(bodyWidth/2 - 15, wheelY, wheelRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Tire sidewall details
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(-bodyWidth/2 + 15, wheelY, wheelRadius - 1, 0, Math.PI * 2);
        ctx.arc(bodyWidth/2 - 15, wheelY, wheelRadius - 1, 0, Math.PI * 2);
        ctx.stroke();
        
        // Rims (more realistic)
        const rimGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, wheelRadius - 2);
        rimGradient.addColorStop(0, '#C0C0C0');
        rimGradient.addColorStop(0.7, '#999999');
        rimGradient.addColorStop(1, '#555555');
        
        // Front wheel rim
        ctx.save();
        ctx.translate(-bodyWidth/2 + 15, wheelY);
        ctx.fillStyle = rimGradient;
        ctx.beginPath();
        ctx.arc(0, 0, wheelRadius - 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Rim spokes
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * (wheelRadius - 3), Math.sin(angle) * (wheelRadius - 3));
            ctx.stroke();
        }
        ctx.restore();
        
        // Rear wheel rim
        ctx.save();
        ctx.translate(bodyWidth/2 - 15, wheelY);
        ctx.fillStyle = rimGradient;
        ctx.beginPath();
        ctx.arc(0, 0, wheelRadius - 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Rim spokes
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * (wheelRadius - 3), Math.sin(angle) * (wheelRadius - 3));
            ctx.stroke();
        }
        ctx.restore();
        
        // Neon underglow effect
        ctx.shadowColor = '#ff0080';
        ctx.shadowBlur = 8;
        ctx.strokeStyle = 'rgba(255, 0, 128, 0.6)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-bodyWidth/2 - 1, -bodyHeight/2 - 1, bodyWidth + 2, bodyHeight + 2);
        ctx.shadowBlur = 0;
        
        // License plate
        ctx.fillStyle = '#fff';
        ctx.fillRect(-8, bodyHeight/2 - roofHeight/2 - 3, 16, 4);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(-8, bodyHeight/2 - roofHeight/2 - 3, 16, 4);
        ctx.fillStyle = '#000';
        ctx.font = '3px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RETRO', 0, bodyHeight/2 - roofHeight/2 - 1);
    }

    drawBike(ctx) {
        // Bike frame
        ctx.strokeStyle = '#8000ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-this.width/2, 0);
        ctx.lineTo(this.width/2, 0);
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(0, this.height/2);
        ctx.stroke();
        
        // Wheels
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(-this.width/2 + 10, this.height/2, 6, 0, Math.PI * 2);
        ctx.arc(this.width/2 - 10, this.height/2, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Wheel spokes
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(-this.width/2 + 10, this.height/2);
            ctx.lineTo(
                -this.width/2 + 10 + Math.cos(angle) * 5,
                this.height/2 + Math.sin(angle) * 5
            );
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(this.width/2 - 10, this.height/2);
            ctx.lineTo(
                this.width/2 - 10 + Math.cos(angle) * 5,
                this.height/2 + Math.sin(angle) * 5
            );
            ctx.stroke();
        }
    }
}

// Collectible Items
class Collectible {
    constructor(x, y, type = 'aura') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.collected = false;
        this.animationOffset = Math.random() * Math.PI * 2;
        this.size = 20;
    }

    update() {
        this.animationOffset += 0.1;
    }

    draw(ctx, camera) {
        if (this.collected) return;
        
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y + Math.sin(this.animationOffset) * 5;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        
        if (this.type === 'aura') {
            // Aura coin with "A"
            ctx.fillStyle = '#ffff00';
            ctx.strokeStyle = '#ff0080';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // "A" letter
            ctx.fillStyle = '#000';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('A', 0, 0);
        } else if (this.type === 'fuel') {
            // Fuel canister
            ctx.fillStyle = '#00ff00';
            ctx.strokeStyle = '#008000';
            ctx.lineWidth = 2;
            ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size * 1.5);
            ctx.strokeRect(-this.size/2, -this.size/2, this.size, this.size * 1.5);
            
            // Fuel icon
            ctx.fillStyle = '#000';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('F', 0, 0);
        }
        
        ctx.restore();
    }

    checkCollision(vehicle) {
        if (this.collected) return false;
        
        const dx = this.x - vehicle.x;
        const dy = this.y - vehicle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        return distance < this.size + 20;
    }

    collect() {
        this.collected = true;
    }
}

// Camera System
class Camera {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
        this.targetX = x;
        this.targetY = y;
        this.smoothing = 0.1;
    }

    follow(target) {
        this.targetX = target.x - window.innerWidth / 2;
        this.targetY = target.y - window.innerHeight / 2;
        
        // Smooth camera movement
        this.x += (this.targetX - this.x) * this.smoothing;
        this.y += (this.targetY - this.y) * this.smoothing;
    }

    shake(intensity = 5, duration = 300) {
        const originalX = this.x;
        const originalY = this.y;
        const startTime = Date.now();
        
        const shakeInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress >= 1) {
                clearInterval(shakeInterval);
                return;
            }
            
            const currentIntensity = intensity * (1 - progress);
            this.x = originalX + (Math.random() - 0.5) * currentIntensity;
            this.y = originalY + (Math.random() - 0.5) * currentIntensity;
        }, 16);
    }
}

// Export classes for use in other modules
window.PhysicsEngine = PhysicsEngine;
window.Vehicle = Vehicle;
window.Collectible = Collectible;
window.Camera = Camera;
