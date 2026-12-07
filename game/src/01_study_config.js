// 01_study_config.js — 全体設定: 解像度・パレット・スロット数・テキスト/アニメ定数のみ（ロジックなし）
const STUDY_CONFIG = Object.freeze({
  WIDTH: 960,
  HEIGHT: 540,
  SLOTS: 5,
  PALETTE: Object.freeze({
    wallTop: '#141D2E',      // 寒色グラデ上端
    wallBottom: '#24344D',   // 寒色グラデ下端
    rim: '#D9785F',          // 夕暮れ rim light
    amber: '#E8A34F',        // 暖炉アンバー
    ember: '#FFC97A',        // 火の粉
    outlineCool: '#0B101D',  // 冷側輪郭（純黒禁止）
    outlineWarm: '#28160E',  // 暖側輪郭
    wood: '#3A2A1C',
    woodGrain: '#4A3624',
    brick: '#332018',
    brickMortar: '#241711',
    sea: '#1B3A52',
    seaLight: '#2C5878',
    sky: '#2E4A66',
    parchment: '#D8C49A',
    parchmentEdge: '#8A6F48',
    ink: '#2A1E10',
    text: '#FFF3DC',
    metal: '#B8913F',
    metalHi: '#F2D98A',
    glass: '#7FA8C9'
  }),
  // テキストサイズ（縮小耐性: 台詞は 20〜24px 太字＋ドロップシャドウ）
  DIALOGUE_FONT: 'bold 22px Georgia, "Times New Roman", serif',
  LABEL_FONT: 'bold 16px Georgia, serif',
  TIP_FONT: 'bold 15px Georgia, serif',
  BANNER_FONT: 'bold 30px Georgia, serif',
  // ホットスポット描画
  RING_STROKE: 3,
  RING_MIN_ALPHA: 0.45,
  // アニメはすべて state.tick ベースのフレーム定数
  TYPEWRITER_CHARS_PER_TICK: 2,
  KEY_DROP_FRAMES: 46,
  SPARK_FRAMES: 28,
  FIRE_GLOW_FRAMES: 90,
  NOISE_ALPHA: 0.04
});
