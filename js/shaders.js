// Custom shaders for the bunny game

// Bunny fur shader with animated texture
const bunnyVertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    uniform float time;
    
    void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        vUv = uv;
        
        // Add slight fur movement
        vec3 pos = position;
        pos += normal * sin(time * 2.0 + position.x * 10.0) * 0.01;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
`;

const bunnyFragmentShader = `
    uniform float time;
    uniform vec3 color;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    void main() {
        // Base fur color with slight variation
        vec3 furColor = color;
        
        // Add fur texture pattern
        float furPattern = sin(vUv.x * 50.0) * sin(vUv.y * 50.0) * 0.1 + 0.9;
        furColor *= furPattern;
        
        // Simple lighting
        vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
        float lightIntensity = max(dot(vNormal, lightDir), 0.3);
        
        // Add subtle animation
        float pulse = sin(time * 3.0) * 0.05 + 0.95;
        
        gl_FragColor = vec4(furColor * lightIntensity * pulse, 1.0);
    }
`;

// Car shader with metallic effect
const carVertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        vUv = uv;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const carFragmentShader = `
    uniform float time;
    uniform vec3 color;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    void main() {
        // Metallic car paint effect
        vec3 viewDir = normalize(-vPosition);
        vec3 lightDir = normalize(vec3(1.0, 1.0, 0.5));
        
        // Diffuse lighting
        float diffuse = max(dot(vNormal, lightDir), 0.2);
        
        // Specular reflection
        vec3 reflectDir = reflect(-lightDir, vNormal);
        float specular = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
        
        // Fresnel effect for metallic look
        float fresnel = 1.0 - dot(viewDir, vNormal);
        fresnel = pow(fresnel, 2.0);
        
        vec3 finalColor = color * diffuse + vec3(1.0) * specular * 0.5 + vec3(0.3) * fresnel;
        
        gl_FragColor = vec4(finalColor, 1.0);
    }
`;

// Grass shader with wind animation
const grassVertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    uniform float time;
    
    void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        
        vec3 pos = position;
        
        // Wind effect on grass
        if (position.y > 0.0) {
            float windStrength = sin(time * 2.0 + position.x * 0.5 + position.z * 0.3) * 0.1;
            pos.x += windStrength * position.y;
            pos.z += windStrength * 0.5 * position.y;
        }
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
`;

const grassFragmentShader = `
    uniform float time;
    varying vec2 vUv;
    varying vec3 vNormal;
    
    void main() {
        // Grass color variation
        vec3 grassColor1 = vec3(0.2, 0.8, 0.2);
        vec3 grassColor2 = vec3(0.1, 0.6, 0.1);
        
        float grassPattern = sin(vUv.y * 20.0) * 0.3 + 0.7;
        vec3 color = mix(grassColor2, grassColor1, grassPattern);
        
        // Simple lighting
        vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
        float lightIntensity = max(dot(vNormal, lightDir), 0.4);
        
        gl_FragColor = vec4(color * lightIntensity, 1.0);
    }
`;

// Water shader with ripples
const waterVertexShader = `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float time;
    
    void main() {
        vUv = uv;
        
        vec3 pos = position;
        // Create water ripples
        pos.y += sin(time * 2.0 + pos.x * 0.5) * 0.1 + sin(time * 1.5 + pos.z * 0.3) * 0.05;
        
        vPosition = pos;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
`;

const waterFragmentShader = `
    uniform float time;
    varying vec2 vUv;
    varying vec3 vPosition;
    
    void main() {
        // Water color with movement
        vec3 waterColor = vec3(0.2, 0.6, 1.0);
        
        // Create water surface pattern
        float wave1 = sin(time * 3.0 + vPosition.x * 2.0) * 0.5 + 0.5;
        float wave2 = sin(time * 2.0 + vPosition.z * 1.5) * 0.5 + 0.5;
        float waves = (wave1 + wave2) * 0.5;
        
        waterColor = mix(waterColor, vec3(0.4, 0.8, 1.0), waves * 0.3);
        
        gl_FragColor = vec4(waterColor, 0.8);
    }
`;

// Particle shader for magical effects
const particleVertexShader = `
    attribute float size;
    attribute vec3 customColor;
    varying vec3 vColor;
    uniform float time;
    
    void main() {
        vColor = customColor;
        
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        
        // Particle size with distance attenuation
        gl_PointSize = size * (300.0 / -mvPosition.z);
        
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const particleFragmentShader = `
    uniform float time;
    varying vec3 vColor;
    
    void main() {
        // Create circular particles
        vec2 center = gl_PointCoord - vec2(0.5);
        float dist = length(center);
        
        if (dist > 0.5) discard;
        
        // Soft edges
        float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
        
        // Sparkle effect
        float sparkle = sin(time * 10.0) * 0.3 + 0.7;
        
        gl_FragColor = vec4(vColor * sparkle, alpha);
    }
`;

// Export shaders
window.Shaders = {
    bunny: {
        vertex: bunnyVertexShader,
        fragment: bunnyFragmentShader
    },
    car: {
        vertex: carVertexShader,
        fragment: carFragmentShader
    },
    grass: {
        vertex: grassVertexShader,
        fragment: grassFragmentShader
    },
    water: {
        vertex: waterVertexShader,
        fragment: waterFragmentShader
    },
    particle: {
        vertex: particleVertexShader,
        fragment: particleFragmentShader
    }
};
