import * as THREE from 'three';
import QRCode from 'qrcode';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  const canvas = document.createElement('canvas');
  const gl =
    (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
    (canvas.getContext('webgl') as WebGLRenderingContext | null);
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const ok = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export interface StudioRig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  isSoftwareGl: boolean;
  envTexture: THREE.Texture;
  afterDraw: (cb: () => void) => number;
  dispose: () => void;
}

export function createStudioRig(
  mountEl: HTMLElement,
  options: { backgroundColor?: number; alpha?: boolean } = {},
): StudioRig {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(1, mountEl.clientWidth);
  const height = Math.max(1, mountEl.clientHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: options.alpha ?? false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  if (options.backgroundColor !== undefined) {
    scene.background = new THREE.Color(options.backgroundColor);
  }

  // Studio environment reflections (PMREM + RoomEnvironment) on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture;
  scene.environment = envTexture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Warm key + cool HemisphereLight fill + rim highlight
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.1);
  keyLight.position.set(4.5, 6.5, 4.5);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 22;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight(0xcbe4f9, 0x261d14, 0.85);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xffca28, 1.15);
  rimLight.position.set(-4, 3.5, -4);
  scene.add(rimLight);

  const afterDraw = (cb: () => void): number => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      return window.setTimeout(cb, 80);
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    let timer = 0;
    const poll = () => {
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        timer = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timer = window.setTimeout(cb, 80);
      }
    };
    timer = window.setTimeout(poll, 5);
    return timer;
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!mat) return;
          const std = mat as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.bumpMap?.dispose();
          std.roughnessMap?.dispose();
          mat.dispose();
        });
      }
    });
    envTexture.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === mountEl) {
      mountEl.removeChild(renderer.domElement);
    }
  };

  return { renderer, scene, isSoftwareGl, envTexture, afterDraw, dispose };
}

export function createContactShadowDisc(radius = 1.6, opacity = 0.45): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, `rgba(0,0,0,${opacity})`);
  grad.addColorStop(0.55, `rgba(0,0,0,${opacity * 0.42})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.CircleGeometry(radius, 32);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(geo, mat);
  disc.renderOrder = 1;
  return disc;
}

export function createPaperGrainBumpTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const fiber = Math.floor(110 + Math.random() * 50);
    img.data[i] = fiber;
    img.data[i + 1] = fiber;
    img.data[i + 2] = fiber;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // Subtle cardboard flute lines
  ctx.strokeStyle = 'rgba(80, 80, 80, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 0; y < size; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createTakeawayLidTexture(maxAnisotropy: number, logoImg?: HTMLImageElement): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich brand cheese yellow base
  ctx.fillStyle = '#FFCA28';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle paper speckle
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(18,18,18,0.04)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Printed dark charcoal border frame
  ctx.strokeStyle = '#121212';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);

  // Corner graphic accents
  ctx.fillStyle = '#121212';
  ctx.fillRect(24, 24, 464, 54);
  ctx.fillStyle = '#FFCA28';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPECIAL DELIVERY · KARACHI', 256, 58);

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const drawW = 280;
    const drawH = 280;
    ctx.drawImage(logoImg, (512 - drawW) / 2, 105, drawW, drawH);
  } else {
    ctx.fillStyle = '#121212';
    ctx.font = '900 44px sans-serif';
    ctx.fillText('ONE CHEESE AWAY', 256, 250);
  }

  // Bottom Rex Media delivery strip
  ctx.fillStyle = '#004643';
  ctx.fillRect(46, 405, 420, 56);
  ctx.fillStyle = '#F0EDE5';
  ctx.font = '600 18px monospace';
  ctx.fillText('PREPARED FOR ONE CHEESE AWAY · BY REX MEDIA', 256, 439);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createDeliveryLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F0EDE5';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#004643';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = '#004643';
  ctx.fillRect(16, 16, 480, 40);
  ctx.fillStyle = '#F0EDE5';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('REX MEDIA // THE GROWTH MENU', 28, 42);

  ctx.fillStyle = '#121212';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('TO: ONE CHEESE AWAY', 28, 92);
  ctx.font = '18px monospace';
  ctx.fillText('MASKAN, GULSHAN E IQBAL, KARACHI', 28, 124);
  ctx.fillStyle = '#004643';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('STATUS: READY TO UNBOX', 28, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPlaceholderQrTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFF4DE';
  ctx.fillRect(0, 0, 256, 256);

  // Deterministic clean QR-like grid
  const cells = 15;
  const margin = 24;
  const cellSize = (256 - margin * 2) / cells;
  ctx.fillStyle = '#121212';

  const drawFinder = (cx: number, cy: number) => {
    ctx.fillRect(margin + cx * cellSize, margin + cy * cellSize, cellSize * 4, cellSize * 4);
    ctx.fillStyle = '#FFF4DE';
    ctx.fillRect(
      margin + (cx + 0.8) * cellSize,
      margin + (cy + 0.8) * cellSize,
      cellSize * 2.4,
      cellSize * 2.4,
    );
    ctx.fillStyle = '#121212';
    ctx.fillRect(
      margin + (cx + 1.4) * cellSize,
      margin + (cy + 1.4) * cellSize,
      cellSize * 1.2,
      cellSize * 1.2,
    );
  };

  drawFinder(0, 0);
  drawFinder(cells - 4, 0);
  drawFinder(0, cells - 4);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inFinder =
        (r < 5 && c < 5) || (r < 5 && c >= cells - 5) || (r >= cells - 5 && c < 5);
      if (!inFinder && (r * 7 + c * 13) % 3 === 0) {
        ctx.fillRect(
          margin + c * cellSize + 1,
          margin + r * cellSize + 1,
          cellSize - 2,
          cellSize - 2,
        );
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLiveQrTexture(
  url: string,
  maxAnisotropy: number,
  onReady?: () => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFF4DE';
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.NearestFilter;

  QRCode.toCanvas(
    canvas,
    url,
    {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#121212',
        light: '#FFF4DE',
      },
    },
    () => {
      tex.needsUpdate = true;
      onReady?.();
    },
  );

  return tex;
}

export function createPhoneConceptScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, 512, 1024);

  // Header
  ctx.fillStyle = '#FFCA28';
  ctx.fillRect(0, 0, 512, 118);
  ctx.fillStyle = '#121212';
  ctx.font = '900 28px sans-serif';
  ctx.fillText('ONE CHEESE AWAY', 32, 68);
  ctx.font = 'bold 16px monospace';
  ctx.fillText('MASKAN · GULSHAN · OPEN NOW', 32, 96);

  // Hero card inside phone
  ctx.fillStyle = '#1E1E1E';
  ctx.fillRect(28, 148, 456, 260);
  ctx.fillStyle = '#FF9F1C';
  ctx.fillRect(28, 148, 456, 10);
  ctx.fillStyle = '#FFF4DE';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('CRAVING ANSWERED', 52, 218);
  ctx.fillText('IN 2 TAPS.', 52, 260);
  ctx.fillStyle = '#FFCA28';
  ctx.fillRect(52, 304, 240, 62);
  ctx.fillStyle = '#121212';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('ORDER NOW  →', 78, 343);

  // Menu items
  const items = [
    ['SIGNATURE DOUBLE MELT', 'PKR 1,450'],
    ['THE CHEESE DROP COMBO', 'PKR 1,890'],
    ['DOUBLE TROUBLE FOR 2', 'PKR 2,850'],
  ];
  items.forEach(([name, price], i) => {
    const y = 448 + i * 130;
    ctx.fillStyle = '#1B1B1B';
    ctx.fillRect(28, y, 456, 108);
    ctx.fillStyle = '#FFF4DE';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(name, 52, y + 46);
    ctx.fillStyle = '#FFCA28';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(price, 52, y + 82);
    ctx.fillStyle = '#004643';
    ctx.fillRect(364, y + 32, 96, 44);
    ctx.fillStyle = '#F0EDE5';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('+ ADD', 385, y + 60);
  });

  // Concept disclaimer footer
  ctx.fillStyle = '#004643';
  ctx.fillRect(28, 868, 456, 110);
  ctx.fillStyle = '#F0EDE5';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('PROPOSED UX CONCEPT', 52, 908);
  ctx.font = '15px sans-serif';
  ctx.fillText('Clear menu hierarchy · Instant WhatsApp/Web CTA', 52, 940);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
