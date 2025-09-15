// Bunny character class with 3D model and animations

class Bunny {
    constructor(scene) {
        this.scene = scene;
        this.position = new THREE.Vector3(0, 1, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.rotation = 0;
        this.isHopping = false;
        this.hopCooldown = 0;
        this.animationMixer = null;
        this.animations = {};
        
        // Movement properties - slowed down even more (50% slower)
        this.speed = 0.025;
        this.hopForce = 0.1;
        this.gravity = -0.01;
        this.groundLevel = 1;
        
        // Animation properties
        this.hopAnimation = {
            time: 0,
            duration: 0.5,
            isActive: false
        };
        
        // Ear animation - initialize before creating model
        this.earAnimation = {
            time: 0,
            leftEar: null,
            rightEar: null
        };
        
        // Create bunny model after initializing all properties
        this.createBunnyModel();
    }
    
    createBunnyModel() {
        this.group = new THREE.Group();
        
        // Use simple material to avoid shader issues
        const bunnyMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
        
        // Body (main oval)
        const bodyGeometry = new THREE.SphereGeometry(0.4, 16, 12);
        bodyGeometry.scale(1, 0.8, 1.2);
        this.body = new THREE.Mesh(bodyGeometry, new THREE.MeshLambertMaterial({ color: 0xf0f0f0 }));
        this.body.position.y = 0.3;
        this.group.add(this.body);
        
        // Head
        const headGeometry = new THREE.SphereGeometry(0.25, 16, 12);
        this.head = new THREE.Mesh(headGeometry, new THREE.MeshLambertMaterial({ color: 0xf5f5f5 }));
        this.head.position.set(0, 0.7, 0.2);
        this.group.add(this.head);
        
        // Ears
        const earGeometry = new THREE.ConeGeometry(0.08, 0.3, 8);
        this.leftEar = new THREE.Mesh(earGeometry, new THREE.MeshLambertMaterial({ color: 0xf0f0f0 }));
        this.leftEar.position.set(-0.12, 0.9, 0.1);
        this.leftEar.rotation.z = 0.3;
        this.group.add(this.leftEar);
        
        this.rightEar = new THREE.Mesh(earGeometry, new THREE.MeshLambertMaterial({ color: 0xf0f0f0 }));
        this.rightEar.position.set(0.12, 0.9, 0.1);
        this.rightEar.rotation.z = -0.3;
        this.group.add(this.rightEar);
        
        // Store ear references for animation
        this.earAnimation.leftEar = this.leftEar;
        this.earAnimation.rightEar = this.rightEar;
        
        // Eyes - anime style, much larger
        const eyeGeometry = new THREE.SphereGeometry(0.12, 8, 8);
        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        
        // Eye whites - much larger for anime style
        const eyeWhiteGeometry = new THREE.SphereGeometry(0.15, 8, 8);
        const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        
        // Left eye - positioned for anime style
        this.leftEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
        this.leftEyeWhite.position.set(-0.12, 0.8, 0.3);
        this.group.add(this.leftEyeWhite);
        
        this.leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        this.leftEye.position.set(-0.12, 0.8, 0.35);
        this.group.add(this.leftEye);
        
        // Right eye - positioned for anime style
        this.rightEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
        this.rightEyeWhite.position.set(0.12, 0.8, 0.3);
        this.group.add(this.rightEyeWhite);
        
        this.rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        this.rightEye.position.set(0.12, 0.8, 0.35);
        this.group.add(this.rightEye);
        
        // Nose - anime style pink bunny nose
        const noseGeometry = new THREE.SphereGeometry(0.035, 8, 8);
        const noseMaterial = new THREE.MeshBasicMaterial({ color: 0xffb6c1 });
        this.nose = new THREE.Mesh(noseGeometry, noseMaterial);
        this.nose.position.set(0, 0.75, 0.42);
        this.nose.scale.set(1, 0.7, 1.2); // Make it more oval/heart-shaped
        this.group.add(this.nose);
        
        // Mouth - anime style small cute mouth
        const mouthGeometry = new THREE.SphereGeometry(0.015, 6, 6);
        const mouthMaterial = new THREE.MeshBasicMaterial({ color: 0xff69b4 });
        this.mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
        this.mouth.position.set(0, 0.68, 0.41);
        this.mouth.scale.set(1.5, 0.5, 1); // Make it more oval
        this.group.add(this.mouth);
        
        // Whiskers - anime style
        const whiskerGeometry = new THREE.CylinderGeometry(0.003, 0.003, 0.15, 4);
        const whiskerMaterial = new THREE.MeshBasicMaterial({ color: 0x333333 });
        
        // Left whiskers
        this.leftWhisker1 = new THREE.Mesh(whiskerGeometry, whiskerMaterial);
        this.leftWhisker1.position.set(-0.15, 0.72, 0.35);
        this.leftWhisker1.rotation.z = 0.3;
        this.leftWhisker1.rotation.y = -0.2;
        this.group.add(this.leftWhisker1);
        
        this.leftWhisker2 = new THREE.Mesh(whiskerGeometry, whiskerMaterial);
        this.leftWhisker2.position.set(-0.15, 0.68, 0.35);
        this.leftWhisker2.rotation.z = 0.1;
        this.leftWhisker2.rotation.y = -0.1;
        this.group.add(this.leftWhisker2);
        
        // Right whiskers
        this.rightWhisker1 = new THREE.Mesh(whiskerGeometry, whiskerMaterial);
        this.rightWhisker1.position.set(0.15, 0.72, 0.35);
        this.rightWhisker1.rotation.z = -0.3;
        this.rightWhisker1.rotation.y = 0.2;
        this.group.add(this.rightWhisker1);
        
        this.rightWhisker2 = new THREE.Mesh(whiskerGeometry, whiskerMaterial);
        this.rightWhisker2.position.set(0.15, 0.68, 0.35);
        this.rightWhisker2.rotation.z = -0.1;
        this.rightWhisker2.rotation.y = 0.1;
        this.group.add(this.rightWhisker2);
        
        // Tail
        const tailGeometry = new THREE.SphereGeometry(0.08, 8, 8);
        this.tail = new THREE.Mesh(tailGeometry, new THREE.MeshLambertMaterial({ color: 0xf0f0f0 }));
        this.tail.position.set(0, 0.35, -0.5);
        this.group.add(this.tail);
        
        // Legs
        const legGeometry = new THREE.CylinderGeometry(0.06, 0.08, 0.2, 8);
        const legMaterial = new THREE.MeshLambertMaterial({ color: 0xf0f0f0 });
        
        // Front legs
        this.frontLeftLeg = new THREE.Mesh(legGeometry, legMaterial);
        this.frontLeftLeg.position.set(-0.15, 0.1, 0.2);
        this.group.add(this.frontLeftLeg);
        
        this.frontRightLeg = new THREE.Mesh(legGeometry, legMaterial);
        this.frontRightLeg.position.set(0.15, 0.1, 0.2);
        this.group.add(this.frontRightLeg);
        
        // Back legs (bigger for hopping)
        const backLegGeometry = new THREE.CylinderGeometry(0.08, 0.12, 0.25, 8);
        this.backLeftLeg = new THREE.Mesh(backLegGeometry, legMaterial);
        this.backLeftLeg.position.set(-0.18, 0.125, -0.1);
        this.group.add(this.backLeftLeg);
        
        this.backRightLeg = new THREE.Mesh(backLegGeometry, legMaterial);
        this.backRightLeg.position.set(0.18, 0.125, -0.1);
        this.group.add(this.backRightLeg);
        
        // Set initial position
        this.group.position.copy(this.position);
        this.scene.add(this.group);
    }
    
    update(deltaTime, input) {
        // Update shader time
        this.updateShaderTime(deltaTime);
        
        // Handle input and movement
        this.handleInput(input);
        
        // Update physics
        this.updatePhysics(deltaTime);
        
        // Update animations
        this.updateAnimations(deltaTime);
        
        // Update cooldowns
        if (this.hopCooldown > 0) {
            this.hopCooldown -= deltaTime;
        }
    }
    
    updateShaderTime(deltaTime) {
        // No shader updates needed with simple materials
    }
    
    handleInput(input) {
        let moveX = 0;
        let moveZ = 0;
        
        // Movement input - WASD and Arrow keys
        if (input.keys.w || input.keys.W || input.keys.ArrowUp) moveZ -= 1;
        if (input.keys.s || input.keys.S || input.keys.ArrowDown) moveZ += 1;
        if (input.keys.a || input.keys.A || input.keys.ArrowLeft) moveX -= 1;
        if (input.keys.d || input.keys.D || input.keys.ArrowRight) moveX += 1;
        
        // Apply movement
        if (moveX !== 0 || moveZ !== 0) {
            const moveVector = new THREE.Vector3(moveX, 0, moveZ).normalize();
            this.velocity.x += moveVector.x * this.speed;
            this.velocity.z += moveVector.z * this.speed;
            
            // Update rotation to face movement direction
            this.rotation = Math.atan2(moveVector.x, moveVector.z);
        }
        
        // Hopping
        if ((input.keys.space || input.keys[' ']) && this.hopCooldown <= 0 && Math.abs(this.velocity.y) < 0.01) {
            this.hop();
        }
    }
    
    hop() {
        this.velocity.y = this.hopForce;
        this.isHopping = true;
        this.hopCooldown = 0.3;
        
        // Start hop animation
        this.hopAnimation.isActive = true;
        this.hopAnimation.time = 0;
        
        // Add some forward momentum if moving
        if (Math.abs(this.velocity.x) > 0.01 || Math.abs(this.velocity.z) > 0.01) {
            const hopBoost = 0.05;
            this.velocity.x += Math.sin(this.rotation) * hopBoost;
            this.velocity.z += Math.cos(this.rotation) * hopBoost;
        }
    }
    
    updatePhysics(deltaTime) {
        // Apply gravity
        this.velocity.y += this.gravity;
        
        // Apply friction
        this.velocity.x *= 0.9;
        this.velocity.z *= 0.9;
        
        // Update position
        this.position.add(this.velocity);
        
        // Ground collision
        if (this.position.y <= this.groundLevel) {
            this.position.y = this.groundLevel;
            this.velocity.y = 0;
            this.isHopping = false;
        }
        
        // Update group position and rotation
        this.group.position.copy(this.position);
        this.group.rotation.y = this.rotation;
    }
    
    updateAnimations(deltaTime) {
        // Hop animation
        if (this.hopAnimation.isActive) {
            this.hopAnimation.time += deltaTime;
            const progress = this.hopAnimation.time / this.hopAnimation.duration;
            
            if (progress >= 1) {
                this.hopAnimation.isActive = false;
                this.resetHopPose();
            } else {
                this.updateHopPose(progress);
            }
        }
        
        // Ear animation (always active)
        this.updateEarAnimation(deltaTime);
        
        // Tail wiggle
        this.updateTailAnimation(deltaTime);
    }
    
    updateHopPose(progress) {
        // Compress and extend body during hop
        const compression = Math.sin(progress * Math.PI) * 0.3;
        
        // Compress legs
        this.backLeftLeg.scale.y = 1 - compression * 0.5;
        this.backRightLeg.scale.y = 1 - compression * 0.5;
        this.frontLeftLeg.scale.y = 1 - compression * 0.3;
        this.frontRightLeg.scale.y = 1 - compression * 0.3;
        
        // Tilt body forward slightly
        this.body.rotation.x = compression * 0.2;
        
        // Ears back during hop
        this.leftEar.rotation.z = 0.3 + compression * 0.4;
        this.rightEar.rotation.z = -0.3 - compression * 0.4;
    }
    
    resetHopPose() {
        // Reset all hop-related transformations
        this.backLeftLeg.scale.y = 1;
        this.backRightLeg.scale.y = 1;
        this.frontLeftLeg.scale.y = 1;
        this.frontRightLeg.scale.y = 1;
        this.body.rotation.x = 0;
    }
    
    updateEarAnimation(deltaTime) {
        this.earAnimation.time += deltaTime;
        
        // Gentle ear movement
        const earWiggle = Math.sin(this.earAnimation.time * 2) * 0.1;
        this.leftEar.rotation.x = earWiggle;
        this.rightEar.rotation.x = -earWiggle * 0.8;
    }
    
    updateTailAnimation(deltaTime) {
        // Tail wiggle
        const tailWiggle = Math.sin(performance.now() * 0.005) * 0.2;
        this.tail.rotation.y = tailWiggle;
    }
    
    getPosition() {
        return this.position.clone();
    }
    
    setPosition(x, y, z) {
        this.position.set(x, y, z);
        this.group.position.copy(this.position);
    }
}

// Export the Bunny class
window.Bunny = Bunny;
