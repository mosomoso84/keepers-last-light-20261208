// 03_study_hotspots.js — ホットスポット定義・当たり判定・脈動グロー＋ラベル描画
const STUDY_HOTSPOTS = [
  { id: 'window', x: 345, y: 70, w: 150, h: 150, label: 'Round Window', verbPhrase: 'Look Through Window' },
  { id: 'desk', x: 620, y: 330, w: 250, h: 140, label: 'Writing Desk', verbPhrase: 'Unlock Drawer with Brass Key' },
  { id: 'hearth', x: 70, y: 290, w: 210, h: 200, label: 'Cold Hearth', verbPhrase: 'Use Oil Lamp on Cold Hearth' }
];

function hotspotAt(x, y, state) {
  for (let i = 0; i < STUDY_HOTSPOTS.length; i++) {
    const hs = STUDY_HOTSPOTS[i];
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}

function verbForHotspot(hs, state) {
  const f = state.flags;
  if (hs.id === 'window') return 'Look Through Window';
  if (hs.id === 'desk') {
    if (f.drawerOpen) return 'Peer Into Open Drawer';
    return f.hasKey ? 'Unlock Drawer with Brass Key' : 'Examine Locked Drawer';
  }
  // hearth
  if (f.fireLit) return 'Warm Hands By Fire';
  const held = state.inventory[state.selectedSlot];
  if (held === 'oilLamp') return 'Use Oil Lamp on Cold Hearth';
  if (held === 'matches') return 'Strike Match At Hearth';
  return 'Search The Cold Hearth';
}

function renderHotspotRings(ctx, state) {
  // クロースアップショット（カメラ zoom>1 や専用場面）では輪郭・ラベルを省く（拡大背景とずれるため）
  if (state.scene !== 'room' || (state.shotMode && state.cam.zoom > 1.05)) return;
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  for (let i = 0; i < STUDY_HOTSPOTS.length; i++) {
    const hs = STUDY_HOTSPOTS[i];
    // shotMode では脈動ピーク 1.0 に固定。通常は tick のみで揺らぐ（下限 0.45）
    let pulse;
    if (state.shotMode) {
      pulse = 1;
    } else {
      pulse = STUDY_CONFIG.RING_MIN_ALPHA +
        (1 - STUDY_CONFIG.RING_MIN_ALPHA) * (0.5 + 0.5 * Math.sin(state.tick * 0.07 + i * 2.1));
    }
    // 解決済みでも淡い輪郭を残し、再調査可能に見せる
    let dim = 1;
    if (hs.id === 'window' && state.flags.gullDropped) dim = 0.5;
    if (hs.id === 'desk' && state.flags.drawerOpen) dim = 0.45;
    if (hs.id === 'hearth' && state.flags.fireLit) dim = 0.5;
    const alpha = pulse * dim;
    const warm = hs.id !== 'window';
    ctx.strokeStyle = warm ? P.metalHi : P.glass;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = STUDY_CONFIG.RING_STROKE; // 輪郭 3px（1px 線に依存しない）
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 10 * pulse;
    const r = 9;
    ctx.beginPath();
    ctx.moveTo(hs.x + r, hs.y);
    ctx.arcTo(hs.x + hs.w, hs.y, hs.x + hs.w, hs.y + hs.h, r);
    ctx.arcTo(hs.x + hs.w, hs.y + hs.h, hs.x, hs.y + hs.h, r);
    ctx.arcTo(hs.x, hs.y + hs.h, hs.x, hs.y, r);
    ctx.arcTo(hs.x, hs.y, hs.x + hs.w, hs.y, r);
    ctx.closePath();
    ctx.stroke();
    // 四隅の強調マーカー（縮小しても「使える」記号が残る）
    const c = 10;
    ctx.beginPath();
    ctx.moveTo(hs.x - 2, hs.y + c); ctx.lineTo(hs.x - 2, hs.y - 2); ctx.lineTo(hs.x + c, hs.y - 2);
    ctx.moveTo(hs.x + hs.w - c, hs.y - 2); ctx.lineTo(hs.x + hs.w + 2, hs.y - 2); ctx.lineTo(hs.x + hs.w + 2, hs.y + c);
    ctx.stroke();
    // ラベル
    ctx.shadowBlur = 4;
    ctx.font = STUDY_CONFIG.LABEL_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const lx = hs.x + hs.w / 2;
    const ly = hs.y - 10;
    const tw = ctx.measureText(hs.label).width;
    ctx.globalAlpha = Math.min(1, alpha + 0.2);
    roundRectStudy(ctx, lx - tw / 2 - 9, ly - 17, tw + 18, 24, 6); // 半透明の暗い座布団（縮小時の判読性）
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fill();
    ctx.fillStyle = P.text;
    ctx.fillText(hs.label, lx, ly);
  }
  ctx.restore();
}
