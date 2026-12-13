import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createContactShadowDisc,
  createDeliveryLabelTexture,
  createPaperGrainBumpTexture,
  createStudioRig,
  createTakeawayLidTexture,
  isWebGLAvailable,
} from './studioSetup';
import { soundManager } from '../audio/SoundManager';

interface TakeawayBoxSceneProps {
  logoUrl: string;
  isOpen: boolean;
  onRequestOpen: () => void;
}

export const TakeawayBoxScene: React.FC<TakeawayBoxSceneProps> = ({
  logoUrl,
  isOpen,
  onRequestOpen,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const isOpenRef = useRef(isOpen);
  const onRequestOpenRef = useRef(onRequestOpen);
  const dragLidAngleRef = useRef<number | null>(null);

  isOpenRef.current = isOpen;
  onRequestOpenRef.current = onRequestOpen;

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const rig = createStudioRig(mountEl, { backgroundColor: 0x0d0d0d });
    const { renderer, scene, isSoftwareGl, afterDraw } = rig;
    scene.fog = new THREE.Fog(0x0d0d0d, 4.2, 8.5);

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      50,
    );
    camera.position.set(2.9, 2.35, 3.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 5.8;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;

    // Ground plane + contact shadow
    const shadowDisc = createContactShadowDisc(2.2, 0.52);
    shadowDisc.position.y = 0.015;
    scene.add(shadowDisc);

    const floorGeo = new THREE.CircleGeometry(7.5, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0d,
      roughness: 0.96,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    // Procedural cardboard textures
    const paperBump = createPaperGrainBumpTexture(256);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const lidTex = createTakeawayLidTexture(maxAniso);
    const labelTex = createDeliveryLabelTexture(maxAniso);

    // Load real client logo into lid texture once ready
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const updated = createTakeawayLidTexture(maxAniso, img);
      lidTopMat.map?.dispose();
      lidTopMat.map = updated;
      lidTopMat.needsUpdate = true;
      requestRender();
    };
    img.src = logoUrl;

    const boxGroup = new THREE.Group();
    scene.add(boxGroup);

    const yellowCardMat = new THREE.MeshStandardMaterial({
      color: 0xffca28,
      roughness: 0.78,
      metalness: 0.04,
      bumpMap: paperBump,
      bumpScale: 0.015,
    });
    const blackCardMat = new THREE.MeshStandardMaterial({
      color: 0x161616,
      roughness: 0.74,
      metalness: 0.08,
      bumpMap: paperBump,
      bumpScale: 0.015,
    });
    const kraftInnerMat = new THREE.MeshStandardMaterial({
      color: 0xcba877,
      roughness: 0.88,
      metalness: 0.0,
      bumpMap: paperBump,
      bumpScale: 0.02,
    });
    const lidTopMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lidTex,
      roughness: 0.65,
      metalness: 0.05,
      bumpMap: paperBump,
      bumpScale: 0.012,
    });

    // 1. Base tray (tapered takeaway bottom using 4 angled walls + floor)
    const trayBottom = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 1.75), blackCardMat);
    trayBottom.position.y = 0.04;
    trayBottom.castShadow = !isSoftwareGl;
    trayBottom.receiveShadow = !isSoftwareGl;
    boxGroup.add(trayBottom);

    const wallGeoX = new THREE.BoxGeometry(1.78, 0.44, 0.06);
    const frontWall = new THREE.Mesh(wallGeoX, blackCardMat);
    frontWall.position.set(0, 0.27, 0.89);
    frontWall.rotation.x = 0.1;
    frontWall.castShadow = !isSoftwareGl;
    boxGroup.add(frontWall);

    const backWall = new THREE.Mesh(wallGeoX, blackCardMat);
    backWall.position.set(0, 0.27, -0.89);
    backWall.rotation.x = -0.1;
    backWall.castShadow = !isSoftwareGl;
    boxGroup.add(backWall);

    const wallGeoZ = new THREE.BoxGeometry(0.06, 0.44, 1.78);
    const leftWall = new THREE.Mesh(wallGeoZ, yellowCardMat);
    leftWall.position.set(-0.89, 0.27, 0);
    leftWall.rotation.z = -0.1;
    leftWall.castShadow = !isSoftwareGl;
    boxGroup.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeoZ, yellowCardMat);
    rightWall.position.set(0.89, 0.27, 0);
    rightWall.rotation.z = 0.1;
    rightWall.castShadow = !isSoftwareGl;
    boxGroup.add(rightWall);

    // 2. Front delivery label sticker
    const labelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 0.27),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: labelTex,
        roughness: 0.45,
        metalness: 0.02,
      }),
    );
    labelMesh.position.set(0, 0.22, 0.946);
    labelMesh.rotation.x = 0.1;
    boxGroup.add(labelMesh);

    // 3. Waxed food-grade inner liner + invitation envelope inside box
    const innerLiner = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.03, 1.62), kraftInnerMat);
    innerLiner.position.y = 0.09;
    boxGroup.add(innerLiner);

    const invitationGroup = new THREE.Group();
    invitationGroup.position.set(0, 0.14, 0);
    boxGroup.add(invitationGroup);

    const inviteCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.03, 1.02),
      new THREE.MeshPhysicalMaterial({
        color: 0x004643,
        roughness: 0.32,
        metalness: 0.12,
        clearcoat: 0.45,
      }),
    );
    invitationGroup.add(inviteCard);

    const goldSeal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.04, 24),
      new THREE.MeshStandardMaterial({
        color: 0xffca28,
        roughness: 0.25,
        metalness: 0.78,
      }),
    );
    goldSeal.position.set(0, 0.02, 0.24);
    invitationGroup.add(goldSeal);

    // 4. Hinged Clamshell Lid Group (pivoted at rear hinge y=0.50, z=-0.92)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.5, -0.92);
    boxGroup.add(lidPivot);

    // Hinge crease strip
    const hingeStrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.88, 12),
      blackCardMat,
    );
    hingeStrip.rotation.z = Math.PI / 2;
    lidPivot.add(hingeStrip);

    // Lid top surface
    const lidTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.06, 1.92),
      [
        yellowCardMat,
        yellowCardMat,
        lidTopMat,
        kraftInnerMat,
        yellowCardMat,
        yellowCardMat,
      ],
    );
    lidTop.position.set(0, 0.18, 0.92);
    lidTop.castShadow = !isSoftwareGl;
    lidPivot.add(lidTop);

    // Lid beveled perimeter skirts
    const lidFrontLip = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.2, 0.05), blackCardMat);
    lidFrontLip.position.set(0, 0.08, 1.86);
    lidPivot.add(lidFrontLip);

    const lidTuckTab = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.075, 0.04), yellowCardMat);
    lidTuckTab.position.set(0, 0.02, 1.87);
    lidPivot.add(lidTuckTab);

    const lidLeftLip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 1.9), blackCardMat);
    lidLeftLip.position.set(-0.95, 0.08, 0.92);
    lidPivot.add(lidLeftLip);

    const lidRightLip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 1.9), blackCardMat);
    lidRightLip.position.set(0.95, 0.08, 0.92);
    lidPivot.add(lidRightLip);

    // Raycasting for clicking / dragging the lid open
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let draggingLid = false;
    let dragStartY = 0;
    let currentLidAngle = 0;
    let currentInviteY = 0.14;

    const getHitBox = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects([lidTop, lidFrontLip, lidTuckTab], false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isOpenRef.current) return;
      const hits = getHitBox(e.clientX, e.clientY);
      if (hits.length > 0) {
        draggingLid = true;
        dragStartY = e.clientY;
        controls.enabled = false;
        dragLidAngleRef.current = currentLidAngle;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingLid) return;
      const deltaY = Math.max(0, dragStartY - e.clientY);
      const nextAngle = Math.min(Math.PI * 0.62, (deltaY / 140) * Math.PI * 0.55);
      dragLidAngleRef.current = nextAngle;
      requestRender();
      if (nextAngle > 0.55 && !isOpenRef.current) {
        draggingLid = false;
        controls.enabled = true;
        dragLidAngleRef.current = null;
        soundManager.playBoxOpen();
        onRequestOpenRef.current();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!draggingLid) return;
      const moved = Math.abs(dragStartY - e.clientY);
      draggingLid = false;
      controls.enabled = true;
      dragLidAngleRef.current = null;
      if (moved < 8 && !isOpenRef.current) {
        // Simple tap/click opens the box cleanly
        soundManager.playBoxOpen();
        onRequestOpenRef.current();
      } else {
        requestRender();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const targetCamPos = new THREE.Vector3();
    const closedCamPos = new THREE.Vector3(2.9, 2.35, 3.4);
    const openCamPos = new THREE.Vector3(0.15, 2.45, 2.55);

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const targetLid =
          dragLidAngleRef.current !== null
            ? dragLidAngleRef.current
            : isOpenRef.current
              ? -Math.PI * 0.58
              : 0;
        const normalizedTarget =
          dragLidAngleRef.current !== null ? -dragLidAngleRef.current : targetLid;

        currentLidAngle = THREE.MathUtils.damp(currentLidAngle, normalizedTarget, 6.5, dt);
        lidPivot.rotation.x = currentLidAngle;

        const targetInvite = isOpenRef.current ? 0.58 : 0.14;
        currentInviteY = THREE.MathUtils.damp(currentInviteY, targetInvite, 5.2, dt);
        invitationGroup.position.y = currentInviteY;
        invitationGroup.rotation.x = THREE.MathUtils.damp(
          invitationGroup.rotation.x,
          isOpenRef.current ? -0.38 : 0,
          5.2,
          dt,
        );

        if (isOpenRef.current) {
          targetCamPos.copy(openCamPos);
          camera.position.lerp(targetCamPos, 1 - Math.exp(-3.5 * dt));
        }

        controls.update();
        renderer.render(scene, camera);

        const settled =
          Math.abs(currentLidAngle - normalizedTarget) < 0.005 &&
          Math.abs(currentInviteY - targetInvite) < 0.004 &&
          (!isOpenRef.current || camera.position.distanceTo(openCamPos) < 0.02);

        const done = () => {
          renderBusy = false;
          if (renderDirty || !settled) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    controls.addEventListener('change', requestRender);
    // Keep closed camera preset tidy
    camera.position.copy(closedCamPos);
    controls.target.set(0, 0.35, 0);
    controls.update();

    const onResize = () => {
      const w = Math.max(1, mountEl.clientWidth);
      const h = Math.max(1, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Watch isOpen prop transitions via polling trigger inside effect
    let prevOpen = isOpenRef.current;
    const stateCheckTimer = window.setInterval(() => {
      if (prevOpen !== isOpenRef.current) {
        prevOpen = isOpenRef.current;
        requestRender();
      }
    }, 80);

    requestRender();

    return () => {
      window.clearInterval(stateCheckTimer);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      rig.dispose();
    };
  }, [logoUrl]);

  if (!webglSupported) {
    return (
      <div
        className="w-full h-full flex items-center justify-center bg-[#121212] p-8"
        data-testid="takeaway-box-fallback"
      >
        <div
          className={`relative w-72 h-56 bg-[#FFCA28] text-[#121212] border-4 border-[#121212] shadow-2xl flex flex-col items-center justify-center p-6 transition-transform duration-700 ${
            isOpen ? '-translate-y-4 scale-105' : ''
          }`}
        >
          <img
            src={logoUrl}
            alt="One Cheese Away branded takeaway packaging"
            className="w-24 h-24 object-contain mb-2"
          />
          <span className="font-mono text-xs tracking-wider uppercase font-semibold">
            {isOpen ? 'Invitation Revealed' : 'Special Delivery Packaging'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-cursor="OPEN"
      data-testid="takeaway-box-canvas"
      className="w-full h-full touch-none select-none"
      aria-label="Interactive 3D One Cheese Away takeaway box. Drag to rotate or click lid to open."
    />
  );
};
