import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export type OrbSceneApi = {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  dispose: () => void;
};

/** A lightweight ULTRON hologram scene. Camera access is never requested. */
export function createOrbScene(container: HTMLElement): OrbSceneApi {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 4.4);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.5;
  controls.maxDistance = 7;

  const orb = new THREE.Group();
  scene.add(orb);
  const shellMaterial = new THREE.MeshBasicMaterial({ color: 0xff4058, wireframe: true, transparent: true, opacity: 0.48 });
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 2), shellMaterial);
  orb.add(shell);

  const innerMaterial = new THREE.MeshBasicMaterial({ color: 0xff9a55, wireframe: true, transparent: true, opacity: 0.34 });
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), innerMaterial);
  orb.add(inner);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xff5264, transparent: true, opacity: 0.55, side: THREE.DoubleSide, wireframe: true });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.025, 4, 100), ringMaterial);
  ringA.rotation.x = Math.PI * 0.43;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.012, 3, 100), ringMaterial.clone());
  ringB.rotation.y = Math.PI * 0.32;
  ringB.rotation.x = Math.PI * 0.16;
  orb.add(ringA, ringB);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.24, 1),
    new THREE.MeshBasicMaterial({ color: 0xffd0a0, wireframe: true }),
  );
  orb.add(core);

  const count = 260;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = 1.35 + Math.random() * 1.15;
    const theta = Math.random() * Math.PI * 2;
    const z = Math.random() * 2 - 1;
    const planar = Math.sqrt(1 - z * z);
    positions[i * 3] = radius * planar * Math.cos(theta);
    positions[i * 3 + 1] = radius * z;
    positions[i * 3 + 2] = radius * planar * Math.sin(theta);
  }
  const particlesGeometry = new THREE.BufferGeometry();
  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particlesMaterial = new THREE.PointsMaterial({ color: 0xff6875, size: 0.022, transparent: true, opacity: 0.8, sizeAttenuation: true });
  const particles = new THREE.Points(particlesGeometry, particlesMaterial);
  orb.add(particles);

  let width = 0;
  let height = 0;
  const resize = () => {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let frame = 0;
  let disposed = false;
  const animate = () => {
    if (disposed) return;
    frame = requestAnimationFrame(animate);
    const t = performance.now() * 0.001;
    shell.rotation.y = t * 0.11;
    shell.rotation.x = Math.sin(t * 0.16) * 0.12;
    inner.rotation.y = -t * 0.19;
    inner.rotation.z = t * 0.12;
    ringA.rotation.z = t * 0.08;
    ringB.rotation.x = Math.PI * 0.16 + Math.sin(t * 0.12) * 0.06;
    core.rotation.x = t * 0.3;
    core.rotation.y = -t * 0.4;
    const pulse = 1 + Math.sin(t * 1.4) * 0.06;
    core.scale.setScalar(pulse);
    particles.rotation.y = -t * 0.025;
    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  const zoom = (factor: number) => {
    const direction = camera.position.clone().sub(controls.target).multiplyScalar(factor);
    const distance = THREE.MathUtils.clamp(direction.length(), controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(direction.setLength(distance));
    controls.update();
  };

  return {
    zoomIn: () => zoom(0.82),
    zoomOut: () => zoom(1.22),
    reset: () => { camera.position.set(0, 0, 4.4); controls.target.set(0, 0, 0); controls.update(); },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      scene.traverse(object => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        materials.forEach(material => material.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
