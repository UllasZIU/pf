// Enhanced 3D Background with Three.js — Superfast & Optimized
(function () {
    'use strict';

    let scene, camera, renderer, particles, coreMesh, outerMesh;
    let mouseX = 0, mouseY = 0;
    let windowHalfX = window.innerWidth / 2;
    let windowHalfY = window.innerHeight / 2;
    let scrollY = 0;
    let isVisible = true;
    let animFrameId = null;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const isDataSaver = Boolean(connection && connection.saveData);
    const isConstrainedDevice = isCoarsePointer || isDataSaver || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const targetFrameInterval = isConstrainedDevice ? 1000 / 30 : 0;
    let lastRenderTime = 0;

    function init() {
        const container = document.getElementById('webgl-container');
        if (!container || typeof THREE === 'undefined') return;

        // Scene setup
        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x05070e, 0.001);

        // Camera setup
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1500);
        camera.position.z = 600;

        // Renderer setup with capped pixel ratio (smooth 60/120fps on Retina displays)
        try {
            renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: window.devicePixelRatio <= 1.5,
                powerPreference: 'high-performance',
                depth: false,
                stencil: false
            });
            renderer.setSize(window.innerWidth, window.innerHeight);
            const pixelRatioCap = isConstrainedDevice ? 1 : 1.5;
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap));
            container.appendChild(renderer.domElement);
        } catch (e) {
            console.warn('WebGL init failed:', e);
            return;
        }

        // 1. Constellation Particles (Optimized count for crisp fidelity + high FPS)
        const particleGeometry = new THREE.BufferGeometry();
        const particleCount = isConstrainedDevice ? 420 : (window.innerWidth < 768 ? 700 : 1200);

        const posArray = new Float32Array(particleCount * 3);
        const colorArray = new Float32Array(particleCount * 3);

        const colorCyan = new THREE.Color(0x00f0ff);
        const colorPurple = new THREE.Color(0x8b5cf6);

        for (let i = 0; i < particleCount * 3; i += 3) {
            const r = 400 + Math.random() * 800;
            const theta = Math.random() * 2 * Math.PI;
            const phi = Math.acos((Math.random() * 2) - 1);

            posArray[i] = r * Math.sin(phi) * Math.cos(theta);
            posArray[i + 1] = r * Math.sin(phi) * Math.sin(theta);
            posArray[i + 2] = r * Math.cos(phi);

            const mixColor = Math.random() > 0.5 ? colorCyan.clone() : colorPurple.clone();
            mixColor.lerp(new THREE.Color(0xffffff), Math.random() * 0.4);

            colorArray[i] = mixColor.r;
            colorArray[i + 1] = mixColor.g;
            colorArray[i + 2] = mixColor.b;
        }

        particleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

        const particleMaterial = new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
        });

        particles = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(particles);

    // 2. Central Cybernetic Structure
    const icosaGeometry = new THREE.IcosahedronGeometry(130, 1);
    const icosaMaterial = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.12
    });
    coreMesh = new THREE.Mesh(icosaGeometry, icosaMaterial);
    coreMesh.position.x = window.innerWidth > 1024 ? 300 : 0;
    coreMesh.position.y = window.innerWidth > 1024 ? 0 : 200;
    scene.add(coreMesh);
    
    const torusGeometry = new THREE.TorusGeometry(200, 1, 16, 80);
    const torusMaterial = new THREE.MeshBasicMaterial({
        color: 0x8b5cf6,
        wireframe: true,
        transparent: true,
        opacity: 0.08
    });
    outerMesh = new THREE.Mesh(torusGeometry, torusMaterial);
    outerMesh.position.copy(coreMesh.position);
    outerMesh.rotation.x = Math.PI / 2;
    scene.add(outerMesh);

    // Event listeners with passive options for maximum responsiveness
    if (!window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
        document.addEventListener('mousemove', onDocumentMouseMove, { passive: true });
    }
    window.addEventListener('resize', onWindowResize, { passive: true });
    window.addEventListener('scroll', onWindowScroll, { passive: true });

    // Pause WebGL rendering loop when tab is hidden to save battery & CPU
    document.addEventListener('visibilitychange', () => {
        isVisible = !document.hidden;
        if (isVisible && !animFrameId) {
            animate();
        }
    });

    animate(performance.now());
}

function onWindowResize() {
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;
    
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    if (coreMesh && outerMesh) {
        coreMesh.position.x = window.innerWidth > 1024 ? 300 : 0;
        coreMesh.position.y = window.innerWidth > 1024 ? 0 : 200;
        outerMesh.position.copy(coreMesh.position);
    }
}

function onDocumentMouseMove(event) {
    mouseX = event.clientX - windowHalfX;
    mouseY = event.clientY - windowHalfY;
}

function onWindowScroll() {
    scrollY = window.scrollY;
}

function animate(timestamp) {
    if (!isVisible) {
        animFrameId = null;
        return;
    }

    animFrameId = requestAnimationFrame(animate);
    if (targetFrameInterval && timestamp - lastRenderTime < targetFrameInterval) return;
    lastRenderTime = timestamp;

    if (!prefersReducedMotion) {
        const time = Date.now() * 0.00005;

        const targetX = mouseX * 0.25;
        const targetY = -mouseY * 0.25 - (scrollY * 0.15);
        camera.position.x += (targetX - camera.position.x) * 0.05;
        camera.position.y += (targetY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        if (particles) {
            particles.rotation.y = time * 0.7;
            particles.rotation.x = time * 0.4;
        }
        
        if (coreMesh) {
            coreMesh.rotation.x += 0.005;
            coreMesh.rotation.y += 0.005;
        }
        
        if (outerMesh) {
            outerMesh.rotation.x -= 0.002;
            outerMesh.rotation.y -= 0.003;
            outerMesh.rotation.z += 0.002;
        }
    }

    renderer.render(scene, camera);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
})();