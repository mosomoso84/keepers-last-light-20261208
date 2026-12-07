// 07_inventory_bar.js — 右下の羊皮紙風ストリップ（5スロット）。手続きアイコンと選択中発光
function inventorySlotRect(i) {
  return { x: 960 - 16 - (STUDY_CONFIG.SLOTS - i) * 68, y: 462, w: 60, h: 60 };
}

function drawMatches(ctx, x, y) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 3; i++) { // マッチの軸と赤頭
    ctx.strokeStyle = '#D9BE8C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8 + i * 7, -4);
    ctx.lineTo(-10 + i * 8, -16);
    ctx.stroke();
    ctx.fillStyle = '#B33A2A';
    ctx.beginPath(); ctx.arc(-10 + i * 8, -17.5, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#6E3524'; // 箱
  ctx.fillRect(-15, -5, 30, 20);
  ctx.fillStyle = P.parchment;
  ctx.fillRect(-15, -1, 30, 7);
  ctx.strokeStyle = P.outlineWarm;
  ctx.lineWidth = 2;
  ctx.strokeRect(-15, -5, 30, 20);
  ctx.restore();
}

function drawBrassKey(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y + 2);
  ctx.scale(1.4, 1.4);
  drawStudyKeyIcon(ctx, 0, 0); // 04 の手続きアイコンを共用
  ctx.restore();
}

function drawOilLamp(ctx, x, y) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  ctx.translate(x, y + 14);
  ctx.fillStyle = P.metal; // 給油壷と芯座
  ctx.beginPath(); ctx.ellipse(0, 6, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-5, -12, 10, 18);
  ctx.strokeStyle = P.outlineWarm;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 6, 15, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(127,168,201,0.45)'; // ガラスチムニー
  ctx.beginPath();
  ctx.moveTo(-10, -12); ctx.quadraticCurveTo(-13, -30, -5, -36);
  ctx.lineTo(5, -36); ctx.quadraticCurveTo(13, -30, 10, -12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.glass;
  ctx.stroke();
  ctx.fillStyle = P.ember; // 携行時のかすかな灯
  ctx.beginPath(); ctx.ellipse(0, -20, 3, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function renderInventoryBar(ctx, state) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  // 羊皮紙ストリップ
  ctx.fillStyle = 'rgba(216,196,154,0.88)';
  roundRectStudy(ctx, 586, 454, 358, 76, 10);
  ctx.fill();
  ctx.strokeStyle = P.parchmentEdge;
  ctx.lineWidth = 3;
  roundRectStudy(ctx, 590, 458, 350, 68, 8);
  ctx.stroke();
  for (let i = 0; i < STUDY_CONFIG.SLOTS; i++) {
    const r = inventorySlotRect(i);
    ctx.fillStyle = 'rgba(30,21,11,0.55)'; // 内側を暗くしアイコンの明暗差を上げる
    roundRectStudy(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(46,32,16,0.9)';
    ctx.lineWidth = 2;
    roundRectStudy(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    const item = state.inventory[i];
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (item) { // アイコンは枠内8割を満たすよう拡大
      const s = item === 'matches' ? 1.45 : item === 'brassKey' ? 1.3 : 1.3;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.translate(-cx, -cy);
      if (item === 'matches') drawMatches(ctx, cx, cy);
      else if (item === 'brassKey') drawBrassKey(ctx, cx, cy);
      else if (item === 'oilLamp') drawOilLamp(ctx, cx, cy);
      ctx.restore();
      ctx.strokeStyle = P.metalHi; // 取得済みアイテムは金色縁
      ctx.lineWidth = 2.5;
      roundRectStudy(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 8);
      ctx.stroke();
    }
    // 選択中スロットは縁発光
    if (i === state.selectedSlot && item) {
      ctx.save();
      ctx.shadowColor = P.metalHi;
      ctx.shadowBlur = 12;
      ctx.strokeStyle = P.metalHi;
      ctx.lineWidth = 3;
      roundRectStudy(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 9);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}
