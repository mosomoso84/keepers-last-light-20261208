// 04_render_room.js — 部屋・家具の静的部分（初期化時にオフスクリーンへキャッシュ）＋海・炎・机・鍵の動的描画
function buildStudyRoomTexture() {
  const tex = document.createElement('canvas');
  tex.width = STUDY_CONFIG.WIDTH;
  tex.height = STUDY_CONFIG.HEIGHT;
  const g = tex.getContext('2d');
  const P = STUDY_CONFIG.PALETTE;
  const rnd = mulberry32(7777); // 初期化時のみ（render 経路外）
  // 壁（寒色グラデ）
  let grad = g.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, P.wallTop);
  grad.addColorStop(1, P.wallBottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, 960, 384);
  // 床（板目）
  grad = g.createLinearGradient(0, 384, 0, 540);
  grad.addColorStop(0, '#1A130B');
  grad.addColorStop(1, P.wood);
  g.fillStyle = grad;
  g.fillRect(0, 384, 960, 156);
  g.strokeStyle = P.outlineWarm;
  g.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 384 + row * 32;
    g.beginPath(); g.moveTo(0, y); g.lineTo(960, y); g.stroke();
    let x = rnd() * 120;
    while (x < 960) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 8, y + 32); g.stroke();
      x += 150 + rnd() * 90;
    }
  }
  // 本棚（右壁・低コントラスト）
  g.fillStyle = '#2A1C10';
  g.fillRect(860, 90, 94, 272);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = 108 + shelf * 65;
    g.fillStyle = '#1C1208';
    g.fillRect(864, sy, 86, 52);
    let bx = 868;
    while (bx < 942) {
      const bw = 8 + rnd() * 10;
      g.fillStyle = ['#5A3020', '#3E4A5A', '#4C3A26', '#57402A'][Math.floor(rnd() * 4)];
      g.fillRect(bx, sy + 8 + rnd() * 6, bw, 44 - rnd() * 10);
      bx += bw + 2;
    }
  }
  // 海図額
  g.fillStyle = P.parchment;
  g.fillRect(556, 118, 132, 98);
  g.strokeStyle = '#4C3A22';
  g.lineWidth = 4;
  g.strokeRect(556, 118, 132, 98);
  g.strokeStyle = '#7A6238';
  g.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(564, 132 + i * 14);
    g.bezierCurveTo(598, 126 + i * 14, 648, 142 + i * 14, 680, 130 + i * 14);
    g.stroke();
  }
  // 暖炉レンガ（左壁）
  g.fillStyle = P.brick;
  g.fillRect(52, 250, 246, 250);
  g.strokeStyle = P.brickMortar;
  g.lineWidth = 3;
  for (let r = 0; r < 10; r++) {
    const by = 250 + r * 25;
    g.beginPath(); g.moveTo(52, by); g.lineTo(298, by); g.stroke();
    let bx = 52 + (r % 2 ? 24 : 0);
    while (bx < 298) {
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by + 25); g.stroke();
      bx += 48;
    }
  }
  // マントル棚
  g.fillStyle = '#241609';
  g.fillRect(38, 238, 274, 16);
  // 炉内（暗）＋灰
  g.fillStyle = '#0A0603';
  g.beginPath();
  g.moveTo(96, 500); g.lineTo(96, 402);
  g.quadraticCurveTo(175, 332, 254, 402);
  g.lineTo(254, 500);
  g.closePath(); g.fill();
  g.fillStyle = '#2B2622';
  g.fillRect(96, 486, 158, 14);
  // ALL IS WELL が沈む煤（動的テキストがここへ浮かぶ）
  grad = g.createRadialGradient(400, 200, 10, 400, 200, 130);
  grad.addColorStop(0, 'rgba(8,6,4,0.55)');
  grad.addColorStop(1, 'rgba(8,6,4,0)');
  g.fillStyle = grad;
  g.fillRect(268, 88, 264, 224);
  // 円窓の枠受け（動的な海はこの内側に clip して描く）
  g.fillStyle = '#0E1522';
  g.beginPath(); g.arc(420, 145, 88, 0, Math.PI * 2); g.fill();
  return tex;
}

function drawStudySea(ctx, state) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  ctx.beginPath();
  ctx.arc(420, 145, 76, 0, Math.PI * 2);
  ctx.clip();
  const closeup = state.shotMode && state.cam.zoom > 1; // カモメ・クローズアップ: 窓の外は強いオレンジグラデ
  let grad = ctx.createLinearGradient(0, 69, 0, 145); // 夕暮れ空
  grad.addColorStop(0, closeup ? '#FF8A2E' : P.sky);
  grad.addColorStop(1, closeup ? '#FFD98F' : '#C77A5E');
  ctx.fillStyle = grad;
  ctx.fillRect(344, 69, 152, 78);
  grad = ctx.createLinearGradient(0, 145, 0, 222); // 海（クロースアップではシルエット化）
  grad.addColorStop(0, closeup ? '#6E3A1E' : P.seaLight);
  grad.addColorStop(1, closeup ? '#2A150B' : P.sea);
  ctx.fillStyle = grad;
  ctx.fillRect(344, 145, 152, 77);
  ctx.strokeStyle = '#E8B98F'; // 水平線
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(344, 145); ctx.lineTo(496, 145); ctx.stroke();
  // 遠くの灯台（窓の右、水平線上）
  ctx.fillStyle = '#C9CFD8';
  ctx.fillRect(466, 118, 9, 27);
  ctx.fillStyle = '#3A4656';
  ctx.fillRect(465, 112, 11, 6);
  if (state.flags.fireLit) { // 転調後、窓の外で灯台の光が回転
    const a = Math.sin(state.tick * 0.06) * 0.9;
    ctx.save();
    ctx.translate(470.5, 115);
    ctx.rotate(a);
    grad = ctx.createLinearGradient(0, 0, -130, 0);
    grad.addColorStop(0, 'rgba(255,230,160,0.85)');
    grad.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-130, -13); ctx.lineTo(-130, 13);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // カモメ（tick のみで飛ぶ）
  for (let i = 0; i < 3; i++) {
    const sp = 0.35 + hash2d(state.seed, 900 + i, 0) * 0.4;
    const gx = 344 + ((state.tick * sp + i * 61) % 170);
    const gy = 92 + i * 15 + Math.sin(state.tick * 0.07 + i) * 3;
    const flap = Math.sin(state.tick * 0.3 + i * 2) * 3;
    ctx.strokeStyle = 'rgba(235,240,248,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 7, gy);
    ctx.quadraticCurveTo(gx - 3, gy - 4 - flap, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 4 - flap, gx + 7, gy);
    ctx.stroke();
  }
  // 波（tick を量子化した hash2d で揺らぐ）
  ctx.strokeStyle = 'rgba(210,230,245,0.35)';
  ctx.lineWidth = 1;
  for (let w = 0; w < 4; w++) {
    const wy = 160 + w * 14;
    const ph = hash2d(state.seed, w, Math.floor(state.tick / 12)) * 6.283;
    ctx.beginPath();
    for (let x = 346; x <= 494; x += 12) {
      const yy = wy + Math.sin(x * 0.08 + ph) * 2;
      if (x === 346) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
  // 窓枠（寒側・高コントラスト）
  ctx.strokeStyle = '#1A1008';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(420, 145, 80, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = P.metal;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(420, 145, 76, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(344, 145); ctx.lineTo(496, 145);
  ctx.moveTo(420, 69); ctx.lineTo(420, 221);
  ctx.stroke();
}

function drawStudyFire(ctx, state) {
  if (!state.flags.fireLit || state.fireLitTick < 0) return;
  const g = Math.min(1, (state.tick - state.fireLitTick) / STUDY_CONFIG.FIRE_GLOW_FRAMES);
  const cx = 175;
  const cy = 492;
  for (let i = 0; i < 3; i++) { // 多段の炎（hash2d のみで揺らぐ）
    const fl = hash2d(state.seed, 100 + i, Math.floor(state.tick / 3));
    const hgt = (46 - i * 12) * g * (0.85 + fl * 0.3);
    const sway = (fl - 0.5) * 14;
    ctx.fillStyle = ['#C9541E', '#E8862F', '#FFD37A'][i];
    ctx.beginPath();
    ctx.moveTo(cx - (26 - i * 7), cy);
    ctx.quadraticCurveTo(cx - 10 + sway, cy - hgt * 0.6, cx + sway, cy - hgt);
    ctx.quadraticCurveTo(cx + 10 + sway, cy - hgt * 0.6, cx + (26 - i * 7), cy);
    ctx.closePath();
    ctx.fill();
  }
  for (let e = 0; e < 6; e++) { // 上昇する火の粉
    const ph = hash2d(state.seed, 200 + e, 0);
    const life = ((state.tick * (0.7 + ph) + e * 31) % 90) / 90;
    const ex = cx + Math.sin(life * 6 + e) * 14 + (ph - 0.5) * 22;
    const ey = cy - 20 - life * 130;
    ctx.fillStyle = 'rgba(255,190,110,' + ((1 - life) * 0.8 * g).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(ex, ey, 1.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawStudyKeyIcon(ctx, x, y) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = P.metalHi;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-8, 0, 5.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2.5, 0); ctx.lineTo(14, 0);
  ctx.moveTo(9, 0); ctx.lineTo(9, 6);
  ctx.moveTo(13, 0); ctx.lineTo(13, 5);
  ctx.stroke();
  ctx.restore();
}

function drawStudyFallingKey(ctx, state) {
  const kd = state.keyDrop;
  if (!kd.active) return;
  const P = STUDY_CONFIG.PALETTE;
  const sx = 336, sy = 44, cxx = 428, cyy = -18, ex = 466, ey = 212; // 空から窓辺へ
  const t = Math.min(1, (state.tick - kd.startTick) / STUDY_CONFIG.KEY_DROP_FRAMES);
  const age = kd.landed ? state.tick - kd.landTick : -1;
  if (!kd.landed || age < Math.floor(STUDY_CONFIG.SPARK_FRAMES * 0.6)) {
    const ta = kd.landed ? Math.max(0, 1 - age / (STUDY_CONFIG.SPARK_FRAMES * 0.6)) : 0.5;
    ctx.save(); // 落下軌跡の破線
    ctx.strokeStyle = 'rgba(242,217,138,' + ta.toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 7]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cxx, cyy, ex, ey);
    ctx.stroke();
    ctx.restore();
  }
  if (!kd.landed) {
    const mt = 1 - t;
    const kx = mt * mt * sx + 2 * mt * t * cxx + t * t * ex;
    const ky = mt * mt * sy + 2 * mt * t * cyy + t * t * ey;
    drawStudyKeyIcon(ctx, kx, ky);
  } else {
    ctx.save(); // 窓辺で光る鍵
    ctx.shadowColor = P.metalHi;
    ctx.shadowBlur = 10;
    drawStudyKeyIcon(ctx, ex, ey);
    ctx.restore();
    if (age >= 0 && age < STUDY_CONFIG.SPARK_FRAMES) { // 着地スパーク
      const a = 1 - age / STUDY_CONFIG.SPARK_FRAMES;
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const ang = hash2d(state.seed, i, kd.landTick) * Math.PI * 2;
        const r = 6 + age * 1.4 + hash2d(state.seed, 40 + i, kd.landTick) * 8;
        ctx.strokeStyle = 'rgba(255,230,170,' + (a * 0.9).toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(ex + Math.cos(ang) * r * 0.4, ey + Math.sin(ang) * r * 0.4);
        ctx.lineTo(ex + Math.cos(ang) * r, ey + Math.sin(ang) * r);
        ctx.stroke();
      }
    }
  }
}

function drawStudyDrawerLamp(ctx, x, y) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = P.metal; // 給油壷
  ctx.beginPath(); ctx.ellipse(0, 12, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-4, -6, 8, 16);
  ctx.fillStyle = 'rgba(127,168,201,0.5)'; // チムニー
  ctx.beginPath();
  ctx.moveTo(-9, -6); ctx.quadraticCurveTo(-11, -24, -4, -30);
  ctx.lineTo(4, -30); ctx.quadraticCurveTo(11, -24, 9, -6);
  ctx.closePath(); ctx.fill();
  const fl = 0.7 + hash2d(11, 5, Math.floor(stateTickOf(ctx) / 4)) * 0.3;
  ctx.fillStyle = P.ember; // かすかな炎
  ctx.beginPath(); ctx.ellipse(0, -14, 3, 6 * fl, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function stateTickOf(ctx) { return drawStudyDrawerLamp._tick || 0; }

function drawStudyDesk(ctx, state) {
  const P = STUDY_CONFIG.PALETTE;
  drawStudyDrawerLamp._tick = state.tick;
  ctx.fillStyle = 'rgba(5,7,14,0.5)'; // 接地影
  ctx.beginPath(); ctx.ellipse(745, 492, 150, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2E2013';
  ctx.fillRect(634, 368, 222, 118);
  ctx.fillStyle = P.wood; // 天板
  ctx.fillRect(624, 352, 242, 16);
  ctx.strokeStyle = P.outlineWarm;
  ctx.lineWidth = 3;
  ctx.strokeRect(624, 352, 242, 16);
  // 抽出し背後の窪み（開くとランプが現れる）
  ctx.fillStyle = '#120B05';
  ctx.fillRect(648, 380, 194, 62);
  if (state.flags.drawerOpen) drawStudyDrawerLamp(ctx, 700, 424);
  const openT = state.drawerAnimTick < 0 ? 0 : Math.min(1, (state.tick - state.drawerAnimTick) / 18);
  ctx.save();
  ctx.translate(openT * 74, 0); // 開錠アニメ（tick のみ）
  ctx.fillStyle = '#3B2917';
  ctx.fillRect(648, 380, 194, 62);
  ctx.strokeStyle = P.outlineWarm;
  ctx.lineWidth = 3;
  ctx.strokeRect(648, 380, 194, 62);
  ctx.fillStyle = P.metal;
  ctx.fillRect(770, 408, 26, 6); // 引手
  if (!state.flags.drawerOpen) { // 閉じた鍵穴が光る（カバー規定）
    const pulse = state.shotMode ? 1 : 0.55 + 0.45 * Math.sin(state.tick * 0.09);
    ctx.save();
    ctx.shadowColor = P.metalHi;
    ctx.shadowBlur = 8 + 6 * pulse;
    ctx.fillStyle = '#0A0703';
    ctx.beginPath(); ctx.arc(745, 409, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(742.5, 409, 5, 12);
    ctx.restore();
    ctx.strokeStyle = 'rgba(242,217,138,' + (state.shotMode ? 0.9 : 0.35 + 0.3 * pulse).toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(745, 409, 9, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// カモメが丸窓の框に着地し、くわえた大きめの鍵（半径20px級）を見せる主役描画（3-gull 専用）
function drawStudyGullHero(ctx, state) {
  const P = STUDY_CONFIG.PALETTE;
  ctx.save();
  const gx = 470, gy = 198; // 丸窓枠の右下（円周上）に着地
  // 胴（白・大きめ）
  ctx.fillStyle = '#F2F4F8';
  ctx.strokeStyle = '#1A1008';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(gx, gy - 16, 34, 22, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // たたんだ翼
  ctx.fillStyle = '#D8DEE8';
  ctx.beginPath(); ctx.ellipse(gx + 8, gy - 16, 22, 13, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // 尾羽
  ctx.fillStyle = '#C9D2DE';
  ctx.beginPath();
  ctx.moveTo(gx + 28, gy - 22); ctx.lineTo(gx + 52, gy - 30); ctx.lineTo(gx + 46, gy - 12);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // 頭（窓中心の方を向く）
  ctx.fillStyle = '#F7F9FC';
  ctx.beginPath(); ctx.arc(gx - 30, gy - 34, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // 目
  ctx.fillStyle = '#14181F';
  ctx.beginPath(); ctx.arc(gx - 34, gy - 37, 2.2, 0, Math.PI * 2); ctx.fill();
  // オレンジのくちばし（鍵をくわえる）
  ctx.fillStyle = '#E8923C';
  ctx.beginPath();
  ctx.moveTo(gx - 41, gy - 36); ctx.lineTo(gx - 57, gy - 31); ctx.lineTo(gx - 40, gy - 28);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // 框を掴む脚
  ctx.strokeStyle = '#E8923C';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(gx - 6, gy + 4); ctx.lineTo(gx - 8, gy + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx + 8, gy + 4); ctx.lineTo(gx + 7, gy + 12); ctx.stroke();
  // くわえた大きめの鍵（3倍スケールでbow半径約17px。オレンジ空に沈まぬよう影を添える）
  ctx.save();
  ctx.translate(gx - 66, gy - 24);
  ctx.rotate(0.5);
  ctx.scale(3, 3);
  ctx.shadowColor = 'rgba(42,21,11,0.9)';
  ctx.shadowBlur = 4;
  drawStudyKeyIcon(ctx, 0, 0);
  ctx.restore();
  ctx.restore();
}

// 本棚と日誌のクロースアップ・テクスチャ（初期化時に一度だけ生成。rnd はここだけで render 経路外）
function buildStudyJournalTexture() {
  const tex = document.createElement('canvas');
  tex.width = STUDY_CONFIG.WIDTH;
  tex.height = STUDY_CONFIG.HEIGHT;
  const g = tex.getContext('2d');
  const P = STUDY_CONFIG.PALETTE;
  const rnd = mulberry32(4242); // 初期化時のみ
  // 背景の壁（暖色暗）
  let grad = g.createLinearGradient(0, 0, 0, 540);
  grad.addColorStop(0, '#181009');
  grad.addColorStop(1, '#241708');
  g.fillStyle = grad;
  g.fillRect(0, 0, 960, 540);
  // 背後の本棚（ボケ風: 大きめの低コントラストな背表紙＋後述のヴェール）
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = 30 + shelf * 170;
    g.fillStyle = '#160E06';
    g.fillRect(40, sy, 880, 150);
    let bx = 48;
    while (bx < 900) {
      const bw = 38 + rnd() * 34;
      g.fillStyle = ['#4A2818', '#33404F', '#3E3020', '#47341F'][Math.floor(rnd() * 4)];
      g.fillRect(bx, sy + 6 + rnd() * 10, bw, 138 - rnd() * 22);
      bx += bw + 6;
    }
    g.fillStyle = '#2A1A0C'; // 棚板
    g.fillRect(40, sy + 150, 880, 18);
  }
  grad = g.createLinearGradient(0, 0, 0, 330); // ボケヴェール
  grad.addColorStop(0, 'rgba(26,17,9,0.45)');
  grad.addColorStop(1, 'rgba(26,17,9,0.18)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 960, 330);
  // 机の天板
  grad = g.createLinearGradient(0, 330, 0, 540);
  grad.addColorStop(0, '#2E2013');
  grad.addColorStop(1, '#4A3624');
  g.fillStyle = grad;
  g.fillRect(0, 330, 960, 210);
  g.strokeStyle = 'rgba(20,12,5,0.5)';
  g.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 350 + i * 50 + rnd() * 12;
    g.beginPath(); g.moveTo(0, y); g.lineTo(960, y + (rnd() - 0.5) * 10); g.stroke();
  }
  // 机の上の革表紙日誌（開いた状態）
  g.fillStyle = '#33200F'; // 革カバー
  roundRectStudy(g, 190, 322, 580, 206, 10);
  g.fill();
  g.strokeStyle = '#1A0E05';
  g.lineWidth = 4;
  roundRectStudy(g, 190, 322, 580, 206, 10);
  g.stroke();
  // 見開き2ページ（羊皮紙）
  g.fillStyle = P.parchment;
  g.fillRect(214, 336, 260, 178);
  g.fillRect(486, 336, 260, 178);
  grad = g.createLinearGradient(464, 0, 506, 0); // 中央の綴じ影
  grad.addColorStop(0, 'rgba(90,68,40,0)');
  grad.addColorStop(0.5, 'rgba(90,68,40,0.55)');
  grad.addColorStop(1, 'rgba(90,68,40,0)');
  g.fillStyle = grad;
  g.fillRect(464, 336, 42, 178);
  g.strokeStyle = P.parchmentEdge;
  g.lineWidth = 2;
  g.strokeRect(214, 336, 260, 178);
  g.strokeRect(486, 336, 260, 178);
  // 左ページ: 手描き風の灯台の落書き
  g.strokeStyle = P.ink;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(326, 474); g.lineTo(334, 402); g.lineTo(358, 402); g.lineTo(366, 474); // 塔身
  g.closePath(); g.stroke();
  g.beginPath(); g.rect(337, 386, 18, 14); g.stroke(); // 灯室
  for (let i = 0; i < 5; i++) { // 光線（上向き扇）
    const a = Math.PI + (i / 4) * Math.PI;
    g.beginPath();
    g.moveTo(346 + Math.cos(a) * 26, 393 + Math.sin(a) * 26);
    g.lineTo(346 + Math.cos(a) * 38, 393 + Math.sin(a) * 38);
    g.stroke();
  }
  // 落書きからヒント文への矢印
  g.beginPath();
  g.moveTo(392, 420);
  g.quadraticCurveTo(436, 398, 474, 412);
  g.stroke();
  g.beginPath();
  g.moveTo(474, 412); g.lineTo(463, 405);
  g.moveTo(474, 412); g.lineTo(465, 421);
  g.stroke();
  // 右ページ: ヒント文（20px以上・インク×羊皮紙で高コントラスト）
  g.fillStyle = P.ink;
  g.textAlign = 'center';
  g.font = 'bold 20px Georgia, serif';
  g.fillText('the hearth sleeps', 616, 404);
  g.fillText('until the lamp wakes it.', 616, 438);
  g.font = 'italic 18px Georgia, serif';
  g.fillText('\u2014 keeper\u2019s note \u2014', 616, 484);
  // 夕暮れの室内光（左上窓方向から暖色）＋ビネット
  grad = g.createRadialGradient(180, 60, 30, 180, 60, 700);
  grad.addColorStop(0, 'rgba(232,163,79,0.20)');
  grad.addColorStop(1, 'rgba(232,163,79,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 960, 540);
  grad = g.createRadialGradient(480, 270, 260, 480, 270, 640);
  grad.addColorStop(0, 'rgba(5,4,2,0)');
  grad.addColorStop(1, 'rgba(5,4,2,0.55)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 960, 540);
  return tex;
}

// ショットカメラ。render 側（04/05/06）は描画開始時に呼ぶ（shotMode でないか zoom=1 なら no-op）
function applyStudyCamera(ctx, state) {
  ctx.save();
  if (state.shotMode && state.cam.zoom > 1) {
    ctx.translate(480, 270);
    ctx.scale(state.cam.zoom, state.cam.zoom);
    ctx.translate(-state.cam.cx, -state.cam.cy);
  }
}

function renderRoom(ctx, state) {
  applyStudyCamera(ctx, state);
  if (!renderRoom._tex) renderRoom._tex = buildStudyRoomTexture(); // 初期化時に一度だけ生成
  ctx.drawImage(renderRoom._tex, 0, 0);
  drawStudySea(ctx, state);
  drawStudyFire(ctx, state);
  if (state.gullHero) drawStudyGullHero(ctx, state); // カモメが鍵をくわえた主役描画（着地小鍵と差し替え）
  else drawStudyFallingKey(ctx, state);
  drawStudyDesk(ctx, state);
  ctx.restore();
}

function drawStudyJournalCloseup(ctx, state) {
  if (!drawStudyJournalCloseup._tex) drawStudyJournalCloseup._tex = buildStudyJournalTexture(); // 初期化時に一度だけ生成
  ctx.drawImage(drawStudyJournalCloseup._tex, 0, 0);
}
