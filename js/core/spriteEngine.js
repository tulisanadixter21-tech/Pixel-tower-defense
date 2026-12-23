// High-Detail 48x48 Anime Pixel-Art Sprite Engine
// Renders recognizable 3/4-profile anime character sprites with shaded skin, expressive eyes,
// layered hairstyles, iconic outfits/accessories, weapons, and rarity auras.

const spriteCache = new Map();
const pngCache = new Map();
const shinyPngCache = new Map();
const SHINY_SPRITES = new Set([
  'rukia', 'rukia_1', 'rukia_2', 'uryu', 'uryu_1', 'uryu_2a', 'ichigo', 'ichigo_1', 'ichigo_2', 'byakuya', 'byakuya_1', 'aizen', 'aizen_1',
  'sakura', 'sakura_1', 'sakura_2', 'kakashi', 'kakashi_1', 'kakashi_2', 'naruto', 'naruto_1', 'sasuke', 'sasuke_1', 'sasuke_2_god', 'sasuke_2_secret', 'madara', 'madara_1',
  'nobara', 'nobara_1', 'yuji', 'yuji_1', 'yuji_2', 'megumi', 'megumi_1', 'megumi_2', 'gojo', 'gojo_1', 'sukuna', 'sukuna_1',
  'nami', 'nami_1a', 'nami_1b', 'zoro', 'zoro_1', 'zoro_2', 'luffy', 'luffy_1', 'law', 'law_1', 'kaido', 'kaido_1',
  'shinobu', 'shinobu_1', 'shinobu_2', 'zenitsu', 'zenitsu_1', 'zenitsu_2', 'tanjiro', 'tanjiro_1', 'tanjiro_2', 'rengoku', 'rengoku_1', 'yoriichi', 'yoriichi_1'
]);
const SHINY_HUES = {
  rukia: 194, uryu: 46, ichigo: 350, byakuya: 48, aizen: 274,
  sakura: 337, kakashi: 47, naruto: 42, sasuke: 224, madara: 42,
  nobara: 332, yuji: 8, megumi: 48, gojo: 192, sukuna: 2,
  nami: 45, zoro: 137, luffy: 46, law: 188, kaido: 25,
  shinobu: 290, zenitsu: 48, tanjiro: 22, rengoku: 27, yoriichi: 48
};

const AVAILABLE_PNGS = new Set([
  'rukia', 'rukia_2', 'uryu', 'ichigo', 'ichigo_2', 'byakuya', 'aizen',
  'sakura', 'kakashi', 'naruto', 'naruto_1', 'sasuke', 'madara',
  'nobara', 'yuji', 'megumi', 'gojo', 'sukuna',
  'nami', 'zoro', 'luffy', 'luffy_1', 'law', 'kaido',
  'shinobu', 'zenitsu', 'tanjiro', 'tanjiro_2', 'rengoku', 'yoriichi'
]);

function resolvePngKey(appearance) {
  if (!appearance) return null;
  if (appearance.evoFormId && AVAILABLE_PNGS.has(appearance.evoFormId)) {
    return appearance.evoFormId;
  }
  if (appearance.unitId && AVAILABLE_PNGS.has(appearance.unitId)) {
    return appearance.unitId;
  }
  return null;
}

function getOrLoadPng(key) {
  if (!key || typeof Image === 'undefined') return null;
  if (pngCache.has(key)) return pngCache.get(key);
  const img = new Image();
  img.src = `assets/sprites/characters/${key}.png`;
  pngCache.set(key, img);
  return img;
}

function getOrLoadShinyPng(key) {
  if (!key || !SHINY_SPRITES.has(key) || typeof Image === 'undefined') return null;
  if (shinyPngCache.has(key)) return shinyPngCache.get(key);
  const img = new Image();
  img.src = `assets/sprites/shiny/${key}.png`;
  shinyPngCache.set(key, img);
  return img;
}

// Preload all 30 character PNGs
if (typeof Image !== 'undefined') {
  for (const key of AVAILABLE_PNGS) {
    getOrLoadPng(key);
  }
}

function createOffscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas: c, ctx };
}

function px(ctx, x, y, color, w = 1, h = 1) {
  if (!color) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function darken(hex, amt = 0.25) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return '#0f172a';
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - amt)));
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - amt)));
  const b = Math.max(0, Math.round((n & 255) * (1 - amt)));
  return `rgb(${r},${g},${b})`;
}

function lighten(hex, amt = 0.25) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return '#ffffff';
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * amt));
  const g = Math.min(255, Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * amt));
  const b = Math.min(255, Math.round((n & 255) + (255 - (n & 255)) * amt));
  return `rgb(${r},${g},${b})`;
}

function rectOutline(ctx, x, y, w, h, fill, outline = '#090b12') {
  px(ctx, x - 1, y, outline, 1, h);
  px(ctx, x + w, y, outline, 1, h);
  px(ctx, x, y - 1, outline, w, 1);
  px(ctx, x, y + h, outline, w, 1);
  px(ctx, x, y, fill, w, h);
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b); const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  const l = (max + min) / 2;
  let s = 0;
  if (delta) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = (h * 60 + 360) % 360;
  }
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - chroma / 2;
  let rgb = [0, 0, 0];
  if (h < 60) rgb = [chroma, x, 0];
  else if (h < 120) rgb = [x, chroma, 0];
  else if (h < 180) rgb = [0, chroma, x];
  else if (h < 240) rgb = [0, x, chroma];
  else if (h < 300) rgb = [x, 0, chroma];
  else rgb = [chroma, 0, x];
  return rgb.map(channel => Math.round((channel + m) * 255));
}

function makeShinySprite(base, appearance, animState, frame, sourceMode) {
  const unitId = appearance?.unitId;
  const hue = SHINY_HUES[unitId] ?? 46;
  const accent = appearance?.rarityColor || '#fef08a';
  const key = `shiny:${unitId}:${appearance?.evoFormId || ''}:${hue}:${sourceMode}:${animState}:${frame}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const { canvas, ctx } = createOffscreen(base.width, base.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    if (pixels.data[i + 3] < 24) continue;
    const [oldHue, saturation, lightness] = rgbToHsl(pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]);
    if (saturation < 0.08) {
      // Keep deep outlines while warming whites and silver into the shiny palette.
      if (lightness > 0.58) {
        const warmth = Math.min(0.24, (lightness - 0.58) * 0.6);
        const [r, g, b] = hslToRgb(hue, 0.22, lightness);
        pixels.data[i] = Math.round(pixels.data[i] * (1 - warmth) + r * warmth);
        pixels.data[i + 1] = Math.round(pixels.data[i + 1] * (1 - warmth) + g * warmth);
        pixels.data[i + 2] = Math.round(pixels.data[i + 2] * (1 - warmth) + b * warmth);
      }
      continue;
    }
    const mixedHue = (oldHue * 0.28 + hue * 0.72) % 360;
    const [r, g, b] = hslToRgb(mixedHue, Math.min(1, saturation * 1.08), lightness);
    pixels.data[i] = r; pixels.data[i + 1] = g; pixels.data[i + 2] = b;
  }
  ctx.putImageData(pixels, 0, 0);

  // Four deterministic pixel glints give the shiny form a small animated sparkle.
  const scale = canvas.width / 64;
  const sparkle = frame % 2;
  ctx.fillStyle = '#fff7c2';
  const points = [[10 + sparkle * 3, 16], [49 - sparkle * 3, 21], [14, 48 - sparkle * 2], [48, 45 + sparkle * 2]]
    .map(([x, y]) => [Math.round(x * scale), Math.round(y * scale)]);
  for (const [x, y] of points) {
    px(ctx, x, y, accent, Math.max(1, Math.round(3 * scale)), 1);
    px(ctx, x + 1, y - 1, '#fff7c2', 1, Math.max(2, Math.round(3 * scale)));
  }
  spriteCache.set(key, canvas);
  return canvas;
}

// Detailed character sprite with an optional per-unit shiny palette.
export function getUnitSpriteCanvas(appearance, animState = 'idle', frame = 0) {
  if (!appearance?.shiny) return getBaseUnitSpriteCanvas(appearance, animState, frame);
  const shinyKey = appearance.evoFormId && SHINY_SPRITES.has(appearance.evoFormId)
    ? appearance.evoFormId
    : appearance.unitId;
  const shinyImage = getOrLoadShinyPng(shinyKey);
  if (shinyImage?.complete && shinyImage.naturalWidth > 0) {
    const key = `shiny-model:${shinyKey}:${animState}:${frame % 2}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const { canvas, ctx } = createOffscreen(64, 64);
    const scale = Math.min(64 / shinyImage.naturalWidth, 64 / shinyImage.naturalHeight);
    const width = Math.max(1, Math.round(shinyImage.naturalWidth * scale));
    const height = Math.max(1, Math.round(shinyImage.naturalHeight * scale));
    const bobY = animState === 'idle' && frame % 2 ? 1 : 0;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(shinyImage, Math.round((64 - width) / 2), Math.round((64 - height) / 2) + bobY, width, height);
    spriteCache.set(key, canvas);
    return canvas;
  }
  const baseAppearance = { ...appearance, shiny: false };
  const base = getBaseUnitSpriteCanvas(baseAppearance, animState, frame);
  const pngKey = resolvePngKey(appearance);
  const pngImage = pngKey ? getOrLoadPng(pngKey) : null;
  const sourceMode = pngImage?.complete && pngImage.naturalWidth > 0 ? 'png' : 'procedural';
  return makeShinySprite(base, appearance, animState, frame, sourceMode);
}

function getBaseUnitSpriteCanvas(appearance, animState = 'idle', frame = 0) {
  const pngKey = resolvePngKey(appearance);
  const pngImg = pngKey ? getOrLoadPng(pngKey) : null;
  if (pngImg && pngImg.complete && pngImg.naturalWidth > 0) {
    const cKey = `png:${pngKey}:${animState}:${frame}`;
    if (spriteCache.has(cKey)) return spriteCache.get(cKey);
    const { canvas, ctx } = createOffscreen(64, 64);
    const bobY = animState === 'idle' ? (frame % 2 === 1 ? 1 : 0) : 0;
    const lungeX = animState === 'attack' ? (frame === 1 ? 3 : frame === 2 ? 2 : -1) : 0;
    ctx.drawImage(pngImg, lungeX, bobY, 64, 64);
    if (animState === 'ability') {
      ctx.strokeStyle = appearance?.accent || '#fef08a';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, 60, 60);
    }
    spriteCache.set(cKey, canvas);
    return canvas;
  }

  const key = `u48:${JSON.stringify(appearance)}:${animState}:${frame}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const { canvas, ctx } = createOffscreen(48, 48);
  const a = {
    skin: '#f6d0b1',
    hair: '#f97316',
    hairStyle: 'spiky',
    outfit: '#1e293b',
    outfit2: '#0f172a',
    accent: '#38bdf8',
    eye: '#111827',
    eyeStyle: 'normal',
    weapon: 'katana',
    weaponColor: '#e2e8f0',
    aura: null,
    auraStyle: 'none',
    back: 'none',
    hat: 'none',
    mask: 'none',
    outfitStyle: 'normal',
    ...appearance
  };

  const skinDark = darken(a.skin, 0.18);
  const hairDark = darken(a.hair, 0.25);
  const hairLight = lighten(a.hair, 0.25);
  const outfitDark = darken(a.outfit, 0.28);

  const bobY = animState === 'idle' ? (frame % 2 === 1 ? 1 : 0) : 0;
  const lungeX = animState === 'attack' ? (frame === 1 ? 3 : frame === 2 ? 2 : -1) : 0;
  const atkPhase = animState === 'attack' ? frame : animState === 'ability' ? 2 : 0;
  const ox = lungeX;
  const oy = bobY;

  // 1. Aura Layer (soft glowing pixel particles & pillars)
  if (a.aura && a.auraStyle !== 'none') {
    const p = (frame + (animState === 'ability' ? 1 : 0)) % 2;
    ctx.globalAlpha = animState === 'ability' ? 0.92 : 0.65;
    if (a.auraStyle === 'celestial' || a.auraStyle === 'sun') {
      px(ctx, 5, 10 + p * 2, a.aura, 3, 28);
      px(ctx, 40, 10 + (1 - p) * 2, a.aura, 3, 28);
      px(ctx, 10, 4 + p, '#ffffff', 28, 2);
      px(ctx, 8, 41, a.aura, 32, 3);
      px(ctx, 3 + p, 18, '#fef08a', 2, 2);
      px(ctx, 43 - p, 14, '#38bdf8', 2, 2);
    } else if (a.auraStyle === 'flame') {
      px(ctx, 7, 14 + p * 2, a.aura, 3, 24);
      px(ctx, 38, 12 + (1 - p) * 2, a.aura, 3, 24);
      px(ctx, 11, 40, '#ef4444', 26, 3);
      px(ctx, 9, 8 + p, '#fde047', 2, 4);
      px(ctx, 37, 9 - p, '#fde047', 2, 4);
    } else if (a.auraStyle === 'lightning') {
      px(ctx, 6, 10 + p * 3, '#fde047', 2, 10);
      px(ctx, 8, 18 + p * 2, a.aura, 2, 12);
      px(ctx, 40, 12 - p * 3, '#fde047', 2, 10);
      px(ctx, 10, 41, '#fde047', 28, 2);
    } else if (a.auraStyle === 'petal') {
      px(ctx, 6 + p * 2, 10, '#f472b6', 3, 3);
      px(ctx, 39 - p * 2, 14, '#fbcfe8', 3, 3);
      px(ctx, 8, 28 - p * 2, '#f472b6', 3, 3);
      px(ctx, 37, 32 + p * 2, '#f9a8d4', 3, 3);
    } else if (a.auraStyle === 'cursed' || a.auraStyle === 'shadow') {
      px(ctx, 7, 11 + p * 2, a.aura, 3, 26);
      px(ctx, 38, 11 + (1 - p) * 2, a.aura, 3, 26);
      px(ctx, 10, 39, '#09090b', 28, 4);
    } else {
      px(ctx, 8, 14 + p * 2, a.aura, 2, 20);
      px(ctx, 38, 14 + (1 - p) * 2, a.aura, 2, 20);
    }
    ctx.globalAlpha = 1;
  }

  // 2. Back Accessories (Wings, Susanoo Ribs, Halo, Clouds, Cloak, Extra Blades)
  if (a.back === 'cloak') {
    rectOutline(ctx, 12 + ox, 25 + oy, 24, 17, a.outfit2);
    px(ctx, 14 + ox, 26 + oy, a.accent, 2, 14);
  } else if (a.back === 'wings') {
    px(ctx, 4 + ox, 16 + oy, a.accent, 8, 14);
    px(ctx, 36 + ox, 16 + oy, a.accent, 8, 14);
    px(ctx, 6 + ox, 13 + oy, '#ffffff', 5, 6);
    px(ctx, 37 + ox, 13 + oy, '#ffffff', 5, 6);
  } else if (a.back === 'susanoo') {
    px(ctx, 7 + ox, 12 + oy, a.accent, 3, 26);
    px(ctx, 38 + ox, 12 + oy, a.accent, 3, 26);
    px(ctx, 10 + ox, 10 + oy, a.accent, 28, 3);
    px(ctx, 9 + ox, 22 + oy, a.accent, 4, 3);
    px(ctx, 35 + ox, 22 + oy, a.accent, 4, 3);
  } else if (a.back === 'halo') {
    px(ctx, 16 + ox, 3 + oy, '#fef08a', 16, 2);
    px(ctx, 14 + ox, 5 + oy, '#f59e0b', 2, 4);
    px(ctx, 32 + ox, 5 + oy, '#f59e0b', 2, 4);
  } else if (a.back === 'clouds') {
    px(ctx, 7 + ox, 18 + oy, '#f8fafc', 7, 8);
    px(ctx, 34 + ox, 18 + oy, '#f8fafc', 7, 8);
    px(ctx, 12 + ox, 14 + oy, '#e2e8f0', 24, 4);
  } else if (a.back === 'blades') {
    px(ctx, 9 + ox, 13 + oy, '#cbd5e1', 2, 19);
    px(ctx, 37 + ox, 13 + oy, '#cbd5e1', 2, 19);
    px(ctx, 6 + ox, 18 + oy, '#94a3b8', 2, 14);
    px(ctx, 40 + ox, 18 + oy, '#94a3b8', 2, 14);
  }

  // 3. Back Hair Layer (for long/ponytail/horned hair)
  if (a.hairStyle === 'long' || a.hairStyle === 'horned') {
    rectOutline(ctx, 13 + ox, 12 + oy, 22, 18, hairDark);
  } else if (a.hairStyle === 'ponytail') {
    rectOutline(ctx, 9 + ox, 12 + oy, 7, 15, hairDark);
  }

  // 4. Lower Body / Legs
  rectOutline(ctx, 16 + ox, 37 + oy, 6, 7, a.outfit2);
  rectOutline(ctx, 26 + ox, 37 + oy, 6, 7, a.outfit2);
  px(ctx, 16 + ox, 42 + oy, '#090b12', 7, 2);
  px(ctx, 25 + ox, 42 + oy, '#090b12', 7, 2);

  // 5. Torso & Iconic Outfit Details
  rectOutline(ctx, 15 + ox, 25 + oy, 18, 12, a.outfit);
  px(ctx, 15 + ox, 25 + oy, outfitDark, 4, 12); // left-side shading for 3/4 depth
  px(ctx, 21 + ox, 25 + oy, a.accent, 6, 5); // collar / inner shirt / chest sash
  px(ctx, 15 + ox, 34 + oy, a.outfit2, 18, 3); // belt / waist sash

  if (a.outfitStyle === 'checkered') {
    px(ctx, 16 + ox, 27 + oy, '#111827', 3, 3);
    px(ctx, 22 + ox, 27 + oy, '#111827', 3, 3);
    px(ctx, 28 + ox, 27 + oy, '#111827', 3, 3);
    px(ctx, 19 + ox, 30 + oy, '#111827', 3, 3);
    px(ctx, 25 + ox, 30 + oy, '#111827', 3, 3);
  } else if (a.outfitStyle === 'scarf') {
    rectOutline(ctx, 14 + ox, 23 + oy, 20, 4, a.accent);
  } else if (a.outfitStyle === 'armor') {
    rectOutline(ctx, 12 + ox, 24 + oy, 5, 6, a.accent);
    rectOutline(ctx, 31 + ox, 24 + oy, 5, 6, a.accent);
  }

  // 6. Arms
  const armY = atkPhase > 0 ? 23 + oy : 26 + oy;
  rectOutline(ctx, 11 + ox, 26 + oy, 4, 8, a.outfit);
  px(ctx, 11 + ox, 33 + oy, a.skin, 4, 2);
  rectOutline(ctx, 33 + ox, armY, 4, 8, a.outfit);
  px(ctx, 33 + ox, armY + 7, a.skin, 4, 2);

  // 7. Neck & 3/4 Anime Head
  px(ctx, 21 + ox, 22 + oy, skinDark, 6, 3);
  rectOutline(ctx, 16 + ox, 10 + oy, 16, 13, a.skin);
  px(ctx, 16 + ox, 10 + oy, skinDark, 3, 13); // left jaw shadow
  px(ctx, 18 + ox, 22 + oy, skinDark, 12, 1); // chin contour

  // 8. Facial Marks / Masks
  if (a.mask === 'hollow') {
    px(ctx, 16 + ox, 10 + oy, '#f8fafc', 8, 10);
    px(ctx, 18 + ox, 12 + oy, '#dc2626', 2, 6);
    px(ctx, 16 + ox, 19 + oy, '#111827', 6, 2);
  } else if (a.mask === 'ninja') {
    px(ctx, 16 + ox, 18 + oy, a.outfit2, 16, 5);
  } else if (a.mask === 'tattoo') {
    px(ctx, 17 + ox, 14 + oy, '#111827', 2, 4);
    px(ctx, 29 + ox, 14 + oy, '#111827', 2, 4);
    px(ctx, 22 + ox, 12 + oy, '#111827', 4, 2);
  } else if (a.mask === 'scar') {
    px(ctx, 18 + ox, 11 + oy, '#b91c1c', 3, 3);
  } else if (a.mask === 'whiskers') {
    px(ctx, 17 + ox, 18 + oy, '#9a3412', 2, 1);
    px(ctx, 17 + ox, 20 + oy, '#9a3412', 2, 1);
    px(ctx, 29 + ox, 18 + oy, '#9a3412', 2, 1);
    px(ctx, 29 + ox, 20 + oy, '#9a3412', 2, 1);
  }

  // 9. Expressive Anime Eyes (3/4 shifted right)
  if (a.eyeStyle === 'blindfold') {
    px(ctx, 16 + ox, 14 + oy, '#09090b', 16, 5);
    px(ctx, 17 + ox, 15 + oy, '#1e293b', 14, 1);
  } else if (a.eyeStyle === 'sixeyes') {
    px(ctx, 19 + ox, 15 + oy, '#ffffff', 4, 3);
    px(ctx, 26 + ox, 15 + oy, '#ffffff', 4, 3);
    px(ctx, 20 + ox, 15 + oy, '#38bdf8', 3, 3);
    px(ctx, 27 + ox, 15 + oy, '#38bdf8', 3, 3);
    px(ctx, 21 + ox, 15 + oy, '#ffffff', 1, 1);
    px(ctx, 28 + ox, 15 + oy, '#ffffff', 1, 1);
  } else if (a.eyeStyle === 'sharingan') {
    px(ctx, 19 + ox, 15 + oy, '#ffffff', 4, 3);
    px(ctx, 26 + ox, 15 + oy, '#ffffff', 4, 3);
    px(ctx, 20 + ox, 15 + oy, '#ef4444', 3, 3);
    px(ctx, 27 + ox, 15 + oy, '#ef4444', 3, 3);
    px(ctx, 21 + ox, 16 + oy, '#09090b', 1, 1);
    px(ctx, 28 + ox, 16 + oy, '#09090b', 1, 1);
  } else if (a.eyeStyle === 'glow') {
    px(ctx, 19 + ox, 15 + oy, a.accent, 4, 3);
    px(ctx, 26 + ox, 15 + oy, a.accent, 4, 3);
    px(ctx, 20 + ox, 16 + oy, '#ffffff', 2, 1);
    px(ctx, 27 + ox, 16 + oy, '#ffffff', 2, 1);
  } else {
    px(ctx, 19 + ox, 15 + oy, '#ffffff', 4, 3);
    px(ctx, 26 + ox, 15 + oy, '#ffffff', 4, 3);
    px(ctx, 20 + ox, 15 + oy, a.eye, 2, 3);
    px(ctx, 27 + ox, 15 + oy, a.eye, 2, 3);
    px(ctx, 20 + ox, 15 + oy, '#ffffff', 1, 1);
    px(ctx, 27 + ox, 15 + oy, '#ffffff', 1, 1);
  }

  // 10. Layered Anime Hair & Hats
  if (a.hat === 'strawhat') {
    rectOutline(ctx, 11 + ox, 9 + oy, 26, 3, '#eab308');
    rectOutline(ctx, 15 + ox, 5 + oy, 18, 4, '#eab308');
    px(ctx, 15 + ox, 7 + oy, '#ef4444', 18, 2);
    px(ctx, 16 + ox, 12 + oy, '#111827', 16, 2);
  } else if (a.hat === 'spotted') {
    rectOutline(ctx, 14 + ox, 6 + oy, 20, 6, '#f8fafc');
    px(ctx, 17 + ox, 8 + oy, '#111827', 3, 2);
    px(ctx, 24 + ox, 9 + oy, '#111827', 3, 2);
    px(ctx, 29 + ox, 7 + oy, '#111827', 3, 2);
  } else {
    // Base hair crown + bangs
    rectOutline(ctx, 15 + ox, 7 + oy, 18, 6, a.hair);
    px(ctx, 17 + ox, 8 + oy, hairLight, 12, 2);
    px(ctx, 17 + ox, 13 + oy, a.hair, 3, 3); // bangs
    px(ctx, 23 + ox, 13 + oy, a.hair, 3, 2);
    px(ctx, 28 + ox, 13 + oy, a.hair, 3, 3);

    if (a.hairStyle === 'spiky' || a.hairStyle === 'flame') {
      px(ctx, 12 + ox, 6 + oy, a.hair, 4, 5);
      px(ctx, 19 + ox, 4 + oy, a.hair, 5, 4);
      px(ctx, 27 + ox, 5 + oy, a.hair, 6, 4);
      px(ctx, 32 + ox, 8 + oy, a.hair, 3, 5);
      if (a.hairStyle === 'flame') {
        px(ctx, 18 + ox, 3 + oy, '#ef4444', 3, 2);
        px(ctx, 27 + ox, 4 + oy, '#ef4444', 3, 2);
      }
    } else if (a.hairStyle === 'bob') {
      px(ctx, 14 + ox, 10 + oy, a.hair, 3, 12);
      px(ctx, 31 + ox, 10 + oy, a.hair, 3, 12);
    } else if (a.hairStyle === 'bandana') {
      rectOutline(ctx, 15 + ox, 9 + oy, 18, 4, a.accent);
      px(ctx, 14 + ox, 6 + oy, a.hair, 20, 3);
    } else if (a.hairStyle === 'horned') {
      rectOutline(ctx, 13 + ox, 3 + oy, 4, 6, '#e2e8f0');
      rectOutline(ctx, 31 + ox, 3 + oy, 4, 6, '#e2e8f0');
    }

    if (a.hat === 'headband') {
      px(ctx, 15 + ox, 11 + oy, '#334155', 18, 3);
      px(ctx, 20 + ox, 11 + oy, '#cbd5e1', 8, 2);
    }
  }

  // 11. Weapons & Slash Effects
  if (a.weapon === 'katana' || a.weapon === 'dual_sword') {
    if (atkPhase === 0) {
      rectOutline(ctx, 36 + ox, 12 + oy, 2, 18, a.weaponColor);
      px(ctx, 34 + ox, 28 + oy, '#fbbf24', 6, 2);
    } else {
      rectOutline(ctx, 35 + ox, 24 + oy, 11, 2, a.weaponColor);
      px(ctx, 41 + ox, 17 + oy, a.accent, 4, 14);
    }
    if (a.weapon === 'dual_sword') {
      rectOutline(ctx, 9 + ox, 14 + oy, 2, 15, a.weaponColor);
    }
  } else if (a.weapon === 'bow') {
    px(ctx, 36 + ox, 13 + oy, a.accent, 3, 19);
    px(ctx, 34 + ox, 15 + oy, '#e2e8f0', 1, 15);
    if (atkPhase > 0) px(ctx, 36 + ox, 22 + oy, a.accent, 9, 2);
  } else if (a.weapon === 'staff') {
    px(ctx, 36 + ox, 11 + oy, '#a16207', 2, 28);
    rectOutline(ctx, 34 + ox, 7 + oy, 6, 6, a.accent);
  } else if (a.weapon === 'hammer') {
    px(ctx, 36 + ox, 17 + oy, '#78350f', 2, 15);
    rectOutline(ctx, 34 + ox, 12 + oy, 8, 6, '#94a3b8');
  } else if (a.weapon === 'fan') {
    rectOutline(ctx, 35 + ox, 13 + oy, 8, 12, '#7c3aed');
    px(ctx, 38 + ox, 25 + oy, '#cbd5e1', 2, 9);
  } else if (a.weapon === 'club') {
    rectOutline(ctx, 35 + ox, 10 + oy, 5, 21, '#334155');
    px(ctx, 36 + ox, 12 + oy, '#94a3b8', 3, 3);
    px(ctx, 36 + ox, 19 + oy, '#94a3b8', 3, 3);
  } else if (a.weapon === 'orb' || a.weapon === 'fist') {
    if (atkPhase > 0 || animState === 'ability') {
      rectOutline(ctx, 35 + ox, 20 + oy, 7, 7, a.accent);
      px(ctx, 37 + ox, 22 + oy, '#ffffff', 3, 3);
    }
  }

  if (animState === 'ability') {
    ctx.strokeStyle = a.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 44, 44);
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export function getEnemySpriteCanvas(enemySpec, frame = 0) {
  const size = enemySpec.isBoss ? 32 : 24;
  const key = `e:${enemySpec.id}:${frame}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const { canvas, ctx } = createOffscreen(size, size);
  const bob = frame % 2 === 1 ? 1 : 0;
  const primary = enemySpec.color || '#ef4444';
  const secondary = enemySpec.color2 || '#1f2937';
  const eyeColor = enemySpec.eyeColor || '#fde047';

  if (enemySpec.isBoss) {
    if (enemySpec.aura) {
      px(ctx, 3, 3 + bob, enemySpec.aura, 26, 26);
      px(ctx, 5, 5 + bob, '#0b0e18', 22, 22);
    }
    px(ctx, 7, 2 + bob, eyeColor, 3, 5);
    px(ctx, 22, 2 + bob, eyeColor, 3, 5);
    rectOutline(ctx, 7, 7 + bob, 18, 17, secondary);
    px(ctx, 9, 14 + bob, primary, 14, 9);
    rectOutline(ctx, 10, 6 + bob, 12, 9, primary);
    px(ctx, 12, 9 + bob, eyeColor, 3, 2);
    px(ctx, 17, 9 + bob, eyeColor, 3, 2);
    px(ctx, 3, 9 + bob, primary, 3, 12);
    px(ctx, 26, 9 + bob, primary, 3, 12);
    px(ctx, 9, 25, secondary, 5, 4);
    px(ctx, 18, 25, secondary, 5, 4);
  } else {
    const kind = enemySpec.kind || 'grunt';
    if (kind === 'hollow' || kind === 'curse') {
      rectOutline(ctx, 7, 5 + bob, 10, 13, secondary);
      px(ctx, 8, 5 + bob, primary, 8, 5);
      px(ctx, 9, 7 + bob, eyeColor, 2, 2);
      px(ctx, 13, 7 + bob, eyeColor, 2, 2);
      px(ctx, 8, 18 + bob, secondary, 3, 3);
      px(ctx, 13, 18 + bob, secondary, 3, 3);
    } else if (kind === 'fast' || kind === 'ninja') {
      rectOutline(ctx, 8, 7 + bob, 8, 10, secondary);
      px(ctx, 8, 4 + bob, primary, 8, 4);
      px(ctx, 6, 8 + bob, primary, 3, 2);
      px(ctx, 10, 6 + bob, eyeColor, 2, 1);
      px(ctx, 13, 6 + bob, eyeColor, 2, 1);
      px(ctx, 8, 17 + (1 - bob), secondary, 3, 3);
      px(ctx, 13, 17 + bob, secondary, 3, 3);
    } else if (kind === 'tank' || kind === 'armored') {
      rectOutline(ctx, 5, 5 + bob, 14, 15, secondary);
      px(ctx, 6, 6 + bob, primary, 12, 4);
      px(ctx, 7, 11 + bob, primary, 10, 5);
      px(ctx, 9, 8 + bob, eyeColor, 2, 2);
      px(ctx, 13, 8 + bob, eyeColor, 2, 2);
      px(ctx, 6, 20, '#0f172a', 4, 2);
      px(ctx, 14, 20, '#0f172a', 4, 2);
    } else {
      rectOutline(ctx, 7, 6 + bob, 10, 12, primary);
      px(ctx, 8, 12 + bob, secondary, 8, 6);
      px(ctx, 9, 8 + bob, eyeColor, 2, 2);
      px(ctx, 13, 8 + bob, eyeColor, 2, 2);
      px(ctx, 8, 18 + bob, secondary, 3, 3);
      px(ctx, 13, 18 + bob, secondary, 3, 3);
    }
  }

  // Small signature props and silhouettes distinguish every enemy in the
  // same pixel-art language as the playable roster.
  const id = enemySpec.id;
  if (enemySpec.isBoss) {
    if (id === 'boss_ulquiorra') {
      px(ctx, 1, 8 + bob, '#cbd5e1', 6, 3); px(ctx, 25, 8 + bob, '#cbd5e1', 6, 3);
      px(ctx, 0, 6 + bob, '#f8fafc', 8, 2); px(ctx, 24, 6 + bob, '#f8fafc', 8, 2);
      px(ctx, 11, 11 + bob, '#0f172a', 2, 2); px(ctx, 19, 11 + bob, '#0f172a', 2, 2);
      px(ctx, 15, 13 + bob, '#22c55e', 2, 5);
    } else if (id === 'boss_pain') {
      px(ctx, 8, 4 + bob, '#fb923c', 16, 3); px(ctx, 10, 8 + bob, '#c084fc', 3, 2); px(ctx, 19, 8 + bob, '#c084fc', 3, 2);
      px(ctx, 12, 13 + bob, '#0f172a', 2, 2); px(ctx, 18, 13 + bob, '#0f172a', 2, 2);
      px(ctx, 14, 18 + bob, '#cbd5e1', 4, 2);
    } else if (id === 'boss_mahito') {
      px(ctx, 8, 5 + bob, '#93c5fd', 4, 2); px(ctx, 20, 5 + bob, '#93c5fd', 4, 2);
      px(ctx, 10, 11 + bob, '#1e1b4b', 2, 7); px(ctx, 20, 11 + bob, '#1e1b4b', 2, 7);
      px(ctx, 13, 17 + bob, '#f43f5e', 2, 2); px(ctx, 17, 17 + bob, '#f43f5e', 2, 2);
      px(ctx, 1, 19 + bob, primary, 6, 2); px(ctx, 25, 19 + bob, primary, 6, 2);
    } else if (id === 'boss_doffy') {
      px(ctx, 1, 7 + bob, '#fb7185', 7, 4); px(ctx, 24, 7 + bob, '#fb7185', 7, 4);
      px(ctx, 11, 9 + bob, '#111827', 10, 3); px(ctx, 12, 10 + bob, '#facc15', 3, 1); px(ctx, 18, 10 + bob, '#facc15', 3, 1);
      px(ctx, 5, 23, '#fb7185', 4, 5); px(ctx, 23, 23, '#fb7185', 4, 5);
      px(ctx, 3, 27, '#fef08a', 5, 1); px(ctx, 24, 27, '#fef08a', 5, 1);
    } else if (id === 'boss_akaza') {
      for (let stripe = 0; stripe < 3; stripe++) {
        px(ctx, 9 + stripe * 5, 4 + bob, '#38bdf8', 2, 4);
        px(ctx, 8 + stripe * 5, 20 + bob, '#38bdf8', 3, 4);
      }
      px(ctx, 12, 10 + bob, '#0f172a', 8, 2); px(ctx, 14, 15 + bob, '#fef08a', 4, 2);
      px(ctx, 2, 14 + bob, '#38bdf8', 4, 2); px(ctx, 26, 14 + bob, '#38bdf8', 4, 2);
    } else if (id === 'raid_boss_aizen') {
      px(ctx, 6, 4 + bob, '#ffffff', 20, 3); px(ctx, 8, 3 + bob, '#c084fc', 3, 3); px(ctx, 21, 3 + bob, '#c084fc', 3, 3);
      px(ctx, 13, 16 + bob, '#2dd4bf', 6, 6); px(ctx, 15, 18 + bob, '#ffffff', 2, 2);
      px(ctx, 1, 11 + bob, '#c084fc', 5, 2); px(ctx, 26, 11 + bob, '#c084fc', 5, 2);
    } else if (id === 'raid_boss_madara') {
      px(ctx, 4, 5 + bob, '#09090b', 7, 8); px(ctx, 21, 5 + bob, '#09090b', 7, 8);
      px(ctx, 8, 12 + bob, '#c084fc', 3, 2); px(ctx, 21, 12 + bob, '#c084fc', 3, 2);
      px(ctx, 5, 20 + bob, '#991b1b', 6, 5); px(ctx, 21, 20 + bob, '#991b1b', 6, 5);
      px(ctx, 2, 4 + bob, '#fef08a', 3, 3); px(ctx, 27, 4 + bob, '#fef08a', 3, 3);
    } else if (id === 'raid_boss_sukuna') {
      px(ctx, 8, 5 + bob, '#fb7185', 16, 4); px(ctx, 10, 11 + bob, '#ef4444', 3, 2); px(ctx, 19, 11 + bob, '#ef4444', 3, 2);
      px(ctx, 13, 15 + bob, '#ef4444', 2, 5); px(ctx, 17, 15 + bob, '#ef4444', 2, 5);
      px(ctx, 4, 11 + bob, '#dc2626', 3, 6); px(ctx, 25, 11 + bob, '#dc2626', 3, 6);
    } else if (id === 'raid_boss_kaido') {
      px(ctx, 4, 2 + bob, '#f97316', 4, 8); px(ctx, 24, 2 + bob, '#f97316', 4, 8);
      px(ctx, 7, 5 + bob, '#38bdf8', 18, 3); px(ctx, 10, 12 + bob, '#facc15', 3, 2); px(ctx, 19, 12 + bob, '#facc15', 3, 2);
      px(ctx, 1, 18 + bob, '#06b6d4', 6, 2); px(ctx, 25, 18 + bob, '#06b6d4', 6, 2);
    } else {
      px(ctx, 9, 4 + bob, primary, 14, 3);
    }
  } else if (id === 'hollow_grunt' || id === 'hollow_runner' || id === 'menos_tank') {
    px(ctx, 9, 9 + bob, '#f8fafc', 8, 2); px(ctx, 11, 11 + bob, '#0f172a', 2, 2); px(ctx, 14, 11 + bob, '#0f172a', 2, 2);
    px(ctx, 12, 14 + bob, '#f8fafc', 4, 1);
    if (id === 'menos_tank') {
      px(ctx, 10, 0, '#f8fafc', 3, 7); px(ctx, 15, 0, '#f8fafc', 3, 7); px(ctx, 7, 21, secondary, 10, 3);
    } else if (id === 'hollow_runner') {
      px(ctx, 4, 6 + bob, '#94a3b8', 4, 2); px(ctx, 16, 6 + bob, '#94a3b8', 4, 2);
    }
  } else if (id === 'rogue_genin') {
    px(ctx, 6, 5 + bob, '#0f172a', 13, 3); px(ctx, 9, 6 + bob, '#cbd5e1', 8, 1);
    px(ctx, 18, 10 + bob, '#cbd5e1', 2, 8); px(ctx, 17, 17 + bob, '#f8fafc', 4, 2);
  } else if (id === 'white_zetsu') {
    px(ctx, 4, 7 + bob, '#4ade80', 5, 3); px(ctx, 16, 7 + bob, '#4ade80', 5, 3);
    px(ctx, 8, 11 + bob, '#ffffff', 8, 4); px(ctx, 10, 12 + bob, '#111827', 2, 1); px(ctx, 14, 12 + bob, '#111827', 2, 1);
    px(ctx, 1, 3 + bob, '#4ade80', 5, 3); px(ctx, 19, 3 + bob, '#4ade80', 5, 3);
  } else if (id === 'susanoo_guard' || id === 'upper_armored') {
    px(ctx, 5, 4 + bob, '#cbd5e1', 14, 3); px(ctx, 9, 2 + bob, primary, 6, 3);
    px(ctx, 6, 10 + bob, '#fef08a', 3, 2); px(ctx, 15, 10 + bob, '#fef08a', 3, 2);
    px(ctx, 6, 15 + bob, primary, 12, 5); px(ctx, 8, 17 + bob, secondary, 2, 3); px(ctx, 14, 17 + bob, secondary, 2, 3);
    px(ctx, 2, 5 + bob, '#cbd5e1', 3, 4); px(ctx, 19, 5 + bob, '#cbd5e1', 3, 4);
  } else if (id === 'curse_fly' || id === 'curse_hound' || id === 'lower_demon' || id === 'finger_bearer') {
    if (id === 'curse_fly') {
      px(ctx, 1, 7 + bob, '#c4b5fd', 6, 3); px(ctx, 17, 7 + bob, '#c4b5fd', 6, 3);
      px(ctx, 8, 11 + bob, '#fb7185', 2, 2); px(ctx, 14, 11 + bob, '#fb7185', 2, 2);
      px(ctx, 6, 19 + bob, '#7c3aed', 2, 4); px(ctx, 18, 19 + bob, '#7c3aed', 2, 4);
    } else if (id === 'finger_bearer') {
      px(ctx, 2, 10 + bob, primary, 5, 3); px(ctx, 18, 10 + bob, primary, 5, 3);
      px(ctx, 1, 7 + bob, '#fef08a', 3, 2); px(ctx, 21, 7 + bob, '#fef08a', 3, 2);
      px(ctx, 4, 18 + bob, primary, 3, 4); px(ctx, 18, 18 + bob, primary, 3, 4);
    } else {
      px(ctx, 6, 4 + bob, primary, 3, 5); px(ctx, 16, 4 + bob, primary, 3, 5);
      px(ctx, 9, 12 + bob, '#fef08a', 2, 2); px(ctx, 14, 12 + bob, '#fef08a', 2, 2);
      if (id === 'curse_hound') { px(ctx, 6, 17 + bob, '#f8fafc', 3, 4); px(ctx, 16, 17 + bob, '#f8fafc', 3, 4); }
    }
  } else if (id === 'marine_seaman' || id === 'cp_assassin' || id === 'pacifista') {
    if (id === 'marine_seaman') {
      px(ctx, 6, 4 + bob, '#1d4ed8', 13, 3); px(ctx, 8, 3 + bob, '#f8fafc', 9, 2); px(ctx, 12, 6 + bob, '#facc15', 4, 2);
      px(ctx, 19, 11 + bob, '#cbd5e1', 2, 9);
    } else if (id === 'cp_assassin') {
      px(ctx, 6, 5 + bob, '#f8fafc', 13, 4); px(ctx, 8, 10 + bob, '#111827', 9, 3);
      px(ctx, 11, 14 + bob, '#f8fafc', 4, 5); px(ctx, 4, 19 + bob, secondary, 15, 2);
    } else {
      px(ctx, 5, 5 + bob, '#334155', 15, 4); px(ctx, 7, 9 + bob, '#38bdf8', 11, 3);
      px(ctx, 9, 14 + bob, '#0f172a', 8, 6); px(ctx, 12, 16 + bob, '#ef4444', 3, 3);
      px(ctx, 2, 10 + bob, '#cbd5e1', 3, 8); px(ctx, 20, 10 + bob, '#cbd5e1', 3, 8);
    }
  } else if (id === 'spider_demon') {
    for (let leg = 0; leg < 3; leg++) {
      px(ctx, 1 + leg * 2, 13 + bob, '#c084fc', 4, 1); px(ctx, 17 + leg * 2, 13 + bob, '#c084fc', 4, 1);
      px(ctx, 1 + leg * 2, 14 + bob, '#c084fc', 1, 5); px(ctx, 20 + leg, 14 + bob, '#c084fc', 1, 5);
    }
    px(ctx, 7, 2 + bob, '#f8fafc', 3, 2); px(ctx, 15, 2 + bob, '#f8fafc', 3, 2);
    px(ctx, 10, 8 + bob, '#fb7185', 2, 2); px(ctx, 14, 8 + bob, '#fb7185', 2, 2);
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export function getMaterialIconCanvas(matColor = '#38bdf8', shape = 'crystal') {
  const key = `m:${matColor}:${shape}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const { canvas, ctx } = createOffscreen(16, 16);
  if (shape === 'crystal') {
    px(ctx, 7, 2, '#ffffff', 2, 2);
    px(ctx, 5, 4, matColor, 6, 8);
    px(ctx, 6, 3, matColor, 4, 10);
    px(ctx, 7, 5, '#ffffff', 1, 5);
  } else if (shape === 'core') {
    rectOutline(ctx, 4, 4, 8, 8, matColor);
    px(ctx, 6, 6, '#ffffff', 4, 4);
  } else if (shape === 'scroll') {
    rectOutline(ctx, 4, 3, 8, 10, '#fde68a');
    px(ctx, 3, 3, matColor, 10, 2);
    px(ctx, 3, 11, matColor, 10, 2);
    px(ctx, 6, 6, '#78350f', 4, 1);
    px(ctx, 6, 8, '#78350f', 4, 1);
  } else if (shape === 'fragment') {
    rectOutline(ctx, 4, 3, 8, 10, matColor);
    px(ctx, 5, 4, '#ffffff', 2, 2);
    px(ctx, 6, 6, darken(matColor, 0.25), 4, 4);
    px(ctx, 7, 7, '#fef08a', 2, 2);
  } else {
    rectOutline(ctx, 5, 4, 6, 8, matColor);
    px(ctx, 6, 5, '#ffffff', 2, 2);
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export function paintUnitCanvas(targetCanvas, appearance, animState = 'idle', frame = 0) {
  if (!targetCanvas) return;
  const drawNow = () => {
    const src = getUnitSpriteCanvas(appearance, animState, frame);
    const ctx = targetCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    ctx.drawImage(src, 0, 0, targetCanvas.width, targetCanvas.height);
  };
  drawNow();

  const pngKey = resolvePngKey(appearance);
  const pngImg = pngKey ? getOrLoadPng(pngKey) : null;
  if (pngImg && !pngImg.complete) {
    pngImg.addEventListener('load', drawNow, { once: true });
  }

  if (appearance?.shiny) {
    const shinyKey = appearance.evoFormId && SHINY_SPRITES.has(appearance.evoFormId)
      ? appearance.evoFormId
      : appearance.unitId;
    const shinyImg = getOrLoadShinyPng(shinyKey);
    if (shinyImg && !shinyImg.complete) shinyImg.addEventListener('load', drawNow, { once: true });
  }
}

export function paintMaterialCanvas(targetCanvas, color, shape) {
  if (!targetCanvas) return;
  const src = getMaterialIconCanvas(color, shape);
  const ctx = targetCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  ctx.drawImage(src, 0, 0, targetCanvas.width, targetCanvas.height);
}
