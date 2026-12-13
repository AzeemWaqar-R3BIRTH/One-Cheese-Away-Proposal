import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioRig, isWebGLAvailable } from './studioSetup';

interface DistributionNetworkSceneProps {
  activePlatformIndex: number;
}

const PLATFORM_COLORS = [0xffca28, 0x3b82f6, 0xf0ede5, 0xef4444];

export const DistributionNetworkScene: React.FC<DistributionNetworkSceneProps> = ({
  activePlatformIndex,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const activeIndexRef = useRef(activePlatformIndex);
  activeIndexRef.current = activePlatformIndex;

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const rig = createStudioRig(mountEl, { backgroundColor: 0x003331 });
    const { renderer, scene, isSoftwareGl, afterDraw } = rig;

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      40,
    );
    camera.position.set(0, 2.3, 4.7);
    camera.lookAt(0, 0, 0);

    const networkGroup = new THREE.Group();
    scene.add(networkGroup);

    // Central Production Hub
    const hubCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0xffca28,
        roughness: 0.25,
        metalness: 0.55,
        clearcoat: 0.5,
      }),
    );
    networkGroup.add(hubCore);

    const hubRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.03, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf0ede5,
        roughness: 0.35,
        metalness: 0.65,
      }),
    );
    hubRing.rotation.x = Math.PI / 2;
    networkGroup.add(hubRing);

    const nodePositions = [
      new THREE.Vector3(-1.95, 0.35, -0.7),
      new THREE.Vector3(1.95, 0.35, -0.7),
      new THREE.Vector3(-1.45, -0.35, 1.35),
      new THREE.Vector3(1.45, -0.35, 1.35),
    ];

    const nodes: THREE.Mesh[] = [];
    const pulses: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; offset: number }[] = [];

    nodePositions.forEach((pos, idx) => {
      const nodeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.72, 0.08),
        new THREE.MeshPhysicalMaterial({
          color: PLATFORM_COLORS[idx],
          roughness: 0.28,
          metalness: 0.35,
          clearcoat: 0.4,
        }),
      );
      nodeMesh.position.copy(pos);
      nodeMesh.lookAt(0, 0, 0);
      networkGroup.add(nodeMesh);
      nodes.push(nodeMesh);

      const mid = pos.clone().multiplyScalar(0.5);
      mid.y += 0.65;
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, pos);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.02, 8, false),
        new THREE.MeshStandardMaterial({
          color: 0xf0ede5,
          roughness: 0.4,
          transparent: true,
          opacity: 0.55,
        }),
      );
      networkGroup.add(tube);

      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffca28 }),
      );
      networkGroup.add(pulse);
      pulses.push({ mesh: pulse, curve, offset: idx * 0.25 });
    });

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tempVec = new THREE.Vector3();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!reducedMotion) elapsed += dt;

      hubCore.rotation.y = elapsed * 0.45;
      hubRing.rotation.z = -elapsed * 0.3;
      networkGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.16;

      nodes.forEach((n, idx) => {
        const targetScale = activeIndexRef.current === idx ? 1.24 : 0.95;
        n.scale.lerp(tempVec.set(targetScale, targetScale, targetScale), 1 - Math.exp(-6 * dt));
      });

      pulses.forEach((p) => {
        const t = (elapsed * 0.45 + p.offset) % 1;
        p.curve.getPointAt(t, tempVec);
        p.mesh.position.copy(tempVec);
      });

      renderer.render(scene, camera);

      if (reducedMotion) return;
      if (isSoftwareGl) frameId = afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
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
      rig.dispose();
    };
  }, []);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#003331] text-[#F0EDE5] p-6">
        <p className="font-mono text-xs uppercase tracking-widest">
          1 Production Hub → 4 Platforms · Up to 32 Video Placements
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-cursor="EXPLORE"
      className="w-full h-full"
      aria-label="3D multi-platform content distribution network"
    />
  );
};
