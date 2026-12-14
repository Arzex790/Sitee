import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const container = document.getElementById('keyboard3d');

if (container) {
  try {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(-10.5, -1.3, 5.65);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // نورپردازی صحنه
    scene.add(new THREE.AmbientLight(0xb9b1dc, 1.8));

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(-4, 7, 5);
    scene.add(keyLight);

    const purpleLight = new THREE.PointLight(0x9b70ff, 34, 12);
    purpleLight.position.set(3, 2, -2);
    scene.add(purpleLight);

    const limeLight = new THREE.PointLight(0xb7f36b, 12, 9);
    limeLight.position.set(-4, 1, 2);
    scene.add(limeLight);

    // سلسله‌مراتب مدل:
    // rootRig: موقعیت و جهت ثابت در نمای جلو
    // backflipSpin: چرخش یک دور کامل به عقب سر جای خود با اسکرول
    // keyboardModel: بدنه و کلیدها که در حالت دیفالت رو به دوربین تنظیم شده است
    const rootRig = new THREE.Group();
    const backflipSpin = new THREE.Group();
    const keyboardModel = new THREE.Group();

    scene.add(rootRig);
    rootRig.add(backflipSpin);
    backflipSpin.add(keyboardModel);

    // مواد و متریال‌ها
    const caseMaterial = new THREE.MeshStandardMaterial({
      color: 0x242333,
      metalness: 0.78,
      roughness: 0.27
    });
    const plateMaterial = new THREE.MeshStandardMaterial({
      color: 0x11131d,
      metalness: 0.35,
      roughness: 0.38
    });
    const underglowMaterial = new THREE.MeshStandardMaterial({
      color: 0x8e73d8,
      metalness: 0.72,
      roughness: 0.24,
      emissive: 0x27134b,
      emissiveIntensity: 0.55
    });
    const keycapMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x353247, metalness: 0.3, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0x51436f, metalness: 0.35, roughness: 0.28 }),
      new THREE.MeshStandardMaterial({ color: 0x293342, metalness: 0.32, roughness: 0.3 })
    ];

    // بدنه اصلی، صفحه‌کلید و نور زیرین
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.42, 2.85), caseMaterial);
    chassis.position.y = -0.12;
    keyboardModel.add(chassis);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(7.28, 0.12, 2.64), plateMaterial);
    topPlate.position.y = 0.12;
    keyboardModel.add(topPlate);

    const underglow = new THREE.Mesh(new THREE.BoxGeometry(7.36, 0.055, 2.7), underglowMaterial);
    underglow.position.y = -0.29;
    keyboardModel.add(underglow);

    // ساخت کلیدها
    const capGeo = new THREE.BoxGeometry(0.405, 0.22, 0.405);
    const legendGeo = new THREE.BoxGeometry(0.365, 0.018, 0.365);
    const rows = 5;
    const cols = 15;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * 0.465 + (r === 3 ? 0.08 : 0);
        const z = (r - (rows - 1) / 2) * 0.49;
        const capMat = keycapMaterials[(r * 3 + c) % keycapMaterials.length];

        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.set(x, 0.31, z);
        keyboardModel.add(cap);

        const isAccent = (r + c) % 7 === 0;
        const topMat = new THREE.MeshStandardMaterial({
          color: isAccent ? 0xb7f36b : 0xc9b9f4,
          emissive: isAccent ? 0x4a6b1b : 0x2a174c,
          emissiveIntensity: 0.48,
          metalness: 0.25,
          roughness: 0.28
        });

        const top = new THREE.Mesh(legendGeo, topMat);
        top.position.set(x, 0.43, z);
        keyboardModel.add(top);
      }
    }

    // کلید Spacebar
    const spacebar = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.22, 0.405), keycapMaterials[1]);
    spacebar.position.set(0, 0.31, 1.02);
    keyboardModel.add(spacebar);

    const spacebarTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.018, 0.365),
      new THREE.MeshStandardMaterial({
        color: 0x9b82d4,
        emissive: 0x39245e,
        emissiveIntensity: 0.5,
        roughness: 0.25
      })
    );
    spacebarTop.position.set(0, 0.43, 1.02);
    keyboardModel.add(spacebarTop);

    // حلقه مداری مارپیچ اطراف کیبورد
    const orbitPoints = [];
    const orbitTurns = 3;
    const orbitSteps = 720;
    for (let i = 0; i <= orbitSteps; i++) {
      const u = i / orbitSteps;
      const x = -4.28 + u * 8.56;
      const angle = u * Math.PI * 2 * orbitTurns - Math.PI * 0.22;
      const radius = 1.92 + 0.1 * Math.sin(u * Math.PI * 2);
      orbitPoints.push(new THREE.Vector3(x, Math.cos(angle) * radius, Math.sin(angle) * radius));
    }

    const orbitCurve = new THREE.CatmullRomCurve3(orbitPoints, false, 'centripetal');
    const orbitGlow = new THREE.Mesh(
      new THREE.TubeGeometry(orbitCurve, orbitSteps, 0.052, 8, false),
      new THREE.MeshBasicMaterial({ color: 0x8e55ff, transparent: true, opacity: 0.17, depthWrite: false })
    );
    const orbitCore = new THREE.Mesh(
      new THREE.TubeGeometry(orbitCurve, orbitSteps, 0.014, 7, false),
      new THREE.MeshBasicMaterial({ color: 0xc7a8ff, transparent: true, opacity: 0.82, depthWrite: false })
    );
    orbitGlow.renderOrder = 3;
    orbitCore.renderOrder = 4;
    backflipSpin.add(orbitGlow, orbitCore);

    // چرخش دیفالت کمی به عقب تا کلیدها رو به دوربین قرار بگیرند
    keyboardModel.rotation.set(Math.PI * 0.5 - THREE.MathUtils.degToRad(35), 0, 0);

    const basePosition = new THREE.Vector3(0, 0, 0);
    rootRig.position.copy(basePosition);
    rootRig.rotation.set(
      THREE.MathUtils.degToRad(15),
      THREE.MathUtils.degToRad(-20),
      THREE.MathUtils.degToRad(0)
    );
    rootRig.scale.setScalar(1.02);

    const updateSize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const isMobile = w < 560;
      camera.position.set(isMobile ? -13.0 : -10.5, isMobile ? -1.6 : -1.3, isMobile ? 7.0 : 5.65);
      camera.lookAt(0, 0, 0);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });

    const heroSection = container.closest('.hero');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scrollTarget = 0;
    let scrollCurrent = 0;

    const handleScroll = () => {
      if (!heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      const scrollableDistance = Math.max(1, heroSection.offsetHeight - window.innerHeight * 0.35);
      scrollTarget = THREE.MathUtils.clamp((window.innerHeight * 0.55 - rect.top) / scrollableDistance, 0, 1);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const clock = new THREE.Clock();
    const FULL_TURN = Math.PI * 2;

    const animate = () => {
      requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.055;

      if (!prefersReducedMotion) {
        // چرخش کامل یک دور به عقب سر جای خود با اسکرول
        backflipSpin.rotation.x = -scrollCurrent * FULL_TURN;
        backflipSpin.rotation.y = 0;
        rootRig.position.set(
          basePosition.x,
          basePosition.y + Math.sin(elapsed * 0.8) * 0.055,
          basePosition.z
        );
      } else {
        backflipSpin.rotation.x = 0;
        backflipSpin.rotation.y = 0;
        rootRig.position.copy(basePosition);
      }

      renderer.render(scene, camera);
    };

    container.closest('.hero-art')?.classList.add('is-ready');
    animate();
  } catch (err) {
    console.warn('3D keyboard initialization failed:', err);
  }
}
