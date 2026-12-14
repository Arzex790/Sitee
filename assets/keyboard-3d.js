import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host = document.getElementById('keyboard3d');
if (host) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(-10.5, -1.3, 5.65);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xb9b1dc, 1.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(-4, 7, 5);
    scene.add(keyLight);
    const purple = new THREE.PointLight(0x9b70ff, 34, 12);
    purple.position.set(3, 2, -2);
    scene.add(purple);
    const lime = new THREE.PointLight(0xb7f36b, 12, 9);
    lime.position.set(-4, 1, 2);
    scene.add(lime);

    const rig = new THREE.Group();
    scene.add(rig);

    // محور چرخش اصلی کیبورد حفظ شده است
    const spin = new THREE.Group();
    rig.add(spin);

    const board = new THREE.Group();
    spin.add(board);

    const caseMat = new THREE.MeshStandardMaterial({ color: 0x242333, metalness: 0.78, roughness: 0.27 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x11131d, metalness: 0.35, roughness: 0.38 });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x8e73d8,
      metalness: 0.72,
      roughness: 0.24,
      emissive: 0x27134b,
      emissiveIntensity: 0.55
    });
    const keyMats = [
      new THREE.MeshStandardMaterial({ color: 0x353247, metalness: 0.3, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0x51436f, metalness: 0.35, roughness: 0.28 }),
      new THREE.MeshStandardMaterial({ color: 0x293342, metalness: 0.32, roughness: 0.3 })
    ];

    const base = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.42, 2.85), caseMat);
    base.position.y = -0.12;
    board.add(base);

    const inset = new THREE.Mesh(new THREE.BoxGeometry(7.28, 0.12, 2.64), darkMat);
    inset.position.y = 0.12;
    board.add(inset);

    const underglow = new THREE.Mesh(new THREE.BoxGeometry(7.36, 0.055, 2.7), edgeMat);
    underglow.position.y = -0.29;
    board.add(underglow);

    const keyGeo = new THREE.BoxGeometry(0.405, 0.22, 0.405);
    const topGeo = new THREE.BoxGeometry(0.365, 0.018, 0.365);
    const rows = 5;
    const cols = 15;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * 0.465 + (r === 3 ? 0.08 : 0);
        const z = (r - (rows - 1) / 2) * 0.49;
        const mat = keyMats[(r * 3 + c) % keyMats.length];

        const cap = new THREE.Mesh(keyGeo, mat);
        cap.position.set(x, 0.31, z);
        board.add(cap);

        const top = new THREE.Mesh(
          topGeo,
          new THREE.MeshStandardMaterial({
            color: (r + c) % 7 === 0 ? 0xb7f36b : 0xc9b9f4,
            emissive: (r + c) % 7 === 0 ? 0x4a6b1b : 0x2a174c,
            emissiveIntensity: 0.48,
            metalness: 0.25,
            roughness: 0.28
          })
        );
        top.position.set(x, 0.43, z);
        board.add(top);
      }
    }

    const space = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.22, 0.405), keyMats[1]);
    space.position.set(0, 0.31, 1.02);
    board.add(space);

    const spaceTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.018, 0.365),
      new THREE.MeshStandardMaterial({
        color: 0x9b82d4,
        emissive: 0x39245e,
        emissiveIntensity: 0.5,
        roughness: 0.25
      })
    );
    spaceTop.position.set(0, 0.43, 1.02);
    board.add(spaceTop);

    const orbitPoints = [];
    const orbitTurns = 3;
    const orbitSteps = 720;
    for (let i = 0; i <= orbitSteps; i++) {
      const u = i / orbitSteps;
      const x = -4.28 + u * 8.56;
      const a = u * Math.PI * 2 * orbitTurns - Math.PI * 0.22;
      const radius = 1.92 + 0.1 * Math.sin(u * Math.PI * 2);
      orbitPoints.push(new THREE.Vector3(x, Math.cos(a) * radius, Math.sin(a) * radius));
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
    spin.add(orbitGlow, orbitCore);

    // زاویه پایه و محور چرخش بدون تغییر؛ فقط جهت شروع/پایان روی نمای روبه‌روی کلیدها قفل شده است
    const baseX = THREE.MathUtils.degToRad(35);
    const baseY = THREE.MathUtils.degToRad(-35);
    const baseZ = THREE.MathUtils.degToRad(75);
    const frontFacingOffsetX = THREE.MathUtils.degToRad(90);
    const basePosition = new THREE.Vector3(0, 0, 0);

    rig.rotation.set(baseX, baseY, baseZ);
    rig.position.copy(basePosition);
    rig.scale.setScalar(1.02);

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const mobile = w < 560;
      camera.position.set(mobile ? -13.0 : -10.5, mobile ? -1.6 : -1.3, mobile ? 7.0 : 5.65);
      camera.lookAt(0, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const hero = host.closest('.hero');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let target = 0;
    let current = 0;

    const updateScroll = () => {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const travel = Math.max(1, hero.offsetHeight - window.innerHeight * 0.35);
      target = THREE.MathUtils.clamp((window.innerHeight * 0.55 - rect.top) / travel, 0, 1);
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    const clock = new THREE.Clock();
    const render = () => {
      requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      current += (target - current) * 0.055;

      if (!reduced) {
        rig.rotation.set(baseX, baseY, baseZ);
        // چرخش به چپ با حفظ محور چرخش؛ شروع و پایان دقیقاً روی نمای جلو
        spin.rotation.x = frontFacingOffsetX - current * Math.PI * 2;
        rig.position.set(
          basePosition.x,
          basePosition.y + Math.sin(t * 0.8) * 0.055,
          basePosition.z
        );
      } else {
        rig.rotation.set(baseX, baseY, baseZ);
        spin.rotation.x = frontFacingOffsetX;
        rig.position.copy(basePosition);
      }

      renderer.render(scene, camera);
    };

    host.closest('.hero-art')?.classList.add('is-ready');
    render();
  } catch (error) {
    console.warn('3D keyboard could not be initialized:', error);
  }
}
