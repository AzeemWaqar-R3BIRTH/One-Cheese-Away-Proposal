import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createContactShadowDisc,
  createLiveQrTexture,
  createStudioRig,
  isWebGLAvailable,
} from './studioSetup';

interface ReviewTableSceneProps {
  reviewUrl: string;
}

export const ReviewTableScene: React.FC<ReviewTableSceneProps> = ({ reviewUrl }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const rig = createStudioRig(mountEl, { backgroundColor: 0x121212 });
    const { renderer, scene, isSoftwareGl, afterDraw } = rig;

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      40,
    );
    camera.position.set(1.8, 1.55, 2.7);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 1.9;
    controls.maxDistance = 4.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.1;
    controls.enableDamping = !isSoftwareGl;
    controls.target.set(0, 0.45, 0);

    // Dark oak/slate restaurant table top
    const tableMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.4, 0.14, 48),
      new THREE.MeshStandardMaterial({
        color: 0x201a16,
        roughness: 0.72,
        metalness: 0.08,
      }),
    );
    tableMesh.position.y = -0.07;
    tableMesh.receiveShadow = !isSoftwareGl;
    scene.add(tableMesh);

    const shadow = createContactShadowDisc(1.1, 0.45);
    shadow.position.y = 0.015;
    scene.add(shadow);

    // Branded Review Table Tent Card Group
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    // Weighted brass base block
    const baseBlock = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.14, 0.34),
      new THREE.MeshStandardMaterial({
        color: 0xd4a437,
        roughness: 0.25,
        metalness: 0.85,
      }),
    );
    baseBlock.position.y = 0.07;
    baseBlock.castShadow = !isSoftwareGl;
    cardGroup.add(baseBlock);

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

    // Live Google Maps Review QR code texture
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const qrTex = createLiveQrTexture(reviewUrl, maxAniso, requestRender);

    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = 512;
    faceCanvas.height = 680;
    const ctx = faceCanvas.getContext('2d')!;
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 0, 512, 680);
    ctx.fillStyle = '#FFCA28';
    ctx.fillRect(0, 0, 512, 130);
    ctx.fillStyle = '#121212';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ONE CHEESE AWAY', 256, 62);
    ctx.font = 'bold 18px monospace';
    ctx.fillText('HOW WAS YOUR BITE TODAY?', 256, 102);

    ctx.fillStyle = '#FFF4DE';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('SHARE AN HONEST', 256, 195);
    ctx.fillText('GOOGLE REVIEW', 256, 232);

    ctx.fillStyle = '#FFF4DE';
    ctx.fillRect(114, 260, 284, 284);
    ctx.fillStyle = '#FFCA28';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('SCAN FOR GOOGLE MAPS REVIEWS', 256, 582);
    ctx.fillStyle = '#9E9A90';
    ctx.font = '14px sans-serif';
    ctx.fillText('Maskan, Gulshan e Iqbal · Karachi', 256, 620);

    const faceTex = new THREE.CanvasTexture(faceCanvas);
    faceTex.colorSpace = THREE.SRGBColorSpace;
    faceTex.anisotropy = maxAniso;

    const cardBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 1.24, 0.04),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: faceTex,
        roughness: 0.25,
        clearcoat: 0.7,
      }),
    );
    cardBody.position.set(0, 0.68, -0.02);
    cardBody.rotation.x = -0.14;
    cardBody.castShadow = !isSoftwareGl;
    cardGroup.add(cardBody);

    // Live scannable QR overlay plane slightly offset forward to prevent Z-fighting
    const qrPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.46),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: qrTex,
        roughness: 0.4,
      }),
    );
    qrPlane.position.set(0, 0.58, 0.015);
    qrPlane.rotation.x = -0.14;
    cardGroup.add(qrPlane);

    controls.addEventListener('change', requestRender);
    const onResize = () => {
      const w = Math.max(1, mountEl.clientWidth);
      const h = Math.max(1, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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
  }, [reviewUrl]);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#181818] p-6">
        <div className="border-2 border-[#FFCA28] bg-[#121212] p-6 text-center max-w-xs">
          <p className="font-display text-2xl text-[#FFCA28]">ONE CHEESE AWAY</p>
          <p className="font-mono text-xs text-[#F0EDE5] mt-2">
            Scan or Tap for Live Google Maps Reviews
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-cursor="ROTATE"
      className="w-full h-full touch-none"
      aria-label="Interactive 3D restaurant table with live scannable Google Review QR card"
    />
  );
};
