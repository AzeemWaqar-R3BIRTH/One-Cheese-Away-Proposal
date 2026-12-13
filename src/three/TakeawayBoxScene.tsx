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
  onDiveProgress?: (progress: number) => void;
  onDiveComplete?: () => void;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInCubic(t: number): number {
  return t * t * t;
}

/**
 * Computes responsive camera framing so the 3D takeaway box fits cleanly
 * on mobile portrait, tablet portrait/landscape, and desktop monitors without clipping.
 */
function getResponsiveFraming(width: number, height: number) {
  const aspect = Math.max(0.35, width / Math.max(1, height));
  const isPortrait = aspect < 0.95;
  const isCompactWidth = width < 1024;

  // Pull camera back on narrow portrait viewports so horizontal box span stays framed
  const distScale = isPortrait
    ? Math.min(1.75, Math.max(1.12, 1.05 / aspect))
    : isCompactWidth
      ? 1.08
      : 1.0;

  const baseFov = isPortrait ? 48 : isCompactWidth ? 44 : 40;
  const hoverScale = isPortrait ? Math.min(1.55, Math.max(1.12, 0.98 / aspect)) : 1.0;

  return {
    baseFov,
    closedCam: new THREE.Vector3(2.85 * distScale, 2.35 * distScale, 3.35 * distScale),
    closedTarget: new THREE.Vector3(0, isPortrait ? 0.28 : 0.34, 0),
    hoverCam: new THREE.Vector3(0, 2.25 * hoverScale, 0.62 * hoverScale),
    hoverTarget: new THREE.Vector3(0, 0.14, 0),
    insideCam: new THREE.Vector3(0, 0.16, 0.02),
    insideTarget: new THREE.Vector3(0, 0.03, 0),
    minDistance: 2.3 * distScale,
    maxDistance: 5.8 * distScale,
  };
}

export const TakeawayBoxScene: React.FC<TakeawayBoxSceneProps> = ({
  logoUrl,
  isOpen,
  onRequestOpen,
  onDiveProgress,
  onDiveComplete,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const isOpenRef = useRef(isOpen);
  const onRequestOpenRef = useRef(onRequestOpen);
  const onDiveProgressRef = useRef(onDiveProgress);
  const onDiveCompleteRef = useRef(onDiveComplete);
  const triggerDiveRef = useRef<(() => void) | null>(null);
  const dragLidAngleRef = useRef<number | null>(null);

  isOpenRef.current = isOpen;
  onRequestOpenRef.current = onRequestOpen;
  onDiveProgressRef.current = onDiveProgress;
  onDiveCompleteRef.current = onDiveComplete;

  // Trigger 3D dive immediately on React commit when isOpen flips to true
  useEffect(() => {
    if (isOpen) {
      triggerDiveRef.current?.();
    }
  }, [isOpen]);

  // Fallback dive sequence when WebGL is unavailable
  useEffect(() => {
    if (webglSupported || !isOpen) return;
    const t1 = window.setTimeout(() => onDiveProgressRef.current?.(0.5), 320);
    const t2 = window.setTimeout(() => onDiveProgressRef.current?.(1), 720);
    const t3 = window.setTimeout(() => onDiveCompleteRef.current?.(), 960);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [webglSupported, isOpen]);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    const rig = createStudioRig(mountEl, { backgroundColor: 0x0d0d0d });
    const { renderer, scene, isSoftwareGl, afterDraw } = rig;

    // Optimize pixel ratio & shadows on mobile/tablet touch devices for smooth 60fps animation
    if (isCoarsePointer && !isSoftwareGl) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.shadowMap.enabled = false;
    }

    const castBoxShadow = !isSoftwareGl && !isCoarsePointer;
    scene.fog = new THREE.Fog(0x0d0d0d, 5.2, 12.5);

    const initW = Math.max(1, mountEl.clientWidth);
    const initH = Math.max(1, mountEl.clientHeight);
    let framing = getResponsiveFraming(initW, initH);

    const camera = new THREE.PerspectiveCamera(
      framing.baseFov,
      initW / initH,
      0.04,
      60,
    );
    camera.position.copy(framing.closedCam);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false; // Prevents accidental scroll/pinch hijack on mobile & tablet
    controls.minDistance = framing.minDistance;
    controls.maxDistance = framing.maxDistance;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = isCoarsePointer ? 0.72 : 0.85;
    controls.target.copy(framing.closedTarget);
    controls.update();

    // Ground plane + contact shadow
    const shadowDisc = createContactShadowDisc(2.25, 0.54);
    shadowDisc.position.y = 0.015;
    scene.add(shadowDisc);

    const floorGeo = new THREE.CircleGeometry(9.5, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0d,
      roughness: 0.96,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = castBoxShadow;
    scene.add(floor);

    // Procedural cardboard textures
    const paperBump = createPaperGrainBumpTexture(isCoarsePointer ? 128 : 256);
    const maxAniso = Math.min(isCoarsePointer ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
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
    trayBottom.castShadow = castBoxShadow;
    trayBottom.receiveShadow = castBoxShadow;
    boxGroup.add(trayBottom);

    const wallGeoX = new THREE.BoxGeometry(1.78, 0.44, 0.06);
    const frontWall = new THREE.Mesh(wallGeoX, blackCardMat);
    frontWall.position.set(0, 0.27, 0.89);
    frontWall.rotation.x = 0.1;
    frontWall.castShadow = castBoxShadow;
    boxGroup.add(frontWall);

    const backWall = new THREE.Mesh(wallGeoX, blackCardMat);
    backWall.position.set(0, 0.27, -0.89);
    backWall.rotation.x = -0.1;
    backWall.castShadow = castBoxShadow;
    boxGroup.add(backWall);

    const wallGeoZ = new THREE.BoxGeometry(0.06, 0.44, 1.78);
    const leftWall = new THREE.Mesh(wallGeoZ, yellowCardMat);
    leftWall.position.set(-0.89, 0.27, 0);
    leftWall.rotation.z = -0.1;
    leftWall.castShadow = castBoxShadow;
    boxGroup.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeoZ, yellowCardMat);
    rightWall.position.set(0.89, 0.27, 0);
    rightWall.rotation.z = 0.1;
    rightWall.castShadow = castBoxShadow;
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

    // 3. Waxed food-grade inner liner + golden interior portal glow + invitation card
    const innerLiner = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.03, 1.62), kraftInnerMat);
    innerLiner.position.y = 0.09;
    boxGroup.add(innerLiner);

    const portalGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffca28,
      transparent: true,
      opacity: 0,
    });
    const portalGlowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 1.48),
      portalGlowMat,
    );
    portalGlowPlane.rotation.x = -Math.PI / 2;
    portalGlowPlane.position.y = 0.112;
    boxGroup.add(portalGlowPlane);

    const innerGlowLight = new THREE.PointLight(0xffca28, 0, 4.0, 1.5);
    innerGlowLight.position.set(0, 0.36, 0);
    boxGroup.add(innerGlowLight);

    const invitationGroup = new THREE.Group();
    invitationGroup.position.set(0, 0.14, 0);
    boxGroup.add(invitationGroup);

    const inviteCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.03, 1.02),
      new THREE.MeshPhysicalMaterial({
        color: 0x004643,
        roughness: 0.32,
        metalness: 0.12,
        clearcoat: isCoarsePointer ? 0.15 : 0.45,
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

    const hingeStrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.88, 12),
      blackCardMat,
    );
    hingeStrip.rotation.z = Math.PI / 2;
    lidPivot.add(hingeStrip);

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
    lidTop.castShadow = castBoxShadow;
    lidPivot.add(lidTop);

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

    // Invisible forgiving tap proxy so thumb taps on phones & tablets never miss
    const touchHitProxy = new THREE.Mesh(
      new THREE.BoxGeometry(2.25, 0.95, 2.25),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    touchHitProxy.position.set(0, 0.42, 0);
    boxGroup.add(touchHitProxy);

    const clickableMeshes = [
      touchHitProxy,
      lidTop,
      lidFrontLip,
      lidTuckTab,
      lidLeftLip,
      lidRightLip,
      trayBottom,
      frontWall,
      backWall,
      leftWall,
      rightWall,
      labelMesh,
    ];
    const lidHitMeshes = [lidTop, lidFrontLip, lidTuckTab];

    // Touch-friendly raycasting: single tap anywhere on box opens & dives inside; drag rotates smoothly
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let activePointerId: number | null = null;
    let pointerDownHitBox = false;
    let draggingLid = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTime = 0;
    let currentLidAngle = 0;
    let currentInviteY = 0.14;

    const getHits = (clientX: number, clientY: number, targets: THREE.Object3D[]) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return [];
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(targets, false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isOpenRef.current || activePointerId !== null) return;
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartTime = performance.now();

      const boxHits = getHits(e.clientX, e.clientY, clickableMeshes);
      pointerDownHitBox = boxHits.length > 0;

      // On fine mouse pointers, allow dragging upward specifically on the lid; on touch, keep OrbitControls free so swipe rotates and tap opens cleanly
      if (e.pointerType === 'mouse') {
        const lidHits = getHits(e.clientX, e.clientY, lidHitMeshes);
        if (lidHits.length > 0) {
          draggingLid = true;
          controls.enabled = false;
          dragLidAngleRef.current = Math.abs(currentLidAngle);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId || !draggingLid || isOpenRef.current) return;
      const deltaY = Math.max(0, dragStartY - e.clientY);
      const nextAngle = Math.min(Math.PI * 0.62, (deltaY / 130) * Math.PI * 0.58);
      dragLidAngleRef.current = nextAngle;
      requestRender();
      if (nextAngle > 0.5) {
        draggingLid = false;
        pointerDownHitBox = false;
        activePointerId = null;
        dragLidAngleRef.current = null;
        soundManager.playBoxOpen();
        onRequestOpenRef.current();
      }
    };

    const resetPointerState = () => {
      activePointerId = null;
      draggingLid = false;
      pointerDownHitBox = false;
      dragLidAngleRef.current = null;
      if (!isOpenRef.current) {
        controls.enabled = true;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId) return;
      const moved = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      const elapsedTap = performance.now() - dragStartTime;
      const tapSlop = e.pointerType === 'touch' ? 24 : 12;
      const wasDraggingLid = draggingLid;
      const wasBoxHit = pointerDownHitBox;
      resetPointerState();

      if (wasBoxHit && moved < tapSlop && elapsedTap < 600 && !isOpenRef.current) {
        soundManager.playBoxOpen();
        onRequestOpenRef.current();
      } else if (wasDraggingLid) {
        requestRender();
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId) return;
      resetPointerState();
      requestRender();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    // Dive-into-box scripted camera state (pre-allocated vectors, zero per-frame allocations)
    const diveStartCamPos = new THREE.Vector3();
    const diveStartTarget = new THREE.Vector3();
    const curCamPos = new THREE.Vector3();
    const curTarget = new THREE.Vector3();

    let diveStarted = false;
    let diveCompleted = false;
    let diveStartTime = 0;
    let diveStartFov = framing.baseFov;
    const totalDiveDuration = reducedMotion ? 0.45 : isCoarsePointer ? 1.32 : 1.44;
    const phase1Split = 0.48;

    const beginDive = () => {
      if (diveStarted) return;
      diveStarted = true;
      diveCompleted = false;
      diveStartTime = performance.now();
      controls.enabled = false;
      diveStartCamPos.copy(camera.position);
      diveStartTarget.copy(controls.target);
      diveStartFov = camera.fov;
      dragLidAngleRef.current = null;
      requestRender();
    };

    triggerDiveRef.current = beginDive;

    const renderFrameAt = (now: number): boolean => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let settled = true;

      if (isOpenRef.current) {
        if (!diveStarted) {
          beginDive();
        }
        const elapsed = (now - diveStartTime) / 1000;
        const t = Math.min(1, elapsed / totalDiveDuration);

        if (t <= phase1Split) {
          // Phase 1: Swing lid wide open, illuminate golden interior, glide centered above open box
          const p1 = easeInOutCubic(t / phase1Split);
          const lidEase = easeOutCubic(Math.min(1, t / (phase1Split * 0.85)));
          currentLidAngle = -Math.PI * 0.84 * lidEase;
          lidPivot.rotation.x = currentLidAngle;

          innerGlowLight.intensity = 4.8 * lidEase;
          portalGlowMat.opacity = 0.36 * lidEase;

          invitationGroup.position.y = 0.14 + 0.16 * lidEase;
          invitationGroup.rotation.x = -0.2 * lidEase;
          invitationGroup.scale.setScalar(1);

          curCamPos.lerpVectors(diveStartCamPos, framing.hoverCam, p1);
          curTarget.lerpVectors(diveStartTarget, framing.hoverTarget, p1);
          camera.position.copy(curCamPos);
          camera.lookAt(curTarget);

          const nextFov = THREE.MathUtils.lerp(diveStartFov, framing.baseFov, p1);
          if (Math.abs(camera.fov - nextFov) > 0.05) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
          }
          onDiveProgressRef.current?.(0);
        } else {
          // Phase 2: Dive straight inside the open takeaway box into Chapter 01
          const p2Raw = (t - phase1Split) / (1 - phase1Split);
          const p2 = easeInCubic(p2Raw);
          currentLidAngle = -Math.PI * 0.84;
          lidPivot.rotation.x = currentLidAngle;

          innerGlowLight.intensity = 4.8 + p2Raw * 3.8;
          portalGlowMat.opacity = 0.36 + p2Raw * 0.58;

          // Invitation card glides smoothly aside as camera enters the box interior
          invitationGroup.position.y = 0.3 - p2 * 0.22;
          invitationGroup.position.z = p2 * 0.55;
          invitationGroup.scale.setScalar(Math.max(0.2, 1 - p2 * 0.45));

          curCamPos.lerpVectors(framing.hoverCam, framing.insideCam, p2);
          curTarget.lerpVectors(framing.hoverTarget, framing.insideTarget, p2);
          camera.position.copy(curCamPos);
          camera.lookAt(curTarget);

          camera.fov = framing.baseFov + 34 * p2;
          camera.updateProjectionMatrix();
          onDiveProgressRef.current?.(p2Raw);
        }

        renderer.render(scene, camera);

        if (t >= 1) {
          settled = true;
          if (!diveCompleted) {
            diveCompleted = true;
            onDiveProgressRef.current?.(1);
            onDiveCompleteRef.current?.();
          }
        } else {
          settled = false;
        }
      } else {
        // Closed / interactive orbit inspection state
        const targetLid =
          dragLidAngleRef.current !== null ? -dragLidAngleRef.current : 0;
        currentLidAngle = THREE.MathUtils.damp(currentLidAngle, targetLid, 6.5, dt);
        lidPivot.rotation.x = currentLidAngle;

        currentInviteY = THREE.MathUtils.damp(currentInviteY, 0.14, 5.2, dt);
        invitationGroup.position.y = currentInviteY;
        invitationGroup.rotation.x = THREE.MathUtils.damp(
          invitationGroup.rotation.x,
          0,
          5.2,
          dt,
        );

        controls.update();
        renderer.render(scene, camera);

        settled =
          Math.abs(currentLidAngle - targetLid) < 0.005 &&
          Math.abs(currentInviteY - 0.14) < 0.004;
      }

      return settled;
    };

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        const settled = renderFrameAt(performance.now());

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

    const onResize = () => {
      const w = Math.max(1, mountEl.clientWidth);
      const h = Math.max(1, mountEl.clientHeight);
      const nextFraming = getResponsiveFraming(w, h);
      framing = nextFraming;

      camera.aspect = w / h;
      if (!isOpenRef.current) {
        camera.fov = framing.baseFov;
        controls.minDistance = framing.minDistance;
        controls.maxDistance = framing.maxDistance;
        // Preserve orbit direction while keeping distance well framed on resize/orientation change
        const dir = camera.position.clone().sub(controls.target).normalize();
        const idealDist = framing.closedCam.distanceTo(framing.closedTarget);
        controls.target.copy(framing.closedTarget);
        camera.position.copy(framing.closedTarget).addScaledVector(dir, idealDist);
        controls.update();
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderFrameAt(performance.now());
      requestRender();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(mountEl);

    if (isOpenRef.current) {
      beginDive();
    } else {
      requestRender();
    }

    return () => {
      triggerDiveRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      rig.dispose();
    };
  }, [logoUrl]);

  if (!webglSupported) {
    return (
      <button
        type="button"
        onClick={onRequestOpen}
        className="w-full h-full flex items-center justify-center bg-[#121212] p-6 sm:p-8 cursor-pointer overflow-hidden"
        data-testid="takeaway-box-fallback"
      >
        <div
          className={`relative w-60 h-48 sm:w-72 sm:h-56 bg-[#FFCA28] text-[#121212] border-4 border-[#121212] shadow-2xl flex flex-col items-center justify-center p-5 sm:p-6 transition-all duration-700 ease-in ${
            isOpen ? 'scale-[2.8] opacity-0' : 'hover:scale-105'
          }`}
        >
          <img
            src={logoUrl}
            alt="One Cheese Away branded takeaway packaging"
            className="w-20 h-20 sm:w-24 sm:h-24 object-contain mb-2"
          />
          <span className="font-mono text-xs tracking-wider uppercase font-semibold">
            {isOpen ? 'Entering Proposal...' : 'Tap Box To Enter'}
          </span>
        </div>
      </button>
    );
  }

  return (
    <div
      ref={mountRef}
      data-cursor="OPEN"
      data-testid="takeaway-box-canvas"
      className="w-full h-full touch-none select-none overscroll-none"
      aria-label="Interactive 3D One Cheese Away takeaway box. Drag to rotate or tap box to dive inside."
    />
  );
};
