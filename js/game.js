// Main game logic

// Global WebGL context management with tab detection
window.webglContextExists = false;
window.gameCanvas = null;
window.gameTabId = Math.random().toString(36).substr(2, 9);

// Check if this is the active tab
function isActiveTab() {
    return !document.hidden && document.visibilityState === 'visible';
}

// Store tab info in sessionStorage to detect multiple tabs
if (sessionStorage.getItem('gameTabActive')) {
    console.warn('Another tab is already running the game. Close other tabs to avoid WebGL conflicts.');
} else {
    sessionStorage.setItem('gameTabActive', window.gameTabId);
}

// Clean up when tab closes
window.addEventListener('beforeunload', () => {
    if (sessionStorage.getItem('gameTabActive') === window.gameTabId) {
        sessionStorage.removeItem('gameTabActive');
    }
});

class Game {
    constructor() {
        // Check if another tab is already running the game
        if (sessionStorage.getItem('gameTabActive') && 
            sessionStorage.getItem('gameTabActive') !== window.gameTabId) {
            console.error('Game is already running in another tab. Please close other tabs first.');
            document.body.innerHTML = `
                <div style="color: white; background: orange; padding: 20px; text-align: center; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 9999;">
                    <h2>Multiple Tabs Detected</h2>
                    <p>The game is already running in another tab.</p>
                    <p>Please close other tabs and refresh this page.</p>
                    <button onclick="location.reload()" style="padding: 10px 20px; margin-top: 10px;">Refresh Page</button>
                </div>
            `;
            return;
        }
        
        // Prevent multiple instances
        if (window.gameInstance) {
            console.log('Game instance already exists, destroying old one');
            window.gameInstance.destroy();
        }
        window.gameInstance = this;
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.bunny = null;
        this.world = null;
        this.car = null;
        this.inventory = null;
        
        // Game state
        this.gameMode = 'hopping'; // 'hopping', 'driving', 'won'
        this.bunnyInCar = false;
        this.gameWon = false;
        
        // Input handling
        this.input = {
            keys: {},
            mouse: { x: 0, y: 0, deltaX: 0, deltaY: 0 },
            mouseDown: false
        };
        
        // Camera control
        this.cameraDistance = 8;
        this.cameraHeight = 5;
        this.cameraAngle = 0;
        
        // Timing
        this.clock = new THREE.Clock();
        this.lastTime = 0;
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupControls();
        this.setupGame();
        this.animate();
        
        console.log('🐰 Bunny Builder Game Started!');
        this.updateGameStatus('Hop around and collect blocks!');
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB);
        
        // Add fog for atmosphere
        this.scene.fog = new THREE.Fog(0x87CEEB, 30, 80);
        
        // Add error handling
        console.log('Scene created successfully');
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 5, 8);
    }
    
    setupRenderer() {
        // Check if WebGL context already exists
        if (window.webglContextExists) {
            console.log('WebGL context already exists, reusing existing canvas');
            if (window.gameCanvas) {
                this.renderer = window.gameCanvas.renderer;
                return;
            }
        }

        try {
            // Aggressively remove ALL canvas elements
            const allCanvases = document.getElementsByTagName('canvas');
            while (allCanvases.length > 0) {
                allCanvases[0].remove();
            }
            
            // Wait a frame to ensure cleanup
            requestAnimationFrame(() => {
                this.createRenderer();
            });
            
        } catch (error) {
            console.error('Error setting up renderer:', error);
            this.showWebGLError();
        }
    }
    
    createRenderer() {
        try {
            // Create canvas and get WebGL context manually
            const canvas = document.createElement('canvas');
            canvas.id = 'game-canvas';
            canvas.style.position = 'absolute';
            canvas.style.top = '0';
            canvas.style.left = '0';
            canvas.style.zIndex = '0';
            canvas.style.display = 'block';
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            
            // Try to get WebGL context manually first
            const contextOptions = {
                antialias: false,
                alpha: false,
                depth: true,
                stencil: false,
                preserveDrawingBuffer: false,
                powerPreference: "default",
                failIfMajorPerformanceCaveat: false
            };
            
            let gl = canvas.getContext('webgl2', contextOptions) || 
                     canvas.getContext('webgl', contextOptions) || 
                     canvas.getContext('experimental-webgl', contextOptions);
            
            if (!gl) {
                throw new Error('WebGL not supported');
            }
            
            console.log('WebGL context created manually');
            
            // Store globally to prevent duplicates
            window.gameCanvas = canvas;
            window.webglContextExists = true;
            
            // Create Three.js renderer with existing context
            this.renderer = new THREE.WebGLRenderer({ 
                canvas: canvas,
                context: gl,
                antialias: false,
                preserveDrawingBuffer: false,
                powerPreference: "default",
                alpha: false,
                depth: true,
                stencil: false
            });
            
            // Store renderer reference globally
            window.gameCanvas.renderer = this.renderer;
            
            this.renderer.setSize(window.innerWidth, window.innerHeight, false);
            this.renderer.setClearColor(0x87CEEB);
            this.renderer.shadowMap.enabled = false;
            
            document.body.appendChild(canvas);
            
            console.log('Three.js renderer created with existing WebGL context');
            
            // Handle window resize
            this.resizeHandler = () => {
                if (this.camera && this.renderer) {
                    this.camera.aspect = window.innerWidth / window.innerHeight;
                    this.camera.updateProjectionMatrix();
                    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
                }
            };
            window.addEventListener('resize', this.resizeHandler);
            
        } catch (error) {
            console.error('Failed to create WebGL renderer:', error);
            this.showWebGLError();
        }
    }
    
    showWebGLError() {
        document.body.innerHTML = `
            <div style="color: white; background: red; padding: 20px; text-align: center; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 9999;">
                <h2>WebGL Error</h2>
                <p>Unable to create WebGL context.</p>
                <p>Please refresh the page or try a different browser.</p>
                <button onclick="location.reload()" style="padding: 10px 20px; margin-top: 10px;">Refresh Page</button>
            </div>
        `;
    }
    
    setupControls() {
        // Keyboard input
        document.addEventListener('keydown', (event) => {
            this.input.keys[event.key.toLowerCase()] = true;
            this.input.keys[event.key] = true;
            
            // Special key handling
            if (event.key.toLowerCase() === 'e') {
                this.handleInteraction();
            }
            
            // Home selection with H key (only when car is built)
            if (event.key.toLowerCase() === 'h' && this.car.isBuilt) {
                this.handleHomeSelection();
            }
            
            // Number keys for inventory selection
            const num = parseInt(event.key);
            if (num >= 1 && num <= 5) {
                this.inventory.selectedSlot = num - 1;
                this.inventory.updateUI();
            }
        });
        
        document.addEventListener('keyup', (event) => {
            this.input.keys[event.key.toLowerCase()] = false;
            this.input.keys[event.key] = false;
        });
        
        // Mouse input
        document.addEventListener('mousedown', (event) => {
            this.input.mouseDown = true;
            if (event.button === 0) { // Left click
                this.handleLeftClick();
            }
        });
        
        document.addEventListener('mouseup', () => {
            this.input.mouseDown = false;
        });
        
        document.addEventListener('mousemove', (event) => {
            this.input.mouse.deltaX = event.movementX || 0;
            this.input.mouse.deltaY = event.movementY || 0;
            this.input.mouse.x = event.clientX;
            this.input.mouse.y = event.clientY;
        });
        
        // Car builder button
        document.getElementById('buildCarBtn').addEventListener('click', () => {
            this.buildCar();
        });
        
        // Pointer lock for better camera control
        document.addEventListener('click', () => {
            document.body.requestPointerLock();
        });
    }
    
    setupGame() {
        // Create game objects
        this.inventory = new window.Inventory();
        this.world = new window.World(this.scene);
        this.bunny = new window.Bunny(this.scene);
        this.car = new window.Car(this.scene);
        
        // Position bunny at spawn point
        this.bunny.setPosition(0, 1, 10);
        
        console.log('Game objects created successfully!');
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const deltaTime = this.clock.getDelta();
        this.update(deltaTime);
        this.render();
    }
    
    update(deltaTime) {
        // Update camera
        this.updateCamera();
        
        // Update game objects based on current mode
        if (this.gameMode === 'hopping') {
            this.updateHoppingMode(deltaTime);
        } else if (this.gameMode === 'driving') {
            this.updateDrivingMode(deltaTime);
        }
        
        // Always update world
        this.world.update(deltaTime);
        
        // Check for block collection
        this.checkBlockCollection();
        
        // Check for home proximity
        this.checkHomeProximity();
        
        // Update UI
        this.updateUI();
    }
    
    updateHoppingMode(deltaTime) {
        this.bunny.update(deltaTime, this.input);
        
        // Check if bunny can enter car
        if (this.car.isBuilt && this.car.canInteract(this.bunny.getPosition())) {
            this.updateGameStatus('Press E to enter car');
        }
    }
    
    updateDrivingMode(deltaTime) {
        this.car.update(deltaTime, this.input, this.bunny.getPosition());
        
        // Update bunny position to follow car
        const carInteraction = this.car.updateBunnyPosition(this.bunny.getPosition());
        if (carInteraction.shouldSitInCar) {
            this.bunny.setPosition(
                carInteraction.seatPosition.x,
                carInteraction.seatPosition.y,
                carInteraction.seatPosition.z
            );
        }
    }
    
    updateCamera() {
        let targetPosition;
        
        if (this.gameMode === 'driving' && this.car.isBuilt) {
            targetPosition = this.car.getPosition();
        } else {
            targetPosition = this.bunny.getPosition();
        }
        
        // Handle mouse look
        if (document.pointerLockElement === document.body) {
            this.cameraAngle -= this.input.mouse.deltaX * 0.002;
        }
        
        // Calculate camera position
        const cameraX = targetPosition.x + Math.sin(this.cameraAngle) * this.cameraDistance;
        const cameraZ = targetPosition.z + Math.cos(this.cameraAngle) * this.cameraDistance;
        const cameraY = targetPosition.y + this.cameraHeight;
        
        // Smooth camera movement
        this.camera.position.lerp(new THREE.Vector3(cameraX, cameraY, cameraZ), 0.1);
        this.camera.lookAt(targetPosition);
        
        // Reset mouse delta
        this.input.mouse.deltaX = 0;
        this.input.mouse.deltaY = 0;
    }
    
    checkBlockCollection() {
        const bunnyPos = this.bunny.getPosition();
        const collectedBlocks = this.world.checkBlockCollection(bunnyPos);
        
        collectedBlocks.forEach(blockType => {
            const added = this.inventory.addBlock(blockType);
            if (added) {
                console.log(`Collected ${blockType} block!`);
                this.createCollectionEffect(bunnyPos);
            }
        });
    }
    
    checkHomeProximity() {
        if (this.gameWon) return;
        
        let currentPosition;
        if (this.gameMode === 'driving' && this.car.isBuilt) {
            currentPosition = this.car.getPosition();
        } else {
            currentPosition = this.bunny.getPosition();
        }
        
        const nearbyHome = this.world.checkHomeProximity(currentPosition);
        
        if (nearbyHome) {
            if (this.gameMode === 'driving') {
                this.updateGameStatus('Press E to claim this home!');
            } else {
                this.updateGameStatus('Build a car to claim a home!');
            }
        }
    }
    
    handleInteraction() {
        if (this.gameWon) return;
        
        if (this.gameMode === 'hopping') {
            // Try to enter car
            if (this.car.isBuilt && this.car.canInteract(this.bunny.getPosition())) {
                this.enterCar();
            }
        } else if (this.gameMode === 'driving') {
            // Exit car
            this.exitCar();
        }
    }
    
    handleHomeSelection() {
        if (this.gameWon) return;
        
        // Check if bunny is near a home (works for both hopping and driving)
        let bunnyPos;
        if (this.gameMode === 'driving') {
            bunnyPos = this.car.getPosition();
        } else {
            bunnyPos = this.bunny.getPosition();
        }
        
        const nearbyHome = this.world.checkHomeProximity(bunnyPos);
        
        if (nearbyHome) {
            this.claimHome(nearbyHome);
        } else {
            console.log('No home nearby to claim!');
        }
    }
    
    handleLeftClick() {
        // Collect blocks when hopping
        if (this.gameMode === 'hopping') {
            // This is handled automatically by proximity in checkBlockCollection
        }
    }
    
    buildCar() {
        if (!this.inventory.canBuildCar()) {
            console.log('Not enough blocks to build car!');
            return;
        }
        
        if (this.car.isBuilt) {
            console.log('Car already built!');
            return;
        }
        
        // Consume blocks from inventory
        const success = this.inventory.consumeBlocksForCar();
        if (success) {
            // Build car near bunny
            const bunnyPos = this.bunny.getPosition();
            const carPos = bunnyPos.clone();
            carPos.x += 3; // Offset so car doesn't spawn on bunny
            
            this.car.build(carPos);
            this.updateGameStatus('Car built! Press E to enter');
            this.createBuildEffect(carPos);
            
            console.log('🚗 Car built successfully!');
        }
    }
    
    enterCar() {
        this.gameMode = 'driving';
        this.bunnyInCar = true;
        this.updateGameStatus('Driving! Find a home to claim');
        document.getElementById('gameMode').textContent = 'Driving';
        
        console.log('🚗 Bunny entered the car!');
    }
    
    exitCar() {
        this.gameMode = 'hopping';
        this.bunnyInCar = false;
        this.updateGameStatus('Hopping around...');
        document.getElementById('gameMode').textContent = 'Hopping';
        
        // Position bunny next to car
        const carPos = this.car.getPosition();
        this.bunny.setPosition(carPos.x + 2, 1, carPos.z);
        
        console.log('🐰 Bunny exited the car!');
    }
    
    claimHome(home) {
        this.world.claimHome(home);
        this.gameWon = true;
        this.gameMode = 'won';
        
        this.updateGameStatus('🎉 Congratulations! You found your new home!');
        document.getElementById('gameMode').textContent = 'Home Found!';
        
        this.createWinEffect(home.position);
        
        console.log('🏠 Home claimed! Game won!');
        
        // Show win message
        setTimeout(() => {
            alert('🎉 Congratulations! You helped the bunny find a home!\n\nRefresh the page to play again.');
        }, 1000);
    }
    
    createCollectionEffect(position) {
        // Simple particle effect for block collection
        const particleGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const particleMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        
        for (let i = 0; i < 5; i++) {
            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            particle.position.copy(position);
            particle.position.add(new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                Math.random() * 2,
                (Math.random() - 0.5) * 2
            ));
            
            this.scene.add(particle);
            
            // Animate and remove particle
            const startY = particle.position.y;
            const animate = () => {
                particle.position.y += 0.05;
                particle.material.opacity -= 0.02;
                
                if (particle.material.opacity <= 0) {
                    this.scene.remove(particle);
                } else {
                    requestAnimationFrame(animate);
                }
            };
            animate();
        }
    }
    
    createBuildEffect(position) {
        // Sparkle effect for car building
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff];
        
        for (let i = 0; i < 10; i++) {
            const particleGeometry = new THREE.SphereGeometry(0.1, 8, 8);
            const particleMaterial = new THREE.MeshBasicMaterial({ 
                color: colors[Math.floor(Math.random() * colors.length)],
                transparent: true
            });
            
            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            particle.position.copy(position);
            particle.position.y += 2;
            
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.2,
                Math.random() * 0.3,
                (Math.random() - 0.5) * 0.2
            );
            
            this.scene.add(particle);
            
            const animate = () => {
                particle.position.add(velocity);
                velocity.y -= 0.01; // gravity
                particle.material.opacity -= 0.01;
                
                if (particle.material.opacity <= 0) {
                    this.scene.remove(particle);
                } else {
                    requestAnimationFrame(animate);
                }
            };
            animate();
        }
    }
    
    createWinEffect(position) {
        // Celebration effect
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
        
        for (let i = 0; i < 20; i++) {
            const particleGeometry = new THREE.SphereGeometry(0.15, 8, 8);
            const particleMaterial = new THREE.MeshBasicMaterial({ 
                color: colors[Math.floor(Math.random() * colors.length)],
                transparent: true
            });
            
            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            particle.position.copy(position);
            particle.position.y += 3;
            
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.4,
                Math.random() * 0.5 + 0.2,
                (Math.random() - 0.5) * 0.4
            );
            
            this.scene.add(particle);
            
            const animate = () => {
                particle.position.add(velocity);
                velocity.y -= 0.02; // gravity
                particle.rotation.x += 0.1;
                particle.rotation.y += 0.1;
                particle.material.opacity -= 0.005;
                
                if (particle.material.opacity <= 0) {
                    this.scene.remove(particle);
                } else {
                    requestAnimationFrame(animate);
                }
            };
            animate();
        }
    }
    
    updateUI() {
        document.getElementById('blockCount').textContent = this.inventory.getTotalBlocks();
    }
    
    updateGameStatus(status) {
        document.getElementById('gameStatus').textContent = status;
    }
    
    render() {
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
    
    destroy() {
        // Remove resize handler
        if (this.resizeHandler) {
            window.removeEventListener('resize', this.resizeHandler);
        }
        
        if (this.renderer) {
            this.renderer.dispose();
            if (this.renderer.domElement && this.renderer.domElement.parentNode) {
                this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
            }
        }
        
        // Clear the scene
        if (this.scene) {
            while(this.scene.children.length > 0) {
                this.scene.remove(this.scene.children[0]);
            }
        }
        
        // Reset global WebGL state
        window.webglContextExists = false;
        window.gameCanvas = null;
        
        // Clear references
        this.renderer = null;
        this.scene = null;
        this.camera = null;
        this.bunny = null;
        this.world = null;
        this.car = null;
        this.inventory = null;
        this.resizeHandler = null;
    }
}

// Prevent multiple initializations
let gameInitialized = false;

// Start the game when page loads
window.addEventListener('load', () => {
    if (gameInitialized) {
        console.log('Game already initialized, skipping');
        return;
    }
    gameInitialized = true;
    
    // Wait a bit to ensure DOM is fully ready
    setTimeout(() => {
        new Game();
    }, 100);
});

// Export for debugging
window.Game = Game;
