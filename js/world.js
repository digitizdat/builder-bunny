// World generation and management

class World {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.buildings = [];
        this.collectibleBlocks = [];
        this.homes = [];
        this.worldSize = 300; // Much bigger world
        
        // Materials
        this.materials = this.createMaterials();
        
        // Generate world
        this.generateTerrain();
        this.generateTown();
        this.generateCollectibleBlocks();
        this.setupLighting();
    }
    
    createMaterials() {
        const materials = {};
        
        // Use simple materials first to avoid shader compilation issues
        materials.grass = new THREE.MeshLambertMaterial({ color: 0x228B22 });
        materials.water = new THREE.MeshLambertMaterial({ 
            color: 0x4169E1, 
            transparent: true, 
            opacity: 0.7 
        });
        
        // Building materials
        materials.wood = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        materials.stone = new THREE.MeshLambertMaterial({ color: 0x696969 });
        materials.roof = new THREE.MeshLambertMaterial({ color: 0x8B0000 });
        materials.window = new THREE.MeshLambertMaterial({ color: 0x87CEEB, transparent: true, opacity: 0.7 });
        materials.door = new THREE.MeshLambertMaterial({ color: 0x654321 });
        
        // Block materials (collectible)
        materials.woodBlock = new THREE.MeshLambertMaterial({ color: 0xDEB887 });
        materials.stoneBlock = new THREE.MeshLambertMaterial({ color: 0xA9A9A9 });
        materials.metalBlock = new THREE.MeshLambertMaterial({ color: 0xC0C0C0 });
        
        return materials;
    }
    
    generateTerrain() {
        // Create ground plane with grass shader
        const groundGeometry = new THREE.PlaneGeometry(this.worldSize, this.worldSize, 32, 32);
        
        // Add some height variation
        const vertices = groundGeometry.attributes.position.array;
        for (let i = 0; i < vertices.length; i += 3) {
            vertices[i + 2] = Math.sin(vertices[i] * 0.1) * Math.cos(vertices[i + 1] * 0.1) * 0.5;
        }
        groundGeometry.attributes.position.needsUpdate = true;
        groundGeometry.computeVertexNormals();
        
        const ground = new THREE.Mesh(groundGeometry, this.materials.grass);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0;
        this.scene.add(ground);
        
        // Add some trees
        this.generateTrees();
        
        // Add a small pond
        this.generatePond();
    }
    
    generateTrees() {
        for (let i = 0; i < 20; i++) {
            const x = (Math.random() - 0.5) * this.worldSize * 0.8;
            const z = (Math.random() - 0.5) * this.worldSize * 0.8;
            
            // Skip if too close to center (town area)
            if (Math.sqrt(x * x + z * z) < 15) continue;
            
            this.createTree(x, z);
        }
    }
    
    createTree(x, z) {
        const treeGroup = new THREE.Group();
        
        // Trunk
        const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 3, 8);
        const trunk = new THREE.Mesh(trunkGeometry, this.materials.wood);
        trunk.position.y = 1.5;
        treeGroup.add(trunk);
        
        // Leaves
        const leavesGeometry = new THREE.SphereGeometry(2, 12, 8);
        const leavesMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
        const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves.position.y = 3.5;
        leaves.scale.y = 0.8;
        treeGroup.add(leaves);
        
        treeGroup.position.set(x, 0, z);
        this.scene.add(treeGroup);
    }
    
    generatePond() {
        const pondGeometry = new THREE.CircleGeometry(4, 16);
        const pond = new THREE.Mesh(pondGeometry, this.materials.water);
        pond.rotation.x = -Math.PI / 2;
        pond.position.set(15, 0.1, 20);
        this.scene.add(pond);
    }
    
    generateTown() {
        // Generate multiple towns across the larger world
        this.generateMultipleTowns();
    }
    
    generateMultipleTowns() {
        const townCenters = [
            { x: 0, z: 0, name: "Central Town" },
            { x: -60, z: -60, name: "Westwood Village" },
            { x: 60, z: -60, name: "Eastbrook" },
            { x: -60, z: 60, name: "Northfield" },
            { x: 60, z: 60, name: "Southhaven" },
            { x: 0, z: -80, name: "Riverside" },
            { x: 0, z: 80, name: "Hillcrest" }
        ];
        
        townCenters.forEach(townCenter => {
            this.generateSingleTown(townCenter.x, townCenter.z, townCenter.name);
        });
    }
    
    generateSingleTown(centerX, centerZ, townName) {
        // Generate 4-6 buildings per town
        const buildingLayouts = [
            [
                { x: -8, z: -8, type: 'house', isHome: true },
                { x: 8, z: -8, type: 'shop', isHome: false },
                { x: -8, z: 8, type: 'house', isHome: true },
                { x: 8, z: 8, type: 'barn', isHome: false }
            ],
            [
                { x: -10, z: -6, type: 'house', isHome: true },
                { x: 0, z: -10, type: 'house', isHome: true },
                { x: 10, z: -6, type: 'shop', isHome: false },
                { x: -6, z: 8, type: 'barn', isHome: false },
                { x: 6, z: 8, type: 'house', isHome: true }
            ],
            [
                { x: -12, z: 0, type: 'house', isHome: true },
                { x: -4, z: -8, type: 'house', isHome: true },
                { x: 4, z: -8, type: 'shop', isHome: false },
                { x: 12, z: 0, type: 'house', isHome: true },
                { x: 0, z: 10, type: 'barn', isHome: false },
                { x: -8, z: 8, type: 'house', isHome: true }
            ]
        ];
        
        const layout = buildingLayouts[Math.floor(Math.random() * buildingLayouts.length)];
        
        layout.forEach(pos => {
            const building = this.createBuilding(centerX + pos.x, centerZ + pos.z, pos.type);
            building.isHome = pos.isHome;
            building.userData.townName = townName;
            this.buildings.push(building);
            
            if (pos.isHome) {
                this.homes.push({
                    position: new THREE.Vector3(centerX + pos.x, 0, centerZ + pos.z),
                    building: building,
                    claimed: false,
                    townName: townName
                });
            }
        });
        
        // Create town square with well
        this.createWell(centerX, centerZ);
        
        // Create paths for this town
        this.createTownPaths(centerX, centerZ);
    }
    
    createBuilding(x, z, type) {
        const buildingGroup = new THREE.Group();
        
        let width, height, depth, roofHeight;
        
        switch (type) {
            case 'house':
                width = 4; height = 3; depth = 4; roofHeight = 1.5;
                break;
            case 'shop':
                width = 5; height = 3.5; depth = 3; roofHeight = 1;
                break;
            case 'barn':
                width = 6; height = 4; depth = 5; roofHeight = 2;
                break;
        }
        
        // Main structure
        const wallGeometry = new THREE.BoxGeometry(width, height, depth);
        const walls = new THREE.Mesh(wallGeometry, this.materials.wood);
        walls.position.y = height / 2;
        buildingGroup.add(walls);
        
        // Roof
        const roofGeometry = new THREE.ConeGeometry(Math.max(width, depth) * 0.8, roofHeight, 4);
        const roof = new THREE.Mesh(roofGeometry, this.materials.roof);
        roof.position.y = height + roofHeight / 2;
        roof.rotation.y = Math.PI / 4;
        buildingGroup.add(roof);
        
        // Chimney (for houses only)
        if (type === 'house') {
            const chimneyGeometry = new THREE.BoxGeometry(0.6, 1.5, 0.6);
            const chimney = new THREE.Mesh(chimneyGeometry, this.materials.stone);
            chimney.position.set(width * 0.3, height + roofHeight + 0.75, depth * 0.3);
            buildingGroup.add(chimney);
            
            // Store chimney reference for confetti effects
            buildingGroup.userData.chimney = chimney;
        }
        
        // Door
        const doorGeometry = new THREE.BoxGeometry(0.8, 1.8, 0.1);
        const door = new THREE.Mesh(doorGeometry, this.materials.door);
        door.position.set(0, 0.9, depth / 2 + 0.05);
        buildingGroup.add(door);
        
        // Windows
        const windowGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.1);
        
        // Front windows
        const leftWindow = new THREE.Mesh(windowGeometry, this.materials.window);
        leftWindow.position.set(-1.2, 1.5, depth / 2 + 0.05);
        buildingGroup.add(leftWindow);
        
        const rightWindow = new THREE.Mesh(windowGeometry, this.materials.window);
        rightWindow.position.set(1.2, 1.5, depth / 2 + 0.05);
        buildingGroup.add(rightWindow);
        
        // Side windows
        const sideWindow = new THREE.Mesh(windowGeometry, this.materials.window);
        sideWindow.position.set(width / 2 + 0.05, 1.5, 0);
        buildingGroup.add(sideWindow);
        
        buildingGroup.position.set(x, 0, z);
        buildingGroup.userData = { type: type, isHome: false };
        this.scene.add(buildingGroup);
        
        return buildingGroup;
    }
    
    createWell(x, z) {
        const wellGroup = new THREE.Group();
        
        // Well base
        const baseGeometry = new THREE.CylinderGeometry(1, 1.2, 1, 12);
        const base = new THREE.Mesh(baseGeometry, this.materials.stone);
        base.position.y = 0.5;
        wellGroup.add(base);
        
        // Well rim
        const rimGeometry = new THREE.TorusGeometry(1, 0.1, 8, 16);
        const rim = new THREE.Mesh(rimGeometry, this.materials.stone);
        rim.position.y = 1;
        wellGroup.add(rim);
        
        // Well posts
        const postGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8);
        const postMaterial = this.materials.wood;
        
        const post1 = new THREE.Mesh(postGeometry, postMaterial);
        post1.position.set(0.8, 1.75, 0);
        wellGroup.add(post1);
        
        const post2 = new THREE.Mesh(postGeometry, postMaterial);
        post2.position.set(-0.8, 1.75, 0);
        wellGroup.add(post2);
        
        // Crossbeam
        const beamGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8);
        const beam = new THREE.Mesh(beamGeometry, postMaterial);
        beam.rotation.z = Math.PI / 2;
        beam.position.y = 2.5;
        wellGroup.add(beam);
        
        wellGroup.position.set(x, 0, z);
        this.scene.add(wellGroup);
    }
    
    createTownPaths(centerX, centerZ) {
        // Create dirt paths between buildings for each town
        const pathMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
        
        // Main cross paths
        const pathGeometry = new THREE.PlaneGeometry(2, 20);
        
        // Horizontal path
        const hPath = new THREE.Mesh(pathGeometry, pathMaterial);
        hPath.rotation.x = -Math.PI / 2;
        hPath.position.set(centerX, 0.01, centerZ);
        this.scene.add(hPath);
        
        // Vertical path
        const vPath = new THREE.Mesh(pathGeometry, pathMaterial);
        vPath.rotation.x = -Math.PI / 2;
        vPath.rotation.z = Math.PI / 2;
        vPath.position.set(centerX, 0.01, centerZ);
        this.scene.add(vPath);
    }
    
    generateCollectibleBlocks() {
        // Scatter collectible blocks around the world
        const blockTypes = ['wood', 'stone', 'metal'];
        
        for (let i = 0; i < 100; i++) { // More blocks for bigger world
            const x = (Math.random() - 0.5) * this.worldSize * 0.9;
            const z = (Math.random() - 0.5) * this.worldSize * 0.9;
            
            // Skip if too close to buildings
            let tooClose = false;
            this.buildings.forEach(building => {
                const dist = Math.sqrt(
                    Math.pow(x - building.position.x, 2) + 
                    Math.pow(z - building.position.z, 2)
                );
                if (dist < 8) tooClose = true;
            });
            
            if (tooClose) continue;
            
            const blockType = blockTypes[Math.floor(Math.random() * blockTypes.length)];
            this.createCollectibleBlock(x, z, blockType);
        }
    }
    
    createCollectibleBlock(x, z, type) {
        const blockGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        let material;
        
        switch (type) {
            case 'wood':
                material = this.materials.woodBlock;
                break;
            case 'stone':
                material = this.materials.stoneBlock;
                break;
            case 'metal':
                material = this.materials.metalBlock;
                break;
        }
        
        const block = new THREE.Mesh(blockGeometry, material);
        block.position.set(x, 0.5, z);
        block.userData = { 
            type: 'collectible', 
            blockType: type,
            collected: false,
            originalY: 0.5,
            bobTime: Math.random() * Math.PI * 2
        };
        
        this.collectibleBlocks.push(block);
        this.scene.add(block);
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light (sun)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // Point light at town center
        const pointLight = new THREE.PointLight(0xffff88, 0.5, 20);
        pointLight.position.set(0, 3, 0);
        this.scene.add(pointLight);
    }
    
    update(deltaTime) {
        // No shader updates needed with simple materials
        
        // Animate collectible blocks (bobbing)
        this.collectibleBlocks.forEach(block => {
            if (!block.userData.collected) {
                block.userData.bobTime += deltaTime * 2;
                block.position.y = block.userData.originalY + Math.sin(block.userData.bobTime) * 0.1;
                block.rotation.y += deltaTime;
            }
        });
        
        // Update confetti animations
        this.updateConfetti(deltaTime);
    }
    
    checkBlockCollection(bunnyPosition, collectRadius = 1.5) {
        const collectedBlocks = [];
        
        this.collectibleBlocks.forEach(block => {
            if (!block.userData.collected) {
                const distance = bunnyPosition.distanceTo(block.position);
                if (distance < collectRadius) {
                    block.userData.collected = true;
                    this.scene.remove(block);
                    collectedBlocks.push(block.userData.blockType);
                }
            }
        });
        
        return collectedBlocks;
    }
    
    checkHomeProximity(bunnyPosition, proximityRadius = 3) {
        return this.homes.find(home => {
            const distance = bunnyPosition.distanceTo(home.position);
            return distance < proximityRadius && !home.claimed;
        });
    }
    
    claimHome(home) {
        home.claimed = true;
        
        // Create confetti effect from chimney
        this.createConfettiEffect(home.building);
        
        // Add "Home Sweet Home" banner
        this.createHomeBanner(home.building);
        
        // Add visual indicator that home is claimed
        const flagGeometry = new THREE.ConeGeometry(0.1, 0.5, 6);
        const flagMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
        const flag = new THREE.Mesh(flagGeometry, flagMaterial);
        flag.position.set(0, 4, 0);
        home.building.add(flag);
    }
    
    createConfettiEffect(building) {
        const chimney = building.userData.chimney;
        if (!chimney) return;
        
        // Create confetti particles
        const confettiColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
        const confettiGroup = new THREE.Group();
        
        for (let i = 0; i < 50; i++) {
            const confettiGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.02);
            const confettiMaterial = new THREE.MeshBasicMaterial({ 
                color: confettiColors[Math.floor(Math.random() * confettiColors.length)]
            });
            const confetti = new THREE.Mesh(confettiGeometry, confettiMaterial);
            
            // Position at chimney top
            const chimneyWorldPos = new THREE.Vector3();
            chimney.getWorldPosition(chimneyWorldPos);
            confetti.position.copy(chimneyWorldPos);
            confetti.position.y += 1;
            
            // Random initial velocity
            confetti.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.2,
                    Math.random() * 0.3 + 0.2,
                    (Math.random() - 0.5) * 0.2
                ),
                gravity: -0.01,
                lifetime: 3.0,
                age: 0
            };
            
            confettiGroup.add(confetti);
        }
        
        building.userData.confetti = confettiGroup;
        this.scene.add(confettiGroup);
        
        // Remove confetti after animation
        setTimeout(() => {
            this.scene.remove(confettiGroup);
            delete building.userData.confetti;
        }, 3000);
    }
    
    createHomeBanner(building) {
        // Create banner geometry
        const bannerGeometry = new THREE.PlaneGeometry(6, 1);
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const context = canvas.getContext('2d');
        
        // Draw banner background
        context.fillStyle = '#ffeb3b';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw text
        context.fillStyle = '#d32f2f';
        context.font = 'bold 48px Arial';
        context.textAlign = 'center';
        context.fillText('Home Sweet Home', canvas.width / 2, canvas.height / 2 + 16);
        
        // Create texture and material
        const bannerTexture = new THREE.CanvasTexture(canvas);
        const bannerMaterial = new THREE.MeshBasicMaterial({ 
            map: bannerTexture,
            transparent: true
        });
        
        const banner = new THREE.Mesh(bannerGeometry, bannerMaterial);
        banner.position.set(0, 5.5, 0);
        banner.rotation.x = -0.1;
        building.add(banner);
        
        // Store banner reference
        building.userData.banner = banner;
    }
    
    updateConfetti(deltaTime) {
        // Update confetti particles
        this.buildings.forEach(building => {
            if (building.userData.confetti) {
                building.userData.confetti.children.forEach(confetti => {
                    const data = confetti.userData;
                    data.age += deltaTime;
                    
                    if (data.age < data.lifetime) {
                        // Update position
                        confetti.position.add(data.velocity.clone().multiplyScalar(deltaTime * 60));
                        
                        // Apply gravity
                        data.velocity.y += data.gravity;
                        
                        // Rotate confetti
                        confetti.rotation.x += deltaTime * 5;
                        confetti.rotation.y += deltaTime * 3;
                        confetti.rotation.z += deltaTime * 4;
                        
                        // Fade out
                        const alpha = 1 - (data.age / data.lifetime);
                        confetti.material.opacity = alpha;
                    }
                });
            }
        });
    }
}

// Export the World class
window.World = World;
