import type { Recipe } from '@/types/recipe';

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = candidate;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines) lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, '') + '…';
  return lines;
}

export async function createRecipeCardBlob(recipe: Recipe): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm dark background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#241B14');
  bg.addColorStop(1, '#140E0A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Photo panel
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = recipe.image || '/images/hero-feast.jpg';
    });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(48, 48, W - 96, 560, 28);
    ctx.clip();
    const scale = Math.max((W - 96) / img.width, 560 / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, 48 + ((W - 96) - dw) / 2, 48 + (560 - dh) / 2, dw, dh);
    const shade = ctx.createLinearGradient(0, 320, 0, 608);
    shade.addColorStop(0, 'rgba(20,14,10,0)');
    shade.addColorStop(1, 'rgba(20,14,10,0.92)');
    ctx.fillStyle = shade;
    ctx.fillRect(48, 48, W - 96, 560);
    ctx.restore();
  } catch {
    ctx.fillStyle = '#2E1F16';
    ctx.beginPath();
    ctx.roundRect(48, 48, W - 96, 560, 28);
    ctx.fill();
  }

  // Saffron frame
  ctx.strokeStyle = '#F28C28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(48, 48, W - 96, H - 96, 28);
  ctx.stroke();

  // Brand badge
  ctx.fillStyle = '#F28C28';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('RASBORA DA DHABA', 88, 112);

  // Recipe title
  ctx.fillStyle = '#FBF3E4';
  ctx.font = 'bold 64px Georgia, serif';
  const titleLines = wrapText(ctx, recipe.recipeName, W - 176, 2);
  titleLines.forEach((line, i) => ctx.fillText(line, 88, 470 + i * 72));

  // Meta pills
  const meta = `${recipe.totalTimeMinutes} min  ·  ${recipe.difficulty}  ·  Serves ${recipe.servings}`;
  ctx.font = '600 28px Arial, sans-serif';
  ctx.fillStyle = '#F28C28';
  ctx.fillText(meta, 88, 650);

  // Description
  ctx.fillStyle = '#E8D8C0';
  ctx.font = '28px Arial, sans-serif';
  wrapText(ctx, recipe.description, W - 176, 3).forEach((line, i) => ctx.fillText(line, 88, 710 + i * 40));

  // Ingredients heading
  ctx.fillStyle = '#F28C28';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('INGREDIENTS', 88, 880);

  // Ingredients list
  ctx.fillStyle = '#FBF3E4';
  ctx.font = '26px Arial, sans-serif';
  recipe.ingredients.slice(0, 9).forEach((ing, i) => {
    const col = i < 5 ? 0 : 1;
    const row = i % 5;
    ctx.fillText(`•  ${ing.name}${ing.quantity ? ` — ${ing.quantity}` : ''}`, 88 + col * 460, 930 + row * 42);
  });

  // Footer
  ctx.strokeStyle = 'rgba(242,140,40,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, H - 160);
  ctx.lineTo(W - 88, H - 160);
  ctx.stroke();
  ctx.fillStyle = '#FBF3E4';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Umeed hai aapko ye recipe achi lagi hoogi ❤️', 88, H - 110);
  ctx.fillStyle = 'rgba(251,243,228,0.75)';
  ctx.font = '22px Arial, sans-serif';
  ctx.fillText('Ghar ke ingredients, dhaba wala swaad. · Made by Radhika ✦', 88, H - 74);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}

export function recipeAsText(recipe: Recipe): string {
  const lines = [
    `*${recipe.recipeName}* — Rasbora Da Dhaba`,
    recipe.description,
    `⏱ ${recipe.totalTimeMinutes} min · ${recipe.difficulty} · Serves ${recipe.servings}`,
    '',
    '*Ingredients:*',
    ...recipe.ingredients.map((i) => `• ${i.name}${i.quantity ? ` — ${i.quantity}` : ''}`),
    ...(recipe.missingOptionalIngredients.length
      ? ['', '*Optional / missing:*', ...recipe.missingOptionalIngredients.map((m) => `• ${m}`)]
      : []),
    '',
    '*Steps:*',
    ...recipe.instructions.map((s, i) => `${i + 1}. ${s}`),
    ...(recipe.tips.length ? ['', '*Tips:*', ...recipe.tips.map((t) => `• ${t}`)] : []),
    '',
    'Umeed hai aapko ye recipe achi lagi hoogi ❤️',
    'Made by Radhika ✦ · Rasbora Da Dhaba',
  ];
  return lines.join('\n');
}

export async function shareRecipe(recipe: Recipe): Promise<'shared' | 'downloaded' | 'copied'> {
  const blob = await createRecipeCardBlob(recipe);
  const file = blob ? new File([blob], `rasbora-${recipe.recipeName.slice(0, 30).replace(/[^a-z0-9]+/gi, '-')}.png`, { type: 'image/png' }) : null;

  if (file && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: `${recipe.recipeName} — Rasbora Da Dhaba`,
        text: 'Ghar ke ingredients, dhaba wala swaad!',
        files: [file],
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'copied';
    }
  }

  if (file) {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
    return 'downloaded';
  }

  await navigator.clipboard.writeText(recipeAsText(recipe));
  return 'copied';
}
