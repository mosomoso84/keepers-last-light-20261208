// 08_dialogue_box.js — 左下幅約60%の羊皮紙台詞箱。タイプライター表示は tick で確定論化、22px 太字＋ドロップシャドウ
function roundRectStudy(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapStudyText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const trial = cur ? cur + ' ' + words[i] : words[i];
    if (ctx.measureText(trial).width > maxW && cur) {
      lines.push(cur);
      cur = words[i];
    } else {
      cur = trial;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function renderDialogueBox(ctx, state) {
  const d = state.dialogue;
  if (!d.current && !d.queue.length) return;
  const P = STUDY_CONFIG.PALETTE;
  const bx = 24;
  const by = 430;
  const bw = 560; // 幅約60%
  const bh = 92;
  ctx.save();
  ctx.fillStyle = 'rgba(216,196,154,0.93)';
  roundRectStudy(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = P.parchmentEdge;
  ctx.lineWidth = 3;
  roundRectStudy(ctx, bx + 4, by + 4, bw - 8, bh - 8, 9);
  ctx.stroke();
  // タイプライター: 表示文字数は tick から決まる（時刻系は使わない）
  const full = d.current || '';
  const n = Math.min(full.length,
    Math.max(0, (state.tick - d.startTick) * STUDY_CONFIG.TYPEWRITER_CHARS_PER_TICK));
  const shown = full.slice(0, n);
  ctx.font = STUDY_CONFIG.DIALOGUE_FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.75)'; // ドロップシャドウ
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.shadowBlur = 3;
  ctx.fillStyle = P.ink;
  const lines = wrapStudyText(ctx, shown, bw - 44);
  for (let i = 0; i < lines.length && i < 3; i++) {
    ctx.fillText(lines[i], bx + 22, by + 36 + i * 28);
  }
  // 送りヒント（表示完了後のみ点滅）
  if (n >= full.length) {
    const blink = Math.floor(state.tick / 24) % 2 === 0;
    if (blink) {
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillStyle = 'rgba(60,42,20,0.9)';
      ctx.textAlign = 'right';
      ctx.fillText('\u25BC Enter', bx + bw - 16, by + bh - 12);
    }
  }
  ctx.restore();
}
