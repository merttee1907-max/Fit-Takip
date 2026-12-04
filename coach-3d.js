
import * as THREE from 'https://esm.sh/three@0.160.0';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

(() => {
  const host = document.getElementById('coachVisual');
  if (!host) return;

  host.innerHTML = '<canvas id="coachCanvas" aria-label="3 boyutlu spor eğitmeni"></canvas><div id="coach3dMessage" class="coach-3d-message">3D eğitmen yükleniyor…</div>';
  const canvas = document.getElementById('coachCanvas');
  const message = document.getElementById('coach3dMessage');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdff6e6);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 1.35, 3.6);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (error) {
    message.textContent = 'Bu cihazda 3D görüntü açılamadı. Yazılı ve sesli anlatımı kullanabilirsin.';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x78927e, 2.0));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(2.5, 4, 3);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
  fillLight.position.set(-3, 2, -2);
  scene.add(fillLight);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 48),
    new THREE.MeshStandardMaterial({ color: 0xb6d9c0, roughness: 1 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.015;
  floor.receiveShadow = true;
  scene.add(floor);

  let mixer = null;
  let actions = {};
  let activeAction = null;

  function playClip(name) {
    if (!mixer || !actions[name]) return;
    const next = actions[name];
    if (activeAction === next) return;
    next.reset().fadeIn(0.25).play();
    if (activeAction) activeAction.fadeOut(0.25);
    activeAction = next;
  }

  window.fitTakip3DSetExercise = function (pose) {
    playClip(pose === 'walk' ? 'Walk' : 'Idle');
  };

  const loader = new GLTFLoader();

  loader.load(
    './james-formal-optimized(1).glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const modelHeight = Math.max(size.y, 1.4);

      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      model.scale.setScalar(1.65 / modelHeight);

      model.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });

      scene.add(model);

      camera.position.set(0, 0.88, 3.15);
      camera.lookAt(0, 0.82, 0);

      mixer = new THREE.AnimationMixer(model);

      gltf.animations.forEach((clip) => {
        actions[clip.name] = mixer.clipAction(clip);
      });

      playClip('Idle');
      message.textContent = '3D eğitmen hazır';

      window.setTimeout(() => {
        if (message) message.style.display = 'none';
      }, 1800);
    },
    undefined,
    (error) => {
      console.error('FitTakip 3D model yüklenemedi:', error);
      message.textContent = '3D model yüklenemedi. GLB dosyasını kontrol et.';
    }
  );

  function resize() {
    const width = Math.max(host.clientWidth, 240);
    const height = Math.max(host.clientHeight, 145);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    if (mixer) mixer.update(delta);
    renderer.render(scene, camera);
  }

  animate();
})();
 
