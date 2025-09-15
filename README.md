# 🐰 Bunny Builder

A delightful 3D adventure game where you play as an adorable anime-style bunny exploring a vast world, collecting blocks, building a convertible car, and finding the perfect home!

This is a game designed by my daughter at the age of 5.

## 🎮 Game Overview

Start as a cute bunny with big anime eyes, whiskers, and a pink nose. Hop around a massive world with 7 different towns, collect blocks, build a convertible car, and claim your dream home with spectacular celebrations!

## ✨ Features

### 🐰 Anime-Style Bunny Character
- **Large expressive eyes** with white bases and black pupils
- **Pink bunny nose** and cute small mouth
- **Whiskers** for authentic bunny charm
- **Smooth hopping animations** with ear movement
- **Dual control support**: WASD or Arrow Keys

### 🌍 Massive Open World
- **300x300 unit world** to explore
- **7 unique towns**: Central Town, Westwood Village, Eastbrook, Northfield, Southhaven, Riverside, and Hillcrest
- **100+ collectible blocks** scattered across the landscape
- **Procedurally varied town layouts** for exploration diversity
- **Trees, ponds, and natural terrain** for immersive environment

### 🚗 Convertible Car System
- **Build your own car** using collected blocks (requires 8 blocks)
- **Realistic driving physics** with wheel animations
- **Convertible design** with detailed interior
- **Dual control support**: WASD or Arrow Keys for driving
- **Enter/exit mechanics** for seamless gameplay

### 🏠 Home Selection & Celebration
- **Choose any house** in any town as your home
- **Spectacular confetti effects** burst from the chimney
- **"Home Sweet Home" banner** appears above your chosen house
- **Animated celebrations** with physics-based confetti
- **Only available after building car** for progression

### 🎒 Inventory System
- **5-slot inventory** with visual UI
- **Block stacking** up to 64 items per slot
- **3 block types**: Wood, Stone, and Metal
- **Real-time collection** with proximity detection

## 🎯 How to Play

### Getting Started
1. **Move around** using WASD or Arrow Keys
2. **Hop** with the Space bar
3. **Look around** by moving your mouse
4. **Collect blocks** by walking near them (automatic pickup)

### Building Your Car
1. Collect **8 or more blocks** of any type
2. Press the **"Build Car"** button when it becomes available
3. Your convertible car will appear nearby

### Driving & Exploration
1. **Enter the car** by pressing **E** when near it
2. **Drive** using WASD or Arrow Keys
3. **Explore all 7 towns** across the vast world
4. **Exit the car** by pressing **E** again

### Claiming Your Home
1. **Drive or hop** to any house in any town
2. **Press H** when near a house to claim it
3. **Enjoy the celebration** with confetti and banner!

## 🎮 Controls

| Key | Action |
|-----|--------|
| **WASD** or **Arrow Keys** | Move bunny / Drive car |
| **Space** | Hop / Jump |
| **Mouse** | Look around (camera control) |
| **E** | Enter/Exit car |
| **H** | Choose home (when car is built) |
| **1-5** | Select inventory slots |
| **Left Click** | Collect blocks (automatic on proximity) |

## 🚀 Getting Started

### Prerequisites
- Modern web browser with WebGL support
- Python 3.x (for local server)

### Installation & Running
1. **Clone or download** the game files
2. **Navigate** to the game directory
3. **Start the server**:
   ```bash
   python3 server.py
   ```
4. **Open your browser** and go to `http://localhost:8082`
5. **Click to start** and begin your bunny adventure!

## 🏗️ Technical Details

### Built With
- **Three.js** - 3D graphics and rendering
- **WebGL** - Hardware-accelerated graphics
- **JavaScript ES6** - Game logic and mechanics
- **HTML5 Canvas** - Rendering surface
- **Python HTTP Server** - Local development server

### Architecture
- **Modular design** with separate files for each system:
  - `bunny.js` - Character model and animations
  - `car.js` - Vehicle physics and inventory
  - `world.js` - Terrain, towns, and buildings
  - `game.js` - Main game loop and controls
  - `shaders.js` - Visual effects and materials

### Performance Features
- **Efficient rendering** with Three.js optimization
- **WebGL context management** for stability
- **Smooth animations** at 60 FPS
- **Collision detection** for interactions
- **Memory management** for long play sessions

## 🎨 Visual Features

### Anime-Style Character Design
- **Oversized eyes** for kawaii aesthetic
- **Expressive facial features** with pink accents
- **Smooth animations** with personality
- **Detailed whiskers** and bunny characteristics

### Environmental Details
- **Varied building types**: Houses, shops, barns
- **Town infrastructure**: Wells, paths, chimneys
- **Natural elements**: Trees, ponds, terrain variation
- **Particle effects**: Confetti celebrations

### Celebration Effects
- **50 confetti particles** with realistic physics
- **Colorful variety** with red, green, blue, yellow, magenta, cyan
- **3-second animation** with gravity and rotation
- **Canvas-rendered banner** with custom text

## 🌟 Game Progression

1. **Exploration Phase**: Hop around as bunny collecting blocks
2. **Building Phase**: Gather 8 blocks to unlock car construction
3. **Driving Phase**: Explore the vast world with your convertible
4. **Settlement Phase**: Choose your perfect home and celebrate!

## 🏘️ Towns to Explore

- **Central Town** - The starting area with basic amenities
- **Westwood Village** - Cozy western settlement
- **Eastbrook** - Riverside community with charm
- **Northfield** - Northern mountain town
- **Southhaven** - Southern coastal village
- **Riverside** - Waterfront community
- **Hillcrest** - Elevated town with great views

## 🎊 Special Features

### Home Celebration System
When you claim a home, enjoy:
- **Confetti explosion** from the chimney
- **Physics-based particles** with realistic movement
- **"Home Sweet Home" banner** with custom graphics
- **Visual ownership indicator** with red flag
- **Permanent marking** of your chosen residence

### Dual Control Scheme
Both WASD and Arrow Keys work for:
- **Bunny movement** in all directions
- **Car driving** with full control
- **Consistent experience** regardless of preference

## 🔧 Troubleshooting

### Common Issues
- **WebGL not supported**: Use a modern browser (Chrome, Firefox, Safari, Edge)
- **Performance issues**: Close other browser tabs, update graphics drivers
- **Controls not working**: Click on the game area to focus, check for pointer lock
- **Car won't build**: Ensure you have 8+ blocks in inventory

### Browser Compatibility
- ✅ **Chrome** 60+
- ✅ **Firefox** 55+
- ✅ **Safari** 12+
- ✅ **Edge** 79+

## 📝 License

This project is open source and available under the MIT License.

## 🎮 Have Fun!

Enjoy your adventure as an adorable anime bunny in this charming 3D world! Collect blocks, build your car, explore multiple towns, and find your perfect home. The world is your playground! 🐰✨

---

*Made with ❤️ using Three.js and lots of bunny love!*
