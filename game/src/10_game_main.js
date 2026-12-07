// 10_game_main.js — 起動: RAF ループ（tick++ のみで進む）、入力仕分け、カスタムカーソル＋ピル型ツールチップ、勝利バナー
function drawStudyCursor(ctx, state) {
  if (state.shotMode && state.cam.zoom > 1.05) return; // クロースアップ主役ショットはカーソル・ツールチップなし
  const P = STUDY_CONFIG.PALETTE;
  let hid = state.hoverId;
  if (!state.shotMode) {
    const hs = hotspotAt(state.cursor.x, state.cursor.y, state);
    hid = hs ? hs.id : null;
    state.hoverId = hid;
  }
  ctx.save();
  if (hid) { // ピル型動詞ツールチップ
    let hs = null;
    for (let i = 0; i < STUDY_HOTSPOTS.length; i++) {
      if (STUDY_HOTSPOTS[i].id === hid) hs = STUDY_HOTSPOTS[i];
    }
    if (hs) {
      const verb = verbForHotspot(hs, state);
      ctx.font = STUDY_CONFIG.TIP_FONT;
      const tw = ctx.measureText(verb).width + 26;
      let tx = state.cursor.x + 18;
      let ty = state.cursor.y - 42;
      if (tx + tw > 952) tx = 952 - tw;
      if (ty < 8) ty = state.cursor.y + 26;
      ctx.fillStyle = 'rgba(216,196,154,0.95)';
      roundRectStudy(ctx, tx, ty, tw, 28, 14);
      ctx.fill();
      ctx.strokeStyle = P.parchmentEdge;
      ctx.lineWidth = 2;
      roundRectStudy(ctx, tx, ty, tw, 28, 14);
      ctx.stroke();
      ctx.fillStyle = P.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(verb, tx + 13, ty + 15);
    }
  }
  // 指差しハンド（キャンバス内カスタムカーソル）
  const cx = state.cursor.x;
  const cy = state.cursor.y;
  ctx.fillStyle = '#F4E9D8';
  ctx.strokeStyle = '#1A1008';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx + 5, cy + 11, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 2, cy + 7);
  ctx.lineTo(cx - 1, cy - 13);
  ctx.lineTo(cx + 5, cy - 13);
  ctx.lineTo(cx + 9, cy + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// "+ Brass Key" 取得演出バナー（金縁・黒半透明座布団・30px。画面中央寄り上部）
function drawKeyPickupBanner(ctx, state) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  ctx.font = STUDY_CONFIG.BANNER_FONT; // bold 30px（24px以上要件を満たす）
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const text = '+ Brass Key';
  const w = ctx.measureText(text).width + 72;
  const x = (960 - w) / 2;
  const y = 84;
  ctx.fillStyle = 'rgba(10,8,6,0.78)'; // 黒半透明座布団
  roundRectStudy(ctx, x, y, w, 62, 12);
  ctx.fill();
  ctx.strokeStyle = P.metalHi; // 金縁
  ctx.lineWidth = 3;
  roundRectStudy(ctx, x, y, w, 62, 12);
  ctx.stroke();
  ctx.shadowColor = 'rgba(255,200,120,0.9)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#FFE9BE';
  ctx.fillText(text, 480, y + 32);
  ctx.restore();
}

function drawVictoryBanner(ctx, state) {
  if (!state.flags.won || state.fireLitTick < 0) return;
  const a = Math.min(1, (state.tick - state.fireLitTick) / 60);
  if (a <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = STUDY_CONFIG.BANNER_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const text = 'ALL IS WELL \u2014 NIGHT WATCH RESTORED';
  const w = ctx.measureText(text).width + 64;
  ctx.fillStyle = 'rgba(18,12,6,0.8)';
  roundRectStudy(ctx, (960 - w) / 2, 28, w, 56, 12);
  ctx.fill();
  ctx.strokeStyle = STUDY_CONFIG.PALETTE.metalHi;
  ctx.lineWidth = 3;
  roundRectStudy(ctx, (960 - w) / 2, 28, w, 56, 12);
  ctx.stroke();
  ctx.shadowColor = 'rgba(255,200,120,0.9)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#FFE9BE';
  ctx.fillText(text, 480, 57);
  ctx.restore();
}

function bootstrapLighthouseStudy() {
  const canvas = document.getElementById('stage');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  let state;
  if (params.get('shot')) {
    state = runShotScenario(params.get('shot'), parseInt(params.get('seed') || '1', 10) || 1);
  } else {
    state = createInitialPuzzleState(1);
    pushStudyDialogue(state, 'The lamp is dry, and the night is coming.');
  }
  function renderFrame() {
    ctx.fillStyle = '#05070C';
    ctx.fillRect(0, 0, 960, 540);
    if (state.scene === 'journal') {
      drawStudyJournalCloseup(ctx, state); // 本棚と日誌の専用クロースアップ場面
    } else {
      renderRoom(ctx, state);
      renderLighthouseKeeper(ctx, state);
      applyLighting(ctx, state);
    }
    renderHotspotRings(ctx, state);
    drawVictoryBanner(ctx, state);
    if (state.pickupBanner) drawKeyPickupBanner(ctx, state); // "+ Brass Key" 取得バナー
    renderInventoryBar(ctx, state);
    renderDialogueBox(ctx, state);
    drawStudyCursor(ctx, state);
  }
  window.Keeper = {
    state: state,
    render: renderFrame,
    step: function () { stepStudy(state); }
  };
  function canvasPoint(evt) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - r.left) * (960 / Math.max(1, r.width)),
      y: (evt.clientY - r.top) * (540 / Math.max(1, r.height))
    };
  }
  canvas.addEventListener('mousemove', function (e) { state.cursor = canvasPoint(e); });
  canvas.addEventListener('click', function (e) {
    if (state.paused) return;
    const p = canvasPoint(e);
    state.cursor = p;
    for (let i = 0; i < STUDY_CONFIG.SLOTS; i++) {
      const r = inventorySlotRect(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        dispatchAction(state, { type: 'select', slot: i });
        return;
      }
    }
    const hs = hotspotAt(p.x, p.y, state);
    if (hs) dispatchAction(state, { type: 'click', target: hs.id });
    else dispatchAction(state, { type: 'advance' });
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') dispatchAction(state, { type: 'advance' });
  });
  function loop() {
    if (!state.paused) stepStudy(state); // paused でも render は継続
    renderFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
