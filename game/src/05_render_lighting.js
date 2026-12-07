// 05_render_lighting.js — 寒色基調と窓側 rim light／暖炉点灯後の多段放射グラデ／壁文字／ノイズでバンディング消し
function studyFireGlow(state) {
  if (state.fireLitTick < 0) return 0;
  return Math.min(1, (state.tick - state.fireLitTick) / STUDY_CONFIG.FIRE_GLOW_FRAMES);
}

function buildStudyNoisePattern() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  const rnd = mulberry32(90210); // 初期化時のみ
  for (let i = 0; i < 128 * 128; i++) {
    const v = Math.floor(rnd() * 256);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 8 + Math.floor(rnd() * 6); // alpha 0.03〜0.05
  }
  g.putImageData(img, 0, 0);
  return c;
}

function applyLighting(ctx, state) {
  applyStudyCamera(ctx, state); // 部屋と同じカメラ（関数末尾で restore）
  const P = STUDY_CONFIG.PALETTE;
  // 寒色基調: 窓から遠い右側ほど沈める
  let grad = ctx.createLinearGradient(0, 0, 960, 0);
  grad.addColorStop(0, 'rgba(12,18,34,0.05)');
  grad.addColorStop(1, 'rgba(8,10,22,0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 540);
  // 夕暮れ rim light（窓側）
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  grad = ctx.createRadialGradient(420, 145, 30, 420, 145, 520);
  grad.addColorStop(0, 'rgba(217,120,95,0.16)');
  grad.addColorStop(1, 'rgba(217,120,95,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 540);
  const glow = studyFireGlow(state);
  if (glow > 0) {
    // 暖炉中心の多段放射グラデ（炎の揺らぎは tick 量子化の hash2d）
    const fl = 1 + (hash2d(state.seed, 7, Math.floor(state.tick / 4)) - 0.5) * 0.1;
    const cx = 175;
    const cy = 430;
    grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 620 * fl);
    grad.addColorStop(0, 'rgba(255,190,110,' + (0.5 * glow).toFixed(3) + ')');
    grad.addColorStop(0.25, 'rgba(232,163,79,' + (0.26 * glow).toFixed(3) + ')');
    grad.addColorStop(0.6, 'rgba(180,110,50,' + (0.1 * glow).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(120,70,30,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);
    // 家具・キャラの暖炉側（左側面）へのアンバー照り返し
    grad = ctx.createLinearGradient(415, 0, 500, 0);
    grad.addColorStop(0, 'rgba(232,163,79,' + (0.22 * glow).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(232,163,79,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(415, 288, 85, 200);
    grad = ctx.createLinearGradient(624, 0, 730, 0);
    grad.addColorStop(0, 'rgba(232,163,79,' + (0.16 * glow).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(232,163,79,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(624, 352, 106, 134);
  }
  ctx.restore();
  // 壁の煤に埋もれた文字 ALL IS WELL（fireGlow に連動して浮かぶ）
  if (glow > 0.02) {
    ctx.save();
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(255,210,140,' + glow.toFixed(3) + ')';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255,236,196,' + (glow * 0.95).toFixed(3) + ')';
    ctx.fillText('ALL IS WELL', 400, 215);
    ctx.restore();
  }
  // 128x128 の微小ランダム明暗を全画面に 1 枚（バンディング消し）
  if (!applyLighting._noise) applyLighting._noise = buildStudyNoisePattern();
  ctx.save();
  const pat = ctx.createPattern(applyLighting._noise, 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, 960, 540);
  }
  ctx.restore();
  ctx.restore(); // ショットカメラ
}
