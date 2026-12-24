# 驅霧小隊（暫名）

**[開始玩](https://knucklesssss.github.io/mist-squad/)**

![叢林、沙漠、海底、天空四個地區，各站著一位 Q 版角色](preview.jpg)

日系像素風、Q 版角色的佈陣守路遊戲。買夥伴、升星、擺在路上和高台，擋住沿路走來的怪物；撐過 10 波就通關，還能一直守下去。

最早的 [放置版](https://knucklesssss.github.io/mist-squad/idle.html) 和 [排陣版](https://knucklesssss.github.io/mist-squad/squad/) 也還能玩。

純網頁，不用安裝、不用建置，手機和電腦的瀏覽器都能玩（支援 iOS 16 以上的 Safari）。

## 放置版的玩法

- **點擊**：點怪物攻擊，連點會累積「暴走」，滿了傷害大增
- **霧晶**：打怪掉落，用來升級點擊和角色；每 25 級傷害 ×2
- **流明石**：招募角色。十連必出 SR 以上，50 抽內必出 SSR；重複的角色用來升星
- **隊伍**：最多 4 人上場，每個角色有兩個天賦和一個技能；在自己的家鄉地區作戰更強
- **地區**：涅莫拉（叢林）、瑟魯沙（沙漠）、布托斯（海底）、夏瑪因（天空），每 25 關一個，最後有大 Boss；過了第 100 關是更深的版本
- **回據點**：最高關卡到 50 以後可以轉生，換到觀測錄買永久研究
- **離線收益**：離開時照掛機收益的 50% 累積霧晶，最多 8 小時
- **其他**：圖鑑、存檔匯出匯入、背景音樂和音效、炫耀卡（隊伍分頁右上角，複製圖片貼到 Discord）

## 在本機玩

需要 Node.js（開發時用 24 版）。沒有任何套件要安裝。

```
node tools/serve.js
```

然後打開 http://localhost:8080 （守路版）或 http://localhost:8080/idle.html （放置版）。放置版的網址加上 `?debug=1` 可以在 console 用 `game.state` 改數值測試。

看圖頁：http://localhost:8080/tools/art.html?set=chars 一次看全部角色，`set` 也可以是 `monsters`、`items`、`scenes`、`portraits`；`?id=felis&h=400` 放大看一張。

試聽頁：http://localhost:8080/tools/sound.html 可以聽全部的曲子和音效，不用打到那個地區。

## 上線

網頁放在 GitHub Pages，`main` 推上 GitHub 之後過一兩分鐘就會自動更新。

## 測試

```
node --test
node tools/simulate.js --check
```

`simulate.js` 用遊戲本身的邏輯模擬一個玩家（每秒點 5 下、貪心升級），確認遊戲節奏有達到設計目標；加 `--seed N` 換亂數種子、`--hours H` 改模擬時間。有目標沒達成時結束代碼是 1。

## 立繪

角色立繪放在 `assets/portraits/`，想換掉某一張，規格見那裡的 [README](assets/portraits/README.md)。檔案不見時，角色頁會顯示剪影。

## 檔案

- `index.html`：轉到守路版。`guard/`：守路版。`squad/`：排陣版，守路版也借用它的圖和共用程式
- `idle.html`、`css/`、`js/`：放置版（ES modules，直接給瀏覽器讀）
- `js/formulas.js`：所有可以調整的數值都在這裡的 `K`
- `js/art/`：Q 版角色、怪物、小圖、背景，每隻一個檔案（SVG）
- `js/sound/`：即時合成的音樂和音效，沒有音檔；五首曲子的譜在 `songs.js`
- `tests/`：`node --test` 的測試
- `tools/`：本機伺服器、節奏模擬、看圖頁、試聽頁
- `docs/superpowers/`：設計文件和實作計畫

## 授權

- 程式碼：MIT，見 [LICENSE](LICENSE)
- 角色立繪：待定（由作者決定）

角色、名稱、劇情、圖、音樂和音效都是原創。
