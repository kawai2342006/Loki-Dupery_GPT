# DUPERY: The Office — Patch Notes & AI Handoff Log

> **給未來接手此專案的 AI／維護者**：每次修改程式、樣式或遊戲規則後，請於本檔最上方新增一筆紀錄（包含日期、Offline Cache Build ID、修改重點、涉及檔案與關鍵不變量），並同步更新 `office-worker.js` 的 `nameOfCache` 與 `assets/app.js` 的 `offlineBuild`。

---

## Key Invariants & Technical Gotchas（接手必讀）
1. **離線快取版本同步**：任何修改 `index.html`、`assets/*` 後，必須同步更改 `office-worker.js` 第 3 行 `nameOfCache` 與 `assets/app.js` 的 `offlineBuild` 為相同 12 碼雜湊字串，否則 PWA「離線就緒」檢查會判定版本不符。
2. **橫向防捲動不可吞掉輕點（iOS/Android `touchmove`）**：在 `installLandscapeScrollLock()`（`assets/app.js`）中，**必須**等手指位移達 `DRAG_SLOP`（目前 `10px`）判定為真正拖曳後才呼叫 `e.preventDefault()`；若在 1px 微抖時就 `preventDefault()`，行動瀏覽器會直接取消 `click` 事件，導致技能點選角色、「i」、「×」、嫌疑名單輕點需要連按多次。
3. **`cardGesture` 的相容 `click` 抑制必須限定同卡，且 `render()` 捲動還原不可清掉 `first`**：因 `touchstart.preventDefault()` 在觸控裝置會抑制原本的相容 `click`，`cardGesture` 內的 `click` 攔截器必須只攔截 `consumed.idx` 對應的同一張 `[data-card-index]` 卡片（且排除 `[data-ability-trigger]`）。同時，`render()` 還原 `.roster-list`/`.docket` `scrollTop` 與 `window.scrollTo` 會排程非同步 `scroll` 事件，故 `cardGesture` 與 `installRosterGestures` 必須檢查 `_restoringScrollUntil` 並只對真正影響棋盤容器的 `scroll` 取消雙擊狀態。
4. **酒保（Barkeep）與酒鬼（Drunkard）互斥**：兩者絕不可同時出現在 `suspectList` 或 `visibleSuspects`；但酒保在場時仍會把 1 名老實人秘密轉化為 `meta.barkeepCreated = true` 的酒鬼，且即使該酒鬼被逮捕揭露也不得加入 `visibleSuspects`。
5. **時間標記公平性**：「現時」標記必須一律讀取 `getDisplayedClock(g)`（不得讀取真實 `g.time`），避免在「故障時鐘／破損時鐘」詞條下洩露真實時間。
6. **直向鎖定模擬橫向（`html.force-landscape`）不變量**：
   - 旋轉容器必須是 `<div id="stage">`（不可對 `body` 套用 `transform`），使 `#toast`、`#arrest-effect`、`.modal-backdrop` 與 `.arrest-countdown` 等 `position: fixed` 元素自動以 `#stage` 為基準旋轉。
   - `isForceLandscape()` 僅在 `APP.meta.forceLandscape && window.innerHeight > window.innerWidth` 為真時啟用；若裝置實際轉成橫向（`innerWidth >= innerHeight`）會自動關閉以避免雙重旋轉。
   - `touch-action` 依**物理螢幕座標**判定：在 `html.force-landscape`（順時針旋轉 90°）下，旋轉後的垂直捲動框（`.setup`、`.docket`、`.roster-list`、`.roster-person`、`.toolkit-wrap`、`.modal-sheet`、`.wheel-drum`、`.leads-screen`、`.screen`）**必須**使用 `touch-action: pan-x`（不可用 `pan-y`），否則手指在橫向畫面上下滑動會被鎖死。
   - 安全區域一律經由 `--s-top / --s-right / --s-bottom / --s-left` 轉接（因 `updateIosSafeAreaFallback()` 會於 `<html>` 寫入行內 `--safe-top`），在 `html.force-landscape` 下自動將物理 `--safe-top` 映射至 `--s-left`（避開瀏海／動態島）、物理 `--safe-bottom` 映射至 `--s-right`（避開底部主畫面指示條）。
   - 所有以 `getBoundingClientRect()` 與 `clientX/clientY` 計算局部座標的功能（畫筆／擦膠／圖釘、`openToolPanel` 錨點、`installLandscapeScrollLock` 觸控方向、`attachTimePicker` 滑鼠拖曳）在 `isForceLandscape()` 下均須套用逆向 90° 旋轉公式：`u = clientY - rect.top`、`v = rect.right - clientX`。
7. **iOS 26 PWA 頂部漸進模糊防護（`#ios-status-guard` 與 `status-bar-style="black"`）**：
   - 不可將 `apple-mobile-web-app-status-bar-style` 設回 `black-translucent` 或加上 `viewport-fit=cover`，否則 iOS 26 主畫面 PWA 會於物理頂部（同時亦是模擬橫向左側）繪製無法用 CSS 關閉的 Liquid Glass 漸進模糊。
   - 實體 DOM 元素 `<div id="ios-status-guard">` 置於 `<body>` 下、`#stage` 之外，於 `html.ios-status-cover` 時（既有快取圖示或全螢幕覆蓋狀態列情境）以實心 `var(--bg)` 固定於物理 `top: 0`（在直向與 `html.force-landscape` 皆不可隱藏），以觸發 WebKit 實心頂列偵測並消除模糊。

---

## 2026-12-21 — 消除 iOS 26 頂部／偽橫向左側狀態列模糊，並為 Android 補上原生橫向鎖定支援
- **Offline Build ID**：`8a1be07214f2`
- **問題根因**：iOS 26 主畫面 PWA 在 `apple-mobile-web-app-status-bar-style="black-translucent"` ＋ `viewport-fit=cover` 下會強制套用系統級漸進模糊（Liquid Glass status-bar blur），且偽元素 `body::before`（加上 `html.force-landscape` 將其 `display: none`）無法滿足 WebKit 實心頂列條件，導致直向頂部與偽橫向左側邊緣出現模糊。此外，iOS Safari／PWA 並未開放 `screen.orientation.lock()` 系統轉向 API（僅原生 iOS App 如富途牛牛可呼叫 `UIWindowScene.requestGeometryUpdate`），但 Android Chrome／Edge 支援全螢幕原生轉向鎖定。
- **修改內容**：
  - `index.html`：將 `apple-mobile-web-app-status-bar-style` 由 `black-translucent` 改為實心不透明 `black` 並移除 `viewport-fit=cover`；於 `<body>` 內、`#stage` 之外新增實體 DOM `<div id="ios-status-guard" aria-hidden="true"></div>`。
  - `assets/office.css`：以實心固定列 `#ios-status-guard`（在 `html.ios-status-cover` 時顯示，直向與 `html.force-landscape` 皆保留）取代原本的 `body::before` 偽元素；新增 `html.native-landscape-lock .rotate-toggle { display: inline-flex }` 供原生鎖橫時維持收合鈕可見。
  - `assets/app.js`：`updateIosSafeAreaFallback()` 改為先偵測 `coversStatusBar` 再決定是否套用 `html.ios-status-cover` 與 `--safe-top` 補值（59px 貼合動態島，避免 `content="black"` 出現雙重頂部黑邊）；`toggleForceLandscape()` 在支援全螢幕與 `screen.orientation.lock('landscape')` 的觸控瀏覽器（Android）優先呼叫真系統橫向鎖定，不支援（iOS Safari／PWA）則自動退回 CSS 90° 旋轉，並監聽 `fullscreenchange` 同步按鈕狀態。
  - `office-worker.js`、`assets/app.js`：同步更新離線快取版本至 `8a1be07214f2`。

---

## 2026-12-21 — 局後選擇頁新增「返回首頁」按鈕並開放點擊檢視本輪已生效印章詳情
- **Offline Build ID**：`08ffa40b6f7f`
- **修改內容**：
  - `assets/app.js`：
    - `renderStamps()` 頂部 `.stamps-hero-head` 新增「返回首頁」按鈕（呼叫 `goHome()`，`saveMeta()` 會自動保留當前 `activeRun` 與 `activeStamps`，返回首頁後可由「繼續調查 · 選擇印章」無損回到同一組局後選擇）。
    - 將底部「本輪已生效印章（供決策參考）」中所有項目（含「民眾騷亂」、「混亂統治」詞條如「敏銳直覺」、「監視／懷疑／赦免」角色印章）改為可點擊的 `.stamp-tray-btn` 按鈕，以 `data-stamp-id` 呼叫 `openStampDetailModal(...)` 開啟詳情彈窗，並補入 `run.publicUnrest` 判斷。
    - 當局後選項卡為「替換異常」或「撤銷異常」且非隱藏時，右上角同步提供 `ⓘ 詞條` 按鈕直接查看該已知詞條說明（不洩露隨機新詞條）；角色選項卡的 `ⓘ 技能` 亦改用 `data-role-id` 避免引號跳脫問題。
    - `render()` 的捲動還原清單加入 `.stamps-screen`，於橫向／模擬橫向模式下點開並關閉印章詳情彈窗後維持原捲動位置。
  - `assets/office.css`：新增 `.stamps-hero-head`、`.stamps-home-btn`、`.stamps-ref-rows` / `.stamps-ref-row` / `.stamps-ref-items` 樣式，並補齊橫向與 `html.force-landscape` 緊湊樣式。
  - `office-worker.js`、`assets/app.js`：同步更新離線快取版本至 `08ffa40b6f7f`。

---

## 2026-12-20 — 新增直向鎖定手機專用「模擬橫向模式」切換按鈕（僅限首頁）
- **Offline Build ID**：`772774cada5c`
- **功能目標**：讓直向手機在系統開啟「直向鎖定：開啟」的情況下，無須解除鎖定即可點擊首頁（選擇難度／階級頁）右上角對角放大箭嘴按鈕（左下箭嘴 ↙ ＋ 右上箭嘴 ↗）切換成順時針旋轉 90° 的全畫面橫向模式遊玩，並於橫向首頁中透過對應的收合箭嘴按鈕隨時切回直向；遊戲局面內保持原樣不顯示切換按鈕。
- **修改內容**：
  - `index.html`：新增 `<div id="stage">` 包裹 `#app`、`#arrest-effect` 與 `#toast`，作為單一旋轉舞台容器。
  - `assets/symbols.js`：新增 `expand`（左下↙＋右上↗對角展開箭嘴）與 `shrink`（對應向內收合箭嘴）兩組 24×24 線框圖示。
  - `assets/app.js`：
    - `DEFAULT_META` 新增持久化選項 `forceLandscape: false`（重置存檔時保留偏好）；實作 `isForceLandscape()`、`isEffectiveLandscape()`、`syncOrientationMode()`、`toggleForceLandscape()` 與 `renderRotateButton()`。
    - 僅於首頁 `.poster-tools`（右上角 BGM 旁）掛載切換按鈕，直向狀態顯示 `expand`，模擬橫向狀態顯示 `shrink`（遊戲局面 HUD、選線索與局後印章頁不顯示）。
    - 修正旋轉後的座標與事件邏輯：`attachBoardOverlay()`（畫筆／擦膠游標／圖釘拖放）、`openToolPanel()`（工具列彈窗錨點）、`installLandscapeScrollLock()`（旋轉後滑動方向與外層捲動鎖定）、`attachTimePicker()`（滑鼠拖曳方向）、`cardGesture`（`isLandscape()` 判斷並將 `.arrest-countdown` 掛入 `#stage`），以及避免模擬橫向時誤觸直向 `scrollIntoView`／`window.scrollTo`。
    - 於 `DOMContentLoaded`、`resize`、`orientationchange` 同步 `syncOrientationMode()`，當手機實際轉橫時自動停用模擬旋轉以防雙重旋轉。
  - `assets/office.css`：
    - 導入 `--full-h`、`--vw`、`--vh` 與 `--s-top/right/bottom/left` 抽象安全區域變數；新增 `.poster-tools`、`.rotate-toggle`（預設隱藏，僅於 `@media (orientation: portrait)` 顯示，桌面與實體橫向不顯示）。
    - 新增完整 `html.force-landscape` 旋轉樣式（`transform: translateX(100vw) rotate(90deg)`），涵蓋主畫面雙欄 `.lobby`、三欄遊戲桌 `.desk`、三欄線索 `.folders`、局後印章、各式彈窗、精簡 120px 時間滾輪、軸線互換後的響應式斷點（如 iPhone SE `375×667` 自動收合 `.roster` 為「名單」按鈕），以及旋轉座標對應的 `touch-action: pan-x` 內層捲動規則。
  - `office-worker.js`、`assets/app.js`：同步更新離線快取版本至 `772774cada5c`。

---

## 2026-12-20 — 修正中局／捲動名單或角色身亡後直接雙擊調查失效之邊界問題
- **Offline Build ID**：`284b144d5556`
- **問題根因**：
  1. **非同步 `scroll` 事件清掉第一下敲門狀態（主要原因）**：當玩家在中局捲動過 `.roster-list`（或直向頁面捲動 `window.scrollY > 0`）後，直接雙擊未選中的角色卡 C 時，第一下會呼叫 `onTileClick(C) → render()` 並執行 `el.scrollTop = top`（或 `window.scrollTo(0, y)`）還原捲動位置；瀏覽器會在下一幀（約 4–16ms 後）非同步觸發 `scroll` 事件，原本的 `document.addEventListener('scroll', cancel, true)` 會立刻捕捉並呼叫 `cancel() → clearFirst()`，把剛記下的第一下敲門 `first` 清空，導致第二下無法觸發調查（長按逮捕因不需於 `pointerdown` 重繪故不受影響）。
  2. **`render()` 耗時壓縮雙擊視窗與 `pointercancel` 干擾**：先前 `first.time` 於 `render()` 前記錄且 `GAP = 360ms`，中局板面多了擊殺彈孔 SVG／鐵欄／口供後 `render()` 耗時會吃掉視窗；此外無關或舊 DOM 節點的 `pointercancel` 也可能誤清 `first`。
- **修改內容**：
  - `assets/app.js`：`render()` 僅於 `top > 0` 時還原捲動位置並標記 `_restoringScrollUntil = performance.now() + 140`；`cardGesture` 的 `scroll` 監聽改為忽略 `_restoringScrollUntil` 期間及非棋盤祖先（如 `.roster-list`／`.docket`）的捲動事件，`pointercancel` 僅在 `press && e.pointerId === press.id` 時取消；將 `GAP` 由 `360ms` 放寬至 `450ms`、改於 `onTileClick()`（`render()`）完成後才記錄 `first.time`，並將 `inside()` 位移容差微調為 `16px`。`installRosterGestures` 的 `scroll` 亦同步加入 `_restoringScrollUntil` 保護。
  - `office-worker.js`、`assets/app.js`：同步更新離線快取版本至 `284b144d5556`。
  - **規則提醒**：若場上有「法官」在 10h 後敲響法槌（`judgeLocked === true`），雙擊調查依遊戲規則會暫停，須先逮捕一人解鎖（上方會有紫色提示條）。

---

## 2026-12-20 — 修正橫向模式點擊不順／需重複點擊問題
- **Offline Build ID**：`0cd6b4814457`
- **問題根因**：先前橫向鎖捲動（`installLandscapeScrollLock`）於 `touchmove` 無位移門檻即呼叫 `e.preventDefault()`；真實觸控輕點若出現 1–4px 手指微抖，瀏覽器會取消該次合成 `click`，造成技能目標選取、檢視欄「i」、彈窗右上角「×」與嫌疑名單輕點切換標記在橫向經常需要多按幾次。此外 `cardGesture` 的相容 `click` 抑制原先未限定目標卡片。
- **修改內容**：
  - `assets/app.js`：`installLandscapeScrollLock()` 新增 `DRAG_SLOP = 10`（10px 位移門檻）與 `touchend`／`touchcancel` 重置，輕點微抖絕不呼叫 `touchmove.preventDefault()`；將 `cardGesture` 的 `consumed` 改為記錄 `{ idx, until }`，只抑制同一張角色卡的相容 `click`；`installRosterGestures` 輕點位移容差由 `9px` 放寬至 `12px`。
  - `assets/office.css`：橫向模式下將非捲動區域（`.hud`、`.board-wrap`、`.board-stage`、`.board-grid`、`.tile`、`.poster`、`.lobby-nav`、`.modal-backdrop`）設為 `touch-action: none`（以 CSS 原生阻擋外層拖曳且不影響點擊），內層捲動框（含 `.wheel-drum`）維持 `touch-action: pan-y`；放大橫向檢視欄「i」（`.inspect-info`）最小觸控面積至 `36×36px`（窄橫向 `32×34px`）。
  - `office-worker.js`、`assets/app.js`：同步更新離線快取版本至 `0cd6b4814457`。
  - `PATCH-NOTES.md`：建立本版本紀錄檔。

---

## 2026-12-20 — v9：免預選直接雙擊調查與直接長按逮捕（Commit `8559820`）
- **Offline Build ID**：`2074a0aabcfe`
- **修改內容**：
  - `assets/app.js`：重寫 `cardGesture`，移除必須已選中該角色卡（`g.selectedIdx === idx`）才能觸發手勢的限制；`first` 改以 `{ game, idx, time, kind, timer }` 追蹤以跨 `render()` 保留敲門狀態。直接連點任一未調查角色兩下即可調查，直接長按任一角色（含未調查／已調查）2 秒即自動選中並執行逮捕；統一於 `HOLD_ARM = 280ms` 後才顯示紅框倒數以避免短點閃紅；直向模式下僅對已選中卡片呼叫 `touchstart.preventDefault()` 以維持直向棋盤滑動捲動頁面。
  - `assets/office.css`：將 `.tile.selected.holding-arrest` 放寬為 `.tile.holding-arrest`，使未選中卡片直接長按時亦有紅框與進度條且不縮放。
  - `DUPERY-Guide.md`、`assets/app.js`：更新操作提示與說明文件。

---

## 2026-12-20 — v7：手機橫向鎖定外層主畫面捲動（Commit `6ff717d`）
- **Offline Build ID**：`ed939f4741f9`
- **修改內容**：
  - `assets/office.css`：於 `@media (orientation: landscape) and (min-width: 540px)` 鎖定 `html`/`body`/`#app`/`#scene`/`.lobby`/`.game-shell` 為固定滿版高度不捲動，同時保留 `.docket`、`.roster-list`、`.setup`、`.toolkit-wrap`、`.modal-sheet`、`.leads-screen`、`.screen` 的獨立上下捲動；統一 `.lobby` 橫向斷點為 `540px`。
  - `assets/app.js`：加入 `installLandscapeScrollLock()` 防止 iOS Safari 橫向彈性拉動外層視口，並於旋轉進入橫向時重置 `window.scrollTo(0, 0)`。

---

## 2026-12-19 — v6：防長按選字／浮圖、酒保酒鬼互斥、時間／現時青色標記、研究員類別修正（Commit `b258a00`）
- **Offline Build ID**：`eb4526156836`
- **修改內容**：
  - **防選字／防選圖**（`assets/office.css`、`assets/app.js`）：全域停用非輸入框的文字選取、系統長按選單與圖片拖曳（`selectstart`、`dragstart`、`contextmenu` 與 `-webkit-touch-callout: none`）。
  - **酒保與酒鬼互斥**（`assets/engine.js`）：`generateCase`、`tryBuildCase`、`addVisibleSuspect` 與局後印章確保嫌疑名單不同時出現酒保與酒鬼；保留酒保開局將老實人轉化為酒鬼的能力且逮捕後不洩露入嫌疑名單。
  - **刪除推理備忘錄，新增「時間」與「現時」標記**（`assets/app.js`、`assets/office.css`、`assets/engine.js`）：移除 `.note-input`；為角色卡與地點卡（鐘樓、犯罪現場、血跡）新增「時間」（兩位數 0–9 上下捲動滾輪）與「現時」（一鍵套用當前顯示小時）標記，以畫筆青色（`#22e0f0`）清晰顯示在卡片左下角，並支援一鍵清除及日誌「口供與標記」顯示。
  - **研究員類別篩選**（`assets/engine.js`）：研究員宣告調查類別時只從當局實際存在的類別（`trueRatio[c] > 0` 且場上有該類角色）中抽取，無叛徒／無攪局者時不會宣告調查該類別。
  - `DUPERY-Guide.md`：同步更新操作說明。
