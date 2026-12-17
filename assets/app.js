// ============================================================
// DUPERY: THE OFFICE — Mobile UI & State Controller
// ============================================================

const STORAGE_KEY = 'dupery_office_v1_save';

const DEFAULT_META = {
  maxUnlockedTier: 1,
  unlockAllTiers: false,
  selectedTier: 1,
  selectedMode: 'standard', // 'standard' | 'challenge'
  clearedStandard: [],      // tier numbers cleared
  clearedChallenge: [],     // tier numbers cleared
  casesSolved: 0,
  leadsWon: 0,
  activeRun: null,
  activeCase: null,
  activeStamps: null,
  emojiOnly: false,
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
  render();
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
  speechSearch: '',
  speechFilterModified: false,
  speechRoleFilter: null,
  speechIoMode: null, // null | 'export' | 'import'
  speechIoMsg: '',
  quickCfg: { tier: 1, mode: 'standard', size: 4, setId: 'random' },
  toolMode: 'interact', // 'interact' | 'pen' | 'eraser' | 'pin'
  toolColor: 'evil',
  penSize: 7,
  eraserSize: 34,
  hideAnnotations: false,
};

function loadMeta() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_META, clearedStandard:[], clearedChallenge:[] };
    const parsed = JSON.parse(raw);
    const m={ ...DEFAULT_META, ...parsed };
    m.maxUnlockedTier=Math.max(1,Math.min(9,Number(m.maxUnlockedTier)||1));
    m.selectedTier=Math.max(1,Math.min(m.selectedTier,m.unlockAllTiers?9:m.maxUnlockedTier));
    return m;
  } catch {
    return { ...DEFAULT_META, clearedStandard:[], clearedChallenge:[] };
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
  if(APP.screen==='game'&&APP.run?.isQuickCase&&APP.game?.status==='playing'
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
  if(!confirm('重置所有解鎖階級、調查進度與戰績？自訂台詞會保留。'))return;
  APP.meta={...DEFAULT_META,clearedStandard:[],clearedChallenge:[],emojiOnly:APP.meta.emojiOnly};
  APP.run=null; APP.game=null; APP.postStamps=null; APP.modal=null; APP.screen='home';
  saveMeta();render();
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
function render(){
  const root=document.getElementById('app');
  const same=APP._lastRenderedScreen===APP.screen && APP._lastRenderedGame===APP.game;
  const sameTile=same&&APP.game&&APP._tile===APP.game.selectedIdx&&APP._state===APP.game.status&&APP._picking===!!APP.game.pendingAbility;
  const y=same?window.scrollY:0;
  const keep=same?['.roster-list',...(sameTile?['.docket']:[]),'.setup','.leads-screen']:[];
  const positions=keep.map(sel=>[sel,root.querySelector(sel)?.scrollTop||0]);
  const sameModal=APP.modal&&APP.modal===APP._modal && APP._tab===APP.codexTab;
  const sheetScroll=sameModal?root.querySelector('.modal-sheet')?.scrollTop||0:APP.modal?.scroll||0;
  if(APP.modal) APP.modal.scroll=0;
  const hadModal=!!APP._modal;
  if(!hadModal&&APP.modal) APP._returnFocus=document.activeElement?.getAttribute?.('onclick');
  const renderers={home:renderHome,leads:renderLeads,game:renderGame,stamps:renderStamps,victory:renderVictory};
  root.dataset.page=APP.screen;
  root.innerHTML=`<div id="scene" ${APP.modal?'inert aria-hidden="true"':''}>${renderers[APP.screen]()}</div>`+(APP.modal?renderModal():'');
  document.documentElement.classList.toggle('modal-open',!!APP.modal);
  APP._lastRenderedScreen=APP.screen;
  APP._lastRenderedGame=APP.game;
  APP._modal=APP.modal;
  APP._tab=APP.codexTab;
  APP._tile=APP.game?.selectedIdx;
  APP._state=APP.game?.status;
  APP._picking=!!APP.game?.pendingAbility;
  for(const [sel,top] of positions){const el=root.querySelector(sel);if(el)el.scrollTop=top;}
  if(APP.modal){
    const sheet=root.querySelector('.modal-sheet');
    sheet?.focus({preventScroll:true});
    if(sheet)sheet.scrollTop=sheetScroll;
  }else if(hadModal&&APP._returnFocus){
    Array.from(root.querySelectorAll('[onclick]')).find(el=>el.getAttribute('onclick')===APP._returnFocus)?.focus({preventScroll:true});
  }
  if(window.scrollY!==y) window.scrollTo(0,y);
  if(APP.screen==='game'&&APP.game){
    attachBoardOverlay();
    // Keep the chosen address and actions together on short portrait displays.
    if(same&&!sameTile&&!APP.modal&&!hadModal&&matchMedia('(orientation:portrait)').matches){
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
  }else if(e.key==='Enter'&&e.target.matches('.note-input')){
    e.target.blur();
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
  if (cfg.mode === 'challenge' && t >= 2) {
    const negs = QUIRK_LIST.filter(q => q.kind === 'neg' && q.tier <= t).map(q => q.id);
    if (negs.length) chaosQuirks.push(pick(negs));
  }
  const run = {
    leadId: 'quick_' + Date.now(),
    mode: cfg.mode,
    tier: t,
    setId: chosenSet.id,
    setNameZh: chosenSet.zh,
    setNameEn: chosenSet.en,
    primeSuspects: chosenSet.roles.slice(),
    boardSize: cfg.size,
    casesTotal: 1,
    caseIndex: 1,
    rep: 5,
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
  APP.meta.casesSolved++;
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
    const arr = run.mode === 'standard' ? APP.meta.clearedStandard : APP.meta.clearedChallenge;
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

  // Normal selection
  if (tile.type === 'empty') return;
  g.confirmArrestIdx = null;
  g.selectedIdx = idx;
  render();
}

function onInvestigateSelected() {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  g.confirmArrestIdx = null;
  investigateTile(g, g.selectedIdx);
  saveMeta();
  render();
}

function onArrestSelected() {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  if (g.confirmArrestIdx !== g.selectedIdx) {
    g.confirmArrestIdx = g.selectedIdx;
    render();
    return;
  }
  g.confirmArrestIdx = null;
  arrestTile(g, g.selectedIdx);
  saveMeta();
  render();
}

function onTriggerAbility() {
  const g = APP.game;
  if (!g || g.selectedIdx === null || g.status !== 'playing') return;
  const actor = g.board[g.selectedIdx];
  const cfg = getAbilityConfig(actor);
  if (!cfg || actor.abilityUsed || actor.dead) return;
  g.confirmArrestIdx = null;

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

function setTileNote(val) {
  const g = APP.game;
  if (!g || g.selectedIdx === null) return;
  const t = g.board[g.selectedIdx];
  if (!t || t.type !== 'role') return;
  t.note = val.slice(0, 60);
  saveMeta();
}

function cycleSuspectMark(roleId) {
  const g = APP.game;
  if (!g) return;
  const cur = g.suspectMarks[roleId] || 0;
  g.suspectMarks[roleId] = (cur + 1) % 4;
  saveMeta();
  render();
}

function toggleRevealAll() {
  if (!APP.game || APP.game.status==='playing') return;
  APP.game.revealAll = !APP.game.revealAll;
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

function openSpeechEditor(roleId = null) {
  APP.speechRoleFilter = roleId || null;
  if (roleId) {
    APP.speechSearch = '';
    APP.speechFilterModified = false;
  }
  APP.speechIoMode = null;
  APP.speechIoMsg = '';
  sectionModal({type:'speech_editor'});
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
      name: '模糊身份',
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
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      return { x: nx * DRAW_RES, y: ny * DRAW_RES, cssX: e.clientX - rect.left, cssY: e.clientY - rect.top, rect };
    };

    const showEraserCursor = (pt) => {
      if (!eraserCur || APP.toolMode !== 'eraser') return;
      const px = Math.max(12, (APP.eraserSize / DRAW_RES) * pt.rect.width);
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
  const m=APP.meta,t=m.selectedTier, challenge=m.selectedMode==='challenge',active=m.activeRun;
  const info=TIER_INFO[t-1],available=getUnlockedRoles(t);
  const tierRoles=ROLE_LIST.filter(r=>r.tier===t);
  const feature=t===1?['Private Eye','Romantic','Drunkard','Poisoner','Judge'].map(id=>ROLES[id]):tierRoles.slice(0,5);
  const slots=feature.length;
  return `<div class="lobby">
    <section class="poster">
      <div class="brand">
        <div class="eyebrow"><span></span>THE OFFICE<span></span></div>
        <h1>DUPERY</h1>
        <div class="cn-title">辦公室</div>
      </div>
      ${active?`<div class="resume">
        <button class="resume-main" onclick="resumeActiveRun()">
          <span><b>繼續調查 ${icon('next')}</b><small>T${active.tier} ${active.mode==='challenge'?'挑戰':'標準'} · ${esc(active.setNameZh)} · ${m.activeStamps?'選擇印章':`第 ${active.caseIndex}/${active.casesTotal} 案`}</small></span>
        </button>
        <button class="discard" onclick="if(confirm('確定放棄這條主線？目前的調查進度將會清除。')) abandonRun()" aria-label="放棄主線">${icon('trash')}</button>
      </div>`:`<div class="stats">
        <div><strong>${m.casesSolved}</strong>已破案件</div><div><strong>${m.leadsWon}</strong>完成主線</div><div><strong>T${m.maxUnlockedTier}<small> / 9</small></strong>最高階級</div>
      </div>`}
    </section>
    <nav class="lobby-nav">
      <button onclick="openCodex()">${icon('book')}圖鑑</button>
      <button onclick="openSpeechEditor()">${icon('edit')}自訂台詞${countCustomSpeech()?'<i class="notice-dot"></i>':''}</button>
      <button onclick="openSettingsModal()">${icon('settings')}玩法設定</button>
    </nav>
    <section class="setup">
      <header><h2>${active?'新調查':'展開調查'}</h2><span class="file-id">CASE FILE &nbsp; / &nbsp; 01</span></header>
      <div class="mode-pair" role="group" aria-label="調查模式">
        ${['standard','challenge'].map((mode,i)=>`<button class="mode-choice ${i?'hard':''}" aria-pressed="${mode===m.selectedMode}" onclick="APP.meta.selectedMode='${mode}';saveMeta();render()">
          ${icon(i?'fire':'shield')}<span><b>${i?'挑戰':'標準'}模式</b><small>${i?'7–11 案 · 4×4':'6–8 案 · 3×3 或 4×4'}</small></span><i></i>
        </button>`).join('')}
      </div>
      <div class="tier-select">
        <div class="setup-row"><b>調查階級</b><span>${m.unlockAllTiers?'自由解鎖 · ':''}${esc(info.title)}</span></div>
        <div class="tier-track" role="group" aria-label="調查階級">
          ${TIER_INFO.map(({tier:n})=>{
            const locked=!isTierUnlocked(n),cleared=(challenge?m.clearedChallenge:m.clearedStandard).includes(n);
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
      <div><h2>選擇一條線索</h2><span>T${t} · ${mode==='challenge'?'挑戰':'標準'}模式 · 起始聲望 5/6${unrest?' · 倒數 '+unrest+' 案觸發公眾動盪':''}</span></div>
      <button class="btn" onclick="refreshLeads()">${icon('shuffle')} 換一批</button>
    </header>
    <div class="folders">
    ${APP.leads.map((lead,i)=>`<article class="folder">
      <header><span>FILE &nbsp; 0${i+1}</span><small>T${lead.setTier}</small></header>
      <h3>${esc(lead.setNameZh.replace(/組合$/,''))}</h3>
      <div class="english">${esc(lead.setNameEn.replace(/ Set$/,''))}</div>
      <div class="file-metrics">${icon('file')} ${lead.casesTotal} 案 <i></i> ${icon('grid')} ${lead.startSize===3?'3×3 → 第 4 案起 4×4':'全程 4×4'}</div>
      <div class="persons"><small>主要嫌疑人</small><div>
        ${lead.primeSuspects.map(id=>`<button class="cls-${ROLES[id].cls}" aria-label="${ROLES[id].zh}技能" onclick="openRoleModal('${id}')">${roleArt(id)}${ROLES[id].zh}</button>`).join('')}
      </div></div>
      ${lead.chaosQuirks.length?`<div class="chaos">${lead.chaosQuirks.map(q=>`<details><summary>${icon('bolt')} ${esc(QUIRKS[q].zh)} ${icon('down')}</summary>${esc(QUIRKS[q].desc)}</details>`).join('')}</div>`:''}
      <button class="btn btn-primary" onclick="pickLead(${i})">接手案件 ${icon('next')}</button>
    </article>`).join('')}
    </div>
  </section>`;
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
  const highlights=(selTile&&!pa)?getHighlightsForTile(g,selTile):[];
  const activeQuirkCount=g.quirks.length+(g.publicUnrest?1:0);
  const tray=renderStampsTray(g,run);
  return `<section class="game-shell ${pa?'aiming':''} ${g.status}" data-size="${g.size}">
    <header class="hud">
      <button class="shortcut" aria-label="返回辦公室" title="返回辦公室" onclick="goHome()">${icon('home')}</button>
      <div class="case-name">
        <b>${run.isQuickCase?'快速單局':`案件 ${run.caseIndex}/${run.casesTotal}`} <span>T${run.tier} ${run.mode==='challenge'?'挑戰':'標準'}</span></b>
        <small>${esc(run.setNameZh)}</small>
      </div>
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
        <button class="shortcut" onclick="openLogModal()" aria-label="案件日誌" title="日誌、口供與備忘">${icon('log')}<span>日誌</span></button>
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
        ${renderToolkitBar(g)}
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
        <header>${icon('people')} 嫌疑名單 <small>${g.visibleSuspects.length}</small><button onclick="APP.modal={type:'suspects'};render()" aria-label="展開名單及標記說明">${icon('grid')}</button></header>
        <div class="roster-list">${renderSuspectsDrawer(g,false)}</div>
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
  return `${g.judgeLocked?`<div class="banner banner-judge">法官封鎖調查，須先逮捕一人</div>`:''}
    ${g.postStampNotice?`<div class="banner banner-post-notice"><span>${esc(g.postStampNotice)}</span><button class="shortcut" aria-label="關閉印章通知" onclick="APP.game.postStampNotice=null;saveMeta();render()">${icon('close')}</button></div>`:''}`;
}
function renderTile(g,tile,highlights,pa,actor,cfg){
  if(tile.type==='empty') return '<div class="tile empty" aria-hidden="true"></div>';
  const vis=getTileVisual(g,tile), isLoc=tile.type==='location', selected=g.selectedIdx===tile.idx;
  const classes=['tile',isLoc?'location '+vis.cls:vis.isDoor?'door':vis.obscured?'obscured':'exposed cls-bg-'+vis.cls];
  const picked=pa&&pa.targets.includes(tile.idx);
  if(selected) classes.push('selected');
  if(highlights.includes(tile.idx)) classes.push('highlighted');
  if(pa&&isValidAbilityTarget(g,actor,tile,cfg)) classes.push('target-valid');
  if(picked) classes.push('target-picked');
  if(tile.dead) classes.push('dead');
  if(tile.arrested) classes.push('arrested');
  if(vis.flipped) classes.push(vis.flipDir==='evil'?'flip-evil':'flip-good');
  const addr=isLoc?'':`#${tile.addr}`;
  const action=!tile.dead&&tile.investigated&&isAbilityRoleId(tile.shownRole)&&!tile.abilityUsed&&!g.revealAll;
  const status=tile.dead?'skull':tile.arrested?'chain':action?'bolt':tile.attemptedLocked&&vis.isDoor?'lock':g.revealAll&&tile.tainted?'alert':g.revealAll&&tile.transformedFrom?'shuffle':'';
  const mark=tile.pin&&!g.revealAll?`<i class="t-pin pin-${tile.pin}"></i>`:'';
  const lie=tile.markLie&&!g.revealAll?' mark-lie':'';
  const note=tile.note&&!g.revealAll?`<i class="note-flag">${icon('note')}</i>`:'';
  const latest=tile.announcements?.slice(-1)[0];
  const mini=tile.dead?'已死亡':tile.arrested?'已逮捕':vis.obscured?obscureText(latest?.text||''):(latest?.text||'');
  return `<button class="${classes.join(' ')}" aria-label="${addr} ${esc(vis.name)}${action?' 有技能':''}${lie?' 標記說謊':''}" aria-pressed="${Boolean(pa?picked:selected)}" onclick="onTileClick(${tile.idx})">
    ${vis.isDoor?`<span class="door-face"><b class="door-plate${lie}">${String(tile.addr).padStart(2,'0')}</b><i></i></span>
      ${vis.name!=='未調查'||(tile.note&&!g.revealAll)?`<span class="door-label">${esc(vis.name!=='未調查'?vis.name:tile.note)}</span>`:''}`
      :`<span class="t-addr">${addr}</span><span class="t-glyph">${visualArt(vis)}</span>
      <span class="t-name${lie}">${esc(vis.name)}</span>
      ${mini?`<span class="t-mini">${esc(mini)}</span>`:''}`}
    ${status?`<i class="t-badge ${status}">${icon(status)}</i>`:''}
    ${mark}${note}${picked?`<i class="picked">${icon('check')}</i>`:''}
  </button>`;
}

function renderSuspectsDrawer(g,showHint=true){
  if(!g.visibleSuspects.length) return `<p class="dim">「完美犯罪」生效中，調查後才會加入嫌疑人。</p>`;
  return `${showHint?'<div class="legend">點角色輪換標記　<span>× 排除</span>　<span>✓ 確認</span>　<span>？存疑</span><br>點右側資訊按鈕查看技能。</div>':''}
    ${Object.keys(CLASS_META).map(cls=>{
      const ids=g.visibleSuspects.filter(id=>ROLES[id]?.cls===cls);
      if(!ids.length) return '';
      return `<section class="sus-group cls-${cls}"><header>${getClassZh(cls)} <small>${ids.length}</small></header>
        <div class="sus-list">${ids.map(id=>{
          const r=ROLES[id],mk=g.suspectMarks[id]||0;
          return `<div class="sus-item mark-${mk}"><button class="sus-label" aria-label="標記${r.zh}，目前${['未標記','排除','確認','存疑'][mk]}" onclick="cycleSuspectMark('${id}')">${roleArt(r)}<span>${r.zh}</span>${mk?`<b>${['','×','✓','?'][mk]}</b>`:''}</button>
            <button class="s-info" onclick="openRoleModal('${id}')" aria-label="${r.zh}技能">${icon('info')}</button></div>`;
        }).join('')}</div></section>`;
    }).join('')}`;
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
        ${[['interact','select','操作'],['pen','edit','畫筆'],['eraser','erase','擦膠'],['pin','pin','圖釘']].map(([id,ico,label])=>`<button class="tool-btn ${mode===id?'active':''}" aria-pressed="${mode===id}" aria-label="${label}" ${dis&&id!=='interact'?'disabled':''} onclick="setToolMode('${id}')">${icon(ico)}<span>${label}</span></button>`).join('')}
      </div>
      ${mode === 'pen' ? `
        <div class="toolkit-sub">
          <div class="color-row">
            ${TOOL_COLORS.map(c => `
              <button class="color-swatch ${APP.toolColor === c.id ? 'active' : ''}"
                style="background:${c.hex};color:${c.text}" title="${c.label}"
                onclick="APP.toolColor='${c.id}';render()">${c.label}</button>
            `).join('')}
          </div>
          <div class="toolkit-ctrl">
            <div class="size-pills">
              <span class="muted" style="font-size:10.5px">粗細：</span>
              <button class="mini-pill-btn ${APP.penSize===4?'active':''}" onclick="APP.penSize=4;render()">細</button>
              <button class="mini-pill-btn ${APP.penSize===7?'active':''}" onclick="APP.penSize=7;render()">中</button>
              <button class="mini-pill-btn ${APP.penSize===13?'active':''}" onclick="APP.penSize=13;render()">粗</button>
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
              <button class="mini-pill-btn ${APP.eraserSize===20?'active':''}" onclick="APP.eraserSize=20;render()">小</button>
              <button class="mini-pill-btn ${APP.eraserSize===34?'active':''}" onclick="APP.eraserSize=34;render()">中</button>
              <button class="mini-pill-btn ${APP.eraserSize===56?'active':''}" onclick="APP.eraserSize=56;render()">大</button>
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
                onclick="APP.toolColor='${c.id}';render()">${c.label}</button>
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
          <button class="mini-pill-btn" onclick="APP.hideAnnotations=!APP.hideAnnotations;render()">
            ${APP.hideAnnotations ? '顯示筆記' : '暫隱筆記'}
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderInspector(g, tile) {
  if (!tile) {
    return `<div class="inspector empty-insp">
      <div class="guide-top">${icon('search')}<b>選擇門牌</b></div>
      <p>找出所有邪惡角色。點門牌開始調查，點地點查看線索。</p>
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
      </div>
    `;
  }

  // Role Tile Inspector
  const vis = getTileVisual(g, tile);
  const canInvestigate = g.status === 'playing' && !tile.investigated && !tile.dead && !tile.arrested;
  const canArrest = g.status === 'playing' && !tile.dead && !tile.arrested;
  const canAbility = g.status === 'playing' && tile.investigated && !tile.dead && isAbilityRoleId(tile.shownRole) && !tile.abilityUsed && !g.revealAll;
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
          const txt = ob ? obscureText(a.text) : a.text;
          return `<div class="speech-line">${ob ? esc(txt) : renderRichSpeech(txt)}</div>`;
        }).join('')}
      </div>
    `;
  } else if (tile.dead && !g.revealAll) {
    speechHtml = `<div class="speech-box obscured-speech">☠️ 該角色已死亡，生前資訊已隨之遺失且無法發動技能。</div>`;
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
      const liedAnns = tile.announcements.filter(a => a.wasLie && a.truthText);
      const hasSpoken = tile.announcements.length > 0;
      if (liedAnns.length > 0) {
        truthSpeechHtml = `
          <div class="truth-speech-box">
            <div class="truth-speech-label">✅ 若當時沒說謊（真實句子${tile.pretends ? ` · 以「${getRoleZh(tile.shownRole)}」外觀計` : ''}）：</div>
            ${liedAnns.map(a => `<div class="speech-line">${renderRichSpeech(a.truthText)}</div>`).join('')}
          </div>
        `;
      } else if (hasSpoken) {
        const hasNonTrivial = tile.announcements.some(a => a.truthText);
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
    if (tile.pretends) bits.push(`假扮為「${getRoleZh(tile.shownRole)}」`);
    if (tile.tainted) bits.push(`☣️ 被污染（來源：${tile.meta.taintedBy || '未知'}）`);
    if (tile.lies) bits.push(`口供性質：說謊`);
    if (tile.meta.actionSummary) bits.push(`技能紀錄：${tile.meta.actionSummary}`);
    if (tile.meta.lockedAddr) bits.push(`房東鎖門：#${tile.meta.lockedAddr}`);
    if (tile.meta.obscuredAddr) bits.push(`幽魂模糊：#${tile.meta.obscuredAddr}`);
    if (tile.meta.bhTargetAddr) bits.push(`賞金獵人污染目標：#${tile.meta.bhTargetAddr}`);
    if (tile.meta.wannabeTargetAddr) bits.push(`冒牌貨揭露目標：#${tile.meta.wannabeTargetAddr}`);
    if (tile.meta.turnedEvilBy) bits.push(`陣營變更：${tile.meta.turnedEvilBy}`);
    if (tile.meta.convertedBy) bits.push(`陣營轉化：${tile.meta.convertedBy}`);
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
            ${vis.roleId ? '' : '<div class="insp-sub">身份未公開</div>'}
          </div>
        </div>
        ${vis.roleId ? `<button class="btn btn-sm inspect-info" aria-label="查看技能" onclick="openRoleModal('${vis.roleId}')">${icon('info')}<span>技能</span></button>` : ''}
      </div>

      ${speechHtml}
      ${truthSpeechHtml}
      ${truthHtml}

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
        <div class="pin-btns">
          <button class="pin-choice ${tile.pin==='good'?'active':''}" onclick="setTilePin('good')"><i class="pin-good"></i>好</button>
          <button class="pin-choice ${tile.pin==='evil'?'active':''}" onclick="setTilePin('evil')"><i class="pin-evil"></i>惡</button>
          <button class="pin-choice ${tile.pin==='warn'?'active':''}" onclick="setTilePin('warn')"><i class="pin-warn"></i>疑</button>
          <button class="pin-choice ${tile.pin==='meddler'?'active':''}" onclick="setTilePin('meddler')"><i class="pin-meddler"></i>攪</button>
          <button class="pin-choice pin-lie-btn ${tile.markLie?'active':''}" onclick="toggleTileLie()">謊</button>
        </div>
      </div>
      <input class="note-input" maxlength="60" enterkeyhint="done" aria-label="推理備忘" type="text" placeholder="寫下對 #${tile.addr} 的推理備忘…"
        value="${esc(tile.note || '')}" oninput="setTileNote(this.value)" />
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
  if(matchMedia('(orientation:portrait)').matches){
    const board=document.querySelector('.board-wrap');
    const hud=document.querySelector('.hud');
    window.scrollTo(0,Math.max(0,window.scrollY+board.getBoundingClientRect().top-hud.offsetHeight-9));
  }
}
function renderEvidence(g){
  const list=g.board.filter(t=>t.type==='role'&&(
    t.investigated||t.revealed||t.arrested||t.dead||t.attemptedLocked||t.note||t.pin||t.markLie||g.revealAll
  )).sort((a,b)=>a.addr-b.addr);
  if(!list.length)return '<p class="no-match">調查門牌或寫下備忘後，線索會按門牌號碼排列。</p>';
  return `<p class="evidence-hint">${g.pendingAbility?'選擇技能目標期間只供檢視。':'按門牌排列，點選可返回對應的棋格。'}</p>
    <div class="evidence-grid">${list.map(t=>{
      const v=getTileVisual(g,t);
      const notes= t.dead&&!g.revealAll?[]:t.announcements.filter(a=>a.text&&a.text.trim());
      const pin={good:'好',evil:'惡',warn:'疑',meddler:'攪'}[t.pin]||'';
      return `<button class="statement" onclick="jumpToAddress(${t.idx})" ${g.pendingAbility?'disabled':''}>
        <span class="statement-head ${v.cls?'cls-'+v.cls:''}">${visualArt(v)}<b>#${t.addr} ${esc(v.name)}</b>
          ${t.dead?' · 已死亡':t.arrested?' · 已逮捕':''}
          <small>${pin}${t.markLie?' 謊':''}</small></span>
        ${notes.map(a=>`<span class="statement-line">${t.obscured&&!g.revealAll?esc(obscureText(a.text)):renderRichSpeech(a.text)}</span>`).join('')}
        ${t.note?`<span class="written">${icon('note')} ${esc(t.note)}</span>`:''}
      </button>`;
    }).join('')}</div>`;
}
function renderLogLine(text){
  // Only match the public log itself, never the underlying identity of a room.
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
    <button class="tab-btn ${statements?'active':''}" onclick="APP.modal={type:'log',showStatements:true};render()">口供與備忘</button></div>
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
  const hasExistingStamps = run.quirks.length || run.alwaysInPlay.length || run.neverInPlay.length || run.alwaysSuspected.length;
  const cnt = ps.stamps.length;
  const choiceLabel = cnt === 1 ? '唯一抉擇' : cnt === 2 ? '二選一' : '三選一';

  return `
  <div class="screen stamps-screen">
    <div class="hero" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <h2 class="hero-title" style="font-size:19px">局後選擇（${choiceLabel}）</h2>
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
        return `
          <div class="stamp-card ${cardCls}" role="button" tabindex="0" onclick="choosePostStamp(${idx})">
            <div>
              <div class="stamp-meta-row" style="margin-bottom:10px">
                <span class="pill ${pillCls}">${esc(s.badge || '印章')}</span>
                ${canPeekRole ? `<button type="button" class="stamp-info-btn" onclick="event.stopPropagation();openRoleModal('${s.roleId}')">ⓘ 技能</button>` : ''}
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
      <div class="card" style="margin-top:4px">
        <div class="card-title"><span>🔖 本輪已生效印章（供決策參考）</span><span class="muted" style="font-size:11px">${getTotalClueCount(run)}/${MAX_RUN_STAMPS} 個</span></div>
        <div style="font-size:11.5px;color:var(--ink-dim);display:flex;flex-direction:column;gap:4px">
          ${run.quirks.length ? `<div>⚡ 混亂統治：${run.quirks.map(q => `<span class="pill ${QUIRKS[q].kind==='pos'?'pill-pos':'pill-neg'}" style="margin:1px 3px 1px 0">${esc(QUIRKS[q].zh)}</span>`).join('')}</div>` : ''}
          ${run.alwaysInPlay.length ? `<div>👁️ 監視（始終在場）：${run.alwaysInPlay.map(id => `<strong class="cls-${ROLES[id].cls}">${esc(getRoleZh(id))}</strong>`).join('、')}</div>` : ''}
          ${run.alwaysSuspected.length ? `<div>🔎 懷疑（始終嫌疑）：${run.alwaysSuspected.map(id => `<strong class="cls-${ROLES[id].cls}">${esc(getRoleZh(id))}</strong>`).join('、')}</div>` : ''}
          ${run.neverInPlay.length ? `<div>🚫 赦免（永不在場）：${run.neverInPlay.map(id => `<strong class="cls-${ROLES[id].cls}">${esc(getRoleZh(id))}</strong>`).join('、')}</div>` : ''}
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
      <p class="hero-sub">The Office · T${v.tier} · ${v.mode === 'challenge' ? '挑戰模式' : '標準模式'} · ${esc(v.setNameZh)}</p>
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

  if(mod.type==='tier'){
    title=esc(TIER_INFO[mod.tier-1].title);
    body=tierBody(mod.tier);
  }else if(mod.type==='suspects'){
    title='嫌疑名單';
    body=renderSuspectsDrawer(APP.game,true);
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
      ${SPEECH_ROLE_SET.has(r.id) ? `
        <button class="btn btn-sm btn-block" style="margin-top:8px" onclick="openSpeechEditor('${r.id}')">
          編輯「${esc(r.zh)}」的台詞
        </button>
      ` : ''}
    `;
  }
  else if (mod.type === 'mytho_pick') {
    const g = APP.game;
    const innos = g.suspectList.filter(id => ROLES[id] && ROLES[id].cls === 'Innocent' && id !== 'Mythomaniac');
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
  else if (mod.type === 'speech_editor') {
    title = '自訂角色台詞';
    body = renderSpeechEditorBody();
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
        ${SPEECH_ROLE_SET.has(r.id) ? `
          <button class="btn btn-sm btn-block" style="margin-top:8px" onclick="openSpeechEditor('${r.id}')">
            編輯「${esc(r.zh)}」的台詞
          </button>
        ` : ''}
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
        <strong>基本操作與規則</strong>
        <div class="codex-item-desc" style="line-height:1.6">
          • <b>目標：</b>逮捕、擊殺或轉化場上所有「邪惡陣營」角色（包含爪牙、叛徒，以及被頭目/招募者/沉默同伙/送奶工等轉化的邪惡角色）。<br>
          • <b>主線模式：</b>標準模式有 6 至 8 案，3×3 起步時第 4 案擴至 4×4。挑戰模式有 7 至 11 案，全程 4×4，T2 起附加「混亂統治」。<br>
          • <b>調查（+2h）：</b>打開門牌查看外觀與發言；部分角色擁有一次性主動技能。<br>
          • <b>逮捕（+1h）：</b>需連點兩次確認以防誤觸。誤捕善良角色通常扣 2 聲望；聲望歸零即失敗。<br>
          • <b>偵探標記工具：</b>用畫筆畫線，擦膠可擦走局部筆跡。圖釘可拖動，再點一次即可移除。切換回「操作」即可點選門牌。<br>
          • <b>調查筆記：</b>按上方日誌圖示，切換至「口供與備忘」可按門牌比對線索，點選一項返回棋盤。<br>
          • <b>嫌疑名單：</b>點角色可輪換標記（排除、確認、存疑、清除）。按右邊的 ⓘ 查看技能。<br>
          • <b>空間高亮：</b>點擊已調查角色時，版圖會自動高亮與其技能/口供相關的鄰居、行列、地點或門牌號。<br>
          • <b>模糊狀態：</b>隱藏文字但保留所有數字、#門牌號與標點符號，仍可據此推理！<br>
          • <b>時間與鐘樓：</b>多數事件（私家偵探10h、外科醫生12h、臥底18h、送奶工24h、連環殺手每9h、職業殺手每4h、鐘樓敲響）皆隨時間推進自動觸發。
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
          <strong>自訂角色台詞</strong>
          <button class="btn btn-sm" onclick="openSpeechEditor()">
            開啟編輯器${countCustomSpeech() > 0 ? ` (${countCustomSpeech()})` : ''}
          </button>
        </div>
        <div class="codex-item-desc dim">可自行核對、修改全部 ${SPEECH_ROLE_SET.size} 名發言角色的每一句中文台詞並支援 JSON 匯出／匯入；資料獨立儲存，重置遊戲存檔不會清除自訂句子。</div>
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
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-sheet modal-${mod.type}" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="sheet-title">
        <div class="modal-head">
          ${mod.parent?`<button class="close-btn" aria-label="上一頁" onclick="closeModal()">${icon('back')}</button>`:''}
          <div class="modal-title" id="sheet-title">${title}</div>
          <button class="close-btn" aria-label="關閉" onclick="closeModal(true)">${icon("close")}</button>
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

// ---------- CUSTOM ROLE SPEECH EDITOR ----------
const SPEECH_ITEM_MAP = {};
for (const _entry of SPEECH_CATALOG) {
  for (const _item of _entry.items) SPEECH_ITEM_MAP[_item.key] = _item;
}

function speechSafeId(key) {
  return String(key).replace(/[^a-zA-Z0-9_-]/g, '_');
}

function formatSpeechPreview(item) {
  if (!item) return '';
  if (item.multiline) {
    const lines = getPriestLiePool();
    return `共 ${lines.length} 句隨機池 · 例：「${lines[0] || ''}」`;
  }
  return fmtSpeech(item.key, item.sample || {});
}

function renderSpeechEditorList() {
  const q = (APP.speechSearch || '').trim().toLowerCase();
  const entries = SPEECH_CATALOG.filter(entry => {
    const r = ROLES[entry.roleId];
    if (!r) return false;
    if (APP.speechRoleFilter && entry.roleId !== APP.speechRoleFilter) return false;
    if (APP.speechFilterModified) {
      const anyMod = entry.items.some(it => CUSTOM_SPEECH[it.key] !== undefined);
      if (!anyMod) return false;
    }
    if (q) {
      const hay = [
        r.zh, r.id,
        ...entry.items.map(it => it.label),
        ...entry.items.map(it => getSpeechTemplate(it.key)),
        ...entry.items.map(it => it.def),
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (entries.length === 0) {
    return `<div class="muted" style="text-align:center;padding:18px 8px;font-size:12px">
      找不到符合條件的角色台詞。
    </div>`;
  }

  return `
    <div class="muted" style="font-size:11px;margin-bottom:6px">
      共顯示 ${entries.length} 名發言角色（點擊變數標籤可直接插入佔位符）
    </div>
    ${entries.map(entry => {
      const r = ROLES[entry.roleId];
      const roleMod = entry.items.some(it => CUSTOM_SPEECH[it.key] !== undefined);
      return `
        <div class="speech-role-card ${roleMod ? 'has-modified' : ''}" id="speech-role-${speechSafeId(entry.roleId)}">
          <div class="codex-item-head">
            <strong>${roleArt(r)} ${esc(r.zh)} <span class="muted mono" style="font-size:10.5px">${esc(r.id)}</span></strong>
            <div style="display:flex;gap:4px">
              <span class="pill pill-${r.cls}">${getClassZh(r.cls)}</span>
              <span class="pill pill-gold">T${r.tier}</span>
            </div>
          </div>
          ${entry.items.map(item => {
            const sid = speechSafeId(item.key);
            const curVal = getSpeechTemplate(item.key);
            const isMod = CUSTOM_SPEECH[item.key] !== undefined;
            const prevTxt = formatSpeechPreview(item);
            return `
              <div class="speech-item-box ${isMod ? 'is-modified' : ''}" id="speech-item-${sid}">
                <div class="speech-item-head">
                  <div class="speech-item-label">
                    <span>${esc(item.label)}</span>
                    <span class="speech-mod-tag" id="speech-mod-${sid}" style="${isMod ? '' : 'display:none'}">已自訂</span>
                  </div>
                  <button class="btn btn-sm btn-ghost" id="speech-rst-${sid}" style="padding:2px 7px;font-size:10.5px"
                    ${isMod ? '' : 'disabled'} onclick="onSpeechResetOne('${item.key}')">↺ 還原</button>
                </div>
                ${item.vars && item.vars.length ? `
                  <div class="speech-vars-row">
                    <span class="muted" style="font-size:10.5px">可用變數：</span>
                    ${item.vars.map(v => `
                      <button type="button" class="speech-var-chip" onclick="onSpeechInsertVar('${item.key}','${v}')">{${esc(v)}}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${item.multiline ? `
                  <textarea class="speech-textarea" id="speech-inp-${sid}" rows="4"
                    oninput="onSpeechEditInput('${item.key}', this.value)">${esc(curVal)}</textarea>
                ` : `
                  <input class="speech-input" id="speech-inp-${sid}" type="text"
                    value="${esc(curVal)}" oninput="onSpeechEditInput('${item.key}', this.value)" />
                `}
                <div class="speech-preview">
                  <span class="speech-preview-lbl">預覽：</span><span id="speech-prev-${sid}">${renderRichSpeech(prevTxt)}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('')}
  `;
}

function renderSpeechEditorBody() {
  const modCount = countCustomSpeech();
  const totalRoles = SPEECH_CATALOG.length;
  const totalItems = Object.keys(SPEECH_DEFAULTS).length;
  const filterRole = APP.speechRoleFilter ? ROLES[APP.speechRoleFilter] : null;

  return `
    <div class="dim" style="font-size:11.5px;margin-bottom:8px;line-height:1.5">
      共收錄 <b>${totalRoles}</b> 名發言角色、<b>${totalItems}</b> 句台詞模板。修改後立即自動儲存並套用於遊戲內對話與「檢視完整真相」（保留 <code>{addr}</code>、<code>{n}</code> 等變數佔位符即可自動代入數值）。
    </div>

    <div class="speech-toolbar">
      <button class="btn btn-sm ${APP.speechIoMode === 'export' ? 'btn-primary' : ''}"
        onclick="APP.speechIoMode=(APP.speechIoMode==='export'?null:'export');APP.speechIoMsg='';render()">📋 匯出 JSON</button>
      <button class="btn btn-sm ${APP.speechIoMode === 'import' ? 'btn-primary' : ''}"
        onclick="APP.speechIoMode=(APP.speechIoMode==='import'?null:'import');APP.speechIoMsg='';render()">📥 匯入 JSON</button>
      <button class="btn btn-sm btn-danger" onclick="onSpeechResetAll()" ${modCount === 0 ? 'disabled' : ''}>
        ↺ 全部還原 (<span id="speech-mod-count">${modCount}</span>)
      </button>
    </div>

    ${APP.speechIoMode === 'export' ? `
      <div class="speech-io-panel">
        <div style="font-size:11.5px;font-weight:700;margin-bottom:5px;color:var(--gold)">
          📋 匯出目前的自訂台詞（共 ${modCount} 句已修改）
        </div>
        <textarea class="speech-io-textarea" id="speech-export-textarea" readonly>${esc(JSON.stringify(CUSTOM_SPEECH, null, 2))}</textarea>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button class="btn btn-sm btn-primary" style="flex:1" onclick="onSpeechCopyExport()">📄 複製到剪貼簿</button>
          <button class="btn btn-sm btn-ghost" onclick="APP.speechIoMode=null;render()">收起</button>
        </div>
        <div class="speech-io-msg" id="speech-io-msg">${esc(APP.speechIoMsg)}</div>
      </div>
    ` : ''}

    ${APP.speechIoMode === 'import' ? `
      <div class="speech-io-panel">
        <div style="font-size:11.5px;font-weight:700;margin-bottom:5px;color:var(--gold)">
          📥 貼上先前匯出的 JSON 以套用自訂台詞
        </div>
        <textarea class="speech-io-textarea" id="speech-import-textarea" placeholder='例如：{ "doppelganger.bad": "事情不太對勁。" }'></textarea>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button class="btn btn-sm btn-good" style="flex:1" onclick="onSpeechApplyImport()">✓ 匯入並合併套用</button>
          <button class="btn btn-sm btn-ghost" onclick="APP.speechIoMode=null;render()">收起</button>
        </div>
        <div class="speech-io-msg" id="speech-io-msg">${esc(APP.speechIoMsg)}</div>
      </div>
    ` : ''}

    ${filterRole ? `
      <div class="speech-toolbar" style="justify-content:space-between;background:var(--bg-desk);padding:6px 9px;border-radius:8px;border:1px solid var(--border-hi)">
        <span style="font-size:12px">目前篩選：<b>${roleArt(filterRole)} ${esc(filterRole.zh)}</b></span>
        <button class="btn btn-sm" onclick="APP.speechRoleFilter=null;render()">顯示全部 ${totalRoles} 名角色</button>
      </div>
    ` : `
      <input class="codex-search" id="speech-search-input" type="text"
        placeholder="搜尋角色名稱或台詞關鍵字…"
        value="${esc(APP.speechSearch)}" oninput="onSpeechSearchInput(this.value)" />
      <div class="codex-filter">
        <button class="btn btn-sm ${!APP.speechFilterModified ? 'btn-primary' : ''}"
          onclick="APP.speechFilterModified=false;render()">全部發言角色 (${totalRoles})</button>
        <button class="btn btn-sm ${APP.speechFilterModified ? 'btn-primary' : ''}"
          onclick="APP.speechFilterModified=true;render()">僅顯示已修改 (<span id="speech-filter-mod-count">${modCount}</span>)</button>
      </div>
    `}

    <div id="speech-editor-list">${renderSpeechEditorList()}</div>
  `;
}

function onSpeechSearchInput(val) {
  APP.speechSearch = val;
  const el = document.getElementById('speech-editor-list');
  if (el) el.innerHTML = renderSpeechEditorList();
}

function syncSpeechItemDom(key) {
  const sid = speechSafeId(key);
  const item = SPEECH_ITEM_MAP[key];
  const isMod = CUSTOM_SPEECH[key] !== undefined;
  const prevEl = document.getElementById('speech-prev-' + sid);
  if (prevEl && item) prevEl.innerHTML = renderRichSpeech(formatSpeechPreview(item));
  const modEl = document.getElementById('speech-mod-' + sid);
  if (modEl) modEl.style.display = isMod ? '' : 'none';
  const rstEl = document.getElementById('speech-rst-' + sid);
  if (rstEl) rstEl.disabled = !isMod;
  const boxEl = document.getElementById('speech-item-' + sid);
  if (boxEl) boxEl.classList.toggle('is-modified', isMod);
  const cnt = countCustomSpeech();
  const c1 = document.getElementById('speech-mod-count');
  if (c1) {
    c1.textContent = String(cnt);
    if (c1.parentElement && c1.parentElement.tagName === 'BUTTON') {
      c1.parentElement.disabled = (cnt === 0);
    }
  }
  const c2 = document.getElementById('speech-filter-mod-count');
  if (c2) c2.textContent = String(cnt);
}

function onSpeechEditInput(key, val) {
  setCustomSpeech(key, val);
  syncSpeechItemDom(key);
}

function onSpeechInsertVar(key, varName) {
  const sid = speechSafeId(key);
  const inp = document.getElementById('speech-inp-' + sid);
  const token = '{' + varName + '}';
  if (!inp) return;
  const start = typeof inp.selectionStart === 'number' ? inp.selectionStart : inp.value.length;
  const end = typeof inp.selectionEnd === 'number' ? inp.selectionEnd : inp.value.length;
  inp.value = inp.value.slice(0, start) + token + inp.value.slice(end);
  if (inp.focus) inp.focus();
  if (inp.setSelectionRange) {
    try { inp.setSelectionRange(start + token.length, start + token.length); } catch {}
  }
  onSpeechEditInput(key, inp.value);
}

function onSpeechResetOne(key) {
  resetCustomSpeechKey(key);
  const sid = speechSafeId(key);
  const inp = document.getElementById('speech-inp-' + sid);
  if (inp) inp.value = SPEECH_DEFAULTS[key] || '';
  syncSpeechItemDom(key);
}

function onSpeechResetAll() {
  if (!confirm('確定要將所有角色台詞還原為遊戲預設值？')) return;
  resetAllCustomSpeech();
  render();
}

function onSpeechCopyExport() {
  const ta = document.getElementById('speech-export-textarea');
  const msgEl = document.getElementById('speech-io-msg');
  const txt = JSON.stringify(CUSTOM_SPEECH, null, 2);
  if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => {
      APP.speechIoMsg = '✓ 已複製 JSON 到剪貼簿！';
      if (msgEl) msgEl.textContent = APP.speechIoMsg;
    }).catch(() => {
      if (ta) { ta.select(); }
      APP.speechIoMsg = '請長按上方文字框全選複製。';
      if (msgEl) msgEl.textContent = APP.speechIoMsg;
    });
  } else {
    if (ta) { ta.select(); }
    APP.speechIoMsg = '已全選文字框，請直接複製。';
    if (msgEl) msgEl.textContent = APP.speechIoMsg;
  }
}

function onSpeechApplyImport() {
  const ta = document.getElementById('speech-import-textarea');
  const raw = ta ? ta.value.trim() : '';
  if (!raw) {
    APP.speechIoMsg = '⚠️ 請先貼上 JSON 內容。';
    const msgEl = document.getElementById('speech-io-msg');
    if (msgEl) msgEl.textContent = APP.speechIoMsg;
    return;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('格式需為 JSON 物件 { "key": "台詞" }');
    }
    let applied = 0;
    for (const k of Object.keys(parsed)) {
      if (SPEECH_DEFAULTS[k] !== undefined && typeof parsed[k] === 'string') {
        setCustomSpeech(k, parsed[k]);
        applied++;
      }
    }
    APP.speechIoMsg = `✓ 成功匯入並套用 ${applied} 筆自訂台詞！`;
    render();
  } catch (e) {
    APP.speechIoMsg = '❌ JSON 解析失敗：' + (e.message || '格式錯誤');
    const msgEl = document.getElementById('speech-io-msg');
    if (msgEl) msgEl.textContent = APP.speechIoMsg;
  }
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
  if (nativeTop < 4 && isPortrait) {
    // Fallback for iOS PWA standalone if env() reports 0px
    root.style.setProperty('--safe-top', window.innerHeight >= 760 ? '54px' : '24px');
  } else {
    root.style.removeProperty('--safe-top');
  }
}

// Initial boot & orientation/resize sync
window.addEventListener('DOMContentLoaded', () => {
  updateIosSafeAreaFallback();
  render();
});
window.addEventListener('resize', () => {
  updateIosSafeAreaFallback();
  if (APP.screen === 'game') blitDrawBufferToVisible();
});
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    updateIosSafeAreaFallback();
    if (APP.screen === 'game') blitDrawBufferToVisible();
  }, 120);
});

// A first online visit can prepare the same folder for offline use on HTTPS.
// File previews and browsers without service workers use the files directly.
if('serviceWorker' in window.navigator && /^https?:$/.test(window.location.protocol)){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./office-worker.js',{scope:'./',updateViaCache:'none'})
      .catch(()=>{ /* Play from the network if offline storage is blocked. */ });
  });
}

