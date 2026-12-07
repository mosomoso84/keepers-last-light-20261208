// 06_render_keeper.js — 灯台守（帽子・白髭・ベスト、画面高さ約1/3）。facing/pose は状態から、idle bob は tick のみ
function renderLighthouseKeeper(ctx, state) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  applyStudyCamera(ctx, state); // ショットカメラ（関数末尾で restore）
  const bx = 452;                 // 中央やや左
  const by = 424;                 // 足元基準（台詞ボックス上端で脚が切れないよう引き上げ）
  ctx.translate(bx, by);          // 現状比 +15%（足元を錨に拡大）
  ctx.scale(1.15, 1.15);
  ctx.translate(-bx, -by);
  const bob = Math.sin(state.tick * 0.06) * 2; // idle bob（tick のみ）
  const y0 = by + bob;
  ctx.fillStyle = 'rgba(5,7,14,0.5)'; // 接地影
  ctx.beginPath(); ctx.ellipse(bx, by + 3, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  // 長靴
  ctx.fillStyle = '#17120C';
  ctx.fillRect(bx - 16, y0 - 18, 13, 18);
  ctx.fillRect(bx + 4, y0 - 18, 13, 18);
  // コート
  ctx.fillStyle = '#22304A';
  ctx.beginPath();
  ctx.moveTo(bx - 26, y0 - 96);
  ctx.quadraticCurveTo(bx - 32, y0 - 50, bx - 24, y0 - 14);
  ctx.lineTo(bx + 24, y0 - 14);
  ctx.quadraticCurveTo(bx + 32, y0 - 50, bx + 26, y0 - 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.outlineCool;
  ctx.lineWidth = 3;
  ctx.stroke();
  // ベスト
  ctx.fillStyle = '#8C4A2F';
  ctx.beginPath();
  ctx.moveTo(bx - 12, y0 - 94);
  ctx.lineTo(bx + 12, y0 - 94);
  ctx.lineTo(bx + 9, y0 - 46);
  ctx.lineTo(bx - 9, y0 - 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.metal;
  for (let b = 0; b < 3; b++) {
    ctx.beginPath(); ctx.arc(bx, y0 - 84 + b * 13, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // 腕（pose: idle=垂らす / point=向先へ / reassured=前で組む）
  const shY = y0 - 88;
  ctx.strokeStyle = '#22304A';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  if (state.pose === 'point') {
    const hx = state.facing === 'window' ? bx - 30 : state.facing === 'hearth' ? bx - 46 : bx + 44;
    const hy = state.facing === 'window' ? y0 - 142 : state.facing === 'hearth' ? y0 - 74 : y0 - 98;
    ctx.beginPath();
    ctx.moveTo(bx + (hx > bx ? 14 : -14), shY);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + (hx > bx ? -14 : 14), shY);
    ctx.lineTo(bx + (hx > bx ? -22 : 22), y0 - 40);
    ctx.stroke();
  } else if (state.pose === 'reassured') {
    ctx.beginPath();
    ctx.moveTo(bx - 16, shY);
    ctx.quadraticCurveTo(bx - 20, y0 - 58, bx - 2, y0 - 52);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + 16, shY);
    ctx.quadraticCurveTo(bx + 20, y0 - 58, bx + 2, y0 - 52);
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(bx - 16, shY); ctx.lineTo(bx - 24, y0 - 38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + 16, shY); ctx.lineTo(bx + 24, y0 - 38); ctx.stroke();
  }
  // 頭（facing 方向へわずかに寄る）
  const hx2 = bx + (state.facing === 'desk' ? 4 : state.facing === 'hearth' ? -6 : -1);
  const hy2 = y0 - 108;
  ctx.fillStyle = '#D9B48F';
  ctx.beginPath(); ctx.arc(hx2, hy2, 15, 0, Math.PI * 2); ctx.fill();
  // 白髭
  ctx.fillStyle = '#E8E6DF';
  ctx.beginPath();
  ctx.moveTo(hx2 - 13, hy2 + 2);
  ctx.quadraticCurveTo(hx2, hy2 + 34, hx2 + 13, hy2 + 2);
  ctx.quadraticCurveTo(hx2, hy2 + 14, hx2 - 13, hy2 + 2);
  ctx.fill();
  // 帽（看板の星章付き）
  ctx.fillStyle = '#16202F';
  ctx.beginPath(); ctx.arc(hx2, hy2 - 5, 16, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(hx2 - 17, hy2 - 8, 34, 5);
  ctx.fillStyle = P.metal;
  ctx.beginPath(); ctx.arc(hx2, hy2 - 14, 3.5, 0, Math.PI * 2); ctx.fill();
  // 点灯後は暖炉側（左）にアンバーの縁光り
  if (state.flags.fireLit) {
    ctx.strokeStyle = 'rgba(232,163,79,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx - 25, y0 - 94);
    ctx.quadraticCurveTo(bx - 31, y0 - 50, bx - 23, y0 - 16);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore(); // ショットカメラ
}
