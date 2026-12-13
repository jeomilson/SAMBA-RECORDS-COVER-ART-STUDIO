export type CoverLayer = {
  id: string;
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
  font: 'serif' | 'sans' | 'mono';
  visible: boolean;
};

export type GraphicLayer = { id: string; name: string; dataUrl: string; x: number; y: number; width: number; visible: boolean };

export type CoverSettings = {
  artist: string;
  title: string;
  genre: string;
  imageUrl?: string | null;
  filter: 'cinematic' | 'noir' | 'warm' | 'vibrant';
  brightness: number;
  overlay: number;
  titleSize: number;
  artistSize: number;
  titleY: number;
  showLabel: boolean;
  layers?: CoverLayer[];
  graphics?: GraphicLayer[];
  glow?: number;
  particles?: number;
  imageZoom?: number;
  imageX?: number;
  imageY?: number;
  imageMask?: 'full' | 'circle' | 'rounded';
};

const loadImage = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = url;
});

export async function renderCover(canvas: HTMLCanvasElement, settings: CoverSettings, size = 900) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas não suportado neste navegador.');
  canvas.width = size;
  canvas.height = size;

  const palettes = {
    cinematic: ['#111827', '#b8894b', '#08090c'],
    noir: ['#050505', '#343434', '#000000'],
    warm: ['#4a2117', '#d28a42', '#170e0b'],
    vibrant: ['#25103e', '#a63d78', '#111326']
  };
  const colors = palettes[settings.filter];
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(.52, colors[1]);
  gradient.addColorStop(1, colors[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  if (settings.imageUrl) {
    try {
      const img = await loadImage(settings.imageUrl);
      const mask = settings.imageMask || 'full';
      const frameSize = mask === 'full' ? size : size * .76;
      const scale = Math.max(frameSize / img.width, frameSize / img.height) * (settings.imageZoom || 100) / 100;
      const w = img.width * scale;
      const h = img.height * scale;
      const overflowX = Math.max(0, w - frameSize);
      const overflowY = Math.max(0, h - frameSize);
      const left = (size - frameSize) / 2 - overflowX * ((settings.imageX ?? 50) / 100);
      const top = (size - frameSize) / 2 - overflowY * ((settings.imageY ?? 50) / 100);
      ctx.save();
      if (mask === 'circle') {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, frameSize / 2, 0, Math.PI * 2);
        ctx.clip();
      } else if (mask === 'rounded') {
        const x = (size - frameSize) / 2;
        const y = x;
        const radius = frameSize * .09;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + frameSize, y, x + frameSize, y + frameSize, radius);
        ctx.arcTo(x + frameSize, y + frameSize, x, y + frameSize, radius);
        ctx.arcTo(x, y + frameSize, x, y, radius);
        ctx.arcTo(x, y, x + frameSize, y, radius);
        ctx.closePath();
        ctx.clip();
      }
      ctx.filter = settings.filter === 'noir' ? 'grayscale(1) contrast(1.18)' :
        settings.filter === 'warm' ? 'sepia(.28) saturate(1.25)' :
        settings.filter === 'vibrant' ? 'saturate(1.35) contrast(1.08)' : 'contrast(1.12) saturate(.82)';
      ctx.drawImage(img, left, top, w, h);
      ctx.restore();
    } catch {
      // Retain the designed gradient if the reference image cannot be loaded.
    }
  }

  const shade = ctx.createLinearGradient(0, 0, 0, size);
  shade.addColorStop(0, 'rgba(0,0,0,.12)');
  shade.addColorStop(.48, 'rgba(0,0,0,.08)');
  shade.addColorStop(1, 'rgba(0,0,0,.82)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, size, size);

  const glow = ctx.createRadialGradient(size * .72, size * .25, 5, size * .72, size * .25, size * .65);
  glow.addColorStop(0, colors[1] + '66');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(0,0,0,' + settings.overlay + ')';
  ctx.fillRect(0, 0, size, size);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, settings.brightness / 200));
  ctx.fillStyle = '#ffffff';
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  const pad = size * .085;
  ctx.strokeStyle = 'rgba(230,203,151,.65)';
  ctx.lineWidth = Math.max(1, size / 900);
  ctx.strokeRect(pad * .55, pad * .55, size - pad * 1.1, size - pad * 1.1);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8d5ad';
  ctx.font = '500 ' + Math.round(size * settings.artistSize / 100) + 'px Arial, sans-serif';
  ctx.fillText((settings.artist || 'ARTISTA').toUpperCase().slice(0, 36), pad, size * .76);

  ctx.fillStyle = '#fffaf0';
  ctx.font = '700 ' + Math.round(size * settings.titleSize / 100) + 'px Georgia, serif';
  const words = (settings.title || 'NOVO LANÇAMENTO').toUpperCase().split(/\\s+/);
  const maxWidth = size - pad * 2;
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  const titleY = size * settings.titleY;
  const lineHeight = size * settings.titleSize / 100 * 1.05;
  lines.slice(0, 3).forEach((text, i) => ctx.fillText(text, pad, titleY + i * lineHeight));

  for (const layer of settings.layers || []) {
    if (!layer.visible || !layer.text.trim()) continue;
    ctx.save();
    ctx.fillStyle = layer.color;
    ctx.textAlign = 'center';
    const family = layer.font === 'serif' ? 'Georgia, serif' : layer.font === 'mono' ? 'monospace' : 'Arial, sans-serif';
    ctx.font = '700 ' + Math.round(size * layer.size / 100) + 'px ' + family;
    ctx.shadowColor = 'rgba(0,0,0,.45)';
    ctx.shadowBlur = size * .008;
    ctx.fillText(layer.text.slice(0, 48), size * layer.x / 100, size * layer.y / 100, size * .84);
    ctx.restore();
  }

  for (const graphic of settings.graphics || []) {
    if (!graphic.visible) continue;
    try {
      const image = await loadImage(graphic.dataUrl);
      const width = size * graphic.width / 100;
      const height = width * image.height / image.width;
      ctx.drawImage(image, size * graphic.x / 100 - width / 2, size * graphic.y / 100 - height / 2, width, height);
    } catch { /* Ignore invalid graphic data and continue rendering. */ }
  }

  if ((settings.glow || 0) > 0) {
    const radius = size * (.12 + (settings.glow || 0) * .48);
    const light = ctx.createRadialGradient(size * .5, size * .5, 0, size * .5, size * .5, radius);
    light.addColorStop(0, 'rgba(255,226,171,' + (settings.glow || 0) * .55 + ')');
    light.addColorStop(1, 'rgba(255,226,171,0)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, size, size);
  }
  for (let i = 0; i < Math.min(180, settings.particles || 0); i++) {
    const x = ((i * 137.508) % 100) / 100 * size;
    const y = ((i * 83.17 + 19) % 100) / 100 * size;
    const radius = Math.max(1, size * (.0005 + (i % 4) * .00035));
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,232,190,' + (.15 + (i % 5) * .09) + ')';
    ctx.fill();
  }

  if (settings.showLabel) {
    ctx.fillStyle = '#e2c58b';
    ctx.font = '500 ' + Math.round(size * .018) + 'px Arial, sans-serif';
    ctx.fillText(settings.genre.toUpperCase() + '  /  SAMBA RECORDS', pad, size - pad);
    ctx.textAlign = 'right';
    ctx.fillText('SR — ORIGINAL RELEASE', size - pad, size - pad);
  }
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename.replace(/[^a-z0-9-_]/gi, '-').toLowerCase() + '-3000x3000.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}