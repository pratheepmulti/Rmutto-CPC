import * as THREE from 'three';

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Deep navy photovoltaic solar panel grid with metallic frames */
export function createSolarPanelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dce3eb';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 6;
  const padX = 10;
  const padY = 12;
  const cellW = (512 - padX * (cols + 1)) / cols;
  const cellH = (512 - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = padX + c * (cellW + padX);
      const y = padY + r * (cellH + padY);

      ctx.fillStyle = '#c5d1df';
      ctx.fillRect(x - 2, y - 2, cellW + 4, cellH + 4);

      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, '#162d59');
      grad.addColorStop(0.5, '#1e3f7a');
      grad.addColorStop(1, '#12264a');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, cellW, cellH);

      ctx.strokeStyle = 'rgba(186, 214, 255, 0.35)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const lx = x + (cellW / 4) * i;
        ctx.beginPath();
        ctx.moveTo(lx, y);
        ctx.lineTo(lx, y + cellH);
        ctx.stroke();
      }
      for (let j = 1; j < 3; j++) {
        const ly = y + (cellH / 3) * j;
        ctx.beginPath();
        ctx.moveTo(x, ly);
        ctx.lineTo(x + cellW, ly);
        ctx.stroke();
      }
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/** Lush manicured green campus lawn texture (no football lines or running track) */
export function createManicuredLawnTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#58bc56';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic diagonal mowed grass sheen
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(20,83,45,0.045)';
    ctx.fillRect(0, i * 32, 512, 32);
  }

  // Natural dappled grass texture flecks
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(167, 243, 140, 0.22)' : 'rgba(34, 120, 48, 0.16)';
    ctx.fillRect(x, y, 4, 4);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 2, 2);
}

/** Speckled Thai marble table surface texture (โต๊ะม้าหินอ่อน) */
export function createMarbleStoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#eae8e3';
  ctx.fillRect(0, 0, 256, 256);

  const chips = ['#cbd5e1', '#94a3b8', '#f8fafc', '#d6d3d1', '#64748b'];
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = chips[i % chips.length];
    const sz = 2 + (i % 4);
    ctx.fillRect(Math.random() * 256, Math.random() * 256, sz, sz);
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/** Multi-lane Vibhavadi Rangsit asphalt road with crisp lane markings */
export function createHighwayRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 3, 2);
  }

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 12, 512, 5);
  ctx.fillRect(0, 239, 512, 5);

  ctx.fillStyle = '#f1f5f9';
  for (const y of [86, 166]) {
    for (let x = 16; x < 512; x += 64) {
      ctx.fillRect(x, y, 32, 5);
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 6, 1);
}

/**
 * Authentic Black-Granite & Gold University Entrance Sign texture
 * faithfully modeled after the user's reference photo (w1200.jfif)
 */
export function createUniversitySignTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const makeCanvas = (isEmissive: boolean) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;

    if (isEmissive) {
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, 1024, 384);
    } else {
      // Polished dark black-granite stone tile background
      const grad = ctx.createLinearGradient(0, 0, 1024, 384);
      grad.addColorStop(0, '#14191e');
      grad.addColorStop(0.5, '#1e262d');
      grad.addColorStop(1, '#11161a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 384);

      // Subtle polished granite tile grid lines (as seen in w1200.jfif)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.lineWidth = 2;
      for (let x = 128; x < 1024; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 384);
        ctx.stroke();
      }
      for (let y = 96; y < 384; y += 96) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1024, y);
        ctx.stroke();
      }

      // Soft diagonal glossy reflection sheen
      const sheen = ctx.createLinearGradient(0, 0, 1024, 240);
      sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
      sheen.addColorStop(0.45, 'rgba(255,255,255,0.03)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, 1024, 384);
    }

    // Embossed gold typography matching w1200.jfif exactly
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const goldFill = isEmissive ? '#fde047' : '#e6b84c';
    const goldBright = isEmissive ? '#fef08a' : '#f3cc6c';

    if (!isEmissive) {
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 3;
    }

    ctx.fillStyle = goldBright;
    ctx.font = 'bold 54px Prompt, sans-serif';
    ctx.fillText('มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก', 512, 120);

    ctx.fillStyle = goldFill;
    ctx.font = 'bold 46px Prompt, sans-serif';
    ctx.fillText('วิทยาเขตจักรพงษภูวนารถ', 512, 198);

    ctx.fillStyle = goldFill;
    ctx.font = '600 26px Prompt, serif';
    ctx.fillText('RAJAMANGALA UNIVERSITY OF TECHNOLOGY TAWAN-OK', 512, 276);

    ctx.font = '600 25px Prompt, serif';
    ctx.fillText('CHAKRABONGSE BHUVANARTH CAMPUS', 512, 326);

    return canvas;
  };

  return {
    map: finalizeColorTexture(makeCanvas(false), maxAnisotropy),
    emissiveMap: finalizeColorTexture(makeCanvas(true), maxAnisotropy),
  };
}

/** Crisp Thai National Flag texture (1:1:2:1:1 proportions) */
export function createThaiFlagTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  const unit = canvas.height / 6;
  ctx.fillStyle = '#da291c';
  ctx.fillRect(0, 0, 360, unit);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, unit, 360, unit);
  ctx.fillStyle = '#241d4f';
  ctx.fillRect(0, unit * 2, 360, unit * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, unit * 4, 360, unit);
  ctx.fillStyle = '#da291c';
  ctx.fillRect(0, unit * 5, 360, unit);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/** Warm geometric courtyard tiles for the Monument Plaza */
export function createCourtyardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e7e2d8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#cbc3b4';
  ctx.lineWidth = 3;
  const step = 64;
  for (let x = 0; x <= 256; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 3, 3);
}

/** Soft warm radial halo texture for glowing streetlights at night */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 244, 198, 1)');
  grad.addColorStop(0.28, 'rgba(255, 212, 118, 0.72)');
  grad.addColorStop(0.65, 'rgba(255, 178, 66, 0.22)');
  grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Reusable soft ground contact shadow texture */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 14, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.14)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Crisp Thai architectural building wall lettering (e.g. "อาคารจักรพงษ์" or fascia university title) */
export function createBuildingSignTextTexture(
  text: string,
  maxAnisotropy: number,
  options?: {
    width?: number;
    height?: number;
    fontSize?: number;
    color?: string;
    shadow?: boolean;
  }
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = options?.width ?? 768;
  canvas.height = options?.height ?? 192;
  const ctx = canvas.getContext('2d')!;
  const fontSize = options?.fontSize ?? 84;
  const color = options?.color ?? '#111827';
  const withShadow = options?.shadow ?? false;

  const drawText = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.font = `700 ${fontSize}px "Prompt", "IBM Plex Sans Thai", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (withShadow) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillText(text, canvas.width / 2 + 2, canvas.height / 2 + 3, canvas.width - 36);
    }

    ctx.fillStyle = color;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1, canvas.width - 36);
  };

  drawText();
  const tex = finalizeColorTexture(canvas, maxAnisotropy);

  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      drawText();
      tex.needsUpdate = true;
    });
  }

  return tex;
}
