import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createContactShadowDisc,
  createPaperGrainBumpTexture,
  createStudioRig,
  isWebGLAvailable,
} from './studioSetup';

interface HeroBurgerSceneProps {
  scrollProgress: number; // 0 to 1
  fallbackImageUrl: string;
}

export const HeroBurgerScene: React.FC<HeroBurgerSceneProps> = ({
  scrollProgress,
  fallbackImageUrl,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const rig = createStudioRig(mountEl, { backgroundColor: 0x101010 });
    const { renderer, scene, isSoftwareGl, afterDraw } = rig;
    scene.fog = new THREE.FogExp2(0x101010, 0.085);

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      40,
    );
    camera.position.set(0, 1.05, 4.4);

    const burgerGroup = new THREE.Group();
    scene.add(burgerGroup);

    const microBump = createPaperGrainBumpTexture(128);

    // 1. Toasted Bottom Bun (LatheGeometry profile)
    const bottomBunPts = [
      new THREE.Vector2(0, -0.18),
      new THREE.Vector2(0.88, -0.18),
      new THREE.Vector2(1.06, -0.06),
      new THREE.Vector2(1.08, 0.08),
      new THREE.Vector2(0.98, 0.14),
      new THREE.Vector2(0, 0.14),
    ];
    const bottomBunMat = new THREE.MeshStandardMaterial({
      color: 0xd98a36,
      roughness: 0.72,
      metalness: 0.02,
      bumpMap: microBump,
      bumpScale: 0.018,
    });
    const bottomBun = new THREE.Mesh(new THREE.LatheGeometry(bottomBunPts, 36), bottomBunMat);

    // 2. Crisp Lettuce Ribbon (deformed ring)
    const lettuceGeo = new THREE.CylinderGeometry(1.16, 1.06, 0.08, 36, 1);
    const lPos = lettuceGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      const x = lPos.getX(i);
      const z = lPos.getZ(i);
      const angle = Math.atan2(z, x);
      const wave = Math.sin(angle * 9) * 0.045 + Math.cos(angle * 5) * 0.03;
      lPos.setY(i, lPos.getY(i) + wave);
    }
    lettuceGeo.computeVertexNormals();
    const lettuceMat = new THREE.MeshStandardMaterial({
      color: 0x4b8f29,
      roughness: 0.48,
      metalness: 0.02,
    });
    const lettuce = new THREE.Mesh(lettuceGeo, lettuceMat);

    // 3. Seared Beef Patty (beveled irregular edge)
    const pattyGeo = new THREE.CylinderGeometry(1.05, 1.08, 0.24, 36, 2);
    const pPos = pattyGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const x = pPos.getX(i);
      const z = pPos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.6) {
        const angle = Math.atan2(z, x);
        const craggy = 1 + Math.sin(angle * 11) * 0.025 + Math.cos(angle * 7) * 0.02;
        pPos.setX(i, x * craggy);
        pPos.setZ(i, z * craggy);
      }
    }
    pattyGeo.computeVertexNormals();
    const pattyMat = new THREE.MeshStandardMaterial({
      color: 0x3b1e14,
      roughness: 0.85,
      metalness: 0.05,
      bumpMap: microBump,
      bumpScale: 0.035,
    });
    const patty = new THREE.Mesh(pattyGeo, pattyMat);

    // 4. Signature Melted Cheddar Slice (drooping corners)
    const cheeseGeo = new THREE.BoxGeometry(1.96, 0.055, 1.96, 14, 1, 14);
    const cPos = cheeseGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const z = cPos.getZ(i);
      const dist = Math.hypot(x, z);
      if (dist > 0.92) {
        const droop = Math.min(0.32, (dist - 0.92) * 0.62);
        cPos.setY(i, cPos.getY(i) - droop);
      }
    }
    cheeseGeo.computeVertexNormals();
    const cheeseMat = new THREE.MeshPhysicalMaterial({
      color: 0xffca28,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    });
    const cheese = new THREE.Mesh(cheeseGeo, cheeseMat);
    cheese.rotation.y = Math.PI / 4;

    // 5. Tomato Slices (2 offset discs)
    const tomatoMat = new THREE.MeshPhysicalMaterial({
      color: 0xc92a2a,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.6,
    });
    const tomatoGroup = new THREE.Group();
    const tomGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.07, 24);
    const tomA = new THREE.Mesh(tomGeo, tomatoMat);
    tomA.position.set(-0.36, 0, 0.12);
    const tomB = new THREE.Mesh(tomGeo, tomatoMat);
    tomB.position.set(0.38, 0.01, -0.1);
    tomatoGroup.add(tomA, tomB);

    // 6. Toasted Brioche Crown Bun + InstancedMesh Sesame Seeds
    const topBunPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.06, 0),
      new THREE.Vector2(1.09, 0.14),
      new THREE.Vector2(0.95, 0.38),
      new THREE.Vector2(0.62, 0.54),
      new THREE.Vector2(0, 0.58),
    ];
    const topBunMat = new THREE.MeshStandardMaterial({
      color: 0xd9872b,
      roughness: 0.58,
      metalness: 0.03,
      bumpMap: microBump,
      bumpScale: 0.015,
    });
    const topBunGroup = new THREE.Group();
    const topBunMesh = new THREE.Mesh(new THREE.LatheGeometry(topBunPts, 36), topBunMat);
    topBunGroup.add(topBunMesh);

    const seedGeo = new THREE.SphereGeometry(0.026, 8, 6);
    seedGeo.scale(1.6, 0.7, 1.0);
    const seedMat = new THREE.MeshStandardMaterial({
      color: 0xfff4de,
      roughness: 0.5,
      metalness: 0.02,
    });
    const seedCount = 44;
    const seeds = new THREE.InstancedMesh(seedGeo, seedMat, seedCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < seedCount; i++) {
      const phi = Math.acos(1 - (i + 0.5) / seedCount) * 0.65;
      const theta = i * 2.399963;
      const r = 0.96 * Math.sin(phi);
      const y = 0.16 + 0.42 * Math.cos(phi);
      dummy.position.set(r * Math.cos(theta), y, r * Math.sin(theta));
      dummy.lookAt(dummy.position.x * 2, y + 1, dummy.position.z * 2);
      dummy.updateMatrix();
      seeds.setMatrixAt(i, dummy.matrix);
    }
    seeds.instanceMatrix.needsUpdate = true;
    seeds.computeBoundingSphere();
    topBunGroup.add(seeds);

    const layers = [
      { obj: bottomBun, baseY: -0.42, explodeOffset: -0.5 },
      { obj: lettuce, baseY: -0.2, explodeOffset: -0.22 },
      { obj: patty, baseY: -0.02, explodeOffset: 0.05 },
      { obj: cheese, baseY: 0.14, explodeOffset: 0.25 },
      { obj: tomatoGroup, baseY: 0.24, explodeOffset: 0.48 },
      { obj: topBunGroup, baseY: 0.34, explodeOffset: 0.76 },
    ];
    layers.forEach((l) => {
      l.obj.position.y = l.baseY;
      burgerGroup.add(l.obj);
    });

    // Subtle floating sesame & steam particles (InstancedMesh)
    const particleGeo = new THREE.SphereGeometry(0.022, 6, 6);
    const particleMat = new THREE.MeshBasicMaterial({
      color: 0xffca28,
      transparent: true,
      opacity: 0.5,
    });
    const particleCount = 26;
    const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    particles.frustumCulled = false;
    const particleSeeds = Array.from({ length: particleCount }, (_, i) => ({
      angle: (i / particleCount) * Math.PI * 2,
      radius: 1.3 + (i % 5) * 0.28,
      speed: 0.25 + (i % 4) * 0.08,
      phase: i * 0.7,
    }));
    scene.add(particles);

    const shadowDisc = createContactShadowDisc(1.75, 0.42);
    shadowDisc.position.y = -0.92;
    scene.add(shadowDisc);

    // Mouse parallax
    const mouseTarget = { x: 0, y: 0 };
    const mouseSmooth = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 0.65;
      mouseTarget.y = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pDummy = new THREE.Object3D();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!reducedMotion) elapsed += dt;

      mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * (1 - Math.exp(-4 * dt));
      mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * (1 - Math.exp(-4 * dt));

      const s = scrollRef.current;
      layers.forEach((l) => {
        const targetY = l.baseY + l.explodeOffset * s;
        l.obj.position.y = THREE.MathUtils.damp(l.obj.position.y, targetY, 7, dt);
      });

      burgerGroup.rotation.y = elapsed * 0.22 + mouseSmooth.x * 0.5;
      burgerGroup.rotation.x = 0.08 + mouseSmooth.y * 0.25;
      burgerGroup.position.y = Math.sin(elapsed * 1.1) * 0.05;

      for (let i = 0; i < particleCount; i++) {
        const ps = particleSeeds[i];
        const y = ((elapsed * ps.speed + ps.phase) % 2.4) - 0.8;
        const a = ps.angle + elapsed * 0.12;
        pDummy.position.set(Math.cos(a) * ps.radius, y, Math.sin(a) * ps.radius);
        const scale = 0.5 + 0.5 * Math.sin(elapsed * 1.5 + ps.phase);
        pDummy.scale.setScalar(scale);
        pDummy.updateMatrix();
        particles.setMatrixAt(i, pDummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      camera.position.x = mouseSmooth.x * 0.45;
      camera.position.y = 1.05 - mouseSmooth.y * 0.3 + s * 0.35;
      camera.lookAt(0, 0.05, 0);

      renderer.render(scene, camera);

      if (reducedMotion) return;
      if (isSoftwareGl) {
        frameId = afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      const w = Math.max(1, mountEl.clientWidth);
      const h = Math.max(1, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    tick();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      rig.dispose();
    };
  }, []);

  if (!webglSupported) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-[#121212]">
        <img
          src={fallbackImageUrl}
          alt="One Cheese Away studio cheeseburger"
          className="w-full h-full object-cover opacity-80"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-cursor="EXPLORE"
      data-testid="hero-burger-canvas"
      className="w-full h-full"
      aria-label="3D gourmet cheeseburger floating in dark studio"
    />
  );
};
