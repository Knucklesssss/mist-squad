# 平滑動漫風美術 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把遊戲裡所有的像素圖換成平滑動漫風的向量圖，補上 8 張全身立繪，玩法和存檔不變。

**Architecture:** 每隻角色、怪物是一個 JS 模組，用 SVG 字串寫出部件和支點。`js/art/index.js` 把部件組成 SVG 文件，選單直接當 `<img>` 用；`js/render/figure.js` 把部件各轉一次點陣圖存起來，戰鬥畫面每一幀只搬動這些點陣圖。立繪是獨立的 `.svg` 檔。

**Tech Stack:** 純網頁（ES modules、Canvas 2D、SVG），`node --test`，沒有任何套件。

**Spec:** `docs/superpowers/specs/2026-12-22-smooth-art-design.md`；其他部分沿用 `docs/superpowers/specs/2026-12-21-pixel-idle-design.md`

## Global Constraints

- 純靜態網頁、不裝套件、不用建置；所有路徑都用相對路徑
- 支援 iOS 16 以上的 Safari：不用 `OffscreenCanvas`、CSS nesting、`Object.groupBy`、`Promise.withResolvers`
- 不改玩法、數值、存檔格式：`js/state.js`、`js/battle.js`、`js/actions.js`、`js/formulas.js`、`js/mods.js`、`js/gacha.js`、`js/data/` 都不動
- SVG 字串只來自自己的模組，只放進圖片網址，不用 `innerHTML`；圖裡沒有外部連結、程式碼、點陣圖
- 第一次載入（`index.html`、`css/`、`js/`）1 MB 以下；每張立繪 40 KB 以下
- 全部原創
- import 模組時不碰 `document`、`window`（測試要能在 Node 裡 import）
- 每個任務最後在本機 commit 一次，不 push

## Review Focus

1. 圖還沒轉好或轉換失敗：血條、數字和點擊照常，不丟例外，也不會只畫出半隻（任務 2）
2. 轉向、改視窗大小、很矮或很寬的畫面：圖不變形，怪物的頭和血條不會跑出畫面（任務 2）
3. 菁英怪的王冠、很高或很矮的怪：王冠戴在頭上，血條不蓋住臉（任務 2、4）
4. 立繪檔不見了：角色頁顯示剪影，不是破圖（任務 6）
5. 「減少動態效果」：沒有循環動畫，但看得出誰在攻擊、誰被打（任務 2）

## 檔案

| 檔案 | 負責什麼 |
|---|---|
| `js/art/kit.js` | 共用畫法：漸層、有輪廓線的管子（手臂、尾巴）、鏡射、角色眼睛、怪物表情 |
| `js/art/<id>.js` | 一隻角色或怪物 |
| `js/art/items.js`、`js/art/scenes.js` | 王冠、寶物、點擊圖示；4 張背景 |
| `js/art/index.js` | 名冊，和「部件 → SVG 文件 → 圖片網址」 |
| `js/render/figure.js` | 點陣圖快取、動作、畫一隻 |
| `js/render/battle.js` | 戰鬥區（改寫） |
| `tools/art.html` | 看圖頁，取代 `tools/sprites.html` |
| `assets/portraits/<id>.svg` | 立繪 |

---

### Task 1: 畫法、名冊、菲莉絲和苔球菇

**Files:** Create `js/art/kit.js`、`js/art/index.js`、`js/art/felis.js`、`js/art/mossball.js`、`tools/art.html`、`tests/art.test.js`；Modify `tests/helpers.js`

**Interfaces — Produces:**

```js
// 一隻圖（Art）
{
  box: [x, y, w, h],   // viewBox。角色都是 [-30, -60, 480, 560]，小怪 [0, 0, 300, 300]，Boss [0, 0, 440, 440]
  foot: y,             // 腳底
  top: [x, y],         // 怪物：頭頂，放王冠和血條
  face: [x, y, size],  // 角色：頭像裁切的正方形
  neck: [x, y],        // 角色：頭轉動的支點
  fly: n,              // 會飄的怪：離地多高（圖的單位）
  defs: '…',
  parts: [{ svg: '…' | { 狀態: '…' }, group: 'body' | 'head', pivot: [x, y], sway: [度, 秒, 相位], act: [度, dx, dy] }],
}
// 狀態：角色 open（預設）、shut、fever；怪物 dark（預設）、calm、hurt
```

- `kit.js`：`lin(id, stops, x2, y2)`、`linU(id, stops, [x1, y1, x2, y2])`、`rad(id, stops, attrs)`、`tube(d, width, fill, line, lw)`、`mirror(svg, cx)`、`eyes(opts) → { open, shut, fever }`、`monsterFace(opts) → { dark, calm, hurt }`
- `index.js`：`CHAR_ART`、`MONSTER_ART`、`ITEM_ART`、`SCENES`、`artOf(id)`（沒有就丟錯）、`statesOf(part)`、`partSvg(art, part, state, w, h)`、`artUrl(id, { state, crop, silhouette })`

- [ ] **Step 1: 寫失敗的測試** `tests/art.test.js`，檢查工具 `svgErrors(svg)` 放在 `tests/helpers.js`：標籤有沒有成對、屬性有沒有重複、`id` 有沒有重複、`url(#x)` 和 `href="#x"` 找不找得到、`d` 每個指令的數字個數對不對、有沒有 `NaN`、`undefined`、`<script`、`<image`、`<foreignObject`、`on…=`、`javascript:`、xmlns 以外的 `http`

```js
test('svgErrors 抓得到錯誤', () => {
  const wrap = s => `<svg xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  assert.deepEqual(svgErrors(wrap('<g><path d="M0 0C1 1 2 2 3 3Z"/></g>')), []);
  for (const bad of ['<g>', '<path d="M0 0C1 1 2 2 3"/>', '<path d="M0 0L1 NaN"/>', '<use href="#nope"/>', '<path fill="url(#nope)" d="M0 0"/>',
    '<g id="a"/><g id="a"/>', '<path d="M0 0" d="M1 1"/>', '<script/>', '<image href="x.png"/>', '<a href="https://example.com"/>', '<g onload="x"/>'])
    assert.ok(svgErrors(wrap(bad)).length > 0, bad);
});
test('每張圖都是合法的 SVG，頭頂和腳底在框裡', …對 ART 的每個 id、每種狀態、剪影都 svgErrors 為空);
test('角色有眨眼和暴走的眼睛、怪物有三種表情', …每隻角色的狀態聯集是 open、shut、fever；怪物是 dark、calm、hurt);
```

- [ ] **Step 2:** `node --test tests/art.test.js`，Expected: FAIL（找不到 `js/art/index.js`）
- [ ] **Step 3:** 寫 `kit.js`、`index.js`，把 `smooth.html` 的菲莉絲和苔球菇搬成兩個模組（部件：尾巴、後面的頭髮、身體和放下的手、頭、舉起的手；苔球菇：身體和臉、菇傘）
- [ ] **Step 4:** `node --test`，Expected: 全部 PASS
- [ ] **Step 5:** 寫 `tools/art.html`：列出名冊裡每一隻的靜態圖、三種狀態、90 px、剪影；`?id=felis` 只看一隻的大圖。瀏覽器看過，跟樣本一樣
- [ ] **Step 6:** Commit `feat: 平滑美術的畫法和名冊，菲莉絲和苔球菇先搬過來`

### Task 2: 點陣圖快取、動作、戰鬥區

**Files:** Create `js/render/figure.js`、`js/art/scenes.js`（先畫涅莫拉）；Modify `js/render/battle.js`、`css/style.css:57`、`tests/render.test.js`

**Interfaces — Produces:**
- `figure.js`：`squash(k) → [sx, sy]`、`blinking(t) → boolean`、`preload(ids)`、`drawFigure(ctx, id, { x, y, scale, state, t, act, hit, white, alpha, flip }) → boolean`（圖還沒好就不畫，回傳 false）、`sceneBitmap(id, w, h, deep) → canvas | null`
- `battle.js`：`layout(cssWidth, viewHeight) → { width, height, w }`，邏輯高度固定 150；`createBattleView(canvas) → { draw, hitTreasure }` 不變

- [ ] **Step 1: 寫失敗的測試**

```js
test('layout：填滿寬度，高度最多佔畫面四成，邏輯寬度跟著比例走', () => {
  assert.deepEqual(layout(375, 812), { width: 375, height: 313, w: 180 });      // 寬高比 1.2
  assert.equal(layout(375, 667).height, 267);
  assert.equal(Math.round(layout(375, 667).w), 211);                             // 變寬，不是變形
  assert.equal(layout(480, 900).height, 360);
});
test('被打扁：開始和結束是原樣，中間先壓扁再彈回', () => {
  assert.deepEqual(squash(0), [1, 1]); assert.deepEqual(squash(1), [1, 1]);
  assert.ok(squash(0.35)[1] < 0.85); assert.ok(squash(0.75)[1] > 1);
});
test('眨眼：大部分時間睜著', () => {
  assert.equal(blinking(0), false); assert.equal(blinking(2), false); assert.equal(blinking(4.3), true);
});
```

- [ ] **Step 2:** `node --test tests/render.test.js`，Expected: FAIL（沒有 `layout`）
- [ ] **Step 3:** 實作。點陣圖一律畫成 CSS 大小的 2 倍；一隻的全部部件和狀態都轉好才畫；圖載入失敗（`onerror`）就一直當作沒好。隊伍腳底在 y=147，怪物腳底在 y=96，框高：角色 54、小怪 56、菁英 78、Boss 84（邏輯單位）；血條在頭頂上方，最高不超過 y=4。動作：呼吸、頭部輕搖、眨眼、尾巴等部件 `sway`、攻擊 260 ms、被打 340 ms、放技能跳一下 300 ms；`still` 時只留攻擊和被打
- [ ] **Step 4:** `node --test`，Expected: PASS
- [ ] **Step 5:** 瀏覽器（用 `127.0.0.1` 開，不碰使用者的存檔）：375×812、375×667、480×900 都看過，菲莉絲打苔球菇、暴走、技能、擊倒、Boss 戰；一幀的 `draw` 平均 4 ms 以下
- [ ] **Step 6:** Commit `feat: 戰鬥區改用平滑的圖`

### Task 3: 其他 7 位的 Q 版

**Files:** Create `js/art/{sagitta,saltatrix,aster,pelagos,lamna,kanaf,nebula}.js`；Modify `js/art/index.js`、`tests/art.test.js`

外觀照設計文件第 4 節的表。會動的部件：薩吉塔馬尾和弓、莎塔翠頭髮和披紗、雅絲黛帽尖、佩菈歌尾鰭、拉姆娜尾巴和背鰭帽、卡娜芙翅膀和光環、妮布菈雲朵。

- [ ] **Step 1:** 測試 `8 個角色都有圖`：`assert.deepEqual(Object.keys(CHAR_ART).sort(), CHARACTERS.map(c => c.id).sort())`，Expected: FAIL
- [ ] **Step 2:** 一次畫兩三位，在 `tools/art.html` 看大圖、90 px、剪影；修到細節不輸菲莉絲
- [ ] **Step 3:** 8 位並排：縮到 90 px、全部塗黑，都分得出是誰
- [ ] **Step 4:** `node --test`，Expected: PASS；Commit `feat: 其他 7 位角色的 Q 版`

### Task 4: 其餘的怪物和 Boss

**Files:** Create `js/art/{vinemouse,fogfly,dryas,cactball,dunelizard,bonefox,bashmu,puffer,inkling,jellylamp,lanterna,cloudsheep,chimebird,sparkball,procella}.js`；Modify `js/art/index.js`、`tests/art.test.js`

外觀照 `js/data/regions.js` 的介紹文字。Boss 用 440×440 的框，細節比小怪多。

- [ ] **Step 1:** 測試 `每個地區的怪物和 Boss 都有圖`，Boss 的 `box` 是 `[0, 0, 440, 440]`，Expected: FAIL
- [ ] **Step 2:** 依地區畫，在 `tools/art.html` 看三種表情
- [ ] **Step 3:** `node --test`，Expected: PASS；Commit `feat: 15 隻怪物和 Boss`

### Task 5: 背景、王冠、寶物

**Files:** Modify `js/art/scenes.js`；Create `js/art/items.js`；Modify `js/art/index.js`、`tests/art.test.js`

- [ ] **Step 1:** 測試：`Object.keys(SCENES)` 等於 4 個地區；`ITEM_ART` 有 `crown`、`spark` 和每個地區的 `treasure`，Expected: FAIL
- [ ] **Step 2:** 畫瑟魯沙、布托斯、夏瑪因的背景和 6 個小圖；`deep` 是同一張調暗加霧
- [ ] **Step 3:** 在遊戲裡切到第 26、51、76、101 關看；`node --test` PASS；Commit `feat: 背景、王冠和寶物`

### Task 6: 選單、角色頁、炫耀卡

**Files:** Modify `js/ui/dom.js`、`js/ui/hud.js`、`js/ui/team.js`、`js/ui/upgrade.js`、`js/ui/recruit.js`、`js/ui/codex.js`、`js/share.js`、`css/style.css`；Create `assets/portraits/felis.svg`（從 `tools/spike/felis-portrait.svg` 搬過來，加上 `width="800" height="1200"`）

**Interfaces — Produces:** `dom.js` 的 `artImg(id, cls, opts)` 回傳 `<img alt="">`，取代 `pixelCanvas`；`team.js` 的 `portrait(id)` 讀 `assets/portraits/${id}.svg`，載入失敗換成剪影

- [ ] **Step 1:** 技能頭像和升級列用臉部裁切；隊伍、招募、圖鑑用全身；沒拿到的用剪影；圖鑑的怪物用 `calm`
- [ ] **Step 2:** 角色頁照 `tools/spike/portrait.html`：立繪區 60vh，高度 700 px 以下的畫面 50vh，背景用所屬地區的場景圖；招募的立繪卡同一套
- [ ] **Step 3:** 炫耀卡用 `artUrl` 和 `.svg` 立繪
- [ ] **Step 4:** `node --test` PASS；瀏覽器看每個分頁；Commit `feat: 選單、角色頁和炫耀卡換成平滑的圖`

### Task 7: 其他 7 張立繪

**Files:** Create `assets/portraits/{sagitta,saltatrix,aster,pelagos,lamna,kanaf,nebula}.svg`；Modify `tests/art.test.js`

姿勢照設計文件第 4 節。畫布 800×1200、去背；重要的內容放在 y=990 以上（角色頁會切掉下面）。

- [ ] **Step 1:** 測試 `8 張立繪都在、合法、40 KB 以下、有寬高`，Expected: FAIL
- [ ] **Step 2:** 一張一張畫，每張看全圖、頭部放大、角色頁 375×812
- [ ] **Step 3:** `node --test` PASS；Commit `feat: 7 張立繪`

### Task 8: 刪掉像素圖、改名字和文件

**Files:** Delete `js/render/sprites.js`、`js/render/art-characters.js`、`js/render/art-monsters.js`、`tools/sprites.html`、`tests/sprites.test.js`；Modify `index.html`、`js/ui/settings.js`、`js/share.js`、`README.md`、`assets/portraits/README.md`、原本的設計文件、`tests/serve.test.js`、`tests/art.test.js`

- [ ] **Step 1:** 測試 `第一次載入 1 MB 以下`：`index.html`、`css/`、`js/` 的檔案大小加總
- [ ] **Step 2:** 刪檔；`grep -rn "像素\|pixelated\|sprites" --include=*.js --include=*.css --include=*.html --include=*.md .` 只剩舊文件的歷史紀錄
- [ ] **Step 3:** 名稱改「驅霧小隊（暫名）」；`SAVE_KEY` 和資料夾名稱不改
- [ ] **Step 4:** `node --test`、`node tools/simulate.js --check` PASS；Commit `refactor: 刪掉像素圖，暫名改成驅霧小隊`

### Task 9: 整體檢查

- [ ] 瀏覽器 375×812 從新存檔玩一輪：點擊、升級、十連、角色頁、上場、Boss、圖鑑、轉生、炫耀卡；舊存檔（第一版匯出的存檔碼）匯入後接著玩
- [ ] 375×667、360×640、電腦寬度；減少動態效果；console 沒有錯誤
- [ ] 整個分支審查一次，修完再跑全部測試
