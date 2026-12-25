// ============================================================
// DUPERY: THE OFFICE — Complete 81 Roles Database (T1–T9)

// ============================================================

const CLASS_META = {
  Innocent:  { zh: '老實人', en: 'Innocent',  defaultAlign: 'good', color: '#4da3e8', bg: 'rgba(77,163,232,0.16)', short: '老' },
  Meddler:   { zh: '攪局者', en: 'Meddler',   defaultAlign: 'good', color: '#e59a38', bg: 'rgba(229,154,56,0.16)', short: '攪' },
  Underling: { zh: '爪牙',   en: 'Underling', defaultAlign: 'evil', color: '#e0554c', bg: 'rgba(224,85,76,0.16)',  short: '爪' },
  Traitor:   { zh: '叛徒',   en: 'Traitor',   defaultAlign: 'evil', color: '#b46be8', bg: 'rgba(180,107,232,0.18)',short: '叛' },
};

const ROLES = {
  // ==================== INNOCENTS (33) ====================
  'Romantic': {
    id: 'Romantic', zh: '浪漫主義者', cls: 'Innocent', tier: 1, glyph: '💘',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '選擇一名相鄰的老實人作為戀人。被調查時公布對方的門牌號。',
    extra: '說謊或被污染時，戀人會改為一名爪牙（不一定相鄰）。若風流人士在場且未說謊/污染，會宣告戀人私奔。若無合法目標，會宣告「我愛我自己！」。',
  },
  'Priest': {
    id: 'Priest', zh: '牧師', cls: 'Innocent', tier: 1, glyph: '⛪',
    ability: false, lies: false, pretends: null, selfConfirm: true, startInvestigated: false,
    desc: '【自證】被調查時宣告「我是牧師。」',
    extra: '說謊或被污染時，會說出似是而非的錯字或台詞（如「我是牧帥。」「我是僧侶。」等）。詞條「褻瀆之地」會令牧師說謊並假扮懷疑論者。',
  },
  'Tailor': {
    id: 'Tailor', zh: '裁縫', cls: 'Innocent', tier: 1, glyph: '🧵',
    ability: true, abilityTargets: 2, abilityTargetType: 'role', canTargetSelf: true, canTargetAnyState: true,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇 2 名角色，公布他們是否屬於同一陣營。',
    extra: '可選擇自己（限一次），亦可選擇死亡、未調查或已逮捕的角色。說謊或被污染時公布相反結果。',
  },
  'Vigilante': {
    id: 'Vigilante', zh: '法外義警', cls: 'Innocent', tier: 1, glyph: '🔫',
    ability: true, abilityTargets: 1, abilityTargetType: 'role', canTargetSelf: true, canTargetAnyState: false,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇 1 名角色。若對方為邪惡陣營則將其擊殺，否則無事發生。',
    extra: '可選擇自己。說謊或被污染時必定打偏（不會擊殺任何人）。',
  },
  'Empath': {
    id: 'Empath', zh: '讀心者', cls: 'Innocent', tier: 1, glyph: '🧠',
    ability: true, abilityTargets: 1, abilityTargetType: 'role', canTargetSelf: true, canTargetAnyState: true,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇 1 名角色。若對方是「說謊/被污染的邪惡角色」或「誠實的善良角色」，公布「堅定」；否則公布「困惑」。',
    extra: '說謊或被污染時公布相反結果。（小技巧：對自己發動時，善良恆顯示堅定，邪惡恆顯示困惑，代罪羔羊除外）。',
  },
  'Weatherman': {
    id: 'Weatherman', zh: '天氣預報員', cls: 'Innocent', tier: 1, glyph: '🌦️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布 3 個門牌號：其中 1 名老實人、1 名攪局者、1 名邪惡角色（爪牙或叛徒）。',
    extra: '說謊或被污染時，公布的 3 個門牌號全都是老實人或攪局者（不含邪惡）。',
  },
  'Partner': {
    id: 'Partner', zh: '搭檔', cls: 'Innocent', tier: 1, glyph: '🤝',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: true,
    desc: '開局即處於已調查狀態。公布一名未調查角色的門牌號與真實身份。',
    extra: '說謊或被污染時依然開局已調查，但會指定一名未調查門牌號並謊報為不在場身份。詞條「敏銳直覺」提高指向爪牙的機率；「黑警」會令周圍有邪惡時被污染。',
  },
  'Mathematician': {
    id: 'Mathematician', zh: '數學家', cls: 'Innocent', tier: 1, glyph: '📐',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布場上所有邪惡角色門牌號的總和。',
    extra: '說謊或被污染時公布的數值會略高或略低於真實總和（總和≤11偏離≤4；12~28偏離≤35%；≥29偏離≤10）。',
  },
  'Clock Maker': {
    id: 'Clock Maker', zh: '鐘錶匠', cls: 'Innocent', tier: 1, glyph: '🕰️',
    ability: false, lies: false, pretends: null, selfConfirm: true, startInvestigated: false, addsClockTower: true,
    desc: '【自證】處於嫌疑名單時在版圖加入鐘樓。被調查時公布一個鐘樓會敲響的時段。',
    extra: '說謊或被污染時會公布一個鐘樓不會敲響的錯誤時段（避開所有預定響鐘及其前後1小時）。',
  },
  'Blood Hound': {
    id: 'Blood Hound', zh: '獵犬', cls: 'Innocent', tier: 1, glyph: '🐕',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時指出同行或同列中距離最近的邪惡角色方向（北/東/南/西）。',
    extra: '若多個方向有等距最近邪惡，會大叫（汪汪汪）；若同行同列皆無邪惡，會嗅了嗅。說謊或被污染時隨機給出其餘5種錯誤結果之一。',
  },
  'Reporter': {
    id: 'Reporter', zh: '記者', cls: 'Innocent', tier: 1, glyph: '📰',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布自己距離最近邪惡角色的步數（曼哈頓距離）。',
    extra: '說謊或被污染時會公布一個 1 至 4 之間的錯誤步數。',
  },
  'Skeptic': {
    id: 'Skeptic', zh: '懷疑論者', cls: 'Innocent', tier: 1, glyph: '🧐',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布另一名角色的門牌號與其陣營（不能指向自己）。若聲望為「糟糕」，會對你失去信任而拒絕發言。',
    extra: '說謊或被污染時無論聲望高低都會發言，但公布相反的陣營。詞條「偏執狂」要求聲望為優秀才會發言。',
  },
  'Private Eye': {
    id: 'Private Eye', zh: '私家偵探', cls: 'Innocent', tier: 1, glyph: '🕵️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '到達第 10 小時後，公布一名未調查爪牙的門牌號（若無則表示一無所獲）。',
    extra: '說謊或被污染時必定指向一名非爪牙角色（優先未調查；可能是好人也可能是叛徒）。',
  },
  'Doppelganger': {
    id: 'Doppelganger', zh: '替身', cls: 'Innocent', tier: 1, glyph: '🪞',
    ability: true, abilityTargets: 1, abilityTargetType: 'abilityRole', canTargetSelf: false, canTargetAnyState: false,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇一名已調查且擁有技能的角色（不可選自己）。若對方說謊或被污染，公布「事情不太對勁」；否則複製其外觀並獲得技能。',
    extra: '自身說謊或被污染時必定公布「事情不太對勁」。',
  },
  'Researcher': {
    id: 'Researcher', zh: '研究員', cls: 'Innocent', tier: 1, glyph: '🔬',
    ability: true, abilityTargets: 1, abilityTargetType: 'role', canTargetSelf: true, canTargetAnyState: true,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時隨機宣告一個身份類別。【技能】選擇 1 名角色，公布其是否屬於該類別。',
    extra: '可選擇自己。說謊或被污染時公布相反結果。',
  },
  'Therapist': {
    id: 'Therapist', zh: '治療師', cls: 'Innocent', tier: 1, glyph: '🛋️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布與自己相鄰（上下左右）的邪惡角色人數。',
    extra: '說謊或被污染時公布 0 至 4 之間的錯誤數字。詞條「心理醫生」令其將攪局者也視為邪惡。',
  },
  'Mailman': {
    id: 'Mailman', zh: '郵差', cls: 'Innocent', tier: 1, glyph: '✉️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布一個「在場身份」與一個「不在場身份」。',
    extra: '說謊或被污染時，前半句與後半句全都是假的（在場的說不在，不在的說在場）。酒保變出的酒鬼不計入不在場名單。',
  },
  'Gossip': {
    id: 'Gossip', zh: '流言者', cls: 'Innocent', tier: 1, glyph: '🗣️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布某名邪惡角色周圍（八方向）共有多少名角色鄰居。',
    extra: '說謊或被污染時公布一個沒有任何邪惡角色符合的鄰居數。詞條「黑暗低語」使其優先選擇叛徒。',
  },
  'Hermit': {
    id: 'Hermit', zh: '隱士', cls: 'Innocent', tier: 2, glyph: '🏚️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '若周圍（八方向）存在已調查、存活且未被捕的邪惡角色，則無法被調查。',
    extra: '說謊或被污染時規則反轉：只有周圍存在已調查的存活未捕邪惡角色時才能被調查。',
  },
  'Broker': {
    id: 'Broker', zh: '經紀人', cls: 'Innocent', tier: 4, glyph: '💼',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布犯罪現場周圍（八方向）共有幾名邪惡角色。',
    extra: '說謊或被污染時公布 0 至 4 之間的錯誤數字。即使清潔工隱藏了犯罪現場，仍以真實犯罪現場計算。',
  },
  'Iconographer': {
    id: 'Iconographer', zh: '聖像畫師', cls: 'Innocent', tier: 4, glyph: '🖼️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布所有比自己更接近犯罪現場（步數嚴格更小）的「非老實人」角色門牌號總和。',
    extra: '說謊或被污染時公布略高或略低的錯誤總和。',
  },
  'Witness': {
    id: 'Witness', zh: '目擊者', cls: 'Innocent', tier: 4, glyph: '👁️',
    ability: false, lies: false, pretends: null, selfConfirm: true, startInvestigated: false,
    desc: '【自證】被調查時公布自己距離犯罪現場的步數（曼哈頓距離）。',
    extra: '說謊或被污染時公布 1 至 4 之間的錯誤數字。',
  },
  'Artist': {
    id: 'Artist', zh: '藝術家', cls: 'Innocent', tier: 5, glyph: '🎨',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布一個「有邪惡角色正在假扮的身份」。',
    extra: '說謊或被污染時公布一個在場但沒有任何邪惡角色假扮的老實人身份。',
  },
  'Mythomaniac': {
    id: 'Mythomaniac', zh: '偽裝大師', cls: 'Innocent', tier: 5, glyph: '🎭',
    ability: true, abilityTargets: 1, abilityTargetType: 'suspectInnocent', canTargetSelf: false, canTargetAnyState: false,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】從嫌疑名單選擇一個老實人身份並立即假扮成該角色。',
    extra: '即使說謊或被污染，仍會變成該身份（並延續自身說謊/污染狀態）。',
  },
  'Good Cop': {
    id: 'Good Cop', zh: '好警察', cls: 'Innocent', tier: 5, glyph: '👮',
    ability: true, abilityTargets: 1, abilityTargetType: 'role', canTargetSelf: false, canTargetAnyState: false,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇 1 名角色，將其陣營轉化為與自己相同。在場時壞警察必定同時在場。',
    extra: '說謊或被污染時不會轉化對方陣營。若好警察自己被轉化為邪惡，技能亦會將目標轉為邪惡。',
  },
  'Teacher': {
    id: 'Teacher', zh: '教師', cls: 'Innocent', tier: 6, glyph: '🎓',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時公布相鄰直行（左側一列與右側一列）中共有多少名邪惡角色。',
    extra: '說謊或被污染時公布一個錯誤的數字。',
  },
  'Librarian': {
    id: 'Librarian', zh: '圖書管理員', cls: 'Innocent', tier: 6, glyph: '📚',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時與之後每隔 5 小時，從「邪惡角色最多的直行」中公布一個門牌號（優先公布該行中的好人）。',
    extra: '說謊或被污染時改從「好人最多的直行」中公布門牌號（且優先公布該行中的邪惡角色）。',
  },
  'Gentleman': {
    id: 'Gentleman', zh: '紳士', cls: 'Innocent', tier: 7, glyph: '🎩',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: true, addsClockTower: true,
    desc: '開局已調查，處於嫌疑名單時加入鐘樓。鐘樓敲響時，恢復一名相鄰老實人已消耗的技能並公布其門牌號。',
    extra: '相鄰必有至少一名帶技能的老實人（且鐘樓不會早於第4小時響起）。說謊或被污染時不會恢復技能。',
  },
  'Gargoyle': {
    id: 'Gargoyle', zh: '石像鬼', cls: 'Innocent', tier: 7, glyph: '🗿',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false, addsClockTower: true,
    desc: '處於嫌疑名單時加入鐘樓。被調查 4 小時後令鐘樓敲響；鐘樓響起時若已調查，公布一個在場邪惡身份。',
    extra: '即使說謊或被污染仍會於 4 小時後觸發響鐘；說謊或被污染時，響鐘改為公布一個不在場邪惡身份。',
  },
  'Alerter': {
    id: 'Alerter', zh: '報警人', cls: 'Innocent', tier: 7, glyph: '🚨',
    ability: true, abilityTargets: 1, abilityTargetType: 'location', canTargetSelf: false, canTargetAnyState: false,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇版圖上的一個地點，公布與其相鄰（上下左右）的邪惡人數，並揭露該地點的真實名稱。',
    extra: '能分辨哪一處血跡是真正的犯罪現場！說謊或被污染時公布 0 至 4 之間的錯誤數字。',
  },
  'Journalist': {
    id: 'Journalist', zh: '新聞工作者', cls: 'Innocent', tier: 8, glyph: '🎙️',
    ability: false, lies: false, pretends: null, selfConfirm: true, startInvestigated: false,
    desc: '【自證】被調查時公布你目前的聲望評價（優秀 / 良好 / 糟糕）。',
    extra: '說謊或被污染時公布錯誤的聲望評價。（注意評論家會令你的聲望評價被視為糟糕）。',
  },
  'Publisher': {
    id: 'Publisher', zh: '出版商', cls: 'Innocent', tier: 8, glyph: '🗞️',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: true,
    desc: '開局已調查。公布一名未調查好人的門牌號；若破案時對方仍未調查、存活且未逮捕，恢復 1 點聲望。',
    extra: '不能指定自己。說謊或被污染時仍開局已調查，但改為指向一名未調查邪惡角色（破案不加聲望）。',
  },
  'Politician': {
    id: 'Politician', zh: '政客', cls: 'Innocent', tier: 9, glyph: '🏛️',
    ability: true, abilityTargets: 3, abilityTargetType: 'role', canTargetSelf: true, canTargetAnyState: true,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇 3 名角色，公布這三人中佔多數的一方陣營。',
    extra: '說謊或被污染時公布相反的結果。',
  },

  // ==================== MEDDLERS (15) ====================
  'Drunkard': {
    id: 'Drunkard', zh: '酒鬼', cls: 'Meddler', tier: 1, glyph: '🍺',
    ability: false, lies: true, pretends: 'notInPlayGood', selfConfirm: false, startInvestigated: false,
    desc: '說謊並假扮成一個不在場的善良身份。',
    extra: '本身屬於善良陣營（逮捕會扣聲望），被污染不會改變行為。',
  },
  'Stalker': {
    id: 'Stalker', zh: '跟蹤狂', cls: 'Meddler', tier: 1, glyph: '👤',
    ability: true, abilityTargets: 1, abilityTargetType: 'surrounding', canTargetSelf: false, canTargetAnyState: false,
    lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '【技能】選擇周圍（八方向）一名鄰居，複製其外觀（誠實呈現資訊），有 50% 機率將其殺害；若對方被污染則必定殺害。',
    extra: '即使目標原本說謊或被污染，未受污染的跟蹤狂複製後給出的資訊依然誠實。自身說謊或被污染時絕不殺人。',
  },
  'Jinx': {
    id: 'Jinx', zh: '掃把星', cls: 'Meddler', tier: 1, glyph: '🐈‍⬛',
    ability: false, lies: false, pretends: 'inPlayInnocent', selfConfirm: false, startInvestigated: false,
    desc: '假扮成一個在場的老實人（誠實發言）。被調查時，令你下一個調查的角色變為「模糊狀態」。',
    extra: '若已死亡或被逮捕，不會觸發模糊效果。',
  },
  'Copycat': {
    id: 'Copycat', zh: '模仿者', cls: 'Meddler', tier: 1, glyph: '🦜',
    ability: false, lies: false, pretends: 'inPlayGoodNoMilkman', selfConfirm: false, startInvestigated: false,
    desc: '假扮成一個在場的善良身份（不會假扮送乳員），且誠實運作。',
    extra: '屬於攪局者，會導致版圖上出現兩個相同外觀的好人。',
  },
  'Bounty Hunter': {
    id: 'Bounty Hunter', zh: '賞金獵人', cls: 'Meddler', tier: 1, glyph: '🎯',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '開局挑選並污染一名老實人。被調查時公布 2 個門牌號，其中一個即為你的污染目標。',
    extra: '說謊或被污染時不會污染任何人，且改為公布 2 名非老實人的門牌號。',
  },
  'Surgeon': {
    id: 'Surgeon', zh: '外科醫生', cls: 'Meddler', tier: 1, glyph: '🩺',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '到達第 12 小時時，有 50% 機率殺害一名隨機存活的老實人。',
    extra: '說謊或被污染時絕不殺人。詞條「醫學突破」令其機率提升至 100%。',
  },
  'Chatter Box': {
    id: 'Chatter Box', zh: '話癆', cls: 'Meddler', tier: 1, glyph: '💬',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '被調查時額外流逝 2 小時（共 4 小時）；若同一橫列存在至少 1 名邪惡角色，再額外流逝 1 小時（共 5 小時）。',
    extra: '檢查同列邪惡時不計入自身。說謊或被污染時不消耗額外時間。',
  },
  'Milkman': {
    id: 'Milkman', zh: '送乳員', cls: 'Meddler', tier: 1, glyph: '🥛',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '超過第 24 小時（含第 24 小時）時，轉化為邪惡陣營！',
    extra: '若說謊或被污染，超過 24 小時後不會轉換陣營。轉變前逮捕仍屬誤捕好人！',
  },
  'Wannabe': {
    id: 'Wannabe', zh: '冒牌貨', cls: 'Meddler', tier: 1, glyph: '🤡',
    ability: false, lies: false, pretends: 'wannabeUnderling', selfConfirm: false, startInvestigated: false,
    desc: '開局揭露場上一名隨機爪牙的真實外觀，並讓自己假扮成一個「被污染狀態的該爪牙」。',
    extra: '自身仍是善良攪局者！若被污染則不會揭露該爪牙。',
  },
  'Fall Guy': {
    id: 'Fall Guy', zh: '代罪羔羊', cls: 'Meddler', tier: 1, glyph: '🐑',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '其他所有角色在判定陣營與類別時，都會將你視為「邪惡爪牙」。其他角色無法假扮成你。',
    extra: '實際上屬於善良陣營（逮捕會扣聲望）！被污染時會正常被視為善良攪局者。詞條「栽贓陷害」令代罪羔羊假扮在場老實人。',
  },
  'Wanderer': {
    id: 'Wanderer', zh: '漂泊旅人', cls: 'Meddler', tier: 2, glyph: '🎒',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '不在家，無法被調查（嘗試調查仍會消耗 2 小時）。',
    extra: '屬於善良陣營（不要誤捕！）。說謊或被污染時反而可以被調查。',
  },
  'Youngster': {
    id: 'Youngster', zh: '小孩子', cls: 'Meddler', tier: 3, glyph: '🧢',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '若將其逮捕，扣除的聲望翻倍（基礎扣 4 點）。',
    extra: '說謊或被污染時，誤捕扣聲望恢復為正常值。',
  },
  'Plant': {
    id: 'Plant', zh: '臥底', cls: 'Meddler', tier: 5, glyph: '🪴',
    ability: false, lies: true, pretends: 'evilDisguise', selfConfirm: false, startInvestigated: false,
    desc: '說謊並假扮成一個「場上某名爪牙或叛徒正在假扮的身份」。第 18 小時後顯露真身並宣告剛才假扮的身份。',
    extra: '屬於善良攪局者！若場上沒有正在假扮的邪惡，顯露時會說「我沒能找到目標！」。',
  },
  'Sawbones': {
    id: 'Sawbones', zh: '鋸骨醫', cls: 'Meddler', tier: 6, glyph: '🪚',
    ability: false, lies: false, pretends: 'notInPlayInnocent', selfConfirm: false, startInvestigated: false,
    desc: '假扮成不在場的嫌疑老實人（誠實發言）。被調查時，若你的聲望狀態「不是良好」（即優秀或糟糕），隨機殺害一名非攪局者角色。',
    extra: '僅在場上至少有 2 名爪牙時才會出現。被污染時絕不殺人。',
  },
  'Belfry': {
    id: 'Belfry', zh: '敲鐘人', cls: 'Meddler', tier: 7, glyph: '🔔',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false, addsClockTower: true,
    desc: '處於嫌疑名單時加入鐘樓。被調查時高喊「當——當——當——當！」並令鐘樓額外敲響一次。',
    extra: '說謊或被污染時不會觸發鐘樓額外敲響。',
  },

  // ==================== UNDERLINGS (22) ====================
  'Accountant': {
    id: 'Accountant', zh: '會計師', cls: 'Underling', tier: 1, glyph: '🧮',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時，所有需要選擇角色門牌號的技能目標都會順延 +1 號（最大號繞回 #1）。說謊並假扮嫌疑角色。',
    extra: '例如對 #3 發動技能會實際作用於 #4。',
  },
  'Conman': {
    id: 'Conman', zh: '詐騙犯', cls: 'Underling', tier: 1, glyph: '🃏',
    ability: false, lies: false, pretends: 'inPlay', selfConfirm: false, startInvestigated: false,
    desc: '假扮成一個在場角色且「不會說謊」！被逮捕時不會揭露真實身份。',
    extra: '極少數不說謊的邪惡爪牙；即使逮捕後仍會保持假扮外觀。',
  },
  'Spectre': {
    id: 'Spectre', zh: '幽魂', cls: 'Underling', tier: 1, glyph: '👻',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '開局令一名非攪局者角色處於「模糊狀態」（隱藏身份名與文字，僅保留數字與標點）。說謊並假扮嫌疑角色。',
    extra: '幽魂有可能模糊自己。',
  },
  'Casanova': {
    id: 'Casanova', zh: '風流人士', cls: 'Underling', tier: 1, glyph: '🌹',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '必定位於浪漫主義者戀人的周圍（八方向），並誘使對方的戀人私奔。說謊並假扮嫌疑角色。',
    extra: '僅在浪漫主義者在場時出現。詞條「嫉妒」會令浪漫主義者因此黑化為邪惡。',
  },
  'Serial Killer': {
    id: 'Serial Killer', zh: '連環殺手', cls: 'Underling', tier: 1, glyph: '🔪',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '每經過 9 小時（9h, 18h, 27h…），若存活且未逮捕，殺害一名相鄰的善良角色。說謊並假扮嫌疑角色。',
    extra: '必定與至少 1 名善良角色相鄰（上下左右）。',
  },
  'Scoundrel': {
    id: 'Scoundrel', zh: '惡棍', cls: 'Underling', tier: 1, glyph: '😈',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '除非成為場上最後一名存活且未逮捕的真實邪惡角色，否則無法被逮捕或擊殺。',
    extra: '嘗試提前逮捕仍會消耗 1 小時。詞條「隱匿奸笑」令惡棍改為說謊並假扮嫌疑角色。',
  },
  'Barkeep': {
    id: 'Barkeep', zh: '酒保', cls: 'Underling', tier: 1, glyph: '🍸',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '開局將場上一名老實人轉化為酒鬼（不計入陣營比例，亦不加入嫌疑名單）。說謊並假扮嫌疑角色。',
    extra: '可使實際在場攪局者突破比例上限。',
  },
  'Poisoner': {
    id: 'Poisoner', zh: '下毒者', cls: 'Underling', tier: 1, glyph: '🧪',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '開局污染周圍（八方向）一名隨機老實人。說謊並假扮嫌疑角色。',
    extra: '被污染的老實人會被迫說謊。',
  },
  'Mobster': {
    id: 'Mobster', zh: '黑幫', cls: 'Underling', tier: 1, glyph: '🕶️',
    ability: false, lies: true, pretends: 'inPlay', selfConfirm: false, startInvestigated: false,
    desc: '說謊並假扮成一個「在場」的角色。',
    extra: '會在場上製造重複的角色外觀（與真身相對照）。',
  },
  'Fugitive': {
    id: 'Fugitive', zh: '逃犯', cls: 'Underling', tier: 2, glyph: '🏃',
    ability: false, lies: false, pretends: null, selfConfirm: false, startInvestigated: false,
    desc: '已經潛逃，無法被調查（仍可直接逮捕或以技能指定）。',
    extra: '不假扮也不說謊，注意與善良的「漂泊旅人」區分！',
  },
  'Landlord': {
    id: 'Landlord', zh: '房東', cls: 'Underling', tier: 2, glyph: '🔑',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '開局選定周圍（八方向）一名鄰居。存活且未逮捕時，你無法調查該鄰居。說謊並假扮嫌疑角色。',
    extra: '逮捕或擊殺房東後，被鎖住的門牌即可正常調查。',
  },
  'Travel Agent': {
    id: 'Travel Agent', zh: '旅行社代理', cls: 'Underling', tier: 2, glyph: '✈️',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時，無法調查場上「最後一個」未調查角色。說謊並假扮嫌疑角色。',
    extra: '若旅行社代理自己留到最後一個，連自己也無法被調查。',
  },
  'Preacher': {
    id: 'Preacher', zh: '傳教士', cls: 'Underling', tier: 3, glyph: '📖',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '額外加入一名不在場叛徒到嫌疑名單。被逮捕時會偽裝揭露成該不在場叛徒。說謊並假扮嫌疑角色。',
    extra: '會誤導你以為場上叛徒已被抓獲！',
  },
  'Mole': {
    id: 'Mole', zh: '鼴鼠', cls: 'Underling', tier: 4, glyph: '🕳️',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '必定位於犯罪現場周圍（八方向）。處於未調查、存活且未逮捕時，每當你調查好人有 50% 機率立即將該好人滅口。說謊並假扮嫌疑角色。',
    extra: '優先調查犯罪現場周圍以盡早揭穿鼴鼠！',
  },
  'Cleanup Crew': {
    id: 'Cleanup Crew', zh: '清潔工', cls: 'Underling', tier: 4, glyph: '🧹',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '將犯罪現場偽裝成「血跡」，並在版圖額外放置一處假的「血跡」。說謊並假扮嫌疑角色。',
    extra: '兩處血跡外觀完全相同，但只有真實犯罪現場參與經紀人、聖像畫師、目擊者等判定。',
  },
  'Strangler': {
    id: 'Strangler', zh: '扼殺者', cls: 'Underling', tier: 5, glyph: '🧤',
    ability: false, lies: true, pretends: 'suspectedAbility', selfConfirm: false, startInvestigated: false,
    desc: '說謊並假扮成一個帶技能的嫌疑角色。每當你使用他的技能，被選中的每個角色有 50% 機率被勒死。',
    extra: '慎用可疑人物的技能！',
  },
  'Bad Cop': {
    id: 'Bad Cop', zh: '壞警察', cls: 'Underling', tier: 5, glyph: '🚨',
    ability: false, lies: false, pretends: 'Good Cop', selfConfirm: false, startInvestigated: false,
    desc: '必與好警察同時在場。假扮成好警察且「不說謊」——使用其技能會將目標陣營轉化為邪惡！',
    extra: '使用好警察技能前務必辨別真偽，否則會幫敵人拉人入夥。',
  },
  'Maid': {
    id: 'Maid', zh: '女僕', cls: 'Underling', tier: 7, glyph: '🪶',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false, addsClockTower: true,
    desc: '處於嫌疑名單時加入鐘樓。鐘樓敲響時，會污染你下一個調查的老實人。說謊並假扮嫌疑角色。',
    extra: '死亡或被逮捕後不再觸發。',
  },
  'Sniper': {
    id: 'Sniper', zh: '狙擊手', cls: 'Underling', tier: 7, glyph: '🎯',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false, addsClockTower: true,
    desc: '處於嫌疑名單時加入鐘樓，且必定與鐘樓相鄰（上下左右）。鐘樓響起時擊殺距離自己最遠的存活未捕角色。說謊並假扮嫌疑角色。',
    extra: '無法擊殺自己；死亡或被捕後停止射擊。',
  },
  'Detractor': {
    id: 'Detractor', zh: '詆毀者', cls: 'Underling', tier: 8, glyph: '📢',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '開局依聲望狀態污染一名老實人：優秀→非相鄰老實人；良好→相鄰老實人；糟糕→不污染。說謊並假扮嫌疑角色。',
    extra: '必定與至少 1 名老實人相鄰。',
  },
  'Charmer': {
    id: 'Charmer', zh: '魅惑者', cls: 'Underling', tier: 9, glyph: '💋',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時，任何對你發動技能的老實人或攪局者都會立刻被污染。說謊並假扮嫌疑角色。',
    extra: '是目前唯一能污染攪局者的角色！',
  },
  'Watchmaker': {
    id: 'Watchmaker', zh: '製表師', cls: 'Underling', tier: 9, glyph: '⚙️',
    ability: false, lies: true, pretends: 'suspectedAbility', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時，每當你發動任何角色的技能，時間會額外推進 1 小時。說謊並假扮帶技能的嫌疑角色。',
    extra: '留心發動技能時時鐘是否跳動！',
  },

  // ==================== TRAITORS (11) ====================
  'Hitman': {
    id: 'Hitman', zh: '職業殺手', cls: 'Traitor', tier: 1, glyph: '☠️',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '每經過 4 小時（4h, 8h, 12h…），若未死亡或被捕，隨機擊殺一名未調查角色。說謊並假扮不在場嫌疑角色。',
    extra: '詞條「致命瞄準」令其只殺害善良角色。',
  },
  'Judge': {
    id: 'Judge', zh: '法官', cls: 'Traitor', tier: 1, glyph: '⚖️',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '第 10 小時起，每次調查角色時有機會敲響法槌——鎖住所有門牌禁止調查，直到你執行一次逮捕為止。說謊並假扮不在場嫌疑角色。',
    extra: '第 10 小時前絕不敲槌。',
  },
  'Idol': {
    id: 'Idol', zh: '偶像', cls: 'Traitor', tier: 1, glyph: '⭐',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '開局污染所有與自己相鄰（上下左右）的老實人。說謊並假扮不在場嫌疑角色。',
    extra: '必定與至少 1 名老實人相鄰。詞條「別樣微笑」令範圍擴大至八方向周圍所有老實人！',
  },
  'Critic': {
    id: 'Critic', zh: '評論家', cls: 'Traitor', tier: 1, glyph: '🧐',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時：所有聲望損失翻倍，且其他角色皆將你的聲望評價視為「糟糕」。說謊並假扮不在場嫌疑角色。',
    extra: '會影響懷疑論者、新聞工作者、鋸骨醫、詆毀者等（但不影響反權威主義詞條）。',
  },
  'Kingpin': {
    id: 'Kingpin', zh: '頭目', cls: 'Traitor', tier: 3, glyph: '👑',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '開局令周圍（八方向）一名老實人轉為邪惡，並污染周圍一名老實人（可以是同一人）。說謊並假扮不在場嫌疑角色。',
    extra: '比例欄不會反映被頭目策反的老實人！',
  },
  'Assassin': {
    id: 'Assassin', zh: '刺客', cls: 'Traitor', tier: 5, glyph: '🗡️',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時，你試圖逮捕的任何角色都會直接被刺殺（死亡而不顯露真身）。說謊並假扮不在場嫌疑角色。',
    extra: '誤捕好人依舊扣除聲望，且無法看到對方是誰；直接逮捕刺客本人可終結其效果。',
  },
  'Recruiter': {
    id: 'Recruiter', zh: '招募者', cls: 'Traitor', tier: 6, glyph: '📜',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '開局將場上所有「攪局者」轉化為邪惡陣營（代罪羔羊除外）。說謊並假扮不在場嫌疑角色。',
    extra: '有招募者在場時，攪局者全都必須逮捕或擊殺才能破案！',
  },
  'Interceptor': {
    id: 'Interceptor', zh: '擾頻者', cls: 'Traitor', tier: 6, glyph: '📡',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '開局污染與自己同行或同列的所有「帶技能老實人」。說謊並假扮不在場嫌疑角色。',
    extra: '同行或同列中必有至少 1 名帶技能老實人。',
  },
  'Fearmonger': {
    id: 'Fearmonger', zh: '恐懼使者', cls: 'Traitor', tier: 7, glyph: '🕯️',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false, addsClockTower: true,
    desc: '處於嫌疑名單時加入鐘樓。鐘樓改為每 6 小時敲響一次（6/12/18/24/30h）；第 5 次鐘響後若仍存活且未捕，直接摧毀你的全部聲望！說謊並假扮不在場嫌疑角色。',
    extra: '留意鐘樓敲響次數，必須在第 5 次鐘響前逮捕或擊殺他！',
  },
  'Smoker': {
    id: 'Smoker', zh: '菸鬼', cls: 'Traitor', tier: 8, glyph: '🚬',
    ability: false, lies: true, pretends: 'notInPlay', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時：被逮捕的爪牙不會揭露真身，且你的聲望數值將被煙霧隱藏。說謊並假扮不在場嫌疑角色。',
    extra: '逮捕或擊殺菸鬼後聲望條即恢復可見（除非觸發「陰魂不散」）。',
  },
  'Scrambler': {
    id: 'Scrambler', zh: '攔截者', cls: 'Traitor', tier: 9, glyph: '⚡',
    ability: false, lies: true, pretends: 'suspected', selfConfirm: false, startInvestigated: false,
    desc: '存活且未逮捕時：所有需要選擇角色的技能將改為隨機選定目標。說謊並假扮任意嫌疑角色（可在場或不在場）。',
    extra: '唯一可假扮在場角色的辦公室叛徒！',
  },
};

const ROLE_LIST = Object.values(ROLES);
const ABILITY_ROLES = ROLE_LIST.filter(r => r.ability).map(r => r.id);
const SELF_CONFIRM_ROLES = ROLE_LIST.filter(r => r.selfConfirm).map(r => r.id);
const CLOCK_TOWER_ROLES = ROLE_LIST.filter(r => r.addsClockTower).map(r => r.id);
const START_PRETEND_ROLES = ROLE_LIST.filter(r => r.pretends !== null).map(r => r.id);


// ============================================================
// DUPERY: THE OFFICE — 25 Role Sets & 33 Official Quirks
// ============================================================

const OFFICE_ROLE_SETS = [
  // T1 (12 sets)
  { id: 'wedding_woes',       tier: 1, zh: '婚禮風波組合', en: 'Wedding Woes Set',       roles: ['Tailor','Priest','Romantic','Drunkard','Accountant'] },
  { id: 'helping_hands',      tier: 1, zh: '援手相助組合', en: 'Helping Hands Set',      roles: ['Vigilante','Empath','Stalker','Jinx','Conman'] },
  { id: 'misty_weather',      tier: 1, zh: '迷霧天氣組合', en: 'Misty Weather Set',      roles: ['Weatherman','Partner','Jinx','Copycat','Spectre'] },
  { id: 'obsessed',           tier: 1, zh: '執念組合',     en: 'Obsessed Set',           roles: ['Romantic','Mathematician','Bounty Hunter','Casanova','Serial Killer'] },
  { id: 'deadly_dangers',     tier: 1, zh: '致命危機組合', en: 'Deadly Dangers Set',     roles: ['Vigilante','Surgeon','Serial Killer','Conman','Hitman'] },
  { id: 'confirmation',       tier: 1, zh: '確認組合',     en: 'Confirmation Set',       roles: ['Priest','Clock Maker','Chatter Box','Scoundrel','Judge'] },
  { id: 'false_confidence',   tier: 1, zh: '虛假自信組合', en: 'False Confidence Set',   roles: ['Mathematician','Blood Hound','Bounty Hunter','Barkeep','Idol'] },
  { id: 'critical_onlookers', tier: 1, zh: '關鍵旁觀者組合',en: 'Critical Onlookers Set', roles: ['Skeptic','Empath','Reporter','Poisoner','Critic'] },
  { id: 'calculated_patience',tier: 1, zh: '謀定後動組合', en: 'Calculated Patience Set',roles: ['Private Eye','Clock Maker','Milkman','Surgeon','Hitman'] },
  { id: 'twin_terrors',       tier: 1, zh: '雙重恐懼組合', en: 'Twin Terrors Set',       roles: ['Doppelganger','Copycat','Stalker','Wannabe','Mobster'] },
  { id: 'false_positive',     tier: 1, zh: '錯誤判斷組合', en: 'False Positives Set',    roles: ['Researcher','Tailor','Fall Guy','Poisoner','Accountant'] },
  { id: 'rumour',             tier: 1, zh: '謠言四起組合', en: 'Rumour Set',             roles: ['Therapist','Mailman','Gossip','Mobster','Scoundrel'] },
  // T2 (2 sets)
  { id: 'lockout',            tier: 2, zh: '封鎖調查組合', en: 'Lockout Set',            roles: ['Hermit','Wanderer','Fugitive','Landlord','Travel Agent'] },
  { id: 'mysterious',         tier: 2, zh: '神秘組合',     en: 'Mysterious Set',         roles: [] },
  // T3 (2 sets)
  { id: 'insecure',           tier: 3, zh: '不安組合',     en: 'Insecure Set',           roles: ['Mailman','Researcher','Fall Guy','Wannabe','Youngster'] },
  { id: 'troubled_minds',     tier: 3, zh: '煩擾之心組合', en: 'Troubled Minds Set',     roles: ['Therapist','Gossip','Preacher','Idol','Kingpin'] },
  // T4 (1 set)
  { id: 'last_witness',       tier: 4, zh: '最後目擊者組合',en: 'Last Witness Set',       roles: ['Broker','Iconographer','Witness','Mole','Cleanup Crew'] },
  // T5 (2 sets)
  { id: 'painted_faces',      tier: 5, zh: '彩繪面孔組合', en: 'Painted Faces Set',      roles: ['Doppelganger','Artist','Mythomaniac','Plant','Strangler'] },
  { id: 'special_forces',     tier: 5, zh: '特別行動組合', en: 'Special Forces Set',     roles: ['Private Eye','Partner','Good Cop','Bad Cop','Assassin'] },
  // T6 (3 sets)
  { id: 'hopeless',           tier: 6, zh: '絕望者組合',   en: 'Hopeless Set',           roles: ['Artist','Drunkard','Sawbones','Plant','Recruiter'] },
  { id: 'looming_dread',      tier: 6, zh: '迫近恐懼組合', en: 'Looming Dread Set',      roles: ['Preacher','Critic','Kingpin','Recruiter','Interceptor'] },
  { id: 'telephone_line',     tier: 6, zh: '電話線組合',   en: 'Telephone Line Set',     roles: ['Blood Hound','Teacher','Librarian','Chatter Box','Interceptor'] },
  // T7 (2 sets)
  { id: 'esteemed',           tier: 7, zh: '德高望重組合', en: 'Esteemed Set',           roles: ['Gentleman','Gargoyle','Belfry','Maid','Fearmonger'] },
  { id: 'sharpshooter',       tier: 7, zh: '神槍手組合',   en: 'Sharpshooter Set',       roles: ['Alerter','Gentleman','Belfry','Sniper','Fearmonger'] },
  // T8 (1 set)
  { id: 'scandal',            tier: 8, zh: '流言蜚語組合', en: 'Scandal Set',            roles: ['Journalist','Publisher','Sawbones','Detractor','Smoker'] },
  // T9 (1 set)
  { id: 'eager_hands',        tier: 9, zh: '躁動之心組合', en: 'Eager Hands Set',        roles: ['Mythomaniac','Politician','Charmer','Watchmaker','Scrambler'] },
];

const QUIRKS = {
  // ===== Positive / Helpful Quirks (T1, IDs 0-8) =====
  'Evil Gaze':             { id: 'Evil Gaze',             zh: '邪惡凝視',     tier: 1, kind: 'pos', standard: true,  desc: '犯罪現場周圍（八方向）必有至少 1 名爪牙或叛徒。' },
  'Good Intuition':        { id: 'Good Intuition',        zh: '敏銳直覺',     tier: 1, kind: 'pos', standard: true,  desc: '搭檔公布門牌時，更傾向指向一名爪牙。' },
  'Dark Whispers':         { id: 'Dark Whispers',         zh: '黑暗低語',     tier: 1, kind: 'pos', standard: true,  desc: '流言者在可能時必會選擇叛徒作為八卦對象。' },
  'Public Favour':         { id: 'Public Favour',         zh: '公眾偏愛',     tier: 1, kind: 'pos', standard: true,  desc: '每次破案額外恢復 +1 聲望（不受公眾動盪抵銷）。' },
  'Shot in the Dark':      { id: 'Shot in the Dark',      zh: '暗處開火',     tier: 1, kind: 'pos', standard: true,  desc: '每案首次逮捕「未調查」的邪惡角色時，恢復 +1 聲望。' },
  'Visible Justice':       { id: 'Visible Justice',       zh: '可見的正義',   tier: 1, kind: 'pos', standard: true,  desc: '聲望處於糟糕狀態時，逮捕叛徒可恢復 +1 聲望。' },
  'Swift Justice':         { id: 'Swift Justice',         zh: '疾速正義',     tier: 1, kind: 'pos', standard: true,  desc: '在 12 小時內（含）破案時，恢復 +1 聲望。' },
  'Deadly Aim':            { id: 'Deadly Aim',            zh: '致命瞄準',     tier: 1, kind: 'pos', standard: true,  desc: '職業殺手現在只會擊殺善良角色。' },

  // ===== Negative / Rule-Altering Quirks (T1–T9, IDs 10000+) =====
  'Jealousy':              { id: 'Jealousy',              zh: '嫉妒',         tier: 1, kind: 'neg', standard: true,  desc: '若風流人士在場，浪漫主義者轉化為邪惡陣營。' },
  'Misty Streets':         { id: 'Misty Streets',         zh: '迷霧街區',     tier: 1, kind: 'neg', standard: true,  desc: '每個案件開局隨機有 1 名角色處於模糊狀態。' },
  'Hidden Smirk':          { id: 'Hidden Smirk',          zh: '隱匿奸笑',     tier: 1, kind: 'neg', standard: true,  desc: '惡棍改為說謊並假扮成一個嫌疑角色。' },
  'Radio Interference':    { id: 'Radio Interference',    zh: '無線電干擾',   tier: 1, kind: 'neg', standard: true,  desc: '陣營比例欄中一個類別錯誤 -1，另一個類別錯誤 +1。' },
  'Medical Breakthrough':  { id: 'Medical Breakthrough',  zh: '醫學突破',     tier: 1, kind: 'neg', standard: true,  desc: '外科醫生未說謊且未受污染時，第 12 小時必定殺人。' },
  'Paranoia':              { id: 'Paranoia',              zh: '偏執狂',       tier: 1, kind: 'neg', standard: true,  desc: '誠實的懷疑論者除非你的聲望為「優秀」，否則拒絕提供資訊。' },
  'Dirty Cop':             { id: 'Dirty Cop',             zh: '黑警',         tier: 1, kind: 'neg', standard: true,  desc: '若搭檔周圍（八方向）存在邪惡角色，搭檔會被污染。' },
  'Unholy Land':           { id: 'Unholy Land',           zh: '褻瀆之地',     tier: 1, kind: 'neg', standard: false, desc: '牧師改為說謊並假扮成懷疑論者。' },
  'Shrink':                { id: 'Shrink',                zh: '心理醫生',     tier: 1, kind: 'neg', standard: false, desc: '治療師現在將攪局者也視為邪惡角色。' },
  'That Smile':            { id: 'That Smile',            zh: '別樣微笑',     tier: 1, kind: 'neg', standard: false, desc: '偶像改為污染周圍（八方向）所有老實人鄰居。' },
  'Faulty Clock':          { id: 'Faulty Clock',          zh: '故障時鐘',     tier: 1, kind: 'neg', standard: false, desc: '時鐘顯示的經過時間恆偏離真實時間 -2 至 +2 小時。' },

  'Insider Loyalty':       { id: 'Insider Loyalty',       zh: '內部忠誠',     tier: 2, kind: 'neg', standard: true,  desc: '誤捕非邊緣格子的善良角色時，額外多扣 1 點聲望。' },
  'Outsider Loyalty':      { id: 'Outsider Loyalty',      zh: '外部忠誠',     tier: 2, kind: 'neg', standard: true,  desc: '誤捕位於版圖邊緣的善良角色時，額外多扣 1 點聲望。' },

  'Broken Clock':          { id: 'Broken Clock',          zh: '破損時鐘',     tier: 3, kind: 'neg', standard: false, desc: '時鐘永遠錯誤地顯示為 0 小時（實際時間仍正常流逝）。' },
  'Broken Radio':          { id: 'Broken Radio',          zh: '破損無線電',   tier: 3, kind: 'neg', standard: false, desc: '陣營比例欄所有數值永遠錯誤顯示為 0。' },

  'Mortal Dread':          { id: 'Mortal Dread',          zh: '致命恐懼',     tier: 4, kind: 'neg', standard: false, desc: '每當有角色死亡時，若你的聲望不是「糟糕」，失去 1 點聲望。' },
  'Breach of Trust':       { id: 'Breach of Trust',       zh: '背信棄義',     tier: 4, kind: 'neg', standard: false, desc: '所有自證角色（牧師/鐘錶匠/目擊者/新聞工作者）不會出現在嫌疑名單中。' },

  'Haunted':               { id: 'Haunted',               zh: '陰魂不散',     tier: 5, kind: 'neg', standard: false, desc: '叛徒即使已經被逮捕或死亡，其被動能力依然持續生效！' },
  'Ticking Clock':         { id: 'Ticking Clock',         zh: '滴答作響的時鐘',tier: 5, kind: 'neg', standard: false, desc: '若到達第 24 小時仍未破案，立刻失去 4 點聲望！' },
  'Setup':                 { id: 'Setup',                 zh: '栽贓陷害',     tier: 5, kind: 'neg', standard: false, desc: '代罪羔羊現在會假扮成一個在場的老實人。' },

  'Silent Accomplice':     { id: 'Silent Accomplice',     zh: '沉默同伙',     tier: 6, kind: 'neg', standard: false, desc: '每案隨機 1 名老實人秘密轉化為邪惡陣營。' },
  'Evil Suspects':         { id: 'Evil Suspects',         zh: '邪惡嫌疑人',   tier: 6, kind: 'neg', standard: false, desc: '嫌疑名單開局僅顯示邪惡身份，隨著你調查角色逐步擴展。' },

  'Anti-authoritarianism': { id: 'Anti-authoritarianism', zh: '反權威主義',   tier: 7, kind: 'neg', standard: false, desc: '若開局聲望未達「優秀」(5-6)，最多 2 名老實人開局即被污染。' },
  'Bad Influences':        { id: 'Bad Influences',        zh: '惡劣影響',     tier: 8, kind: 'neg', standard: false, desc: '若在場至少有 2 名攪局者，其中 1 名秘密轉化為不在場爪牙（不反映於比例）。' },
  'Perfect Crime':         { id: 'Perfect Crime',         zh: '完美犯罪',     tier: 9, kind: 'neg', standard: false, desc: '嫌疑名單開局完全空白，僅隨你調查角色逐步揭露。' },
};

// Special persistent modifier: Public Unrest (公眾動盪)
const PUBLIC_UNREST_META = {
  id: 'Public Unrest',
  zh: '公眾動盪',
  desc: '街頭暴動蔓延！破案後不再自動恢復 1 點聲望（公眾偏愛、出版商等額外效果仍有效），且無法被移除。',
};

// Public Unrest trigger threshold: remaining cases before final case (inclusive)
// Exact OfficeLeadProgressionManager.getPublicUnrestProgress():
// Easy: never (0) | Standard: T7-T8=3, T9=4 | Challenge: T5-T6=3, T7=4, T8=5, T9=6
function getPublicUnrestThreshold(mode, tier) {
  if (mode === 'easy') return 0;
  if (mode === 'standard') {
    if (tier >= 9) return 4;
    if (tier >= 7) return 3;
    return 0;
  } else {
    if (tier >= 9) return 6;
    if (tier >= 8) return 5;
    if (tier >= 7) return 4;
    if (tier >= 5) return 3;
    return 0;
  }
}

// Steam OfficeLeadProgressionManager.createLead() starts all modes (Easy/Standard/Challenge) with 0 starting quirks.
function getChaosCount(mode, tier) {
  return 0;
}

const QUIRK_LIST = Object.values(QUIRKS);

// Exact mutual-exclusion pairs from CaseQuirkHelper.getQuirkVetos() + UnholyLand/BreachOfTrust.isValidForClue()
const QUIRK_MUTEX_PAIRS = [
  ['Faulty Clock', 'Broken Clock'],
  ['Perfect Crime', 'Evil Suspects'],
  ['Radio Interference', 'Broken Radio'],
  ['Unholy Land', 'Breach of Trust'],
];

// Quirks tied to specific roles: cannot be generated if any required role is pardoned (neverInPlay)
const QUIRK_ROLE_REQUIREMENTS = {
  'Good Intuition':       ['Partner'],
  'Dark Whispers':        ['Gossip'],
  'Deadly Aim':           ['Hitman'],
  'Jealousy':             ['Romantic', 'Casanova'],
  'Hidden Smirk':         ['Scoundrel'],
  'Medical Breakthrough': ['Surgeon'],
  'Paranoia':             ['Skeptic'],
  'Dirty Cop':            ['Partner'],
  'Unholy Land':          ['Priest'],
  'Shrink':               ['Therapist'],
  'That Smile':           ['Idol'],
  'Setup':                ['Fall Guy'],
};

function isQuirkMutexBlocked(activeQuirks, candidateId) {
  for (const [a, b] of QUIRK_MUTEX_PAIRS) {
    if (candidateId === a && activeQuirks.includes(b)) return true;
    if (candidateId === b && activeQuirks.includes(a)) return true;
  }
  return false;
}

function isQuirkRoleBlocked(neverInPlay, candidateId) {
  const reqs = QUIRK_ROLE_REQUIREMENTS[candidateId];
  if (!reqs) return false;
  return reqs.some(r => neverInPlay.includes(r));
}

const TIER_INFO = [
  { tier: 1, title: 'T1 · 初出茅廬', sub: '基礎41角色 · 3×3起手' },
  { tier: 2, title: 'T2 · 封鎖門扉', sub: '解鎖門鎖系4角色 · 內外忠誠' },
  { tier: 3, title: 'T3 · 頭目陰影', sub: '解鎖頭目/傳教士/小孩子 · 破損儀表' },
  { tier: 4, title: 'T4 · 犯罪現場', sub: '解鎖現場系5角色 · 致命恐懼/背信' },
  { tier: 5, title: 'T5 · 雙面臥底', sub: '解鎖黑白警/刺客/扼殺者 · 陰魂/滴答時鐘' },
  { tier: 6, title: 'T6 · 招募擾頻', sub: '解鎖招募/擾頻/鋸骨醫/圖書 · 沉默同伙' },
  { tier: 7, title: 'T7 · 鐘樓驚魂', sub: '解鎖鐘樓系6角色 · 反權威主義' },
  { tier: 8, title: 'T8 · 頭條煙霧', sub: '解鎖菸鬼/出版商/記者 · 惡劣影響' },
  { tier: 9, title: 'T9 · 完美犯罪', sub: '解鎖攔截/政客/魅惑/製表 · 完美犯罪' },
];


// ============================================================
// DUPERY: THE OFFICE — Role speech templates (37 roles)
// Legacy localStorage overrides are read-only.
// ============================================================

const SPEECH_STORAGE_KEY = 'dupery_office_v1_custom_speech';

/* __SPEECH_CATALOG_START__ */
const SPEECH_CATALOG = [
  {
    roleId: "Romantic",
    items: [
      { key: "romantic.love", label: "指向戀人", vars: ["addr"], def: "我愛 #{addr}！", sample: {"addr":4} },
      { key: "romantic.runaway", label: "戀人被風流人士帶走", vars: [], def: "我的愛人跟別人私奔了？！", sample: {} },
      { key: "romantic.self", label: "無合法戀人目標", vars: [], def: "我愛我自己！", sample: {} },
    ],
  },
  {
    roleId: "Priest",
    items: [
      { key: "priest.truth", label: "誠實發言", vars: [], def: "我是牧師。", sample: {} },
      { key: "priest.lies", label: "說謊／被污染台詞（每行一句，隨機抽選）", vars: [], multiline: true, def: "我可能是牧師。\n我是個修士。\n我感覺不太好……\n我是個好牧師嗎？\n我是個神聖的牧師嗎？\n你是來祈禱的嗎？\n我曾經是牧師。\n我會成為牧師。", sample: {} },
    ],
  },
  {
    roleId: "Tailor",
    items: [
      { key: "tailor.same", label: "兩名角色同陣營", vars: ["a","b"], def: "#{a} 與 #{b} 陣營相同。", sample: {"a":2,"b":5} },
      { key: "tailor.diff", label: "兩名角色不同陣營", vars: ["a","b"], def: "#{a} 與 #{b} 陣營不同。", sample: {"a":2,"b":5} },
    ],
  },
  {
    roleId: "Vigilante",
    items: [
      { key: "vigilante.hit", label: "成功擊殺邪惡", vars: ["addr"], def: "正義降臨在 #{addr} 身上。", sample: {"addr":6} },
      { key: "vigilante.miss", label: "打偏／目標善良／說謊", vars: ["addr"], def: "*我沒打中 #{addr}*", sample: {"addr":6} },
    ],
  },
  {
    roleId: "Empath",
    items: [
      { key: "empath.committed", label: "目標堅定", vars: ["addr"], def: "#{addr} 意志堅定！", sample: {"addr":3} },
      { key: "empath.confused", label: "目標困惑", vars: ["addr"], def: "#{addr} 意志動搖！", sample: {"addr":3} },
    ],
  },
  {
    roleId: "Weatherman",
    items: [
      { key: "weatherman.normal", label: "正常預報（3門牌）", vars: ["list"], def: "今日天氣預報！{list}。", sample: {"list":"#2，#5，#9"} },
      { key: "weatherman.nomed", label: "場上無攪局者時", vars: ["list"], def: "今日天氣預報！沒有攪局者！{list}。", sample: {"list":"#2，#9"} },
    ],
  },
  {
    roleId: "Partner",
    items: [
      { key: "partner.clue", label: "公布未調查角色身份", vars: ["addr","role"], def: "#{addr} 是{role}", sample: {"addr":7,"role":"獵犬"} },
      { key: "partner.allDone", label: "所有角色均已調查時", vars: [], def: "嗨，搭檔", sample: {} },
    ],
  },
  {
    roleId: "Mathematician",
    items: [
      { key: "mathematician.sum", label: "邪惡門牌總和", vars: ["n"], def: "我算出的數字是 {n}。", sample: {"n":14} },
    ],
  },
  {
    roleId: "Clock Maker",
    items: [
      { key: "clockmaker.ring", label: "鐘樓響鐘時段", vars: ["h1","h2"], def: "鐘樓將在 {h1} 時至 {h2} 時之間敲響", sample: {"h1":8,"h2":9} },
      { key: "clockmaker.none", label: "版圖無鐘樓時", vars: [], def: "這座小鎮沒有鐘樓。", sample: {} },
    ],
  },
  {
    roleId: "Blood Hound",
    items: [
      { key: "bloodhound.N", label: "最近邪惡在北方", vars: [], def: "*指向北方*", sample: {} },
      { key: "bloodhound.E", label: "最近邪惡在東方", vars: [], def: "*指向東方*", sample: {} },
      { key: "bloodhound.S", label: "最近邪惡在南方", vars: [], def: "*指向南方*", sample: {} },
      { key: "bloodhound.W", label: "最近邪惡在西方", vars: [], def: "*指向西方*", sample: {} },
      { key: "bloodhound.bark", label: "多個方向等距（大叫）", vars: [], def: "汪汪汪汪！", sample: {} },
      { key: "bloodhound.sniff", label: "同行同列無邪惡（嗅）", vars: [], def: "*嗅嗅*", sample: {} },
    ],
  },
  {
    roleId: "Reporter",
    items: [
      { key: "reporter.steps", label: "距離最近邪惡步數", vars: ["n"], def: "我離最近的邪惡身份只有 {n} 步之遙！", sample: {"n":2} },
      { key: "reporter.none", label: "未發現邪惡時", vars: [], def: "我沒發現邪惡身份。", sample: {} },
    ],
  },
  {
    roleId: "Skeptic",
    items: [
      { key: "skeptic.good", label: "公布目標為好人", vars: ["addr"], def: "#{addr} 是善良", sample: {"addr":4} },
      { key: "skeptic.evil", label: "公布目標為邪惡", vars: ["addr"], def: "#{addr} 是邪惡", sample: {"addr":4} },
      { key: "skeptic.refuse", label: "聲望不足拒絕發言", vars: [], def: "抱歉，你不值得信任。", sample: {} },
    ],
  },
  {
    roleId: "Private Eye",
    items: [
      { key: "privateeye.wait", label: "未滿 10 小時等待提示", vars: [], def: "", sample: {} },
      { key: "privateeye.clue", label: "第 10 小時指出爪牙", vars: ["addr"], def: "#{addr} 是一名爪牙。", sample: {"addr":8} },
      { key: "privateeye.none", label: "無未調查爪牙時", vars: [], def: "我什麼都沒發現。", sample: {} },
    ],
  },
  {
    roleId: "Doppelganger",
    items: [
      { key: "doppelganger.bad", label: "目標說謊／被污染（或自身說謊）", vars: [], def: "事情不太對勁。", sample: {} },
      { key: "doppelganger.copy", label: "成功複製目標外觀（官方靜默切換）", vars: ["addr","role"], def: "", sample: {"addr":3,"role":"裁縫"} },
    ],
  },
  {
    roleId: "Researcher",
    items: [
      { key: "researcher.study", label: "被調查時宣告研究類別", vars: ["cls"], def: "我會調查鎮上的{cls}。", sample: {"cls":"爪牙"} },
      { key: "researcher.yes", label: "技能判定：屬於該類別", vars: ["addr","cls"], def: "#{addr} 是{cls}。", sample: {"addr":5,"cls":"爪牙"} },
      { key: "researcher.no", label: "技能判定：不屬於該類別", vars: ["addr","cls"], def: "#{addr} 不是{cls}。", sample: {"addr":5,"cls":"爪牙"} },
    ],
  },
  {
    roleId: "Therapist",
    items: [
      { key: "therapist.count", label: "相鄰邪惡人數", vars: ["n"], def: "我有 {n} 名邪惡病人。", sample: {"n":2} },
    ],
  },
  {
    roleId: "Mailman",
    items: [
      { key: "mailman.clue", label: "在場與不在場身份", vars: ["roleA","roleB"], def: "{roleA}住在鎮上，我從沒聽說過{roleB}。", sample: {"roleA":"牧師","roleB":"跟蹤狂"} },
      { key: "mailman.none", label: "無可選角色時", vars: [], def: "今天的郵件似乎送完了。", sample: {} },
    ],
  },
  {
    roleId: "Gossip",
    items: [
      { key: "gossip.count", label: "某名邪惡周圍鄰居數", vars: ["n"], def: "我聽說鎮上有個奇怪的傢伙有 {n} 個鄰居。", sample: {"n":5} },
    ],
  },
  {
    roleId: "Broker",
    items: [
      { key: "broker.count", label: "犯罪現場周圍邪惡數", vars: ["n"], def: "犯罪現場附近有 {n} 名邪惡身份。", sample: {"n":1} },
    ],
  },
  {
    roleId: "Iconographer",
    items: [
      { key: "iconographer.count", label: "更近犯罪現場之非老實人門牌和", vars: ["n"], def: "我畫了 {n} 幅聖像", sample: {"n":11} },
    ],
  },
  {
    roleId: "Witness",
    items: [
      { key: "witness.steps", label: "距離犯罪現場步數", vars: ["n"], def: "犯罪現場離我 {n} 步……", sample: {"n":3} },
    ],
  },
  {
    roleId: "Artist",
    items: [
      { key: "artist.paint", label: "畫出邪惡假扮的身份", vars: ["role"], def: "我畫出了{role}。", sample: {"role":"牧師"} },
      { key: "artist.blank", label: "無合法目標（空白畫布）", vars: [], def: "我什麼都沒畫。", sample: {} },
    ],
  },
  {
    roleId: "Mythomaniac",
    items: [
      { key: "mythomaniac.copy", label: "變身為嫌疑名單的老實人（官方靜默切換）", vars: ["role"], def: "", sample: {"role":"記者"} },
    ],
  },
  {
    roleId: "Good Cop",
    items: [
      { key: "goodcop.friend", label: "好警察／壞警察發動技能", vars: ["addr"], def: "我和 #{addr} 成為了朋友！", sample: {"addr":4} },
    ],
  },
  {
    roleId: "Teacher",
    items: [
      { key: "teacher.count", label: "相鄰直行邪惡人數", vars: ["n"], def: "我有 {n} 名學生。", sample: {"n":2} },
    ],
  },
  {
    roleId: "Librarian",
    items: [
      { key: "librarian.read", label: "公布目標門牌（多門牌累加）", vars: ["list"], def: "我讀到了關於{list}的資料。", sample: {"list":"#7, #3"} },
    ],
  },
  {
    roleId: "Gentleman",
    items: [
      { key: "gentleman.wait", label: "等待鐘響提示（官方開局即顯示無需服務）", vars: [], def: "", sample: {} },
      { key: "gentleman.restore", label: "鐘響恢復鄰居技能（多門牌累加）", vars: ["list"], def: "{list} 的居民善用了我的服務。", sample: {"list":"#3"} },
      { key: "gentleman.none", label: "無可恢復目標時", vars: [], def: "抱歉，看來此時沒人需要服務。", sample: {} },
    ],
  },
  {
    roleId: "Gargoyle",
    items: [
      { key: "gargoyle.wait", label: "等待鐘響提示（官方鐘響前靜默）", vars: [], def: "", sample: {} },
      { key: "gargoyle.see", label: "鐘響看見邪惡身份", vars: ["role"], def: "我……看見了……{role}", sample: {"role":"下毒者"} },
      { key: "gargoyle.none", label: "已無剩餘邪惡可報", vars: [], def: "沒有其他……邪惡身份……", sample: {} },
    ],
  },
  {
    roleId: "Alerter",
    items: [
      { key: "alerter.count", label: "地點相鄰邪惡數", vars: ["loc","n"], def: "有 {n} 個邪惡身份與{loc}相鄰。", sample: {"loc":"犯罪現場","n":1} },
    ],
  },
  {
    roleId: "Journalist",
    items: [
      { key: "journalist.rep", label: "公布聲望評價", vars: ["rep"], def: "人們覺得你的聲望{rep}。", sample: {"rep":"優秀"} },
    ],
  },
  {
    roleId: "Publisher",
    items: [
      { key: "publisher.client", label: "指定保護客戶門牌", vars: ["addr"], def: "請不要打擾 #{addr}！", sample: {"addr":9} },
      { key: "publisher.none", label: "無可指定客戶時", vars: [], def: "我沒有客戶。", sample: {} },
    ],
  },
  {
    roleId: "Politician",
    items: [
      { key: "politician.good", label: "三人中多數為好人", vars: ["list"], def: "{list}中，善良居多。", sample: {"list":"#1、#4、#7"} },
      { key: "politician.evil", label: "三人中多數為邪惡", vars: ["list"], def: "{list}中，邪惡居多。", sample: {"list":"#1、#4、#7"} },
    ],
  },
  {
    roleId: "Bounty Hunter",
    items: [
      { key: "bountyhunter.pair", label: "公布兩個候選門牌", vars: ["a","b"], def: "我的目標是 #{a} 或 #{b}。", sample: {"a":3,"b":8} },
      { key: "bountyhunter.none", label: "無目標時", vars: [], def: "我來晚了，我沒有目標。", sample: {} },
    ],
  },
  {
    roleId: "Stalker",
    items: [
      { key: "stalker.copy", label: "複製鄰居外觀（官方靜默切換）", vars: ["addr","role"], def: "", sample: {"addr":5,"role":"記者"} },
    ],
  },
  {
    roleId: "Plant",
    items: [
      { key: "plant.reveal", label: "第 18 小時顯露真身", vars: ["role"], def: "我之前偽裝成了{role}！", sample: {"role":"牧師"} },
      { key: "plant.none", label: "無邪惡偽裝目標時", vars: [], def: "我沒能找到目標！", sample: {} },
    ],
  },
  {
    roleId: "Belfry",
    items: [
      { key: "belfry.ring", label: "被調查敲鐘發言", vars: [], def: "當——當——當——當！", sample: {} },
    ],
  },
  {
    roleId: "Milkman",
    items: [
      { key: "milkman.evilArrest", label: "覆盤真相：午夜轉為邪惡陣營（逮捕時不發言）", vars: [], def: "午夜降臨之時，我會展露邪惡之姿！", sample: {} },
    ],
  },
];
/* __SPEECH_CATALOG_END__ */

const SPEECH_DEFAULTS = {};
for (const entry of SPEECH_CATALOG) {
  for (const item of entry.items) {
    SPEECH_DEFAULTS[item.key] = item.def;
  }
}

let CUSTOM_SPEECH = loadCustomSpeech();

function loadCustomSpeech() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(SPEECH_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean = {};
    for (const k of Object.keys(parsed)) {
      if (SPEECH_DEFAULTS[k] !== undefined && typeof parsed[k] === 'string' && parsed[k].trim() !== '' && parsed[k] !== SPEECH_DEFAULTS[k]) {
        clean[k] = parsed[k];
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function getSpeechTemplate(key) {
  if (CUSTOM_SPEECH && typeof CUSTOM_SPEECH[key] === 'string' && CUSTOM_SPEECH[key].trim() !== '') {
    return CUSTOM_SPEECH[key];
  }
  return SPEECH_DEFAULTS[key] || '';
}

function fmtSpeech(key, vars = {}) {
  const tpl = getSpeechTemplate(key);
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));
}

function getPriestLiePool() {
  const raw = getSpeechTemplate('priest.lies');
  const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  return lines.length > 0 ? lines : SPEECH_DEFAULTS['priest.lies'].split('\n');
}

// ============================================================
// DUPERY: THE OFFICE — Core Deduction & Roguelite Engine
// Complete implementation of all 81 Office roles & 33 Quirks
// ============================================================

const PRIEST_LIES = [
  '我可能是牧師。',
  '我是個修士。',
  '我感覺不太好……',
  '我是個好牧師嗎？',
  '我是個神聖的牧師嗎？',
  '你是來祈禱的嗎？',
  '我曾經是牧師。',
  '我會成為牧師。',
];

function formatMultiAddr(addrs) {
  return (addrs || []).map(a => '#' + a).join(', ');
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function uniq(arr) {
  return [...new Set(arr)];
}
function getRoleZh(roleId) {
  return ROLES[roleId] ? ROLES[roleId].zh : roleId;
}
function getClassZh(cls) {
  return CLASS_META[cls] ? CLASS_META[cls].zh : cls;
}

// Exact Miraheze Obscure rule: replace characters except digits, #, *, and punctuation
function obscureText(str) {
  if (!str) return '';
  return str.replace(/[^0-9#*.,!?;:()\[\]\/\-–—\s。！？，、；：「」『』（）…·]/g, '▪');
}

// ============================================================
// Grid Geometry Helpers
// ============================================================
function getCoords(idx, size) {
  return { r: Math.floor(idx / size), c: idx % size };
}
function manhattan(idx1, idx2, size) {
  const a = getCoords(idx1, size);
  const b = getCoords(idx2, size);
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}
function isAdjacent(idx1, idx2, size) {
  return manhattan(idx1, idx2, size) === 1;
}
function isSurrounding(idx1, idx2, size) {
  if (idx1 === idx2) return false;
  const a = getCoords(idx1, size);
  const b = getCoords(idx2, size);
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1;
}
function isEdge(idx, size) {
  const { r, c } = getCoords(idx, size);
  return r === 0 || r === size - 1 || c === 0 || c === size - 1;
}
function getRoleTiles(state) {
  return state.board.filter(t => t.type === 'role');
}
function getTileByAddr(state, addr) {
  return state.board.find(t => t.type === 'role' && t.addr === addr);
}
function getAdjacentRoles(state, idx) {
  return state.board.filter(t => t.type === 'role' && isAdjacent(idx, t.idx, state.size));
}
function getSurroundingRoles(state, idx) {
  return state.board.filter(t => t.type === 'role' && isSurrounding(idx, t.idx, state.size));
}
function getCrimeSceneIdx(state) {
  const loc = state.board.find(t => t.type === 'location' && t.locType === 'Crime Scene');
  return loc ? loc.idx : -1;
}
function getClockTowerIdx(state) {
  const loc = state.board.find(t => t.type === 'location' && t.locType === 'Clock Tower');
  return loc ? loc.idx : -1;
}
function hasQuirk(state, qid) {
  return state.quirks.includes(qid);
}

// ============================================================
// Active Role / Traitor & Perception Helpers
// ============================================================
function isTraitorActive(state, roleId) {
  const t = state.board.find(x => x.type === 'role' && x.realRole === roleId);
  if (!t) return false;
  if (hasQuirk(state, 'Haunted')) return true;
  return !t.dead && !t.arrested;
}
function isUnderlingActive(state, roleId) {
  const t = state.board.find(x => x.type === 'role' && x.realRole === roleId);
  if (!t) return false;
  return !t.dead && !t.arrested && !t.tainted;
}
function rawRepStatus(rep) {
  if (rep <= 2) return 'poor';
  if (rep <= 4) return 'good';
  return 'excellent';
}
function effectiveRepStatus(state) {
  if (isTraitorActive(state, 'Critic')) return 'poor';
  return rawRepStatus(state.rep);
}
function repStatusZh(st) {
  return st === 'excellent' ? '優秀' : st === 'good' ? '良好' : '糟糕';
}
function perceivedClass(tile) {
  if (tile.realRole === 'Fall Guy' && !tile.tainted) return 'Underling';
  return tile.realClass;
}
function perceivedAlignment(state, target, observerShownRole = null) {
  if (target.realRole === 'Fall Guy' && !target.tainted) return 'evil';
  if (observerShownRole === 'Therapist' && hasQuirk(state, 'Shrink') && perceivedClass(target) === 'Meddler') {
    return 'evil';
  }
  return target.alignment;
}
function isActingLying(tile) {
  return Boolean(tile.lies || tile.tainted || tile.appearanceTainted);
}
function countAliveUnarrestedTrueEvils(state) {
  return state.board.filter(t => t.type === 'role' && t.alignment === 'evil' && !t.dead && !t.arrested).length;
}
function isAbilityRoleId(roleId) {
  return Boolean(ROLES[roleId] && ROLES[roleId].ability);
}

// ============================================================
// Exact Office Generation Rules (from Assembly-CSharp.dll & sharedassets0.assets)
// ============================================================
const OFFICE_REGION_DATA = {
  regionId: 101,
  rolesInLead: 39,
  rolesFromSets: 22,
  forcedEndTraitorCases: 1,
  minRequired: { Innocent: 16, Meddler: 7, Underling: 7, Traitor: 4 },
};

const OFFICE_NON_POOL_QUIRKS = new Set(['Good Intuition']);

const BASE_LEAD_DIFFICULTY = {
  1: [0.20, 0.70],
  2: [0.22, 0.72],
  3: [0.24, 0.74],
  4: [0.26, 0.76],
  5: [0.28, 0.78],
  6: [0.30, 0.80],
  7: [0.31, 0.81],
  8: [0.32, 0.83],
  9: [0.33, 0.85],
};

const DIFFICULTY_MODE_OFFSET = {
  easy: -0.17,
  standard: 0.0,
  challenge: 0.15,
};

const BASE_LEAD_LENGTH_RANGE = {
  1: [6, 7],
  2: [6, 7],
  3: [6, 8],
  4: [6, 8],
  5: [6, 8],
  6: [6, 9],
  7: [7, 9],
  8: [7, 9],
  9: [8, 10],
};

// Exact ClassificationRatioGC / VisualClassificationRatioGC / InPlayClassificationRatioGC rules for Office roles
const ROLE_RATIO_CONSTRAINTS = {
  'Weatherman': { type: 'visual', cls: 'Meddler',   min: 1, disguise: 'NEVER_IGNORE' },
  'Sawbones':   { type: 'class',  cls: 'Underling', min: 2, disguise: 'IGNORE_WHEN_LYING' },
  'Scoundrel':  { type: 'class',  cls: 'Underling', min: 2, disguise: 'ALWAYS_IGNORE' },
  'Recruiter':  { type: 'inplay', cls: 'Meddler',   min: 1, disguise: 'ALWAYS_IGNORE' },
};

// Roles with RoleGenerationMarkers.INVESTIGATION_BLOCKER (4)
const INVESTIGATION_BLOCKER_ROLES = new Set(['Hermit', 'Fugitive', 'Wanderer', 'Landlord', 'Travel Agent']);

// Roles with RoleData.get_can_be_disguise() == false
const CANNOT_BE_DISGUISE_ROLES = new Set(['Fall Guy', 'Plant', 'Wannabe']);

function unityRoundToInt(x) {
  // Unity Mathf.RoundToInt uses round-half-to-even (banker's rounding)
  const f = Math.floor(x);
  const diff = x - f;
  if (Math.abs(diff - 0.5) < 1e-6) {
    return (f % 2 === 0) ? f : f + 1;
  }
  return Math.round(x);
}

function nextFloat(min, max) {
  return min + Math.random() * (max - min);
}

function getLeadLengthRange(mode, tier) {
  const t = Math.max(1, Math.min(9, tier));
  let [min, max] = BASE_LEAD_LENGTH_RANGE[t] || [6, 7];
  if (mode === 'easy' && t > 5) {
    max -= 1;
  } else if (mode === 'challenge') {
    min += 1;
    max += 1;
  }
  return [min, max];
}

function getStartingBoardSize(mode, tier) {
  if (mode === 'easy') return tier >= 7 ? 4 : 3;
  if (mode === 'challenge') return tier >= 3 ? 4 : 3;
  return tier >= 5 ? 4 : 3;
}

function getSizeIncreaseProgress(mode, tier) {
  if (mode === 'easy') return tier >= 5 ? 2 : 3;
  if (mode === 'challenge') return tier >= 2 ? 2 : 3;
  return tier >= 3 ? 2 : 3;
}

function getLeadDifficultyRange(mode, tier, applyJitter = true) {
  const t = Math.max(1, Math.min(9, tier));
  const [baseMin, baseMax] = BASE_LEAD_DIFFICULTY[t] || [0.20, 0.70];
  const off = DIFFICULTY_MODE_OFFSET[mode] ?? 0.0;
  const jitter = applyJitter ? nextFloat(-0.06, 0.06) : 0.0;
  let min = baseMin + off + jitter;
  let max = baseMax + off + jitter;
  if (min < 0.0) min = 0.0;
  if (max > 1.0) max = 1.0;
  else if (max < 0.70) max = 0.70;
  return { min, max };
}

function getCaseDifficulty01(run) {
  const range = (run.difficultyRange && typeof run.difficultyRange.min === 'number' && typeof run.difficultyRange.max === 'number')
    ? run.difficultyRange
    : getLeadDifficultyRange(run.mode || 'standard', run.tier || 1, false);
  const idx0 = Math.max(0, (run.caseIndex || 1) - 1);
  const denom = Math.max((run.casesTotal || 1) - 1, 1);
  const t = Math.min(1, idx0 / denom);
  return range.min + (range.max - range.min) * t;
}

// Mirrors RegionDataSO.createAvailableRoles()
function buildLeadRolePool(tier, primeRoles = []) {
  const unlockedSets = shuffle(getUnlockedSets(tier));
  const pool = new Set(primeRoles.filter(id => ROLES[id] && ROLES[id].tier <= tier));

  // Add sets until reaching rolesFromSets (22)
  for (const s of unlockedSets) {
    if (pool.size >= OFFICE_REGION_DATA.rolesFromSets) break;
    for (const id of s.roles) {
      if (ROLES[id] && ROLES[id].tier <= tier) pool.add(id);
    }
  }

  const unlockedAll = getUnlockedRoles(tier);
  // Ensure min_required per classification: I >= 16, M >= 7, U >= 7, T >= 4
  for (const cls of ['Innocent', 'Meddler', 'Underling', 'Traitor']) {
    const need = OFFICE_REGION_DATA.minRequired[cls] || 0;
    const avail = shuffle(unlockedAll.filter(id => ROLES[id].cls === cls && !pool.has(id)));
    let cur = [...pool].filter(id => ROLES[id].cls === cls).length;
    for (const id of avail) {
      if (cur >= need) break;
      pool.add(id);
      cur++;
    }
  }

  // Fill up to rolesInLead (39)
  const rest = shuffle(unlockedAll.filter(id => !pool.has(id)));
  for (const id of rest) {
    if (pool.size >= OFFICE_REGION_DATA.rolesInLead) break;
    pool.add(id);
  }
  return [...pool];
}

function createRatioBuilder(addrMin, addrMax) {
  return {
    addressSize: { min: addrMin, max: addrMax },
    Innocent:  { min: 1, max: 16, forced: -1 },
    Meddler:   { min: 0, max: 4,  forced: -1 },
    Underling: { min: 1, max: 4,  forced: -1 },
    Traitor:   { min: 0, max: 1,  forced: -1 },
  };
}

function builderSetMin(b, cls, val) {
  b[cls].min = Math.max(b[cls].min, val);
  b[cls].max = Math.max(b[cls].max, b[cls].min);
}

function builderSetForced(b, cls, val) {
  builderSetMin(b, cls, val);
  b[cls].max = val;
  b[cls].forced = val;
}

// Mirrors LeadBoardFactory.updateRatioBuilderFromForcedRoles()
function applyRatioBuilderConstraints(builder, forcedSuspected, forcedInPlay) {
  const ipCounts = { Innocent: 0, Meddler: 0, Underling: 0, Traitor: 0 };
  for (const id of forcedInPlay) {
    if (ROLES[id]) ipCounts[ROLES[id].cls]++;
  }
  builder.addressSize.min = Math.max(builder.addressSize.min, forcedInPlay.length);
  if (builder.addressSize.min > builder.addressSize.max) {
    builder.addressSize.max = builder.addressSize.min;
  }
  for (const cls of ['Innocent', 'Meddler', 'Underling', 'Traitor']) {
    if (ipCounts[cls] > 0) builderSetMin(builder, cls, ipCounts[cls]);
  }
  // Check GC constraints on forcedSuspected (_is_forced_ip = false)
  for (const id of forcedSuspected) {
    const gc = ROLE_RATIO_CONSTRAINTS[id];
    if (!gc) continue;
    if (gc.type === 'class' || gc.type === 'visual') {
      builderSetMin(builder, gc.cls, gc.min);
    }
  }
  // Check GC constraints on forcedInPlay (_is_forced_ip = true)
  for (const id of forcedInPlay) {
    const gc = ROLE_RATIO_CONSTRAINTS[id];
    if (!gc) continue;
    builderSetMin(builder, gc.cls, gc.min);
  }
  return builder;
}

// Mirrors CaseHelper.getWeightedClassification()
function getWeightedClassification(d, N, builder) {
  const dLo = Math.min(d, 0.5);
  const dHi = Math.max(d - 0.5, 0.0);
  return {
    Innocent: {
      base: Math.max(unityRoundToInt(N * (0.65 - dLo * 0.40 - dHi * 0.14)), builder.Innocent.min),
      weight: 0.70 - dLo * 0.26 - dHi * 0.30,
    },
    Meddler: {
      base: Math.max(unityRoundToInt(N * (dLo * 0.18 + dHi * 0.10)), builder.Meddler.min),
      weight: 0.10 + dLo * 0.20 + dHi * 0.08,
    },
    Underling: {
      base: Math.max(unityRoundToInt(N * (0.10 + d * 0.10)), builder.Underling.min, d > 0.20 ? 2 : 1),
      weight: 0.20 + d * 0.06,
    },
    Traitor: {
      base: Math.max(unityRoundToInt(N * (dHi * 0.12)), builder.Traitor.min),
      weight: dHi * 0.16,
    },
  };
}

// Mirrors CaseHelper.generateRatio()
function generateExactRatio(d, builder) {
  let addrMin = builder.addressSize.min;
  let addrMax = builder.addressSize.max;
  if (addrMax - addrMin > 2) {
    const avg = (addrMin + addrMax) / 2;
    if (d < 0.40) {
      addrMax = Math.ceil(avg);
    } else if (d < 0.70) {
      const t = (d - 0.40) / 0.30;
      addrMin += unityRoundToInt((avg - addrMin) * t);
      addrMax -= unityRoundToInt((addrMax - avg) * (1.0 - t));
    } else {
      addrMin = Math.floor(avg);
    }
  }
  if (addrMin > addrMax) addrMin = addrMax;
  const desiredAddresses = randInt(addrMin, addrMax);

  const classes = ['Innocent', 'Meddler', 'Underling', 'Traitor'];
  const ratio = {};
  for (const cls of classes) {
    if (builder[cls].forced !== -1) ratio[cls] = builder[cls].forced;
  }
  let total = Object.values(ratio).reduce((s, v) => s + v, 0);
  const unforced = classes.filter(c => !(c in ratio));
  if (unforced.length === 0) return { ratio, desiredAddresses: total };

  if (total >= desiredAddresses) {
    for (const c of unforced) ratio[c] = 0;
    if (!ratio.Underling) ratio.Underling = 1;
    return { ratio, desiredAddresses: Object.values(ratio).reduce((s, v) => s + v, 0) };
  }

  const weights = getWeightedClassification(d, desiredAddresses, builder);
  const baseSum = unforced.reduce((s, c) => s + weights[c].base, 0) + total;
  if (baseSum > builder.addressSize.max) {
    const excess = baseSum - builder.addressSize.max;
    if (weights.Innocent) {
      weights.Innocent.base -= excess;
      if (weights.Innocent.base < 3) return null;
    }
  }

  for (const c of unforced) {
    const val = Math.min(Math.max(0, weights[c].base), builder[c].max);
    ratio[c] = val;
    total += val;
  }

  const remaining = unforced
    .filter(c => ratio[c] < builder[c].max)
    .map(c => ({
      cls: c,
      score: unityRoundToInt((weights[c].weight * desiredAddresses - (ratio[c] || 0)) * 100),
    }));

  let guard = 0;
  while (total < desiredAddresses && guard++ < 40) {
    const otherAhead = ['Meddler', 'Underling', 'Traitor'].filter(c => (ratio[c] || 0) >= (ratio.Innocent || 0)).length;
    let choice = null;
    if (otherAhead > 1 && (ratio.Innocent || 0) < builder.Innocent.max) {
      choice = 'Innocent';
    } else {
      const positive = remaining.filter(x => x.score > 0);
      if (positive.length > 0) {
        choice = pickWeighted(positive.map(x => [x.cls, x.score]));
      } else if (remaining.length > 0) {
        choice = pick(remaining).cls;
      } else {
        break;
      }
    }
    ratio[choice] = (ratio[choice] || 0) + 1;
    total += 1;
    if (ratio[choice] >= builder[choice].max) {
      ratio[choice] = builder[choice].max;
      const idx = remaining.findIndex(x => x.cls === choice);
      if (idx >= 0) remaining.splice(idx, 1);
    }
  }

  return { ratio, desiredAddresses: total };
}

// Mirrors CaseCreation.SuspectListFactory.createSuspectListRatio()
function createExactSuspectListRatio(d, ratio, quirks) {
  const totalInPlay = (ratio.Innocent || 0) + (ratio.Meddler || 0) + (ratio.Underling || 0) + (ratio.Traitor || 0);
  const clampI = Math.max(2, Math.min(8, totalInPlay));
  const extraM = d <= 0.20 ? 0 : d <= 0.80 ? 1 : 2;
  const extraU = d <= 0.40 ? 0 : d <= 0.85 ? 1 : 2;
  const extraT = d <= 0.50 ? 0 : d <= 0.90 ? 1 : 2;
  const out = {
    Innocent:  (ratio.Innocent || 0) + clampI,
    Meddler:   (ratio.Meddler || 0) ? (ratio.Meddler + extraM) : 0,
    Underling: (ratio.Underling || 0) + extraU,
    Traitor:   (ratio.Traitor || 0) ? (ratio.Traitor + extraT) : 0,
  };
  // Quirks.BadInfluences.onSuspectRatio: adds +1 Underling to suspect list ratio
  if (quirks && quirks.includes('Bad Influences')) {
    out.Underling += 1;
  }
  return out;
}

// Mirrors CaseCreation.SuspectListFactory.createSuspectList()
function buildExactSuspectList(suspectRatio, inPlayRatio, poolByCls, forcedSuspected, quirks, size = 4) {
  const hasUnholy = quirks.includes('Unholy Land');
  const hasBreach = quirks.includes('Breach of Trust');
  const allowTraitor = (inPlayRatio.Traitor || 0) > 0;
  const list = [];
  const inSet = new Set();

  const tryAdd = (id, isForced = false) => {
    if (!id || !ROLES[id]) return false;
    if (inSet.has(id)) return true;
    if (hasBreach && ROLES[id].selfConfirm) return false;
    // Barkeep & Drunkard mutual exclusion
    if (id === 'Barkeep' && inSet.has('Drunkard')) return false;
    if (id === 'Drunkard' && inSet.has('Barkeep')) return false;
    // Doppelganger AvoidSuspectRoleGC(Accountant, Scrambler)
    if (id === 'Doppelganger' && (inSet.has('Accountant') || inSet.has('Scrambler'))) return false;
    if ((id === 'Accountant' || id === 'Scrambler') && inSet.has('Doppelganger')) return false;
    // Preacher requires Traitor; Cleanup Crew requires board >= 4x4 (in tight pools when d <= 0.40, avoid deadlocking Underling slots)
    if (!isForced && id === 'Preacher' && !allowTraitor) return false;
    if (!isForced && id === 'Cleanup Crew' && size <= 3) return false;
    const c = ROLES[id].cls;
    if (suspectRatio[c] <= 0) return false;
    list.push(id);
    inSet.add(id);
    // Unholy Land: adding Priest also adds Skeptic
    if (hasUnholy && id === 'Priest' && !inSet.has('Skeptic') && poolByCls.Innocent.includes('Skeptic')) {
      list.push('Skeptic');
      inSet.add('Skeptic');
    }
    return true;
  };

  // Step 1: forced_suspected FIRST (prime suspects + alwaysSuspected)
  // Skip Preacher when Traitor=0 and Cleanup Crew on 3x3 so tight d<=0.40 Underling slots don't deadlock.
  for (const id of forcedSuspected) {
    if (!ROLES[id]) continue;
    if (id === 'Preacher' && !allowTraitor) continue;
    if (id === 'Cleanup Crew' && size <= 3) continue;
    const c = ROLES[id].cls;
    if (suspectRatio[c] > 0) {
      tryAdd(id, true);
    }
  }

  // Step 2: fill in exact game order: Traitor(0), Underling(1), Meddler(1), Innocent(4)
  const fillOrder = [
    ['Traitor', 0],
    ['Underling', 1],
    ['Meddler', 1],
    ['Innocent', 4],
  ];
  for (const [cls, minExtra] of fillOrder) {
    const target = suspectRatio[cls] || 0;
    if (target === 0) continue;
    let cur = list.filter(id => ROLES[id].cls === cls).length;
    if (cur >= target) continue;
    const avail = shuffle(poolByCls[cls].filter(id => !inSet.has(id)));
    for (const id of avail) {
      if (cur >= target) break;
      if (tryAdd(id, false)) {
        cur = list.filter(x => ROLES[x].cls === cls).length;
      }
    }
    if (cur < Math.min(target, (inPlayRatio[cls] || 0) + minExtra)) return null;
  }

  return list;
}

// ============================================================
// Unlocked Pool & Lead Generation
// ============================================================
function getUnlockedRoles(tier) {
  return ROLE_LIST.filter(r => r.tier <= tier).map(r => r.id);
}
function getUnlockedQuirks(tier, mode) {
  // Exact RegionDataSO.getAvailableQuirks(tier): depends only on tier, never restricted by mode.
  return QUIRK_LIST.filter(q => {
    if (q.tier > tier) return false;
    if (OFFICE_NON_POOL_QUIRKS.has(q.id)) return false;
    return true;
  }).map(q => q.id);
}
function getUnlockedSets(tier) {
  return OFFICE_ROLE_SETS.filter(s => s.tier <= tier);
}

function pickWeighted(pairs) {
  // pairs: [[value, weight], ...]
  const total = pairs.reduce((s, p) => s + p[1], 0);
  if (total <= 0) return pairs[pairs.length - 1][0];
  let r = Math.random() * total;
  for (const [val, w] of pairs) {
    r -= w;
    if (r <= 0) return val;
  }
  return pairs[pairs.length - 1][0];
}

function pickCaseCount(mode, tier) {
  const [min, max] = getLeadLengthRange(mode, tier);
  return randInt(min, max);
}

function generateLeads(tier, mode) {
  const unlockedSets = getUnlockedSets(tier);
  const tierSets = unlockedSets.filter(s => s.tier === tier);
  const otherSets = unlockedSets.filter(s => s.tier < tier);

  // Choose 3 distinct sets, strongly featuring the newly unlocked tier set(s)!
  const chosenSets = [];
  if (tierSets.length > 0) {
    const shT = shuffle(tierSets);
    chosenSets.push(shT[0]);
    if (shT.length > 1) chosenSets.push(shT[1]);
  }
  const restPool = shuffle([...otherSets, ...tierSets.filter(s => !chosenSets.includes(s))]);
  for (const s of restPool) {
    if (chosenSets.length >= 3) break;
    if (!chosenSets.includes(s)) chosenSets.push(s);
  }

  const chaosCount = getChaosCount(mode, tier);
  const negQuirks = QUIRK_LIST.filter(q => q.kind === 'neg' && q.tier <= tier && !OFFICE_NON_POOL_QUIRKS.has(q.id)).map(q => q.id);
  const startSize = getStartingBoardSize(mode, tier);
  const sizeIncreaseAt = startSize < 4 ? getSizeIncreaseProgress(mode, tier) : 0;

  return chosenSets.map((set, idx) => {
    const casesTotal = pickCaseCount(mode, tier);
    const difficultyRange = getLeadDifficultyRange(mode, tier, true);
    const leadRoles = buildLeadRolePool(tier, set.roles);

    // Reign of Chaos (混亂統治) persistent negative quirks in Challenge Mode
    const chaosQuirks = [];
    if (chaosCount > 0) {
      // Prioritize high-tier negative quirks so Challenge Mode feels distinct
      const highNeg = shuffle(negQuirks.filter(q => QUIRKS[q].tier >= Math.max(1, tier - 2)));
      const allNeg = shuffle(negQuirks);
      const pool = uniq([...highNeg, ...allNeg]);
      for (const q of pool) {
        if (chaosQuirks.length >= chaosCount) break;
        if (isQuirkMutexBlocked(chaosQuirks, q)) continue;
        chaosQuirks.push(q);
      }
    }

    return {
      leadId: `lead_${Date.now()}_${idx}_${randInt(100,999)}`,
      setId: set.id,
      setNameZh: set.zh,
      setNameEn: set.en,
      setTier: set.tier,
      primeSuspects: set.roles.slice(),
      leadRoles,
      difficultyRange,
      startSize,
      sizeIncreaseAt,
      casesTotal,
      chaosQuirks,
      mode,
      tier,
    };
  });
}

function createRunFromLead(lead) {
  return {
    leadId: lead.leadId,
    mode: lead.mode,
    tier: lead.tier,
    setId: lead.setId,
    setNameZh: lead.setNameZh,
    setNameEn: lead.setNameEn,
    primeSuspects: lead.primeSuspects.slice(),
    leadRoles: Array.isArray(lead.leadRoles) ? lead.leadRoles.slice() : buildLeadRolePool(lead.tier, lead.primeSuspects),
    difficultyRange: lead.difficultyRange ? { ...lead.difficultyRange } : getLeadDifficultyRange(lead.mode, lead.tier, true),
    boardSize: lead.startSize,
    sizeIncreaseAt: lead.sizeIncreaseAt ?? (lead.startSize < 4 ? getSizeIncreaseProgress(lead.mode, lead.tier) : 0),
    casesTotal: lead.casesTotal,
    caseIndex: 1, // 1..casesTotal
    rep: 6,
    maxRep: 6,
    quirks: lead.chaosQuirks.slice(), // persistent quirks across cases
    chaosQuirks: lead.chaosQuirks.slice(), // marked as Reign of Chaos
    publicUnrest: false,
    alwaysInPlay: [],
    alwaysSuspected: [],
    neverInPlay: [],
    lastStampNotice: null,
    stampsHistory: lead.chaosQuirks.map(q => ({ type: 'chaos', quirk: q, label: `混亂統治：${QUIRKS[q].zh}` })),
    isQuickCase: false,
  };
}

// ============================================================
// Case Generator (Respects ALL Spatial & Role Constraints)
// ============================================================
function canPretendAs(roleId) {
  const r = ROLES[roleId];
  if (!r) return false;
  if (CANNOT_BE_DISGUISE_ROLES.has(roleId)) return false;
  if (r.cls === 'Underling' || r.cls === 'Traitor') return false;
  if (START_PRETEND_ROLES.includes(roleId)) return false;
  return true;
}

function generateCase(run) {
  const tier = run.tier;
  const mode = run.mode;
  // Exact board expansion from LeadProgressionManager.getSizeIncreaseProgress()
  const incAt = run.sizeIncreaseAt ?? getSizeIncreaseProgress(mode, tier);
  if (!run.isQuickCase && incAt > 0 && run.caseIndex > incAt && run.boardSize < 4) {
    run.boardSize = 4;
  }
  const size = run.boardSize;
  const isFinalCase = run.caseIndex >= run.casesTotal;
  const quirks = run.quirks.slice();
  const hasQ = q => quirks.includes(q);
  const difficulty01 = getCaseDifficulty01(run);

  // Use lead-specific role pool (RegionDataSO.createAvailableRoles), with legacy fallback
  const baseLeadRoles = (Array.isArray(run.leadRoles) && run.leadRoles.length > 0)
    ? run.leadRoles.filter(id => ROLES[id] && ROLES[id].tier <= tier)
    : getUnlockedRoles(tier);
  const unlocked = baseLeadRoles.filter(id => !run.neverInPlay.includes(id));
  const breach = hasQ('Breach of Trust');
  const poolByCls = {
    Innocent:  unlocked.filter(id => ROLES[id].cls === 'Innocent'  && !(breach && ROLES[id].selfConfirm)),
    Meddler:   unlocked.filter(id => ROLES[id].cls === 'Meddler'),
    Underling: unlocked.filter(id => ROLES[id].cls === 'Underling'),
    Traitor:   unlocked.filter(id => ROLES[id].cls === 'Traitor'),
  };

  // Exact forced traitor rule: forced on final case (forced_end_traitor_cases = 1) or if alwaysInPlay has a Traitor.
  // Otherwise Traitor presence is determined organically by CaseHelper.generateRatio() (starts naturally at d > 0.50).
  const forceTraitor = (isFinalCase && poolByCls.Traitor.length > 0)
    || run.alwaysInPlay.some(id => ROLES[id] && ROLES[id].cls === 'Traitor');

  // Prime suspects available for this case
  let activePrime = run.primeSuspects.filter(id =>
    unlocked.includes(id) && !(breach && ROLES[id].selfConfirm)
  );
  // Add alwaysSuspected roles
  let forcedSuspected = uniq([...activePrime, ...run.alwaysSuspected.filter(id => unlocked.includes(id) && !(breach && ROLES[id].selfConfirm))]);
  let forcedInPlay = run.alwaysInPlay.filter(id => unlocked.includes(id) && !(breach && ROLES[id].selfConfirm));
  // Barkeep & Drunkard are mutually exclusive in the suspect list
  const hasForcedBarkeepIn = forcedInPlay.includes('Barkeep');
  const hasForcedDrunkIn = forcedInPlay.includes('Drunkard');
  if (hasForcedBarkeepIn && hasForcedDrunkIn) {
    forcedInPlay = forcedInPlay.filter(id => id !== 'Drunkard');
    forcedSuspected = forcedSuspected.filter(id => id !== 'Drunkard');
  } else if (hasForcedBarkeepIn) {
    forcedSuspected = forcedSuspected.filter(id => id !== 'Drunkard');
  } else if (hasForcedDrunkIn) {
    forcedSuspected = forcedSuspected.filter(id => id !== 'Barkeep');
  } else if (forcedSuspected.includes('Barkeep') && forcedSuspected.includes('Drunkard')) {
    const dropId = forcedSuspected.indexOf('Barkeep') < forcedSuspected.indexOf('Drunkard') ? 'Drunkard' : 'Barkeep';
    forcedSuspected = forcedSuspected.filter(id => id !== dropId);
  }

  // Match LeadBoardFactory.createCase() retry budget (up to 99 attempts)
  let attempt = 0;
  while (attempt < 99) {
    attempt++;
    const result = tryBuildCase(run, size, tier, mode, isFinalCase, quirks, poolByCls, forcedSuspected, forcedInPlay, forceTraitor, difficulty01, false);
    if (result) return result;
  }
  // Fallback with relaxed constraints (looped so tight boards like 3x3 + Clock Tower always succeed)
  for (let rTry = 0; rTry < 25; rTry++) {
    const res = tryBuildCase(run, size, tier, mode, isFinalCase, quirks, poolByCls, [], [], forceTraitor, difficulty01, true);
    if (res) return res;
  }
  return null;
}

// Mirrors CaseCreation.LeadBoardFactory.createCase():
// 1) createRatio() using exact difficulty_01, forced roles & role ClassificationRatioGC
// 2) createSuspectList() using exact SuspectListFactory.createSuspectListRatio() & fill order
// 3) createInPlayList() picking in-play roles FROM suspectList matching ratio
// 4) positionRoles() checking spatial constraints & actual location tiles
function tryBuildCase(run, size, tier, mode, isFinalCase, quirks, poolByCls, forcedSuspected, forcedInPlay, forceTraitor, difficulty01, relaxed = false) {
  const hasQ = q => quirks.includes(q);
  const totalTiles = size * size;
  const d = (typeof difficulty01 === 'number') ? difficulty01 : getCaseDifficulty01(run);

  // 1. Exact Lead.get_case_address_size(): min = max(6, floor(w*h/2)), max = w*h - 1
  const baseAddrMin = Math.max(6, Math.floor(totalTiles / 2));
  const baseAddrMax = totalTiles - 1;
  const builder = createRatioBuilder(baseAddrMin, baseAddrMax);

  // Apply forcedInPlay + role ClassificationRatioGC / VisualClassificationRatioGC / InPlayClassificationRatioGC
  applyRatioBuilderConstraints(builder, forcedSuspected, forcedInPlay);

  // Account for forced location slots (Crime Scene = 1, Clock Tower if forced role requires it, Blood Trace if Cleanup Crew forced)
  const forcedLocations = new Set(['Crime Scene']);
  if (forcedInPlay.includes('Cleanup Crew')) forcedLocations.add('Blood Trace');
  if (forcedSuspected.some(id => CLOCK_TOWER_ROLES.includes(id))) forcedLocations.add('Clock Tower');
  const maxByLoc = totalTiles - Math.max(1, relaxed ? 2 : forcedLocations.size);
  builder.addressSize.max = Math.min(builder.addressSize.max, maxByLoc);
  if (builder.addressSize.min > builder.addressSize.max) {
    builder.addressSize.min = builder.addressSize.max;
  }

  // Final case (forced_end_traitor_cases = 1) or forced traitor in play -> setForced(TRAITOR, 1)
  if (forceTraitor && poolByCls.Traitor.length > 0) {
    builderSetForced(builder, 'Traitor', 1);
  }
  if (poolByCls.Traitor.length === 0) {
    builderSetForced(builder, 'Traitor', 0);
  }

  const ratioRes = generateExactRatio(d, builder);
  if (!ratioRes) return null;
  const targetRatio = ratioRes.ratio;
  const targetTotal = (targetRatio.Innocent || 0) + (targetRatio.Meddler || 0) + (targetRatio.Underling || 0) + (targetRatio.Traitor || 0);
  if (targetTotal < 4 || targetTotal + 1 > totalTiles) return null;

  // 2. Exact SuspectListFactory: retry up to 5 times per ratio (matching attemptLooped(..., 5))
  const suspectListRatio = createExactSuspectListRatio(d, targetRatio, quirks);
  let chosen = null;
  let suspectSet = null;
  let hasClockTower = false;
  let hasCleanup = false;
  let inPlayAll = [];

  for (let sTry = 0; sTry < 5; sTry++) {
    const builtSuspects = buildExactSuspectList(suspectListRatio, targetRatio, poolByCls, forcedSuspected, quirks, size);
    if (!builtSuspects) continue;

    const suspByCls = {
      Innocent:  builtSuspects.filter(id => ROLES[id].cls === 'Innocent'),
      Meddler:   builtSuspects.filter(id => ROLES[id].cls === 'Meddler'),
      Underling: builtSuspects.filter(id => ROLES[id].cls === 'Underling'),
      Traitor:   builtSuspects.filter(id => ROLES[id].cls === 'Traitor'),
    };

    // 3. Pick in-play list from suspectList up to 5 attempts per suspectList
    for (let ipTry = 0; ipTry < 5; ipTry++) {
      const cand = { Innocent: [], Meddler: [], Underling: [], Traitor: [] };
      const addRole = (id) => {
        if (!id || !ROLES[id] || !builtSuspects.includes(id)) return false;
        const c = ROLES[id].cls;
        if (cand[c].includes(id)) return true;
        if (cand[c].length >= (targetRatio[c] || 0)) return false;
        if (hasQ('Breach of Trust') && ROLES[id].selfConfirm) return false;
        if (ROLES[id].selfConfirm && cand.Innocent.some(x => ROLES[x].selfConfirm)) return false;
        if (id === 'Barkeep' && cand.Meddler.includes('Drunkard')) return false;
        if (id === 'Drunkard' && cand.Underling.includes('Barkeep')) return false;
        // Accountant <-> Scrambler AvoidInPlayRoleGC mutual exclusion
        if (id === 'Accountant' && cand.Traitor.includes('Scrambler')) return false;
        if (id === 'Scrambler' && cand.Underling.includes('Accountant')) return false;
        // Travel Agent AvoidInPlayRoleTypeGC(INVESTIGATION_BLOCKER)
        const candSoFar = [...cand.Innocent, ...cand.Meddler, ...cand.Underling, ...cand.Traitor];
        if (id === 'Travel Agent' && candSoFar.some(x => INVESTIGATION_BLOCKER_ROLES.has(x))) return false;
        if (INVESTIGATION_BLOCKER_ROLES.has(id) && cand.Underling.includes('Travel Agent')) return false;
        if (size === 3 && id === 'Cleanup Crew') return false;
        // Preacher SuspectRequireRoleGC(Traitor, wanted=2): needs >= 2 Traitors on suspectList (1 in-play + 1 not-in-play)
        if (id === 'Preacher' && ((targetRatio.Traitor || 0) === 0 || suspByCls.Traitor.length < 2)) return false;
        if (id === 'Sawbones' && (targetRatio.Underling || 0) < 2) return false;
        if (id === 'Scoundrel' && (targetRatio.Underling || 0) < 2) return false;
        if (id === 'Weatherman' && (targetRatio.Meddler || 0) < 1) return false;
        if (id === 'Recruiter' && (targetRatio.Meddler || 0) < 1) return false;
        cand[c].push(id);
        return true;
      };

      let ipOk = true;
      for (const id of forcedInPlay) {
        if (!addRole(id)) { ipOk = false; break; }
      }
      if (!ipOk) continue;

      // Enforce paired dependencies for already-added forced roles
      if (cand.Innocent.includes('Good Cop') && !cand.Underling.includes('Bad Cop')) {
        if (!addRole('Bad Cop')) continue;
      }
      if (cand.Underling.includes('Bad Cop') && !cand.Innocent.includes('Good Cop')) {
        if (!addRole('Good Cop')) continue;
      }
      if (cand.Underling.includes('Casanova') && !cand.Innocent.includes('Romantic')) {
        if (!addRole('Romantic')) continue;
      }

      const fillFromSusp = (cls) => {
        const target = targetRatio[cls] || 0;
        const avail = shuffle(suspByCls[cls].filter(id => !cand[cls].includes(id)));
        for (const id of avail) {
          if (cand[cls].length >= target) break;
          if (id === 'Casanova' && !cand.Innocent.includes('Romantic')) continue;
          if (id === 'Bad Cop' && !cand.Innocent.includes('Good Cop')) continue;
          if (id === 'Good Cop' && (cand.Underling.includes('Bad Cop') ? false : (!suspByCls.Underling.includes('Bad Cop') || cand.Underling.length >= (targetRatio.Underling || 0)))) continue;
          if (addRole(id) && id === 'Good Cop') {
            if (!addRole('Bad Cop')) {
              cand.Innocent = cand.Innocent.filter(x => x !== 'Good Cop');
            }
          }
        }
      };

      fillFromSusp('Traitor');
      fillFromSusp('Underling');
      fillFromSusp('Meddler');
      fillFromSusp('Innocent');

      if (
        cand.Innocent.length !== (targetRatio.Innocent || 0) ||
        cand.Meddler.length !== (targetRatio.Meddler || 0) ||
        cand.Underling.length !== (targetRatio.Underling || 0) ||
        cand.Traitor.length !== (targetRatio.Traitor || 0)
      ) continue;

      // Verify Sawbones / Scoundrel / Weatherman / Recruiter constraints
      if (cand.Meddler.includes('Sawbones') && cand.Underling.length < 2) continue;
      if (cand.Underling.includes('Scoundrel') && cand.Underling.length < 2) continue;
      if (cand.Innocent.includes('Weatherman') && cand.Meddler.length < 1) continue;
      if (cand.Traitor.includes('Recruiter') && cand.Meddler.length < 1) continue;

      // Ensure at least 1 ability Innocent if Gentleman / Interceptor / Doppelganger is in play
      const needAb = cand.Innocent.includes('Gentleman') || cand.Traitor.includes('Interceptor') || cand.Innocent.includes('Doppelganger');
      if (needAb && !cand.Innocent.some(id => ROLES[id].ability && id !== 'Doppelganger')) continue;

      // InPlayRequireRoleGC(HAS_ABILITY, 1): Accountant, Scrambler, Charmer, Watchmaker require >= 1 ability role in play
      const candAll = [...cand.Innocent, ...cand.Meddler, ...cand.Underling, ...cand.Traitor];
      const needAnyAb = cand.Underling.includes('Accountant') || cand.Traitor.includes('Scrambler') || cand.Underling.includes('Charmer') || cand.Underling.includes('Watchmaker');
      if (needAnyAb && !candAll.some(id => ROLES[id].ability)) continue;

      // Ensure at least 1 suspected ability role if Strangler or Watchmaker is in play
      if ((cand.Underling.includes('Strangler') || cand.Underling.includes('Watchmaker')) &&
          !builtSuspects.some(id => ROLES[id].ability && canPretendAs(id))) continue;

      const candCleanup = cand.Underling.includes('Cleanup Crew');
      const candClock = builtSuspects.some(id => CLOCK_TOWER_ROLES.includes(id));
      const candLocCount = 1 + (candCleanup ? 1 : 0) + (candClock ? 1 : 0);
      if (candAll.length + candLocCount > totalTiles) continue;

      chosen = cand;
      suspectSet = new Set(builtSuspects);
      hasCleanup = candCleanup;
      hasClockTower = candClock;
      inPlayAll = candAll;
      break;
    }
    if (chosen) break;
  }

  if (!chosen || !suspectSet) return null;
  const locCount = 1 + (hasCleanup ? 1 : 0) + (hasClockTower ? 1 : 0);
  const actualEmptyCount = totalTiles - locCount - inPlayAll.length;
  if (actualEmptyCount < 0) return null;

  // 2. Place Locations, Empty Tiles & Roles on the grid satisfying ALL spatial constraints!
  const boardLayout = placeBoardEntities(size, inPlayAll, hasClockTower, hasCleanup, hasQ('Evil Gaze'), relaxed, actualEmptyCount);
  if (!boardLayout) return null;

  // Build tile objects and assign sequential addresses 1..K ONLY to role tiles
  let addrCounter = 1;
  const board = boardLayout.map((item, idx) => {
    if (item.type === 'empty') {
      return { idx, type: 'empty' };
    }
    if (item.type === 'location') {
      return {
        idx,
        type: 'location',
        locType: item.locType, // 'Crime Scene' | 'Clock Tower' | 'Blood Trace'
        shownLocType: (item.locType === 'Crime Scene' && hasCleanup) ? 'Blood Trace' : item.locType,
        timeMark: null,
      };
    }
    const r = ROLES[item.roleId];
    return {
      idx,
      type: 'role',
      addr: addrCounter++,
      realRole: item.roleId,
      realClass: r.cls,
      alignment: CLASS_META[r.cls].defaultAlign, // may be flipped by Kingpin/Recruiter/Jealousy/SilentAccomplice/Milkman/Cop
      origRole: item.roleId, // before Barkeep / Bad Influences transform
      transformedFrom: null,
      lies: r.lies,
      tainted: false,
      appearanceTainted: false,
      shownRole: item.roleId, // overwritten if pretending
      pretends: false,
      investigated: false,
      investigatedAt: null,
      revealed: false,
      fakeRevealRole: null,
      dead: false,
      arrested: false,
      obscured: false,
      attemptedLocked: false,
      abilityUsed: false,
      announcements: [], // array of { text, hour, refs: [addr...] }
      // Role-specific internal data
      meta: {},
      // User deduction pin
      pin: null, // null | 'good' | 'evil' | 'warn' | 'meddler'
      markLie: false, // independent purple underline mark ("謊")
      timeMark: null, // optional cyan numeric time mark (e.g. "10")
      note: '',
    };
  });

  // Record TRUE pre-transform ratio!
  const trueRatio = {
    Innocent:  chosen.Innocent.length,
    Meddler:   chosen.Meddler.length,
    Underling: chosen.Underling.length,
    Traitor:   chosen.Traitor.length,
  };

  // Create initial case state
  const state = {
    size,
    board,
    suspectList: [...suspectSet],
    visibleSuspects: [], // populated after setup (Perfect Crime / Evil Suspects)
    suspectMarks: {}, // roleId -> 0 | 1(cross) | 2(check) | 3(purple)
    quirks,
    publicUnrest: run.publicUnrest,
    rep: run.rep,
    maxRep: run.maxRep,
    time: 0,
    clockOffset: hasQ('Faulty Clock') ? pick([-2, -1, 1, 2]) : 0,
    hasClockTower,
    clockSchedule: [],
    rungHours: [],
    lastRingHour: -99,
    fearRings: 0,
    trueRatio,
    displayRatio: { ...trueRatio },
    suspectListRatio,
    difficulty01: d,
    judgeLocked: false,
    judgeTriggerOdds: 30,
    judgeCheckHour: 10,
    jinxObscureNext: false,
    jinxFired: false,
    maidTaintNext: false,
    shotInTheDarkUsed: false,
    status: 'playing', // 'playing' | 'won' | 'lost'
    revealAll: false,
    lossReason: '',
    winSummary: null,
    log: [],
    pendingAbility: null, // { actorIdx, targets: [], needed, targetType, ... }
    selectedIdx: null,
    confirmArrestIdx: null,
    barkeepDrunkardCreated: false,
    drawDataUrl: null,
    boardPins: [], // [{ id, x, y, color }]
  };

  // ============================================================
  // 3. PRE-CASE TRANSFORMATIONS (Quirks BEFORE Roles!)
  // ============================================================
  // 3a. Bad Influences: if >= 2 Meddlers in play, transform 1 Meddler into not-in-play Underling
  if (hasQ('Bad Influences')) {
    const meddlers = getRoleTiles(state).filter(t => t.realClass === 'Meddler');
    const notInPlayUnd = state.suspectList.filter(id => ROLES[id].cls === 'Underling' && !getRoleTiles(state).some(t => t.realRole === id));
    const safeUnd = notInPlayUnd.filter(id => !['Casanova', 'Bad Cop', 'Mole', 'Sniper', 'Cleanup Crew'].includes(id));
    if (meddlers.length >= 2 && safeUnd.length > 0) {
      const victim = pick(meddlers);
      const newUnd = pick(safeUnd);
      victim.transformedFrom = victim.realRole;
      victim.realRole = newUnd;
      victim.realClass = 'Underling';
      victim.alignment = 'evil';
      victim.lies = ROLES[newUnd].lies;
      victim.shownRole = newUnd;
    }
  }

  // 3b. Barkeep: transform 1 Innocent into Drunkard (NOT on ratio, NOT on suspect list!)
  const barkeepTile = getRoleTiles(state).find(t => t.realRole === 'Barkeep');
  if (barkeepTile && !getRoleTiles(state).some(t => t.realRole === 'Drunkard')) {
    const innocents = getRoleTiles(state).filter(t => t.realClass === 'Innocent' && t.realRole !== 'Romantic' && t.realRole !== 'Good Cop' && t.realRole !== 'Gentleman');
    if (innocents.length > 0) {
      const victim = pick(innocents);
      victim.transformedFrom = victim.realRole;
      victim.realRole = 'Drunkard';
      victim.realClass = 'Meddler';
      victim.alignment = 'good';
      victim.lies = true;
      victim.shownRole = 'Drunkard';
      victim.meta.barkeepCreated = true;
      barkeepTile.meta.barkeepTargetAddr = victim.addr;
      state.barkeepDrunkardCreated = true;
    }
  }

  // ============================================================
  // 4. PRE-CASE ALIGNMENT CHANGES & TAINTING
  // ============================================================
  const roleTiles = getRoleTiles(state);

  // Silent Accomplice: 1 Innocent becomes evil
  if (hasQ('Silent Accomplice')) {
    const innos = roleTiles.filter(t => t.realClass === 'Innocent' && t.alignment === 'good');
    if (innos.length > 0) {
      const t = pick(innos);
      t.alignment = 'evil';
      t.meta.turnedEvilBy = '沉默同伙';
    }
  }

  // Recruiter: All Meddlers become evil (EXCEPT Fall Guy!)
  const recruiterTile = roleTiles.find(t => t.realRole === 'Recruiter');
  if (recruiterTile) {
    const recAddrs = [];
    for (const t of roleTiles) {
      if (t.realClass === 'Meddler' && t.realRole !== 'Fall Guy') {
        t.alignment = 'evil';
        t.meta.turnedEvilBy = '招募者';
        recAddrs.push(t.addr);
      }
    }
    if (recAddrs.length) recruiterTile.meta.recruitedAddrs = recAddrs;
  }

  // Kingpin: 1 surrounding Innocent -> evil, 1 surrounding Innocent -> tainted
  const kingpinTile = roleTiles.find(t => t.realRole === 'Kingpin');
  if (kingpinTile) {
    const surInnos = getSurroundingRoles(state, kingpinTile.idx).filter(t => t.realClass === 'Innocent');
    if (surInnos.length > 0) {
      const ev = pick(surInnos);
      ev.alignment = 'evil';
      ev.meta.turnedEvilBy = '頭目';
      const ta = pick(surInnos);
      ta.tainted = true;
      ta.meta.taintedBy = '頭目';
      kingpinTile.meta.turnedAddrs = [ev.addr];
      kingpinTile.meta.taintedAddrs = [ta.addr];
      kingpinTile.meta.actionSummary = `策反 #${ev.addr}、污染 #${ta.addr}`;
    }
  }

  // Dirty Cop (before Jealousy per wiki Trivia!)
  if (hasQ('Dirty Cop')) {
    const partnerTile = roleTiles.find(t => t.realRole === 'Partner');
    if (partnerTile) {
      const sur = getSurroundingRoles(state, partnerTile.idx);
      if (sur.some(nb => perceivedAlignment(state, nb) === 'evil')) {
        partnerTile.tainted = true;
        partnerTile.meta.taintedBy = '黑警';
      }
    }
  }

  // Jealousy: real Romantic becomes evil if Casanova is in play
  if (hasQ('Jealousy') && roleTiles.some(t => t.realRole === 'Casanova')) {
    const rom = roleTiles.find(t => t.realRole === 'Romantic');
    if (rom) {
      rom.alignment = 'evil';
      rom.meta.turnedEvilBy = '嫉妒';
    }
  }

  // Anti-authoritarianism (raw rep < 5, NOT affected by Critic!)
  if (hasQ('Anti-authoritarianism') && state.rep < 5) {
    const innos = shuffle(roleTiles.filter(t => t.realClass === 'Innocent'));
    for (const t of innos.slice(0, 2)) {
      t.tainted = true;
      t.meta.taintedBy = '反權威主義';
    }
  }

  // Idol: taints adjacent Innocents (or ALL surrounding Innocents with That Smile)
  const idolTile = roleTiles.find(t => t.realRole === 'Idol');
  if (idolTile) {
    const nbs = hasQ('That Smile') ? getSurroundingRoles(state, idolTile.idx) : getAdjacentRoles(state, idolTile.idx);
    const addrs = [];
    for (const t of nbs) {
      if (t.realClass === 'Innocent') {
        t.tainted = true;
        t.meta.taintedBy = '偶像';
        addrs.push(t.addr);
      }
    }
    if (addrs.length) idolTile.meta.taintedAddrs = addrs;
  }

  // Interceptor: taints all ability Innocents in same row or column
  const interTile = roleTiles.find(t => t.realRole === 'Interceptor');
  if (interTile) {
    const ic = getCoords(interTile.idx, size);
    const addrs = [];
    for (const t of roleTiles) {
      if (t.realClass === 'Innocent' && ROLES[t.realRole].ability) {
        const tc = getCoords(t.idx, size);
        if (tc.r === ic.r || tc.c === ic.c) {
          t.tainted = true;
          t.meta.taintedBy = '擾頻者';
          addrs.push(t.addr);
        }
      }
    }
    if (addrs.length) interTile.meta.taintedAddrs = addrs;
  }

  // Poisoner: taints 1 random surrounding Innocent
  const poisonerTile = roleTiles.find(t => t.realRole === 'Poisoner');
  if (poisonerTile) {
    const surInnos = getSurroundingRoles(state, poisonerTile.idx).filter(t => t.realClass === 'Innocent');
    if (surInnos.length > 0) {
      const t = pick(surInnos);
      t.tainted = true;
      t.meta.taintedBy = '下毒者';
      poisonerTile.meta.taintedAddrs = [t.addr];
      poisonerTile.meta.actionSummary = `下毒污染了 #${t.addr}`;
    }
  }

  // Detractor: based on effective rep status at start
  const detractorTile = roleTiles.find(t => t.realRole === 'Detractor');
  if (detractorTile) {
    const repSt = effectiveRepStatus(state);
    if (repSt === 'excellent') {
      const nonAdj = roleTiles.filter(t => t.realClass === 'Innocent' && !isAdjacent(detractorTile.idx, t.idx, size));
      if (nonAdj.length > 0) {
        const t = pick(nonAdj);
        t.tainted = true;
        t.meta.taintedBy = '詆毀者';
        detractorTile.meta.taintedAddrs = [t.addr];
      }
    } else if (repSt === 'good') {
      const adj = getAdjacentRoles(state, detractorTile.idx).filter(t => t.realClass === 'Innocent');
      if (adj.length > 0) {
        const t = pick(adj);
        t.tainted = true;
        t.meta.taintedBy = '詆毀者';
        detractorTile.meta.taintedAddrs = [t.addr];
      }
    }
  }

  // Bounty Hunter: picks & taints 1 Innocent
  const bhTile = roleTiles.find(t => t.realRole === 'Bounty Hunter');
  if (bhTile && !isActingLying(bhTile)) {
    const innos = roleTiles.filter(t => t.realClass === 'Innocent');
    if (innos.length > 0) {
      const t = pick(innos);
      t.tainted = true;
      t.meta.taintedBy = '賞金獵人';
      bhTile.meta.bhTargetAddr = t.addr;
    }
  }

  // ============================================================
  // 5. PRE-CASE DISGUISES (PRETENDING)
  // ============================================================
  const inPlayRoleIds = roleTiles.map(t => t.realRole);
  const notInPlaySuspects = state.suspectList.filter(id => !inPlayRoleIds.includes(id));

  // Helper mirroring RoleData.checkForDisguises() + RoleGenerationConstraints.validateDisguise()
  const validateDisguiseCandidate = (tile, id, ignoreConstraints = false) => {
    if (!canPretendAs(id)) return false;
    if (ignoreConstraints) return true;
    const isLying = isActingLying(tile);
    // Gentleman: PositionRoleGC(Innocent + HAS_ABILITY, ADJACENT, NEVER_IGNORE)
    if (id === 'Gentleman') {
      const adj = getAdjacentRoles(state, tile.idx);
      if (!adj.some(nb => nb.realClass === 'Innocent' && ROLES[nb.realRole].ability)) return false;
    }
    // Weatherman: VisualClassificationRatioGC(Meddler, min=1, NEVER_IGNORE)
    if (id === 'Weatherman' && (state.trueRatio.Meddler || 0) < 1) return false;
    // Hermit / Stalker: PositionRoleGC(SURROUNDING, NEVER_IGNORE, wanted=1)
    if (id === 'Hermit' || id === 'Stalker') {
      if (getSurroundingRoles(state, tile.idx).length < 1) return false;
    }
    // Romantic: RomanticGC.validateDisguise() -> adjacent Innocent (+ surrounding Casanova if Casanova is in play)
    if (id === 'Romantic') {
      const adjInnos = getAdjacentRoles(state, tile.idx).filter(nb => nb.realClass === 'Innocent');
      if (adjInnos.length === 0) return false;
      const cas = roleTiles.find(x => x.realRole === 'Casanova');
      if (cas && !adjInnos.some(nb => isSurrounding(cas.idx, nb.idx, size))) return false;
    }
    // Doppelganger: InPlayRequireRoleGC(Innocent + HAS_ABILITY, NEVER_IGNORE)
    if (id === 'Doppelganger') {
      if (!roleTiles.some(nb => nb.idx !== tile.idx && nb.realClass === 'Innocent' && ROLES[nb.realRole].ability && nb.realRole !== 'Doppelganger')) return false;
    }
    // Sawbones: ClassificationRatioGC(Underling, min=2, IGNORE_WHEN_LYING)
    if (id === 'Sawbones' && !isLying && (state.trueRatio.Underling || 0) < 2) return false;
    return true;
  };
  const validDisguises = (tile, candidates) => {
    const strict = candidates.filter(id => validateDisguiseCandidate(tile, id, false));
    if (strict.length > 0) return strict;
    // Exact RoleData.checkForDisguises() fallback when all candidates are vetoed
    return candidates.filter(id => validateDisguiseCandidate(tile, id, true));
  };

  // Unholy Land: Priest lies and pretends to be Skeptic
  if (hasQ('Unholy Land')) {
    const priest = roleTiles.find(t => t.realRole === 'Priest');
    if (priest) {
      priest.lies = true;
      priest.pretends = true;
      priest.shownRole = 'Skeptic';
    }
  }

  // Setup: Fall Guy pretends to be an in-play Innocent
  if (hasQ('Setup')) {
    const fg = roleTiles.find(t => t.realRole === 'Fall Guy');
    if (fg) {
      const opts = validDisguises(fg, inPlayRoleIds.filter(id => ROLES[id].cls === 'Innocent'));
      if (opts.length > 0) {
        fg.pretends = true;
        fg.shownRole = pick(opts);
      }
    }
  }

  // Wannabe: reveals 1 random Underling and pretends to be a tainted version of it
  let wannabeRevealedTile = null;
  const wannabeTile = roleTiles.find(t => t.realRole === 'Wannabe');
  if (wannabeTile && !wannabeTile.tainted) {
    const unds = roleTiles.filter(t => t.realClass === 'Underling');
    if (unds.length > 0) {
      wannabeRevealedTile = pick(unds);
      wannabeRevealedTile.meta.revealedByWannabe = true;
      wannabeTile.pretends = true;
      wannabeTile.shownRole = wannabeRevealedTile.realRole;
      wannabeTile.appearanceTainted = true;
      wannabeTile.meta.wannabeTargetAddr = wannabeRevealedTile.addr;
    }
  }

  // Assign disguises for Underlings, Traitors, Meddlers (except Plant, resolved after!)
  for (const t of roleTiles) {
    if (t === wannabeTile) continue;
    if (t.realRole === 'Plant') continue;
    if (t === wannabeRevealedTile) {
      // Wannabe forced this Underling to show its real identity!
      t.pretends = false;
      t.shownRole = t.realRole;
      continue;
    }
    if (t.realRole === 'Scoundrel' && hasQ('Hidden Smirk')) {
      t.lies = true;
      const opts = validDisguises(t, state.suspectList);
      if (opts.length > 0) { t.pretends = true; t.shownRole = pick(opts); }
      continue;
    }
    const modeP = ROLES[t.realRole].pretends;
    if (!modeP) continue;

    let opts = [];
    if (modeP === 'Good Cop') {
      opts = ['Good Cop'];
    } else if (modeP === 'notInPlayGood') {
      opts = validDisguises(t, notInPlaySuspects.filter(id => CLASS_META[ROLES[id].cls].defaultAlign === 'good'));
    } else if (modeP === 'notInPlayInnocent') {
      opts = validDisguises(t, notInPlaySuspects.filter(id => ROLES[id].cls === 'Innocent'));
    } else if (modeP === 'inPlayInnocent') {
      opts = validDisguises(t, inPlayRoleIds.filter(id => ROLES[id].cls === 'Innocent'));
    } else if (modeP === 'inPlayGoodNoMilkman') {
      opts = validDisguises(t, inPlayRoleIds.filter(id => CLASS_META[ROLES[id].cls].defaultAlign === 'good' && id !== 'Milkman'));
    } else if (modeP === 'inPlay') {
      opts = validDisguises(t, inPlayRoleIds);
    } else if (modeP === 'notInPlay') {
      opts = validDisguises(t, notInPlaySuspects);
    } else if (modeP === 'suspectedAbility') {
      opts = validDisguises(t, state.suspectList.filter(id => ROLES[id].ability));
    } else if (modeP === 'suspected') {
      opts = validDisguises(t, state.suspectList);
    }
    if (opts.length === 0) {
      opts = validDisguises(t, state.suspectList);
    }
    if (opts.length > 0) {
      t.pretends = true;
      t.shownRole = pick(opts);
    }
  }

  // Plant: onDisguiseSet copies an evil disguiser's visual role with disguise.setTainted(true)
  const plantTile = roleTiles.find(t => t.realRole === 'Plant');
  if (plantTile) {
    const evilDisguises = uniq(roleTiles
      .filter(t => (t.realClass === 'Underling' || t.realClass === 'Traitor') && t.pretends)
      .map(t => t.shownRole));
    if (evilDisguises.length > 0) {
      plantTile.pretends = true;
      plantTile.shownRole = pick(evilDisguises);
      plantTile.appearanceTainted = true;
      plantTile.meta.plantDisguise = plantTile.shownRole;
    } else {
      plantTile.pretends = false;
      plantTile.shownRole = 'Plant';
      plantTile.meta.plantNoTargets = true;
    }
  }

  // Preacher: choose a not-in-play Traitor to reveal as on arrest
  const preacherTile = roleTiles.find(t => t.realRole === 'Preacher');
  if (preacherTile) {
    const notInPlayTraitors = state.suspectList.filter(id => ROLES[id].cls === 'Traitor' && !inPlayRoleIds.includes(id));
    if (notInPlayTraitors.length > 0) {
      preacherTile.meta.preacherFakeTraitor = pick(notInPlayTraitors);
    }
  }

  // ============================================================
  // 6. OBSCURING, LOCKS, CLOCK TOWER SCHEDULE, RATIO DISPLAY
  // ============================================================
  if (hasQ('Misty Streets')) {
    const t = pick(roleTiles);
    if (t) t.obscured = true;
  }
  const spectreTile = roleTiles.find(t => t.realRole === 'Spectre');
  if (spectreTile && !spectreTile.tainted) {
    const nonMed = roleTiles.filter(t => t.realClass !== 'Meddler');
    if (nonMed.length > 0) {
      const t = pick(nonMed);
      t.obscured = true;
      spectreTile.meta.obscuredAddr = t.addr;
    }
  }

  // Landlord: picks 1 surrounding neighbor to lock
  const landlordTile = roleTiles.find(t => t.realRole === 'Landlord');
  if (landlordTile && !landlordTile.tainted) {
    const sur = getSurroundingRoles(state, landlordTile.idx);
    if (sur.length > 0) {
      const target = pick(sur);
      landlordTile.meta.lockedAddr = target.addr;
    }
  }

  // Clock Tower schedule (ClockTower.ctor picks 1..23; Gentleman.onRoundStartAction moves ring <= 3 to 4..6)
  if (state.hasClockTower) {
    const hasFear = roleTiles.some(t => t.realRole === 'Fearmonger');
    const hasGent = roleTiles.some(t => t.realRole === 'Gentleman' || t.shownRole === 'Gentleman');
    if (hasFear) {
      state.clockSchedule = [6, 12, 18, 24, 30];
    } else {
      let firstRing = randInt(1, 23);
      if (hasGent && firstRing <= 3) firstRing = randInt(4, 6);
      state.clockSchedule = [firstRing];
    }
  }

  // Ratio display quirks (Broken Radio / Radio Interference)
  if (hasQ('Broken Radio')) {
    state.displayRatio = { Innocent: 0, Meddler: 0, Underling: 0, Traitor: 0 };
  } else if (hasQ('Radio Interference')) {
    // Exact Quirks.RadioInterference.onVisualRatioCreation(): ONLY picks among categories with count > 0
    const keys = ['Innocent', 'Meddler', 'Underling', 'Traitor'];
    const nonZero = shuffle(keys.filter(k => state.trueRatio[k] > 0));
    state.displayRatio = { ...state.trueRatio };
    if (nonZero.length >= 2) {
      state.displayRatio[nonZero[0]] += 1;
      state.displayRatio[nonZero[1]] -= 1;
    }
  }

  // Visible Suspect List (Perfect Crime / Evil Suspects)
  if (hasQ('Perfect Crime')) {
    state.visibleSuspects = [];
  } else if (hasQ('Evil Suspects')) {
    state.visibleSuspects = state.suspectList.filter(id => ROLES[id].cls === 'Underling' || ROLES[id].cls === 'Traitor');
  } else {
    state.visibleSuspects = state.suspectList.slice();
  }

  // Romantic: pre-select lover so Casanova constraint matches
  const romTile = roleTiles.find(t => t.realRole === 'Romantic');
  if (romTile) {
    const cas = roleTiles.find(t => t.realRole === 'Casanova');
    const adjInnos = getAdjacentRoles(state, romTile.idx).filter(t => t.realClass === 'Innocent');
    if (cas) {
      const both = adjInnos.filter(t => isSurrounding(cas.idx, t.idx, size));
      if (both.length > 0) romTile.meta.loverAddr = pick(both).addr;
      else if (adjInnos.length > 0) romTile.meta.loverAddr = pick(adjInnos).addr;
    } else if (adjInnos.length > 0) {
      romTile.meta.loverAddr = pick(adjInnos).addr;
    }
  }

  // ============================================================
  // 7. STARTING INVESTIGATED ROLES (Partner, Publisher, Gentleman)
  // ============================================================
  const startInvTiles = roleTiles.filter(t => ROLES[t.shownRole] && ROLES[t.shownRole].startInvestigated);
  for (const t of startInvTiles) {
    // Landlord CAN block starting-investigated roles (v0.5.51)!
    if (isLockedByLandlord(state, t)) continue;
    t.investigated = true;
    t.investigatedAt = 0;
    addVisibleSuspect(state, t);
    triggerInvestigateAnnouncement(state, t, true);
    // Sawbones pretending to be a starting-investigated role triggers kill at start (v1.0.11)!
    if (t.realRole === 'Sawbones' && !t.tainted && effectiveRepStatus(state) !== 'good') {
      triggerSawbonesKill(state, t);
    }
  }

  const emptyLog = actualEmptyCount > 0 ? ` · ${actualEmptyCount} 格空地` : ' · 全版滿員';
  addLog(state, `📁 第 ${run.caseIndex}/${run.casesTotal} 案展開調查（${size}×${size} · ${roleTiles.length} 名嫌疑人${emptyLog}）`, 'system');
  if (run.lastStampNotice) {
    addLog(state, `📩 局後選擇生效：${run.lastStampNotice}`, 'clock');
    run.lastStampNotice = null;
  }
  if (state.hasClockTower) {
    addLog(state, `🕰️ 鎮上佇立著一座鐘樓，時刻留意鐘聲。`, 'info');
  }

  return state;
}

// Spatial Placement Backtracker / Fast Randomized Constraint Solver
function placeBoardEntities(size, roleIds, hasClockTower, hasCleanup, evilGaze, relaxed, emptyCount = 0) {
  const total = size * size;
  const maxTries = relaxed ? 200 : 1200;

  const hasMole = roleIds.includes('Mole');
  const hasSniper = roleIds.includes('Sniper');
  const hasRomantic = roleIds.includes('Romantic');
  const hasCasanova = roleIds.includes('Casanova');
  const hasSK = roleIds.includes('Serial Killer');
  const hasIdol = roleIds.includes('Idol');
  const hasDetractor = roleIds.includes('Detractor');
  const hasKingpin = roleIds.includes('Kingpin');
  const hasHermit = roleIds.includes('Hermit');
  const hasStalker = roleIds.includes('Stalker');
  const hasGentleman = roleIds.includes('Gentleman');
  const hasInterceptor = roleIds.includes('Interceptor');

  const entities = [{ type: 'location', locType: 'Crime Scene' }];
  if (hasClockTower) entities.push({ type: 'location', locType: 'Clock Tower' });
  if (hasCleanup) entities.push({ type: 'location', locType: 'Blood Trace' });
  for (let e = 0; e < emptyCount; e++) entities.push({ type: 'empty' });
  for (const id of roleIds) entities.push({ type: 'role', roleId: id });
  if (entities.length !== total) return null;

  for (let t = 0; t < maxTries; t++) {
    const arr = shuffle(entities);
    const findLoc = lt => arr.findIndex(e => e.type === 'location' && e.locType === lt);
    const findRole = rid => arr.findIndex(e => e.type === 'role' && e.roleId === rid);

    const csIdx = findLoc('Crime Scene');
    const ctIdx = findLoc('Clock Tower');

    // Evil Gaze: >= 1 Underling or Traitor surrounding Crime Scene
    if (evilGaze) {
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && (ROLES[arr[i].roleId].cls === 'Underling' || ROLES[arr[i].roleId].cls === 'Traitor') && isSurrounding(csIdx, i, size)) {
          ok = true; break;
        }
      }
      if (!ok) continue;
    }

    // Mole: surrounding Crime Scene
    if (hasMole && !isSurrounding(csIdx, findRole('Mole'), size)) continue;

    // Sniper: adjacent to Clock Tower
    if (hasSniper && ctIdx >= 0 && !isAdjacent(ctIdx, findRole('Sniper'), size)) continue;

    // Romantic (+ Casanova)
    if (hasRomantic) {
      const rIdx = findRole('Romantic');
      const casIdx = hasCasanova ? findRole('Casanova') : -1;
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && ROLES[arr[i].roleId].cls === 'Innocent' && isAdjacent(rIdx, i, size)) {
          if (!hasCasanova || isSurrounding(casIdx, i, size)) { ok = true; break; }
        }
      }
      if (!ok) continue;
    }

    // Serial Killer: PositionRoleGC(INNOCENT, ADJACENT, wanted=1)
    if (hasSK) {
      const skIdx = findRole('Serial Killer');
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && ROLES[arr[i].roleId].cls === 'Innocent' && isAdjacent(skIdx, i, size)) {
          ok = true; break;
        }
      }
      if (!ok) continue;
    }

    // Idol: adjacent to >= 1 Innocent
    if (hasIdol) {
      const iIdx = findRole('Idol');
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && ROLES[arr[i].roleId].cls === 'Innocent' && isAdjacent(iIdx, i, size)) {
          ok = true; break;
        }
      }
      if (!ok) continue;
    }

    // Detractor: TWO PositionRoleGCs -> >= 1 adjacent Innocent AND >= 1 non-adjacent Innocent
    if (hasDetractor) {
      const dIdx = findRole('Detractor');
      let hasAdj = false, hasNonAdj = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && i !== dIdx && ROLES[arr[i].roleId].cls === 'Innocent') {
          if (isAdjacent(dIdx, i, size)) hasAdj = true;
          else hasNonAdj = true;
        }
      }
      if (!hasAdj || !hasNonAdj) continue;
    }

    // Kingpin: PositionRoleGC(INNOCENT, SURROUNDING, wanted=1)
    if (hasKingpin) {
      const kIdx = findRole('Kingpin');
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && ROLES[arr[i].roleId].cls === 'Innocent' && isSurrounding(kIdx, i, size)) {
          ok = true; break;
        }
      }
      if (!ok) continue;
    }

    // Hermit & Stalker: PositionRoleGC(SURROUNDING, NEVER_IGNORE, wanted=1)
    if (hasHermit) {
      const hIdx = findRole('Hermit');
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && i !== hIdx && isSurrounding(hIdx, i, size)) { ok = true; break; }
      }
      if (!ok) continue;
    }
    if (hasStalker) {
      const stIdx = findRole('Stalker');
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && i !== stIdx && isSurrounding(stIdx, i, size)) { ok = true; break; }
      }
      if (!ok) continue;
    }

    // Gentleman: adjacent to >= 1 Innocent with ability
    if (hasGentleman) {
      const gIdx = findRole('Gentleman');
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && ROLES[arr[i].roleId].cls === 'Innocent' && ROLES[arr[i].roleId].ability && isAdjacent(gIdx, i, size)) {
          ok = true; break;
        }
      }
      if (!ok) continue;
    }

    // Interceptor: >= 1 Innocent with ability in same row or column
    if (hasInterceptor) {
      const inIdx = findRole('Interceptor');
      const ic = getCoords(inIdx, size);
      let ok = false;
      for (let i = 0; i < total; i++) {
        if (arr[i].type === 'role' && ROLES[arr[i].roleId].cls === 'Innocent' && ROLES[arr[i].roleId].ability) {
          const tc = getCoords(i, size);
          if (tc.r === ic.r || tc.c === ic.c) { ok = true; break; }
        }
      }
      if (!ok) continue;
    }

    return arr;
  }
  return null;
}

// ============================================================
// Logging & Visible Suspect List Updates
// ============================================================
function addLog(state, text, kind = 'info') {
  state.log.unshift({ hour: state.time, text, kind });
  if (state.log.length > 80) state.log.pop();
}
function addVisibleSuspect(state, tile) {
  if (tile.obscured) return;
  const rId = tile.revealed ? (tile.fakeRevealRole || tile.realRole) : tile.shownRole;
  // Barkeep's secretly transformed Drunkard never enters the suspect list
  if (tile.revealed && !tile.fakeRevealRole && tile.meta?.barkeepCreated && rId === 'Drunkard') return;
  if (rId && !state.visibleSuspects.includes(rId)) {
    state.visibleSuspects.push(rId);
  }
}

// ============================================================
// Blocker Checks (Investigation Prevention)
// ============================================================
function isLockedByLandlord(state, tile) {
  const ll = getRoleTiles(state).find(t => t.realRole === 'Landlord' && !t.dead && !t.arrested && !t.tainted);
  return Boolean(ll && ll.meta.lockedAddr === tile.addr);
}
function isInvestigationBlocked(state, tile) {
  if (isLockedByLandlord(state, tile)) return '房東';
  // Travel Agent: blocks last uninvestigated alive unarrested role
  const ta = getRoleTiles(state).find(t => t.realRole === 'Travel Agent' && !t.dead && !t.arrested && !t.tainted);
  if (ta) {
    const uninv = getRoleTiles(state).filter(t => !t.investigated && !t.dead && !t.arrested);
    if (uninv.length === 1 && uninv[0].idx === tile.idx) return '旅行社代理';
  }
  // Fugitive
  if (tile.realRole === 'Fugitive' && !tile.tainted) return '逃犯';
  // Wanderer
  if (tile.realRole === 'Wanderer' && !isActingLying(tile)) return '漂泊旅人';
  // Hermit (real or pretending!)
  if (tile.shownRole === 'Hermit') {
    const sur = getSurroundingRoles(state, tile.idx);
    const hasInvEvil = sur.some(nb => nb.investigated && !nb.dead && !nb.arrested && perceivedAlignment(state, nb, 'Hermit') === 'evil');
    if (!isActingLying(tile) && hasInvEvil) return '隱士';
    if (isActingLying(tile) && !hasInvEvil) return '隱士';
  }
  return null;
}

// ============================================================
// Announcement Engine (ALL Announcement Roles + Truth Capture)
// ============================================================
function pushAnnouncement(tile, text, hour, refs = [], truthText = null, wasLie = false) {
  tile.announcements.push({ text, hour, refs, truthText: truthText || text, wasLie: Boolean(wasLie) });
}

// Compute what a tile's appearance (`shownRole`) would truthfully announce right now (if NOT lying/tainted)
function computeTruthfulSpeech(state, tile, roleOverride = null) {
  const role = roleOverride || tile.shownRole;
  const roles = getRoleTiles(state);
  const otherRoles = roles.filter(t => t.idx !== tile.idx);
  const size = state.size;

  if (role === 'Romantic') {
    const cas = roles.find(t => t.realRole === 'Casanova' && !t.tainted);
    if (cas) return fmtSpeech('romantic.runaway');
    const adjInnos = getAdjacentRoles(state, tile.idx).filter(t => perceivedClass(t) === 'Innocent');
    let target = tile.meta.loverAddr ? getTileByAddr(state, tile.meta.loverAddr) : null;
    if (!target || !adjInnos.includes(target)) target = adjInnos[0] || null;
    return target ? fmtSpeech('romantic.love', { addr: target.addr }) : fmtSpeech('romantic.self');
  }
  if (role === 'Priest') return fmtSpeech('priest.truth');
  if (role === 'Weatherman') {
    const innos = otherRoles.filter(t => perceivedClass(t) === 'Innocent');
    const meds = otherRoles.filter(t => perceivedClass(t) === 'Meddler');
    const evils = otherRoles.filter(t => perceivedClass(t) === 'Underling' || perceivedClass(t) === 'Traitor');
    const picks = [];
    if (innos.length) picks.push(pick(innos).addr);
    if (meds.length) picks.push(pick(meds).addr);
    if (evils.length) picks.push(pick(evils).addr);
    const listStr = shuffle(picks).map(a => '#' + a).join('，');
    return meds.length === 0
      ? fmtSpeech('weatherman.nomed', { list: listStr })
      : fmtSpeech('weatherman.normal', { list: listStr });
  }
  if (role === 'Partner') {
    const uninv = otherRoles.filter(t => !t.investigated && !t.dead && !t.arrested);
    if (uninv.length === 0) return fmtSpeech('partner.allDone');
    const target = pick(uninv);
    return fmtSpeech('partner.clue', { addr: target.addr, role: getRoleZh(target.realRole) });
  }
  if (role === 'Mathematician') {
    const sum = roles.filter(t => perceivedAlignment(state, t, 'Mathematician') === 'evil').reduce((a, b) => a + b.addr, 0);
    return fmtSpeech('mathematician.sum', { n: sum });
  }
  if (role === 'Clock Maker') {
    if (!state.hasClockTower) return fmtSpeech('clockmaker.none');
    const allRings = uniq([...state.clockSchedule, ...state.rungHours]);
    const h = allRings[0] || 6;
    return fmtSpeech('clockmaker.ring', { h1: h, h2: h + 1 });
  }
  if (role === 'Blood Hound') {
    const me = getCoords(tile.idx, size);
    const dirs = { N: 999, E: 999, S: 999, W: 999 };
    for (const o of otherRoles) {
      if (perceivedAlignment(state, o, 'Blood Hound') !== 'evil') continue;
      const oc = getCoords(o.idx, size);
      if (oc.c === me.c) {
        if (oc.r < me.r) dirs.N = Math.min(dirs.N, me.r - oc.r);
        if (oc.r > me.r) dirs.S = Math.min(dirs.S, oc.r - me.r);
      } else if (oc.r === me.r) {
        if (oc.c > me.c) dirs.E = Math.min(dirs.E, oc.c - me.c);
        if (oc.c < me.c) dirs.W = Math.min(dirs.W, me.c - oc.c);
      }
    }
    const minD = Math.min(dirs.N, dirs.E, dirs.S, dirs.W);
    let trueRes;
    if (minD === 999) trueRes = 'sniff';
    else {
      const mins = Object.keys(dirs).filter(k => dirs[k] === minD);
      trueRes = mins.length > 1 ? 'bark' : mins[0];
    }
    return fmtSpeech('bloodhound.' + trueRes);
  }
  if (role === 'Reporter') {
    const evils = otherRoles.filter(t => perceivedAlignment(state, t, 'Reporter') === 'evil');
    if (evils.length === 0) return fmtSpeech('reporter.none');
    const minStep = Math.min(...evils.map(e => manhattan(tile.idx, e.idx, size)));
    return fmtSpeech('reporter.steps', { n: minStep });
  }
  if (role === 'Skeptic') {
    const repSt = effectiveRepStatus(state);
    const needExcellent = hasQuirk(state, 'Paranoia');
    if (repSt === 'poor' || (needExcellent && repSt !== 'excellent')) return fmtSpeech('skeptic.refuse');
    const target = otherRoles[0];
    if (!target) return null;
    const isEvil = perceivedAlignment(state, target, 'Skeptic') === 'evil';
    return fmtSpeech(isEvil ? 'skeptic.evil' : 'skeptic.good', { addr: target.addr });
  }
  if (role === 'Private Eye') {
    const unds = otherRoles.filter(t => !t.investigated && !t.dead && !t.arrested && perceivedClass(t) === 'Underling');
    if (unds.length > 0) return fmtSpeech('privateeye.clue', { addr: unds[0].addr });
    const allUnds = otherRoles.filter(t => perceivedClass(t) === 'Underling');
    return allUnds.length > 0 ? `（第10小時若尚有未調查爪牙，例如 #${allUnds[0].addr}）` : fmtSpeech('privateeye.none');
  }
  if (role === 'Therapist') {
    const cnt = getAdjacentRoles(state, tile.idx).filter(nb => perceivedAlignment(state, nb, 'Therapist') === 'evil').length;
    return fmtSpeech('therapist.count', { n: cnt });
  }
  if (role === 'Mailman') {
    const inPlayNames = uniq(roles.map(r => r.realRole));
    const inPlayPool = uniq([...state.suspectList.filter(id => inPlayNames.includes(id)), ...roles.filter(r => r.meta.barkeepCreated).map(r => r.realRole)]);
    const notInPlayPool = state.suspectList.filter(id => !inPlayNames.includes(id));
    if (inPlayPool.length && notInPlayPool.length) {
      return fmtSpeech('mailman.clue', { roleA: getRoleZh(inPlayPool[0]), roleB: getRoleZh(notInPlayPool[0]) });
    }
    return fmtSpeech('mailman.none');
  }
  if (role === 'Gossip') {
    const evils = roles.filter(t => perceivedAlignment(state, t, 'Gossip') === 'evil');
    const counts = evils.map(e => ({ tile: e, n: getSurroundingRoles(state, e.idx).length }));
    if (counts.length === 0) return null;
    const tr = hasQuirk(state, 'Dark Whispers') ? counts.find(x => x.tile.realClass === 'Traitor') : null;
    const chosen = tr || counts[0];
    const allNums = uniq(counts.map(x => x.n)).sort((a, b) => a - b);
    return fmtSpeech('gossip.count', { n: tr ? chosen.n : allNums.join(' 或 ') });
  }
  if (role === 'Broker') {
    const csIdx = getCrimeSceneIdx(state);
    const cnt = getSurroundingRoles(state, csIdx).filter(nb => perceivedAlignment(state, nb, 'Broker') === 'evil').length;
    return fmtSpeech('broker.count', { n: cnt });
  }
  if (role === 'Iconographer') {
    const csIdx = getCrimeSceneIdx(state);
    const myDist = manhattan(tile.idx, csIdx, size);
    const sum = roles.filter(t => perceivedClass(t) !== 'Innocent' && manhattan(t.idx, csIdx, size) < myDist).reduce((a, b) => a + b.addr, 0);
    return fmtSpeech('iconographer.count', { n: sum });
  }
  if (role === 'Witness') {
    const csIdx = getCrimeSceneIdx(state);
    const dist = manhattan(tile.idx, csIdx, size);
    return fmtSpeech('witness.steps', { n: dist });
  }
  if (role === 'Artist') {
    const evilDisguises = uniq(roles.filter(t => perceivedAlignment(state, t, 'Artist') === 'evil' && t.pretends).map(t => t.shownRole));
    return evilDisguises.length > 0
      ? fmtSpeech('artist.paint', { role: evilDisguises.map(getRoleZh).join('／') })
      : fmtSpeech('artist.blank');
  }
  if (role === 'Teacher') {
    const myCol = getCoords(tile.idx, size).c;
    const cnt = roles.filter(t => Math.abs(getCoords(t.idx, size).c - myCol) === 1 && perceivedAlignment(state, t, 'Teacher') === 'evil').length;
    return fmtSpeech('teacher.count', { n: cnt });
  }
  if (role === 'Librarian') {
    const cols = [];
    for (let c = 0; c < size; c++) {
      const inCol = roles.filter(t => getCoords(t.idx, size).c === c);
      const evilCnt = inCol.filter(t => perceivedAlignment(state, t, 'Librarian') === 'evil').length;
      cols.push({ c, inCol, evilCnt });
    }
    const bestVal = Math.max(...cols.map(x => x.evilCnt));
    const bestCols = cols.filter(x => x.evilCnt === bestVal);
    const addrs = bestCols[0].inCol.map(t => '#' + t.addr);
    return `（邪惡最多在第 ${bestCols.map(x => x.c + 1).join('／')} 列：含 ${addrs.join('、')}，優先報好人）`;
  }
  if (role === 'Gargoyle') {
    const evils = uniq(roles.filter(r => perceivedAlignment(state, r, 'Gargoyle') === 'evil').map(r => getRoleZh(r.realRole)));
    return evils.length > 0 ? fmtSpeech('gargoyle.see', { role: evils.join('／') }) : fmtSpeech('gargoyle.none');
  }
  if (role === 'Journalist') {
    return fmtSpeech('journalist.rep', { rep: repStatusZh(effectiveRepStatus(state)) });
  }
  if (role === 'Publisher') {
    const goods = otherRoles.filter(t => !t.investigated && !t.dead && !t.arrested && perceivedAlignment(state, t, 'Publisher') === 'good');
    return goods.length > 0 ? fmtSpeech('publisher.client', { addr: goods[0].addr }) : fmtSpeech('publisher.none');
  }
  if (role === 'Bounty Hunter') {
    return tile.meta.bhTargetAddr ? `我的目標是 #${tile.meta.bhTargetAddr}（與另一隨機門牌）。` : fmtSpeech('bountyhunter.none');
  }
  if (role === 'Belfry') return fmtSpeech('belfry.ring');
  return null;
}

function triggerInvestigateAnnouncement(state, tile, isStart = false) {
  const role = tile.shownRole;
  const lying = isActingLying(tile);
  const roles = getRoleTiles(state);
  const otherRoles = roles.filter(t => t.idx !== tile.idx);
  const size = state.size;

  if (role === 'Romantic') {
    const truthMsg = computeTruthfulSpeech(state, tile, 'Romantic');
    if (!lying) {
      const cas = roles.find(t => t.realRole === 'Casanova' && !t.tainted);
      if (cas) {
        const txt = fmtSpeech('romantic.runaway');
        pushAnnouncement(tile, txt, state.time, [], truthMsg, false);
      } else {
        const adjInnos = getAdjacentRoles(state, tile.idx).filter(t => perceivedClass(t) === 'Innocent');
        let target = tile.meta.loverAddr ? getTileByAddr(state, tile.meta.loverAddr) : null;
        if (!target || !adjInnos.includes(target)) target = pick(adjInnos);
        if (target) {
          const txt = fmtSpeech('romantic.love', { addr: target.addr });
          pushAnnouncement(tile, txt, state.time, [target.addr], txt, false);
        } else {
          const txt = fmtSpeech('romantic.self');
          pushAnnouncement(tile, txt, state.time, [], txt, false);
        }
      }
    } else {
      const unds = otherRoles.filter(t => perceivedClass(t) === 'Underling');
      if (unds.length > 0) {
        const target = pick(unds);
        pushAnnouncement(tile, fmtSpeech('romantic.love', { addr: target.addr }), state.time, [target.addr], truthMsg, true);
      } else {
        pushAnnouncement(tile, fmtSpeech('romantic.self'), state.time, [], truthMsg, true);
      }
    }
  }
  else if (role === 'Priest') {
    const truthTxt = fmtSpeech('priest.truth');
    if (!lying) pushAnnouncement(tile, truthTxt, state.time, [], truthTxt, false);
    else pushAnnouncement(tile, pick(getPriestLiePool()), state.time, [], truthTxt, true);
  }
  else if (role === 'Weatherman') {
    if (!lying) {
      const innos = otherRoles.filter(t => perceivedClass(t) === 'Innocent');
      const meds = otherRoles.filter(t => perceivedClass(t) === 'Meddler');
      const evils = otherRoles.filter(t => perceivedClass(t) === 'Underling' || perceivedClass(t) === 'Traitor');
      const picks = [];
      if (innos.length) picks.push(pick(innos).addr);
      if (meds.length) picks.push(pick(meds).addr);
      if (evils.length) picks.push(pick(evils).addr);
      const sh = shuffle(picks);
      const listStr = sh.map(a => '#' + a).join('，');
      const txt = meds.length === 0 ? fmtSpeech('weatherman.nomed', { list: listStr }) : fmtSpeech('weatherman.normal', { list: listStr });
      pushAnnouncement(tile, txt, state.time, sh, txt, false);
    } else {
      let goods = shuffle(otherRoles.filter(t => perceivedClass(t) === 'Innocent' || perceivedClass(t) === 'Meddler'));
      if (goods.length < 3 && (perceivedClass(tile) === 'Innocent' || perceivedClass(tile) === 'Meddler')) {
        goods.push(tile);
      }
      const sh = goods.slice(0, 3).map(t => t.addr);
      const truthMsg = computeTruthfulSpeech(state, tile, 'Weatherman');
      pushAnnouncement(tile, fmtSpeech('weatherman.normal', { list: sh.map(a => '#' + a).join('，') }), state.time, sh, truthMsg, true);
    }
  }
  else if (role === 'Partner') {
    const uninv = otherRoles.filter(t => !t.investigated && !t.dead && !t.arrested);
    if (uninv.length === 0) {
      const txt = fmtSpeech('partner.allDone');
      pushAnnouncement(tile, txt, state.time, [], txt, false);
    } else if (!lying) {
      let target;
      const unds = uninv.filter(t => perceivedClass(t) === 'Underling');
      if (hasQuirk(state, 'Good Intuition') && unds.length > 0 && Math.random() < 0.55) {
        target = pick(unds);
      } else {
        target = pick(uninv);
      }
      const txt = fmtSpeech('partner.clue', { addr: target.addr, role: getRoleZh(target.realRole) });
      pushAnnouncement(tile, txt, state.time, [target.addr], txt, false);
    } else {
      const target = pick(uninv);
      const inPlayIds = roles.map(r => r.realRole);
      const nip = state.suspectList.filter(id => !inPlayIds.includes(id));
      const fakeId = pick(nip.length ? nip : state.suspectList.filter(id => id !== target.realRole));
      const truthMsg = fmtSpeech('partner.clue', { addr: target.addr, role: getRoleZh(target.realRole) });
      pushAnnouncement(tile, fmtSpeech('partner.clue', { addr: target.addr, role: getRoleZh(fakeId) }), state.time, [target.addr], truthMsg, true);
    }
  }
  else if (role === 'Mathematician') {
    const sum = roles.filter(t => perceivedAlignment(state, t, 'Mathematician') === 'evil').reduce((a, b) => a + b.addr, 0);
    const truthMsg = fmtSpeech('mathematician.sum', { n: sum });
    if (!lying) {
      pushAnnouncement(tile, truthMsg, state.time, [], truthMsg, false);
    } else {
      let maxOff = sum <= 11 ? 4 : sum < 29 ? Math.max(1, Math.floor(sum * 0.35)) : 10;
      const cands = [];
      for (let d = -maxOff; d <= maxOff; d++) {
        if (d !== 0 && sum + d >= 0) cands.push(sum + d);
      }
      pushAnnouncement(tile, fmtSpeech('mathematician.sum', { n: pick(cands) }), state.time, [], truthMsg, true);
    }
  }
  else if (role === 'Clock Maker') {
    if (!state.hasClockTower) {
      const txt = fmtSpeech('clockmaker.none');
      pushAnnouncement(tile, txt, state.time, [], txt, false);
    } else {
      const allRings = uniq([...state.clockSchedule, ...state.rungHours]);
      const trueH = pick(allRings) || 6;
      const truthMsg = fmtSpeech('clockmaker.ring', { h1: trueH, h2: trueH + 1 });
      if (!lying) {
        pushAnnouncement(tile, truthMsg, state.time, [], truthMsg, false);
      } else {
        const bad = new Set();
        for (const h of [...state.clockSchedule, ...state.rungHours]) {
          bad.add(h - 1); bad.add(h); bad.add(h + 1);
        }
        const cands = [];
        for (let h = 2; h <= 23; h++) {
          if (!bad.has(h)) cands.push(h);
        }
        const fh = pick(cands.length ? cands : [2, 3, 22, 23]);
        pushAnnouncement(tile, fmtSpeech('clockmaker.ring', { h1: fh, h2: fh + 1 }), state.time, [], truthMsg, true);
      }
    }
  }
  else if (role === 'Blood Hound') {
    const me = getCoords(tile.idx, size);
    const dirs = { N: 999, E: 999, S: 999, W: 999 };
    for (const o of otherRoles) {
      if (perceivedAlignment(state, o, 'Blood Hound') !== 'evil') continue;
      const oc = getCoords(o.idx, size);
      if (oc.c === me.c) {
        if (oc.r < me.r) dirs.N = Math.min(dirs.N, me.r - oc.r);
        if (oc.r > me.r) dirs.S = Math.min(dirs.S, oc.r - me.r);
      } else if (oc.r === me.r) {
        if (oc.c > me.c) dirs.E = Math.min(dirs.E, oc.c - me.c);
        if (oc.c < me.c) dirs.W = Math.min(dirs.W, me.c - oc.c);
      }
    }
    const minD = Math.min(dirs.N, dirs.E, dirs.S, dirs.W);
    let trueRes;
    if (minD === 999) trueRes = 'sniff';
    else {
      const mins = Object.keys(dirs).filter(k => dirs[k] === minD);
      trueRes = mins.length > 1 ? 'bark' : mins[0];
    }
    const keys = ['N', 'E', 'S', 'W', 'bark', 'sniff'];
    const res = !lying ? trueRes : pick(keys.filter(k => k !== trueRes));
    pushAnnouncement(tile, fmtSpeech('bloodhound.' + res), state.time, [], fmtSpeech('bloodhound.' + trueRes), lying);
  }
  else if (role === 'Reporter') {
    const evils = otherRoles.filter(t => perceivedAlignment(state, t, 'Reporter') === 'evil');
    const minStep = evils.length ? Math.min(...evils.map(e => manhattan(tile.idx, e.idx, size))) : 99;
    const truthMsg = evils.length === 0 ? fmtSpeech('reporter.none') : fmtSpeech('reporter.steps', { n: minStep });
    if (!lying) {
      pushAnnouncement(tile, truthMsg, state.time, [], truthMsg, false);
    } else {
      const fake = pick([1, 2, 3, 4].filter(n => n !== minStep));
      pushAnnouncement(tile, fmtSpeech('reporter.steps', { n: fake }), state.time, [], truthMsg, true);
    }
  }
  else if (role === 'Skeptic') {
    const repSt = effectiveRepStatus(state);
    const needExcellent = hasQuirk(state, 'Paranoia');
    const refused = repSt === 'poor' || (needExcellent && repSt !== 'excellent');
    if (!lying && refused) {
      const txt = fmtSpeech('skeptic.refuse');
      pushAnnouncement(tile, txt, state.time, [], txt, false);
    } else {
      const target = pick(otherRoles);
      const isEvil = perceivedAlignment(state, target, 'Skeptic') === 'evil';
      const sayEvil = lying ? !isEvil : isEvil;
      const trueLine = fmtSpeech(isEvil ? 'skeptic.evil' : 'skeptic.good', { addr: target.addr });
      const truthMsg = refused ? `${fmtSpeech('skeptic.refuse')}（${trueLine}）` : trueLine;
      pushAnnouncement(tile, fmtSpeech(sayEvil ? 'skeptic.evil' : 'skeptic.good', { addr: target.addr }), state.time, [target.addr], truthMsg, lying);
    }
  }
  else if (role === 'Private Eye') {
    if (state.time >= 10) {
      triggerPrivateEyeAnnouncement(state, tile);
    } else {
      pushAnnouncement(tile, fmtSpeech('privateeye.wait'), state.time, [], null, false);
    }
  }
  else if (role === 'Researcher') {
    const availClasses = ['Innocent', 'Meddler', 'Underling', 'Traitor'].filter(c =>
      (state.trueRatio?.[c] ?? 0) > 0 && roles.some(r => r.realClass === c)
    );
    const cls = pick(availClasses.length ? availClasses : ['Innocent', 'Underling']);
    tile.meta.researchClass = cls;
    const txt = fmtSpeech('researcher.study', { cls: getClassZh(cls) });
    pushAnnouncement(tile, txt, state.time, [], txt, false);
  }
  else if (role === 'Therapist') {
    const adj = getAdjacentRoles(state, tile.idx);
    const cnt = adj.filter(nb => perceivedAlignment(state, nb, 'Therapist') === 'evil').length;
    const out = !lying ? cnt : pick([0, 1, 2, 3, 4].filter(n => n !== cnt));
    pushAnnouncement(tile, fmtSpeech('therapist.count', { n: out }), state.time, [], fmtSpeech('therapist.count', { n: cnt }), lying);
  }
  else if (role === 'Mailman') {
    const inPlayNames = uniq(roles.map(r => r.realRole));
    const inPlaySusp = state.suspectList.filter(id => inPlayNames.includes(id));
    const inPlayPool = uniq([...inPlaySusp, ...roles.filter(r => r.meta.barkeepCreated).map(r => r.realRole)]);
    const notInPlayPool = state.suspectList.filter(id => !inPlayNames.includes(id));
    if (inPlayPool.length && notInPlayPool.length) {
      const a = !lying ? pick(inPlayPool) : pick(notInPlayPool);
      const b = !lying ? pick(notInPlayPool) : pick(inPlayPool);
      const actualMsg = fmtSpeech('mailman.clue', { roleA: getRoleZh(a), roleB: getRoleZh(b) });
      const truthMsg = !lying ? actualMsg : fmtSpeech('mailman.clue', { roleA: getRoleZh(b), roleB: getRoleZh(a) });
      pushAnnouncement(tile, actualMsg, state.time, [], truthMsg, lying);
    } else {
      const txt = fmtSpeech('mailman.none');
      pushAnnouncement(tile, txt, state.time, [], txt, false);
    }
  }
  else if (role === 'Gossip') {
    const evils = roles.filter(t => perceivedAlignment(state, t, 'Gossip') === 'evil');
    const counts = evils.map(e => ({ tile: e, n: getSurroundingRoles(state, e.idx).length }));
    const truthMsg = computeTruthfulSpeech(state, tile, 'Gossip');
    if (!lying && counts.length > 0) {
      let chosen;
      if (hasQuirk(state, 'Dark Whispers')) {
        const tr = counts.find(x => x.tile.realClass === 'Traitor');
        chosen = tr || pick(counts);
      } else {
        chosen = pick(counts);
      }
      const txt = fmtSpeech('gossip.count', { n: chosen.n });
      pushAnnouncement(tile, txt, state.time, [], txt, false);
    } else {
      const evilNums = new Set(counts.map(x => x.n));
      const cands = [2, 3, 4, 5, 6, 7, 8].filter(n => !evilNums.has(n));
      const n = pick(cands.length ? cands : [1, 8]);
      pushAnnouncement(tile, fmtSpeech('gossip.count', { n }), state.time, [], truthMsg, true);
    }
  }
  else if (role === 'Broker') {
    const csIdx = getCrimeSceneIdx(state);
    const cnt = getSurroundingRoles(state, csIdx).filter(nb => perceivedAlignment(state, nb, 'Broker') === 'evil').length;
    const out = !lying ? cnt : pick([0, 1, 2, 3, 4].filter(n => n !== cnt));
    pushAnnouncement(tile, fmtSpeech('broker.count', { n: out }), state.time, [], fmtSpeech('broker.count', { n: cnt }), lying);
  }
  else if (role === 'Iconographer') {
    const csIdx = getCrimeSceneIdx(state);
    const myDist = manhattan(tile.idx, csIdx, size);
    const sum = roles
      .filter(t => perceivedClass(t) !== 'Innocent' && manhattan(t.idx, csIdx, size) < myDist)
      .reduce((a, b) => a + b.addr, 0);
    const truthMsg = fmtSpeech('iconographer.count', { n: sum });
    if (!lying) {
      pushAnnouncement(tile, truthMsg, state.time, [], truthMsg, false);
    } else {
      // Exact Iconographer.generateInfoString(): delta = Random.Next(1, 6), subtract only if sum >= delta
      const delta = randInt(1, 5);
      const fake = (sum >= delta && Math.random() < 0.5) ? (sum - delta) : (sum + delta);
      pushAnnouncement(tile, fmtSpeech('iconographer.count', { n: fake }), state.time, [], truthMsg, true);
    }
  }
  else if (role === 'Witness') {
    const csIdx = getCrimeSceneIdx(state);
    const dist = manhattan(tile.idx, csIdx, size);
    const out = !lying ? dist : pick([1, 2, 3, 4].filter(n => n !== dist));
    pushAnnouncement(tile, fmtSpeech('witness.steps', { n: out }), state.time, [], fmtSpeech('witness.steps', { n: dist }), lying);
  }
  else if (role === 'Artist') {
    const truthMsg = computeTruthfulSpeech(state, tile, 'Artist');
    if (!lying) {
      const evilDisguises = uniq(roles.filter(t => perceivedAlignment(state, t, 'Artist') === 'evil' && t.pretends).map(t => t.shownRole));
      const txt = evilDisguises.length > 0 ? fmtSpeech('artist.paint', { role: getRoleZh(pick(evilDisguises)) }) : fmtSpeech('artist.blank');
      pushAnnouncement(tile, txt, state.time, [], txt, false);
    } else {
      const evilDisguises = new Set(roles.filter(t => perceivedAlignment(state, t, 'Artist') === 'evil' && t.pretends).map(t => t.shownRole));
      const cleanInnos = uniq(roles.filter(t => t.realClass === 'Innocent' && !evilDisguises.has(t.realRole)).map(t => t.realRole));
      const txt = cleanInnos.length > 0 ? fmtSpeech('artist.paint', { role: getRoleZh(pick(cleanInnos)) }) : fmtSpeech('artist.blank');
      pushAnnouncement(tile, txt, state.time, [], truthMsg, true);
    }
  }
  else if (role === 'Teacher') {
    const myCol = getCoords(tile.idx, size).c;
    const cnt = roles.filter(t => {
      const c = getCoords(t.idx, size).c;
      return Math.abs(c - myCol) === 1 && perceivedAlignment(state, t, 'Teacher') === 'evil';
    }).length;
    const out = !lying ? cnt : pick([0, 1, 2, 3, 4, 5].filter(n => n !== cnt));
    pushAnnouncement(tile, fmtSpeech('teacher.count', { n: out }), state.time, [], fmtSpeech('teacher.count', { n: cnt }), lying);
  }
  else if (role === 'Librarian') {
    setupLibrarianQueue(state, tile);
    triggerLibrarianNext(state, tile);
  }
  else if (role === 'Gargoyle') {
    // Exact Gargoyle.onInvestigationAction(): adds ring at payload.hour_passed + 6
    // (which equals post-investigation state.time + 4, and triggers EVEN WHEN lying or tainted!)
    if (state.hasClockTower) {
      const ringAt = state.time + 4;
      if (!state.clockSchedule.includes(ringAt)) {
        state.clockSchedule.push(ringAt);
        state.clockSchedule.sort((a, b) => a - b);
      }
    }
    pushAnnouncement(tile, fmtSpeech('gargoyle.wait'), state.time, [], null, false);
  }
  else if (role === 'Journalist') {
    const st = effectiveRepStatus(state);
    const out = !lying ? st : pick(['poor', 'good', 'excellent'].filter(x => x !== st));
    pushAnnouncement(tile, fmtSpeech('journalist.rep', { rep: repStatusZh(out) }), state.time, [], fmtSpeech('journalist.rep', { rep: repStatusZh(st) }), lying);
  }
  else if (role === 'Publisher') {
    const uninv = otherRoles.filter(t => !t.investigated && !t.dead && !t.arrested);
    const goodPool = uninv.filter(t => perceivedAlignment(state, t, 'Publisher') === 'good');
    const evilPool = uninv.filter(t => perceivedAlignment(state, t, 'Publisher') === 'evil');
    const targetPool = !lying ? goodPool : evilPool;
    const truthMsg = goodPool.length > 0 ? fmtSpeech('publisher.client', { addr: goodPool[0].addr }) : fmtSpeech('publisher.none');
    if (targetPool.length > 0) {
      const target = pick(targetPool);
      tile.meta.publisherClientAddr = target.addr;
      tile.meta.publisherTruthful = !lying;
      const txt = fmtSpeech('publisher.client', { addr: target.addr });
      pushAnnouncement(tile, txt, state.time, [target.addr], !lying ? txt : truthMsg, lying);
    } else {
      pushAnnouncement(tile, fmtSpeech('publisher.none'), state.time, [], truthMsg, lying);
    }
  }
  else if (role === 'Bounty Hunter') {
    const truthMsg = computeTruthfulSpeech(state, tile, 'Bounty Hunter');
    if (!lying && tile.meta.bhTargetAddr) {
      const other = pick(otherRoles.filter(t => t.addr !== tile.meta.bhTargetAddr));
      if (other) {
        const pair = shuffle([tile.meta.bhTargetAddr, other.addr]);
        const txt = fmtSpeech('bountyhunter.pair', { a: pair[0], b: pair[1] });
        pushAnnouncement(tile, txt, state.time, pair, txt, false);
      } else {
        const txt = fmtSpeech('bountyhunter.none');
        pushAnnouncement(tile, txt, state.time, [], txt, false);
      }
    } else {
      const nonInnos = shuffle(otherRoles.filter(t => perceivedClass(t) !== 'Innocent'));
      if (nonInnos.length >= 2) {
        const pair = [nonInnos[0].addr, nonInnos[1].addr];
        pushAnnouncement(tile, fmtSpeech('bountyhunter.pair', { a: pair[0], b: pair[1] }), state.time, pair, truthMsg, true);
      } else {
        pushAnnouncement(tile, fmtSpeech('bountyhunter.none'), state.time, [], truthMsg, true);
      }
    }
  }
  else if (role === 'Belfry') {
    const txt = fmtSpeech('belfry.ring');
    pushAnnouncement(tile, txt, state.time, [], `${txt}（令鐘樓額外敲響）`, lying);
    if (!lying && state.hasClockTower && !isStart) {
      ringClockTower(state, state.time, true);
    }
  }
  else if (role === 'Gentleman') {
    // Exact Steam Gentleman.get_hasInfo() = true from 0h -> GENTLEMAN [no_hits] until a neighbor is restored
    const txt = fmtSpeech('gentleman.none');
    pushAnnouncement(tile, txt, state.time, [], txt, false);
  }
  else if (role === 'Plant' && tile.meta.plantNoTargets) {
    const txt = fmtSpeech('plant.none');
    pushAnnouncement(tile, txt, state.time, [], txt, false);
  }
}

function triggerPrivateEyeAnnouncement(state, tile) {
  if (tile.meta.peTriggered || tile.dead) return;
  tile.meta.peTriggered = true;
  const lying = isActingLying(tile);
  const roles = getRoleTiles(state).filter(t => t.idx !== tile.idx);
  const realUnds = roles.filter(t => !t.investigated && !t.dead && !t.arrested && perceivedClass(t) === 'Underling');
  const truthMsg = realUnds.length > 0 ? fmtSpeech('privateeye.clue', { addr: realUnds[0].addr }) : fmtSpeech('privateeye.none');
  if (!lying) {
    if (realUnds.length > 0) {
      const target = pick(realUnds);
      const txt = fmtSpeech('privateeye.clue', { addr: target.addr });
      tile.announcements = [{ text: txt, hour: state.time, refs: [target.addr], truthText: txt, wasLie: false }];
    } else {
      const txt = fmtSpeech('privateeye.none');
      tile.announcements = [{ text: txt, hour: state.time, refs: [], truthText: txt, wasLie: false }];
    }
  } else {
    let pool = roles.filter(t => !t.investigated && !t.dead && !t.arrested && perceivedClass(t) !== 'Underling');
    if (pool.length === 0) pool = roles.filter(t => perceivedClass(t) !== 'Underling');
    if (pool.length > 0) {
      const target = pick(pool);
      tile.announcements = [{ text: fmtSpeech('privateeye.clue', { addr: target.addr }), hour: state.time, refs: [target.addr], truthText: truthMsg, wasLie: true }];
    } else {
      tile.announcements = [{ text: fmtSpeech('privateeye.none'), hour: state.time, refs: [], truthText: truthMsg, wasLie: true }];
    }
  }
  addLog(state, `🕵️ #${tile.addr} 私家偵探在第 ${state.time} 小時發出了線索！`, 'info');
}

function setupLibrarianQueue(state, tile) {
  const lying = isActingLying(tile);
  const size = state.size;
  const roles = getRoleTiles(state);
  const cols = [];
  for (let c = 0; c < size; c++) {
    const inCol = roles.filter(t => getCoords(t.idx, size).c === c);
    const evilCnt = inCol.filter(t => perceivedAlignment(state, t, 'Librarian') === 'evil').length;
    const goodCnt = inCol.filter(t => perceivedAlignment(state, t, 'Librarian') === 'good').length;
    cols.push({ c, inCol, evilCnt, goodCnt });
  }
  let bestVal = -1;
  for (const col of cols) {
    const v = lying ? col.goodCnt : col.evilCnt;
    if (v > bestVal) bestVal = v;
  }
  const bestCol = pick(cols.filter(col => (lying ? col.goodCnt : col.evilCnt) === bestVal));
  const goods = shuffle(bestCol.inCol.filter(t => perceivedAlignment(state, t, 'Librarian') === 'good')).map(t => t.addr);
  const evils = shuffle(bestCol.inCol.filter(t => perceivedAlignment(state, t, 'Librarian') === 'evil')).map(t => t.addr);
  tile.meta.libQueue = lying ? [...evils, ...goods] : [...goods, ...evils];
  tile.meta.libIdx = 0;

  const trueMax = Math.max(...cols.map(col => col.evilCnt));
  const trueBest = cols.find(col => col.evilCnt === trueMax);
  const tGoods = trueBest.inCol.filter(t => perceivedAlignment(state, t, 'Librarian') === 'good').map(t => t.addr);
  const tEvils = trueBest.inCol.filter(t => perceivedAlignment(state, t, 'Librarian') === 'evil').map(t => t.addr);
  tile.meta.libTrueQueue = [...tGoods, ...tEvils];
}

function triggerLibrarianNext(state, tile) {
  if (!tile.meta.libQueue) setupLibrarianQueue(state, tile);
  if (tile.meta.libIdx < tile.meta.libQueue.length) {
    const idx = tile.meta.libIdx++;
    const addr = tile.meta.libQueue[idx];
    const lying = isActingLying(tile);
    const trueAddr = (tile.meta.libTrueQueue && tile.meta.libTrueQueue[idx]) || addr;
    // Exact Steam Librarian.getInfo(): accumulates all read targets into CaseHelper.getSimpleMultiAddress ("#7, #3")
    tile.meta.libReadAddrs = [...(tile.meta.libReadAddrs || []), addr];
    tile.meta.libTrueReadAddrs = [...(tile.meta.libTrueReadAddrs || []), trueAddr];
    const listStr = formatMultiAddr(tile.meta.libReadAddrs);
    const trueListStr = formatMultiAddr(tile.meta.libTrueReadAddrs);
    const txt = fmtSpeech('librarian.read', { list: listStr, addr: listStr });
    const truthTxt = fmtSpeech('librarian.read', { list: trueListStr, addr: trueListStr });
    tile.announcements = [{ text: txt, hour: state.time, refs: tile.meta.libReadAddrs.slice(), truthText: truthTxt, wasLie: lying }];
  }
}

// ============================================================
// Clock Tower & Time Advancement Engine
// ============================================================
function ringClockTower(state, hour, forcedExtra = false) {
  if (!state.hasClockTower) return;
  if (!forcedExtra && state.rungHours.includes(hour)) return;
  state.rungHours.push(hour);
  state.lastRingHour = hour;
  addLog(state, `🔔 鐘樓在第 ${hour} 小時敲響了！`, 'clock');

  const roles = getRoleTiles(state);

  // 1. Fearmonger
  if (isTraitorActive(state, 'Fearmonger')) {
    state.fearRings++;
    addLog(state, `🕯️ 恐懼使者的倒數鐘響（${state.fearRings}/5）！`, 'danger');
    if (state.fearRings >= 5) {
      state.rep = 0;
      triggerLoss(state, '恐懼使者的第 5 次鐘響徹底摧毀了你的聲望！');
      return;
    }
  }

  // 2. Sniper
  const sniper = roles.find(t => t.realRole === 'Sniper' && !t.dead && !t.arrested && !t.tainted);
  if (sniper) {
    const targets = roles.filter(t => t.idx !== sniper.idx && !t.dead && !t.arrested);
    if (targets.length > 0) {
      const maxD = Math.max(...targets.map(t => manhattan(sniper.idx, t.idx, state.size)));
      const furthest = targets.filter(t => manhattan(sniper.idx, t.idx, state.size) === maxD);
      const victim = pick(furthest);
      killRole(state, victim, '狙擊手', sniper);
      if (state.status !== 'playing') return;
    }
  }

  // 3. Maid (non-stacking boolean Maid.taint_next = true)
  const maid = roles.find(t => t.realRole === 'Maid' && !t.dead && !t.arrested && !t.tainted);
  if (maid) {
    state.maidTaintNext = true;
  }

  // 4. Gentleman (investigated & alive)
  // Exact Steam Gentleman.onLocationTriggeredAction() & generateInfoString():
  // accumulates refreshed_ids and formats via CaseHelper.getSimpleMultiAddress ("#3, #5");
  // if no new hit on a later ring, preserves existing refreshed_ids rather than overwriting with no_hits!
  for (const t of roles) {
    if (t.shownRole === 'Gentleman' && t.investigated && !t.dead) {
      const lying = isActingLying(t);
      const noneTxt = fmtSpeech('gentleman.none');
      const prevIds = t.meta.gentlemanRefreshed || [];
      if (!lying) {
        const adjSpent = getAdjacentRoles(state, t.idx).filter(nb =>
          !nb.dead && nb.realClass === 'Innocent' && isAbilityRoleId(nb.shownRole) && nb.abilityUsed
        );
        if (adjSpent.length > 0) {
          const target = pick(adjSpent);
          target.abilityUsed = false;
          const nextIds = uniq([...prevIds, target.addr]);
          t.meta.gentlemanRefreshed = nextIds;
          const listStr = formatMultiAddr(nextIds);
          const txt = fmtSpeech('gentleman.restore', { list: listStr, addr: listStr });
          t.announcements = [{ text: txt, hour: state.time, refs: nextIds.slice(), truthText: txt, wasLie: false }];
          addLog(state, `🎩 #${t.addr} 紳士恢復了 #${target.addr} 的技能！`, 'good');
        } else if (prevIds.length === 0) {
          t.announcements = [{ text: noneTxt, hour: state.time, refs: [], truthText: noneTxt, wasLie: false }];
        }
      } else if (prevIds.length === 0) {
        t.announcements = [{ text: noneTxt, hour: state.time, refs: [], truthText: noneTxt, wasLie: true }];
      }
    }
  }

  // 5. Gargoyle (investigated & alive)
  for (const t of roles) {
    if (t.shownRole === 'Gargoyle' && t.investigated && !t.dead) {
      const lying = isActingLying(t);
      const seen = t.meta.gargoyleSeen || [];
      const aliveEvils = uniq(roles.filter(r => perceivedAlignment(state, r, 'Gargoyle') === 'evil' && !seen.includes(r.realRole)).map(r => r.realRole));
      const truthMsg = aliveEvils.length > 0 ? fmtSpeech('gargoyle.see', { role: getRoleZh(aliveEvils[0]) }) : fmtSpeech('gargoyle.none');
      if (!lying) {
        if (aliveEvils.length > 0) {
          const pickId = pick(aliveEvils);
          seen.push(pickId);
          t.meta.gargoyleSeen = seen;
          const txt = fmtSpeech('gargoyle.see', { role: getRoleZh(pickId) });
          pushAnnouncement(t, txt, state.time, [], txt, false);
        } else {
          const txt = fmtSpeech('gargoyle.none');
          pushAnnouncement(t, txt, state.time, [], txt, false);
        }
      } else {
        const inPlayIds = roles.map(r => r.realRole);
        const nipEvils = state.suspectList.filter(id => (ROLES[id].cls === 'Underling' || ROLES[id].cls === 'Traitor') && !inPlayIds.includes(id) && !seen.includes(id));
        if (nipEvils.length > 0) {
          const pickId = pick(nipEvils);
          seen.push(pickId);
          t.meta.gargoyleSeen = seen;
          pushAnnouncement(t, fmtSpeech('gargoyle.see', { role: getRoleZh(pickId) }), state.time, [], truthMsg, true);
        } else {
          pushAnnouncement(t, fmtSpeech('gargoyle.none'), state.time, [], truthMsg, true);
        }
      }
    }
  }
}

function advanceTime(state, hours) {
  if (state.status !== 'playing') return;
  for (let s = 0; s < hours; s++) {
    if (state.status !== 'playing') return;
    state.time++;
    const h = state.time;

    // 1. Clock Tower scheduled rings
    if (state.hasClockTower && state.clockSchedule.includes(h)) {
      ringClockTower(state, h, false);
      if (state.status !== 'playing') return;
    }

    const roles = getRoleTiles(state);

    // 2. Hitman: every 4 hours; exact weighted targeting when Deadly Aim is inactive (I/M=20, U=5, T=1)
    if (h % 4 === 0 && isTraitorActive(state, 'Hitman')) {
      const hitman = roles.find(t => t.realRole === 'Hitman');
      let targets = roles.filter(t => !t.investigated && !t.dead && !t.arrested && t.idx !== hitman.idx);
      if (hasQuirk(state, 'Deadly Aim')) {
        targets = targets.filter(t => t.alignment === 'good');
        if (targets.length > 0) {
          killRole(state, pick(targets), '職業殺手', hitman);
          if (state.status !== 'playing') return;
        }
      } else if (targets.length > 0) {
        const weighted = targets.map(t => {
          const w = (t.realClass === 'Innocent' || t.realClass === 'Meddler') ? 20
                  : (t.realClass === 'Underling') ? 5 : 1;
          return [t, w];
        });
        killRole(state, pickWeighted(weighted), '職業殺手', hitman);
        if (state.status !== 'playing') return;
      }
    }

    // 3. Serial Killer: every 9 hours
    if (h % 9 === 0) {
      const sk = roles.find(t => t.realRole === 'Serial Killer' && !t.dead && !t.arrested && !t.tainted);
      if (sk) {
        const targets = getAdjacentRoles(state, sk.idx).filter(t => !t.dead && !t.arrested && t.alignment === 'good');
        if (targets.length > 0) {
          killRole(state, pick(targets), '連環殺手', sk);
          if (state.status !== 'playing') return;
        }
      }
    }

    // 4. Private Eye: at 10th hour
    if (h === 10) {
      for (const t of roles) {
        if (t.shownRole === 'Private Eye' && t.investigated && !t.dead) {
          triggerPrivateEyeAnnouncement(state, t);
        }
      }
    }

    // 5. Surgeon: at 12th hour (respects Surgin.ability_tripped for disguises copied after hour 12,
    // and also fires if Stalker copied Surgeon before hour 12 via disguise.onTimePassedAction)
    if (h === 12) {
      const surgs = roles.filter(t => (t.realRole === 'Surgeon' || t.shownRole === 'Surgeon') && !t.dead && !t.arrested && !t.meta.surgeonTripped);
      for (const surg of surgs) {
        surg.meta.surgeonTripped = true;
        if (!isActingLying(surg)) {
          const chance = hasQuirk(state, 'Medical Breakthrough') ? 1.0 : 0.5;
          if (Math.random() < chance) {
            const innos = roles.filter(t => !t.dead && !t.arrested && t.realClass === 'Innocent');
            if (innos.length > 0) {
              killRole(state, pick(innos), '外科醫生', surg);
              if (state.status !== 'playing') return;
            }
          }
        }
      }
    }

    // 6. Plant: after 18th hour, stops pretending & reveals itself!
    if (h === 18) {
      const plant = roles.find(t => t.realRole === 'Plant' && !t.dead && !t.arrested);
      if (plant) {
        const was = plant.meta.plantDisguise;
        plant.pretends = false;
        plant.appearanceTainted = false;
        plant.lies = false;
        plant.shownRole = 'Plant';
        plant.revealed = true;
        plant.investigated = true;
        addVisibleSuspect(state, plant);
        if (was) {
          const txt = fmtSpeech('plant.reveal', { role: getRoleZh(was) });
          plant.announcements = [{ text: txt, hour: h, refs: [], truthText: txt, wasLie: false }];
          addLog(state, `🪴 #${plant.addr} 臥底顯露真身：${txt}`, 'info');
        } else {
          const txt = fmtSpeech('plant.none');
          plant.announcements = [{ text: txt, hour: h, refs: [], truthText: txt, wasLie: false }];
        }
      }
    }

    // 7. Milkman: at 24th hour turns Evil! (Milkman.onTimePassedAction also sets true_self alignment if copied by Stalker)
    if (h === 24) {
      const milks = roles.filter(t => (t.realRole === 'Milkman' || t.shownRole === 'Milkman') && !t.dead && !t.arrested && !isActingLying(t));
      for (const milk of milks) {
        if (milk.alignment === 'good') {
          milk.alignment = 'evil';
          milk.meta.turnedEvilBy = '第24小時黑化';
          addLog(state, `🥛 午夜第 24 小時已至……送乳員悄然倒戈為邪惡陣營！`, 'danger');
        }
      }
    }

    // 8. Librarian: every 5 hours after investigated (or after disguise transform for Mythomaniac/Stalker)
    for (const t of roles) {
      if (t.shownRole === 'Librarian' && t.investigated && !t.dead) {
        const startH = (typeof t.meta.libStartHour === 'number') ? t.meta.libStartHour : t.investigatedAt;
        if (startH !== null && h > startH && (h - startH) % 5 === 0) {
          triggerLibrarianNext(state, t);
        }
      }
    }

    // 9. Ticking Clock at 24th hour (only if NOT solved!)
    if (h === 24 && hasQuirk(state, 'Ticking Clock')) {
      if (countAliveUnarrestedTrueEvils(state) > 0) {
        const loss = isTraitorActive(state, 'Critic') ? 8 : 4;
        state.rep = Math.max(0, state.rep - loss);
        addLog(state, `⏰ 滴答作響的時鐘！第 24 小時仍未破案，聲望 -${loss}！`, 'danger');
        if (state.rep <= 0) {
          triggerLoss(state, '第 24 小時未能破案（滴答作響的時鐘），聲望歸零！');
          return;
        }
      }
    }
  }
}

// ============================================================
// Kill, Arrest, Investigate & Ability Actions
// ============================================================
function triggerSawbonesKill(state, sawbonesTile) {
  const targets = getRoleTiles(state).filter(t => !t.dead && !t.arrested && t.realClass !== 'Meddler' && t.idx !== sawbonesTile.idx);
  if (targets.length > 0) {
    killRole(state, pick(targets), '鋸骨醫', sawbonesTile);
  }
}

function killRole(state, tile, cause, killerTile = null) {
  if (!tile || tile.dead || tile.arrested) return false;
  // Scoundrel cannot be killed unless last alive unarrested true evil
  if (tile.realRole === 'Scoundrel' && !tile.tainted && countAliveUnarrestedTrueEvils(state) > 1) {
    addLog(state, `😈 #${tile.addr} 奇蹟般逃過一劫！`, 'warn');
    return false;
  }
  tile.dead = true;
  tile.meta.killedBy = cause;
  if (killerTile) {
    killerTile.meta.killedAddrs = uniq([...(killerTile.meta.killedAddrs || []), tile.addr]);
  }
  addLog(state, `☠️ #${tile.addr} 身亡！（死因線索已遺失）`, 'danger');

  // Mortal Dread quirk
  if (hasQuirk(state, 'Mortal Dread') && effectiveRepStatus(state) !== 'poor') {
    const loss = isTraitorActive(state, 'Critic') ? 2 : 1;
    state.rep = Math.max(0, state.rep - loss);
    addLog(state, `😱 致命恐懼觸發：有人死亡，聲望 -${loss}！`, 'danger');
    if (state.rep <= 0) {
      triggerLoss(state, '致命恐懼導致你的聲望歸零！');
      return true;
    }
  }

  checkWin(state);
  return true;
}

function investigateTile(state, idx) {
  if (state.status !== 'playing') return { ok: false };
  const tile = state.board[idx];
  if (!tile || tile.type !== 'role') return { ok: false };
  if (tile.investigated || tile.dead || tile.arrested) return { ok: false };

  // Judge Gavel lock
  if (state.judgeLocked) {
    addLog(state, '⚖️ 法官的法槌鎖住了所有門牌！你必須先逮捕一人才能繼續調查。', 'danger');
    return { ok: false, reason: 'judge' };
  }

  // Check blockers (attempting STILL costs 2 hours!)
  const blocker = isInvestigationBlocked(state, tile);
  if (blocker) {
    tile.attemptedLocked = true;
    // Exact TravelAgent.stopped_investigation tracking for post-game truth review & hover focus
    if (blocker === '旅行社代理') {
      const ta = getRoleTiles(state).find(t => t.realRole === 'Travel Agent' && !t.dead && !t.arrested && !t.tainted);
      if (ta) ta.meta.blockedAddr = tile.addr;
    }
    addLog(state, `🔒 嘗試調查 #${tile.addr} 失敗（無人應門或門被鎖住，消耗 2 小時）。`, 'warn');
    advanceTime(state, 2);
    return { ok: true, blocked: true };
  }

  // Maid trap: exact Maid.onInvestigationAction() -> non-stacking boolean, Maid still alive/unarrested/untainted, visual classification == Innocent
  if (state.maidTaintNext && perceivedClass(tile) === 'Innocent') {
    const maidTile = getRoleTiles(state).find(t => t.realRole === 'Maid' && !t.dead && !t.arrested && !t.tainted);
    if (maidTile) {
      state.maidTaintNext = false;
      tile.tainted = true;
      tile.meta.taintedBy = '女僕';
      maidTile.meta.taintedAddrs = uniq([...(maidTile.meta.taintedAddrs || []), tile.addr]);
    }
  }

  // Jinx obscure next: exact Jinx.onInvestigationAction() -> fires once while Jinx is still alive/unarrested/not has_bad_info
  if (state.jinxObscureNext && !state.jinxFired) {
    const jinxTile = getRoleTiles(state).find(t => t.realRole === 'Jinx' && t.investigated && !t.dead && !t.arrested && !isActingLying(t));
    state.jinxObscureNext = false;
    if (jinxTile && jinxTile.idx !== tile.idx) {
      state.jinxFired = true;
      tile.obscured = true;
      jinxTile.meta.obscuredAddrs = uniq([...(jinxTile.meta.obscuredAddrs || []), tile.addr]);
    }
  }

  // Mark investigated
  tile.investigated = true;
  tile.investigatedAt = state.time + 2; // time after this investigation
  tile.attemptedLocked = false;
  addVisibleSuspect(state, tile);

  // Jinx arms obscure for NEXT investigation (only once)
  if (tile.realRole === 'Jinx' && !state.jinxFired && !tile.dead && !tile.arrested && !isActingLying(tile)) {
    state.jinxObscureNext = true;
  }

  // Mole check: exact Mole.onInvestigationAction() checks getVisualAlignment() == GOOD (so ignores untainted Fall Guy!)
  const mole = getRoleTiles(state).find(t => t.realRole === 'Mole' && !t.investigated && !t.dead && !t.arrested && !t.tainted);
  if (mole && perceivedAlignment(state, tile, 'Mole') === 'good' && Math.random() < 0.5) {
    addLog(state, `🔍 你打開了 #${tile.addr} 的門，但暗處的襲擊者瞬間將其滅口！`, 'danger');
    killRole(state, tile, '鼴鼠', mole);
    if (state.status === 'playing') advanceTime(state, 2);
    return { ok: true };
  }

  // Calculate time cost (base 2h + Chatter Box extra)
  let hours = 2;
  if (tile.shownRole === 'Chatter Box' && !isActingLying(tile)) {
    hours += 2;
    const myRow = getCoords(tile.idx, state.size).r;
    const evilInRow = getRoleTiles(state).some(o =>
      o.idx !== tile.idx && getCoords(o.idx, state.size).r === myRow && perceivedAlignment(state, o, 'Chatter Box') === 'evil'
    );
    if (evilInRow) hours += 1;
  }

  // Advance time first or announce? In Dupery investigation takes 2h (or 4-5h for Chatter Box), announcement happens upon investigation
  advanceTime(state, hours);
  if (state.status !== 'playing') return { ok: true };
  tile.investigatedAt = state.time;

  // Trigger announcement (if still alive after time events!)
  if (!tile.dead) {
    triggerInvestigateAnnouncement(state, tile, false);
    const showName = tile.obscured ? '??????' : getRoleZh(tile.shownRole);
    addLog(state, `🔍 調查了 #${tile.addr}：外觀為「${showName}」（耗時 ${hours}h）。`, 'info');
  }

  // Sawbones kill check upon investigation!
  if (tile.realRole === 'Sawbones' && !tile.dead && !tile.tainted && effectiveRepStatus(state) !== 'good') {
    triggerSawbonesKill(state, tile);
    if (state.status !== 'playing') return { ok: true };
  }

  // Judge gavel check: exact Judge.onInvestigationAction() state machine
  // Starts checking at hour >= 10 (initial trigger_odds = 30%), +20% on miss, resets to 30% + 4h cooldown on lock
  if (isTraitorActive(state, 'Judge') && !state.judgeLocked) {
    const checkH = (typeof state.judgeCheckHour === 'number') ? state.judgeCheckHour : 10;
    const odds = (typeof state.judgeTriggerOdds === 'number') ? state.judgeTriggerOdds : 30;
    if (state.time >= checkH) {
      if (Math.random() * 100 < odds) {
        state.judgeLocked = true;
        state.judgeTriggerOdds = 30;
        state.judgeCheckHour = state.time + 4;
        addLog(state, '⚖️ 「咚！」法官敲響了法槌！所有未開門牌暫時封鎖，直到你逮捕一名角色！', 'danger');
      } else {
        state.judgeTriggerOdds = Math.min(100, odds + 20);
      }
    }
  }

  return { ok: true };
}

function arrestTile(state, idx) {
  if (state.status !== 'playing') return { ok: false };
  const tile = state.board[idx];
  if (!tile || tile.type !== 'role') return { ok: false };
  if (tile.dead || tile.arrested) return { ok: false };

  let penalty=null;
  const wasUninvestigated = !tile.investigated;

  // Scoundrel check: cannot be arrested unless last alive unarrested true evil
  if (tile.realRole === 'Scoundrel' && !tile.tainted && countAliveUnarrestedTrueEvils(state) > 1) {
    addLog(state, `😈 試圖逮捕 #${tile.addr} 失敗！對方是惡棍，必須先解決其他邪惡份子（耗時 1h）。`, 'warn');
    advanceTime(state, 1);
    return { ok: true, failed: true };
  }

  // Assassin check: kills any role you try to arrest!
  if (isTraitorActive(state, 'Assassin')) {
    state.judgeLocked = false;
    addLog(state, `🗡️ 刺客攔截了你對 #${tile.addr} 的逮捕並當場將其滅口！`, 'danger');
    if (tile.alignment === 'good') {
      penalty=applyWrongArrestPenalty(state, tile);
      if (state.status !== 'playing') return { ok: true, penalty };
    }
    const assassinTile = getRoleTiles(state).find(t => t.realRole === 'Assassin');
    killRole(state, tile, '刺客', assassinTile);
    if (state.status === 'playing') {
      advanceTime(state, 1);
      checkWin(state);
    }
    return { ok: true, penalty };
  }

  // Normal Arrest
  tile.arrested = true;
  state.judgeLocked = false;

  // Reveal logic
  const smokerActive = isTraitorActive(state, 'Smoker');
  if (tile.realRole === 'Conman') {
    // Conman does NOT reveal, stays disguised & announces if uninvestigated!
    tile.revealed = false;
    if (wasUninvestigated) {
      tile.investigated = true;
      tile.investigatedAt = state.time;
      addVisibleSuspect(state, tile);
      triggerInvestigateAnnouncement(state, tile, false);
    }
    addLog(state, `⛓️ 逮捕了 #${tile.addr}（未顯露異狀，耗時 1h）。`, 'info');
  } else if (tile.realRole === 'Preacher' && tile.meta.preacherFakeTraitor) {
    tile.revealed = true;
    tile.fakeRevealRole = tile.meta.preacherFakeTraitor;
    addVisibleSuspect(state, tile);
    addLog(state, `⛓️ 逮捕了 #${tile.addr}！顯示身份為叛徒「${getRoleZh(tile.fakeRevealRole)}」。`, 'good');
  } else if (smokerActive && tile.realClass === 'Underling') {
    tile.revealed = false;
    addLog(state, `⛓️ 逮捕了 #${tile.addr}（煙霧瀰漫，無法辨識其真實身份）。`, 'info');
  } else {
    tile.revealed = true;
    addVisibleSuspect(state, tile);
    const alignStr = tile.alignment === 'evil' ? '邪惡' : '善良';
    addLog(state, `⛓️ 逮捕了 #${tile.addr}！真實身份：「${getRoleZh(tile.realRole)}」（${alignStr}）。`, tile.alignment === 'evil' ? 'good' : 'danger');
  }

  // Reputation change
  if (tile.alignment === 'good') {
    penalty=applyWrongArrestPenalty(state, tile);
    if (state.status !== 'playing') return { ok: true, penalty };
  } else {
    // Shot in the Dark
    if (hasQuirk(state, 'Shot in the Dark') && wasUninvestigated && !state.shotInTheDarkUsed) {
      state.shotInTheDarkUsed = true;
      if (state.rep < state.maxRep) {
        state.rep = Math.min(state.maxRep, state.rep + 1);
        addLog(state, `🎯 暗處開火觸發！首次未調查即捕獲邪惡，聲望 +1！`, 'good');
      }
    }
    // Visible Justice
    if (hasQuirk(state, 'Visible Justice') && effectiveRepStatus(state) === 'poor' && tile.realClass === 'Traitor') {
      if (state.rep < state.maxRep) {
        state.rep = Math.min(state.maxRep, state.rep + 1);
        addLog(state, `⚖️ 可見的正義觸發！糟糕聲望下捕獲叛徒，聲望 +1！`, 'good');
      }
    }
  }

  // Advance 1 hour (Note: Milkman turns evil at 24h BEFORE case ends, matching Wiki Trivia!)
  advanceTime(state, 1);
  if (state.status === 'playing') checkWin(state);
  return { ok: true, penalty };
}

function applyWrongArrestPenalty(state, tile) {
  let loss = 2;
  if (hasQuirk(state, 'Insider Loyalty') && !isEdge(tile.idx, state.size)) loss += 1;
  if (hasQuirk(state, 'Outsider Loyalty') && isEdge(tile.idx, state.size)) loss += 1;
  if (tile.realRole === 'Youngster' && !isActingLying(tile)) loss *= 2;
  if (isTraitorActive(state, 'Critic')) loss *= 2;

  const before=state.rep, hidden=isTraitorActive(state, "Smoker") && !state.revealAll;
  state.rep = Math.max(0, state.rep - loss);
  addLog(state, `⚠️ 誤捕善良角色 #${tile.addr}！聲望 -${loss}！`, 'danger');
  if (state.rep <= 0) {
    triggerLoss(state, `誤捕了善良的 #${tile.addr}（${getRoleZh(tile.realRole)}），你的聲望歸零而被解職！`);
  }
  return {addr:tile.addr,before,after:state.rep,max:state.maxRep,hidden};
}

// ============================================================
// Active Ability Execution
// ============================================================
function getAbilityConfig(tile) {
  const r = ROLES[tile.shownRole];
  if (!r || !r.ability) return null;
  return {
    roleId: r.id,
    needed: r.abilityTargets || 1,
    targetType: r.abilityTargetType || 'role',
    canTargetSelf: Boolean(r.canTargetSelf),
    canTargetAnyState: Boolean(r.canTargetAnyState),
  };
}

function isValidAbilityTarget(state, actorTile, targetObj, cfg) {
  if (cfg.targetType === 'location') {
    return targetObj && targetObj.type === 'location';
  }
  if (cfg.targetType === 'suspectInnocent') {
    return typeof targetObj === 'string' && ROLES[targetObj] && ROLES[targetObj].cls === 'Innocent';
  }
  // Role target
  if (!targetObj || targetObj.type !== 'role') return false;
  if (!cfg.canTargetSelf && targetObj.idx === actorTile.idx) return false;
  if (!cfg.canTargetAnyState && (targetObj.dead || targetObj.arrested)) {
    // Wait: Doppelganger can target investigated alive roles; Vigilante/Good Cop/Stalker alive roles
    if (cfg.roleId === 'Doppelganger' && !targetObj.dead) { /* arrested ok if investigated */ }
    else if (targetObj.dead || targetObj.arrested) return false;
  }
  if (cfg.targetType === 'abilityRole') {
    // Exact Doppelganger.IHaveRoleAbility.validateTarget(): investigated OR arrested, alive, visual role has ability
    if (targetObj.dead || (!targetObj.investigated && !targetObj.arrested)) return false;
    if (!isAbilityRoleId(targetObj.shownRole)) return false;
  }
  if (cfg.targetType === 'surrounding') {
    // Exact Stalker.validateTarget(): surrounding AND target's visual role can_be_disguise
    if (!isSurrounding(actorTile.idx, targetObj.idx, state.size)) return false;
    if (targetObj.dead || targetObj.arrested) return false;
    if (CANNOT_BE_DISGUISE_ROLES.has(targetObj.shownRole)) return false;
  }
  return true;
}

function executeAbility(state, actorIdx, rawTargets) {
  if (state.status !== 'playing') return;
  const actor = state.board[actorIdx];
  const cfg = getAbilityConfig(actor);
  if (!actor || !cfg || actor.abilityUsed || actor.dead) return;

  actor.abilityUsed = true;
  const roles = getRoleTiles(state);
  let targets = rawTargets.slice();

  // Accountant / Scrambler redirection (only for role-selecting abilities!)
  if (cfg.targetType !== 'location' && cfg.targetType !== 'suspectInnocent') {
    if (isTraitorActive(state, 'Scrambler')) {
      const validPool = roles.filter(t => isValidAbilityTarget(state, actor, t, cfg));
      const picked = shuffle(validPool).slice(0, targets.length);
      if (picked.length === targets.length) targets = picked.map(t => t.idx);
    } else if (isUnderlingActive(state, 'Accountant')) {
      const maxAddr = roles.length;
      targets = targets.map(tIdx => {
        const orig = state.board[tIdx];
        const nextAddr = (orig.addr % maxAddr) + 1;
        const shifted = getTileByAddr(state, nextAddr);
        return shifted ? shifted.idx : tIdx;
      });
    }
  }

  // Charmer tainting: any Innocent or Meddler targeting Charmer gets tainted!
  if (cfg.targetType !== 'location' && cfg.targetType !== 'suspectInnocent') {
    const charmer = roles.find(t => t.realRole === 'Charmer' && !t.dead && !t.arrested && !t.tainted);
    if (charmer && targets.includes(charmer.idx) && (actor.realClass === 'Innocent' || actor.realClass === 'Meddler')) {
      actor.tainted = true;
      actor.meta.taintedBy = '魅惑者';
      charmer.meta.taintedAddrs = uniq([...(charmer.meta.taintedAddrs || []), actor.addr]);
    }
  }

  // Strangler: 50% chance to kill each picked role target!
  if (actor.realRole === 'Strangler' && !actor.tainted && cfg.targetType !== 'location' && cfg.targetType !== 'suspectInnocent') {
    for (const tIdx of targets) {
      const target = state.board[tIdx];
      if (target && !target.dead && !target.arrested && Math.random() < 0.5) {
        killRole(state, target, '扼殺者', actor);
        if (state.status !== 'playing') return;
      }
    }
  }

  const lying = isActingLying(actor);
  const role = actor.shownRole;
  const logAbility = (glyph, label, text, kind = 'info') => {
    if (actor.obscured) addLog(state, `🌫️ #${actor.addr} ??????：${obscureText(text)}`, kind);
    else addLog(state, `${glyph} #${actor.addr} ${label}：${text}`, kind);
  };

  if (role === 'Tailor') {
    const a = state.board[targets[0]], b = state.board[targets[1]];
    const same = perceivedAlignment(state, a, 'Tailor') === perceivedAlignment(state, b, 'Tailor');
    const out = lying ? !same : same;
    const msg = fmtSpeech(out ? 'tailor.same' : 'tailor.diff', { a: a.addr, b: b.addr });
    const truthMsg = fmtSpeech(same ? 'tailor.same' : 'tailor.diff', { a: a.addr, b: b.addr });
    pushAnnouncement(actor, msg, state.time, [a.addr, b.addr], truthMsg, lying);
    logAbility('🧵', '裁縫', msg, 'info');
  }
  else if (role === 'Vigilante') {
    // Exact Vigilante.onAbilityUsedAction(): checks getVisualAlignment() == EVIL (kills untainted Fall Guy!)
    const target = state.board[targets[0]];
    const targetVisualEvil = perceivedAlignment(state, target, 'Vigilante') === 'evil';
    const trueMsg = targetVisualEvil
      ? `${fmtSpeech('vigilante.hit', { addr: target.addr })}（視作邪惡）`
      : `${fmtSpeech('vigilante.miss', { addr: target.addr })}（視作善良）`;
    if (!lying && targetVisualEvil) {
      const killed = killRole(state, target, '法外義警', actor);
      const msg = killed ? fmtSpeech('vigilante.hit', { addr: target.addr }) : fmtSpeech('vigilante.miss', { addr: target.addr });
      pushAnnouncement(actor, msg, state.time, [target.addr], msg, false);
      logAbility('🔫', '法外義警', msg, killed ? 'good' : 'warn');
    } else {
      const msg = fmtSpeech('vigilante.miss', { addr: target.addr });
      pushAnnouncement(actor, msg, state.time, [target.addr], trueMsg, lying && targetVisualEvil);
      logAbility('🔫', '法外義警', msg, 'info');
    }
  }
  else if (role === 'Empath') {
    const target = state.board[targets[0]];
    const tAlign = perceivedAlignment(state, target, 'Empath');
    const tLying = isActingLying(target);
    const committed = (tLying && tAlign === 'evil') || (!tLying && tAlign === 'good');
    const out = lying ? !committed : committed;
    const msg = fmtSpeech(out ? 'empath.committed' : 'empath.confused', { addr: target.addr });
    const truthMsg = fmtSpeech(committed ? 'empath.committed' : 'empath.confused', { addr: target.addr });
    pushAnnouncement(actor, msg, state.time, [target.addr], truthMsg, lying);
    logAbility('🧠', '讀心者', msg, 'info');
  }
  else if (role === 'Doppelganger') {
    const target = state.board[targets[0]];
    const tBad = isActingLying(target);
    const badMsg = fmtSpeech('doppelganger.bad');
    if (lying || tBad) {
      const truthMsg = tBad
        ? `${badMsg}（目標確實說謊或被污染）`
        : `（若未說謊會成功複製 #${target.addr}「${getRoleZh(target.shownRole)}」的外觀）`;
      pushAnnouncement(actor, badMsg, state.time, [target.addr], truthMsg, lying && !tBad);
      logAbility('🪞', `替身檢視 #${target.addr}`, badMsg, 'warn');
    } else {
      actor.shownRole = target.shownRole;
      actor.abilityUsed = false;
      actor.meta.abilityDisguise = { roleId: target.shownRole, targetAddr: target.addr };
      const msg = fmtSpeech('doppelganger.copy', { addr: target.addr, role: getRoleZh(target.shownRole) });
      if (msg && msg.trim()) pushAnnouncement(actor, msg, state.time, [target.addr], msg, false);
      if (target.shownRole === 'Researcher') {
        triggerInvestigateAnnouncement(state, actor, false);
      }
      logAbility('🪞', '替身', `成功複製了 #${target.addr}（${getRoleZh(target.shownRole)}）！`, 'good');
    }
  }
  else if (role === 'Researcher') {
    const target = state.board[targets[0]];
    const cls = actor.meta.researchClass || 'Innocent';
    const match = perceivedClass(target) === cls;
    const out = lying ? !match : match;
    const msg = fmtSpeech(out ? 'researcher.yes' : 'researcher.no', { addr: target.addr, cls: getClassZh(cls) });
    const truthMsg = fmtSpeech(match ? 'researcher.yes' : 'researcher.no', { addr: target.addr, cls: getClassZh(cls) });
    pushAnnouncement(actor, msg, state.time, [target.addr], truthMsg, lying);
    logAbility('🔬', '研究員', msg, 'info');
  }
  else if (role === 'Good Cop') {
    const target = state.board[targets[0]];
    const msg = fmtSpeech('goodcop.friend', { addr: target.addr });
    const newAlign = perceivedAlignment(state, actor, 'Good Cop');
    const truthMsg = `${msg}（將 #${target.addr} 轉為${newAlign === 'evil' ? '邪惡' : '善良'}）`;
    pushAnnouncement(actor, msg, state.time, [target.addr], truthMsg, lying);
    if (!lying) {
      if (target.alignment !== newAlign) {
        target.alignment = newAlign;
        target.meta.convertedBy = `${getRoleZh(actor.realRole)}(#${actor.addr})`;
        actor.meta.convertedAddrs = uniq([...(actor.meta.convertedAddrs || []), target.addr]);
      }
    }
    logAbility('👮', '好警察', msg, 'info');
    checkWin(state);
  }
  else if (role === 'Mythomaniac') {
    const pickedRoleId = targets[0];
    actor.shownRole = pickedRoleId;
    actor.pretends = true;
    actor.abilityUsed = !isAbilityRoleId(pickedRoleId);
    actor.meta.abilityDisguise = { roleId: pickedRoleId };
    // Surgin.setDisguiseData / Librarian.onInvestigationAction parity
    if (pickedRoleId === 'Surgeon' && state.time >= 12) actor.meta.surgeonTripped = true;
    if (pickedRoleId === 'Librarian') actor.meta.libStartHour = state.time;
    const msg = fmtSpeech('mythomaniac.copy', { role: getRoleZh(pickedRoleId) });
    if (msg && msg.trim()) pushAnnouncement(actor, msg, state.time, [], msg, false);
    if (!isAbilityRoleId(pickedRoleId) || pickedRoleId === 'Researcher') {
      triggerInvestigateAnnouncement(state, actor, false);
    }
    logAbility('🎭', '偽裝大師', `變身為「${getRoleZh(pickedRoleId)}」！`, 'info');
  }
  else if (role === 'Alerter') {
    const locTile = state.board[targets[0]];
    const cnt = getAdjacentRoles(state, locTile.idx).filter(nb => perceivedAlignment(state, nb, 'Alerter') === 'evil').length;
    const out = !lying ? cnt : pick([0, 1, 2, 3, 4].filter(n => n !== cnt));
    const locName = locTile.locType === 'Crime Scene' ? '犯罪現場' : locTile.locType === 'Clock Tower' ? '鐘樓' : '血跡';
    actor.meta.alerterLocIdx = locTile.idx;
    const msg = fmtSpeech('alerter.count', { loc: locName, n: out });
    const truthMsg = fmtSpeech('alerter.count', { loc: locName, n: cnt });
    pushAnnouncement(actor, msg, state.time, [], truthMsg, lying);
    logAbility('🚨', '報警人', msg, 'info');
  }
  else if (role === 'Politician') {
    const ts = targets.map(i => state.board[i]);
    const evilCnt = ts.filter(t => perceivedAlignment(state, t, 'Politician') === 'evil').length;
    const majEvil = evilCnt >= 2;
    const outEvil = lying ? !majEvil : majEvil;
    const addrs = ts.map(t => t.addr);
    const listStr = addrs.map(a => '#' + a).join('、');
    const msg = fmtSpeech(outEvil ? 'politician.evil' : 'politician.good', { list: listStr });
    const truthMsg = fmtSpeech(majEvil ? 'politician.evil' : 'politician.good', { list: listStr });
    pushAnnouncement(actor, msg, state.time, addrs, truthMsg, lying);
    logAbility('🏛️', '政客', msg, 'info');
  }
  else if (role === 'Stalker') {
    const target = state.board[targets[0]];
    const targetWasTainted = target.tainted;
    actor.shownRole = target.shownRole;
    actor.pretends = true;
    actor.abilityUsed = !isAbilityRoleId(target.shownRole);
    actor.meta.abilityDisguise = { roleId: target.shownRole, targetAddr: target.addr };
    // Surgin.setDisguiseData / Librarian.onInvestigationAction parity when copying disguise
    if (target.shownRole === 'Surgeon' && state.time >= 12) actor.meta.surgeonTripped = true;
    if (target.shownRole === 'Librarian') actor.meta.libStartHour = state.time;
    const msg = fmtSpeech('stalker.copy', { addr: target.addr, role: getRoleZh(target.shownRole) });
    if (msg && msg.trim()) pushAnnouncement(actor, msg, state.time, [target.addr], msg, false);
    if (!isAbilityRoleId(target.shownRole) || target.shownRole === 'Researcher') {
      triggerInvestigateAnnouncement(state, actor, false);
    }
    if (!lying) {
      const killChance = targetWasTainted ? 1.0 : 0.5;
      if (Math.random() < killChance) {
        killRole(state, target, '跟蹤狂', actor);
      }
    }
    logAbility('👤', '跟蹤狂', `複製了 #${target.addr}（${getRoleZh(target.shownRole)}）！`, 'info');
  }

  // Watchmaker: using any ability advances time by +1 hour!
  if (state.status === 'playing' && isUnderlingActive(state, 'Watchmaker')) {
    advanceTime(state, 1);
  }
}

// ============================================================
// Win / Loss Checks
// ============================================================
function checkWin(state) {
  if (state.status !== 'playing') return;
  if (state.rep <= 0) return;
  if (countAliveUnarrestedTrueEvils(state) === 0) {
    state.status = 'won';
    const repBreakdown = [];
    let delta = 0;

    if (!state.publicUnrest) {
      delta += 1;
      repBreakdown.push('破案獎勵 +1');
    } else {
      repBreakdown.push('公眾動盪（無基礎恢復）');
    }
    if (hasQuirk(state, 'Public Favour')) {
      delta += 1;
      repBreakdown.push('公眾偏愛 +1');
    }
    if (hasQuirk(state, 'Swift Justice') && state.time <= 12) {
      delta += 1;
      repBreakdown.push('疾速正義(≤12h) +1');
    }
    // Publisher bonus (also records Publisher.regained for post-game truth review!)
    for (const t of getRoleTiles(state)) {
      if (t.shownRole === 'Publisher' && t.investigated && t.meta.publisherTruthful && t.meta.publisherClientAddr) {
        const client = getTileByAddr(state, t.meta.publisherClientAddr);
        if (client && !client.investigated && !client.dead && !client.arrested) {
          delta += 1;
          t.meta.publisherRegained = true;
          repBreakdown.push(`出版商客戶 #${client.addr} 平安 +1`);
        }
      }
    }

    const oldRep = state.rep;
    state.rep = Math.min(state.maxRep, state.rep + delta);
    state.winSummary = {
      time: state.time,
      oldRep,
      newRep: state.rep,
      repGain: state.rep - oldRep,
      repBreakdown,
    };
    addLog(state, `🎉 案件告破！所有邪惡份子已伏法（耗時 ${state.time}h）。`, 'good');
  }
}

function triggerLoss(state, reason) {
  state.status = 'lost';
  state.lossReason = reason;
  addLog(state, `💀 調查失敗：${reason}`, 'danger');
}

// ============================================================
// Spatial Highlighting Helper (for Mobile Board QoL!)
// ============================================================
function getHighlightsForTile(state, tile, showingTruth = true) {
  if (!tile) return [];
  const res = new Set();
  const size = state.size;
  const addAddr = addr => {
    if (addr == null) return;
    const t = getTileByAddr(state, addr);
    if (t) res.add(t.idx);
  };

  // Post-game Reveal All: exact Steam BoardVisualManager.checkEndHover() dual focus!
  // showingTruth=true -> checkEndHoverTruthFocus() / getRevealLines() (true action targets)
  // showingTruth=false -> checkEndInfoHoverFocus() (original pre-truth speech focus, even if dead/obscured)
  if (state.revealAll && tile.type === 'role') {
    if (showingTruth) {
      const m = tile.meta || {};
      const myZh = getRoleZh(tile.realRole);
      const roles = getRoleTiles(state);
      for (const a of (m.killedAddrs || [])) addAddr(a);
      for (const o of roles) {
        if (o.dead && o.meta?.killedBy === myZh) res.add(o.idx);
        if (o.tainted && o.meta?.taintedBy === myZh) res.add(o.idx);
        if (tile.realRole === 'Kingpin' && o.meta?.turnedEvilBy === myZh) res.add(o.idx);
        if (tile.realRole === 'Barkeep' && o.meta?.barkeepCreated) res.add(o.idx);
        if (o.meta?.convertedBy?.includes(`(#${tile.addr})`)) res.add(o.idx);
      }
      for (const a of (m.taintedAddrs || [])) addAddr(a);
      for (const a of (m.turnedAddrs || [])) addAddr(a);
      for (const a of (m.recruitedAddrs || [])) addAddr(a);
      for (const a of (m.convertedAddrs || [])) addAddr(a);
      for (const a of (m.obscuredAddrs || [])) addAddr(a);
      addAddr(m.bhTargetAddr);
      addAddr(m.barkeepTargetAddr);
      addAddr(m.obscuredAddr);
      addAddr(m.lockedAddr);
      addAddr(m.blockedAddr);
      addAddr(m.wannabeTargetAddr);
      addAddr(m.abilityDisguise?.targetAddr);
      addAddr(m.publisherClientAddr);
      // Recruiter::checkEndHoverTruthFocus() highlights all Meddlers!
      if (tile.realRole === 'Recruiter' && !tile.tainted) {
        for (const o of roles) {
          if (o.idx !== tile.idx && perceivedClass(o) === 'Meddler') res.add(o.idx);
        }
      }
      res.delete(tile.idx);
      return [...res];
    }
    // showingTruth === false (flipped to pre-truth original speech): fall through to speech focus
    // allowing dead & obscured roles and resolving against the revealed real Crime Scene!
    const role = tile.shownRole;
    for (const ann of (tile.announcements || [])) {
      if (ann.refs) for (const addr of ann.refs) addAddr(addr);
    }
    if (role === 'Therapist' || role === 'Gentleman') {
      for (const b of state.board) if (b.type === 'role' && isAdjacent(tile.idx, b.idx, size)) res.add(b.idx);
    } else if (role === 'Hermit' || role === 'Stalker') {
      for (const b of state.board) if (b.type === 'role' && isSurrounding(tile.idx, b.idx, size)) res.add(b.idx);
    } else if (role === 'Blood Hound') {
      const c = getCoords(tile.idx, size);
      for (const b of state.board) {
        const bc = getCoords(b.idx, size);
        if (b.type === 'role' && b.idx !== tile.idx && (bc.r === c.r || bc.c === c.c)) res.add(b.idx);
      }
    } else if (role === 'Teacher') {
      const c = getCoords(tile.idx, size).c;
      for (const b of state.board) {
        if (b.type === 'role' && Math.abs(getCoords(b.idx, size).c - c) === 1) res.add(b.idx);
      }
    } else if (role === 'Broker' || role === 'Witness' || role === 'Iconographer') {
      const csLoc = state.board.find(b => b.type === 'location' && b.locType === 'Crime Scene');
      if (csLoc) {
        if (role === 'Witness') res.add(csLoc.idx);
        else if (role === 'Broker') {
          for (const b of state.board) if (b.type === 'role' && isSurrounding(csLoc.idx, b.idx, size)) res.add(b.idx);
        } else if (role === 'Iconographer') {
          const myD = manhattan(tile.idx, csLoc.idx, size);
          for (const b of state.board) if (b.type === 'role' && manhattan(b.idx, csLoc.idx, size) < myD) res.add(b.idx);
        }
      }
    } else if (role === 'Alerter' && tile.meta?.alerterLocIdx !== undefined) {
      for (const b of state.board) if (b.type === 'role' && isAdjacent(tile.meta.alerterLocIdx, b.idx, size)) res.add(b.idx);
    }
    return [...res];
  }

  if (tile.type === 'role' && tile.investigated && !tile.obscured && !tile.dead) {
    const role = tile.shownRole;
    // Highlight any referenced #X addresses
    for (const ann of tile.announcements) {
      if (ann.refs) {
        for (const addr of ann.refs) {
          addAddr(addr);
        }
      }
    }
    if (role === 'Therapist' || role === 'Gentleman') {
      for (const b of state.board) if (b.type === 'role' && isAdjacent(tile.idx, b.idx, size)) res.add(b.idx);
    } else if (role === 'Hermit' || role === 'Stalker') {
      for (const b of state.board) if (b.type === 'role' && isSurrounding(tile.idx, b.idx, size)) res.add(b.idx);
    } else if (role === 'Blood Hound') {
      const c = getCoords(tile.idx, size);
      for (const b of state.board) {
        const bc = getCoords(b.idx, size);
        if (b.type === 'role' && b.idx !== tile.idx && (bc.r === c.r || bc.c === c.c)) res.add(b.idx);
      }
    } else if (role === 'Teacher') {
      const c = getCoords(tile.idx, size).c;
      for (const b of state.board) {
        if (b.type === 'role' && Math.abs(getCoords(b.idx, size).c - c) === 1) res.add(b.idx);
      }
    } else if (role === 'Broker' || role === 'Witness' || role === 'Iconographer') {
      // Do NOT reveal real Crime Scene if Cleanup Crew disguised it as Blood Trace!
      const bloodTraces = state.board.filter(b => b.type === 'location' && (b.shownLocType === 'Crime Scene' || b.shownLocType === 'Blood Trace'));
      for (const loc of bloodTraces) {
        if (role === 'Witness') res.add(loc.idx);
        else if (role === 'Broker') {
          for (const b of state.board) if (b.type === 'role' && isSurrounding(loc.idx, b.idx, size)) res.add(b.idx);
        } else if (role === 'Iconographer') {
          const myD = manhattan(tile.idx, loc.idx, size);
          for (const b of state.board) if (b.type === 'role' && manhattan(b.idx, loc.idx, size) < myD) res.add(b.idx);
        }
      }
    } else if (role === 'Alerter' && tile.meta.alerterLocIdx !== undefined) {
      for (const b of state.board) if (b.type === 'role' && isAdjacent(tile.meta.alerterLocIdx, b.idx, size)) res.add(b.idx);
    }
  }
  return [...res];
}

// ============================================================
// Between-Case Post-Choice / Stamp System
// Exact port of Steam Assembly-CSharp.dll (build 27293185):
//   OfficeLeadProgressionManager + LeadProgressionManager
// ============================================================
const MAX_RUN_STAMPS = 10;

const QUIRK_QUOTES = [
  '「局勢走向已經不可同日而語，好戲要開場了。」',
  '「辛迪加有自己的規則，但現在輪到我們改變規則了。」',
  '「在辛迪加的施壓下，城市正在悄然變化。」',
];

const DELAY_QUOTES = [
  '「我需要更多時間！」',
  '「事情比我們想像的還要嚴重……」',
];

function getLeadRolePoolForStamps(run) {
  return (Array.isArray(run.leadRoles) && run.leadRoles.length > 0)
    ? run.leadRoles
    : getUnlockedRoles(run.tier);
}

// filterMode: 'ALL' | 'ONLY_GOOD' | 'ONLY_BAD' (also accepts legacy boolean true -> 'ONLY_GOOD')
function getEligibleQuirksForRun(run, filterMode = 'ALL', excludeIds = [], ignoreActiveIds = []) {
  const mode = filterMode === true ? 'ONLY_GOOD' : (filterMode === false ? 'ALL' : filterMode);
  const active = run.quirks.filter(q => !ignoreActiveIds.includes(q));
  return getUnlockedQuirks(run.tier, run.mode).filter(qid => {
    if (active.includes(qid) || excludeIds.includes(qid)) return false;
    if (mode === 'ONLY_GOOD' && QUIRKS[qid].kind !== 'pos') return false;
    if (mode === 'ONLY_BAD' && QUIRKS[qid].kind !== 'neg') return false;
    if (isQuirkMutexBlocked(active, qid)) return false;
    if (isQuirkRoleBlocked(run.neverInPlay, qid)) return false;
    return true;
  });
}

// Exact LeadProgressionManager.tryCreateReputationGainEvent() weighted rep gain roll
function rollWeightedRepGainFromOdds(run, weightsArr) {
  const space = run.maxRep - run.rep;
  if (space <= 0) return 0;
  const odds = (Array.isArray(weightsArr) && weightsArr.length > 0) ? weightsArr : [6, 3, 1];
  const maxGain = Math.min(odds.length, space);
  const pairs = [];
  for (let i = 0; i < maxGain; i++) {
    const w = odds[i] > 0 ? odds[i] : 1;
    pairs.push([i + 1, w]);
  }
  return pairs.length ? pickWeighted(pairs) : 0;
}

function getAllRoleStampCount(run) {
  return run.alwaysInPlay.length + run.neverInPlay.length + run.alwaysSuspected.length;
}

function getTotalClueCount(run) {
  return run.quirks.length + getAllRoleStampCount(run);
}

function getAllRemovableStamps(run) {
  const list = [];
  for (const q of run.quirks) list.push({ kind: 'quirk', id: q });
  for (const r of run.alwaysInPlay) list.push({ kind: 'always_in_play', id: r });
  for (const r of run.neverInPlay) list.push({ kind: 'never_in_play', id: r });
  for (const r of run.alwaysSuspected) list.push({ kind: 'always_suspected', id: r });
  return list;
}

function conflictsWithBarkeepDrunkard(run, roleId, stampType) {
  if (stampType !== 'always_in_play' && stampType !== 'always_suspected') return false;
  const other = roleId === 'Barkeep' ? 'Drunkard' : roleId === 'Drunkard' ? 'Barkeep' : null;
  if (!other || run.neverInPlay.includes(other)) return false;
  return run.primeSuspects.includes(other) || run.alwaysInPlay.includes(other) || run.alwaysSuspected.includes(other);
}

function makeRoleStampCard(run, allowedClasses, hidden, usedRolesInBatch, allowedSubTypes = null) {
  if (getTotalClueCount(run) >= MAX_RUN_STAMPS) return null;
  const stamped = new Set([...run.alwaysInPlay, ...run.neverInPlay, ...run.alwaysSuspected, ...usedRolesInBatch]);
  const basePool = getLeadRolePoolForStamps(run);
  const pool = basePool.filter(id =>
    ROLES[id] && allowedClasses.includes(ROLES[id].cls) && !stamped.has(id)
  );
  if (pool.length === 0) return null;

  const subTypes = Array.isArray(allowedSubTypes) && allowedSubTypes.length > 0
    ? shuffle(allowedSubTypes.slice())
    : (typeof allowedSubTypes === 'string' && allowedSubTypes)
      ? [allowedSubTypes]
      : shuffle(['always_suspected', 'always_in_play', 'never_in_play']);

  let chosenRole = null;
  let subType = null;
  for (const st of subTypes) {
    const cands = pool.filter(id =>
      (st !== 'always_suspected' || !run.primeSuspects.includes(id)) &&
      !conflictsWithBarkeepDrunkard(run, id, st)
    );
    if (cands.length > 0) {
      chosenRole = pick(cands);
      subType = st;
      break;
    }
  }
  if (!chosenRole) return null;
  usedRolesInBatch.push(chosenRole);
  const r = ROLES[chosenRole];

  if (hidden) {
    const clsLabel = allowedClasses.map(getClassZh).join('／');
    return {
      type: subType,
      roleId: chosenRole,
      hidden: true,
      iconStyle: 'qmark',
      glyph: '??',
      title: '批准監視身份',
      desc: `隨機獲得一個身份印章（${clsLabel}）。`,
      quote: '「這份檔案被列為機密，批准簽字後才會拆封。」',
      badge: '🕶️ 機密身份',
      kind: 'neutral',
    };
  }

  if (subType === 'always_suspected') {
    return {
      type: 'always_suspected',
      roleId: chosenRole,
      roleCls: r.cls,
      roleZh: r.zh,
      effectSuffix: '始終被列為嫌疑人。',
      hidden: false,
      glyph: r.glyph,
      title: `懷疑${r.zh}。`,
      desc: `${r.zh}始終被列為嫌疑人。`,
      quote: '「我在這一帶見過這傢伙，應該把他列為嫌疑人。」',
      badge: '🔎 始終嫌疑',
      kind: 'neutral',
    };
  }
  if (subType === 'never_in_play') {
    return {
      type: 'never_in_play',
      roleId: chosenRole,
      roleCls: r.cls,
      roleZh: r.zh,
      effectSuffix: '永遠不會在場。',
      hidden: false,
      glyph: r.glyph,
      title: `赦免${r.zh}。`,
      desc: `${r.zh}永遠不會在場。`,
      quote: '「偵探，這傢伙有不在場證明，得排除他。」',
      badge: '🚫 永不在場',
      kind: (r.cls === 'Underling' || r.cls === 'Traitor') ? 'pos' : 'neutral',
    };
  }
  return {
    type: 'always_in_play',
    roleId: chosenRole,
    roleCls: r.cls,
    roleZh: r.zh,
    effectSuffix: '始終在場。',
    hidden: false,
    glyph: r.glyph,
    title: `監視${r.zh}。`,
    desc: `${r.zh}始終在場。`,
    quote: '「偵探，我不確定這合不合法，但有的人我們最好還是盯一下。」',
    badge: '👁️ 始終在場',
    kind: r.cls === 'Innocent' ? 'pos' : 'neg',
  };
}

function makeAbilityRoleHiddenCard(run, usedRolesInBatch, hidden = true) {
  if (getTotalClueCount(run) >= MAX_RUN_STAMPS) return null;
  const stamped = new Set([...run.alwaysInPlay, ...run.neverInPlay, ...run.alwaysSuspected, ...usedRolesInBatch]);
  const pool = getLeadRolePoolForStamps(run).filter(id =>
    ROLES[id] && ROLES[id].ability && !stamped.has(id) && !conflictsWithBarkeepDrunkard(run, id, 'always_in_play')
  );
  if (pool.length === 0) return null;
  const chosenRole = pick(pool);
  usedRolesInBatch.push(chosenRole);
  if (!hidden) {
    const r = ROLES[chosenRole];
    return {
      type: 'always_in_play',
      roleId: chosenRole,
      roleCls: r.cls,
      roleZh: r.zh,
      effectSuffix: '始終在場。',
      hidden: false,
      glyph: r.glyph,
      title: `監視${r.zh}。`,
      desc: `${r.zh}始終在場。`,
      quote: '「偵探，我不確定這合不合法，但有的人我們最好還是盯一下。」',
      badge: '👁️ 技能身份',
      kind: 'pos',
    };
  }
  return {
    type: 'always_in_play',
    roleId: chosenRole,
    hidden: true,
    isAbilityHidden: true,
    iconStyle: 'qmark',
    glyph: '??',
    title: '批准監視有能力的身份',
    desc: '一名帶有主動技能的隨機身份始終在場。',
    quote: '「偵探，我不確定這合不合法，但有的人我們最好還是盯一下。」',
    badge: '🕶️ 機密技能身份',
    kind: 'pos',
  };
}

function makeQuirkAddCard(run, filterMode, hidden, usedQuirksInBatch) {
  if (getTotalClueCount(run) >= MAX_RUN_STAMPS) return null;
  const pool = getEligibleQuirksForRun(run, filterMode, usedQuirksInBatch);
  if (pool.length === 0) return null;
  const qid = pick(pool);
  usedQuirksInBatch.push(qid);
  const q = QUIRKS[qid];
  if (hidden) {
    const isGoodOnly = (filterMode === 'ONLY_GOOD' || filterMode === true);
    const isBadOnly = (filterMode === 'ONLY_BAD');
    return {
      type: 'quirk',
      quirkId: qid,
      hidden: true,
      iconStyle: 'mystery-box',
      glyph: '??',
      title: '調查異常',
      desc: isGoodOnly ? '隨機獲得一個正面異常印章。'
        : isBadOnly ? '隨機獲得一個負面混亂統治印章。'
        : '隨機獲得一個混亂統治印章。',
      quote: pick(QUIRK_QUOTES),
      badge: isGoodOnly ? '🕶️ 機密正面異常' : '🕶️ 機密異常',
      kind: isGoodOnly ? 'pos' : 'neutral',
    };
  }
  return {
    type: 'quirk',
    quirkId: qid,
    hidden: false,
    iconStyle: 'quirk-disc',
    glyph: q.kind === 'pos' ? '👁️' : '⚡',
    title: q.zh,
    titleSub: q.id,
    desc: q.desc,
    quote: pick(QUIRK_QUOTES),
    badge: q.kind === 'pos' ? '✨ 正面異常' : '⚡ 混亂統治',
    kind: q.kind === 'pos' ? 'quirk-pos' : 'quirk-neg',
  };
}

function makeRepCard(run, fixedGain = null, weightsArr = null) {
  if (run.rep >= run.maxRep) return null;
  let gain = fixedGain !== null ? fixedGain : rollWeightedRepGainFromOdds(run, weightsArr);
  if (gain <= 0) return null;
  // Exact ReputationGainEvent.isValidForCurrentLead(): rep <= maxRep - rep_gain
  if (run.rep > run.maxRep - gain) return null;
  return {
    type: 'rep',
    amount: gain,
    iconStyle: 'rep-seal',
    glyph: 'REP GAIN',
    title: '公眾認可',
    desc: `恢復 ${gain} 點聲望。`,
    quote: '「辛迪加阻止不了我。」',
    badge: `⭐ 聲望 +${gain}`,
    kind: 'pos',
  };
}

function makeClericalErrorCard(run, usedFlipRoles) {
  const cands = [
    ...run.alwaysInPlay.filter(id => !usedFlipRoles.includes(id)).map(id => ({ id, from: 'always_in_play', to: 'never_in_play' })),
    ...run.neverInPlay.filter(id => !usedFlipRoles.includes(id) && !conflictsWithBarkeepDrunkard(run, id, 'always_in_play')).map(id => ({ id, from: 'never_in_play', to: 'always_in_play' })),
  ];
  if (cands.length === 0) return null;
  const pickObj = pick(cands);
  usedFlipRoles.push(pickObj.id);
  const r = ROLES[pickObj.id];
  const fromZh = pickObj.from === 'always_in_play' ? '始終在場' : '永遠不會在場';
  const toZh = pickObj.to === 'always_in_play' ? '始終在場' : '永遠不會在場';
  return {
    type: 'clerical_error',
    roleId: pickObj.id,
    from: pickObj.from,
    to: pickObj.to,
    roleCls: r.cls,
    roleZh: r.zh,
    effectSuffix: `由「${fromZh}」反轉為「${toZh}」。`,
    glyph: '📑',
    title: '文書錯誤',
    desc: `${r.zh}由「${fromZh}」反轉為「${toZh}」。`,
    quote: '「檔案室好像把這份文件歸錯抽屜了……」',
    badge: '🔁 反轉印章',
    kind: 'neutral',
  };
}

function makeReconsiderQuirkCard(run, usedQuirksInBatch) {
  if (run.quirks.length === 0) return null;
  const oldQid = pick(run.quirks);
  const newPool = getEligibleQuirksForRun(run, 'ALL', [...usedQuirksInBatch, oldQid], [oldQid]);
  if (newPool.length === 0) return null;
  const newQid = pick(newPool);
  usedQuirksInBatch.push(newQid);
  const oldQ = QUIRKS[oldQid];
  return {
    type: 'reconsider_quirk',
    oldQuirkId: oldQid,
    newQuirkId: newQid,
    iconStyle: 'qmark',
    glyph: '??',
    title: `用新的異常替換${oldQ.zh}`,
    desc: `將${oldQ.zh}替換為另一個隨機的混亂統治印章。`,
    quote: '「我以前見過這種把戲，辛迪加想騙我們！」',
    badge: '🔄 替換異常',
    kind: 'neutral',
  };
}

function makeReconsider3SuspectsCard(run) {
  const existing = [
    ...run.alwaysInPlay.map(id => ({ kind: 'always_in_play', id })),
    ...run.neverInPlay.map(id => ({ kind: 'never_in_play', id })),
    ...run.alwaysSuspected.map(id => ({ kind: 'always_suspected', id })),
  ];
  if (existing.length < 3) return null;
  const stampedSet = new Set(existing.map(x => x.id));
  const freshNonTraitors = getLeadRolePoolForStamps(run).filter(id =>
    ROLES[id] && ROLES[id].cls !== 'Traitor' && !stampedSet.has(id)
  );
  if (freshNonTraitors.length < 3) return null;
  return {
    type: 'reconsider_3_suspects',
    iconStyle: 'qmark',
    glyph: '??',
    title: '重新考慮 3 名嫌疑人',
    desc: '用 3 個新的身份印章替換 3 個隨機身份印章。',
    quote: '「偵探，也許我們最好換個角度來看？」',
    badge: '🃏 洗牌 3 嫌疑人',
    kind: 'neutral',
  };
}

function formatRemovableStampLabel(rm) {
  if (rm.kind === 'quirk') return QUIRKS[rm.id].zh;
  if (rm.kind === 'always_in_play') return `監視${getRoleZh(rm.id)}。`;
  if (rm.kind === 'never_in_play') return `赦免${getRoleZh(rm.id)}。`;
  return `懷疑${getRoleZh(rm.id)}。`;
}

function makeRuleOutCard(run, usedRemovedKeys = null) {
  const all = getAllRemovableStamps(run).filter(rm =>
    !usedRemovedKeys || !usedRemovedKeys.has(`${rm.kind}:${rm.id}`)
  );
  if (all.length === 0) return null;
  const target = pick(all);
  if (usedRemovedKeys) usedRemovedKeys.add(`${target.kind}:${target.id}`);
  const label = formatRemovableStampLabel(target);
  return {
    type: 'rule_out',
    targetStamp: target,
    iconStyle: 'qmark',
    glyph: '??',
    title: `移除${label}`,
    desc: `移除${label}`,
    quote: '「我們一定是在某個環節被耍了。」',
    badge: '🧹 移除印章',
    kind: 'pos',
  };
}

// Exact PlusOneCaseEvent.isValidForCurrentLead(): !(max_case > 10), available across all modes!
function makeDelayCard(run) {
  if (run.casesTotal > 10) return null;
  return {
    type: 'delay',
    iconStyle: 'delay-stamp',
    glyph: '+1',
    title: '延期',
    desc: '當前檔案需額外完成一個案件。',
    quote: pick(DELAY_QUOTES),
    badge: `📅 ${run.casesTotal}→${run.casesTotal + 1} 案`,
    kind: 'neg',
  };
}

// Exact FillOutWithRandomRolesEvent.isValidForCurrentLead(): clues.Count < 10 & enough non-Traitor roles
function makeBreakthroughCard(run) {
  const needed = MAX_RUN_STAMPS - getTotalClueCount(run);
  if (needed <= 0) return null;
  const stampedSet = new Set([...run.alwaysInPlay, ...run.neverInPlay, ...run.alwaysSuspected]);
  const avail = getLeadRolePoolForStamps(run).filter(id =>
    ROLES[id] && ROLES[id].cls !== 'Traitor' && !stampedSet.has(id)
  );
  if (avail.length < needed) return null;
  return {
    type: 'breakthrough',
    iconStyle: 'qmark',
    glyph: '??',
    title: '瞬間突破',
    desc: `添加隨機身份印章，直到總共有 ${MAX_RUN_STAMPS} 個印章。`,
    quote: '「原來是這樣！我明白了！」',
    badge: '💡 瞬間突破',
    kind: 'neutral',
  };
}

// ============================================================
// Exact LeadProgressionManager & OfficeLeadProgressionManager Pools
// ============================================================
function getRepGainOddsDiffFromDifficulty(mode) {
  if (mode === 'easy') return 150;
  if (mode === 'challenge') return -100;
  return 0;
}

function buildPositiveRoleOrQuirkPool(tier) {
  return [
    { kind: 'ROLE',  show: true,  classes: ['Innocent'], subTypes: ['always_in_play', 'always_suspected'], w: 1400 - 10 * tier },
    { kind: 'QUIRK', show: true,  filter: 'ONLY_GOOD', w: 1300 + 15 * tier },
    { kind: 'ROLE',  show: true,  classes: ['Meddler'],  subTypes: ['never_in_play'], w: 500 - 10 * tier },
  ];
}

function buildPositiveRoleOrQuirkComplexPool(tier) {
  return [
    { kind: 'QUIRK', show: true,  filter: 'ONLY_GOOD', w: 1300 + 15 * tier },
    { kind: 'ROLE',  show: true,  classes: ['Innocent'], subTypes: ['always_suspected'], w: 1200 - 10 * tier },
    { kind: 'ROLE',  show: true,  classes: ['Meddler', 'Underling'], subTypes: ['never_in_play'], w: 800 - 10 * tier },
    { kind: 'QUIRK', show: false, filter: 'ONLY_GOOD', w: 600 + 15 * tier },
    { kind: 'ROLE',  show: true,  classes: ['Innocent'], subTypes: ['always_in_play'], w: 500 - 10 * tier },
  ];
}

function buildOfficePositiveChoice1(tier, mode) {
  const isChal = mode === 'challenge';
  const repWeights = (tier > 5 || isChal) ? [7, 4] : [6, 3, 1];
  return [
    ...buildPositiveRoleOrQuirkPool(tier),
    { kind: 'REP', repWeights, w: 1100 - 5 * tier + getRepGainOddsDiffFromDifficulty(mode) },
  ];
}

function buildOfficePositiveChoice2(tier, mode) {
  const isChal = mode === 'challenge';
  const repWeights = (tier > 5 || isChal) ? [7, 4] : [6, 3, 1];
  return [
    ...buildPositiveRoleOrQuirkComplexPool(tier),
    { kind: 'REP', repWeights, w: 1200 - 5 * tier + getRepGainOddsDiffFromDifficulty(mode) },
  ];
}

function pickOfficeRandomPositivePool(tier, mode, complexOddsPct) {
  return (randInt(0, 99) < complexOddsPct)
    ? buildOfficePositiveChoice2(tier, mode)
    : buildOfficePositiveChoice1(tier, mode);
}

function buildManipulationPool(tier) {
  return [
    { kind: 'INVERT_ROLE',     w: 1200 },
    { kind: 'REPLACE_QUIRK',   w: 900 },
    { kind: 'REPLACE_3_ROLES', w: 800 },
    { kind: 'PLUS_ONE_CASE',   w: 300 + 15 * tier },
    { kind: 'REMOVE_CLUE',     w: 100 },
  ];
}

function buildNeutralRoleAndManipPool() {
  return [
    { kind: 'ROLE',            show: true, classes: ['Underling'], subTypes: null, w: 1200 },
    { kind: 'ROLE',            show: true, classes: ['Meddler'],   subTypes: null, w: 1100 },
    { kind: 'ROLE',            show: true, classes: ['Innocent'],  subTypes: ['never_in_play'], w: 600 },
    { kind: 'REPLACE_3_ROLES', w: 600 },
    { kind: 'INVERT_ROLE',     w: 300 },
    { kind: 'PLUS_ONE_CASE',   w: 300 },
    { kind: 'FILL_OUT_ROLES',  w: 100 },
    { kind: 'REMOVE_CLUE',     w: 50 },
  ];
}

function pickOfficeRandomMidPool(tier, neutralOddsPct) {
  return (randInt(0, 99) < neutralOddsPct)
    ? buildNeutralRoleAndManipPool()
    : buildManipulationPool(tier);
}

function buildNeutralChaoticPool() {
  return [
    { kind: 'INVERT_ROLE',     w: 1000 },
    { kind: 'REPLACE_3_ROLES', w: 900 },
    { kind: 'ROLE',            show: true, classes: ['Underling'], subTypes: null, w: 900 },
    { kind: 'ROLE',            show: true, classes: ['Meddler'],   subTypes: null, w: 800 },
    { kind: 'ROLE',            show: true, classes: ['Innocent'],  subTypes: null, w: 700 },
    { kind: 'QUIRK',           show: true, filter: 'ALL', w: 600 },
    { kind: 'PLUS_ONE_CASE',   w: 500 },
    { kind: 'FILL_OUT_ROLES',  w: 300 },
    { kind: 'REMOVE_CLUE',     w: 100 },
  ];
}

function buildNegativeQuirkPool(tier) {
  return [
    { kind: 'QUIRK', show: true,  filter: 'ONLY_BAD', w: 1300 - 15 * tier },
    { kind: 'QUIRK', show: false, filter: 'ALL',      w: 300 + 15 * tier },
  ];
}

function buildNegativeRoleOrQuirkPool(tier) {
  return [
    { kind: 'ROLE',  show: true, classes: ['Underling'], subTypes: ['always_in_play', 'always_suspected'], w: 1400 - 15 * tier },
    { kind: 'QUIRK', show: true, filter: 'ONLY_BAD', w: 1300 + 25 * tier },
    { kind: 'ROLE',  show: true, classes: ['Meddler'],   subTypes: ['always_suspected'], w: 500 - 10 * tier },
  ];
}

function pickOfficeRandomNegativePool(tier, quirkOnlyOddsPct) {
  return (randInt(0, 99) < quirkOnlyOddsPct)
    ? buildNegativeQuirkPool(tier)
    : buildNegativeRoleOrQuirkPool(tier);
}

// Exact LeadProgressionManager.negativeRoleOrQuirkChoiceComplexWithExtraCase():
// calls positiveRoleOrQuirkChoiceComplex() + PLUS_ONE_CASE (weight 900)
function buildCase5ComplexWithExtraCasePool(tier) {
  return [
    ...buildPositiveRoleOrQuirkComplexPool(tier),
    { kind: 'PLUS_ONE_CASE', w: 900 },
  ];
}

function buildTraitorChoicePool(tier) {
  return [
    { kind: 'ROLE',            show: true, classes: ['Traitor'], subTypes: ['always_in_play'],   w: 2000 - 25 * tier },
    { kind: 'ROLE',            show: true, classes: ['Traitor'], subTypes: ['always_suspected'], w: 1800 },
    { kind: 'ROLE',            show: true, classes: ['Traitor'], subTypes: ['never_in_play'],    w: 1300 + 25 * tier },
    { kind: 'INVERT_ROLE',     w: 300 },
    { kind: 'REPLACE_QUIRK',   w: 200 },
    { kind: 'REPLACE_3_ROLES', w: 200 },
    { kind: 'REMOVE_CLUE',     w: 50 },
  ];
}

function pickOfficeRandomChoicePool(tier, mode, negOddsPct, midOddsPct) {
  const r = randInt(0, 99);
  if (r < midOddsPct) return pickOfficeRandomMidPool(tier, 50);
  if (r < negOddsPct + midOddsPct) return pickOfficeRandomNegativePool(tier, 50);
  return pickOfficeRandomPositivePool(tier, mode, 50);
}

function buildOfficeBackupPool(tier) {
  return [
    { kind: 'ROLE',            show: true,  classes: ['Innocent', 'Meddler', 'Underling'], subTypes: null, w: 1200 - 8 * tier },
    { kind: 'QUIRK',           show: true,  filter: 'ALL', w: 800 + 10 * tier },
    { kind: 'QUIRK',           show: false, filter: 'ALL', w: 200 + 10 * tier },
    { kind: 'REP',             repWeights: tier <= 5 ? [6, 4] : [7, 3], w: 750 - 6 * tier },
    { kind: 'REPLACE_QUIRK',   w: 700 },
    { kind: 'INVERT_ROLE',     w: 600 },
    { kind: 'REPLACE_3_ROLES', w: 500 },
    { kind: 'REMOVE_CLUE',     w: 400 },
  ];
}

// Exact LeadProgressionManager.getEventChoicesFromWeightedList() + tryCreateLeadEvent()
function drawChoicesFromWeightedList(run, rawEntries, wanted = 3) {
  const activePool = rawEntries
    .filter(e => e.w > 0)
    .map(e => ({ ...e, exhausted: false }));

  const stamps = [];
  const usedRoles = [];
  const usedQuirks = [];
  const usedFlips = [];
  const usedRemoved = new Set();
  let hasRep = false;
  let hasHiddenRole = false;
  let hasHiddenQuirk = false;
  let safety = 0;

  while (stamps.length < wanted && safety < 40) {
    safety++;
    const avail = activePool.filter(e => !e.exhausted && e.w > 0);
    if (avail.length === 0) break;
    const entry = pickWeighted(avail.map(e => [e, e.w]));

    let card = null;
    let mod = 'REMOVE'; // WeightsModification: REMOVE(0), NONE(1), MINUS_500(2)

    if (entry.kind === 'ROLE') {
      // Exact tryCreateRoleClue(): at most 1 hidden role card per batch (auto-flips to visible)
      const showExact = entry.show || hasHiddenRole;
      card = makeRoleStampCard(run, entry.classes, !showExact, usedRoles, entry.subTypes);
      if (card) {
        if (!showExact) hasHiddenRole = true;
        mod = 'MINUS_500';
      }
    } else if (entry.kind === 'QUIRK') {
      // Exact tryCreateQuirkClue(): at most 1 hidden quirk card per batch (auto-flips to visible)
      const showReal = entry.show || hasHiddenQuirk;
      card = makeQuirkAddCard(run, entry.filter, !showReal, usedQuirks);
      if (card) {
        if (!showReal) hasHiddenQuirk = true;
        mod = 'MINUS_500';
      }
    } else if (entry.kind === 'REP') {
      if (!hasRep) {
        card = makeRepCard(run, null, entry.repWeights);
        if (card) hasRep = true;
      }
      mod = 'REMOVE';
    } else if (entry.kind === 'ABILITY_ROLE') {
      card = makeAbilityRoleHiddenCard(run, usedRoles, !entry.show);
      mod = 'REMOVE';
    } else if (entry.kind === 'INVERT_ROLE') {
      card = makeClericalErrorCard(run, usedFlips);
      mod = 'REMOVE';
    } else if (entry.kind === 'REPLACE_QUIRK') {
      card = makeReconsiderQuirkCard(run, usedQuirks);
      mod = 'REMOVE';
    } else if (entry.kind === 'REPLACE_3_ROLES') {
      card = makeReconsider3SuspectsCard(run);
      mod = 'REMOVE';
    } else if (entry.kind === 'REMOVE_CLUE') {
      card = makeRuleOutCard(run, usedRemoved);
      mod = 'REMOVE';
    } else if (entry.kind === 'PLUS_ONE_CASE') {
      card = makeDelayCard(run);
      mod = 'REMOVE';
    } else if (entry.kind === 'FILL_OUT_ROLES') {
      card = makeBreakthroughCard(run);
      mod = 'REMOVE';
    }

    if (card) stamps.push(card);
    if (mod === 'MINUS_500') {
      entry.w = Math.max(1, entry.w - 500);
    } else if (mod === 'REMOVE') {
      entry.exhausted = true;
    }
  }

  return stamps;
}

function generatePostCaseStamps(run) {
  const remainingAfterThis = run.casesTotal - run.caseIndex;
  const isChal = run.mode === 'challenge';
  const ci = run.caseIndex; // 1..casesTotal-1 (completed case count, matches Lead.current_case)
  const tier = run.tier;

  // 1. Priority Mandatory: Expand Jurisdiction (3x3 -> 4x4)
  // Exact LeadProgressionManager.getSizeIncreaseProgress():
  // Easy: T1-T4 after Case 3, T5-T6 after Case 2; Standard: T1-T2 after Case 3, T3-T4 after Case 2;
  // Challenge: T1 after Case 3, T2 after Case 2.
  if (run.boardSize === 3) {
    const expandAt = run.sizeIncreaseAt ?? getSizeIncreaseProgress(run.mode, tier);
    const mustExpand = expandAt > 0 && ci >= expandAt;
    if (mustExpand) {
      return {
        mandatory: true,
        stageLabel: '強制進度事件',
        stamps: [{
          type: 'expand',
          newSize: 4,
          iconStyle: 'expand-box',
          glyph: '⤢',
          title: '管轄擴張',
          desc: '該檔案剩餘的案件會在更大的網格上進行。',
          quote: '「辛迪加的勢力擴大了……」',
          badge: '🗺️ 管轄擴張 · 4×4',
          kind: 'mandatory',
        }],
      };
    }
  }

  // 2. Priority Mandatory: Public Unrest (民眾騷亂)
  // Exact OfficeLeadProgressionManager.getPublicUnrestProgress():
  // Easy: never | Standard: T7-T8=3, T9=4 | Challenge: T5-T6=3, T7=4, T8=5, T9=6
  const unrestThresh = getPublicUnrestThreshold(run.mode, tier);
  if (!run.publicUnrest && unrestThresh > 0 && remainingAfterThis <= unrestThresh) {
    return {
      mandatory: true,
      stageLabel: '高階強制事件',
      stamps: [{
        type: 'public_unrest',
        iconStyle: 'unrest-seal',
        glyph: '!!!',
        title: '民眾騷亂',
        desc: '解決案件時，你不再恢復聲望。',
        quote: '「街頭已經發生暴亂了！他們要徹底消滅辛迪加。」',
        badge: '🔥 公眾動盪',
        kind: 'neg',
      }],
    };
  }

  // 3. Priority: Right before the Final Case (ci === casesTotal - 1) -> getTraitorChoice()
  if (remainingAfterThis === 1) {
    let stamps = drawChoicesFromWeightedList(run, buildTraitorChoicePool(tier), 3);
    if (stamps.length === 0) stamps = drawChoicesFromWeightedList(run, buildOfficeBackupPool(tier), 3);
    return { mandatory: stamps.length === 1, stageLabel: '最後一案前 · 叛徒壓軸池', stamps };
  }

  // 4. Priority: 2nd-to-last choice when ci > 5 (ci === casesTotal - 2) -> getRandomPositiveChoice(tier * 10)
  if (ci > 5 && remainingAfterThis === 2) {
    let stamps = drawChoicesFromWeightedList(run, pickOfficeRandomPositivePool(tier, run.mode, tier * 10), 3);
    if (stamps.length === 0) stamps = drawChoicesFromWeightedList(run, buildOfficeBackupPool(tier), 3);
    return { mandatory: stamps.length === 1, stageLabel: `第 ${ci} 案後 · 終局前補給池`, stamps };
  }

  // 5. Case 4 Fixed 6-Item Priority List (take first 3 valid in exact DLL order!)
  if (ci === 4) {
    const usedRoles = [];
    const usedQuirks = [];
    const usedRemoved = new Set();
    const repCap = tier <= 4 ? 3 : 2;
    const repGain = Math.min(Math.max(run.maxRep - run.rep, 1), repCap);
    const fixedOrder = [
      () => makeRepCard(run, repGain),
      () => makeRoleStampCard(run, ['Innocent'], false, usedRoles, ['always_in_play']),
      () => makeQuirkAddCard(run, 'ONLY_GOOD', false, usedQuirks),
      () => makeRoleStampCard(run, ['Underling'], false, usedRoles, ['never_in_play']),
      () => makeAbilityRoleHiddenCard(run, usedRoles, true),
      () => makeRuleOutCard(run, usedRemoved),
    ];
    let stamps = [];
    for (const builder of fixedOrder) {
      if (stamps.length >= 3) break;
      const card = builder();
      if (card) stamps.push(card);
    }
    if (stamps.length === 0) stamps = drawChoicesFromWeightedList(run, buildOfficeBackupPool(tier), 3);
    return { mandatory: stamps.length === 1, stageLabel: '第 4 案後 · 固定補給池', stamps };
  }

  // 6. Exact OfficeLeadProgressionManager.tryGetWantedChoices() switch(current_case)
  let stageLabel = '';
  let pool = [];
  if (ci === 1) {
    if (isChal && tier > 4) {
      stageLabel = '第 1 案後 · 高階挑戰負面池';
      pool = pickOfficeRandomNegativePool(tier, tier * 5);
    } else {
      stageLabel = '第 1 案後 · 初期正面池';
      pool = pickOfficeRandomPositivePool(tier, run.mode, tier * 5);
    }
  } else if (ci === 2) {
    stageLabel = '第 2 案後 · 進階正面池';
    pool = pickOfficeRandomPositivePool(tier, run.mode, 45 + tier * 6);
  } else if (ci === 3) {
    stageLabel = '第 3 案後 · 負面轉折池';
    pool = pickOfficeRandomNegativePool(tier, 50);
  } else if (ci === 5) {
    stageLabel = '第 5 案後 · 複合補給與延期池';
    pool = buildCase5ComplexWithExtraCasePool(tier);
  } else if (ci === 6) {
    if (tier < 3 && !isChal) {
      stageLabel = '第 6 案後 · 低階正面池';
      pool = pickOfficeRandomPositivePool(tier, run.mode, 20 + tier * 7);
    } else {
      stageLabel = '第 6 案後 · 中立與操作池';
      pool = pickOfficeRandomMidPool(tier, 50);
    }
  } else if (ci === 7) {
    if (tier >= 3 || isChal) {
      stageLabel = '第 7 案後 · 負面異常池';
      pool = buildNegativeQuirkPool(tier);
    } else {
      stageLabel = '第 7 案後 · 中立與操作池';
      pool = pickOfficeRandomMidPool(tier, 30);
    }
  } else if (ci === 8) {
    stageLabel = '第 8 案後 · 混亂中立池';
    pool = buildNeutralChaoticPool();
  } else {
    // ci >= 9
    if (ci % 3 === 0) {
      stageLabel = `第 ${ci} 案後 · 負面池`;
      pool = pickOfficeRandomNegativePool(tier, 50);
    } else if (ci % 3 === 1) {
      stageLabel = `第 ${ci} 案後 · 混亂中立池`;
      pool = buildNeutralChaoticPool();
    } else {
      stageLabel = `第 ${ci} 案後 · 混合隨機池`;
      pool = pickOfficeRandomChoicePool(tier, run.mode, 50, 35);
    }
  }

  let stamps = drawChoicesFromWeightedList(run, pool, 3);
  // Exact LeadProgressionManager.getEventChoices() backup fallback when primary returns 0 events
  if (stamps.length === 0) {
    stamps = drawChoicesFromWeightedList(run, buildOfficeBackupPool(tier), 3);
  }

  return { mandatory: stamps.length === 1, stageLabel, stamps };
}

function applyPostCaseStamp(run, stamp) {
  let notice = '';
  if (stamp.type === 'expand') {
    run.boardSize = stamp.newSize;
    notice = '管轄擴張！剩餘案件版圖升級為 4×4。';
    run.stampsHistory.push({ type: 'expand', label: stamp.title });
  } else if (stamp.type === 'public_unrest') {
    run.publicUnrest = true;
    notice = '公眾動盪生效：破案不再自動回復 1 點聲望。';
    run.stampsHistory.push({ type: 'public_unrest', label: '🔥 公眾動盪' });
  } else if (stamp.type === 'quirk') {
    if (!run.quirks.includes(stamp.quirkId)) run.quirks.push(stamp.quirkId);
    const q = QUIRKS[stamp.quirkId];
    notice = `獲得詞條「${q.zh}」：${q.desc}`;
    run.stampsHistory.push({ type: 'quirk', quirk: stamp.quirkId, label: `${q.zh}` });
  } else if (stamp.type === 'rep') {
    const oldRep = run.rep;
    run.rep = Math.min(run.maxRep, run.rep + stamp.amount);
    notice = `公眾認可：聲望 ${oldRep} → ${run.rep}/${run.maxRep}。`;
    run.stampsHistory.push({ type: 'rep', label: `聲望 +${stamp.amount}` });
  } else if (stamp.type === 'never_in_play') {
    if (!run.neverInPlay.includes(stamp.roleId)) run.neverInPlay.push(stamp.roleId);
    run.alwaysInPlay = run.alwaysInPlay.filter(x => x !== stamp.roleId);
    run.alwaysSuspected = run.alwaysSuspected.filter(x => x !== stamp.roleId);
    notice = `赦免「${getRoleZh(stamp.roleId)}」：永遠不會在場。`;
    run.stampsHistory.push({ type: 'role', label: `赦免 ${getRoleZh(stamp.roleId)}` });
  } else if (stamp.type === 'always_in_play') {
    if (!run.alwaysInPlay.includes(stamp.roleId)) run.alwaysInPlay.push(stamp.roleId);
    run.neverInPlay = run.neverInPlay.filter(x => x !== stamp.roleId);
    notice = `監視「${getRoleZh(stamp.roleId)}」：始終在場。`;
    run.stampsHistory.push({ type: 'role', label: `監視 ${getRoleZh(stamp.roleId)}` });
  } else if (stamp.type === 'always_suspected') {
    if (!run.alwaysSuspected.includes(stamp.roleId)) run.alwaysSuspected.push(stamp.roleId);
    run.neverInPlay = run.neverInPlay.filter(x => x !== stamp.roleId);
    notice = `懷疑「${getRoleZh(stamp.roleId)}」：始終被列為嫌疑人。`;
    run.stampsHistory.push({ type: 'role', label: `懷疑 ${getRoleZh(stamp.roleId)}` });
  } else if (stamp.type === 'clerical_error') {
    const rid = stamp.roleId;
    if (stamp.from === 'always_in_play') {
      run.alwaysInPlay = run.alwaysInPlay.filter(x => x !== rid);
      if (!run.neverInPlay.includes(rid)) run.neverInPlay.push(rid);
      notice = `文書錯誤：「${getRoleZh(rid)}」由「始終在場」反轉為「永遠不會在場」。`;
      run.stampsHistory.push({ type: 'clerical', label: `反轉 ${getRoleZh(rid)}→不在場` });
    } else {
      run.neverInPlay = run.neverInPlay.filter(x => x !== rid);
      if (!run.alwaysInPlay.includes(rid)) run.alwaysInPlay.push(rid);
      notice = `文書錯誤：「${getRoleZh(rid)}」由「永遠不會在場」反轉為「始終在場」。`;
      run.stampsHistory.push({ type: 'clerical', label: `反轉 ${getRoleZh(rid)}→在場` });
    }
  } else if (stamp.type === 'reconsider_quirk') {
    run.quirks = run.quirks.filter(q => q !== stamp.oldQuirkId);
    run.chaosQuirks = run.chaosQuirks.filter(q => q !== stamp.oldQuirkId);
    if (!run.quirks.includes(stamp.newQuirkId)) run.quirks.push(stamp.newQuirkId);
    const oq = QUIRKS[stamp.oldQuirkId];
    const nq = QUIRKS[stamp.newQuirkId];
    notice = `重新考慮異常：「${oq.zh}」替換為「${nq.zh}」（${nq.desc}）。`;
    run.stampsHistory.push({ type: 'reconsider_quirk', label: `替換 ${oq.zh}→${nq.zh}` });
  } else if (stamp.type === 'reconsider_3_suspects') {
    const existing = shuffle([
      ...run.alwaysInPlay.map(id => ({ kind: 'always_in_play', id })),
      ...run.neverInPlay.map(id => ({ kind: 'never_in_play', id })),
      ...run.alwaysSuspected.map(id => ({ kind: 'always_suspected', id })),
    ]);
    const removed = existing.slice(0, 3);
    const removedNames = [];
    for (const rm of removed) {
      removedNames.push(getRoleZh(rm.id));
      if (rm.kind === 'always_in_play') run.alwaysInPlay = run.alwaysInPlay.filter(x => x !== rm.id);
      else if (rm.kind === 'never_in_play') run.neverInPlay = run.neverInPlay.filter(x => x !== rm.id);
      else run.alwaysSuspected = run.alwaysSuspected.filter(x => x !== rm.id);
    }
    const existingIds = new Set([...run.alwaysInPlay, ...run.neverInPlay, ...run.alwaysSuspected, ...removed.map(x => x.id)]);
    const freshPool = shuffle(getLeadRolePoolForStamps(run).filter(id => ROLES[id] && ROLES[id].cls !== 'Traitor' && !existingIds.has(id)));
    const addedDesc = [];
    for (let i = 0; i < Math.min(3, freshPool.length); i++) {
      const nid = freshPool[i];
      const stOpts = ['always_in_play', 'never_in_play', 'always_suspected'].filter(st => !conflictsWithBarkeepDrunkard(run, nid, st));
      const st = pick(stOpts.length ? stOpts : ['never_in_play']);
      if (st === 'always_in_play') { run.alwaysInPlay.push(nid); addedDesc.push(`監視${getRoleZh(nid)}`); }
      else if (st === 'never_in_play') { run.neverInPlay.push(nid); addedDesc.push(`赦免${getRoleZh(nid)}`); }
      else { run.alwaysSuspected.push(nid); addedDesc.push(`懷疑${getRoleZh(nid)}`); }
    }
    notice = `重新考慮 3 名嫌疑人：移除「${removedNames.join('、')}」，改為「${addedDesc.join('、')}」。`;
    run.stampsHistory.push({ type: 'reconsider_3', label: `洗牌 3 身份印章` });
  } else if (stamp.type === 'rule_out') {
    const all = getAllRemovableStamps(run);
    const rm = stamp.targetStamp || (all.length > 0 ? pick(all) : null);
    if (rm) {
      if (rm.kind === 'quirk') {
        run.quirks = run.quirks.filter(q => q !== rm.id);
        run.chaosQuirks = run.chaosQuirks.filter(q => q !== rm.id);
        notice = `移除「${QUIRKS[rm.id].zh}」。`;
        run.stampsHistory.push({ type: 'rule_out', label: `移除 ${QUIRKS[rm.id].zh}` });
      } else if (rm.kind === 'always_in_play') {
        run.alwaysInPlay = run.alwaysInPlay.filter(x => x !== rm.id);
        notice = `移除「監視${getRoleZh(rm.id)}。」`;
        run.stampsHistory.push({ type: 'rule_out', label: `移除監視${getRoleZh(rm.id)}` });
      } else if (rm.kind === 'never_in_play') {
        run.neverInPlay = run.neverInPlay.filter(x => x !== rm.id);
        notice = `移除「赦免${getRoleZh(rm.id)}。」`;
        run.stampsHistory.push({ type: 'rule_out', label: `移除赦免${getRoleZh(rm.id)}` });
      } else {
        run.alwaysSuspected = run.alwaysSuspected.filter(x => x !== rm.id);
        notice = `移除「懷疑${getRoleZh(rm.id)}。」`;
        run.stampsHistory.push({ type: 'rule_out', label: `移除懷疑${getRoleZh(rm.id)}` });
      }
    }
  } else if (stamp.type === 'breakthrough') {
    run.breakthroughTriggered = true;
    const stampedSet = new Set([...run.alwaysInPlay, ...run.neverInPlay, ...run.alwaysSuspected]);
    const pool = shuffle(getLeadRolePoolForStamps(run).filter(id =>
      ROLES[id] && ['Innocent', 'Meddler', 'Underling'].includes(ROLES[id].cls) && !stampedSet.has(id)
    ));
    const added = [];
    while (getTotalClueCount(run) < MAX_RUN_STAMPS && pool.length > 0) {
      const rid = pool.shift();
      const baseOpts = run.primeSuspects.includes(rid)
        ? ['always_in_play', 'never_in_play']
        : ['always_in_play', 'never_in_play', 'always_suspected'];
      const stOpts = baseOpts.filter(st => !conflictsWithBarkeepDrunkard(run, rid, st));
      const st = pick(stOpts.length ? stOpts : ['never_in_play']);
      if (st === 'always_in_play') { run.alwaysInPlay.push(rid); added.push(`監視${getRoleZh(rid)}`); }
      else if (st === 'never_in_play') { run.neverInPlay.push(rid); added.push(`赦免${getRoleZh(rid)}`); }
      else { run.alwaysSuspected.push(rid); added.push(`懷疑${getRoleZh(rid)}`); }
    }
    notice = `瞬間突破！補滿至 ${getTotalClueCount(run)} 個印章（新增：${added.join('、')}）。`;
    run.stampsHistory.push({ type: 'breakthrough', label: `瞬間突破 (+${added.length} 印章)` });
  } else if (stamp.type === 'delay') {
    run.casesTotal = Math.min(11, run.casesTotal + 1);
    notice = `延期：本輪線索總案件數延長至 ${run.casesTotal} 案。`;
    run.stampsHistory.push({ type: 'delay', label: `延期（總案數→${run.casesTotal}）` });
  } else if (stamp.type === 'remove_quirk') {
    run.quirks = run.quirks.filter(q => q !== stamp.quirkId);
    notice = `撤銷詞條「${QUIRKS[stamp.quirkId].zh}」。`;
    run.stampsHistory.push({ type: 'remove_quirk', label: `撤銷 ${QUIRKS[stamp.quirkId].zh}` });
  }
  run.lastStampNotice = notice;
}


