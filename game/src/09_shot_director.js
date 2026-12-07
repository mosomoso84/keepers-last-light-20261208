// 09_shot_director.js — ショット台本: mulberry32(seed) で Math.random を置換し、状態述語で条件待ちながら進行して静止画化する
function runShotScenario(shotName, seed) {
  const origRandom = Math.random;
  Math.random = mulberry32(seed >>> 0); // ショット初期化のイベント順決定のみ
  let state = null;
  try {
    state = createInitialPuzzleState(seed);
    // 固定フレーム数ではなく状態述語で待つ（上限付き）
    const wait = function (pred, maxTicks) {
      let guard = 0;
      while (!pred(state) && guard < maxTicks) { stepStudy(state); guard++; }
      return pred(state);
    };
    if (shotName === 'gull') {
      dispatchAction(state, { type: 'click', target: 'window' });
      wait(function (s) { return s.keyDrop.landed; }, 300);
      for (let i = 0; i < 10; i++) stepStudy(state); // 着地直後
      state.dialogue.queue = [];                       // クロースアップは台詞なし
      state.cam = { cx: 420, cy: 145, zoom: 3.2 };     // 丸窓クロースアップ（夕焼けオレンジが画面の大半）
      state.gullHero = true;                           // カモメが框に着地し鍵をくわえる
      state.pickupBanner = true;                       // "+ Brass Key" 大型バナー（極小ツールチップの代替）
    } else if (shotName === 'hint') {
      state.scene = 'journal';                         // 本棚と日誌の専用クロースアップ場面
      state.dialogue.queue = [];
      state.dialogue.current = 'The keeper\u2019s journal: \u2018feed the flame before the cold takes me.\u2019';
      state.dialogue.startTick = state.tick - 60;      // 全文表示済み
      state.cursor = { x: 600, y: 470 };               // 日誌のヒントページに手を添える
    } else if (shotName === 'cover') {
      dispatchAction(state, { type: 'click', target: 'window' });
      wait(function (s) { return s.flags.hasKey; }, 300); // マッチ＋鍵の2個所持
      state.dialogue.queue = [];
      state.dialogue.current = 'A brass key for the drawer. The hearth waits.';
      state.dialogue.startTick = state.tick - 60; // 全文表示済み
      state.cursor = { x: 745, y: 398 };           // カスタムカーソルが机の上
      state.hoverId = 'desk';                       // ツールチップ "Unlock Drawer with Brass Key"
    } else if (shotName === 'lamp') {
      dispatchAction(state, { type: 'click', target: 'window' });
      wait(function (s) { return s.flags.hasKey; }, 300);
      dispatchAction(state, { type: 'click', target: 'desk' });
      wait(function (s) { return s.flags.drawerOpen; }, 60);
      for (let i = 0; i < 24; i++) stepStudy(state); // 開き切り、ランプを手に取る瞬間
      state.cursor = { x: 700, y: 415 };            // 机 hotspot のツールチップ表示
      state.hoverId = 'desk';
    } else if (shotName === 'fire') {
      dispatchAction(state, { type: 'click', target: 'window' });
      wait(function (s) { return s.flags.hasKey; }, 300);
      dispatchAction(state, { type: 'click', target: 'desk' });
      wait(function (s) { return s.flags.hasLamp; }, 60);
      dispatchAction(state, { type: 'select', slot: 1 }); // ランプ選択
      dispatchAction(state, { type: 'click', target: 'hearth' });
      // 転調完了（fireGlow 到達）＋火の粉が昇るまで述語待ち
      wait(function (s) { return s.tick - s.fireLitTick >= STUDY_CONFIG.FIRE_GLOW_FRAMES + 30; }, 400);
      state.cursor = { x: 175, y: 420 };
      state.hoverId = 'hearth';
    }
    if (state) {
      state.shotMode = true; // ホットスポット脈動はピーク固定
      state.paused = true;   // render は paused でも継続（10 側）
    }
    window.__shotDone = true;
  } finally {
    Math.random = origRandom;
  }
  return state;
}
