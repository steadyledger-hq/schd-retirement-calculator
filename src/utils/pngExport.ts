export interface ChartExportOptions {
  containerEl: HTMLElement | null;
  filename: string;
  title: string;
  subtitle: string;
  legendItems: Array<{ label: string; color: string; dashed?: boolean }>;
  footerStats: Array<{ label: string; value: string; accent?: string }>;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function exportChartAsPng(options: ChartExportOptions): Promise<boolean> {
  const { containerEl, filename, title, subtitle, legendItems, footerStats } = options;
  if (!containerEl) return false;

  const svgEl = containerEl.querySelector('svg.recharts-surface') as SVGSVGElement | null;
  if (!svgEl) return false;

  const rect = svgEl.getBoundingClientRect();
  const svgW = Math.max(600, Math.round(rect.width || 900));
  const svgH = Math.max(300, Math.round(rect.height || 360));

  const clonedSvg = svgEl.cloneNode(true) as SVGSVGElement;
  clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clonedSvg.setAttribute('width', String(svgW));
  clonedSvg.setAttribute('height', String(svgH));
  clonedSvg.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);

  // Ensure crisp system font inside serialized SVG
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    text { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  `;
  clonedSvg.insertBefore(styleEl, clonedSvg.firstChild);

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clonedSvg);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = (err) => reject(err);
    img.src = svgDataUrl;
  });

  const width = 1600;
  const height = 900;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Background (#f6f7f9 outer, pure white card)
  ctx.fillStyle = '#f6f7f9';
  ctx.fillRect(0, 0, width, height);

  drawRoundedRect(ctx, 40, 36, width - 80, height - 72, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header left: SL badge + Title
  drawRoundedRect(ctx, 84, 74, 48, 48, 12);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SL', 108, 99);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 28px Inter, -apple-system, sans-serif';
  ctx.fillText(title, 150, 98);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 16px Inter, -apple-system, sans-serif';
  ctx.fillText(subtitle, 150, 124);

  // Header right: Minimal SteadyLedger watermark badge
  ctx.textAlign = 'right';
  ctx.fillStyle = '#15803d';
  ctx.font = '700 15px Inter, -apple-system, sans-serif';
  ctx.fillText('STEADYLEDGER · US EQUITY REALITY CHECK', width - 84, 96);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px Inter, -apple-system, sans-serif';
  ctx.fillText('schd-retirement-calculator.onrender.com', width - 84, 118);

  // Legend row
  ctx.textAlign = 'left';
  let lx = 84;
  const ly = 166;
  ctx.font = '600 15px Inter, -apple-system, sans-serif';
  for (const item of legendItems) {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 3.5;
    if (item.dashed) {
      ctx.setLineDash([6, 4]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.moveTo(lx, ly - 5);
    ctx.lineTo(lx + 24, ly - 5);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#334155';
    ctx.fillText(item.label, lx + 32, ly);
    lx += ctx.measureText(item.label).width + 64;
  }

  // Draw SVG chart cleanly centered
  const chartBoxX = 76;
  const chartBoxY = 192;
  const chartBoxW = width - 152;
  const chartBoxH = 510;
  const scale = Math.min(chartBoxW / svgW, chartBoxH / svgH);
  const drawW = svgW * scale;
  const drawH = svgH * scale;
  const drawX = chartBoxX + (chartBoxW - drawW) / 2;
  const drawY = chartBoxY + (chartBoxH - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  // Bottom KPI summary strip
  const stripY = 724;
  const stripH = 88;
  const stripX = 84;
  const stripW = width - 168;
  const count = Math.max(1, footerStats.length);
  const gap = 16;
  const cardW = (stripW - gap * (count - 1)) / count;

  footerStats.forEach((stat, idx) => {
    const cx = stripX + idx * (cardW + gap);
    drawRoundedRect(ctx, cx, stripY, cardW, stripH, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '600 13px Inter, -apple-system, sans-serif';
    ctx.fillText(stat.label.toUpperCase(), cx + 18, stripY + 30);

    ctx.fillStyle = stat.accent || '#0f172a';
    ctx.font = '800 22px Inter, -apple-system, sans-serif';
    ctx.fillText(stat.value, cx + 18, stripY + 66);
  });

  // Subtle bottom disclaimer watermark
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    'Modeled projection for educational comparison only · Not investment or tax advice.',
    84,
    height - 52,
  );
  ctx.textAlign = 'right';
  ctx.fillText('© SteadyLedger', width - 84, height - 52);

  const pngUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = pngUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return true;
}
