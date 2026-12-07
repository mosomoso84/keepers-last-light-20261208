// 02_puzzle_state.js — パズル状態・アクション消費・tick アニメ進行（クリックも台本も同じ経路）
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 描画内揺らぎ専用純関数（render 経路で Math.random を呼ばない）
function hash2d(seed, id, tick) {
  let h = (Math.imul(seed | 0, 374761393) + Math.imul(id | 0, 668265263) + Math.imul(tick | 0, 1274126577)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function createInitialPuzzleState(seed) {
  return {
    seed: seed >>> 0,
    tick: 0,
    paused: false,
    shotMode: false,
    flags: {
      hasKey: false,
      drawerOpen: false,
      hasLamp: false,
      fireLit: false,
      won: false,
      gullDropped: false,
      matchTried: false
    },
    inventory: ['matches', null, null, null, null], // 初期所持: マッチ1箱（スロット1）
    selectedSlot: -1,
    dialogue: { current: null, startTick: 0, queue: [] },
    facing: 'desk',   // window / desk / hearth
    pose: 'idle',     // idle / point / reassured
    cursor: { x: 480, y: 300 },
    hoverId: null,
    keyDrop: { active: false, startTick: -1, landed: false, landTick: -1 },
    drawerAnimTick: -1,
    fireLitTick: -1,
    pendingActions: [],
    cam: { cx: 480, cy: 270, zoom: 1 }, // ショットカメラ（shotMode かつ zoom>1 のときのみ作動）
    scene: 'room',                      // room / journal（ショット専用クロースアップ場面）
    gullHero: false,                    // カモメが窓框に着地し鍵をくわえるクローズアップ
    pickupBanner: false                 // "+ Brass Key" 取得演出バナー
  };
}

function pushStudyDialogue(state, text) {
  state.dialogue.queue.push(text);
}

function advanceStudyDialogue(state) {
  const d = state.dialogue;
  if (d.current === null) {
    if (d.queue.length) { d.current = d.queue.shift(); d.startTick = state.tick; }
    return;
  }
  const shown = (state.tick - d.startTick) * STUDY_CONFIG.TYPEWRITER_CHARS_PER_TICK;
  if (shown >= d.current.length) {
    if (d.queue.length) { d.current = d.queue.shift(); d.startTick = state.tick; }
    else { d.current = null; }
  } else {
    d.startTick = state.tick - 9999; // 未表示ならまず全文出す
  }
}

function applyStudyAction(state, action) {
  const f = state.flags;
  if (action.type === 'advance') { advanceStudyDialogue(state); return; }
  if (action.type === 'select') {
    state.selectedSlot = (state.selectedSlot === action.slot) ? -1 : action.slot;
    return;
  }
  if (action.type !== 'click') return;
  switch (action.target) {
    case 'window':
      if (!f.gullDropped) {
        f.gullDropped = true;
        state.keyDrop = { active: true, startTick: state.tick, landed: false, landTick: -1 };
        state.facing = 'window';
        state.pose = 'point';
        pushStudyDialogue(state, 'A gull! Something glints on the sill\u2026');
      }
      break;
    case 'desk':
      state.facing = 'desk';
      if (!f.drawerOpen) {
        if (f.hasKey) {
          f.drawerOpen = true;
          f.hasKey = false;
          f.hasLamp = true;
          state.inventory[1] = 'oilLamp'; // 鍵は消えランプがスロット2へ
          state.drawerAnimTick = state.tick;
          state.pose = 'point';
          pushStudyDialogue(state, 'The drawer yields an old oil lamp.');
        } else {
          pushStudyDialogue(state, 'Locked. A brass keyhole, no bigger than a coin.');
        }
      }
      break;
    case 'hearth':
      state.facing = 'hearth';
      if (f.fireLit) {
        pushStudyDialogue(state, 'The flame steadies. The watch holds.');
      } else if (state.inventory[state.selectedSlot] === 'oilLamp') {
        f.fireLit = true;
        f.won = true;
        state.fireLitTick = state.tick;
        state.pose = 'reassured';
        pushStudyDialogue(state, 'The hearth breathes again. All is well.');
      } else if (state.inventory[state.selectedSlot] === 'matches') {
        f.matchTried = true;
        pushStudyDialogue(state, 'The matches catch\u2026 but the hearth is cold and empty.');
      } else {
        pushStudyDialogue(state, 'Cold ash, and no flame to give it.');
      }
      break;
  }
}

function dispatchAction(state, action) {
  state.pendingActions.push(action); // クリックは stepStudy で消費される
}

function stepStudy(state) {
  state.tick++;
  while (state.pendingActions.length) {
    applyStudyAction(state, state.pendingActions.shift());
  }
  const kd = state.keyDrop;
  if (kd.active && !kd.landed && (state.tick - kd.startTick) >= STUDY_CONFIG.KEY_DROP_FRAMES) {
    kd.landed = true;
    kd.landTick = state.tick;
    state.flags.hasKey = true;
    state.inventory[1] = 'brassKey'; // 鍵がスロット2へ
  }
}
