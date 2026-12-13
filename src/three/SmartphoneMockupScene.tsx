import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createContactShadowDisc,
  createPhoneConceptScreenTexture,
  createStudioRig,
  isWebGLAvailable,
} from './studioSetup';

export const SmartphoneMockupScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const rig = createStudioRig(mountEl, { backgroundColor: 0x161616 });
    const { renderer, scene, isSoftwareGl, afterDraw } = rig;

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      40,
    );
    camera.position.set(1.3, 0.35, 3.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 2.5;
    controls.maxDistance = 5.2;
    controls.enableDamping = !isSoftwareGl;

    const shadow = createContactShadowDisc(1.1, 0.38);
    shadow.position.y = -1.25;
    scene.add(shadow);

    const phoneGroup = new THREE.Group();
    scene.add(phoneGroup);

    // Anodized metallic chassis (beveled extrude shape)
    const w = 1.04;
    const h = 2.08;
    const r = 0.14;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 + r, -h / 2);
    shape.lineTo(w / 2 - r, -h / 2);
    shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    shape.lineTo(w / 2, h / 2 - r);
    shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    shape.lineTo(-w / 2 + r, h / 2);
    shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    shape.lineTo(-w / 2, -h / 2 + r);
    shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

    const chassisGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
    });
    chassisGeo.center();

    const chassis = new THREE.Mesh(
      chassisGeo,
      new THREE.MeshStandardMaterial({
        color: 0x222222,
        roughness: 0.25,
        metalness: 0.85,
      }),
    );
    chassis.castShadow = !isSoftwareGl;
    phoneGroup.add(chassis);

    // High-resolution proposed UI screen plane
    const screenTex = createPhoneConceptScreenTexture(renderer.capabilities.getMaxAnisotropy());
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.96),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: screenTex,
        roughness: 0.16,
        metalness: 0.05,
        emissive: 0x111111,
      }),
    );
    screenMesh.position.z = 0.062;
    phoneGroup.add(screenMesh);

    // Rear camera island for back inspection
    const camBump = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.36, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.2, metalness: 0.8 }),
    );
    camBump.position.set(-0.24, 0.72, -0.065);
    phoneGroup.add(camBump);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    controls.addEventListener('change', requestRender);
    const onResize = () => {
      const cw = Math.max(1, mountEl.clientWidth);
      const ch = Math.max(1, mountEl.clientHeight);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    requestRender();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      rig.dispose();
    };
  }, []);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#161616] p-6">
        <div className="w-60 border-4 border-[#333] bg-[#121212] p-5 text-[#F0EDE5]">
          <div className="bg-[#FFCA28] text-[#121212] p-3 mb-4 font-display text-lg">
            ONE CHEESE AWAY
          </div>
          <p className="font-mono text-xs text-[#FFCA28] mb-2">PROPOSED UX CONCEPT</p>
          <p className="text-xs opacity-80">Clear menu hierarchy and 2-tap direct ordering.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-cursor="ROTATE"
      className="w-full h-full touch-none"
      aria-label="Interactive 3D smartphone mockup showing proposed website ordering concept"
    />
  );
};
