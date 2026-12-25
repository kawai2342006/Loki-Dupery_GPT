// ============================================================
// DUPERY: THE OFFICE — Mobile UI & State Controller
// ============================================================

const STORAGE_KEY = 'dupery_office_v1_save';

const DEFAULT_META = {
  maxUnlockedTier: 1,
  unlockAllTiers: false,
  selectedTier: 1,
  selectedMode: 'standard', // 'easy' | 'standard' | 'challenge'
  clearedEasy: [],          // tier numbers cleared
  clearedStandard: [],      // tier numbers cleared
  clearedChallenge: [],     // tier numbers cleared
  casesSolved: 0,
  leadsWon: 0,
  activeRun: null,
  activeCase: null,
  activeStamps: null,
  emojiOnly: false,
  rosterLayout: 'compact',
  soundEnabled: true,
  bgmVolume: 0.45,
  bgmMuted: false,
  forceLandscape: false,
};

const TOOL_COLORS = [
  { id: 'good',    label: '好', hex: '#46c96e', text: '#082411' },
  { id: 'evil',    label: '惡', hex: '#f04740', text: '#ffffff' },
  { id: 'warn',    label: '疑', hex: '#f5c542', text: '#2b1e04' },
  { id: 'meddler', label: '攪', hex: '#9b59f5', text: '#ffffff' },
  { id: 'white',   label: '白', hex: '#f7f5f0', text: '#1a1714' },
  { id: 'cyan',    label: '青', hex: '#22e0f0', text: '#05282c' },
  { id: 'pink',    label: '粉', hex: '#f074d8', text: '#2a0724' },
  { id: 'black',   label: '黑', hex: '#121010', text: '#f3ecdd' },
];
const TOOL_COLOR_MAP = Object.fromEntries(TOOL_COLORS.map(c => [c.id, c]));

// Offscreen persistent drawing buffer (900x900) for zero-flicker re-renders & MS-Paint erasing
const DRAW_RES = 900;
let DRAW_BUF = null;
let DRAW_UNDO = [];
let DRAW_LOADED_CASE_KEY = null;

function ensureDrawBuf() {
  if (!DRAW_BUF && typeof document !== 'undefined' && document.createElement) {
    DRAW_BUF = document.createElement('canvas');
    DRAW_BUF.width = DRAW_RES;
    DRAW_BUF.height = DRAW_RES;
  }
  return DRAW_BUF;
}

function getCaseKey(g) {
  if (!g) return null;
  if (!g._caseUid) g._caseUid = 'c_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
  return g._caseUid;
}

function syncDrawBufferForCase(g, forceReload = false) {
  const buf = ensureDrawBuf();
  if (!buf) return;
  const key = getCaseKey(g);
  if (!forceReload && DRAW_LOADED_CASE_KEY === key) return;
  DRAW_LOADED_CASE_KEY = key;
  DRAW_UNDO = [];
  const ctx = buf.getContext('2d');
  ctx.clearRect(0, 0, DRAW_RES, DRAW_RES);
  if (g && g.drawDataUrl && typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      if (DRAW_LOADED_CASE_KEY !== key) return;
      ctx.clearRect(0, 0, DRAW_RES, DRAW_RES);
      ctx.drawImage(img, 0, 0, DRAW_RES, DRAW_RES);
      blitDrawBufferToVisible();
    };
    img.src = g.drawDataUrl;
  }
}

function blitDrawBufferToVisible() {
  const buf = ensureDrawBuf();
  if (!buf || typeof document === 'undefined') return;
  const vis = document.getElementById('board-draw-canvas');
  if (!vis || !vis.getContext) return;
  if (vis.width !== DRAW_RES) vis.width = DRAW_RES;
  if (vis.height !== DRAW_RES) vis.height = DRAW_RES;
  const vctx = vis.getContext('2d');
  vctx.clearRect(0, 0, DRAW_RES, DRAW_RES);
  vctx.drawImage(buf, 0, 0, DRAW_RES, DRAW_RES);
}

function pushDrawUndo() {
  const buf = ensureDrawBuf();
  if (!buf) return;
  try {
    DRAW_UNDO.push(buf.toDataURL('image/png'));
    if (DRAW_UNDO.length > 20) DRAW_UNDO.shift();
  } catch {}
}

function undoDraw() {
  const buf = ensureDrawBuf();
  if (!buf || DRAW_UNDO.length === 0 || !APP.game) return;
  const caseKey=getCaseKey(APP.game);
  const prevUrl = DRAW_UNDO.pop();
  const img = new Image();
  img.onload = () => {
    if(caseKey!==getCaseKey(APP.game))return;
    const ctx = buf.getContext('2d');
    ctx.clearRect(0, 0, DRAW_RES, DRAW_RES);
    ctx.drawImage(img, 0, 0, DRAW_RES, DRAW_RES);
    APP.game.drawDataUrl = prevUrl;
    blitDrawBufferToVisible();
    saveMeta(); render();
  };
  img.src = prevUrl;
}

function clearDrawCanvas() {
  const buf = ensureDrawBuf();
  if (!buf || !APP.game) return;
  pushDrawUndo();
  buf.getContext('2d').clearRect(0, 0, DRAW_RES, DRAW_RES);
  APP.game.drawDataUrl = null;
  blitDrawBufferToVisible();
  saveMeta(); render();
}

function clearBoardPins() {
  if (!APP.game) return;
  APP.game.boardPins = [];
  saveMeta();
  render();
}

function setToolMode(mode) {
  if (APP.game && APP.game.pendingAbility && mode !== 'interact') return;
  if(APP.game) APP.game.confirmArrestIdx=null;
  APP.toolMode = mode;
  if (mode !== 'interact') APP.hideAnnotations = false;
  if(APP.modal?.type==='tools'){
    if(mode==='interact') closeModal();
    else refreshToolPanel();
  }else render();
}

let APP = {
  meta: loadMeta(),
  screen: 'home', // 'home' | 'leads' | 'game' | 'stamps' | 'victory'
  leads: [],
  run: null,
  game: null,
  postStamps: null,
  victoryInfo: null,

  modal: null, // null | { type, ... }
  codexTab: 'roles', // 'roles' | 'quirks' | 'sets'
  codexCls: 'ALL',
  codexTier: 0, // 0 = all
  codexSearch: '',
  quickCfg: { tier: 1, mode: 'standard', size: 4, setId: 'random' },
  toolMode: 'interact', // 'interact' | 'pen' | 'eraser' | 'pin'
  toolColor: 'evil',
  penSize: 7,
  eraserSize: 34,
  hideAnnotations: false,
};

function modeLabelZh(mode) {
  return mode === 'easy' ? '簡單' : mode === 'challenge' ? '挑戰' : '標準';
}
function clearedArrForMode(m, mode) {
  if (mode === 'easy') {
    if (!Array.isArray(m.clearedEasy)) m.clearedEasy = [];
    return m.clearedEasy;
  }
  if (mode === 'challenge') {
    if (!Array.isArray(m.clearedChallenge)) m.clearedChallenge = [];
    return m.clearedChallenge;
  }
  if (!Array.isArray(m.clearedStandard)) m.clearedStandard = [];
  return m.clearedStandard;
}

function loadMeta() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_META, clearedEasy:[], clearedStandard:[], clearedChallenge:[] };
    const parsed = JSON.parse(raw);
    const m={ ...DEFAULT_META, ...parsed };
    if (!Array.isArray(m.clearedEasy)) m.clearedEasy = [];
    if (!Array.isArray(m.clearedStandard)) m.clearedStandard = [];
    if (!Array.isArray(m.clearedChallenge)) m.clearedChallenge = [];
    if (!['easy','standard','challenge'].includes(m.selectedMode)) m.selectedMode = 'standard';
    m.maxUnlockedTier=Math.max(1,Math.min(9,Number(m.maxUnlockedTier)||1));
    m.selectedTier=Math.max(1,Math.min(m.selectedTier,m.unlockAllTiers?9:m.maxUnlockedTier));
    m.bgmVolume=Math.max(0,Math.min(1,Number.isFinite(Number(m.bgmVolume))?Number(m.bgmVolume):0.45));
    m.bgmMuted=Boolean(m.bgmMuted);
    m.forceLandscape=Boolean(m.forceLandscape);
    return m;
  } catch {
    return { ...DEFAULT_META, clearedEasy:[], clearedStandard:[], clearedChallenge:[] };
  }
}

function tell(text){
  const el=document.getElementById('toast');
  el.textContent=text;
  el.classList.add('show');
  clearTimeout(tell.timer);
  tell.timer=setTimeout(()=>el.classList.remove('show'),3000);
}
// Store the current main investigation and the exact reward choices independently
// of what is currently on screen. Practice sessions never replace this slot.
function saveMeta(){
  const m=APP.meta;
  if(APP.run&&!APP.run.isQuickCase&&(APP.screen==='game'||APP.screen==='stamps')){
    m.activeRun=APP.run;
    m.activeCase=APP.screen==='game'?APP.game:null;
    m.activeStamps=APP.screen==='stamps'?APP.postStamps:null;
  }
  try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(m)); }
  catch(e){ tell('無法儲存進度，請檢查瀏覽器的儲存空間。'); }
}
function finishMainRun(){
  APP.meta.activeRun=null;
  APP.meta.activeCase=null;
  APP.meta.activeStamps=null;
}
function abandonRun(){
  if(!APP.run?.isQuickCase || APP.screen==='home') finishMainRun();
  APP.game=null; APP.run=null; APP.postStamps=null;
  APP.screen='home'; APP.modal=null; saveMeta(); render();
}
function goHome(){
  if(APP.screen==='game'&&APP.run?.isQuickCase&&!APP.run?.isDemo&&APP.game?.status==='playing'
    &&!confirm('離開會結束這次快速練習，主線存檔會保留。')) return;
  if(APP.game) APP.game.confirmArrestIdx=null;
  saveMeta();
  APP.game=null; APP.run=null; APP.postStamps=null;
  APP.screen='home'; APP.modal=null; render();
}
function resumeActiveRun(){
  const m=APP.meta;
  if(!m.activeRun)return;
  APP.run=m.activeRun;
  if(m.activeStamps){
    APP.postStamps=m.activeStamps; APP.game=null; APP.screen='stamps'; render(); return;
  }
  APP.game=m.activeCase||generateCase(APP.run);
  if(!APP.game){tell('未能載入案件，請再試一次。');return;}
  APP.game.confirmArrestIdx=null;
  if(!APP.game.boardPins) APP.game.boardPins=[];
  APP.toolMode='interact'; APP.hideAnnotations=false;
  syncDrawBufferForCase(APP.game,true);
  APP.screen='game'; saveMeta(); render();
}
function resetAllProgress(){
  if(!confirm('重置所有解鎖階級、調查進度與戰績？'))return;
  APP.meta={...DEFAULT_META,clearedEasy:[],clearedStandard:[],clearedChallenge:[],emojiOnly:APP.meta.emojiOnly,rosterLayout:APP.meta.rosterLayout,soundEnabled:APP.meta.soundEnabled,bgmVolume:APP.meta.bgmVolume,bgmMuted:APP.meta.bgmMuted,forceLandscape:APP.meta.forceLandscape};
  APP.run=null; APP.game=null; APP.postStamps=null; APP.modal=null; APP.screen='home';
  saveMeta();render();
}
function isNativeLandscapeLocked(){
  return Boolean(typeof document!=='undefined' && (document.fullscreenElement || document.webkitFullscreenElement));
}
function isForceLandscape(){
  return Boolean(APP?.meta?.forceLandscape && typeof window!=='undefined' && window.innerHeight>window.innerWidth);
}
function isEffectiveLandscape(){
  return isForceLandscape() || (typeof matchMedia==='function' && matchMedia('(orientation: landscape) and (min-width: 540px)').matches);
}
function syncOrientationMode(){
  if(typeof document==='undefined' || !document.documentElement) return false;
  const active=isForceLandscape();
  const nativeLock=isNativeLandscapeLocked();
  const prev=document.documentElement.classList.contains('force-landscape');
  const prevNative=document.documentElement.classList.contains('native-landscape-lock');
  document.documentElement.classList.toggle('force-landscape',active);
  document.documentElement.classList.toggle('native-landscape-lock',nativeLock);
  return prev!==active || prevNative!==nativeLock;
}
async function toggleForceLandscape(){
  if(isNativeLandscapeLocked()){
    APP.meta.forceLandscape=false;
    try{ screen?.orientation?.unlock?.(); }catch{}
    try{ await (document.exitFullscreen?.() || document.webkitExitFullscreen?.()); }catch{}
    syncOrientationMode();
    if(typeof window!=='undefined') window.scrollTo(0,0);
    saveMeta();
    render();
    if(APP.screen==='game') blitDrawBufferToVisible();
    return;
  }
  const active=isForceLandscape();
  if(!active && typeof document!=='undefined' && typeof matchMedia==='function' && matchMedia('(pointer: coarse)').matches && typeof document.documentElement?.requestFullscreen==='function' && typeof screen?.orientation?.lock==='function'){
    try{
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('landscape');
      APP.meta.forceLandscape=false;
      syncOrientationMode();
      saveMeta();
      render();
      if(APP.screen==='game') blitDrawBufferToVisible();
      return;
    }catch{
      try{ if(isNativeLandscapeLocked()) await document.exitFullscreen?.(); }catch{}
    }
  }
  APP.meta.forceLandscape=!active;
  syncOrientationMode();
  if(typeof window!=='undefined') window.scrollTo(0,0);
  saveMeta();
  render();
  if(APP.screen==='game') blitDrawBufferToVisible();
}
function renderRotateButton(extraCls=''){
  const active=isForceLandscape() || isNativeLandscapeLocked();
  const label=active?'返回直向模式':'切換至橫向模式';
  return `<button class="rotate-toggle ${extraCls}" type="button" aria-label="${label}" title="${label}" aria-pressed="${active}" onclick="toggleForceLandscape()">${icon(active?'shrink':'expand')}</button>`;
}
function toggleSandbox(){
  const m=APP.meta;
  m.unlockAllTiers=!m.unlockAllTiers;
  if(!m.unlockAllTiers) m.selectedTier=Math.min(m.maxUnlockedTier,m.selectedTier);
  saveMeta();render();
}
function sectionModal(mod){
  if(APP.modal){
    APP.modal.scroll=document.querySelector('.modal-sheet')?.scrollTop||0;
    mod.parent=APP.modal;
  }
  APP.modal=mod;render();
}
function closeModal(all=false){
  if(APP.modal?.type==='quick_done'){goHome();return;}
  APP.modal=all?null:(APP.modal?.parent||null);
  render();
}
let _restoringScrollUntil=0;
function render(){
  cardGesture.cancel();
  syncTileEffects();
  const root=document.getElementById('app');
  if(penaltyTimer && (APP.screen!=='game' || APP.game!==APP._lastRenderedGame)) clearMisArrest();
  const same=APP._lastRenderedScreen===APP.screen && APP._lastRenderedGame===APP.game;
  const sameTile=same&&APP.game&&APP._tile===APP.game.selectedIdx&&APP._state===APP.game.status&&APP._picking===!!APP.game.pendingAbility;
  const y=same?window.scrollY:0;
  const keep=same?['.roster-list',...(sameTile?['.docket']:[]),'.setup','.leads-screen','.stamps-screen']:[];
  const positions=keep.map(sel=>[sel,root.querySelector(sel)?.scrollTop||0]);
  const sameModal=APP.modal&&APP.modal===APP._modal && APP._tab===APP.codexTab;
  const sheetScroll=sameModal?root.querySelector('.modal-sheet')?.scrollTop||0:APP.modal?.scroll||0;
  if(APP.modal) APP.modal.scroll=0;
  const hadModal=!!APP._modal;
  if(!hadModal&&APP.modal) APP._returnFocus=document.activeElement?.getAttribute?.('onclick');
  const renderers={home:renderHome,leads:renderLeads,game:renderGame,stamps:renderStamps,victory:renderVictory};
  root.dataset.page=APP.screen;
  root.innerHTML=`<div id="scene" ${APP.modal?'inert aria-hidden="true"':''}>${renderers[APP.screen]()}</div>`+(APP.modal?renderModal():'');
  const courtOpening=judgeCue.sync();
  syncClockRingAudio(courtOpening ? GAVEL_END_MS/1000 : .28);
  document.documentElement.classList.toggle('modal-open',!!APP.modal);
  APP._lastRenderedScreen=APP.screen;
  APP._lastRenderedGame=APP.game;
  APP._modal=APP.modal;
  APP._tab=APP.codexTab;
  APP._tile=APP.game?.selectedIdx;
  APP._state=APP.game?.status;
  APP._picking=!!APP.game?.pendingAbility;
  let restoredScroll=false;
  for(const [sel,top] of positions){const el=root.querySelector(sel);if(el&&top>0){el.scrollTop=top;restoredScroll=true;}}
  if(APP.modal){
    const sheet=root.querySelector('.modal-sheet');
    sheet?.focus({preventScroll:true});
    if(sheet&&sheetScroll>0){sheet.scrollTop=sheetScroll;restoredScroll=true;}
  }else if(hadModal&&APP._returnFocus){
    Array.from(root.querySelectorAll('[onclick]')).find(el=>el.getAttribute('onclick')===APP._returnFocus)?.focus({preventScroll:true});
  }
  if(window.scrollY!==y){window.scrollTo(0,y);restoredScroll=true;}
  if(restoredScroll)_restoringScrollUntil=performance.now()+140;
  if(APP.screen==='game'&&APP.game){
    attachBoardOverlay();
    if(APP.modal?.type==='time_picker') attachTimePicker();
    // Keep the chosen address and actions together on short portrait displays.
    if(same&&!sameTile&&!APP.modal&&!hadModal&&!(APP.game.status==="playing"&&!APP.game.pendingAbility&&APP.game.board[APP.game.selectedIdx]?.type==="role")&&!isEffectiveLandscape()&&matchMedia('(orientation:portrait)').matches){
      const actions=root.querySelector('.banner-ability,.outcome,.insp-actions,.insp-head');
      if(actions&&actions.getBoundingClientRect().bottom>innerHeight-12){
        actions.scrollIntoView({block:'nearest',inline:'nearest'});
      }
    }
  }
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(APP.modal) closeModal();
    else if(APP.game?.pendingAbility)cancelPendingAbility();
    else if(APP.game?.confirmArrestIdx!=null){APP.game.confirmArrestIdx=null;render();}
    else if(APP.screen==='game'&&APP.toolMode!=='interact')setToolMode('interact');
    else if(APP.screen==='leads')goHome();
  }else if((e.key==='Enter'||e.key===' ')&&e.target.matches('.stamp-card[role="button"]')){
    e.preventDefault(); e.target.click();
  }else if(e.key==='Enter'&&APP.modal?.type==='time_picker'&&!e.target.closest?.('button')){
    e.preventDefault(); confirmTimePicker();
  }
});

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const SPEECH_CLS_TOKEN_MAP = {
  '老實人': 'Innocent',
  '攪局者': 'Meddler',
  '爪牙': 'Underling',
  '叛徒': 'Traitor',
};

function renderRichSpeech(text) {
  return esc(text).replace(/(老實人|攪局者|爪牙|叛徒)/g, m => {
    const cls = SPEECH_CLS_TOKEN_MAP[m];
    return cls ? `<span class="speech-cls speech-cls-${cls}">${m}</span>` : m;
  });
}

function renderObscuredInline(escapedHtml) {
  return escapedHtml.replace(/▪/g, '<i class="ob-sq" aria-hidden="true"></i><wbr>');
}

function renderObscuredSpeech(text) {
  return renderObscuredInline(esc(obscureText(text)));
}

function isTierUnlocked(t) {
  return APP.meta.unlockAllTiers || t <= APP.meta.maxUnlockedTier;
}

// ============================================================
// Navigation & Game Flow Actions
// ============================================================
function startNewLeadFlow() {
  const t = APP.meta.selectedTier;
  const m = APP.meta.selectedMode;
  if (!isTierUnlocked(t)) return;
  APP.leads = generateLeads(t, m);
  APP.screen = 'leads';
  render();
}

function refreshLeads() {
  APP.leads = generateLeads(APP.meta.selectedTier, APP.meta.selectedMode);
  render();
}

function pickLead(idx) {
  const lead = APP.leads[idx];
  if (!lead) return;
  if(APP.meta.activeRun&&!confirm('接手新案件會取代之前的主線存檔，確定繼續？'))return;
  const nextRun=createRunFromLead(lead), nextGame=generateCase(nextRun);
  if(!nextGame){tell('未能建立案件，請換一批線索。');return;}
  APP.run=nextRun; APP.game=nextGame; APP.postStamps=null;
  APP.toolMode = 'interact';
  APP.hideAnnotations = false;
  syncDrawBufferForCase(APP.game, true);
  APP.screen = 'game';

  saveMeta();
  render();
}

function startQuickCase() {
  const cfg = APP.quickCfg;
  const t = Math.min(cfg.tier, APP.meta.unlockAllTiers ? 9 : APP.meta.maxUnlockedTier);
  const sets = getUnlockedSets(t);
  let chosenSet = sets.find(s => s.id === cfg.setId);
  if (!chosenSet) chosenSet = pick(sets);
  const chaosQuirks = [];
  const run = {
    leadId: 'quick_' + Date.now(),
    mode: cfg.mode,
    tier: t,
    setId: chosenSet.id,
    setNameZh: chosenSet.zh,
    setNameEn: chosenSet.en,
    primeSuspects: chosenSet.roles.slice(),
    leadRoles: buildLeadRolePool(t, chosenSet.roles),
    difficultyRange: getLeadDifficultyRange(cfg.mode, t, true),
    boardSize: cfg.size,
    sizeIncreaseAt: 0,
    casesTotal: 1,
    caseIndex: 1,
    rep: 6,
    maxRep: 6,
    quirks: chaosQuirks,
    chaosQuirks,
    publicUnrest: false,
    alwaysInPlay: [],
    alwaysSuspected: [],
    neverInPlay: [],
    stampsHistory: [],
    isQuickCase: true,
  };
  const game=generateCase(run);
  if(!game){tell('未能建立案件，請試另一組合。');return;}
  APP.run=run; APP.game=game; APP.postStamps=null;
  APP.toolMode = 'interact';
  APP.hideAnnotations = false;
  syncDrawBufferForCase(APP.game, true);
  APP.modal = null;
  APP.screen = 'game';

  render();
}

function proceedAfterCaseWin() {
  const run = APP.run;
  const g = APP.game;
  if (!run || !g || g.status !== 'won') return;
  if(g.settled)return;
  g.settled=true;
  if(!run.isDemo) APP.meta.casesSolved++;
  run.rep = g.rep;

  if (run.isQuickCase) {
    saveMeta();
    APP.modal = { type: 'quick_done' };
    render();
    return;
  }

  // Check if Lead Completed!
  if (run.caseIndex >= run.casesTotal) {
    APP.meta.leadsWon++;
    const arr = clearedArrForMode(APP.meta, run.mode);
    if (!arr.includes(run.tier)) arr.push(run.tier);

    let unlockedNewTier = null;
    if (run.tier >= APP.meta.maxUnlockedTier && run.tier < 9 && APP.meta.maxUnlockedTier < 9) {
      APP.meta.maxUnlockedTier = run.tier + 1;
      APP.meta.selectedTier = APP.meta.maxUnlockedTier;
      unlockedNewTier = APP.meta.maxUnlockedTier;
    }

    APP.victoryInfo = {
      tier: run.tier,
      mode: run.mode,
      setNameZh: run.setNameZh,
      casesTotal: run.casesTotal,
      finalRep: run.rep,
      stampsHistory: run.stampsHistory.slice(),
      unlockedNewTier,
    };
    APP.run = null;
    APP.game = null;
    finishMainRun();
    APP.screen = 'victory';
    saveMeta();
    render();
    return;
  }

  // Otherwise generate Post-Case Stamps!
  APP.postStamps = generatePostCaseStamps(run);
  APP.screen = 'stamps';
  saveMeta();
  render();
}

function choosePostStamp(idx) {
  if (!APP.postStamps || !APP.run) return;
  const stamp = APP.postStamps.stamps[idx];
  if (!stamp) return;
  const nextRun = JSON.parse(JSON.stringify(APP.run));
  applyPostCaseStamp(nextRun, stamp);
  nextRun.caseIndex++;
  const nextGame=generateCase(nextRun);
  if(!nextGame){tell('未能建立案件，請重試。');return;}
  APP.run = nextRun;
  APP.postStamps = null;
  APP.game = nextGame;
  APP.toolMode = 'interact';
  APP.hideAnnotations = false;
  syncDrawBufferForCase(APP.game, true);
  APP.screen = 'game';

  saveMeta();
  render();
}

// ============================================================
// Offline Web Audio SFX (100% procedural, zero external files)
// ============================================================
// A close, dry wooden impact with the pitch of a hardwood block and
// short early reflections. The sound generator has its own RNG.
const GAVEL_HITS_MS = [430, 1060];
const GAVEL_END_MS = 1690;
function makeGavelSample(rate) {
  const samples = new Float32Array(Math.ceil(rate * .51));
  let seed=96147, low=0, slow=0;
  const tau=2*Math.PI;
  const modes=[[176,.29,.062],[318,.40,.053],[491,.31,.044],[768,.23,.034],
    [1185,.27,.022],[1720,.21,.018],[2396,.12,.013],[3617,.08,.009]];
  const dry=new Float32Array(samples.length);
  for(let i=0;i<dry.length;i++) {
    const t=i/rate;
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=Math.min(.95,21500/rate)*(noise-low);
    slow+=Math.min(.95,4000/rate)*(low-slow);
    let x=(low-slow)*1.24*Math.exp(-t/.010)+noise*.32*Math.exp(-t/.0026);
    const bend=t+.00034*(1-Math.exp(-t/.005));
    for(const [hz,volume,decay] of modes) x+=volume*Math.sin(tau*hz*bend)*Math.exp(-t/decay);
    dry[i]=Math.tanh(x*1.12)*Math.min(1,t/.00065);
  }
  samples.set(dry);
  for(const [time,weight] of [[.017,.17],[.023,-.11],[.039,.1],[.056,.076],[.076,-.06],[.095,.047],[.124,.033],[.160,-.026],[.197,.018],[.25,-.012]]) {
    const delay=Math.round(rate*time);
    for(let i=delay;i<samples.length;i++)samples[i]+=dry[i-delay]*weight;
  }
  return samples;
}

// Realistic procedural wooden door knock hit (hollow timber panel modes +
// knuckle slap transient + dry office corridor early reflections).
function makeDoorKnockHit(rate, seedInit = 41827, toneShift = 1.0) {
  const samples = new Float32Array(Math.ceil(rate * 0.24));
  let seed = seedInit >>> 0, lp1 = 0, lp2 = 0, lp3 = 0;
  const tau = 2 * Math.PI;
  // Hollow office wood door modes (cavity thump + panel body + veneer snap)
  const modes = [
    [114 * toneShift, 0.44, 0.046],
    [176 * toneShift, 0.52, 0.038],
    [278 * toneShift, 0.36, 0.028],
    [436 * toneShift, 0.25, 0.021],
    [688 * toneShift, 0.18, 0.015],
    [1085 * toneShift, 0.14, 0.010],
    [1640 * toneShift, 0.09, 0.007],
    [2380 * toneShift, 0.05, 0.0045],
  ];
  const dry = new Float32Array(samples.length);
  const a1 = Math.min(0.95, 16500 / rate);
  const a2 = Math.min(0.95, 3400 / rate);
  const a3 = Math.min(0.95, 780 / rate);
  for (let i = 0; i < dry.length; i++) {
    const t = i / rate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const n = seed / 2147483648 - 1;
    lp1 += a1 * (n - lp1);
    lp2 += a2 * (lp1 - lp2);
    lp3 += a3 * (lp2 - lp3);
    // Crisp knuckle skin-on-wood slap + mid-wood burst + muted hollow thud
    const slap = (lp1 - lp2) * 0.72 * Math.exp(-t / 0.0028);
    const woody = (lp2 - lp3) * 0.96 * Math.exp(-t / 0.0085);
    const thud = lp3 * 0.58 * Math.exp(-t / 0.022);
    // Slight compliant pitch bend right at impact
    const bend = t + 0.00048 * (1 - Math.exp(-t / 0.0065));
    let x = slap + woody + thud;
    for (const [hz, vol, dec] of modes) {
      x += vol * Math.sin(tau * hz * bend) * Math.exp(-t / dec);
    }
    const attack = Math.min(1, t / 0.0009);
    dry[i] = Math.tanh(x * 1.08) * attack;
  }
  samples.set(dry);
  // Tight noir office hallway early reflections
  const refs = [
    [0.013, 0.16], [0.021, -0.11], [0.033, 0.085],
    [0.047, -0.062], [0.066, 0.044], [0.092, -0.028], [0.126, 0.017],
  ];
  for (const [time, w] of refs) {
    const d = Math.round(rate * time);
    for (let i = d; i < samples.length; i++) samples[i] += dry[i - d] * w;
  }
  return samples;
}

// Delicate brass office door latch click (heard softly when a suspect answers)
function makeDoorLatchSample(rate) {
  const samples = new Float32Array(Math.ceil(rate * 0.14));
  let seed = 73191, lp = 0, hp = 0;
  const tau = 2 * Math.PI;
  const aLp = Math.min(0.95, 19000 / rate);
  const aHp = Math.min(0.95, 4200 / rate);
  const clicks = [
    { at: 0.0,   amp: 0.52, pitch: 1.0,  dec: 0.008 },
    { at: 0.038, amp: 0.78, pitch: 1.14, dec: 0.012 },
  ];
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const n = seed / 2147483648 - 1;
    lp += aLp * (n - lp);
    hp += aHp * (lp - hp);
    const grit = lp - hp;
    let x = 0;
    for (const c of clicks) {
      const dt = t - c.at;
      if (dt < 0) continue;
      const env = Math.exp(-dt / c.dec) * Math.min(1, dt / 0.0005);
      x += c.amp * (
        grit * 0.55 * Math.exp(-dt / 0.0035) +
        (0.32 * Math.sin(tau * 1860 * c.pitch * dt) +
         0.26 * Math.sin(tau * 3190 * c.pitch * dt) +
         0.16 * Math.sin(tau * 4720 * c.pitch * dt) +
         0.24 * Math.sin(tau * 215 * dt) * Math.exp(-dt / 0.016)) * env
      );
    }
    samples[i] = Math.tanh(x * 0.9);
  }
  return samples;
}

// Locked brass doorknob jiggle / deadbolt rattle (for Landlord/Fugitive/Wanderer/Hermit/Travel Agent)
function makeDoorLockedSample(rate) {
  const samples = new Float32Array(Math.ceil(rate * 0.34));
  let seed = 88213, lp = 0, bp = 0;
  const tau = 2 * Math.PI;
  const a1 = Math.min(0.95, 14000 / rate);
  const a2 = Math.min(0.95, 2200 / rate);
  const hits = [
    { at: 0.000, amp: 0.72, p: 0.96 },
    { at: 0.052, amp: 0.55, p: 1.08 },
    { at: 0.145, amp: 0.86, p: 0.92 },
    { at: 0.198, amp: 0.62, p: 1.05 },
  ];
  const dry = new Float32Array(samples.length);
  for (let i = 0; i < dry.length; i++) {
    const t = i / rate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const n = seed / 2147483648 - 1;
    lp += a1 * (n - lp);
    bp += a2 * (lp - bp);
    const metal = lp - bp;
    let x = 0;
    for (const h of hits) {
      const dt = t - h.at;
      if (dt < 0) continue;
      const att = Math.min(1, dt / 0.0008);
      x += h.amp * att * (
        metal * 0.65 * Math.exp(-dt / 0.007) +
        0.38 * Math.sin(tau * 158 * h.p * dt) * Math.exp(-dt / 0.022) +
        0.24 * Math.sin(tau * 980 * h.p * dt) * Math.exp(-dt / 0.015) +
        0.26 * Math.sin(tau * 1940 * h.p * dt) * Math.exp(-dt / 0.012) +
        0.18 * Math.sin(tau * 3340 * h.p * dt) * Math.exp(-dt / 0.009)
      );
    }
    dry[i] = Math.tanh(x * 0.95);
  }
  samples.set(dry);
  for (const [time, w] of [[0.015, 0.14], [0.031, -0.08], [0.054, 0.04]]) {
    const d = Math.round(rate * time);
    for (let i = d; i < samples.length; i++) samples[i] += dry[i - d] * w;
  }
  return samples;
}

// Heavy arrest Foley: steel handcuff chain clinks + ratchet snap + iron cell gate slam
// (with precinct stone hallway reverb; pure procedural physical modeling).
function makeArrestFoleySample(rate, includeGate = true) {
  const dur = includeGate ? 0.88 : 0.28;
  const samples = new Float32Array(Math.ceil(rate * dur));
  let seed = includeGate ? 55421 : 61209;
  let lpHi = 0, lpMid = 0, lpLow = 0;
  const tau = 2 * Math.PI;
  const aHi = Math.min(0.95, 22000 / rate);
  const aMid = Math.min(0.95, 5200 / rate);
  const aLow = Math.min(0.95, 1100 / rate);

  // Stage 1a: Steel chain link jingles
  const links = [
    { at: 0.004, amp: 0.36, p: 0.95, dec: 0.024 },
    { at: 0.029, amp: 0.44, p: 1.07, dec: 0.028 },
    { at: 0.056, amp: 0.38, p: 0.91, dec: 0.022 },
    { at: 0.081, amp: 0.48, p: 1.13, dec: 0.030 },
  ];
  // Stage 1b: Handcuff ratchet teeth zip + locking pawl snap
  const teeth = [
    { at: 0.104, amp: 0.42, p: 0.96 },
    { at: 0.123, amp: 0.48, p: 1.04 },
    { at: 0.141, amp: 0.54, p: 1.12 },
    { at: 0.158, amp: 0.60, p: 1.20 },
  ];
  const snapAt = 0.184;

  // Stage 2: Heavy iron cell gate slide + massive slam + latch rebound clank
  const slideStart = 0.215, slideEnd = 0.264;
  const slamAt = 0.266;
  const reboundAt = 0.324;
  const ironModes = [
    [66,   0.52, 0.135],
    [112,  0.48, 0.120],
    [174,  0.34, 0.105],
    [248,  0.26, 0.150],
    [396,  0.22, 0.175],
    [618,  0.19, 0.165],
    [892,  0.16, 0.145],
    [1345, 0.14, 0.115],
    [1990, 0.11, 0.085],
    [2810, 0.08, 0.058],
    [3940, 0.05, 0.036],
  ].map(([hz, vol, dec]) => {
    const e = Math.exp(-1 / (rate * dec)), w = tau * hz / rate;
    return { vol, c: Math.cos(w) * e, s: Math.sin(w) * e, re: 0, im: 1 };
  });
  const chainModes = [2410, 3230, 4680, 6190, 8140];
  const slamIdx = Math.floor(slamAt * rate);

  const dry = new Float32Array(samples.length);
  for (let i = 0; i < dry.length; i++) {
    const t = i / rate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const n = seed / 2147483648 - 1;
    lpHi += aHi * (n - lpHi);
    lpMid += aMid * (lpHi - lpMid);
    lpLow += aLow * (lpMid - lpLow);
    const hiss = lpHi - lpMid;
    const midN = lpMid - lpLow;
    let x = 0;

    // Chain clinks (0..0.21s)
    if (t < 0.21) {
      for (const lk of links) {
        const dt = t - lk.at;
        if (dt < 0 || dt > 0.11) continue;
        const att = Math.min(1, dt / 0.0006);
        const env = Math.exp(-dt / lk.dec) * att;
        let ring = hiss * 0.42 * Math.exp(-dt / 0.0055);
        for (let m = 0; m < chainModes.length; m++) {
          ring += (0.20 / (1 + m * 0.32)) * Math.sin(tau * chainModes[m] * lk.p * dt) * env;
        }
        x += lk.amp * ring;
      }
    }

    // Ratchet clicks (0.104..0.205s)
    if (t >= 0.104 && t < 0.205) {
      for (const th of teeth) {
        const dt = t - th.at;
        if (dt < 0 || dt > 0.036) continue;
        const att = Math.min(1, dt / 0.0004);
        x += th.amp * att * (
          hiss * 0.58 * Math.exp(-dt / 0.0038) +
          (0.28 * Math.sin(tau * 3350 * th.p * dt) +
           0.22 * Math.sin(tau * 5180 * th.p * dt)) * Math.exp(-dt / 0.0085)
        );
      }
    }

    // Handcuff lock snap
    if (t >= snapAt && t < snapAt + 0.15) {
      const dt = t - snapAt;
      const att = Math.min(1, dt / 0.0005);
      const bend = dt + 0.0003 * (1 - Math.exp(-dt / 0.006));
      x += 0.85 * att * (
        hiss * 0.55 * Math.exp(-dt / 0.006) +
        midN * 0.48 * Math.exp(-dt / 0.011) +
        0.34 * Math.sin(tau * 360 * bend) * Math.exp(-dt / 0.018) +
        0.24 * Math.sin(tau * 1890 * dt) * Math.exp(-dt / 0.042) +
        0.19 * Math.sin(tau * 3140 * dt) * Math.exp(-dt / 0.032) +
        0.13 * Math.sin(tau * 5240 * dt) * Math.exp(-dt / 0.022)
      );
    }

    if (includeGate) {
      // Brief iron rail friction right before slam
      if (t >= slideStart && t <= slideEnd) {
        const u = (t - slideStart) / (slideEnd - slideStart);
        const env = Math.sin(Math.PI * u);
        x += 0.24 * env * (
          midN * 0.72 +
          0.25 * Math.sin(tau * (780 + 340 * u) * t) +
          0.14 * Math.sin(tau * (1540 + 420 * u) * t)
        );
      }

      // Main heavy iron prison gate slam (fast 2D damped-phasor modal bank)
      if (i >= slamIdx) {
        const dt = t - slamAt;
        const att = dt < 0.0012 ? dt / 0.0012 : 1;
        let g = dt < 0.22
          ? (hiss * 0.52 * Math.exp(-dt / 0.009) +
             midN * 0.85 * Math.exp(-dt / 0.022) +
             lpLow * 0.92 * Math.exp(-dt / 0.045))
          : 0;
        for (let m = 0; m < ironModes.length; m++) {
          const md = ironModes[m];
          const re = md.re * md.c - md.im * md.s;
          const im = md.re * md.s + md.im * md.c;
          md.re = re; md.im = im;
          g += md.vol * re;
        }
        x += 0.92 * att * g;
      }

      // Secondary heavy steel latch catch rebound ("咔！")
      if (t >= reboundAt && t < reboundAt + 0.30) {
        const dt = t - reboundAt;
        const att = dt < 0.0008 ? dt / 0.0008 : 1;
        x += 0.52 * att * (
          hiss * 0.45 * Math.exp(-dt / 0.008) +
          midN * 0.55 * Math.exp(-dt / 0.016) +
          0.30 * Math.sin(tau * 185 * dt) * Math.exp(-dt / 0.042) +
          0.22 * Math.sin(tau * 760 * dt) * Math.exp(-dt / 0.068) +
          0.18 * Math.sin(tau * 1680 * dt) * Math.exp(-dt / 0.052) +
          0.12 * Math.sin(tau * 3120 * dt) * Math.exp(-dt / 0.032)
        );
      }
    }

    dry[i] = Math.tanh(x * 0.96);
  }

  samples.set(dry);
  // Precinct corridor / cell-block stone reflections
  const reflections = includeGate
    ? [[0.019, 0.21], [0.031, -0.15], [0.049, 0.13], [0.074, -0.10],
       [0.108, 0.08], [0.149, -0.06], [0.198, 0.045], [0.262, -0.030], [0.335, 0.018]]
    : [[0.014, 0.15], [0.026, -0.09], [0.044, 0.05]];
  for (const [time, w] of reflections) {
    const d = Math.round(rate * time);
    for (let i = d; i < samples.length; i++) samples[i] += dry[i - d] * w;
  }
  // Gentle peak normalization so phone/headphone speakers stay crisp without clipping
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  if (peak > 0.9) {
    const sc = 0.9 / peak;
    for (let i = 0; i < samples.length; i++) samples[i] *= sc;
  }
  return samples;
}

const SFX = (() => {
  let ctx = null, noiseBuf = null, primed = false;
  let knockBufs = null, knockRate = 0, lastKnockVar = -1;
  let latchBuf = null, lockedBuf = null, arrestBuf = null, arrestFailBuf = null;
  function getCtx() {
    if (ctx) return ctx;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
    return ctx;
  }
  function getNoise(ac) {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    const len = Math.floor(ac.sampleRate * 0.45);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseBuf = buf;
    return buf;
  }
  function toBuf(ac, wave) {
    const buf = ac.createBuffer(1, wave.length, ac.sampleRate);
    buf.getChannelData(0).set(wave);
    return buf;
  }
  function ensureDoorBufs(ac) {
    if (knockBufs && knockRate === ac.sampleRate) return;
    knockRate = ac.sampleRate;
    knockBufs = [
      toBuf(ac, makeDoorKnockHit(ac.sampleRate, 41827, 0.95)),
      toBuf(ac, makeDoorKnockHit(ac.sampleRate, 52913, 1.00)),
      toBuf(ac, makeDoorKnockHit(ac.sampleRate, 63709, 1.06)),
    ];
    latchBuf = toBuf(ac, makeDoorLatchSample(ac.sampleRate));
    lockedBuf = toBuf(ac, makeDoorLockedSample(ac.sampleRate));
  }
  function ensureArrestBufs(ac) {
    if (arrestBuf && arrestBuf.sampleRate === ac.sampleRate) return;
    arrestBuf = toBuf(ac, makeArrestFoleySample(ac.sampleRate, true));
    arrestFailBuf = toBuf(ac, makeArrestFoleySample(ac.sampleRate, false));
  }
  function unlock() {
    if (!APP?.meta?.soundEnabled) return;
    const ac = getCtx();
    if (!ac) return;
    try {
      if (ac.state !== 'running') ac.resume().catch(() => {});
      if (!primed) {
        primed = true;
        const src = ac.createBufferSource();
        src.buffer = ac.createBuffer(1, 1, ac.sampleRate);
        src.connect(ac.destination);
        src.start(0);
      }
    } catch {}
  }
  function run(fn) {
    if (!APP?.meta?.soundEnabled) return;
    const ac = getCtx();
    if (!ac) return;
    try {
      if (ac.state === 'running') {
        fn(ac);
      } else {
        ac.resume().then(() => {
          if (ac.state === 'running') {
            try { fn(ac); } catch {}
          }
        }).catch(() => {});
      }
    } catch {}
  }
  // Multi-variant wooden office door knock (6 natural rhythms + subtle door unlatch)
  const KNOCK_PATTERNS = [
    // [offsetSec, vol, rateShift, bufIdx]
    [[0.000, 0.86, 0.97, 0], [0.132, 1.00, 1.03, 1]],
    [[0.000, 0.84, 0.98, 1], [0.114, 0.94, 1.02, 2], [0.240, 1.00, 0.99, 0]],
    [[0.000, 0.92, 0.94, 0], [0.158, 0.98, 1.01, 1]],
    [[0.000, 0.80, 1.03, 2], [0.104, 0.90, 1.06, 1], [0.224, 0.96, 1.00, 2]],
    [[0.000, 0.90, 0.96, 1], [0.142, 0.86, 0.99, 0], [0.286, 1.00, 1.04, 1]],
    [[0.000, 0.88, 1.01, 2], [0.126, 0.98, 0.97, 0]],
  ];
  function playKnock(ac, blocked = false) {
    ensureDoorBufs(ac);
    const now = ac.currentTime + 0.006;
    const master = ac.createGain();
    master.gain.setValueAtTime(0.94, now);
    master.connect(ac.destination);

    // Pick a knock variation different from last time
    let v = Math.floor(Math.random() * KNOCK_PATTERNS.length);
    if (v === lastKnockVar) v = (v + 1) % KNOCK_PATTERNS.length;
    lastKnockVar = v;
    const pattern = blocked ? KNOCK_PATTERNS[0] : KNOCK_PATTERNS[v];
    const doorPitch = (blocked ? 0.93 : 1.0) * (0.97 + Math.random() * 0.06);

    let lastOffset = 0;
    for (const [off, vol, rShift, bIdx] of pattern) {
      const jitter = off === 0 ? 0 : (Math.random() - 0.5) * 0.012;
      const t = now + Math.max(0, off + jitter);
      lastOffset = Math.max(lastOffset, off);
      const src = ac.createBufferSource();
      src.buffer = knockBufs[bIdx];
      src.playbackRate.value = doorPitch * rShift;
      const g = ac.createGain();
      g.gain.value = vol * (blocked ? 0.84 : 1.0);
      src.connect(g).connect(master);
      src.start(t);
    }

    if (blocked) {
      // Locked door: brass doorknob rattle / deadbolt clack after knock
      const lockSrc = ac.createBufferSource();
      lockSrc.buffer = lockedBuf;
      lockSrc.playbackRate.value = 0.97 + Math.random() * 0.06;
      const lg = ac.createGain();
      lg.gain.value = 0.72;
      lockSrc.connect(lg).connect(master);
      lockSrc.start(now + lastOffset + 0.13);
    } else {
      // Suspect answers: subtle brass latch click as the door cracks open
      const latchSrc = ac.createBufferSource();
      latchSrc.buffer = latchBuf;
      latchSrc.playbackRate.value = 0.96 + Math.random() * 0.08;
      const lg = ac.createGain();
      lg.gain.value = 0.34;
      latchSrc.connect(lg).connect(master);
      latchSrc.start(now + lastOffset + 0.135);
    }
  }
  // Heavy steel handcuffs + chain clinks + iron prison cell gate slam
  function playCuff(ac, failed = false) {
    ensureArrestBufs(ac);
    const now = ac.currentTime + 0.006;
    const src = ac.createBufferSource();
    src.buffer = failed ? arrestFailBuf : arrestBuf;
    src.playbackRate.value = 0.97 + Math.random() * 0.06;
    const g = ac.createGain();
    g.gain.value = failed ? 0.72 : 0.92;
    src.connect(g).connect(ac.destination);
    src.start(now);
  }
  // Crisp electric spark chime for activating a role ability
  function playAbility(ac) {
    const now = ac.currentTime + 0.005;
    const master = ac.createGain();
    master.gain.setValueAtTime(0.76, now);
    master.connect(ac.destination);
    const noise = getNoise(ac);

    const spark = ac.createBufferSource();
    spark.buffer = noise;
    const sbp = ac.createBiquadFilter();
    sbp.type = 'bandpass';
    sbp.frequency.setValueAtTime(2200, now);
    sbp.frequency.exponentialRampToValueAtTime(5800, now + 0.045);
    sbp.Q.setValueAtTime(2.6, now);
    const sg = ac.createGain();
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.24, now + 0.003);
    sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.052);
    spark.connect(sbp).connect(sg).connect(master);
    spark.start(now); spark.stop(now + 0.06);

    const o1 = ac.createOscillator();
    const g1 = ac.createGain();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(659.25, now);
    o1.frequency.exponentialRampToValueAtTime(987.77, now + 0.048);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.24, now + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + 0.17);
    o1.connect(g1).connect(master);
    o1.start(now); o1.stop(now + 0.18);

    for (const [freq, amp, dur] of [[1318.5, 0.22, 0.22], [1975.5, 0.07, 0.17]]) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + 0.052);
      g.gain.setValueAtTime(0.0001, now + 0.052);
      g.gain.linearRampToValueAtTime(amp, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.052 + dur);
      o.connect(g).connect(master);
      o.start(now + 0.052); o.stop(now + 0.052 + dur + 0.01);
    }
  }
  // One shared sound for the board. An old async resume must never ring
  // after a mute, a page change, or the end of an investigation lock.
  let gavelBuffer=null, gavelBus=null, gavelToken=0;
  function stopGavel(){
    gavelToken++;
    if(gavelBus){try{gavelBus.disconnect();}catch{} gavelBus=null;}
  }
  function gavel(started){
    stopGavel();
    const token=gavelToken;
    run(ac=>{
      if(token!==gavelToken || !APP.meta.soundEnabled || document.hidden)return;
      if(!gavelBuffer || gavelBuffer.sampleRate!==ac.sampleRate){
        const wave=makeGavelSample(ac.sampleRate);
        gavelBuffer=ac.createBuffer(1,wave.length,ac.sampleRate);
        gavelBuffer.getChannelData(0).set(wave);
      }
      const bus=ac.createGain();
      bus.connect(ac.destination);
      gavelBus=bus;
      const zero=ac.currentTime-(performance.now()-started)/1000;
      GAVEL_HITS_MS.forEach((ms,i)=>{
        const when=zero+ms/1000;
        if(when<ac.currentTime-.05)return;
        const src=ac.createBufferSource();
        const gain=ac.createGain();
        src.buffer=gavelBuffer;
        src.playbackRate.value=i===0 ? 1.035 : .975;
        gain.gain.value=i===0 ? .74 : .88;
        src.connect(gain).connect(bus);
        src.start(Math.max(when,ac.currentTime));
      });
    });
  }

  // Resonant noir bronze clock tower bell (exactly 3 tolls, never looping)
  let activeBellGain = null;
  function stopBell() {
    if (!activeBellGain || !ctx) return;
    try {
      const t = ctx.currentTime;
      activeBellGain.gain.cancelScheduledValues(t);
      activeBellGain.gain.setValueAtTime(Math.max(0.0001, activeBellGain.gain.value), t);
      activeBellGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    } catch {}
    activeBellGain = null;
  }
  function playBell(ac, delaySec = 0) {
    stopBell();
    const start = ac.currentTime + Math.max(0.005, delaySec);
    const master = ac.createGain();
    master.gain.setValueAtTime(0.84, start);
    master.connect(ac.destination);
    activeBellGain = master;
    const noise = getNoise(ac);
    const partials = [
      [146.83, 0.24, 1.35],
      [293.66, 0.42, 1.25],
      [349.23, 0.22, 1.05],
      [440.00, 0.16, 0.90],
      [587.33, 0.28, 0.85],
      [880.00, 0.10, 0.55],
      [1174.66, 0.06, 0.35],
    ];
    const strike = (t, vol, tailScale) => {
      const hit = ac.createBufferSource();
      hit.buffer = noise;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, t);
      bp.Q.setValueAtTime(2.8, t);
      const hg = ac.createGain();
      hg.gain.setValueAtTime(0.0001, t);
      hg.gain.linearRampToValueAtTime(0.26 * vol, t + 0.004);
      hg.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
      hit.connect(bp).connect(hg).connect(master);
      hit.start(t); hit.stop(t + 0.055);

      for (const [freq, amp, dur] of partials) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        const totalDur = dur * tailScale;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp * vol, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0006, t + totalDur);
        osc.connect(g).connect(master);
        osc.start(t); osc.stop(t + totalDur + 0.02);
      }
    };
    strike(start, 0.96, 0.92);
    strike(start + 0.68, 0.92, 0.92);
    strike(start + 1.36, 1.0, 1.35);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  }
  return {
    getCtx,
    unlock,
    gavel, stopGavel,
    stopBell,
    knock: (blocked = false) => run(ac => playKnock(ac, blocked)),
    locked: () => run(ac => playKnock(ac, true)),
    cuff: (failed = false) => run(ac => playCuff(ac, failed)),
    ability: () => run(playAbility),
    bell: (delaySec = 0) => run(ac => playBell(ac, delaySec)),
  };
})();

// ============================================================
// Background Music Controller (offline-cached MP3, iOS-safe GainNode volume)
// ============================================================
const BGM = (() => {
  let audio = null, gainNode = null, routed = false, wantPlay = false;
  function getAudio() {
    if (audio || typeof Audio === 'undefined') return audio;
    try {
      audio = new Audio('./assets/bgm.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.playsInline = true;
    } catch { return null; }
    return audio;
  }
  function connectGain(el) {
    if (routed || !el) return;
    const ac = SFX.getCtx();
    if (!ac || typeof ac.createMediaElementSource !== 'function') return;
    try {
      const src = ac.createMediaElementSource(el);
      gainNode = ac.createGain();
      src.connect(gainNode).connect(ac.destination);
      el.volume = 1;
      routed = true;
    } catch {}
  }
  function effectiveVol() {
    if (!APP?.meta || APP.meta.bgmMuted) return 0;
    return Math.max(0, Math.min(1, Number(APP.meta.bgmVolume ?? 0.45)));
  }
  function applyGain(vol) {
    if (routed && gainNode) {
      const ac = SFX.getCtx();
      if (ac) {
        try { gainNode.gain.setTargetAtTime(vol, ac.currentTime, 0.015); } catch { gainNode.gain.value = vol; }
      } else {
        gainNode.gain.value = vol;
      }
    } else if (audio) {
      try { audio.volume = vol; } catch {}
    }
  }
  function sync(fromGesture = false) {
    const vol = effectiveVol();
    const el = getAudio();
    if (!el) return;
    if (vol <= 0 || document.hidden) {
      applyGain(0);
      try { el.pause(); } catch {}
      return;
    }
    if (!fromGesture && !wantPlay) return;
    wantPlay = true;
    const ac = SFX.getCtx();
    if (ac && ac.state !== 'running') {
      try { ac.resume().catch(() => {}); } catch {}
    }
    connectGain(el);
    applyGain(vol);
    if (el.paused) {
      try {
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch {}
    }
  }
  function onGesture() {
    if (effectiveVol() > 0 && (!wantPlay || (audio && audio.paused))) {
      sync(true);
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', onGesture, { capture: true, passive: true });
    document.addEventListener('keydown', onGesture, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (audio) try { audio.pause(); } catch {}
      } else if (wantPlay && effectiveVol() > 0) {
        sync(false);
      }
    });
  }
  return { sync, effectiveVol };
})();

function syncBgmControlsDom() {
  const muted = Boolean(APP.meta.bgmMuted || APP.meta.bgmVolume <= 0);
  const pct = Math.round((muted ? 0 : APP.meta.bgmVolume) * 100);
  document.querySelectorAll('[data-bgm-slider]').forEach(el => {
    if (Number(el.value) !== pct) el.value = String(pct);
    el.style.setProperty('--val', pct + '%');
  });
  document.querySelectorAll('[data-bgm-pct]').forEach(el => {
    el.textContent = muted ? '靜音' : pct + '%';
  });
  document.querySelectorAll('[data-bgm-mute]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(muted));
    btn.setAttribute('aria-label', muted ? '取消背景音樂靜音' : '靜音背景音樂');
    btn.classList.toggle('is-muted', muted);
    btn.innerHTML = icon(muted ? 'mute' : 'music');
  });
}
function onBgmVolumeInput(raw) {
  const pct = Math.max(0, Math.min(100, Number(raw) || 0));
  APP.meta.bgmVolume = pct / 100;
  APP.meta.bgmMuted = pct === 0;
  BGM.sync(true);
  syncBgmControlsDom();
}
function onBgmVolumeCommit() {
  saveMeta();
}
function toggleBgmMute() {
  if (APP.meta.bgmMuted || APP.meta.bgmVolume <= 0) {
    APP.meta.bgmMuted = false;
    if (APP.meta.bgmVolume <= 0) APP.meta.bgmVolume = 0.45;
  } else {
    APP.meta.bgmMuted = true;
  }
  saveMeta();
  BGM.sync(true);
  syncBgmControlsDom();
}
function renderBgmControl(cls = 'bgm-pill') {
  const muted = Boolean(APP.meta.bgmMuted || APP.meta.bgmVolume <= 0);
  const pct = Math.round((muted ? 0 : APP.meta.bgmVolume) * 100);
  return `<div class="${cls}" role="group" aria-label="背景音樂音量">
    <button type="button" class="bgm-mute-btn ${muted ? 'is-muted' : ''}" data-bgm-mute aria-pressed="${muted}" aria-label="${muted ? '取消背景音樂靜音' : '靜音背景音樂'}" onclick="toggleBgmMute()">${icon(muted ? 'mute' : 'music')}</button>
    <input class="bgm-slider" data-bgm-slider type="range" min="0" max="100" step="1" value="${pct}" style="--val:${pct}%" aria-label="背景音樂音量大小" oninput="onBgmVolumeInput(this.value)" onchange="onBgmVolumeCommit()" />
    <span class="bgm-pct" data-bgm-pct>${muted ? '靜音' : pct + '%'}</span>
  </div>`;
}

// Both the mallet and the two Web Audio attacks use the same timestamps.
function gavelPose(ms,reduced=false) {
  const [a,b]=GAVEL_HITS_MS;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const lift=(from,to,t)=>from+(to-from)*(.5-.5*Math.cos(Math.PI*clamp(t)));
  const drop=(from,t)=>from*(1-Math.pow(clamp(t),2.35));
  const since=ms>=b?ms-b:ms-a;
  const progress=clamp(since/245);
  const angle=ms<a-132?lift(9,28,ms/(a-132)):
    ms<a?drop(28,(ms-a+132)/132):
    ms<a+108?lift(0,9,(ms-a)/108):
    ms<b-142?lift(9,30,(ms-a-108)/(b-142-a-108)):
    ms<b?drop(30,(ms-b+142)/142):lift(0,8,(ms-b)/124);
  return {
    opacity:reduced?1:Math.min(clamp(ms/120),clamp((GAVEL_END_MS-ms)/240)),
    angle:reduced?15:angle,
    rays:reduced||since<0?0:1-clamp((since-34)/144),
    wave:reduced||since<0?0:1-progress,
    radius:28+progress*32
  };
}

// Runs once per lock transition. The scene DOM can be replaced on every
// tap, so reattach the current frame without restarting the timeline.
const judgeCue=(()=>{
  let game=null,wasLocked=false,started=null,frame=null,views=[],reduced=false;
  function stop(){
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;
    started=null;
    views.forEach(v=>v.host.style.opacity='0');
    views=[];
    SFX.stopGavel();
  }
  function draw(){
    const elapsed=performance.now()-started;
    if(elapsed>=GAVEL_END_MS || document.hidden){stop();return;}
    const p=gavelPose(elapsed,reduced);
    for(const v of views){
      v.host.style.opacity=String(p.opacity);
      v.arm.setAttribute('transform',`rotate(${p.angle.toFixed(2)} 99 52)`);
      v.rays.setAttribute('opacity',String(p.rays));
      v.wave.setAttribute('opacity',String(p.wave));
      v.ellipse.setAttribute('rx',String(p.radius));
    }
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    const g=APP.screen==='game'?APP.game:null;
    const locked=!!(g && g.status==='playing' && g.judgeLocked && !g.revealAll);
    const changed=g!==game;
    // Loading a saved locked game only restores the text and border.
    const entered=locked && (changed ? !!g.courtDemo : !wasLocked);
    if(started!==null && (changed || !locked))stop();
    game=g; wasLocked=locked;
    if(entered && !document.hidden){
      started=performance.now();
      reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
      SFX.gavel(started);
    }
    if(started!==null){
      if(frame!==null)cancelAnimationFrame(frame);
      views=Array.from(document.querySelectorAll('.court-emblem'),host=>{
        host.innerHTML=gavelArt();
        return {host,arm:host.querySelector('.gavel-arm'),rays:host.querySelector('.gavel-rays'),
          wave:host.querySelector('.gavel-wave'),ellipse:host.querySelector('.gavel-wave ellipse')};
      });
      draw();
    }
    return entered;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  return {sync};
})();

let _bellTrackKey = null;
let _bellTrackCount = 0;
function syncClockRingAudio(delay) {
  const g = APP.screen === 'game' ? APP.game : null;
  if (!g) {
    _bellTrackKey = null;
    _bellTrackCount = 0;
    SFX.stopBell();
    return;
  }
  const key = getCaseKey(g);
  const count = Array.isArray(g.rungHours) ? g.rungHours.length : 0;
  if (_bellTrackKey !== key) {
    _bellTrackKey = key;
    _bellTrackCount = count;
    return;
  }
  if (count > _bellTrackCount) {
    _bellTrackCount = count;
    SFX.bell(delay);
  } else if (count < _bellTrackCount) {
    _bellTrackCount = count;
  }
}

let _fxTrackKey = null;
let _fxPrevArrested = new Set();
let _fxPrevDead = new Set();
let _justArrested = new Set();
let _justKilled = new Set();
let _fxClearTimer = null;
function syncTileEffects() {
  const g = APP.screen === 'game' ? APP.game : null;
  if (!g) {
    _fxTrackKey = null;
    _fxPrevArrested = new Set();
    _fxPrevDead = new Set();
    _justArrested = new Set();
    _justKilled = new Set();
    return;
  }
  const key = getCaseKey(g);
  const curArrested = new Set();
  const curDead = new Set();
  for (const t of g.board) {
    if (t.type !== 'role') continue;
    if (t.arrested) curArrested.add(t.idx);
    if (t.dead) curDead.add(t.idx);
  }
  if (_fxTrackKey !== key) {
    _fxTrackKey = key;
    _fxPrevArrested = curArrested;
    _fxPrevDead = curDead;
    _justArrested = new Set();
    _justKilled = new Set();
    return;
  }
  const newArrested = [...curArrested].filter(i => !_fxPrevArrested.has(i));
  const newDead = [...curDead].filter(i => !_fxPrevDead.has(i));
  _fxPrevArrested = curArrested;
  _fxPrevDead = curDead;
  if (newArrested.length || newDead.length) {
    _justArrested = new Set(newArrested);
    _justKilled = new Set(newDead);
    clearTimeout(_fxClearTimer);
    _fxClearTimer = setTimeout(() => {
      _justArrested.clear();
      _justKilled.clear();
      document.querySelectorAll('.just-arrested,.just-killed').forEach(el => {
        el.classList.remove('just-arrested', 'just-killed');
      });
    }, 750);
  } else {
    _justArrested.clear();
    _justKilled.clear();
  }
}

function toggleSound(inTools = false) {
  APP.meta.soundEnabled = !APP.meta.soundEnabled;
  saveMeta();
  if (APP.meta.soundEnabled) {
    SFX.unlock();
    SFX.ability();
  } else {
    SFX.stopBell();
    SFX.stopGavel();
  }
  if (inTools && APP.modal?.type === 'tools') refreshToolPanel();
  else render();
}

// ============================================================
// Prevent accidental text selection or native image-lift/drag during long-press gestures.
function clearTextSelection(){
  try{ window.getSelection?.()?.removeAllRanges?.(); }catch{}
}
document.addEventListener('selectstart',e=>{
  if(!e.target?.closest?.('input,textarea,[contenteditable="true"]')) e.preventDefault();
},true);
document.addEventListener('dragstart',e=>{
  e.preventDefault();
},true);
document.addEventListener('contextmenu',e=>{
  if(e.target?.closest?.('.tile,[data-card-index],[data-suspect],.board-stage,.wheel-drum')) e.preventDefault();
},true);

// Lock outer viewport scroll/rubber-banding on mobile landscape (native or simulated) while preserving inner panel scrolling and clean taps.
(function installLandscapeScrollLock(){
  const DRAG_SLOP=10;
  let startX=0, startY=0, lastX=0, lastY=0, dragging=false, activeScroller=null;
  function findVerticalScroller(node){
    let el=node && node.nodeType===1 ? node : node?.parentElement;
    while(el && el!==document.body && el!==document.documentElement){
      const cs=getComputedStyle(el);
      if((cs.overflowY==='auto' || cs.overflowY==='scroll') && el.scrollHeight>el.clientHeight+1){
        return el;
      }
      el=el.parentElement;
    }
    return null;
  }
  document.addEventListener('touchstart',e=>{
    if(!isEffectiveLandscape() || e.touches.length!==1){ activeScroller=null; dragging=false; return; }
    startX=lastX=e.touches[0].clientX;
    startY=lastY=e.touches[0].clientY;
    dragging=false;
    activeScroller=findVerticalScroller(e.target);
  },{passive:true,capture:true});
  document.addEventListener('touchmove',e=>{
    if(!isEffectiveLandscape() || e.touches.length!==1) return;
    if(e.target?.closest?.('input,textarea,select,.board-draw-canvas.active,.board-pins-layer.active')) return;
    const curX=e.touches[0].clientX, curY=e.touches[0].clientY;
    const rot=isForceLandscape();
    const dx=rot ? (curY-lastY) : (curX-lastX);
    const dy=rot ? (lastX-curX) : (curY-lastY);
    lastX=curX; lastY=curY;
    // Never preventDefault during small finger jitter (< DRAG_SLOP) or iOS/Android will drop the synthetic click!
    if(!dragging){
      if(Math.hypot(curX-startX,curY-startY)<DRAG_SLOP) return;
      dragging=true;
    }
    if(Math.abs(dx)>Math.abs(dy) && e.target?.closest?.('.codex-filter')) return;
    const scroller=activeScroller;
    if(!scroller || !scroller.isConnected){
      e.preventDefault();
      return;
    }
    const atTop=scroller.scrollTop<=0;
    const atBottom=scroller.scrollTop+scroller.clientHeight>=scroller.scrollHeight-1;
    if((dy>0 && atTop) || (dy<0 && atBottom)){
      e.preventDefault();
    }
  },{passive:false,capture:true});
  const clearTouch=()=>{ dragging=false; activeScroller=null; };
  document.addEventListener('touchend',clearTouch,{passive:true,capture:true});
  document.addEventListener('touchcancel',clearTouch,{passive:true,capture:true});
  const resetOuterScroll=()=>{
    if(isEffectiveLandscape() && (window.scrollX!==0 || window.scrollY!==0)) window.scrollTo(0,0);
  };
  window.addEventListener('orientationchange',()=>setTimeout(resetOuterScroll,140));
  window.addEventListener('resize',resetOuterScroll);
})();

// Direct role-card gestures: double-tap to investigate or 2s hold to arrest any alive unarrested role without pre-selecting it.
const cardGesture=(()=>{
  const GAP=450, HOLD=2000, HOLD_ARM=280;
  let press=null, first=null, consumed=null;
  const find=e=>e.target.closest?.('[data-card-index]');
  const isLandscape=()=>isEffectiveLandscape();
  function eligible(button){
    const g=APP.game;
    if(!button?.isConnected || !g || APP.screen!=='game' || APP.modal ||
       APP.toolMode!=='interact' || g.status!=='playing' || g.pendingAbility ||
       document.hidden) return null;
    const idx=Number(button.dataset.cardIndex);
    const t=g.board[idx];
    if(t?.type!=='role'||t.dead||t.arrested) return null;
    return t.investigated||g.judgeLocked?'arrest':'both';
  }
  function clearFirst(){
    if(!first)return;
    clearTimeout(first.timer);
    document.querySelector(`[data-card-index="${first.idx}"]`)?.classList.remove('first-knock');
    first=null;
  }
  function stop(){
    if(!press)return;
    clearTimeout(press.timer);
    clearTimeout(press.tick);
    clearTimeout(press.arm);
    press.button.classList.remove('holding-arrest');
    press.button.style.removeProperty('--hold-ms');
    press.hint?.remove();
    press=null;
  }
  function markConsumed(idx){
    consumed={idx,until:performance.now()+450};
  }
  function cancel(){
    if(press)markConsumed(press.idx);
    stop();clearFirst();
  }
  function valid(p){
    return press===p && p.game===APP.game && p.tile===p.game.board[p.idx] &&
      eligible(p.button)===p.mode;
  }
  function inside(p,e){
    const b=p.button.getBoundingClientRect();
    return e.clientX>=b.left && e.clientX<=b.right && e.clientY>=b.top && e.clientY<=b.bottom &&
      Math.hypot(e.clientX-p.x,e.clientY-p.y)<=16;
  }
  function finish(p){
    if(!valid(p))return cancel();
    markConsumed(p.idx);
    stop();clearFirst();
    p.game.selectedIdx=p.idx;
    commitArrest();
  }
  function begin(e){
    if(press || e.isPrimary===false){cancel();return;}
    consumed=null;
    if(e.target.closest?.('[data-ability-trigger]')){clearFirst();return;}
    const button=find(e),mode=eligible(button);
    if(!mode || e.button!==0){clearFirst();return;}
    clearTextSelection();
    const idx=Number(button.dataset.cardIndex);
    const now=performance.now();
    const second=mode==='both' && first?.game===APP.game && first.idx===idx && first.kind===e.pointerType && now-first.time<=GAP;
    clearFirst();
    const p=press={button,idx,mode,second,id:e.pointerId,x:e.clientX,y:e.clientY,start:now,
      game:APP.game,tile:APP.game.board[idx]};
    const hint=p.hint=document.createElement('div');
    hint.className='arrest-countdown';
    hint.setAttribute('role','status');
    const update=seconds=>{hint.textContent=`逮捕 #${p.tile.addr} · ${seconds} 秒　放手取消`;};
    update(2);
    p.arm=setTimeout(()=>{
      if(press!==p)return;
      button.style.setProperty('--hold-ms',`${HOLD-HOLD_ARM}ms`);
      button.classList.add('holding-arrest');
      (document.getElementById('stage') || document.body).appendChild(hint);
    },HOLD_ARM);
    p.tick=setTimeout(()=>{if(press===p)update(1);},1000);
    p.timer=setTimeout(()=>{if(press===p)finish(p);},HOLD);
  }
  function release(e){
    const p=press;
    if(!p || e.pointerId!==p.id)return;
    if(!valid(p)||!inside(p,e))return cancel();
    const now=performance.now(),duration=now-p.start;
    if(duration>=HOLD)return finish(p);
    markConsumed(p.idx);
    stop();
    if(duration>=HOLD_ARM){
      if(p.game.confirmArrestIdx!=null)onTileClick(p.idx);
      return;
    }
    if(p.mode==='both'){
      if(p.second){
        p.game.selectedIdx=p.idx;
        onInvestigateSelected();
        return;
      }
      if(p.game.selectedIdx!==p.idx || p.game.confirmArrestIdx!=null){
        onTileClick(p.idx);
      }
      document.querySelector(`[data-card-index="${p.idx}"]`)?.classList.add('first-knock');
      first={game:p.game,idx:p.idx,time:performance.now(),kind:e.pointerType,timer:setTimeout(clearFirst,GAP)};
      return;
    }
    if(p.game.selectedIdx!==p.idx || p.game.confirmArrestIdx!=null){
      onTileClick(p.idx);
    }
  }
  document.addEventListener('pointerdown',begin,true);
  // Prevent iOS Safari native touch-callout / image-lift while keeping portrait board scrolling usable on unselected cards.
  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1 || e.target.closest?.('[data-ability-trigger]'))return;
    const button=find(e);
    if(!eligible(button))return;
    clearTextSelection();
    if(isLandscape() || Number(button.dataset.cardIndex)===APP.game?.selectedIdx){
      e.preventDefault();
    }
  },{passive:false,capture:true});
  document.addEventListener('pointermove',e=>{
    if(press && press.id===e.pointerId && !inside(press,e))cancel();
  },true);
  document.addEventListener('pointerup',release,true);
  document.addEventListener('pointerout',e=>{
    if(press && e.pointerId===press.id && !press.button.contains(e.relatedTarget))cancel();
  },true);
  // Only cancel active press on matching pointercancel; ignore stale/unrelated pointercancel so armed double-tap survives DOM replacement.
  document.addEventListener('pointercancel',e=>{
    if(press && e.pointerId===press.id)cancel();
  },true);
  // Ignore programmatic scroll restoration in render() and unrelated side-panel scrolls (.roster-list / .docket) so Tap 1 never wipes `first`.
  document.addEventListener('scroll',e=>{
    if(performance.now()<=_restoringScrollUntil)return;
    const t=e.target;
    const affectsBoard=t===document || t===document.documentElement || t===document.body ||
      (press && t?.contains?.(press.button)) ||
      (first && t?.contains?.(document.querySelector(`[data-card-index="${first.idx}"]`)));
    if(affectsBoard)cancel();
  },true);
  // Ignore only the compatibility click for the exact card already handled above, never other UI buttons.
  document.addEventListener('click',e=>{
    if(consumed && performance.now()<=consumed.until && e.detail!==0){
      if(e.target.closest?.('[data-ability-trigger]'))return;
      const btn=find(e);
      if(btn && Number(btn.dataset.cardIndex)===consumed.idx){
        consumed=null;e.preventDefault();e.stopImmediatePropagation();
      }
    }
  },true);
  for(const event of ['visibilitychange','keydown'])
    document.addEventListener(event,cancel,true);
  for(const event of ['blur','pagehide','resize','orientationchange'])
    window.addEventListener(event,cancel);
  return {cancel};
})();


function onTileClick(idx) {
  const g = APP.game;
  if (!g) return;
  const tile = g.board[idx];

  // If currently picking targets for an ability:
  if (g.pendingAbility && g.status === 'playing') {
    const pa = g.pendingAbility;
    const actor = g.board[pa.actorIdx];
    const cfg = getAbilityConfig(actor);
    if (isValidAbilityTarget(g, actor, tile, cfg)) {
      const pos = pa.targets.indexOf(idx);
      if (pos >= 0) {
        pa.targets.splice(pos, 1);
      } else {
        pa.targets.push(idx);
      }
      if (pa.targets.length >= cfg.needed) {
        const chosen = pa.targets.slice();
        const actIdx = pa.actorIdx;
        g.pendingAbility = null;
        executeAbility(g, actIdx, chosen);
        g.selectedIdx = actIdx;
        saveMeta();
      }
      render();
      return;
    } else {
      // Tapping invalid tile cancels ability if tapping actor again, or just hints
      if (idx === pa.actorIdx && !cfg.canTargetSelf) {
        g.pendingAbility = null;
        render();
      }
      return;
    }
  }

  // Normal selection (in Reveal All mode, tapping an already-selected role card with pre-truth speech flips Truth <-> Pre-truth!)
  if (tile.type === 'empty') return;
  g.confirmArrestIdx = null;
  if (g.revealAll && tile.type === 'role' && g.selectedIdx === idx) {
    const hasPre = Boolean(tile.announcements?.some(a => a?.text?.trim()));
    if (hasPre) {
      if (!g.truthFlipped) g.truthFlipped = {};
      g.truthFlipped[idx] = !g.truthFlipped[idx];
    }
  }
  g.selectedIdx = idx;
  render();
}

function toggleCardTruthView(ev, idx) {
  if (ev) ev.stopPropagation();
  const g = APP.game;
  if (!g || !g.revealAll) return;
  const tile = g.board[idx];
  if (!tile || tile.type !== 'role') return;
  if (!tile.announcements?.some(a => a?.text?.trim())) return;
  if (!g.truthFlipped) g.truthFlipped = {};
  g.truthFlipped[idx] = !g.truthFlipped[idx];
  g.selectedIdx = idx;
  render();
}

function onInvestigateSelected() {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  g.confirmArrestIdx = null;
  const res = investigateTile(g, g.selectedIdx);
  if (res && res.ok && !g.judgeLocked) SFX.knock(Boolean(res.blocked));
  saveMeta();
  render();
}

// One impact after a confirmed mistake. No animation state in the save file.
let penaltyTimer;
function showMisArrest(penalty) {
  const {addr, before, after, max, hidden}=penalty;
  const node=document.getElementById('arrest-effect');
  if(!node) return;
  clearTimeout(penaltyTimer);
  const title=hidden?'聲望下降':`聲望 −${before-after}`;
  const stars=hidden?'':`<span class="lost-stars" aria-hidden="true">${Array.from({length:max},(_,i)=>
    `<i class="${i<after?'kept':i<before?'lost':'spent'}">${icon('star')}</i>`).join('')}</span>`;
  node.innerHTML=`<div class="penalty-shade"></div><div class="penalty-slip">
    <div>${icon('alert')}誤捕 #${addr}</div><strong>${title}</strong>
    ${stars}${hidden?'':`<small>${before} → ${after} / ${max}</small>`}
  </div>`;
  document.querySelector('.rep')?.classList.add('took-hit');
  penaltyTimer=setTimeout(clearMisArrest,1650);
}
function clearMisArrest(){
  clearTimeout(penaltyTimer);
  penaltyTimer=null;
  const node=document.getElementById('arrest-effect');
  if(node)node.textContent='';
  document.querySelector('.rep')?.classList.remove('took-hit');
}

function onArrestSelected() {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  if (g.confirmArrestIdx !== g.selectedIdx) {
    g.confirmArrestIdx = g.selectedIdx;
    render();
    return;
  }
  commitArrest();
}
function commitArrest(){
  const g=APP.game;
  if(!g || g.status!=='playing' || g.pendingAbility || g.selectedIdx===null)return;
  g.confirmArrestIdx = null;
  const result=arrestTile(g, g.selectedIdx);
  if(result && result.ok) SFX.cuff(Boolean(result.failed));
  saveMeta();
  render();
  if(result.penalty) showMisArrest(result.penalty);
}

// The card and inspector share the same gate. A direct arrest can expose
// a genuine skill, but must never disclose a hidden cover identity.
function canUseRoleAbility(g,tile){
  if(!g || g.status!=='playing' || g.revealAll || tile?.type!=='role' ||
     tile.dead || tile.abilityUsed || !isAbilityRoleId(tile.shownRole)) return false;
  return tile.investigated || (tile.arrested && tile.revealed &&
    !tile.fakeRevealRole && tile.shownRole===tile.realRole);
}

function onCardAbilityClick(event, idx) {
  const g = APP.game;
  if (!g || g.status !== 'playing' || g.pendingAbility || APP.toolMode !== 'interact' || APP.modal) return;
  const tile = g.board[idx];
  if (!canUseRoleAbility(g,tile)) return;
  if (event) event.stopPropagation();
  g.selectedIdx = idx;
  g.confirmArrestIdx = null;
  onTriggerAbility();
}

function onTriggerAbility() {
  const g = APP.game;
  if (!g || g.selectedIdx === null || g.status !== 'playing') return;
  const actor = g.board[g.selectedIdx];
  if (g.pendingAbility || !canUseRoleAbility(g,actor)) return;
  const cfg = getAbilityConfig(actor);
  if (!cfg) return;
  g.confirmArrestIdx = null;
  SFX.ability();

  if (cfg.targetType === 'suspectInnocent') {
    // Open Mythomaniac suspect Innocent picker modal
    APP.modal = { type: 'mytho_pick', actorIdx: actor.idx };
    render();
    return;
  }

  g.pendingAbility = {
    actorIdx: actor.idx,
    roleId: cfg.roleId,
    needed: cfg.needed,
    targetType: cfg.targetType,
    targets: [],
  };
  APP.toolMode = 'interact';
  render();
}

function onPickMythoInnocent(roleId) {
  const g = APP.game;
  if (!g || !APP.modal || APP.modal.type !== 'mytho_pick') return;
  const actorIdx = APP.modal.actorIdx;
  APP.modal = null;
  executeAbility(g, actorIdx, [roleId]);
  g.selectedIdx = actorIdx;
  saveMeta();
  render();
}

function cancelPendingAbility() {
  if (APP.game) APP.game.pendingAbility = null;
  render();
}

function setTilePin(pin) {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  const t = g.board[g.selectedIdx];
  if (!t || t.type !== 'role') return;
  t.pin = (t.pin === pin) ? null : pin;
  saveMeta();
  render();
}

function toggleTileLie() {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  const t = g.board[g.selectedIdx];
  if (!t || t.type !== 'role') return;
  t.markLie = !t.markLie;
  saveMeta();
  render();
}

const TIME_WHEEL_ITEM_H = 40;

function getTimePickerDigits() {
  const mod = APP.modal;
  if (!mod || mod.type !== 'time_picker') return { tens: 0, ones: 0 };
  let tens = Number(mod.tens) || 0;
  let ones = Number(mod.ones) || 0;
  const tEl = document.getElementById('time-wheel-tens');
  const oEl = document.getElementById('time-wheel-ones');
  if (tEl) tens = Math.max(0, Math.min(9, Math.round(tEl.scrollTop / TIME_WHEEL_ITEM_H)));
  if (oEl) ones = Math.max(0, Math.min(9, Math.round(oEl.scrollTop / TIME_WHEEL_ITEM_H)));
  return { tens, ones };
}

function openTimePicker(idx) {
  const g = APP.game;
  if (!g) return;
  const t = g.board[idx];
  if (!t || (t.type !== 'role' && t.type !== 'location')) return;
  const hasExisting = t.timeMark != null && t.timeMark !== '';
  const parsed = hasExisting ? parseInt(t.timeMark, 10) : getDisplayedClock(g);
  const clamped = Math.max(0, Math.min(99, Number.isFinite(parsed) ? parsed : 0));
  APP.modal = {
    type: 'time_picker',
    tileIdx: idx,
    tens: Math.floor(clamped / 10),
    ones: clamped % 10,
  };
  render();
}

function confirmTimePicker() {
  const g = APP.game, mod = APP.modal;
  if (!g || mod?.type !== 'time_picker') return;
  const t = g.board[mod.tileIdx];
  if (!t || (t.type !== 'role' && t.type !== 'location')) { closeModal(); return; }
  const { tens, ones } = getTimePickerDigits();
  t.timeMark = String(tens * 10 + ones);
  APP.modal = null;
  saveMeta();
  render();
}

function clearTileTimeMark(idx = null) {
  const g = APP.game;
  if (!g) return;
  const targetIdx = idx != null ? idx : g.selectedIdx;
  const t = targetIdx != null ? g.board[targetIdx] : null;
  if (!t || (t.type !== 'role' && t.type !== 'location')) return;
  t.timeMark = null;
  if (APP.modal?.type === 'time_picker') APP.modal = null;
  saveMeta();
  render();
}

function setTileNowTime() {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  const t = g.board[g.selectedIdx];
  if (!t || (t.type !== 'role' && t.type !== 'location')) return;
  const nowStr = String(getDisplayedClock(g));
  t.timeMark = (String(t.timeMark ?? '') === nowStr) ? null : nowStr;
  saveMeta();
  render();
}

function attachTimePicker() {
  const mod = APP.modal;
  if (!mod || mod.type !== 'time_picker') return;
  const preview = document.getElementById('time-picker-preview');
  const updatePreview = () => {
    if (preview) preview.textContent = String((mod.tens || 0) * 10 + (mod.ones || 0));
  };
  const bindDrum = (id, key) => {
    const drum = document.getElementById(id);
    if (!drum) return;
    const items = Array.from(drum.querySelectorAll('.wheel-item'));
    const sync = () => {
      const d = Math.max(0, Math.min(9, Math.round(drum.scrollTop / TIME_WHEEL_ITEM_H)));
      mod[key] = d;
      drum.setAttribute('aria-valuenow', String(d));
      items.forEach((el, i) => el.classList.toggle('is-active', i === d));
      updatePreview();
    };
    const scrollToDigit = (d, smooth = true) => {
      const clamped = Math.max(0, Math.min(9, d));
      if (smooth && drum.scrollTo) drum.scrollTo({ top: clamped * TIME_WHEEL_ITEM_H, behavior: 'smooth' });
      else drum.scrollTop = clamped * TIME_WHEEL_ITEM_H;
      mod[key] = clamped;
      drum.setAttribute('aria-valuenow', String(clamped));
      items.forEach((el, i) => el.classList.toggle('is-active', i === clamped));
      updatePreview();
    };

    // Initial position without animation jump
    drum.scrollTop = (Number(mod[key]) || 0) * TIME_WHEEL_ITEM_H;
    sync();

    drum.addEventListener('scroll', sync, { passive: true });

    // Support mouse drag up/down on desktop alongside native touch scroll on mobile
    let drag = null;
    let suppressClick = false;
    drum.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      clearTextSelection();
      drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, startTop: drum.scrollTop, moved: false };
      drum.classList.add('dragging');
      try { drum.setPointerCapture(e.pointerId); } catch {}
      e.preventDefault();
    });
    drum.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = isForceLandscape() ? (drag.startX - e.clientX) : (e.clientY - drag.startY);
      if (Math.abs(dy) > 4) drag.moved = true;
      drum.scrollTop = Math.max(0, Math.min(9 * TIME_WHEEL_ITEM_H, drag.startTop - dy));
      sync();
    });
    const endDrag = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasMoved = drag.moved;
      drag = null;
      drum.classList.remove('dragging');
      try { drum.releasePointerCapture(e.pointerId); } catch {}
      if (wasMoved) {
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 120);
        const d = Math.max(0, Math.min(9, Math.round(drum.scrollTop / TIME_WHEEL_ITEM_H)));
        scrollToDigit(d, true);
      } else {
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.wheel-item');
        if (hit && drum.contains(hit)) {
          suppressClick = true;
          setTimeout(() => { suppressClick = false; }, 120);
          scrollToDigit(Number(hit.dataset.digit), true);
        }
      }
    };
    drum.addEventListener('pointerup', endDrag);
    drum.addEventListener('pointercancel', endDrag);

    drum.addEventListener('click', e => {
      if (suppressClick) return;
      const item = e.target.closest?.('.wheel-item');
      if (item && drum.contains(item)) scrollToDigit(Number(item.dataset.digit), true);
    });

    drum.addEventListener('keydown', e => {
      const cur = Math.max(0, Math.min(9, Math.round(drum.scrollTop / TIME_WHEEL_ITEM_H)));
      if (e.key === 'ArrowUp') { e.preventDefault(); scrollToDigit(cur - 1, true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); scrollToDigit(cur + 1, true); }
      else if (e.key === 'Home') { e.preventDefault(); scrollToDigit(0, true); }
      else if (e.key === 'End') { e.preventDefault(); scrollToDigit(9, true); }
    });
  };
  bindDrum('time-wheel-tens', 'tens');
  bindDrum('time-wheel-ones', 'ones');
}

const SUSPECT_TAGS = ['', '×', '✓', '?'];
const SUSPECT_STATES = ['未標記', '排除', '確認', '存疑'];
function suspectLabel(role, mark) {
  return `${role.zh}，${getClassZh(role.cls)}，${SUSPECT_STATES[mark]}。輕點標記，長按查看角色資料`;
}
function cycleSuspectMark(roleId) {
  const g=APP.game, role=ROLES[roleId];
  const activeRoster = g.revealAll ? g.suspectList : g.visibleSuspects;
  if (!g || !role || !activeRoster.includes(roleId)) return;
  const next=((g.suspectMarks[roleId]||0)+1)%4;
  g.suspectMarks[roleId]=next;
  // The side panel and expanded list can coexist. Keep the entire board,
  // canvas, scroll position and images mounted on this high-frequency path.
  for (const button of document.querySelectorAll('[data-suspect]')) {
    if (button.dataset.suspect!==roleId) continue;
    button.dataset.mark=String(next);
    button.querySelector('.roster-mark').textContent=SUSPECT_TAGS[next];
    button.setAttribute('aria-label',suspectLabel(role,next));
  }
  saveMeta();
}
function rosterSwitch() {
  const single=APP.meta.rosterLayout==='single', to=single?'緊湊':'單列';
  return `<button class="layout-switch" data-roster-switch onclick="switchRosterLayout()" aria-label="切換至${to}名單">${icon(single?'grid':'rows')}<span>${to}</span></button>`;
}
function switchRosterLayout() {
  const g=APP.game;
  if (!g) return;
  const single=APP.meta.rosterLayout!=='single';
  APP.meta.rosterLayout=single?'single':'compact';
  for(const node of document.querySelectorAll('[data-roster-list]')){
    node.innerHTML=renderSuspectsDrawer(g);
    node.scrollTop=0;
  }
  for(const btn of document.querySelectorAll('[data-roster-switch]')){
    const to=single?'緊湊':'單列';
    btn.innerHTML=icon(single?'grid':'rows')+`<span>${to}</span>`;
    btn.setAttribute('aria-label','切換至'+to+'名單');
  }
  saveMeta();
}
function renderSuspectsDrawer(g) {
  // Exact SuspectListVisualManager.revealAllSuspects(): Reveal Truth reveals the full suspect list!
  const rosterIds = g.revealAll ? g.suspectList : g.visibleSuspects;
  if(!rosterIds.length) return '<p class="dim">「完美犯罪」生效中，調查後才會加入嫌疑人。</p>';
  const single=APP.meta.rosterLayout==='single';
  const renderPerson=id=>{
    const r=ROLES[id], mk=g.suspectMarks[id]||0;
    if(!r) return '';
    const button=`<button class="roster-person cls-${r.cls} ${r.zh.length>=5?'wide-name':''}" data-suspect="${esc(id)}" data-mark="${mk}" aria-label="${suspectLabel(r,mk)}" aria-keyshortcuts="Shift+Enter" onclick="cycleSuspectMark(this.dataset.suspect)">
      <span class="roster-icon">${roleArt(r)}<b class="roster-mark" aria-hidden="true">${SUSPECT_TAGS[mk]}</b></span><span class="roster-name">${esc(r.zh)}</span>
    </button>`;
    return single?`<div class="roster-line">${button}<button class="profile-shortcut" aria-label="${esc(r.zh)}的角色資料" onclick="openRoleModal('${id}')">${icon('info')}</button></div>`:button;
  };
  // Never expose insertion order. Active roles enter the underlying set before decoys.
  const visible=new Set(rosterIds);
  const ids=ROLE_LIST.filter(r=>visible.has(r.id)).map(r=>r.id);
  if(single) return `<div class="roster-single">${ids.map(renderPerson).join('')}</div>`;
  return `<div class="roster-chips">${ids.map(renderPerson).join('')}</div>`;
}

// Let Safari handle scrolling. A hold, a cancelled touch or a drag must
// never also count as an ordinary click, even when Safari synthesizes one.
(function installRosterGestures(){
  let press=null, ignored=null, held=false;
  const find=e=>e.target.closest?.('[data-suspect]');
  function end(cancelled=false) {
    if(!press) return;
    clearTimeout(press.timer);
    if(cancelled) ignored=press.button;
    press=null;
  }
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false){ end(true); return; }
    end();
    ignored=null; held=false;
    const button=find(e);
    if(!button || e.button!==0) return;
    clearTextSelection();
    press={button,id:e.pointerId,x:e.clientX,y:e.clientY};
    press.timer=setTimeout(()=>{
      if(!press || press.button!==button || !button.isConnected) return;
      clearTextSelection();
      end(true); held=true;
      openRoleModal(button.dataset.suspect);
    },450);
  },true);
  document.addEventListener('pointermove',e=>{
    if(press && press.id===e.pointerId && Math.hypot(e.clientX-press.x,e.clientY-press.y)>12) end(true);
  },true);
  document.addEventListener('pointerup',e=>{ if(press?.id===e.pointerId) end(); },true);
  document.addEventListener('pointercancel',()=>end(true),true);
  document.addEventListener('scroll',()=>{if(performance.now()>_restoringScrollUntil)end(true);},true);
  window.addEventListener('blur',()=>end(true));
  document.addEventListener('contextmenu',e=>{ if(find(e)) e.preventDefault(); });
  document.addEventListener('click',e=>{
    if(ignored && e.detail!==0 && (held || find(e)===ignored)){
      e.preventDefault(); e.stopImmediatePropagation();
    }
    ignored=null;
  },true);
  document.addEventListener('keydown',e=>{
    const button=find(e);
    if(button && ((e.shiftKey && e.key==='Enter') || e.key==='ContextMenu')){
      e.preventDefault();
      openRoleModal(button.dataset.suspect);
    }
  });
})();

function toggleRevealAll() {
  if (!APP.game || APP.game.status==='playing') return;
  APP.game.revealAll = !APP.game.revealAll;
  APP.game.truthFlipped = {};
  // Exact Steam reveal_all_clears_drawings feel (non-destructive): auto-hide board notes/pins during Reveal Truth
  if (APP.game.revealAll) {
    APP._prevHideAnnotations = APP.hideAnnotations;
    APP.hideAnnotations = true;
  } else if (APP._prevHideAnnotations !== undefined) {
    APP.hideAnnotations = APP._prevHideAnnotations;
    delete APP._prevHideAnnotations;
  }
  render();
}

function openRoleModal(roleId) {
  if (!ROLES[roleId]) return;
  sectionModal({type:'role',roleId});
}

function openCodex(tab = 'roles') {
  APP.codexTab = tab;
  APP.modal = { type: 'codex' };
  render();
}

function openLogModal() {
  if (!APP.game) return;
  APP.modal = { type: 'log' };
  render();
}

function openQuirksModal() {
  if (!APP.game || !APP.run) return;
  APP.modal = { type: 'quirks' };
  render();
}

function openStampDetailModal(kind, id) {
  APP.modal = { type: 'stamp_detail', kind, id };
  render();
}

function openQuickCaseModal() {
  const maxT = APP.meta.unlockAllTiers ? 9 : APP.meta.maxUnlockedTier;
  APP.quickCfg.tier = Math.min(APP.meta.selectedTier, maxT);
  APP.quickCfg.mode = APP.meta.selectedMode;
  if(!getUnlockedSets(APP.quickCfg.tier).some(s=>s.id===APP.quickCfg.setId)) APP.quickCfg.setId='random';
  APP.modal = { type: 'quick' };
  render();
}

function openSettingsModal() {
  APP.modal = { type: 'settings' };
  render();
}


// ============================================================
// Display Helpers
// ============================================================
function getDisplayedClock(g) {
  if (hasQuirk(g, 'Broken Clock')) return 0;
  if (hasQuirk(g, 'Faulty Clock')) return Math.max(0, g.time + g.clockOffset);
  return g.time;
}

function getTileVisual(g, tile) {
  if (tile.type === 'location') {
    const loc = g.revealAll ? tile.locType : tile.shownLocType;
    if (loc === 'Crime Scene') {
      return { glyph: '🔍', name: g.revealAll && tile.shownLocType === 'Blood Trace' ? '真實現場' : '犯罪現場', cls: 'loc-crime', sub: 'Crime Scene' };
    }
    if (loc === 'Clock Tower') {
      const ringing = g.time === g.lastRingHour || g.time === g.lastRingHour + 1;
      return { glyph: ringing ? '🔔' : '🕰️', name: '鐘樓', cls: 'loc-clock' + (ringing ? ' ringing' : ''), sub: ringing ? '響鐘中！' : 'Clock Tower' };
    }
    return { glyph: '🩸', name: g.revealAll ? '假血跡' : '血跡', cls: 'loc-blood', sub: 'Blood Trace' };
  }

  // Reveal All mode shows TRUE identity!
  if (g.revealAll) {
    const r = ROLES[tile.realRole];
    const defAlign = CLASS_META[tile.realClass].defaultAlign;
    const flipped = tile.alignment !== defAlign;
    return {
      isDoor: false,
      roleId: tile.realRole,
      glyph: r.glyph,
      name: r.zh,
      cls: tile.realClass,
      obscured: false,
      flipped,
      flipDir: flipped ? tile.alignment : null,
      disguiseNote: tile.pretends ? `偽裝:${getRoleZh(tile.shownRole)}` : '',
    };
  }

  // Normal gameplay view
  if (!tile.investigated && !tile.revealed && !tile.arrested) {
    return { isDoor: true, glyph: tile.dead ? '☠️' : tile.attemptedLocked ? '🔒' : '🚪', name: tile.dead ? '已身亡' : tile.attemptedLocked ? '門鎖著' : '未調查' };
  }

  // Arrested but NOT revealed (Smoker / Conman uninvestigated)
  if (tile.arrested && !tile.revealed && !tile.investigated) {
    return { isDoor: true, glyph: '⛓️', name: '煙霧遮蔽' };
  }

  // Revealed (e.g. arrested normal, Preacher fake reveal, Plant 18h reveal)
  if (tile.revealed) {
    const dispId = tile.fakeRevealRole || tile.realRole;
    const r = ROLES[dispId];
    const defAlign = CLASS_META[r.cls].defaultAlign;
    const flipped = !tile.fakeRevealRole && (tile.alignment !== defAlign);
    return {
      isDoor: false,
      roleId: dispId,
      glyph: r.glyph,
      name: r.zh,
      cls: r.cls,
      obscured: false,
      flipped,
      flipDir: flipped ? tile.alignment : null,
    };
  }

  // Investigated (and possibly obscured!)
  if (tile.obscured) {
    return {
      isDoor: false,
      roleId: null,
      glyph: '🌫️',
      name: '??????',
      cls: null,
      obscured: true,
    };
  }

  const r = ROLES[tile.shownRole];
  return {
    isDoor: false,
    roleId: tile.shownRole,
    glyph: r.glyph,
    name: r.zh,
    cls: r.cls,
    obscured: false,
  };
}

// ============================================================
// Render Functions
// ============================================================
function attachBoardOverlay() {
  const g = APP.game;
  if (!g || typeof document === 'undefined') return;
  if (!g.boardPins) g.boardPins = [];
  syncDrawBufferForCase(g, false);
  blitDrawBufferToVisible();

  const canvas = document.getElementById('board-draw-canvas');
  const pinsLayer = document.getElementById('board-pins-layer');
  const eraserCur = document.getElementById('eraser-cursor');
  const buf = ensureDrawBuf();

  // ---- PEN & MS-PAINT ERASER HANDLERS ----
  if (canvas && buf && (APP.toolMode === 'pen' || APP.toolMode === 'eraser')) {
    let drawing = false;
    let lastPt = null;
    const bctx = buf.getContext('2d');
    const vctx = canvas.getContext('2d');

    const getCanvasPt = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (isForceLandscape()) {
        const nx = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const ny = Math.max(0, Math.min(1, (rect.right - e.clientX) / rect.width));
        return { x: nx * DRAW_RES, y: ny * DRAW_RES, cssX: e.clientY - rect.top, cssY: rect.right - e.clientX, dispW: rect.height };
      }
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      return { x: nx * DRAW_RES, y: ny * DRAW_RES, cssX: e.clientX - rect.left, cssY: e.clientY - rect.top, dispW: rect.width };
    };

    const showEraserCursor = (pt) => {
      if (!eraserCur || APP.toolMode !== 'eraser') return;
      const px = Math.max(12, (APP.eraserSize / DRAW_RES) * pt.dispW);
      eraserCur.style.display = 'block';
      eraserCur.style.width = px + 'px';
      eraserCur.style.height = px + 'px';
      eraserCur.style.left = pt.cssX + 'px';
      eraserCur.style.top = pt.cssY + 'px';
    };

    const applyStrokeStyle = (ctx) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (APP.toolMode === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = APP.eraserSize;
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
      } else {
        const col = TOOL_COLOR_MAP[APP.toolColor] || TOOL_COLORS[0];
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = col.hex;
        ctx.fillStyle = col.hex;
        ctx.lineWidth = APP.penSize;
        if (col.id === 'black') {
          ctx.shadowColor = 'rgba(255,255,255,0.28)';
          ctx.shadowBlur = 3;
        } else {
          ctx.shadowColor = 'rgba(0,0,0,0.45)';
          ctx.shadowBlur = 2;
        }
      }
    };

    const drawDot = (ctx, pt) => {
      applyStrokeStyle(ctx);
      const r = (APP.toolMode === 'eraser' ? APP.eraserSize : APP.penSize) / 2;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawSeg = (ctx, p1, p2) => {
      applyStrokeStyle(ctx);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    };

    canvas.onpointerdown = (e) => {
      e.preventDefault();
      pushDrawUndo();
      drawing = true;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch {}
      }
      const pt = getCanvasPt(e);
      lastPt = pt;
      drawDot(bctx, pt);
      drawDot(vctx, pt);
      showEraserCursor(pt);
    };

    canvas.onpointermove = (e) => {
      const pt = getCanvasPt(e);
      if (APP.toolMode === 'eraser') showEraserCursor(pt);
      if (!drawing || !lastPt) return;
      e.preventDefault();
      drawSeg(bctx, lastPt, pt);
      drawSeg(vctx, lastPt, pt);
      lastPt = pt;
    };

    const endStroke = () => {
      if (!drawing) return;
      drawing = false;
      lastPt = null;
      if (eraserCur) eraserCur.style.display = 'none';
      // Reset composite mode safely
      bctx.globalCompositeOperation = 'source-over';
      vctx.globalCompositeOperation = 'source-over';
      try { g.drawDataUrl = buf.toDataURL('image/png'); } catch {}
      saveMeta();
    };
    canvas.onpointerup = endStroke;
    canvas.onpointercancel = endStroke;
    canvas.onpointerleave = () => { if (!drawing && eraserCur) eraserCur.style.display = 'none'; };
  }

  // ---- FREE PUSHPIN HANDLERS ----
  if (pinsLayer && APP.toolMode === 'pin') {
    let draggingPin = null;
    let dragEl = null;
    let startClient = null;
    let moved = false;

    const getNormPt = (e) => {
      const rect = pinsLayer.getBoundingClientRect();
      if (isForceLandscape()) {
        return {
          x: Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height)),
          y: Math.max(0.03, Math.min(0.97, (rect.right - e.clientX) / rect.width)),
        };
      }
      return {
        x: Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width)),
        y: Math.max(0.03, Math.min(0.97, (e.clientY - rect.top) / rect.height)),
      };
    };

    pinsLayer.onpointerdown = (e) => {
      e.preventDefault();
      const pinEl = e.target.closest ? e.target.closest('.board-pin') : null;
      if (pinEl) {
        const pid = pinEl.getAttribute('data-pin-id');
        draggingPin = g.boardPins.find(p => p.id === pid) || null;
        dragEl = pinEl;
        startClient = { x: e.clientX, y: e.clientY };
        moved = false;
        if (pinsLayer.setPointerCapture) {
          try { pinsLayer.setPointerCapture(e.pointerId); } catch {}
        }
        if (dragEl) dragEl.classList.add('dragging');
      } else {
        // Place a new pin at tapped location!
        const pt = getNormPt(e);
        g.boardPins.push({
          id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
          x: pt.x,
          y: pt.y,
          color: APP.toolColor,
        });
        saveMeta();
        render();
      }
    };

    pinsLayer.onpointermove = (e) => {
      if (!draggingPin || !dragEl) return;
      e.preventDefault();
      if (Math.hypot(e.clientX - startClient.x, e.clientY - startClient.y) > 6) {
        moved = true;
      }
      if (moved) {
        const pt = getNormPt(e);
        draggingPin.x = pt.x;
        draggingPin.y = pt.y;
        dragEl.style.left = (pt.x * 100).toFixed(2) + '%';
        dragEl.style.top = (pt.y * 100).toFixed(2) + '%';
      }
    };

    const endPinDrag = () => {
      if (!draggingPin) return;
      if (dragEl) dragEl.classList.remove('dragging');
      if (!moved) {
        // Clean tap on existing pin removes it!
        g.boardPins = g.boardPins.filter(p => p.id !== draggingPin.id);
        draggingPin = null;
        dragEl = null;
        saveMeta();
        render();
      } else {
        draggingPin = null;
        dragEl = null;
        saveMeta();
      }
    };
    pinsLayer.onpointerup = endPinDrag;
    pinsLayer.onpointercancel = endPinDrag;
  }
}

// ---------- HOME SCREEN ----------
function selectTier(t) {
  if (!isTierUnlocked(t)) { tell(`完成 T${t-1} 主線後解鎖 T${t}`); return; }
  APP.meta.selectedTier=t; saveMeta(); render();
}
function openTier(t) {
  APP.modal={type:'tier',tier:t};
  render();
}
function tierBody(t) {
  const roles=ROLE_LIST.filter(r=>r.tier===t);
  const qs=QUIRK_LIST.filter(q=>q.tier===t);
  return `<p class="dim">${t>1?'本階新增':'基礎陣容'} ${roles.length} 名角色 · 累計可用 ${getUnlockedRoles(t).length} 名</p>
    ${qs.length?`<details class="tier-quirks"><summary>本階詞條（${qs.length}）</summary>${qs.map(q=>`<p><b class="${q.kind==='pos'?'cls-Innocent':'cls-Underling'}">${esc(q.zh)}</b>　${esc(q.desc)}</p>`).join('')}</details>`:''}
    ${catalogGrid(roles)}`;
}
function renderHome(){
  const m=APP.meta,t=m.selectedTier,active=m.activeRun;
  const info=TIER_INFO[t-1],available=getUnlockedRoles(t);
  const tierRoles=ROLE_LIST.filter(r=>r.tier===t);
  const feature=t===1?['Private Eye','Romantic','Drunkard','Poisoner','Judge'].map(id=>ROLES[id]):tierRoles.slice(0,5);
  const slots=feature.length;
  return `<div class="lobby">
    <section class="poster">
      <div class="poster-tools">
        ${renderBgmControl('bgm-pill')}
        ${renderRotateButton('rotate-pill')}
      </div>
      <div class="brand">
        <div class="eyebrow"><span></span>THE OFFICE<span></span></div>
        <h1>DUPERY</h1>
        <div class="cn-title">辦公室</div>
      </div>
      ${active?`<div class="resume">
        <button class="resume-main" onclick="resumeActiveRun()">
          <span><b>繼續調查 ${icon('next')}</b><small>T${active.tier} ${modeLabelZh(active.mode)} · ${esc(active.setNameZh)} · ${m.activeStamps?'選擇印章':`第 ${active.caseIndex}/${active.casesTotal} 案`}</small></span>
        </button>
        <button class="discard" onclick="if(confirm('確定放棄這條主線？目前的調查進度將會清除。')) abandonRun()" aria-label="放棄主線">${icon('trash')}</button>
      </div>`:`<div class="stats">
        <div><strong>${m.casesSolved}</strong>已破案件</div><div><strong>${m.leadsWon}</strong>完成主線</div><div><strong>T${m.maxUnlockedTier}<small> / 9</small></strong>最高階級</div>
      </div>`}
    </section>
    <nav class="lobby-nav">
      <button onclick="openCodex()">${icon('book')}圖鑑</button>
      <button class="offline-status" onclick="openOfflinePanel()">${icon('offline')}<span data-offline>${offlineLabel()}</span></button>
      <button onclick="openSettingsModal()">${icon('settings')}玩法設定</button>
    </nav>
    <section class="setup">
      <header><h2>${active?'新調查':'展開調查'}</h2><span class="file-id">CASE FILE &nbsp; / &nbsp; 01</span></header>
      <div class="mode-pair" role="group" aria-label="調查模式">
        ${[
          ['easy', 'easy', 'star', '簡單', '6–9 案 · T7起4×4'],
          ['standard', '', 'shield', '標準', '6–10 案 · T5起4×4'],
          ['challenge', 'hard', 'fire', '挑戰', '7–11 案 · T3起4×4'],
        ].map(([mode, cls, ico, lbl, sub])=>`<button class="mode-choice ${cls}" aria-pressed="${mode===m.selectedMode}" onclick="APP.meta.selectedMode='${mode}';saveMeta();render()">
          ${icon(ico)}<span><b>${lbl}模式</b><small>${sub}</small></span><i></i>
        </button>`).join('')}
      </div>
      <div class="tier-select">
        <div class="setup-row"><b>調查階級</b><span>${m.unlockAllTiers?'自由解鎖 · ':''}${esc(info.title)}</span></div>
        <div class="tier-track" role="group" aria-label="調查階級">
          ${TIER_INFO.map(({tier:n})=>{
            const locked=!isTierUnlocked(n),cleared=clearedArrForMode(m, m.selectedMode).includes(n);
            return `<button class="rank ${locked?'locked':''}" aria-label="T${n}${locked?' 尚未解鎖':cleared?' 已通關':''}" aria-pressed="${n===t}" onclick="selectTier(${n})">T${n}${locked?icon('lock'):cleared?icon('check'):''}</button>`;
          }).join('')}
        </div>
      </div>
      <div class="sample">
        <button class="setup-row" onclick="openTier(${t})"><b>${t===1?'基礎角色':'本階新角色'}</b><span>${available.length} / ${ROLE_LIST.length} 可用 ${icon('more')}</span></button>
        <div class="sampler" style="--slots:${slots}">
          ${feature.map(r=>`<button class="sample-id" data-length="${r.zh.length}" onclick="openRoleModal('${r.id}')" aria-label="${r.zh}">${roleArt(r)}<span>${r.zh}</span></button>`).join('')}
          <button class="see-all" onclick="openTier(${t})">${tierRoles.length>slots?'＋'+(tierRoles.length-slots):icon('grid')}<small>查看全部</small></button>
        </div>
      </div>
      <div class="launch">
        <button class="btn btn-primary" onclick="startNewLeadFlow()">${active?'另開主線':'選擇線索'} ${icon('next')}</button>
        <button class="btn practice" onclick="openQuickCaseModal()">${icon('bolt')}快速單局</button>
      </div>
    </section>
  </div>`;
}

function renderLeads(){
  const t=APP.meta.selectedTier, mode=APP.meta.selectedMode, unrest=getPublicUnrestThreshold(mode,t);
  return `<section class="leads-screen">
    <header class="route-head">
      <button class="btn btn-ghost" onclick="goHome()">${icon('back')} 返回</button>
      <div><h2>選擇一條線索</h2><span>T${t} · ${modeLabelZh(mode)}模式 · 起始聲望 6/6${unrest?' · 倒數 '+unrest+' 案觸發公眾動盪':''}</span></div>
      <button class="btn" onclick="refreshLeads()">${icon('shuffle')} 換一批</button>
    </header>
    <div class="folders">
    ${APP.leads.map((lead,i)=>`<article class="folder">
      <header><span>FILE &nbsp; 0${i+1}</span><small>T${lead.setTier}</small></header>
      <h3>${esc(lead.setNameZh.replace(/組合$/,''))}</h3>
      <div class="english">${esc(lead.setNameEn.replace(/ Set$/,''))}</div>
      <div class="file-metrics">${icon('file')} ${lead.casesTotal} 案 <i></i> ${icon('grid')} ${lead.startSize===3?`3×3 → 第 ${(lead.sizeIncreaseAt||3)+1} 案起 4×4`:'全程 4×4'}</div>
      ${lead.difficultyRange?`<div class="file-metrics" style="margin-top:4px;opacity:.85">難度 ${Math.round(lead.difficultyRange.min*100)}%–${Math.round(lead.difficultyRange.max*100)}%</div>`:''}
      <div class="persons"><small>主要嫌疑人</small><div>
        ${lead.primeSuspects.length?lead.primeSuspects.map(id=>`<button class="cls-${ROLES[id].cls}" aria-label="${ROLES[id].zh}技能" onclick="openRoleModal('${id}')">${roleArt(id)}${ROLES[id].zh}</button>`).join(''):'<span class="dim" style="font-size:12px">無指定主要嫌疑人（全隨機池）</span>'}
      </div></div>
      ${lead.chaosQuirks.length?`<div class="chaos">${lead.chaosQuirks.map(q=>`<details><summary>${icon('bolt')} ${esc(QUIRKS[q].zh)} ${icon('down')}</summary>${esc(QUIRKS[q].desc)}</details>`).join('')}</div>`:''}
      <button class="btn btn-primary" onclick="pickLead(${i})">接手案件 ${icon('next')}</button>
    </article>`).join('')}
    </div>
  </section>`;
}

const TOOL_MODES=[['interact','select','操作'],['pen','edit','畫筆'],['eraser','erase','擦膠'],['pin','pin','圖釘']];
function renderToolSwitch(){
  const [id, ico, label]=TOOL_MODES.find(([id])=>id===APP.toolMode)||TOOL_MODES[0];
  const color=(id==='pen'||id==='pin')?`<i style="background:${TOOL_COLOR_MAP[APP.toolColor].hex}"></i>`:'';
  return `<button class="tool-switch ${id!=='interact'?'in-use':''}" aria-label="工具，目前為${label}" aria-haspopup="dialog" aria-expanded="${APP.modal?.type==='tools'}" onclick="openToolPanel()">
    ${icon(ico)}<span>${id==='interact'?'工具':label}</span>${color}<svg class="tool-chevron" viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
  </button>`;
}
function openToolPanel(){
  if(!APP.game) return;
  const rect=document.querySelector('.tool-switch')?.getBoundingClientRect();
  const anchor=rect?Math.round(isForceLandscape()?(rect.top+rect.height/2):(rect.left+rect.width/2)):0;
  APP.modal={type:'tools',anchor};
  render();
}
function refreshToolPanel(){
  const box=document.getElementById('tool-choices');
  if(APP.modal?.type==='tools' && box) box.innerHTML=renderToolkitBar(APP.game);
  else render();
}

function renderGame(){
  const g=APP.game,run=APP.run;
  if(!g || !run) return renderHome();
  const clockRinging=g.hasClockTower&&(g.time===g.lastRingHour || g.time===g.lastRingHour+1);
  const clockGlitch=hasQuirk(g,'Broken Clock')||hasQuirk(g,'Faulty Clock');
  const smokerHidden=isTraitorActive(g,'Smoker')&&!g.revealAll;
  const ratioGlitch=hasQuirk(g,'Broken Radio')||hasQuirk(g,'Radio Interference');
  const raw=rawRepStatus(g.rep),ratio=g.revealAll?g.trueRatio:g.displayRatio;
  const selTile=g.selectedIdx!==null?g.board[g.selectedIdx]:null;
  const pa=g.pendingAbility, paActor=pa?g.board[pa.actorIdx]:null,paCfg=paActor?getAbilityConfig(paActor):null;
  const selShowingTruth = !(g.revealAll && selTile && g.truthFlipped && g.truthFlipped[selTile.idx]);
  const highlights=(selTile&&!pa)?getHighlightsForTile(g,selTile,selShowingTruth):[];
  const activeQuirkCount=g.quirks.length+(g.publicUnrest?1:0);
  const tray=renderStampsTray(g,run);
  return `<section class="game-shell ${pa?'aiming':''} ${g.status}" data-size="${g.size}">
    <header class="hud">
      <button class="shortcut" aria-label="返回辦公室" title="返回辦公室" onclick="goHome()">${icon('home')}</button>
      <div class="case-name">
        <b>${run.isQuickCase?'快速單局':`案件 ${run.caseIndex}/${run.casesTotal}`} <span>T${run.tier} ${modeLabelZh(run.mode)}</span></b>
        <small>${esc(run.setNameZh)}</small>
      </div>
      ${renderToolSwitch()}
      <div class="time ${clockRinging?'ringing':''} ${hasQuirk(g,'Ticking Clock')&&g.time>=18?'urgent':''}" aria-label="案件時間">
        ${icon(clockRinging?'bell':'clock')}${getDisplayedClock(g)}h${clockGlitch&&!g.revealAll?'?':''}
      </div>
      <div class="vitals">
        <div class="rep ${raw}">${icon('star')}<span>聲望</span><b>${smokerHidden?'???':`${g.rep}/${g.maxRep}`}</b>${smokerHidden?'':`<small>${repStatusZh(raw)}</small>`}</div>
        <div class="ratios" aria-label="開局陣營比例">
          ${ratioGlitch&&!g.revealAll?'?':''}${Object.keys(CLASS_META).map(cls=>`<span class="pill-${cls}" title="${getClassZh(cls)}">${CLASS_META[cls].short} ${ratio[cls]}</span>`).join('')}
        </div>
      </div>
      <nav class="utils">
        <button class="shortcut roster-toggle" onclick="APP.modal={type:'suspects'};render()" aria-label="嫌疑名單">${icon('people')}<span>名單</span></button>
        <button class="shortcut" onclick="openLogModal()" aria-label="案件日誌" title="日誌、口供與標記">${icon('log')}<span>日誌</span></button>
        <button class="shortcut" onclick="openQuirksModal()" aria-label="生效詞條與印章" title="生效詞條與印章">${icon('bolt')}<span>詞條</span>${activeQuirkCount?`<i>${activeQuirkCount}</i>`:''}</button>
        <button class="shortcut" onclick="openCodex()" aria-label="角色圖鑑" title="角色圖鑑">${icon('book')}<span>圖鑑</span></button>
      </nav>
    </header>
    <section class="desk">
      <div class="case-tools">
        <div class="docket" aria-live="polite">
          ${renderNotices(g,run,pa)}
          ${renderInspector(g,selTile)}
          ${tray}
        </div>
      </div>
      <div class="board-wrap mode-${APP.toolMode}">
        <div class="board-stage">
          <div class="board-grid size-${g.size}" style="--n:${g.size}">
            ${g.board.map(tile=>renderTile(g,tile,highlights,pa,paActor,paCfg)).join('')}
          </div>
          <canvas id="board-draw-canvas" class="board-draw-canvas ${(APP.toolMode==='pen'||APP.toolMode==='eraser')?'active':''} ${APP.hideAnnotations?'hidden-overlay':''}"></canvas>
          <div id="eraser-cursor" class="eraser-cursor"></div>
          <div id="board-pins-layer" class="board-pins-layer ${APP.toolMode==='pin'?'active':''} ${APP.hideAnnotations?'hidden-overlay':''}">
            ${(g.boardPins||[]).map(pin=>{
              const col=TOOL_COLOR_MAP[pin.color]||TOOL_COLORS[0];
              return `<div class="board-pin" data-pin-id="${esc(pin.id)}" style="left:${(pin.x*100).toFixed(2)}%;top:${(pin.y*100).toFixed(2)}%;background:${col.hex};${col.id==='black'?'border-color:#d8cbb4;':''}"><span class="board-pin-dot"></span></div>`;
            }).join('')}
          </div>
        </div>
      </div>
      <aside class="roster">
        <header><button class="expand-roster" onclick="APP.modal={type:'suspects'};render()" aria-label="展開嫌疑名單及標記說明">${icon('people')}嫌疑名單 <small>${(g.revealAll ? g.suspectList : g.visibleSuspects).length}</small></button>${rosterSwitch()}</header>
        <div class="roster-list" data-roster-list>${renderSuspectsDrawer(g)}</div>
        <div class="roster-guide">輕點標記 · 長按詳情</div>
      </aside>
    </section>
  </section>`;
}
function renderNotices(g,run,pa){
  if(g.status!=='playing'){
    const won=g.status==='won';
    const go=run.isQuickCase?'完成練習':run.caseIndex>=run.casesTotal?'結算主線':'選擇印章';
    return `<div class="outcome ${won?'success':'failure'}">
      <b>${icon(won?'award':'alert')}${won?'案件告破':'調查失敗'}</b>
      <div>${won?`耗時 ${g.winSummary.time}h · 聲望 ${g.winSummary.oldRep} → ${g.winSummary.newRep}<br>${g.winSummary.repBreakdown.map(esc).join(' · ')}`:esc(g.lossReason)}</div>
      <footer>
        <button class="btn btn-sm" onclick="toggleRevealAll()">${g.revealAll?'隱藏真相':'檢視真相'}</button>
        <button class="btn btn-sm btn-primary" onclick="${won?'proceedAfterCaseWin()':'abandonRun()'}">${won?go:'返回主頁'}</button>
      </footer></div>`;
  }
  if(pa){
    const target={location:'地點',surrounding:'周圍鄰居',abilityRole:'已調查的技能角色'}[pa.targetType]||'角色';
    return `<div class="banner banner-ability"><span>${esc(getTileVisual(g,g.board[pa.actorIdx]).name)} · 選擇${target} ${pa.targets.length}/${pa.needed}</span><button class="btn btn-sm" onclick="cancelPendingAbility()">取消</button></div>`;
  }
  return g.judgeLocked?`<div class="banner banner-judge" role="status">${roleArt('Judge')}<span>法官封鎖調查，須先逮捕一人</span></div>`:'';
}
function fmtRoleNameHtml(roleId) {
  const r = ROLES[roleId];
  if (!r) return esc(roleId);
  return `<b class="rv-cls-${r.cls}">${esc(r.zh)}</b>`;
}
function getTruthReviewLines(g, tile) {
  const lines = [];
  const m = tile.meta || {};
  const myZh = getRoleZh(tile.realRole);
  const roles = (g?.board || []).filter(o => o.type === 'role');
  const sortAddrs = arr => uniq(arr.filter(n => n != null)).sort((a, b) => a - b);
  const fmtAddrs = arr => arr.map(a => '#' + a).join(', ');

  // MILKMAN [truth] -> "午夜降臨之時，我會展露邪惡之姿！"
  if (tile.realRole === 'Milkman' && m.turnedEvilBy) {
    lines.push('午夜降臨之時，我會展露邪惡之姿！');
  }

  // PUBLISHER [truth] -> "因為你信任我，我還給了你 1 點聲望！"
  if (m.publisherRegained) {
    lines.push('因為你信任我，我還給了你 1 點聲望！');
  }

  // Kills: SURGIN [truth] -> "我在 {1} 時擊殺了 #{2}" | RoleDefault [killed_many] -> "我擊殺了{1}。"
  const killedTargets = sortAddrs([
    ...(m.killedAddrs || []),
    ...roles.filter(o => o.dead && o.meta?.killedBy === myZh).map(o => o.addr),
  ]);
  if (killedTargets.length) {
    const killedStr = fmtAddrs(killedTargets);
    lines.push(tile.realRole === 'Surgeon' ? `我在 12 時擊殺了 ${killedStr}` : `我擊殺了${killedStr}。`);
  }

  // RoleDefault [transformed] -> "我把 #{1} 變成了{2}。"
  const barkeepTarget = m.barkeepTargetAddr
    || (tile.realRole === 'Barkeep' ? roles.find(o => o.meta?.barkeepCreated)?.addr : null);
  if (barkeepTarget) lines.push(`我把 #${barkeepTarget} 變成了${fmtRoleNameHtml('Drunkard')}。`);

  const turnedTargets = sortAddrs([
    ...(m.turnedAddrs || []),
    ...(tile.realRole === 'Kingpin' ? roles.filter(o => o.meta?.turnedEvilBy === myZh).map(o => o.addr) : []),
  ]);

  // RECRUITER [truth] -> "我讓所有攪局者都變邪惡了。"
  if (tile.realRole === 'Recruiter' && !tile.tainted) {
    lines.push('我讓所有攪局者都變邪惡了。');
  } else {
    const recruitedTargets = sortAddrs([
      ...(m.recruitedAddrs || []),
      ...(tile.realRole === 'Recruiter' ? roles.filter(o => o.meta?.turnedEvilBy === myZh).map(o => o.addr) : []),
    ]);
    if (recruitedTargets.length) lines.push(`我讓${fmtAddrs(recruitedTargets)}加入了邪惡陣營。`);
  }

  const summaryTaints = [];
  if (m.actionSummary) {
    const sm = m.actionSummary.match(/(?:污染了?|玷汙了?)\s*#(\d+)/);
    if (sm) summaryTaints.push(Number(sm[1]));
  }
  const taintedTargets = sortAddrs([
    ...(m.taintedAddrs || []),
    ...(m.bhTargetAddr ? [m.bhTargetAddr] : []),
    ...roles.filter(o => o.tainted && o.meta?.taintedBy === myZh).map(o => o.addr),
    ...summaryTaints,
  ]);

  // KINGPIN [truth] -> "我玷汙了 #{1}，還讓 #{2} 變邪惡。" | RoleDefault [tainted_many] -> "我玷汙了 {1}。"
  if (tile.realRole === 'Kingpin' && taintedTargets.length && turnedTargets.length) {
    lines.push(`我玷汙了 ${fmtAddrs(taintedTargets)}，還讓 ${fmtAddrs(turnedTargets)} 變邪惡。`);
  } else {
    if (turnedTargets.length) lines.push(`我讓${fmtAddrs(turnedTargets)}加入了邪惡陣營。`);
    if (taintedTargets.length) lines.push(`我玷汙了 ${fmtAddrs(taintedTargets)}。`);
  }

  // RoleDefault [obs_many] -> "我遮蔽了 {1}。"
  const obscuredTargets = sortAddrs([
    ...(m.obscuredAddr ? [m.obscuredAddr] : []),
    ...(m.obscuredAddrs || []),
  ]);
  if (obscuredTargets.length) lines.push(`我遮蔽了 ${fmtAddrs(obscuredTargets)}。`);

  // RoleDefault [blk_many] (Landlord & Travel Agent) -> "我不允許你調查 {1}。"
  const blockedTargets = sortAddrs([
    ...(m.lockedAddr ? [m.lockedAddr] : []),
    ...(m.blockedAddr ? [m.blockedAddr] : []),
  ]);
  if (blockedTargets.length) lines.push(`我不允許你調查 ${fmtAddrs(blockedTargets)}。`);

  // WANNABE [truth] -> "我揭示了 #{1}。"
  if (m.wannabeTargetAddr) lines.push(`我揭示了 #${m.wannabeTargetAddr}。`);

  // RoleDefault [evil_many] / [good_many] -> "我讓{1}加入了邪惡／善良陣營。"
  const convertedTargets = sortAddrs([
    ...(m.convertedAddrs || []),
    ...roles.filter(o => o.meta?.convertedBy?.includes(`(#${tile.addr})`)).map(o => o.addr),
  ]);
  if (convertedTargets.length) {
    lines.push(`我讓${fmtAddrs(convertedTargets)}加入了${tile.alignment === 'evil' ? '邪惡' : '善良'}陣營。`);
  }

  // Default Truth -> "我偽裝成了{1}。"
  if (m.abilityDisguise?.roleId) {
    const tgt = m.abilityDisguise.targetAddr ? `（#${m.abilityDisguise.targetAddr}）` : '';
    lines.push(`我偽裝成了${fmtRoleNameHtml(m.abilityDisguise.roleId)}${tgt}。`);
  } else if (tile.shownRole && tile.shownRole !== tile.realRole) {
    lines.push(`我偽裝成了${fmtRoleNameHtml(tile.shownRole)}。`);
  } else if (m.plantDisguise && m.plantDisguise !== tile.realRole) {
    lines.push(`我偽裝成了${fmtRoleNameHtml(m.plantDisguise)}。`);
  }
  // PREACHER [truth] -> "我將自己揭示為{1}。" (only when actually arrested!)
  if (tile.fakeRevealRole && tile.arrested) lines.push(`我將自己揭示為${fmtRoleNameHtml(tile.fakeRevealRole)}。`);
  if (tile.transformedFrom && lines.length < 2 && !m.barkeepCreated) {
    lines.push(`原為${fmtRoleNameHtml(tile.transformedFrom)}。`);
  }
  return lines;
}
function renderTruthMarks(tile) {
  // Exact Steam CharacterSymbolController::updateSymbols() order: arrested, tainted, dead, obscured
  const parts = [];
  if (tile.arrested) parts.push(truthCuffsArt());
  if (tile.tainted) parts.push(truthTaintArt());
  if (tile.dead) parts.push(truthSkullArt());
  if (tile.obscured) parts.push(truthObscuredArt());
  return parts.length ? `<span class="truth-marks">${parts.join('')}</span>` : '';
}
function renderTile(g,tile,highlights,pa,actor,cfg){
  if(tile.type==='empty') return '<div class="tile empty" aria-hidden="true"></div>';
  const vis=getTileVisual(g,tile), isLoc=tile.type==='location', selected=g.selectedIdx===tile.idx;
  const truthMode=Boolean(g.revealAll && !isLoc);
  const classes=['tile',isLoc?'location '+vis.cls:vis.isDoor?'door':vis.obscured?'obscured':'exposed cls-bg-'+vis.cls];
  if(truthMode) classes.push('truth-card');
  const picked=pa&&pa.targets.includes(tile.idx);
  if(selected) classes.push('selected');
  if(highlights.includes(tile.idx)) classes.push('highlighted');
  if(pa&&isValidAbilityTarget(g,actor,tile,cfg)) classes.push('target-valid');
  if(picked) classes.push('target-picked');
  if(tile.dead){ classes.push('dead'); if(!truthMode && _justKilled.has(tile.idx)) classes.push('just-killed'); }
  if(tile.arrested){ classes.push('arrested'); if(!truthMode && _justArrested.has(tile.idx)) classes.push('just-arrested'); }
  if(vis.flipped) classes.push(vis.flipDir==='evil'?'flip-evil':'flip-good');
  const addr=isLoc?'':`#${tile.addr}`;
  const action=canUseRoleAbility(g,tile);
  const canCardAbility=action&&!g.pendingAbility&&APP.toolMode==='interact';
  const status=truthMode?'':action?'bolt':tile.attemptedLocked&&vis.isDoor&&!tile.dead&&!tile.arrested?'lock':'';
  const seal=!truthMode&&tile.dead?killShotArt():'';
  const bars=!truthMode&&tile.arrested&&!tile.dead?jailBarsArt():'';
  if(bars)classes.push('in-custody');
  const truthMarks=truthMode?renderTruthMarks(tile):'';
  const mark=tile.pin&&!g.revealAll?`<i class="t-pin pin-${tile.pin}"></i>`:'';
  const lie=tile.markLie&&!g.revealAll?' mark-lie':'';
  const timeVal=tile.timeMark!=null&&tile.timeMark!==''&&!g.revealAll?String(tile.timeMark):'';
  if(timeVal) classes.push('has-time-mark');
  const timeBadge=timeVal?`<span class="t-time-mark" aria-hidden="true">${esc(timeVal)}</span>`:'';
  const statement=tile.announcements?.slice().reverse().find(a=>a?.text?.trim());
  const obscured=tile.obscured&&!g.revealAll;
  const rawPreTruth=statement ? statement.text.trim() : '';
  const hasPreTruth=Boolean(truthMode && rawPreTruth);
  const showingPre=Boolean(hasPreTruth && g.truthFlipped && g.truthFlipped[tile.idx]);
  if(showingPre) classes.push('showing-pre');
  const rawMini=!truthMode && rawPreTruth && !tile.dead ? rawPreTruth : '';
  const mini=rawMini ? (obscured?obscureText(rawMini):rawMini) : '';
  const miniHtml=rawMini ? (obscured?renderObscuredSpeech(rawMini):esc(rawMini)) : '';
  const reviewLines=truthMode && !showingPre ? getTruthReviewLines(g, tile) : [];
  const truthFlipBtn=hasPreTruth
    ? `<span class="truth-flip-btn${showingPre?' is-pre':''}" role="button" title="${showingPre?'切回真相行動':'切換查看原本口供'}" aria-label="${showingPre?'切回真相行動':'切換查看原本口供'}" onclick="toggleCardTruthView(event,${tile.idx})">⇄</span>`
    : '';
  let face;
  if (vis.isDoor){
    face=`<span class="door-face"><b class="door-plate${lie}">${String(tile.addr).padStart(2,'0')}</b><i></i></span>
      ${vis.name!=='未調查'?`<span class="door-label">${esc(vis.name)}</span>`:''}`;
  }else if(isLoc){
    const ringing=vis.cls.includes('ringing');
    face=`${visualArt(vis)}<span class="t-name">${esc(vis.name)}</span>${ringing?`<span class="ring-tag">響鐘中</span><span class="ring-sign" aria-hidden="true">${icon('bell')}</span>`:''}`;
    // Use only the visible scene, so Cleanup Crew never gives away the real tile.
    if(g.judgeLocked && g.status==='playing' && !g.revealAll &&
       (vis.cls==='loc-crime' || vis.cls==='loc-blood')){
      classes.push('court-locked');
      face+='<span class="court-emblem" aria-hidden="true"></span>';
    }
  }else{
    classes.push('file-card');
    if(truthMode){
      const quoteBlock = showingPre
        ? `<span class="file-quote ${rawPreTruth.length<=7?'brief':''}"><span>${esc(rawPreTruth)}</span></span>`
        : (reviewLines.length?`<span class="file-quote truth-review ${reviewLines.length>=2?'multi':''}">${reviewLines.map(l=>`<span class="rv-line">${l}</span>`).join('')}</span>`:'');
      face=`<span class="t-addr">${addr}</span>${truthFlipBtn}
        <span class="file-person name-${Math.min(vis.name.length,5)}">
          <span class="file-symbol">${visualArt(vis)}</span><span class="file-name">${esc(vis.name)}</span>
        </span>
        ${quoteBlock}`;
    }else{
      face=`<span class="t-addr">${addr}</span>
        <span class="file-person name-${Math.min(vis.name.length,5)}">
          <span class="file-symbol">${visualArt(vis)}</span><span class="file-name${lie}">${esc(vis.name)}</span>
        </span>
        ${mini?`<span class="file-quote ${mini.length<=7?'brief':''}"><span>${miniHtml}</span></span>`:''}`;
    }
  }
  const badge=status
    ?(status==='bolt'&&canCardAbility
      ?`<span class="t-badge bolt ability-trigger" data-ability-trigger="${tile.idx}" title="發動技能" onclick="onCardAbilityClick(event,${tile.idx})">${icon('bolt')}</span>`
      :`<i class="t-badge ${status}">${icon(status)}</i>`)
    :'';
  const spoken=!vis.isDoor&&!isLoc&&mini?'，'+esc(mini):'';
  const condition=(tile.dead?' 已死亡':tile.arrested?' 已逮捕':vis.cls?.includes('ringing')?' 響鐘中':'')+(truthMode&&tile.tainted?' 被玷汙':'')+(truthMode&&tile.obscured?' 被遮蔽':'');
  const ariaName=vis.obscured?'模糊身份 ??????':vis.name;
  return `<button class="${classes.join(' ')}" aria-label="${addr} ${esc(ariaName)}${action?' 有技能':''}${lie?' 標記說謊':''}${timeVal?' 標記時間 '+esc(timeVal):''}${condition}${spoken}" aria-pressed="${Boolean(pa?picked:selected)}" ${isLoc?'':`data-card-index="${tile.idx}"`} onclick="onTileClick(${tile.idx})" >
    ${face}${seal}${bars}${truthMarks}${badge}
    ${mark}${timeBadge}${picked?`<i class="picked">${icon('check')}</i>`:''}
  </button>`;
}

function catalogGrid(list){
  if(!list.length) return '<div class="no-match">沒有符合條件的角色。<button class="btn btn-sm" onclick="resetFilters()">清除篩選</button></div>';
  return `<div class="catalog-grid">${list.map(r=>`<button class="id-card cls-bg-${r.cls}" onclick="openRoleModal('${r.id}')" aria-label="T${r.tier} ${getClassZh(r.cls)} ${esc(r.zh)}">
      <span class="photo">${roleArt(r)}</span><b>${esc(r.zh)}</b><small>${getClassZh(r.cls)} · T${r.tier}</small>
    </button>`).join('')}</div>`;
}
function resetFilters(){ APP.codexCls='ALL'; APP.codexTier=0; APP.codexSearch=''; render(); }
function renderCodexRolesList(){
  const q=APP.codexSearch.trim().toLowerCase();
  const list=ROLE_LIST.filter(r=>(APP.codexCls==='ALL'||r.cls===APP.codexCls)&&(!APP.codexTier||r.tier===APP.codexTier)
    && (!q||[r.zh,r.id,r.desc,r.extra].join(' ').toLowerCase().includes(q)));
  return `<div class="catalog-result">共 ${list.length} 名角色 · 點選查看技能</div>${catalogGrid(list)}`;
}

function renderStampsTray(g, run) {
  const btns = [];
  if (g.publicUnrest) {
    btns.push(`<button class="stamp-tray-btn st-unrest" onclick="openStampDetailModal('public_unrest','Public Unrest')">🔥 民眾騷亂</button>`);
  }
  for (const qid of g.quirks) {
    const q = QUIRKS[qid];
    if (!q) continue;
    const isChaos = run.chaosQuirks && run.chaosQuirks.includes(qid);
    const cls = q.kind === 'pos' ? 'st-quirk-pos' : 'st-quirk-neg';
    const ico = icon(isChaos?'fire':q.kind==='pos'?'eye':'bolt');
    btns.push(`<button class="stamp-tray-btn ${cls}" onclick="openStampDetailModal('quirk','${qid}')">${ico} ${esc(q.zh)}</button>`);
  }
  for (const rid of (run.alwaysInPlay || [])) {
    const r = ROLES[rid];
    if (!r) continue;
    btns.push(`<button class="stamp-tray-btn st-role-${r.cls}" onclick="openStampDetailModal('always_in_play','${rid}')">${roleArt(r)} 監視·<span class="cls-${r.cls}">${esc(r.zh)}</span></button>`);
  }
  for (const rid of (run.alwaysSuspected || [])) {
    const r = ROLES[rid];
    if (!r) continue;
    btns.push(`<button class="stamp-tray-btn st-role-${r.cls}" onclick="openStampDetailModal('always_suspected','${rid}')">${roleArt(r)} 懷疑·<span class="cls-${r.cls}">${esc(r.zh)}</span></button>`);
  }
  for (const rid of (run.neverInPlay || [])) {
    const r = ROLES[rid];
    if (!r) continue;
    btns.push(`<button class="stamp-tray-btn st-role-${r.cls} st-pardon" onclick="openStampDetailModal('never_in_play','${rid}')">${roleArt(r)} 赦免·<span class="cls-${r.cls}">${esc(r.zh)}</span></button>`);
  }

  if(!btns.length) return '';
  return '<div class="stamps-tray"><div class="stamps-tray-list">'+btns.join('')+'</div></div>';
}

function renderToolkitBar(g) {
  const mode = APP.toolMode;
  const pinCount = (g.boardPins || []).length;
  const hasAnyMark = Boolean(g.drawDataUrl || pinCount > 0);
  const dis = Boolean(g.pendingAbility);

  return `
    <div class="toolkit-wrap">
      <div class="toolkit-modes">
        ${TOOL_MODES.map(([id,ico,label])=>`<button class="tool-btn ${mode===id?'active':''}" aria-pressed="${mode===id}" aria-label="${label}" ${dis&&id!=='interact'?'disabled':''} onclick="setToolMode('${id}')">${icon(ico)}<span>${label}</span></button>`).join('')}
      </div>
      ${mode === 'pen' ? `
        <div class="toolkit-sub">
          <div class="color-row">
            ${TOOL_COLORS.map(c => `
              <button class="color-swatch ${APP.toolColor === c.id ? 'active' : ''}"
                style="background:${c.hex};color:${c.text}" title="${c.label}"
                onclick="APP.toolColor='${c.id}';refreshToolPanel()">${c.label}</button>
            `).join('')}
          </div>
          <div class="toolkit-ctrl">
            <div class="size-pills">
              <span class="muted" style="font-size:10.5px">粗細：</span>
              <button class="mini-pill-btn ${APP.penSize===4?'active':''}" onclick="APP.penSize=4;refreshToolPanel()">細</button>
              <button class="mini-pill-btn ${APP.penSize===7?'active':''}" onclick="APP.penSize=7;refreshToolPanel()">中</button>
              <button class="mini-pill-btn ${APP.penSize===13?'active':''}" onclick="APP.penSize=13;refreshToolPanel()">粗</button>
            </div>
            <div class="size-pills">
              <button class="mini-pill-btn" onclick="undoDraw()">復原</button>
              <button class="mini-pill-btn" onclick="clearDrawCanvas()">清空筆跡</button>
            </div>
          </div>
        </div>
      ` : mode === 'eraser' ? `
        <div class="toolkit-sub">
          <div class="toolkit-ctrl">
            <div class="size-pills">
              <span class="muted" style="font-size:10.5px">擦膠大小：</span>
              <button class="mini-pill-btn ${APP.eraserSize===20?'active':''}" onclick="APP.eraserSize=20;refreshToolPanel()">小</button>
              <button class="mini-pill-btn ${APP.eraserSize===34?'active':''}" onclick="APP.eraserSize=34;refreshToolPanel()">中</button>
              <button class="mini-pill-btn ${APP.eraserSize===56?'active':''}" onclick="APP.eraserSize=56;refreshToolPanel()">大</button>
            </div>
            <div class="size-pills">
              <button class="mini-pill-btn" onclick="undoDraw()">復原</button>
              <button class="mini-pill-btn" onclick="clearDrawCanvas()">清空全部</button>
            </div>
          </div>
        </div>
      ` : mode === 'pin' ? `
        <div class="toolkit-sub">
          <div class="color-row">
            ${TOOL_COLORS.map(c => `
              <button class="color-swatch ${APP.toolColor === c.id ? 'active' : ''}"
                style="background:${c.hex};color:${c.text}" title="${c.label}"
                onclick="APP.toolColor='${c.id}';refreshToolPanel()">${c.label}</button>
            `).join('')}
          </div>
          <div class="toolkit-ctrl">
            <span class="muted" style="font-size:10.5px">點棋盤插釘 · 拖曳移動 · 點釘移除</span>
            <button class="mini-pill-btn" onclick="clearBoardPins()" ${pinCount===0?'disabled':''}>清空圖釘</button>
          </div>
        </div>
      ` : hasAnyMark ? `
        <div class="toolkit-ctrl" style="padding-top:2px">
          <span class="muted" style="font-size:10.5px">已保留筆記</span>
          <button class="mini-pill-btn" onclick="APP.hideAnnotations=!APP.hideAnnotations;refreshToolPanel()">
            ${APP.hideAnnotations ? '顯示筆記' : '暫隱筆記'}
          </button>
        </div>
      ` : ''}
      <div class="toolkit-audio">
        <span class="muted">${icon(APP.meta.soundEnabled ? 'sound' : 'mute')} 操作音效（離線可用）</span>
        <button class="mini-pill-btn ${APP.meta.soundEnabled ? 'active' : ''}" aria-pressed="${APP.meta.soundEnabled}" onclick="toggleSound(true)">
          ${APP.meta.soundEnabled ? '已開啟' : '已關閉'}
        </button>
      </div>
      <div class="toolkit-audio">
        <span class="muted">${icon('music')} 背景音樂</span>
        ${renderBgmControl('bgm-inline')}
      </div>
    </div>
  `;
}

function renderTimeMarkControls(g, tile) {
  const hasTime = tile.timeMark != null && tile.timeMark !== '';
  const nowStr = String(getDisplayedClock(g));
  const isNowActive = hasTime && String(tile.timeMark) === nowStr;
  return `<div class="pin-time-btns${hasTime ? ' has-clear' : ''}">
    <button class="pin-choice pin-time-btn ${hasTime ? 'active' : ''}" onclick="openTimePicker(${tile.idx})" aria-label="設定時間標記">
      <i class="pin-cyan"></i>時間${hasTime ? ` <b class="mono">${esc(tile.timeMark)}</b>` : ''}
    </button>
    <button class="pin-choice pin-now-btn ${isNowActive ? 'active' : ''}" aria-pressed="${isNowActive}" onclick="setTileNowTime()" aria-label="以現時時間 ${nowStr} 標記">
      <i class="pin-cyan"></i>現時<small class="mono">${esc(nowStr)}</small>
    </button>
    ${hasTime ? `<button class="pin-choice pin-time-clear" onclick="clearTileTimeMark(${tile.idx})" aria-label="清除時間標記" title="清除時間標記">${icon('close')}</button>` : ''}
  </div>`;
}

function renderTimePickerBody(g, mod) {
  const tile = g.board[mod.tileIdx];
  const hasExisting = tile && tile.timeMark != null && tile.timeMark !== '';
  const curVal = (Number(mod.tens) || 0) * 10 + (Number(mod.ones) || 0);
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const renderDrum = (id, label, active) => `
    <div class="wheel-col">
      <div class="wheel-label">${label}</div>
      <div class="wheel-frame">
        <div class="wheel-drum" id="${id}" role="spinbutton" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="9" aria-valuenow="${active}">
          <div class="wheel-spacer" aria-hidden="true"></div>
          ${digits.map(d => `<div class="wheel-item${d === active ? ' is-active' : ''}" data-digit="${d}">${d}</div>`).join('')}
          <div class="wheel-spacer" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  `;
  return `
    <div class="time-picker">
      <div class="time-picker-head">
        <span class="dim">上下滑動選擇數字</span>
        <span class="time-picker-preview" id="time-picker-preview">${curVal}</span>
      </div>
      <div class="wheel-stage">
        <div class="wheel-band" aria-hidden="true"></div>
        ${renderDrum('time-wheel-tens', '十位數', Number(mod.tens) || 0)}
        ${renderDrum('time-wheel-ones', '個位數', Number(mod.ones) || 0)}
      </div>
      <div class="time-picker-actions">
        ${hasExisting ? `<button class="btn btn-sm btn-danger" onclick="clearTileTimeMark(${mod.tileIdx})">清除</button>` : ''}
        <button class="btn btn-sm" onclick="closeModal()">取消</button>
        <button class="btn btn-sm btn-cyan" onclick="confirmTimePicker()">確定</button>
      </div>
    </div>
  `;
}

function renderInspector(g, tile) {
  if (!tile) {
    return `<div class="inspector empty-insp">
      <div class="guide-top">${icon('search')}<b>選擇門牌</b></div>
      <p>找出所有邪惡角色。直接連敲任一未調查門牌兩下即可調查；直接長按任一角色卡（含未調查）2 秒即可逮捕；點卡片右上角閃電發動技能。</p>
      <div class="guide-row">${icon('search')}調查 <b>+2h</b></div>
      <div class="guide-row">${icon('chain')}逮捕 <b>+1h</b></div>
      <small>誤捕通常會扣 2 點聲望。</small>
    </div>`;
  }

  if (tile.type === 'location') {
    const vis = getTileVisual(g, tile);
    let desc = '';
    if (tile.shownLocType === 'Crime Scene' || (g.revealAll && tile.locType === 'Crime Scene')) {
      desc = '案件起點。經紀人、聖像畫師、目擊者、鼴鼠與詞條「邪惡凝視」皆會圍繞犯罪現場運作。';
    } else if (tile.locType === 'Clock Tower') {
      const rings = g.rungHours.length ? `已敲響時刻：${g.rungHours.map(h => h + 'h').join('、')}` : '尚未敲響。';
      const sched = g.revealAll ? `（預定排程：${g.clockSchedule.map(h => h + 'h').join('、')}）` : '';
      desc = `小鎮鐘樓。鐘錶匠、紳士、石像鬼、敲鐘人、女僕、狙擊手與恐懼使者會與鐘響互動。${rings}${sched}`;
    } else {
      desc = g.revealAll
        ? '這是清潔工放置的假血跡（無實際功能）。'
        : '疑似遭到清潔工處理過的血跡——這可能是真正的犯罪現場，也可能是誘餌假血跡。';
    }
    return `
      <div class="inspector">
        <div class="insp-head">
          <div class="insp-id">
            <div class="insp-glyph">${visualArt(vis)}</div>
            <div>
              <div class="insp-name">${esc(vis.name)} <span class="pill pill-gold">地點</span></div>
              <div class="insp-sub">${esc(vis.sub)}</div>
            </div>
          </div>
        </div>
        <div style="font-size:12px;color:var(--ink-dim);margin-top:7px">${esc(desc)}</div>
        <div class="pin-row pin-row-loc">
          <span class="muted" style="font-size:11px">標記</span>
          <div class="pin-stack">
            ${renderTimeMarkControls(g, tile)}
          </div>
        </div>
      </div>
    `;
  }

  // Role Tile Inspector
  const vis = getTileVisual(g, tile);
  const canInvestigate = g.status === 'playing' && !tile.investigated && !tile.dead && !tile.arrested;
  const canArrest = g.status === 'playing' && !tile.dead && !tile.arrested;
  const canAbility = canUseRoleAbility(g,tile);
  const isConfirming = g.confirmArrestIdx === tile.idx;

  const statusTags = [];
  if (tile.dead) statusTags.push('<span class="pill pill-neg">已死亡</span>');
  if (tile.arrested) statusTags.push('<span class="pill">已逮捕</span>');
  if (tile.obscured && !g.revealAll) statusTags.push('<span class="pill">模糊</span>');
  if (tile.attemptedLocked && !tile.investigated) statusTags.push('<span class="pill pill-neg">門鎖著</span>');
  if (vis.flipped) {
    statusTags.push(vis.flipDir === 'evil'
      ? '<span class="pill pill-neg">⚠️ 轉化為邪惡</span>'
      : '<span class="pill pill-Innocent">✨ 轉化為善良</span>');
  }

  // Announcements block (skip empty speech strings completely — render nothing if no speech!)
  const nonEmptyAnns = tile.announcements.filter(a => a && a.text && String(a.text).trim() !== '');
  let speechHtml = '';
  if (!tile.dead && nonEmptyAnns.length > 0) {
    const ob = tile.obscured && !g.revealAll;
    speechHtml = `
      <div class="speech-box ${ob ? 'obscured-speech' : ''}">
        ${nonEmptyAnns.map(a => {
          return `<div class="speech-line">${ob ? renderObscuredSpeech(a.text) : renderRichSpeech(a.text)}</div>`;
        }).join('')}
      </div>
    `;
  } else if (tile.dead && !g.revealAll) {
    speechHtml = `<p class="dead-info">生前資訊已遺失，無法發動技能。</p>`;
  } else if (tile.dead && g.revealAll && nonEmptyAnns.length > 0) {
    speechHtml = `
      <div class="speech-box">
        ${nonEmptyAnns.map(a => `<div class="speech-line">${renderRichSpeech(a.text)}</div>`).join('')}
      </div>
    `;
  }

  // Reveal All truth breakdown + truthful-if-not-lying sentence!
  let truthSpeechHtml = '';
  let truthHtml = '';
  if (g.revealAll) {
    if (tile.investigated) {
      const liedAnns = nonEmptyAnns.filter(a => a.wasLie && a.truthText?.trim());
      const hasSpoken = nonEmptyAnns.length > 0;
      if (liedAnns.length > 0) {
        truthSpeechHtml = `
          <div class="truth-speech-box">
            <div class="truth-speech-label">✅ 若當時沒說謊（真實句子${tile.pretends ? ` · 以「${getRoleZh(tile.shownRole)}」外觀計` : ''}）：</div>
            ${liedAnns.map(a => `<div class="speech-line">${renderRichSpeech(a.truthText)}</div>`).join('')}
          </div>
        `;
      } else if (hasSpoken) {
        const hasNonTrivial = nonEmptyAnns.some(a => a.truthText?.trim());
        if (hasNonTrivial) {
          truthSpeechHtml = `
            <div class="truth-speech-box">
              <div class="truth-speech-label">✅ 當場沒說謊（口供即為真實句子）</div>
            </div>
          `;
        }
      }
    }

    const bits = [];
    bits.push(`真實身份：<b>${esc(getRoleZh(tile.realRole))}</b>（${getClassZh(tile.realClass)} / ${tile.alignment === 'evil' ? '邪惡' : '善良'}）`);
    if (tile.transformedFrom) bits.push(`原為「${getRoleZh(tile.transformedFrom)}」被轉化`);
    if (tile.meta.barkeepTargetAddr) bits.push(`把 #${tile.meta.barkeepTargetAddr} 變成了酒鬼`);
    if (tile.meta.abilityDisguise?.roleId) bits.push(`能力偽裝為「${getRoleZh(tile.meta.abilityDisguise.roleId)}」${tile.meta.abilityDisguise.targetAddr ? `（#${tile.meta.abilityDisguise.targetAddr}）` : ''}`);
    else if (tile.pretends && tile.shownRole !== tile.realRole) bits.push(`假扮為「${getRoleZh(tile.shownRole)}」`);
    else if (tile.meta.plantDisguise) bits.push(`曾假扮為「${getRoleZh(tile.meta.plantDisguise)}」`);
    if (tile.tainted) bits.push(`☣️ 被污染（來源：${tile.meta.taintedBy || '未知'}）`);
    if (tile.lies) bits.push(`口供性質：說謊`);
    if (tile.meta.actionSummary) bits.push(`技能紀錄：${tile.meta.actionSummary}`);
    if (tile.meta.taintedAddrs?.length && !tile.meta.actionSummary) bits.push(`玷汙目標：${tile.meta.taintedAddrs.map(a=>'#'+a).join('、')}`);
    if (tile.meta.lockedAddr) bits.push(`房東鎖門：#${tile.meta.lockedAddr}`);
    if (tile.meta.blockedAddr) bits.push(`旅行社代理阻擋調查：#${tile.meta.blockedAddr}`);
    if (tile.meta.publisherRegained) bits.push(`出版商獎勵：恢復 1 點聲望`);
    if (tile.meta.obscuredAddr) bits.push(`幽魂模糊：#${tile.meta.obscuredAddr}`);
    if (tile.meta.obscuredAddrs?.length) bits.push(`遮蔽目標：${tile.meta.obscuredAddrs.map(a=>'#'+a).join('、')}`);
    if (tile.meta.bhTargetAddr) bits.push(`賞金獵人污染目標：#${tile.meta.bhTargetAddr}`);
    if (tile.meta.wannabeTargetAddr) bits.push(`冒牌貨揭露目標：#${tile.meta.wannabeTargetAddr}`);
    if (tile.meta.convertedAddrs?.length) bits.push(`陣營轉化目標：${tile.meta.convertedAddrs.map(a=>'#'+a).join('、')}`);
    if (tile.meta.turnedEvilBy) bits.push(`陣營變更：${tile.meta.turnedEvilBy}`);
    if (tile.meta.convertedBy) bits.push(`陣營轉化：${tile.meta.convertedBy}`);
    if (tile.meta.killedAddrs?.length) bits.push(`擊殺目標：${tile.meta.killedAddrs.map(a=>'#'+a).join('、')}`);
    if (tile.meta.killedBy) bits.push(`死因：遭「${tile.meta.killedBy}」殺害`);
    if (tile.obscured) bits.push(`原本處於模糊狀態`);
    truthHtml = `<div class="truth-box">${bits.map((bit,i)=>i===0?bit:esc(bit)).join(' · ')}</div>`;
  }

  return `
    <div class="inspector">
      <div class="insp-head">
        <div class="insp-id">
          <div class="insp-glyph">${visualArt(vis)}</div>
          <div style="min-width:0">
            <div class="insp-name">
              <span class="mono gold">#${tile.addr}</span>
              <span class="insp-role-name${tile.markLie && !g.revealAll ? ' mark-lie' : ''}">${esc(vis.name)}</span>
              ${vis.cls ? `<span class="pill pill-${vis.cls}">${getClassZh(vis.cls)}</span>` : ''}
              ${statusTags.join('')}
            </div>
            ${vis.obscured ? '<div class="insp-sub">模糊身份</div>' : vis.roleId ? '' : '<div class="insp-sub">身份未公開</div>'}
          </div>
        </div>
        ${vis.roleId ? `<button class="btn btn-sm inspect-info" aria-label="查看技能" onclick="openRoleModal('${vis.roleId}')">${icon('info')}<span>技能</span></button>` : ''}
      </div>

      ${speechHtml}
      ${truthSpeechHtml}
      ${truthHtml}
      ${g.revealAll && nonEmptyAnns.length > 0 ? `
        <div class="insp-actions" style="margin-top:6px">
          <button class="btn btn-sm" onclick="toggleCardTruthView(event,${tile.idx})">
            ⇄ ${g.truthFlipped && g.truthFlipped[tile.idx] ? '卡面切回真相行動' : '卡面查看原本口供'}
          </button>
        </div>
      ` : ''}

      ${g.status === 'playing' && !g.pendingAbility && (canInvestigate||canArrest||canAbility) ? `
        <div class="insp-actions">
          ${isConfirming ? `<button class="btn cancel-arrest" onclick="APP.game.confirmArrestIdx=null;render()">取消</button>` : ''}
          ${canInvestigate && !isConfirming ? `
            <button class="btn btn-primary" onclick="onInvestigateSelected()" ${g.judgeLocked ? 'disabled' : ''}>
              調查 <small>+2h</small>
            </button>
          ` : ''}
          ${canAbility && !isConfirming ? `
            <button class="btn btn-ability" onclick="onTriggerAbility()">
              發動技能
            </button>
          ` : ''}
          ${canArrest ? `
            <button class="btn ${isConfirming ? 'btn-confirm' : 'btn-danger'}" onclick="onArrestSelected()">
              ${isConfirming ? `確定逮捕 #${tile.addr}？` : '逮捕 <small>+1h</small>'}
            </button>
          ` : ''}
        </div>
      ` : ''}

      <div class="pin-row">
        <span class="muted" style="font-size:11px">標記</span>
        <div class="pin-stack">
          <div class="pin-btns">
            <button class="pin-choice ${tile.pin==='good'?'active':''}" onclick="setTilePin('good')"><i class="pin-good"></i>好</button>
            <button class="pin-choice ${tile.pin==='evil'?'active':''}" onclick="setTilePin('evil')"><i class="pin-evil"></i>惡</button>
            <button class="pin-choice ${tile.pin==='warn'?'active':''}" onclick="setTilePin('warn')"><i class="pin-warn"></i>疑</button>
            <button class="pin-choice ${tile.pin==='meddler'?'active':''}" onclick="setTilePin('meddler')"><i class="pin-meddler"></i>攪</button>
            <button class="pin-choice pin-lie-btn ${tile.markLie?'active':''}" aria-pressed="${!!tile.markLie}" aria-label="以紫色底線標記說謊" onclick="toggleTileLie()">謊</button>
          </div>
          ${renderTimeMarkControls(g, tile)}
        </div>
      </div>
    </div>
  `;
}

// The casebook uses the same visible identities and speech rules as the board.
function jumpToAddress(idx){
  const g=APP.game;
  if(!g || g.pendingAbility || g.board[idx]?.type!=='role')return;
  APP.modal=null;
  APP.toolMode='interact'; g.confirmArrestIdx=null; g.selectedIdx=idx;
  APP._tile=null;
  render();
  if(!isEffectiveLandscape() && matchMedia('(orientation:portrait)').matches){
    const board=document.querySelector('.board-wrap');
    const hud=document.querySelector('.hud');
    window.scrollTo(0,Math.max(0,window.scrollY+board.getBoundingClientRect().top-hud.offsetHeight-9));
  }
}
function renderEvidence(g){
  const list=g.board.filter(t=>t.type==='role'&&(
    t.investigated||t.revealed||t.arrested||t.dead||t.attemptedLocked||t.pin||t.markLie||(t.timeMark!=null&&t.timeMark!=='')||g.revealAll
  )).sort((a,b)=>a.addr-b.addr);
  if(!list.length)return '<p class="no-match">調查門牌或加上標記後，線索會按門牌號碼排列。</p>';
  return `<p class="evidence-hint">${g.pendingAbility?'選擇技能目標期間只供檢視。':'按門牌排列，點選可返回對應的棋格。'}</p>
    <div class="evidence-grid">${list.map(t=>{
      const v=getTileVisual(g,t);
      const notes= t.dead&&!g.revealAll?[]:t.announcements.filter(a=>a.text&&a.text.trim());
      const pin={good:'好',evil:'惡',warn:'疑',meddler:'攪'}[t.pin]||'';
      const hasTime=t.timeMark!=null&&t.timeMark!=='';
      return `<button class="statement" onclick="jumpToAddress(${t.idx})" ${g.pendingAbility?'disabled':''}>
        <span class="statement-head ${v.cls?'cls-'+v.cls:''}">${visualArt(v)}<b>#${t.addr} <span class="${t.markLie&&!g.revealAll?'mark-lie':''}">${esc(v.name)}</span></b>
          ${t.dead?' · 已死亡':t.arrested?' · 已逮捕':''}
          <small>${pin}${t.markLie?' 謊':''}${hasTime?` <span class="evidence-time">${esc(t.timeMark)}</span>`:''}</small></span>
        ${notes.map(a=>`<span class="statement-line${t.obscured&&!g.revealAll?' obscured-line':''}">${t.obscured&&!g.revealAll?renderObscuredSpeech(a.text):renderRichSpeech(a.text)}</span>`).join('')}
      </button>`;
    }).join('')}</div>`;
}
function renderLogLine(text){
  // Only match the public log itself, never the underlying identity of a room.
  if(text.startsWith('🌫️'))return `${obscuredArt()}<span class="obscured-line">${renderObscuredInline(esc(text.slice('🌫️'.length).trimStart()))}</span>`;
  const role=ROLE_LIST.find(r=>text.startsWith(r.glyph)&&text.includes(r.zh));
  if(role)return `${roleArt(role)}<span>${renderRichSpeech(text.slice(role.glyph.length).trimStart())}</span>`;
  const aliases={'📁':'file','📩':'stamp','🔔':'bell','🕰️':'tower','😈':'alert','☠️':'skull','😱':'alert','⚠️':'alert','⛓️':'chain','🔍':'search','🔒':'lock','🎉':'award','💀':'skull','⏰':'clock','⚖️':'star','🎯':'star'};
  const glyph=Object.keys(aliases).find(key=>text.startsWith(key));
  if(glyph)return `${icon(aliases[glyph])}<span>${renderRichSpeech(text.slice(glyph.length).trimStart())}</span>`;
  return `<span>${renderRichSpeech(text)}</span>`;
}
function casebook(g){
  const statements=APP.modal.showStatements;
  return `<div class="tabs-bar case-tabs"><button class="tab-btn ${!statements?'active':''}" onclick="APP.modal={type:'log'};render()">案件日誌 (${g.log.length})</button>
    <button class="tab-btn ${statements?'active':''}" onclick="APP.modal={type:'log',showStatements:true};render()">口供與標記</button></div>
    ${statements?renderEvidence(g):renderLogDrawer(g)}`;
}

function renderLogDrawer(g) {
  return `
    <div class="log-list">
      ${g.log.map(item => `
        <div class="log-item log-${item.kind}">
          <span class="log-h">${String(item.hour).padStart(2,'0')}h</span>
          ${renderLogLine(item.text)}
        </div>
      `).join('')}
    </div>
  `;
}

function renderQuirksDrawer(g, run) {
  return `
    <div style="display:flex;flex-direction:column;gap:7px">
      ${g.publicUnrest ? `
        <div class="codex-item" style="border-color:var(--und)">
          <div class="codex-item-head"><strong>🔥 公眾動盪（Public Unrest）</strong><span class="pill pill-neg">永久生效</span></div>
          <div class="codex-item-desc">${esc(PUBLIC_UNREST_META.desc)}</div>
        </div>
      ` : ''}
      ${g.quirks.length === 0 && !g.publicUnrest ? `<div class="muted" style="font-size:12px;text-align:center;padding:8px">目前無生效詞條</div>` : ''}
      ${g.quirks.map(qid => {
        const q = QUIRKS[qid];
        const isChaos = run.chaosQuirks.includes(qid);
        return `
          <div class="codex-item">
            <div class="codex-item-head">
              <strong>${isChaos ? '🔥 ' : ''}${esc(q.zh)} <span class="muted mono" style="font-size:10px">${esc(q.id)}</span></strong>
              <span class="pill ${isChaos ? 'pill-chaos' : q.kind === 'pos' ? 'pill-pos' : 'pill-neg'}">${isChaos ? '混亂統治' : q.kind === 'pos' ? '正面' : '負面'}</span>
            </div>
            <div class="codex-item-desc">${esc(q.desc)}</div>
          </div>
        `;
      }).join('')}
      <div class="codex-item">
        <div class="codex-item-head"><strong>📌 主要嫌疑人（${esc(run.setNameZh)}）</strong></div>
        <div class="chip-wrap">
          ${run.primeSuspects.map(id => `<button class="role-chip pill-${ROLES[id].cls}" onclick="openRoleModal('${id}')">${roleArt(ROLES[id])} ${esc(ROLES[id].zh)}</button>`).join('')}
        </div>
      </div>
      ${(run.alwaysInPlay.length || run.neverInPlay.length || run.alwaysSuspected.length) ? `
        <div class="codex-item">
          <div class="codex-item-head"><strong>🔖 本輪角色印章</strong></div>
          <div style="font-size:11.5px;color:var(--ink-dim);margin-top:4px">
            ${run.alwaysInPlay.length ? `<div>始終在場：${run.alwaysInPlay.map(getRoleZh).join('、')}</div>` : ''}
            ${run.alwaysSuspected.length ? `<div>始終嫌疑：${run.alwaysSuspected.map(getRoleZh).join('、')}</div>` : ''}
            ${run.neverInPlay.length ? `<div>永不在場：${run.neverInPlay.map(getRoleZh).join('、')}</div>` : ''}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

// ---------- POST-CASE STAMPS SCREEN ----------
// Pre-sorted longest-first role name regex for rich faction coloring on cards
const STAMP_ROLE_COLOR_LIST = ROLE_LIST
  .slice()
  .sort((a, b) => b.zh.length - a.zh.length);
const STAMP_ROLE_ZH_MAP = Object.fromEntries(STAMP_ROLE_COLOR_LIST.map(r => [r.zh, r.cls]));
const STAMP_RICH_REGEX = new RegExp(
  '(' + [
    ...STAMP_ROLE_COLOR_LIST.map(r => r.zh.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    '老實人', '攪局者', '爪牙', '叛徒', '邪惡', '說謊', '善良', '被污染', '污染', '玷污',
  ].join('|') + ')',
  'g'
);

function renderStampEffectHtml(s) {
  if (s.roleZh && s.effectSuffix && !s.hidden) {
    return `<strong class="cls-${s.roleCls}">${esc(s.roleZh)}</strong>${esc(s.effectSuffix)}`;
  }
  return esc(s.desc || '').replace(STAMP_RICH_REGEX, tok => {
    if (STAMP_ROLE_ZH_MAP[tok]) return `<strong class="cls-${STAMP_ROLE_ZH_MAP[tok]}">${tok}</strong>`;
    if (SPEECH_CLS_TOKEN_MAP[tok]) return `<span class="speech-cls speech-cls-${SPEECH_CLS_TOKEN_MAP[tok]}">${tok}</span>`;
    if (tok === '邪惡' || tok === '說謊') return `<span class="evil-word">${tok}</span>`;
    if (tok === '善良') return `<span class="good-word">${tok}</span>`;
    if (tok === '被污染' || tok === '污染' || tok === '玷污') return `<span class="taint-word">${tok}</span>`;
    return tok;
  });
}

function renderStampEmblem(s) {
  if(s.roleId && !s.hidden && ROLES[s.roleId] && s.roleZh)return `<div class="stamp-icon">${roleArt(s.roleId)}</div>`;
  const st = s.iconStyle || '';
  if (st === 'quirk-disc') return `<div class="stamp-icon emblem-quirk-disc">${icon(s.glyph==='⚡'?'bolt':'eye')}</div>`;
  if (st === 'qmark') return `<div class="stamp-icon emblem-qmark">??</div>`;
  if (st === 'mystery-box') return `<div class="stamp-icon emblem-mystery-box">??</div>`;
  if (st === 'rep-seal') return `<div class="stamp-icon emblem-rep-seal">REP<br>GAIN</div>`;
  if (st === 'delay-stamp') return `<div class="stamp-icon emblem-delay-stamp">+1</div>`;
  if (st === 'expand-box') return `<div class="stamp-icon emblem-expand-box">⤢</div>`;
  if (st === 'unrest-seal') return `<div class="stamp-icon emblem-unrest-seal">!!!</div>`;
  return `<div class="stamp-icon">${s.glyph || '📩'}</div>`;
}

function renderStamps() {
  const ps = APP.postStamps;
  const run = APP.run;
  if (!ps || !run) return renderHome();
  const isFinalNext = (run.caseIndex + 1) >= run.casesTotal;
  const hasExistingStamps = Boolean(run.publicUnrest || run.quirks.length || run.alwaysInPlay.length || run.neverInPlay.length || run.alwaysSuspected.length);
  const cnt = ps.stamps.length;
  const choiceLabel = cnt === 1 ? '唯一抉擇' : cnt === 2 ? '二選一' : '三選一';

  return `
  <div class="screen stamps-screen">
    <div class="hero" style="margin-bottom:12px">
      <div class="stamps-hero-head">
        <button type="button" class="btn btn-ghost btn-sm stamps-home-btn" onclick="goHome()" aria-label="返回首頁">${icon('home')} 返回首頁</button>
        <h2 class="hero-title">局後選擇（${choiceLabel}）</h2>
        ${ps.stageLabel ? `<span class="pill pill-gold">${esc(ps.stageLabel)}</span>` : ''}
      </div>
      <p class="hero-sub">
        第 ${run.caseIndex}/${run.casesTotal} 案完成 · 聲望 ${run.rep}/${run.maxRep} · 印章 ${getTotalClueCount(run)}/${MAX_RUN_STAMPS} · 下一案：${isFinalNext ? '🔥 最終大案（Final Case）' : `第 ${run.caseIndex + 1} 案`}
      </p>
    </div>

    <div style="font-size:12.5px;color:var(--ink-dim);margin-bottom:10px;text-align:center">
      ${cnt === 1 ? '確認此選項，進入下一案。' : `請從以下 ${cnt} 張檔案卡中選擇 1 張（效果延續至後續案件）：`}
    </div>

    <div class="stamps-grid count-${Math.min(3, Math.max(1, cnt))}">
      ${ps.stamps.map((s, idx) => {
        const isQuirkCard = s.type === 'quirk' && !s.hidden;
        const cardCls = ps.mandatory
          ? 'stamp-mandatory'
          : isQuirkCard ? 'stamp-quirk'
          : s.kind === 'pos' ? 'stamp-pos'
          : s.kind === 'neg' ? 'stamp-neg' : '';
        const pillCls = s.kind === 'pos' || s.kind === 'quirk-pos' ? 'pill-pos'
          : s.kind === 'neg' || s.kind === 'quirk-neg' ? 'pill-neg'
          : 'pill-gold';
        const canPeekRole = Boolean(s.roleId && !s.hidden && ROLES[s.roleId]);
        const peekQuirkId = !s.hidden && s.oldQuirkId && QUIRKS[s.oldQuirkId]
          ? s.oldQuirkId
          : (!s.hidden && s.type === 'remove_quirk' && s.quirkId && QUIRKS[s.quirkId] ? s.quirkId : null);
        return `
          <div class="stamp-card ${cardCls}" role="button" tabindex="0" onclick="choosePostStamp(${idx})">
            <div>
              <div class="stamp-meta-row" style="margin-bottom:10px">
                <span class="pill ${pillCls}">${esc(s.badge || '印章')}</span>
                ${canPeekRole ? `<button type="button" class="stamp-info-btn" data-role-id="${esc(s.roleId)}" onclick="event.stopPropagation();openRoleModal(this.dataset.roleId)">ⓘ 技能</button>` : peekQuirkId ? `<button type="button" class="stamp-info-btn" data-stamp-id="${esc(peekQuirkId)}" onclick="event.stopPropagation();openStampDetailModal('quirk',this.dataset.stampId)">ⓘ 詞條</button>` : ''}
              </div>
              <div class="stamp-top">
                ${renderStampEmblem(s)}
                <div class="stamp-title">${esc(s.title)}</div>
                ${s.titleSub ? `<div class="muted mono" style="font-size:10.5px;margin-top:-4px">${esc(s.titleSub)}</div>` : ''}
              </div>
              <div class="stamp-body">${renderStampEffectHtml(s)}</div>
            </div>
            ${s.quote ? `<div class="stamp-quote">${esc(s.quote)}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>

    ${hasExistingStamps ? `
      <div class="card stamps-ref-card" style="margin-top:4px">
        <div class="card-title"><span>🔖 本輪已生效印章（供決策參考）</span><span class="muted" style="font-size:11px">${getTotalClueCount(run)}/${MAX_RUN_STAMPS} 個 · 點擊查看</span></div>
        <div class="stamps-ref-rows">
          ${run.publicUnrest ? `<div class="stamps-ref-row"><span class="stamps-ref-label">🔥 民眾騷亂：</span><div class="stamps-ref-items"><button type="button" class="stamp-tray-btn st-unrest" onclick="openStampDetailModal('public_unrest','Public Unrest')">🔥 民眾騷亂</button></div></div>` : ''}
          ${run.quirks.length ? `<div class="stamps-ref-row"><span class="stamps-ref-label">⚡ 混亂統治：</span><div class="stamps-ref-items">${run.quirks.map(q => {
            const qObj = QUIRKS[q];
            if (!qObj) return '';
            const isChaos = run.chaosQuirks && run.chaosQuirks.includes(q);
            const cls = qObj.kind === 'pos' ? 'st-quirk-pos' : 'st-quirk-neg';
            const ico = icon(isChaos ? 'fire' : qObj.kind === 'pos' ? 'eye' : 'bolt');
            return `<button type="button" class="stamp-tray-btn ${cls}" data-stamp-id="${esc(q)}" onclick="openStampDetailModal('quirk',this.dataset.stampId)">${ico} ${esc(qObj.zh)}</button>`;
          }).join('')}</div></div>` : ''}
          ${run.alwaysInPlay.length ? `<div class="stamps-ref-row"><span class="stamps-ref-label">👁️ 監視（始終在場）：</span><div class="stamps-ref-items">${run.alwaysInPlay.map(id => {
            const r = ROLES[id];
            return r ? `<button type="button" class="stamp-tray-btn st-role-${r.cls}" data-stamp-id="${esc(id)}" onclick="openStampDetailModal('always_in_play',this.dataset.stampId)">${roleArt(r)} <span class="cls-${r.cls}">${esc(r.zh)}</span></button>` : '';
          }).join('')}</div></div>` : ''}
          ${run.alwaysSuspected.length ? `<div class="stamps-ref-row"><span class="stamps-ref-label">🔎 懷疑（始終嫌疑）：</span><div class="stamps-ref-items">${run.alwaysSuspected.map(id => {
            const r = ROLES[id];
            return r ? `<button type="button" class="stamp-tray-btn st-role-${r.cls}" data-stamp-id="${esc(id)}" onclick="openStampDetailModal('always_suspected',this.dataset.stampId)">${roleArt(r)} <span class="cls-${r.cls}">${esc(r.zh)}</span></button>` : '';
          }).join('')}</div></div>` : ''}
          ${run.neverInPlay.length ? `<div class="stamps-ref-row"><span class="stamps-ref-label">🚫 赦免（永不在場）：</span><div class="stamps-ref-items">${run.neverInPlay.map(id => {
            const r = ROLES[id];
            return r ? `<button type="button" class="stamp-tray-btn st-role-${r.cls} st-pardon" data-stamp-id="${esc(id)}" onclick="openStampDetailModal('never_in_play',this.dataset.stampId)">${roleArt(r)} <span class="cls-${r.cls}">${esc(r.zh)}</span></button>` : '';
          }).join('')}</div></div>` : ''}
        </div>
      </div>
    ` : ''}
  </div>`;
}

// ---------- VICTORY & TIER UNLOCK SCREEN ----------
function renderVictory() {
  const v = APP.victoryInfo;
  if (!v) return renderHome();
  const newRoles = v.unlockedNewTier ? ROLE_LIST.filter(r => r.tier === v.unlockedNewTier) : [];
  const newQuirks = v.unlockedNewTier ? QUIRK_LIST.filter(q => q.tier === v.unlockedNewTier) : [];
  const newSets = v.unlockedNewTier ? OFFICE_ROLE_SETS.filter(s => s.tier === v.unlockedNewTier) : [];

  return `
  <div class="screen">
    <div class="hero" style="text-align:center;border-color:var(--gold)">
      <div style="font-size:42px;margin-bottom:4px">${icon('award')}</div>
      <h2 class="hero-title">線索偵破成功！</h2>
      <p class="hero-sub">The Office · T${v.tier} · ${modeLabelZh(v.mode)}模式 · ${esc(v.setNameZh)}</p>
      <div class="hero-stats" style="justify-content:center">
        <span class="pill pill-good">完成全部 ${v.casesTotal} 案</span>
        <span class="pill pill-gold">最終聲望 ${v.finalRep}/6</span>
      </div>
    </div>

    ${v.unlockedNewTier ? `
      <div class="card" style="border-color:var(--gold);background:linear-gradient(150deg,#2d2215,#1c1610)">
        <div class="card-title"><span>🔓 解鎖新階級：T${v.unlockedNewTier}！</span></div>
        <div style="font-size:12px;color:var(--ink-dim);margin-bottom:6px">新增解鎖角色（${newRoles.length} 名）：</div>
        <div class="chip-wrap">
          ${newRoles.map(r => `<button class="role-chip pill-${r.cls}" onclick="openRoleModal('${r.id}')">${roleArt(r)} ${esc(r.zh)} (${getClassZh(r.cls)})</button>`).join('')}
        </div>
        ${newQuirks.length ? `
          <div style="font-size:12px;color:var(--ink-dim);margin:9px 0 4px">新增解鎖詞條：</div>
          <div class="chip-wrap">${newQuirks.map(q => `<span class="pill pill-neg">${esc(q.zh)}</span>`).join('')}</div>
        ` : ''}
        ${newSets.length ? `
          <div style="font-size:12px;color:var(--ink-dim);margin:9px 0 4px">新增解鎖板子庫：</div>
          <div class="chip-wrap">${newSets.map(s => `<span class="pill pill-gold">${esc(s.zh)}</span>`).join('')}</div>
        ` : ''}
      </div>
    ` : ''}

    <div class="card">
      <div class="card-title"><span>本輪印章紀錄</span></div>
      ${v.stampsHistory.length
        ? `<div class="chip-wrap">${v.stampsHistory.map(s => `<span class="pill">${esc(s.label)}</span>`).join('')}</div>`
        : `<div class="muted" style="font-size:12px">無額外印章</div>`}
    </div>

    <button class="btn btn-primary btn-block" onclick="goHome()">返回辦公室主頁</button>
  </div>`;
}

// ---------- MODALS ----------
function renderModal() {
  const mod = APP.modal;
  if (!mod) return '';

  let title = '', body = '';

  if(mod.type==='offline'){
    title='離線遊玩';
    body=renderOfflineInfo()+demoAction();
  }else if(mod.type==='tier'){
    title=esc(TIER_INFO[mod.tier-1].title);
    body=tierBody(mod.tier);
  }else if(mod.type==='suspects'){
    title='嫌疑名單';
    body=`<div class="roster-controls"><div class="legend">輕點標記 · 長按詳情<br><span>× 排除</span>　<span>✓ 確認</span>　<span>？存疑</span></div>${rosterSwitch()}</div>
      <div data-roster-list>${renderSuspectsDrawer(APP.game)}</div>`;
  }else if(mod.type==='tools'){
    title='偵探工具';
    body=`<div id="tool-choices">${renderToolkitBar(APP.game)}</div>`;
  }else if(mod.type==='time_picker'){
    const g=APP.game, tile=g?.board?.[mod.tileIdx];
    if(!g || !tile) return '';
    const vis=getTileVisual(g,tile);
    title=tile.type==='location'?`${esc(vis.name)} · 時間標記`:`#${tile.addr} ${esc(vis.name)} · 時間標記`;
    body=renderTimePickerBody(g,mod);
  }else if (mod.type === 'role') {
    const r = ROLES[mod.roleId];
    title = `${r.zh}`;
    body = `
      <div class="profile">
        <div class="id-card cls-bg-${r.cls}"><span class="photo">${roleArt(r)}</span><b>${esc(r.zh)}</b><small>${getClassZh(r.cls)} · T${r.tier}</small></div>
        <section><div class="profile-meta">
        <span class="pill pill-${r.cls}">${getClassZh(r.cls)} · ${r.cls}</span>
        <span class="pill pill-gold">T${r.tier} 解鎖</span>
        <span class="pill mono">${esc(r.id)}</span>
        ${r.ability ? '<span class="pill pill-Innocent">主動技能</span>' : ''}
        ${r.selfConfirm ? '<span class="pill pill-pos">✓ 自證角色</span>' : ''}
        ${r.startInvestigated ? '<span class="pill">開局已調查</span>' : ''}
        ${r.addsClockTower ? '<span class="pill">加入鐘樓</span>' : ''}
      </div>
      <div class="card" style="background:var(--bg-desk)">
        <div style="font-size:13px;font-weight:700;color:var(--ink)">${esc(r.desc)}</div>
        <div style="font-size:12px;color:var(--ink-dim);margin-top:8px;padding-top:8px;border-top:1px dashed var(--border)">
          <b>說謊 / 被污染 / 進階說明：</b><br>${esc(r.extra)}
        </div>
      </div>
      </section></div>
    `;
  }
  else if (mod.type === 'mytho_pick') {
    const g = APP.game;
    const innos = ROLE_LIST.filter(r=>r.cls==='Innocent' && r.id!=='Mythomaniac' && g.suspectList.includes(r.id)).map(r=>r.id);
    title = '選擇假扮目標';
    body = `
      <div class="dim" style="font-size:12px;margin-bottom:10px">從本案嫌疑名單選擇一個老實人身份，你將立即假扮成該角色：</div>
      <div class="chip-wrap">
        ${innos.map(id => {
          const r = ROLES[id];
          return `<button class="btn btn-sm" style="margin-bottom:4px" onclick="onPickMythoInnocent('${id}')">${roleArt(r)} ${esc(r.zh)}</button>`;
        }).join('')}
      </div>
    `;
  }
  else if (mod.type === 'codex') {
    title = '辦公室圖鑑';
    body = renderCodexBody();
  }
  else if (mod.type === 'log') {
    const g = APP.game;
    if (!g) return '';
    title = '調查筆記';
    body = casebook(g);
  }
  else if (mod.type === 'quirks') {
    const g = APP.game;
    const run = APP.run;
    if (!g || !run) return '';
    const activeQuirkCount = g.quirks.length + (g.publicUnrest ? 1 : 0);
    title = `詞條與印章（${activeQuirkCount} 項詞條）`;
    body = renderStampsTray(g, run) + renderQuirksDrawer(g, run);
  }
  else if (mod.type === 'stamp_detail') {
    const run = APP.run;
    if (mod.kind === 'public_unrest') {
      title = '🔥 民眾騷亂（Public Unrest）';
      body = `
        <div class="stamp-card stamp-neg" style="min-height:auto;cursor:default">
          <div class="stamp-top">
            <div class="stamp-icon emblem-unrest-seal">!!!</div>
            <div class="stamp-title">民眾騷亂</div>
          </div>
          <div class="stamp-body">解決案件時，你不再恢復聲望。（公眾偏愛、出版商等額外效果仍照常生效，且此狀態無法被移除。）</div>
          <div class="stamp-quote">「街頭已經發生暴亂了！他們要徹底消滅辛迪加。」</div>
        </div>
      `;
    } else if (mod.kind === 'quirk') {
      const q = QUIRKS[mod.id];
      const isChaos = run && run.chaosQuirks && run.chaosQuirks.includes(mod.id);
      title = `${q.kind === 'pos' ? '👁️' : '⚡'} ${q.zh}`;
      body = `
        <div class="stamp-card stamp-quirk" style="min-height:auto;cursor:default">
          <div class="stamp-meta-row">
            <span class="pill ${isChaos ? 'pill-chaos' : q.kind === 'pos' ? 'pill-pos' : 'pill-neg'}">${isChaos ? '🔥 混亂統治（開局延續）' : q.kind === 'pos' ? '✨ 正面異常' : '混亂統治'}</span>
            <span class="pill pill-gold">T${q.tier} · ${esc(q.id)}</span>
          </div>
          <div class="stamp-top">
            <div class="stamp-icon emblem-quirk-disc">${icon(q.kind==='pos'?'eye':'bolt')}</div>
            <div class="stamp-title">${esc(q.zh)}</div>
          </div>
          <div class="stamp-body">${renderStampEffectHtml({ desc: q.desc })}</div>
        </div>
      `;
    } else {
      const r = ROLES[mod.id];
      const isSurveil = mod.kind === 'always_in_play';
      const isPardon = mod.kind === 'never_in_play';
      const actionTitle = isSurveil ? `監視${r.zh}。` : isPardon ? `赦免${r.zh}。` : `懷疑${r.zh}。`;
      const suffix = isSurveil ? '始終在場。' : isPardon ? '永遠不會在場。' : '始終被列為嫌疑人。';
      const quote = isSurveil
        ? '「偵探，我不確定這合不合法，但有的人我們最好還是盯一下。」'
        : isPardon
        ? '「偵探，這傢伙有不在場證明，得排除他。」'
        : '「我在這一帶見過這傢伙，應該把他列為嫌疑人。」';
      title = `${roleArt(r)} ${actionTitle}`;
      body = `
        <div class="stamp-card" style="min-height:auto;cursor:default;margin-bottom:10px">
          <div class="stamp-meta-row">
            <span class="pill pill-${r.cls}">${getClassZh(r.cls)} · T${r.tier}</span>
            <span class="pill pill-gold">${isSurveil ? '始終在場' : isPardon ? '🚫 永不在場' : '🔎 始終嫌疑'}</span>
          </div>
          <div class="stamp-top">
            <div class="stamp-icon">${roleArt(r)}</div>
            <div class="stamp-title">${esc(actionTitle)}</div>
          </div>
          <div class="stamp-body"><strong class="cls-${r.cls}">${esc(r.zh)}</strong>${suffix}</div>
          <div class="stamp-quote">${quote}</div>
        </div>
        <div class="card" style="background:var(--bg-desk);margin-bottom:0">
          <div style="font-size:12.5px;font-weight:700;color:var(--ink)">${esc(r.desc)}</div>
          <div style="font-size:11.5px;color:var(--ink-dim);margin-top:6px;padding-top:6px;border-top:1px dashed var(--border)">
            <b>進階／說謊說明：</b><br>${esc(r.extra)}
          </div>
        </div>
      `;
    }
  }
  else if (mod.type === 'quick') {
    const maxT = APP.meta.unlockAllTiers ? 9 : APP.meta.maxUnlockedTier;
    const sets = getUnlockedSets(APP.quickCfg.tier);
    title = '快速單局練習';
    body = `
      <div class="dim" style="font-size:12px;margin-bottom:10px">快速練習不會覆蓋主線存檔。</div>
      <div style="margin-bottom:10px">
        <div style="font-size:12px;font-weight:700;margin-bottom:5px">階級（T1 – T${maxT}）</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          ${[1,2,3,4,5,6,7,8,9].map(t => `
            <button class="btn btn-sm ${APP.quickCfg.tier===t?'btn-primary':''}" ${t>maxT?'disabled':''}
              onclick="APP.quickCfg.tier=${t};APP.quickCfg.setId='random';render()">T${t}</button>
          `).join('')}
        </div>
      </div>
      <div style="margin-bottom:10px">
        <div style="font-size:12px;font-weight:700;margin-bottom:5px">模式</div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm ${APP.quickCfg.mode==='easy'?'btn-good':''}" style="flex:1" onclick="APP.quickCfg.mode='easy';render()">簡單模式</button>
          <button class="btn btn-sm ${APP.quickCfg.mode==='standard'?'btn-primary':''}" style="flex:1" onclick="APP.quickCfg.mode='standard';render()">標準模式</button>
          <button class="btn btn-sm ${APP.quickCfg.mode==='challenge'?'btn-danger':''}" style="flex:1" onclick="APP.quickCfg.mode='challenge';render()">挑戰模式</button>
        </div>
      </div>
      <div style="margin-bottom:10px">
        <div style="font-size:12px;font-weight:700;margin-bottom:5px">棋盤大小</div>
        <div style="display:flex;gap:6px">
          ${[3,4,5].map(sz => `
            <button class="btn btn-sm ${APP.quickCfg.size===sz?'btn-primary':''}" style="flex:1" onclick="APP.quickCfg.size=${sz};render()">${sz}×${sz}（${sz*sz}格）</button>
          `).join('')}
        </div>
      </div>
      <div style="margin-bottom:12px">
        <div style="font-size:12px;font-weight:700;margin-bottom:5px">主要嫌疑人組合</div>
        <select class="codex-search" style="margin-bottom:0" onchange="APP.quickCfg.setId=this.value">
          <option value="random" ${APP.quickCfg.setId==='random'?'selected':''}>隨機已解鎖組合</option>
          ${sets.map(s => `<option value="${s.id}" ${APP.quickCfg.setId===s.id?'selected':''}>T${s.tier} · ${esc(s.zh)} (${esc(s.en)})</option>`).join('')}
        </select>
      </div>
      <button class="btn btn-primary btn-block quick-start" onclick="startQuickCase()">立即開始單局 →</button>
    `;
  }
  else if (mod.type === 'quick_done') {
    title = '單局練習完成';
    body = `
      <div class="dim" style="font-size:13px;margin-bottom:12px">精彩推理！想再來一局還是返回辦公室主頁？</div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-primary" style="flex:1" onclick="startQuickCase()">🔄 再來一局</button>
        <button class="btn" style="flex:1" onclick="goHome()">返回主頁</button>
      </div>
    `;
  }
  else if (mod.type === 'settings') {
    title = '玩法與設定';
    body = `
      <div class="codex-item">
        <div class="codex-item-head"><strong>角色圖案</strong>
        <button class="btn btn-sm" onclick="APP.meta.emojiOnly=!APP.meta.emojiOnly;artFailures.clear();saveMeta();render()">${APP.meta.emojiOnly?'改用插圖':'改用 Emoji'}</button></div>
        <div class="codex-item-desc dim">${APP.meta.emojiOnly?'目前使用原版 Emoji。':'目前使用陣營圖示，缺圖時自動顯示原版 Emoji。'}</div>
      </div>
      <div class="codex-item">
        <div class="codex-item-head"><strong>背景音樂</strong>
        ${renderBgmControl('bgm-inline')}</div>
        <div class="codex-item-desc dim">調整辦公室爵士背景音樂音量或一鍵靜音，支援離線播放；主頁右上角與遊戲內「工具」亦可隨時調整。</div>
      </div>
      <div class="codex-item">
        <div class="codex-item-head"><strong>操作音效</strong>
        <div style="display:flex;gap:6px;align-items:center">
          ${APP.meta.soundEnabled?`<button class="btn btn-sm" onclick="SFX.knock()">試聽敲門</button><button class="btn btn-sm" onclick="SFX.cuff()">試聽逮捕</button>`:''}
          <button class="btn btn-sm ${APP.meta.soundEnabled?'btn-good':''}" aria-pressed="${APP.meta.soundEnabled}" onclick="toggleSound()">${APP.meta.soundEnabled?'已開啟 ✓':'已關閉'}</button>
        </div></div>
        <div class="codex-item-desc dim">${APP.meta.soundEnabled?'多變體木門敲門／鎖門聲、手銬鎖鏈＋鐵牢門逮捕聲、發動技能、法槌（2 下）與鐘樓響鐘（3 下）皆為純本機物理建模合成，離線可用。遊戲內亦可從「工具」切換。':'目前已關閉操作音效，可隨時於此處或遊戲內「工具」重新開啟。'}</div>
      </div>
      <div class="codex-item">
        <strong>基本操作與規則</strong>
        <div class="codex-item-desc" style="line-height:1.6">
          • <b>目標：</b>逮捕、擊殺或轉化場上所有「邪惡陣營」角色（包含爪牙、叛徒，以及被頭目/招募者/沉默同伙/送乳員等轉化的邪惡角色）。<br>
          • <b>主線模式：</b>簡單模式（-0.17 難度，6–9 案，T7 起 4×4，無公眾動盪）、標準模式（6–10 案，T5 起 4×4，T7 起尾段公眾動盪）、挑戰模式（+0.15 難度，7–11 案，T3 起 4×4，T5 起第 1 案後即入負面局後池並於尾段觸發公眾動盪）。<br>
          • <b>調查（+2h）：</b>直接快速連敲任一未調查門牌兩下即可調查（無須先選中）。亦可先點選再按「調查」。<br>
          • <b>發動技能：</b>點擊角色卡右上角的閃電圖標，或按「發動技能」選擇目標。被逮捕後仍可使用未發動的技能。<br>
          • <b>逮捕（+1h）：</b>直接長按任一角色卡（未調查或已調查皆可，無須先選中）2 秒即逮捕。提早放手或滑開可取消。也可用「逮捕」按鈕再確認。誤捕善良角色通常扣 2 聲望；聲望歸零即失敗。<br>
          • <b>偵探標記工具：</b>按時間左邊的「工具」，選好後按「完成」。用畫筆畫線，擦膠可擦走局部筆跡。圖釘可拖動，再點一次即可移除。切換回「操作」即可點選門牌。<br>
          • <b>調查筆記：</b>按上方日誌圖示，切換至「口供與標記」可按門牌比對線索，點選一項返回棋盤。<br>
          • <b>時間與現時標記：</b>選中任一角色卡或地點卡（鐘樓、犯罪現場、血跡）後，按「時間」可捲動選擇兩位數字，或按「現時」直接記錄當刻時間，以青色標在卡片頂部空白欄（不會影響口供文字排版）。<br>
          • <b>模擬橫向模式：</b>直向手機在系統開啟「直向鎖定」時，可點首頁右上角的對角箭嘴按鈕切換至橫向全畫面遊玩，返回首頁再按一次即可切回直向。<br>
          • <b>嫌疑名單：</b>點角色可輪換標記（排除、確認、存疑、清除）。長按角色可查看技能。點「單列」或「緊湊」切換排版。<br>
          • <b>空間高亮：</b>點擊已調查角色時，版圖會自動高亮與其技能/口供相關的鄰居、行列、地點或門牌號。<br>
          • <b>模糊狀態：</b>隱藏文字但保留所有數字、#門牌號與標點符號，仍可據此推理！<br>
          • <b>時間與鐘樓：</b>多數事件（私家偵探10h、外科醫生12h、臥底18h、送乳員24h、連環殺手每9h、職業殺手每4h、鐘樓敲響）皆隨時間推進自動觸發。
        </div>
      </div>

      <div class="codex-item" style="margin-top:8px">
        <div class="codex-item-head">
          <strong>全階級自由解鎖（沙盒測試）</strong>
          <button class="btn btn-sm ${APP.meta.unlockAllTiers ? 'btn-good' : ''}"
            onclick="toggleSandbox()">
            ${APP.meta.unlockAllTiers ? '已開啟 ✓' : '已關閉'}
          </button>
        </div>
        <div class="codex-item-desc dim">預設需由 T1 逐步通關解鎖至 T9；開啟此項可隨時自由體驗 T1–T9 任意階級與全 81 名角色。</div>
      </div>

      <div class="codex-item" style="margin-top:8px">
        <div class="codex-item-head">
          <strong>重置本機存檔</strong>
          <button class="btn btn-sm btn-danger" onclick="resetAllProgress()">
            重置存檔
          </button>
        </div>
        <div class="codex-item-desc dim">所有進度與進行中線索均儲存於手機瀏覽器 localStorage，請在同一網址和瀏覽器繼續遊戲。</div>
      </div>
    `;
  }

  return `
    <div class="modal-backdrop${mod.type==='tools'?' tool-layer':''}" ${mod.type==='tools'?`style="--anchor:${mod.anchor||0}px"`:''} onclick="if(event.target===this) closeModal()">
      <div class="modal-sheet modal-${mod.type}" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="sheet-title">
        <div class="modal-head">
          ${mod.parent?`<button class="close-btn" aria-label="上一頁" onclick="closeModal()">${icon('back')}</button>`:''}
          <div class="modal-title" id="sheet-title">${title}</div>
          ${mod.type==='tools'?`<button class="tool-done" onclick="closeModal()">完成</button>`:`<button class="close-btn" aria-label="關閉" onclick="closeModal(true)">${icon("close")}</button>`}
        </div>
        ${body}
      </div>
    </div>
  `;
}

function onCodexSearchInput(val) {
  APP.codexSearch = val;
  const el = document.getElementById('codex-roles-list');
  if (el) el.innerHTML = renderCodexRolesList();
}

function renderCodexBody() {
  const tab = APP.codexTab;
  let content = '';

  if (tab === 'roles') {
    content = `

      <div class="catalog-filters">
        <div class="find-box">${icon('search')}<input class="codex-search" id="codex-search-input" type="search" placeholder="搜尋名稱或技能" aria-label="搜尋角色名稱或技能" value="${esc(APP.codexSearch)}" oninput="onCodexSearchInput(this.value)" /></div>
        <select aria-label="角色階級" onchange="APP.codexTier=Number(this.value);render()">
          <option value="0">全階級</option>${TIER_INFO.map(({tier:t})=>`<option ${APP.codexTier===t?'selected':''} value="${t}">T${t}</option>`).join('')}
        </select>
        <button onclick="resetFilters()" class="btn btn-sm">重設</button>
        <div class="codex-filter">
          ${['ALL',...Object.keys(CLASS_META)].map(c=>`<button class="cls-${c}" aria-pressed="${APP.codexCls===c}" onclick="APP.codexCls='${c}';render()">${c==='ALL'?'全部':getClassZh(c)}</button>`).join('')}
        </div>
      </div>
      <div id="codex-roles-list">${renderCodexRolesList()}</div>
    `;
  }
  else if (tab === 'quirks') {
    content = `
      <div class="codex-item" style="border-color:var(--und)">
        <div class="codex-item-head"><strong>🔥 公眾動盪 Public Unrest</strong><span class="pill pill-neg">高階強制</span></div>
        <div class="codex-item-desc">${esc(PUBLIC_UNREST_META.desc)}</div>
      </div>
      ${QUIRK_LIST.map(q => `
        <div class="codex-item">
          <div class="codex-item-head">
            <strong>${esc(q.zh)} <span class="muted mono" style="font-size:10.5px">${esc(q.id)}</span></strong>
            <div style="display:flex;gap:4px">
              <span class="pill ${q.kind==='pos'?'pill-pos':'pill-neg'}">${q.kind==='pos'?'正面':'負面'}</span>
              <span class="pill pill-gold">T${q.tier}</span>
            </div>
          </div>
          <div class="codex-item-desc">${esc(q.desc)}</div>
        </div>
      `).join('')}
    `;
  }
  else {
    content = `
      <div class="muted" style="font-size:11px;margin-bottom:8px">25 套主要嫌疑人組合（隨 T1–T9 逐步解鎖）</div>
      ${OFFICE_ROLE_SETS.map(s => `
        <div class="codex-item">
          <div class="codex-item-head">
            <strong>${esc(s.zh)} <span class="muted mono" style="font-size:10.5px">${esc(s.en)}</span></strong>
            <span class="pill pill-gold">T${s.tier}</span>
          </div>
          <div class="chip-wrap">
            ${s.roles.map(id => `<button class="role-chip pill-${ROLES[id].cls}" onclick="openRoleModal('${id}')">${roleArt(ROLES[id])} ${esc(ROLES[id].zh)}</button>`).join('')}
          </div>
        </div>
      `).join('')}
    `;
  }

  return `
    <div class="tabs-bar" style="margin-bottom:10px">
      <button class="tab-btn ${tab==='roles'?'active':''}" onclick="APP.codexTab='roles';render()">角色 (81)</button>
      <button class="tab-btn ${tab==='quirks'?'active':''}" onclick="APP.codexTab='quirks';render()">詞條 (33)</button>
      <button class="tab-btn ${tab==='sets'?'active':''}" onclick="APP.codexTab='sets';render()">組合 (25)</button>
    </div>
    ${content}
  `;
}

function updateIosSafeAreaFallback() {
  if (typeof document === 'undefined' || !document.documentElement || !window.getComputedStyle) return;
  const root = document.documentElement;
  const isStandalone = Boolean(
    (window.navigator && window.navigator.standalone === true) ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
  );
  if (!isStandalone) {
    root.classList.remove('ios-status-cover');
    root.style.removeProperty('--safe-top');
    return;
  }
  // Probe native env(safe-area-inset-top)
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
  document.body.appendChild(probe);
  const nativeTop = probe.getBoundingClientRect().height;
  document.body.removeChild(probe);

  const isPortrait = window.innerHeight > window.innerWidth;
  const maxScreen = Math.max(window.screen?.height || 0, window.screen?.width || 0);
  const coversStatusBar = isPortrait && maxScreen > 0 && Math.abs(window.innerHeight - maxScreen) < 16;
  const hasTopInset = nativeTop >= 4 || coversStatusBar;
  root.classList.toggle('ios-status-cover', hasTopInset);
  if (nativeTop < 4 && coversStatusBar) {
    // Fallback for iOS PWA standalone when running edge-to-edge under status bar and env() reports 0px
    root.style.setProperty('--safe-top', window.innerHeight >= 760 ? '59px' : '24px');
  } else {
    root.style.removeProperty('--safe-top');
  }
}

// Initial boot & orientation/resize sync
window.addEventListener('DOMContentLoaded', () => {
  updateIosSafeAreaFallback();
  syncOrientationMode();
  render();
});
window.addEventListener('resize', () => {
  updateIosSafeAreaFallback();
  const changed = syncOrientationMode();
  if (changed) {
    if (isEffectiveLandscape()) window.scrollTo(0, 0);
    render();
  }
  if (APP.screen === 'game') blitDrawBufferToVisible();
});
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    updateIosSafeAreaFallback();
    const changed = syncOrientationMode();
    if (changed) {
      if (isEffectiveLandscape()) window.scrollTo(0, 0);
      render();
    }
    if (APP.screen === 'game') blitDrawBufferToVisible();
  }, 120);
});
document.addEventListener('fullscreenchange', () => {
  if (!isNativeLandscapeLocked()) {
    try { screen?.orientation?.unlock?.(); } catch {}
  }
  if (syncOrientationMode()) render();
});

// A repeatable practice case for testing touch controls and offline use.
// Using the practice slot keeps this fixture away from the player's campaign.
function demoAction(){
  return `<div class="demo-action"><p>試玩固定的 3×3 案件。可直接連敲任一門牌兩下調查，或直接長按任一角色卡 2 秒逮捕；點卡片右上角閃電發動技能；長按名單查看資料。#1 已預先加上「謊」作示範。離開後不會保留這局。</p>
    <button class="btn btn-primary btn-block" onclick="startRosterDemo()">試玩名單示範</button>
    <button class="btn btn-block judge-demo" onclick="startRosterDemo(true)">試看法官開庭</button></div>`;
}
function startRosterDemo(court=false){
  if(APP.screen!=='home')return;
  const ids=['Priest','Empath','Reporter','Partner','Clock Maker','Tailor','Drunkard','Conman','Scoundrel','Accountant'];
  if(court)ids.push('Judge');
  const roles=court ? ['Partner','Tailor','Priest','Accountant','Judge','Scoundrel']
    : ['Partner','Reporter','Accountant','Priest','Clock Maker','Scoundrel'];
  const board=[{idx:0,type:'location',locType:'Crime Scene',shownLocType:'Crime Scene',timeMark:null},
    ...roles.map((id,i)=>{
      const r=ROLES[id];
      return {idx:i+1,type:'role',addr:i+1,realRole:id,realClass:r.cls,
        alignment:CLASS_META[r.cls].defaultAlign,origRole:id,transformedFrom:null,lies:r.lies,
        tainted:false,appearanceTainted:false,shownRole:id==='Accountant'?'Empath':id,
        pretends:id==='Accountant',investigated:i===0,investigatedAt:i===0?0:null,
        revealed:false,fakeRevealRole:null,dead:false,arrested:false,obscured:false,
        attemptedLocked:false,abilityUsed:false,announcements:[],meta:{},pin:null,markLie:i===0,timeMark:null,note:''};
    }),{idx:7,type:'empty'},{idx:8,type:'location',locType:'Clock Tower',shownLocType:'Clock Tower',timeMark:null}];
  pushAnnouncement(board[1],'#6 是惡棍',0,[6],'#6 是惡棍',false);
  if(court){
    Object.assign(board[2],{investigated:true,investigatedAt:2,revealed:true,arrested:true});
    Object.assign(board[3],{investigated:true,investigatedAt:4,revealed:true,arrested:true});
    pushAnnouncement(board[3],'我是牧師。',4,[],'我是牧師。',false);
    Object.assign(board[5],{shownRole:'Reporter',pretends:true});
  }
  const ratio=court ? {Innocent:3,Meddler:0,Underling:2,Traitor:1}
    : {Innocent:4,Meddler:0,Underling:2,Traitor:0};
  APP.run={leadId:'example',mode:'standard',tier:1,setId:'confirmation',setNameZh:court?'法官開庭示範':'名單示範',
    primeSuspects:[],boardSize:3,casesTotal:1,caseIndex:1,rep:3,maxRep:6,quirks:[],
    chaosQuirks:[],publicUnrest:false,alwaysInPlay:[],alwaysSuspected:[],neverInPlay:[],
    stampsHistory:[],isQuickCase:true,isDemo:true};
  APP.game={size:3,board,suspectList:ids.slice(),visibleSuspects:ids.slice(),suspectMarks:{},
    quirks:[],publicUnrest:false,rep:3,maxRep:6,time:0,clockOffset:0,hasClockTower:true,
    clockSchedule:[4,10,17,22],rungHours:[],lastRingHour:-99,fearRings:0,trueRatio:ratio,displayRatio:{...ratio},
    judgeLocked:false,judgeTriggerOdds:30,judgeCheckHour:10,jinxObscureNext:false,jinxFired:false,maidTaintNext:false,shotInTheDarkUsed:false,
    status:'playing',revealAll:false,lossReason:'',winSummary:null,log:[],pendingAbility:null,
    selectedIdx:1,confirmArrestIdx:null,barkeepDrunkardCreated:false,drawDataUrl:null,boardPins:[]};
  if(court){
    Object.assign(APP.game,{courtDemo:true,judgeLocked:true,time:11,clockSchedule:[4,9,17,22],rungHours:[4,9],lastRingHour:9});
    addLog(APP.game,'法官開庭示範。#2 裁縫和 #3 牧師已被逮捕。點裁縫右上角的閃電仍可發動技能。再逮捕一人即可解除封鎖。','system');
  }else{
    addLog(APP.game,'名單示範開始。輕點輪換標記，長按查看角色資料。','system');
  }
  addLog(APP.game,'#1 搭檔：#6 是惡棍','info');
  APP.postStamps=null;
  APP.toolMode='interact';
  APP.hideAnnotations=false;
  APP.modal=null;
  APP.screen='game';
  syncDrawBufferForCase(APP.game,true);
  render();
}
function storageHint(){
  try{
    const key=STORAGE_KEY+'_check';
    localStorage.setItem(key,'ok');
    const valid=localStorage.getItem(key)==='ok';
    localStorage.removeItem(key);
    if(valid)return '本機可寫入存檔。主線會自動儲存，快速單局不會保留。請在同一個 App 或瀏覽器續玩，並保留網站資料。';
  }catch{}
  return '目前無法在本機儲存。關閉畫面後有機會失去進度，建議先試快速單局。';
}
// The local single-file edition replaces this installation code at build time.
const offlineBuild='20261225rea8';
let offlineState='waiting';
function offlineLabel(){
  return ({waiting:'準備離線',ready:'離線就緒',partial:'圖案未齊',failed:'離線檢查'})[offlineState];
}
function reportOffline(next){
  offlineState=next;
  document.querySelectorAll('[data-offline]').forEach(el=>el.textContent=offlineLabel());
  const info=document.getElementById('offline-detail');
  if(info && APP.modal?.type==='offline')info.innerHTML=offlineDetail();
}
function offlineDetail(){
  const message={
    ready:'已在本機確認遊戲程式、首頁插畫、地點插畫和 81 張角色圖示。出發前，請開飛行模式並關閉 Wi-Fi，再由主畫面重開遊戲一次。',
    waiting:'正在檢查本機檔案。首次使用請保持連線，直至顯示「離線就緒」。',
    partial:'遊戲已備妥，部分圖片尚未下載。缺少的角色圖會以表情符號代替。請連線後重新檢查。',
    failed:'尚未確認可離線啟動。請在有網絡時由原本的 HTTPS 網址重開。若已更新網站，請先關閉舊分頁。'
  };
  return `<h3>${offlineLabel()}</h3><p>${message[offlineState]}</p>`;
}
function renderOfflineInfo(){
  return `<section class="travel"><div id="offline-detail">${offlineDetail()}</div>
    <p>用 Safari 開啟網站，從分享選單選「加至主畫面」。請在有網絡時，從新圖示開啟一次，讓它儲存遊戲。</p>
    <p>${storageHint()}</p><button class="btn btn-primary btn-block" onclick="verifyFlight(true)">重新檢查</button></section>`;
}
function openOfflinePanel(){
  sectionModal({type:'offline'});
  verifyFlight(false);
}
let checkingFlight=false;
async function verifyFlight(repair){
  if(checkingFlight) return;
  checkingFlight=true;
  reportOffline('waiting');
  try{
    const sw=window.navigator.serviceWorker;
    if(!sw || !sw.controller || !window.caches)throw Error('no controller');
    const base=new URL('./',location.href).href;
    const name='dupery-office:'+base+':'+offlineBuild;
    if(!(await caches.keys()).includes(name))throw Error('version pending');
    const cache=await caches.open(name);
    const core=['index.html','assets/app.js','assets/symbols.js','assets/engine.js','assets/office.css'];
    const art=['assets/office.webp','assets/locations.webp','assets/obscured.svg','assets/bgm.mp3', ...ROLE_LIST.map(r=>'assets/roles/'+r.id.toLowerCase().replace(/ /g,'-')+'.svg')];
    const entries=new Set((await cache.keys()).map(request=>request.url));
    const local=file=>new URL(file,base).href;
    const missing=core.concat(art).filter(file=>!entries.has(local(file)));
    if(repair){
      for(const file of missing){
        try{
          await cache.add(new Request(local(file),{cache:'reload'}));
          entries.add(local(file));
        }catch{}
      }
    }
    const complete=files=>files.every(file=>entries.has(local(file)));
    reportOffline(!complete(core)?'failed':complete(art)?'ready':'partial');
  }catch{reportOffline('failed');}
  finally{checkingFlight=false;}
}
window.addEventListener('load',async()=>{
  const sw=window.navigator.serviceWorker;
  if(!sw || !/^https?:$/.test(window.location.protocol)){reportOffline('failed');return;}
  sw.addEventListener('controllerchange',()=>verifyFlight(false));
  if(sw.controller) await verifyFlight(false);
  const timer=setTimeout(()=>{if(offlineState==='waiting')reportOffline('failed');},22000);
  try{
    await sw.register('./office-worker.js',{scope:'./',updateViaCache:'none'});
    await sw.ready;
    await verifyFlight(false);
  }catch{await verifyFlight(false);}
  finally{clearTimeout(timer);}
});
