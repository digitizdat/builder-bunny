// Convertible car system

class Car {
    constructor(scene) {
        this.scene = scene;
        this.group = null;
        this.position = new THREE.Vector3();
        this.velocity = new THREE.Vector3();
        this.rotation = 0;
        this.speed = 0;
        this.maxSpeed = 0.3;
        this.acceleration = 0.02;
        this.friction = 0.95;
        this.turnSpeed = 0.05;
        this.isBuilt = false;
        this.wheels = [];
        this.materials = this.createMaterials();
    }
    
    createMaterials() {
        const materials = {};
        
        // Car body material - simple for now
        materials.body = new THREE.MeshLambertMaterial({ color: 0xff4444 });
        
        // Wheel material
        materials.wheel = new THREE.MeshLambertMaterial({ color: 0x333333 });
        materials.rim = new THREE.MeshLambertMaterial({ color: 0xcccccc });
        
        // Interior materials
        materials.seat = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        materials.dashboard = new THREE.MeshLambertMaterial({ color: 0x444444 });
        
        return materials;
    }
    
    build(position) {
        if (this.isBuilt) return false;
        
        this.position.copy(position);
        this.group = new THREE.Group();
        
        // Car body (main chassis)
        const bodyGeometry = new THREE.BoxGeometry(2.5, 0.8, 4.5);
        this.body = new THREE.Mesh(bodyGeometry, this.materials.body);
        this.body.position.y = 1.2;
        this.group.add(this.body);
        
        // Hood
        const hoodGeometry = new THREE.BoxGeometry(2.2, 0.3, 1.5);
        this.hood = new THREE.Mesh(hoodGeometry, this.materials.body);
        this.hood.position.set(0, 1.65, 1.5);
        this.group.add(this.hood);
        
        // Windshield (transparent)
        const windshieldGeometry = new THREE.PlaneGeometry(2.2, 0.8);
        const windshieldMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x87CEEB, 
            transparent: true, 
            opacity: 0.3 
        });
        this.windshield = new THREE.Mesh(windshieldGeometry, windshieldMaterial);
        this.windshield.position.set(0, 1.8, 0.5);
        this.windshield.rotation.x = -0.2;
        this.group.add(this.windshield);
        
        // Seats
        this.createSeats();
        
        // Wheels
        this.createWheels();
        
        // Dashboard
        const dashGeometry = new THREE.BoxGeometry(2, 0.2, 0.3);
        this.dashboard = new THREE.Mesh(dashGeometry, this.materials.dashboard);
        this.dashboard.position.set(0, 1.4, 0.8);
        this.group.add(this.dashboard);
        
        // Steering wheel
        const steeringGeometry = new THREE.TorusGeometry(0.15, 0.02, 8, 16);
        this.steering = new THREE.Mesh(steeringGeometry, this.materials.dashboard);
        this.steering.position.set(-0.3, 1.6, 0.8);
        this.steering.rotation.x = Math.PI / 2;
        this.group.add(this.steering);
        
        // Headlights
        this.createHeadlights();
        
        // Taillights
        this.createTaillights();
        
        // Convertible top (retracted)
        this.createConvertibleTop();
        
        this.group.position.copy(this.position);
        this.scene.add(this.group);
        this.isBuilt = true;
        
        return true;
    }
    
    createSeats() {
        // Front seats
        const seatGeometry = new THREE.BoxGeometry(0.6, 0.4, 0.6);
        
        this.driverSeat = new THREE.Mesh(seatGeometry, this.materials.seat);
        this.driverSeat.position.set(-0.4, 1.4, 0.2);
        this.group.add(this.driverSeat);
        
        this.passengerSeat = new THREE.Mesh(seatGeometry, this.materials.seat);
        this.passengerSeat.position.set(0.4, 1.4, 0.2);
        this.group.add(this.passengerSeat);
        
        // Seat backs
        const backGeometry = new THREE.BoxGeometry(0.6, 0.8, 0.1);
        
        const driverBack = new THREE.Mesh(backGeometry, this.materials.seat);
        driverBack.position.set(-0.4, 1.6, -0.1);
        this.group.add(driverBack);
        
        const passengerBack = new THREE.Mesh(backGeometry, this.materials.seat);
        passengerBack.position.set(0.4, 1.6, -0.1);
        this.group.add(passengerBack);
    }
    
    createWheels() {
        const wheelPositions = [
            { x: -1.1, z: 1.5 },  // Front left
            { x: 1.1, z: 1.5 },   // Front right
            { x: -1.1, z: -1.5 }, // Rear left
            { x: 1.1, z: -1.5 }   // Rear right
        ];
        
        wheelPositions.forEach((pos, index) => {
            const wheelGroup = new THREE.Group();
            
            // Tire
            const tireGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12);
            const tire = new THREE.Mesh(tireGeometry, this.materials.wheel);
            tire.rotation.z = Math.PI / 2;
            wheelGroup.add(tire);
            
            // Rim
            const rimGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.32, 8);
            const rim = new THREE.Mesh(rimGeometry, this.materials.rim);
            rim.rotation.z = Math.PI / 2;
            wheelGroup.add(rim);
            
            // Spokes
            for (let i = 0; i < 4; i++) {
                const spokeGeometry = new THREE.BoxGeometry(0.02, 0.3, 0.02);
                const spoke = new THREE.Mesh(spokeGeometry, this.materials.rim);
                spoke.rotation.z = (i * Math.PI) / 2;
                wheelGroup.add(spoke);
            }
            
            wheelGroup.position.set(pos.x, 0.4, pos.z);
            wheelGroup.userData = { 
                isWheel: true, 
                isFront: index < 2,
                originalRotation: 0
            };
            
            this.wheels.push(wheelGroup);
            this.group.add(wheelGroup);
        });
    }
    
    createHeadlights() {
        const lightGeometry = new THREE.SphereGeometry(0.15, 8, 8);
        const lightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffaa });
        
        const leftHeadlight = new THREE.Mesh(lightGeometry, lightMaterial);
        leftHeadlight.position.set(-0.8, 1.3, 2.3);
        this.group.add(leftHeadlight);
        
        const rightHeadlight = new THREE.Mesh(lightGeometry, lightMaterial);
        rightHeadlight.position.set(0.8, 1.3, 2.3);
        this.group.add(rightHeadlight);
    }
    
    createTaillights() {
        const lightGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const lightMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        
        const leftTaillight = new THREE.Mesh(lightGeometry, lightMaterial);
        leftTaillight.position.set(-0.8, 1.2, -2.3);
        this.group.add(leftTaillight);
        
        const rightTaillight = new THREE.Mesh(lightGeometry, lightMaterial);
        rightTaillight.position.set(0.8, 1.2, -2.3);
        this.group.add(rightTaillight);
    }
    
    createConvertibleTop() {
        // Folded convertible top (behind rear seats)
        const topGeometry = new THREE.BoxGeometry(2.2, 0.2, 0.8);
        const topMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });
        this.convertibleTop = new THREE.Mesh(topGeometry, topMaterial);
        this.convertibleTop.position.set(0, 1.3, -1.5);
        this.group.add(this.convertibleTop);
        
        // Top frame
        const frameGeometry = new THREE.BoxGeometry(0.05, 0.3, 2.2);
        const frameMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        
        const leftFrame = new THREE.Mesh(frameGeometry, frameMaterial);
        leftFrame.position.set(-1, 1.4, -1.5);
        this.group.add(leftFrame);
        
        const rightFrame = new THREE.Mesh(frameGeometry, frameMaterial);
        rightFrame.position.set(1, 1.4, -1.5);
        this.group.add(rightFrame);
    }
    
    update(deltaTime, input, bunnyPosition) {
        if (!this.isBuilt) return;
        
        // Handle driving input
        this.handleDrivingInput(input);
        
        // Update physics
        this.updatePhysics(deltaTime);
        
        // Update wheel animations
        this.updateWheels(deltaTime);
        
        // Keep bunny in driver seat if close enough
        this.updateBunnyPosition(bunnyPosition);
    }
    
    handleDrivingInput(input) {
        let accelerating = false;
        let turning = 0;
        
        // Acceleration/Deceleration - WASD and Arrow Keys
        if (input.keys.w || input.keys.W || input.keys.ArrowUp) {
            this.speed = Math.min(this.speed + this.acceleration, this.maxSpeed);
            accelerating = true;
        } else if (input.keys.s || input.keys.S || input.keys.ArrowDown) {
            this.speed = Math.max(this.speed - this.acceleration, -this.maxSpeed * 0.5);
            accelerating = true;
        }
        
        // Turning (only when moving) - WASD and Arrow Keys
        if (Math.abs(this.speed) > 0.01) {
            if (input.keys.a || input.keys.A || input.keys.ArrowLeft) {
                turning = -1;
            } else if (input.keys.d || input.keys.D || input.keys.ArrowRight) {
                turning = 1;
            }
        }
        
        // Apply turning
        if (turning !== 0) {
            this.rotation += turning * this.turnSpeed * Math.abs(this.speed) / this.maxSpeed;
            
            // Turn front wheels
            const wheelTurnAngle = turning * 0.3;
            this.wheels.forEach(wheel => {
                if (wheel.userData.isFront) {
                    wheel.rotation.y = wheelTurnAngle;
                }
            });
        } else {
            // Straighten front wheels
            this.wheels.forEach(wheel => {
                if (wheel.userData.isFront) {
                    wheel.rotation.y *= 0.9;
                }
            });
        }
        
        // Apply friction when not accelerating
        if (!accelerating) {
            this.speed *= this.friction;
        }
    }
    
    updatePhysics(deltaTime) {
        // Calculate velocity from speed and rotation
        this.velocity.x = Math.sin(this.rotation) * this.speed;
        this.velocity.z = Math.cos(this.rotation) * this.speed;
        
        // Update position
        this.position.add(this.velocity);
        
        // Update group transform
        this.group.position.copy(this.position);
        this.group.rotation.y = this.rotation;
    }
    
    updateWheels(deltaTime) {
        // Rotate wheels based on speed
        const wheelRotation = this.speed * deltaTime * 10;
        
        this.wheels.forEach(wheel => {
            wheel.userData.originalRotation += wheelRotation;
            wheel.rotation.x = wheel.userData.originalRotation;
        });
    }
    
    updateBunnyPosition(bunnyPosition) {
        // If bunny is close to driver seat, position it there
        const driverSeatWorld = new THREE.Vector3(-0.4, 1.8, 0.2);
        driverSeatWorld.applyMatrix4(this.group.matrixWorld);
        
        const distanceToSeat = bunnyPosition.distanceTo(driverSeatWorld);
        
        return {
            shouldSitInCar: distanceToSeat < 2,
            seatPosition: driverSeatWorld
        };
    }
    
    getPosition() {
        return this.position.clone();
    }
    
    destroy() {
        if (this.group) {
            this.scene.remove(this.group);
            this.group = null;
            this.isBuilt = false;
        }
    }
    
    // Check if bunny can enter/exit car
    canInteract(bunnyPosition) {
        if (!this.isBuilt) return false;
        
        const carPosition = this.getPosition();
        const distance = bunnyPosition.distanceTo(carPosition);
        return distance < 3;
    }
}

// Inventory system for blocks
class Inventory {
    constructor() {
        this.slots = new Array(5).fill(null).map(() => ({ type: null, count: 0 }));
        this.selectedSlot = 0;
        this.maxStackSize = 64;
        
        this.updateUI();
    }
    
    addBlock(blockType) {
        // Try to add to existing stack first
        for (let i = 0; i < this.slots.length; i++) {
            const slot = this.slots[i];
            if (slot.type === blockType && slot.count < this.maxStackSize) {
                slot.count++;
                this.updateUI();
                return true;
            }
        }
        
        // Find empty slot
        for (let i = 0; i < this.slots.length; i++) {
            const slot = this.slots[i];
            if (slot.type === null) {
                slot.type = blockType;
                slot.count = 1;
                this.updateUI();
                return true;
            }
        }
        
        return false; // Inventory full
    }
    
    getTotalBlocks() {
        return this.slots.reduce((total, slot) => total + slot.count, 0);
    }
    
    canBuildCar() {
        return this.getTotalBlocks() >= 8;
    }
    
    consumeBlocksForCar() {
        if (!this.canBuildCar()) return false;
        
        let blocksNeeded = 8;
        
        for (let i = 0; i < this.slots.length && blocksNeeded > 0; i++) {
            const slot = this.slots[i];
            if (slot.count > 0) {
                const toConsume = Math.min(slot.count, blocksNeeded);
                slot.count -= toConsume;
                blocksNeeded -= toConsume;
                
                if (slot.count === 0) {
                    slot.type = null;
                }
            }
        }
        
        this.updateUI();
        return blocksNeeded === 0;
    }
    
    updateUI() {
        for (let i = 0; i < this.slots.length; i++) {
            const slotElement = document.getElementById(`slot${i}`);
            const slot = this.slots[i];
            
            if (slot.type && slot.count > 0) {
                slotElement.textContent = `${slot.type}\n${slot.count}`;
            } else {
                slotElement.textContent = 'Empty';
            }
            
            // Update selection
            if (i === this.selectedSlot) {
                slotElement.classList.add('selected');
            } else {
                slotElement.classList.remove('selected');
            }
        }
        
        // Update car builder UI
        const carBuilder = document.getElementById('carBuilder');
        const buildButton = document.getElementById('buildCarBtn');
        
        if (this.getTotalBlocks() >= 5) {
            carBuilder.style.display = 'block';
        }
        
        if (this.canBuildCar()) {
            buildButton.disabled = false;
            buildButton.textContent = 'Build Car';
        } else {
            buildButton.disabled = true;
            buildButton.textContent = `Need ${8 - this.getTotalBlocks()} more blocks`;
        }
    }
}

// Export classes
window.Car = Car;
window.Inventory = Inventory;
