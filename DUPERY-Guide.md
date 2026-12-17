# DUPERY 辦公室｜GitHub Pages 版本

## 更新網站

1. 先把 ZIP 解壓。登入 GitHub，打開原本放置 `index.html` 的發佈目錄。如果 Pages 從 `docs/` 發佈，就在 `docs/` 內更新。
2. 將解壓後的 `index.html`、`assets/` 整個資料夾、`office.webmanifest` 和 `office-worker.js` 一起上傳到同一層。保留原有的網域及 Pages 設定。這份說明可留在本機。
3. 提交變更，等 Pages 部署完成。用平時玩的瀏覽器及原有網址打開遊戲，首次載入時保持連線，讓瀏覽器下載本機檔案。此版本沒有編譯步驟。
4. 首頁應見到雨夜辦公室和五張角色圖示。按「圖鑑」可查看全部 81 名角色，再用「快速單局」檢查調查、畫線與備忘操作。

GitHub Pages 會讀取解壓後的網站檔案。只上傳 ZIP，或只更新首頁，都無法啟動完整版本。

## 在 iPhone 上操作

- **橫向**　一般尺寸左側顯示口供和操作，中間放棋盤，右側是可獨立捲動的嫌疑名單。較窄的畫面可按頂部「名單」展開。長口供可在操作區內上下滑動。
- **直向**　上方顯示案件資料和棋盤，下方依次是工具、調查操作和嫌疑名單。可用頂部捷徑查看名單及日誌。
- **查看線索**　在「日誌」內選「口供與備忘」，按門牌比對資訊。點選其中一項可返回該棋格。使用技能選取目標期間，這個頁面只供查看。
- **標記**　點選名單中的角色，在排除、確認、存疑及清除之間輪換。點右邊的資訊圖示查看技能。在棋盤使用畫筆或圖釘後，按「操作」恢復點選門牌。
- **續玩**　主線進度、局後尚未選取的印章、圖釘和備忘均隨瀏覽器存檔。快速練習不會取代主線。開始另一條主線前會先要求確認。
- **主畫面**　可在 Safari 分享選單中加入主畫面。原有瀏覽器和獨立主畫面的儲存空間有機會分開，請在原本遊玩的環境續玩。

## 儲存與離線

沿用原有的 `dupery_office_v1_save` 和 `dupery_office_v1_custom_speech`。資料只存於本機，沒有上傳功能。請保留原有網址和瀏覽器資料。清除網站資料會一併清除遊戲進度。自訂台詞可在編輯器匯出 JSON 備份。

在支援 Service Worker 的 HTTPS 環境中，首次連線載入會準備離線檔案。瀏覽器清理快取後，需要再連線載入。如果更新後仍見舊版，先關閉該網站的其他分頁與主畫面程式，然後連線重開。

## 更換角色圖案

每個角色各有一個 SVG，檔名由英文角色 ID 改為小寫，空格換成連字號。例如私家偵探使用 `assets/roles/private-eye.svg`。用相同名稱、正方形構圖及透明背景的 SVG 覆蓋便可。圖片位置為相對路徑，保留檔名的大小寫。

個別圖案載入失敗會自動改用該角色原有的 Emoji。在「玩法設定」也可全套切換。若自行更換相同檔名的美術素材，請同步更改 `office-worker.js` 頂部 `nameOfCache` 使用的版本字串，讓舊裝置重新下載圖案。

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 網頁入口及 iPhone 顯示設定 |
| `assets/engine.js` | 81 個角色、33 個詞條、25 個組合、台詞及遊戲規則 |
| `assets/app.js` | 畫面、存檔、操作、筆記及圖鑑 |
| `assets/office.css` | 配色、棋盤及橫直向排版 |
| `assets/symbols.js` | 操作圖示、角色圖片載入及 Emoji 後備 |
| `assets/roles/` | 81 張獨立角色圖示 |
| `assets/office.webp` | 首頁插畫 |
| `assets/badge.svg`、`assets/touch.png`、`assets/icon-*.png` | 網站及主畫面圖示 |
| `office.webmanifest`、`office-worker.js` | 主畫面設定與離線快取 |

<details>
<summary>首頁插畫製作資料</summary>

首頁插畫以內置圖像生成功能製作，轉存為 `assets/office.webp`。角色圖示則逐一用 SVG 繪製。以下保留首頁插畫的原始提示詞，方便日後製作同風格的素材。

```text
Use case: illustration-story
Asset type: Original illustrated key art for the title panel of an atmospheric single player noir detective puzzle app. Wide landscape frame, 3:2.
An angular silhouette of a lonely private detective in a fedora and trench coat in a dark 1940s upper-floor office, in three-quarter back profile facing out through rainy venetian blinds at the night skyline of a densely built harbour city. The detective is at x=72% and y=48%, very clear hat and coat silhouette edged by muted golden window light. A small warm brass angled desk lamp pools amber light over a stack of manila case files, a rotary telephone, scattered photos and a coffee cup on the table in the lower right. Bands of horizontal dramatic light, one loose dangling pull cord. The left third of the image is mostly an empty inky dark wall in shadow, reserved for overprinting a title later, no decoration there. The brightly lit rainy view out of the window is on the right behind the figure. 
Hand-inked editorial illustration from an exceptional noir graphic novel, stylized screen-printed pulp mystery poster, art deco geometry, sharp cut-paper shapes with restrained rough dry brush details and stippled ink textures, graphic bold cinematic lighting. Very limited color palette of near-black petrol blue shadows, deep muted teal, desaturated cyan rain, small areas of buttery amber light and aged ivory paper. Immersive, sophisticated, mysterious. Full bleed. No text whatsoever, no letters, no logo, no watermark, no frame, no border, no UI, no realistic photo, no 3D.
```

</details>
