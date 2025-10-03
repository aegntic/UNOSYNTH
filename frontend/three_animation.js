export function init() {
    let scene, camera, renderer, shapes = [];

    const canvas = document.getElementById('bg-canvas');
    if (!canvas) {
        console.error("3D canvas not found");
        return;
    }

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    const geometries = [
        new THREE.IcosahedronGeometry(1, 0),
        new THREE.TorusKnotGeometry(0.8, 0.25, 100, 16),
        new THREE.TorusGeometry(1.2, 0.1, 16, 100),
        new THREE.SphereGeometry(0.8, 32, 16),
        new THREE.DodecahedronGeometry(1.5, 0)
    ];

    const material = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.15
    });
    
    for (let i = 0; i < 5; i++) {
        const geometry = geometries[i % geometries.length];
        const shape = new THREE.Mesh(geometry, material);

        shape.position.x = (Math.random() - 0.5) * 10;
        shape.position.y = (Math.random() - 0.5) * 10;
        shape.position.z = (Math.random() - 0.5) * 5;
        
        shape.rotation.x = Math.random() * 2 * Math.PI;
        shape.rotation.y = Math.random() * 2 * Math.PI;

        const scale = Math.random() * 0.5 + 0.5;
        shape.scale.set(scale, scale, scale);

        shape.userData.rotationSpeed = {
            x: (Math.random() - 0.5) * 0.001,
            y: (Math.random() - 0.5) * 0.001
        };

        shapes.push(shape);
        scene.add(shape);
    }
    
    function animate() {
        requestAnimationFrame(animate);

        shapes.forEach(shape => {
            shape.rotation.x += shape.userData.rotationSpeed.x;
            shape.rotation.y += shape.userData.rotationSpeed.y;
        });

        renderer.render(scene, camera);
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    window.addEventListener('resize', onWindowResize, false);
    
    animate();
}
