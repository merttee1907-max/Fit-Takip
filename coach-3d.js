
import * as THREE from 'https://esm.sh/three@0.160.0';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

(() => {
  const host = document.getElementById('coachVisual');
  if (!host) {
  alert('3D eğitmen alanı bulunamadı!');
  return;
}

  host.innerHTML = `
    <canvas id="coachCanvas"></canvas>
    <div id="coach3dMessage">3D eğitmen yükleniyor...</div>
  `;

  const canvas = document.getElementById('coachCanvas');
  const message = document.getElementById('coach3dMessage');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdff6e6);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 1.05, 4.0);

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true
    });
  } catch (error) {
    message.textContent = '3D görüntü bu cihazda açılamadı.';
    return;
  }

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5)
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x78927e, 2));

  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  light.position.set(2.5, 4, 3);
  scene.add(light);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
  fillLight.position.set(-3, 2, -2);
  scene.add(fillLight);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 48),
    new THREE.MeshStandardMaterial({
      color: 0xb6d9c0,
      roughness: 1
    })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.015;
  scene.add(floor);

  let mixer = null;
  let activeAction = null;
  const actions = {};

  let currentPose = 'idle';
  let isSpeaking = false;

  function playClip(name) {
    if (!mixer || !actions[name]) return;

    const next = actions[name];

    if (activeAction === next) return;

    next.reset().fadeIn(0.25).play();

    if (activeAction) {
      activeAction.fadeOut(0.25);
    }

    activeAction = next;
  }

  function updateAnimation() {
  const names = Object.keys(actions);

  if (names.length === 0) return;

  let selected = null;

  if (isSpeaking) {
    selected = names.find(n => /talk|speak/i.test(n));
  }

  if (!selected && currentPose === 'walk') {
    selected = names.find(n => /walk|run|exercise|move/i.test(n));
  }

  if (!selected) {
    selected = names.find(n => /idle|stand/i.test(n));
  }

  if (!selected) {
    selected = names[0];
  }

  playClip(selected);
}
    
  

  window.fitTakip3DSetExercise = function(pose) {
    currentPose = pose === 'walk' ? 'walk' : 'idle';
    updateAnimation();
  };

  window.fitTakip3DSpeak = function(speaking) {
    isSpeaking = !!speaking;
    updateAnimation();
  };

  const loader = new GLTFLoader();

  loader.load(
  './james-formal-optimized%281%29.glb',
    (gltf) => {
      console.log('MODEL BAŞARIYLA YÜKLENDİ');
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

      camera.lookAt(0, 0.9, 0);

      mixer = new THREE.AnimationMixer(model);

      gltf.animations.forEach((clip) => {
        actions[clip.name] = mixer.clipAction(clip);
      });
message.style.display = 'block';

if (gltf.animations.length > 0) {
  gltf.animations.forEach((clip) => {
    actions[clip.name] = mixer.clipAction(clip);
  });

  message.textContent = 'Animasyonlar: ' +
    gltf.animations.map(a => a.name).join(', ');

  updateAnimation();
} else {
 
      message.textContent = '3D eğitmen hazır';

            gltf.animations.forEach((clip) => {
        actions[clip.name] = mixer.clipAction(clip);
      });

      if (gltf.animations.length > 0) {
        message.style.display = 'block';
        message.textContent = 'Animasyonlar: ' +
          gltf.animations.map(a => a.name).join(', ');

        const firstClip = gltf.animations[0];
        actions[firstClip.name].play();

      } else {
        message.style.display = 'block';
        message.textContent = 'Bu modelde animasyon bulunamadı.';
      }

      updateAnimation();

    undefined,

    (error) => {
      console.error(error);
      message.textContent =
        '3D model yüklenemedi. Dosya adını ve konumunu kontrol et.';
    }
  );

  function resize() {
    const width = Math.max(host.clientWidth, 240);
    const height = Math.max(host.clientHeight, 250);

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

    if (mixer) {
      mixer.update(delta);
    }

    renderer.render(scene, camera);
  }

  animate();
})();

 
