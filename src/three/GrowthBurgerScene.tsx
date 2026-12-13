import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createContactShadowDisc,
  createPaperGrainBumpTexture,
  createStudioRig,
  isWebGLAvailable,
} from './studioSetup';
import { GrowthBurgerIngredient } from '../config/proposals';

interface GrowthBurgerSceneProps {
  ingredients: GrowthBurgerIngredient[];
  selectedIds: string[];
  exploded: boolean;
  activeId: string | null;
  onSelectIngredient: (id: string) => void;
}

export const GrowthBurgerScene: React.FC<GrowthBurgerSceneProps> = ({
  ingredients,
  selectedIds,
  exploded,
  activeId,
  onSelectIngredient,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  const selectedRef = useRef(selectedIds);
  const explodedRef = useRef(exploded);
  const activeRef = useRef(activeId);
  const onSelectRef = useRef(onSelectIngredient);

  selectedRef.current = selectedIds;
  explodedRef.current = exploded;
  activeRef.current = activeId;
  onSelectRef.current = onSelectIngredient;

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const rig = createStudioRig(mountEl, { backgroundColor: 0x111111 });
    const { renderer, scene, isSoftwareGl, afterDraw } = rig;

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      40,
    );
    camera.position.set(2.6, 1.45, 3.15);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI / 2 + 0.15;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.target.set(0, -0.04, 0);
    controls.update();

    const shadowDisc = createContactShadowDisc(1.85, 0.46);
    shadowDisc.position.y = -0.805;
    scene.add(shadowDisc);

    // Subtle dark slate turntable plinth
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.65, 0.12, 48),
      new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        roughness: 0.65,
        metalness: 0.2,
      }),
    );
    plinth.position.y = -0.88;
    plinth.receiveShadow = !isSoftwareGl;
    scene.add(plinth);

    const bump = createPaperGrainBumpTexture(128);
    const layerMap = new Map<
      string,
      {
        group: THREE.Group;
        currentY: number;
        currentScale: number;
        order: number;
      }
    >();
    const clickableMeshes: THREE.Object3D[] = [];

    const buildLayerGroup = (meshType: GrowthBurgerIngredient['meshType']): THREE.Group => {
      const g = new THREE.Group();
      if (meshType === 'bottomBun') {
        const pts = [
          new THREE.Vector2(0, -0.13),
          new THREE.Vector2(0.86, -0.13),
          new THREE.Vector2(1.02, -0.02),
          new THREE.Vector2(1.04, 0.1),
          new THREE.Vector2(0, 0.1),
        ];
        const m = new THREE.Mesh(
          new THREE.LatheGeometry(pts, 32),
          new THREE.MeshStandardMaterial({
            color: 0xd98a36,
            roughness: 0.72,
            bumpMap: bump,
            bumpScale: 0.015,
          }),
        );
        g.add(m);
      } else if (meshType === 'pickles') {
        const pMat = new THREE.MeshStandardMaterial({ color: 0x5c8d2f, roughness: 0.38 });
        const pGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.055, 20);
        const offsets = [
          [-0.42, 0, 0.25],
          [0.42, 0.01, 0.22],
          [0, 0.015, -0.42],
          [-0.25, 0.005, -0.2],
        ];
        offsets.forEach(([x, y, z]) => {
          const slice = new THREE.Mesh(pGeo, pMat);
          slice.position.set(x, y, z);
          g.add(slice);
        });
      } else if (meshType === 'patty') {
        const geo = new THREE.CylinderGeometry(1.02, 1.05, 0.22, 32, 1);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          if (Math.hypot(x, z) > 0.6) {
            const a = Math.atan2(z, x);
            const f = 1 + Math.sin(a * 11) * 0.03;
            pos.setX(i, x * f);
            pos.setZ(i, z * f);
          }
        }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({
            color: 0x3b1f14,
            roughness: 0.85,
            bumpMap: bump,
            bumpScale: 0.03,
          }),
        );
        g.add(m);
      } else if (meshType === 'cheese') {
        const geo = new THREE.BoxGeometry(1.88, 0.05, 1.88, 12, 1, 12);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const d = Math.hypot(pos.getX(i), pos.getZ(i));
          if (d > 0.88) pos.setY(i, pos.getY(i) - Math.min(0.28, (d - 0.88) * 0.6));
        }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(
          geo,
          new THREE.MeshPhysicalMaterial({
            color: 0xffca28,
            roughness: 0.24,
            clearcoat: 0.55,
          }),
        );
        m.rotation.y = Math.PI / 4;
        g.add(m);
      } else if (meshType === 'tomato') {
        const tMat = new THREE.MeshPhysicalMaterial({
          color: 0xc92a2a,
          roughness: 0.2,
          clearcoat: 0.6,
        });
        const tGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.06, 24);
        const t1 = new THREE.Mesh(tGeo, tMat);
        t1.position.set(-0.36, 0, 0.12);
        const t2 = new THREE.Mesh(tGeo, tMat);
        t2.position.set(0.36, 0.01, -0.1);
        g.add(t1, t2);
      } else if (meshType === 'sauce') {
        const curve = new THREE.CatmullRomCurve3(
          [
            new THREE.Vector3(-0.62, 0, 0.1),
            new THREE.Vector3(-0.2, 0.02, 0.55),
            new THREE.Vector3(0.45, 0, 0.35),
            new THREE.Vector3(0.55, 0.02, -0.35),
            new THREE.Vector3(-0.15, 0, -0.55),
            new THREE.Vector3(-0.62, 0, 0.1),
          ],
          true,
        );
        const m = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 36, 0.075, 10, true),
          new THREE.MeshPhysicalMaterial({
            color: 0xff9f1c,
            roughness: 0.18,
            clearcoat: 0.7,
          }),
        );
        g.add(m);
      } else if (meshType === 'lettuce') {
        const geo = new THREE.CylinderGeometry(1.12, 1.02, 0.07, 32, 1);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const a = Math.atan2(pos.getZ(i), pos.getX(i));
          pos.setY(i, pos.getY(i) + Math.sin(a * 9) * 0.045);
        }
        geo.computeVertexNormals();
        g.add(
          new THREE.Mesh(
            geo,
            new THREE.MeshStandardMaterial({ color: 0x4b8f29, roughness: 0.45 }),
          ),
        );
      } else if (meshType === 'topBun') {
        const pts = [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(1.02, 0),
          new THREE.Vector2(1.05, 0.12),
          new THREE.Vector2(0.92, 0.35),
          new THREE.Vector2(0.58, 0.5),
          new THREE.Vector2(0, 0.54),
        ];
        g.add(
          new THREE.Mesh(
            new THREE.LatheGeometry(pts, 32),
            new THREE.MeshStandardMaterial({
              color: 0xd9872b,
              roughness: 0.58,
              bumpMap: bump,
              bumpScale: 0.015,
            }),
          ),
        );
        const seedGeo = new THREE.SphereGeometry(0.024, 6, 6);
        seedGeo.scale(1.5, 0.7, 1);
        const seeds = new THREE.InstancedMesh(
          seedGeo,
          new THREE.MeshStandardMaterial({ color: 0xfff4de, roughness: 0.48 }),
          32,
        );
        const d = new THREE.Object3D();
        for (let i = 0; i < 32; i++) {
          const phi = Math.acos(1 - (i + 0.5) / 32) * 0.65;
          const theta = i * 2.399963;
          const r = 0.92 * Math.sin(phi);
          const y = 0.14 + 0.39 * Math.cos(phi);
          d.position.set(r * Math.cos(theta), y, r * Math.sin(theta));
          d.lookAt(d.position.x * 2, y + 1, d.position.z * 2);
          d.updateMatrix();
          seeds.setMatrixAt(i, d.matrix);
        }
        seeds.instanceMatrix.needsUpdate = true;
        seeds.computeBoundingSphere();
        g.add(seeds);
      }
      return g;
    };

    const burgerGroup = new THREE.Group();
    scene.add(burgerGroup);

    const initialSelectedSet = new Set(selectedRef.current);
    const initialOrdered = ingredients
      .filter((i) => initialSelectedSet.has(i.id))
      .sort((a, b) => a.layerOrder - b.layerOrder);
    const initialGap = explodedRef.current ? 0.34 : 0.145;
    const baseStartY = -0.58;

    ingredients.forEach((item) => {
      const group = buildLayerGroup(item.meshType);
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.ingredientId = item.id;
          child.castShadow = !isSoftwareGl;
          clickableMeshes.push(child);
        }
      });
      const stackIdx = initialOrdered.findIndex((s) => s.id === item.id);
      const isInitSelected = stackIdx >= 0;
      const startY = isInitSelected ? baseStartY + stackIdx * initialGap : 2.0;
      const startScale = isInitSelected ? (activeRef.current === item.id ? 1.05 : 1) : 0.001;
      group.position.y = startY;
      group.scale.setScalar(startScale);
      group.visible = isInitSelected;
      burgerGroup.add(group);
      layerMap.set(item.id, {
        group,
        currentY: startY,
        currentScale: startScale,
        order: item.layerOrder,
      });
    });

    // Raycast click to inspect layer
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.ingredientId as string | undefined;
        if (id) onSelectRef.current(id);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const rawDt = Math.min(0.05, (now - lastTime) / 1000);
        const dt = isSoftwareGl ? Math.max(rawDt, 0.075) : rawDt;
        lastTime = now;

        const selectedSet = new Set(selectedRef.current);
        const orderedSelected = ingredients
          .filter((i) => selectedSet.has(i.id))
          .sort((a, b) => a.layerOrder - b.layerOrder);

        const gap = explodedRef.current ? 0.34 : 0.145;
        const baseStart = -0.58;
        let allSettled = true;

        ingredients.forEach((item) => {
          const entry = layerMap.get(item.id);
          if (!entry) return;
          const stackIndex = orderedSelected.findIndex((s) => s.id === item.id);
          const isSelected = stackIndex >= 0;
          const targetScale = isSelected
            ? activeRef.current === item.id
              ? 1.05
              : 1
            : 0.001;
          const targetY = isSelected ? baseStart + stackIndex * gap : 2.0;

          entry.currentY = THREE.MathUtils.damp(entry.currentY, targetY, 11, dt);
          entry.currentScale = THREE.MathUtils.damp(entry.currentScale, targetScale, 12, dt);
          entry.group.position.y = entry.currentY;
          entry.group.scale.setScalar(entry.currentScale);
          entry.group.visible = entry.currentScale > 0.02;

          if (
            Math.abs(entry.currentY - targetY) > 0.005 ||
            Math.abs(entry.currentScale - targetScale) > 0.005
          ) {
            allSettled = false;
          }
        });

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || !allSettled) {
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
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    let lastSig = '';
    const watchTimer = window.setInterval(() => {
      const sig = `${selectedRef.current.join(',')}|${explodedRef.current}|${activeRef.current}`;
      if (sig !== lastSig) {
        lastSig = sig;
        requestRender();
      }
    }, 60);

    requestRender();

    return () => {
      window.clearInterval(watchTimer);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      rig.dispose();
    };
  }, [ingredients]);

  if (!webglSupported) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#121212] p-6 gap-2"
        data-testid="growth-burger-fallback"
      >
        {[...ingredients]
          .filter((i) => selectedIds.includes(i.id))
          .reverse()
          .map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectIngredient(item.id)}
              className="w-64 py-2.5 px-4 bg-[#FFCA28] text-[#121212] font-mono text-xs font-semibold uppercase tracking-wider border border-[#121212]"
            >
              {item.culinaryName} · {item.marketingDiscipline}
            </button>
          ))}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-cursor="ROTATE"
      data-testid="growth-burger-canvas"
      className="w-full h-full touch-none"
      aria-label="Interactive 3D Growth Burger Configurator. Drag to rotate, scroll to zoom, click any layer to inspect."
    />
  );
};
