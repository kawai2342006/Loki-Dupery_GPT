# DUPERY 辦公室｜iPhone 離線遊玩與網站更新

出發前先在有網絡時打開遊戲，準備完成後關閉 Wi-Fi，再用飛行模式實試一次。

## 試看法官開庭

在首頁按「離線就緒」或「單檔離線」，選「試看法官開庭」。開啟操作音效即可聽到兩下法槌聲。這局不會取代主線存檔，也不會增加戰績。回到首頁可再次試看。

- **犯罪現場**　每次法官開始封鎖調查，法槌會敲兩下。這次調查會省去敲門聲。如鐘樓同時響鐘，三下鐘聲會在敲槌後響起。切換棋格和讀取已封鎖的存檔都不會重播。開啟「減少動態效果」時會短暫顯示靜態法槌。
- **血跡**　清潔工在場時，兩格血跡會同步顯示法槌，全場仍然只有兩聲。
- **角色卡**　比較 #1 搭檔和 #2 裁縫，無口供的角色卡下半部會留空。#2 裁縫和 #3 牧師已被逮捕，兩張卡都有灰底和半透明鐵欄。按裁縫右上角的閃電，再選兩名角色即可試用技能。按「檢視真相」後會變回手銬圖示。

## 更新 GitHub Pages 網站

1. 解壓縮 `DUPERY-Office-v6.zip`，打開原本放置 `index.html` 的發佈目錄。如果 Pages 從 `docs/` 發佈，就在 `docs/` 內更新。
2. 將解壓後的 `index.html`、整個 `assets/` 資料夾、`office.webmanifest` 和 `office-worker.js` 一起上傳到同一層。保留原有網址和 Pages 設定。無須編譯，這份說明可留在本機。
3. 提交更新，待網站部署完成後，在 Safari 用原來的 HTTPS 網址打開遊戲。如果仍見舊版，先關閉其他分頁和主畫面 App，然後連線重開。
4. 首頁會顯示雨夜辦公室。按「圖鑑」可查看 81 名角色。首頁中間的按鈕會顯示目前的離線狀態。

## iPhone 出發前檢查

1. 用 Safari 打開網站，從分享選單選「加至主畫面」。如有「開啟為網頁 App」選項，將它開啟後再加入。
2. **仍有網絡時**，從主畫面的新圖示開啟一次。首頁顯示「離線就緒」代表當前版本的遊戲程式、首頁插圖、三個地點及 81 個角色圖示均已在本機快取。若顯示「圖案未齊」或「離線檢查」，按它再選「重新檢查」。
3. 按「離線就緒」→「試玩名單示範」，試用點按標記、長按角色和畫筆。這局不會取代你正在玩的主線，也不會增加戰績。
4. 開啟飛行模式並關閉 Wi-Fi。完全關閉遊戲，再從同一圖示打開，驗證可以開案、調查和查看圖鑑。如已有主線存檔，亦可按「繼續調查」確認進度。
5. 請保留網站資料。換用不同網址、瀏覽器或主畫面 App，可能無法讀到原本的存檔。系統清理快取後，需再連線準備一次。

## 獨立單檔版

另外提供的 `DUPERY-Offline-v6.html` 已內置完整程式、樣式、圖像及背景音樂。將它下載到裝置，直接用支援 JavaScript 的瀏覽器或 HTML 閱讀器打開。可點「單檔離線」→「試玩名單示範」。若檔案預覽不執行 JavaScript，請使用上述主畫面方式。此單檔不需要讀取 `assets/`，也不會自行安裝網站離線服務。

ZIP 內的 `index.html` 是網站入口，需配合該 ZIP 內的其餘檔案。更新 GitHub 時請使用同一套網站檔案，以便離線檢查與快取版本一致。

## 操作

- **敲門調查**　在「操作」模式先點選未調查的門牌，待金框出現後再快速連點同一格兩下。第一次選取不計入敲門。調查沿用原本的時間成本及封鎖規則，一般調查完成後會播放「咚咚」兩下木門敲門聲。
- **發動技能**　被逮捕後，已調查的角色仍可使用未用過的技能。直接逮捕後如已揭露角色本身的技能也可使用。點擊卡片右上角的閃電圖標，即可直接進入技能目標選擇並播放技能音效。在選擇技能目標或使用畫筆、擦膠、圖釘期間不會觸發。
- **長按逮捕**　選中角色卡（未調查或已調查皆可）後，按住同一張棋盤卡 2 秒，約 0.28 秒後顯示紅色進度條與倒數，倒數結束即執行逮捕、播放手銬扣上音效，卡底轉淺灰，半透明鐵欄落下，不會再彈出確認。提早放手或移開手指可取消。法官封鎖調查期間亦可長按未調查門牌直接逮捕。按鈕逮捕仍需確認。長按名單只會開啟角色資料。
- **擊殺視覺**　角色遭殺手、狙擊手、法外義警等擊殺時，卡片會呈現彈孔破紙與紅色血濺下滴的暗殺視覺效果。
- **檢視真相覆盤**　完局按「檢視真相」時，卡片會移除鐵欄與彈孔遮擋，在右上角以圖示標記曾被遮蔽（圓圈 X）、被玷汙（三個紫色問號）、曾被逮捕（手銬）或被擊殺（紅骷髏），並在卡片下方直接列出擊殺目標、偽裝、能力偽裝、玷汙、遮蔽、轉化等覆盤資訊。
- **背景音樂與操作音效**　主頁右上角、玩法設定及遊戲內「工具」選單皆可自由調整辦公室背景音樂音量或一鍵靜音；操作音效（敲門、手銬、技能、法槌 2 下與鐘樓響鐘 3 下）亦可獨立開關，全部支援離線播放。
- **鐘樓響鐘**　鐘樓到達響鐘時刻（或被敲鐘人觸發）時會敲響 3 下鐘聲（不重複循環），同時鐘樓棋格與頂部時間會顯示醒目的金色響鐘標記與波紋提示。
- **模糊身份**　模糊狀態的角色卡會顯示專屬馬賽克模糊人物圖樣，角色名固定顯示「??????」，沿用與一般角色卡一致的編號、清晰可數的方格口供框（如有）與右上角技能閃電圖標（如有技能）。

- **嫌疑名單**　初次使用預設「緊湊」，按名單右上角「單列」轉換為無分組清單，按「緊湊」切回連續排列的角色按鈕。兩種版面都按圖鑑次序排列，用顏色區分陣營，不顯示分組標題。兩者共用相同大小的棋盤和同一批標記。手機會記住選擇。
- **標記與角色資料**　輕點角色，依次切換排除、確認、存疑、清除。長按約半秒查看資料，滑動名單時會取消長按。單列也保留資訊按鈕。使用鍵盤時可在角色上按 Shift + Enter。
- **橫向與直向**　橫向顯示調查欄、棋盤及名單。較窄的橫向畫面可按頂部「名單」展開。直向時棋盤在上方，操作和名單在下方。點名單標題可放大名單。
- **口供**　調查後的棋格會顯示圖案、角色名和最新口供。沒有口供時圖案和角色名保持原位，下方留空，不會顯示對話框。小格會節錄長句。點選棋格閱讀全部可見口供，或按「日誌」→「口供與標記」按門牌比對。
- **說謊與時間標記**　點「謊」可在角色名加上紫色底線，再點一次移除。點「時間」可捲動選擇兩位數字（0–99），點「現時」可直接以當刻時間標記，於角色卡或地點卡（鐘樓、犯罪現場、血跡）左下角以青色顯示數字。嫌疑名單中的「×」另表示排除。
- **工具**　按時間左邊的「工具」，選畫筆、擦膠或圖釘，調整後按「完成」。再次點時間左邊的按鈕，選「操作」恢復點選棋格。工具選單亦可復原筆跡及隱藏筆記。
- **誤捕**　確認逮捕後，若誤捕會出現短暫紅色警示及扣減的聲望。煙鬼遮蔽時隱藏分數。開啟系統的減少動態效果後只顯示靜態提示。
- **印章與詞條**　新選擇會記錄在日誌，無須關閉提示。可點頂部「詞條」查看生效項目。

## 存檔

遊戲沿用原來的 `dupery_office_v1_save` 記錄主線、待選印章、圖釘及備忘。快速單局及示範案只供當次練習。台詞編輯器已移除，舊版保存在 `dupery_office_v1_custom_speech` 的句子仍可讀取。遊戲不會上傳存檔。

## 更換角色圖案

每個角色各有一個 SVG，檔名由英文角色 ID 改為小寫，空格換成連字號。例如私家偵探使用 `assets/roles/private-eye.svg`。用相同名稱、正方形構圖及透明背景的 SVG 覆蓋便可。圖片位置為相對路徑，保留檔名的大小寫。

個別圖案載入失敗會自動改用該角色原有的 Emoji。在「玩法設定」也可全套切換。若自行更換相同檔名的美術素材，請同步更改 `office-worker.js` 頂部 `nameOfCache` 使用的版本字串，並同步修改 `assets/app.js` 的 `offlineBuild` 為相同字串，使離線檢查認得新版本。

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 網頁入口及 iPhone 顯示設定 |
| `assets/engine.js` | 81 個角色、33 個詞條、25 個組合、台詞及遊戲規則 |
| `assets/app.js` | 畫面、存檔、操作、筆記及圖鑑 |
| `assets/office.css` | 配色、棋盤及橫直向排版 |
| `assets/symbols.js` | 操作圖示、角色圖片載入及 Emoji 後備 |
| `assets/roles/` | 81 張獨立角色圖示 |
| `assets/obscured.svg` | 模糊身份專屬馬賽克模糊人物圖示 |
| `assets/bgm.mp3` | 辦公室爵士背景音樂（支援離線快取播放） |
| `assets/locations.webp` | 地點插畫，從左至右為犯罪現場、鐘樓和血跡。真假血跡共用圖案。 | 
| `assets/office.webp` | 首頁插畫 |
| `assets/badge.svg`、`assets/touch.png`、`assets/icon-*.png` | 網站及主畫面圖示 |
| `office.webmanifest`、`office-worker.js` | 主畫面設定與離線快取 |

<details>
<summary>首頁插畫製作資料</summary>

地點插畫以圖像生成功能製作，合併為一張橫向 WebP。首頁插畫以內置圖像生成功能製作，轉存為 `assets/office.webp`。角色圖示則逐一用 SVG 繪製。以下保留首頁插畫的原始提示詞，方便日後製作同風格的素材。

```text
Use case: illustration-story
Asset type: Original illustrated key art for the title panel of an atmospheric single player noir detective puzzle app. Wide landscape frame, 3:2.
An angular silhouette of a lonely private detective in a fedora and trench coat in a dark 1940s upper-floor office, in three-quarter back profile facing out through rainy venetian blinds at the night skyline of a densely built harbour city. The detective is at x=72% and y=48%, very clear hat and coat silhouette edged by muted golden window light. A small warm brass angled desk lamp pools amber light over a stack of manila case files, a rotary telephone, scattered photos and a coffee cup on the table in the lower right. Bands of horizontal dramatic light, one loose dangling pull cord. The left third of the image is mostly an empty inky dark wall in shadow, reserved for overprinting a title later, no decoration there. The brightly lit rainy view out of the window is on the right behind the figure. 
Hand-inked editorial illustration from an exceptional noir graphic novel, stylized screen-printed pulp mystery poster, art deco geometry, sharp cut-paper shapes with restrained rough dry brush details and stippled ink textures, graphic bold cinematic lighting. Very limited color palette of near-black petrol blue shadows, deep muted teal, desaturated cyan rain, small areas of buttery amber light and aged ivory paper. Immersive, sophisticated, mysterious. Full bleed. No text whatsoever, no letters, no logo, no watermark, no frame, no border, no UI, no realistic photo, no 3D.
```

</details>
