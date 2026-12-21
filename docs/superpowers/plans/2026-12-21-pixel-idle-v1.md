# 像素放置遊戲第一版 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 做出設計文件第 15 節「第一版做」的整個遊戲，玩家能在手機瀏覽器上從零玩到第一次轉生。

**Architecture:** 遊戲邏輯（公式、資料、加成、存檔、抽卡、玩家操作、戰鬥）寫成不碰 DOM 的 ES modules，用 `node --test` 測試。瀏覽器端只有 `main.js` 主迴圈、canvas 戰鬥畫面和 DOM 分頁，由它們呼叫這些邏輯。節奏模擬 `tools/simulate.js` 直接 import 同一套邏輯，所以模擬調出來的數值就是遊戲裡的數值。

**Tech Stack:** HTML、CSS、JavaScript（ES modules，不編譯）、Canvas 2D、Web Audio、localStorage；測試用 Node 24 的 `node:test` 和 `node:assert/strict`。不裝任何 npm 套件。

**Spec:** `docs/superpowers/specs/2026-12-21-pixel-idle-design.md`（下面簡稱「設計文件」，§ 指它的章節）

## Global Constraints

- 純靜態網頁，要放上 GitHub Pages：所有路徑都用相對路徑（`./js/main.js`、`assets/portraits/felis.png`），因為網址會在 repo 名稱的子路徑底下
- 不用建置工具、不裝 npm 套件；`package.json` 只用來宣告 `"type": "module"`，不放任何 dependencies
- 支援最新版 Chrome、Edge、Firefox，以及 iOS 16 以上的 Safari。iOS 16 不支援的 API 不能用：`OffscreenCanvas`（改用 `document.createElement('canvas')`）、CSS nesting、`Object.groupBy`、`Promise.withResolvers`
- 介面只有繁體中文；程式識別字用英文
- 存檔裡只放 id 和數字（§16），所以存檔 JSON 一定是 ASCII，可以直接用 `btoa`/`atob`
- 純邏輯模組（`js/rng.js`、`js/format.js`、`js/formulas.js`、`js/data/*`、`js/state.js`、`js/mods.js`、`js/gacha.js`、`js/actions.js`、`js/battle.js`、`js/tutorial.js`）在 import 時不能碰 `document`、`window`、`localStorage`，才能在 Node 裡測試；需要亂數時一律由參數傳入 `rng`（回傳 0 到 1 之間的函式）
- 可以調的數值集中放：曲線和規則常數放在 `js/formulas.js` 的 `K`，角色數值放在 `js/data/characters.js`，研究放在 `js/data/research.js`。其他檔案不能寫死這些數字
- 像素圖放大一律用整數倍、關掉平滑（`imageSmoothingEnabled = false`）；Q 版角色每隻最多 8 色（含描邊）
- 全部原創：不能用明日方舟或《酒鬼女神的酒詭》的名字、介面、角色長相
- 除了立繪，第一次載入的檔案總量要在 1 MB 以下；中文用系統字型，不下載字型檔
- 存檔和玩家輸入的文字只能用 `textContent` 放進畫面，不能用 `innerHTML`；匯入存檔只用 `JSON.parse`
- Git：每個任務最後在本機 commit 一次。不建 GitHub repo、不 push，除非使用者明確要求（§21）。commit 訊息最後一行是 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Review Focus

1. 存檔壞掉或被手動改過：localStorage 裡的內容損毀、匯入字串格式錯、數值是 NaN、負數或字串、有不認得的角色 id、版本比遊戲新。遊戲不能當掉，也不能默默用新遊戲蓋掉原本的存檔。（測試在 Task 4）
2. 後期非常大的數字（1e40 以上的血量和霧晶，甚至溢位成 Infinity）：數字顯示、價格、×10 和「最大」購買都要正確，不能出現 NaN，也不能陷入無窮迴圈。（測試在 Task 1、Task 2）
3. 系統時間被往回調，或很久沒開遊戲（離線 −5 秒、0 秒、30 天）：離線收益不能是負的，也要照上限封頂。（測試在 Task 7）
4. 很快地連點、多指同時點：每一指各算一下，不漏也不重複；怪物還沒出現的 0.25 秒內點擊不算傷害；暴走條不會超過 100%。（測試在 Task 8）
5. 分頁切到背景再切回來（Boss 戰中、暴走中、寶物在場時）：Boss 限時和暴走不會在背景偷跑，切回來時也不會一口氣補跑幾分鐘的邏輯而直接判輸。（測試在 Task 8 的 `drainSteps`）

## 共用資料結構（每個任務都照這裡）

`state` 是一個物件，由存檔欄位加上 `state.rt` 組成。`rt` 存放執行時的資料，不會存進存檔。

```js
// 存檔欄位：serialize 只存這些
{
  v: 1,                 // SAVE_VERSION
  savedAt: 0,           // 上次存檔時的 Date.now()
  stage: 1, kills: 0,   // 目前關卡、這一關已打倒幾隻（0–9）
  farming: false,       // 打輸 Boss 後，停在前一關刷怪
  maxStage: 1,          // 這一輪的最高關卡（轉生用）
  bestStage: 1,         // 歷來最高關卡（炫耀卡用）
  gold: 0, lumen: 10, obs: 0,   // 霧晶、流明石、觀測錄
  tapLevel: 1,
  chars: { felis: { level: 1, stars: 1, copies: 0 } },
  team: ['felis'],      // 0–4 個，不重複，都是已擁有的角色
  charge: {},           // 角色 id → 已充能的秒數
  fever: 0,             // 暴走條，0–1
  pity: 0,              // 距離上次 SSR 已經抽了幾抽
  research: {},         // 研究 id → 等級
  firstClears: [],      // 已經首次打贏的 Boss 關卡號碼
  seen: [],             // 遇過的怪物 id（圖鑑用）
  prestiges: 0,
  tutorial: { shown: [], skipped: false },
  settings: { sound: true, reducedMotion: null },   // null 代表跟著系統設定
}
// state.rt：由 newRuntime() 產生
{
  monster: null,        // { kind: 'normal' | 'elite' | 'boss', id, hp, maxHp }
  spawnIn: 0,           // 還要幾秒出現下一隻怪
  bossLeft: 0,          // Boss 剩幾秒
  attackIn: 1,          // 隊伍還要幾秒攻擊
  sinceTap: 99,         // 距離上次點擊幾秒
  feverLeft: 0,         // 暴走還剩幾秒（> 0 代表暴走中）
  buffs: [],            // { kind, value, left, src }
  treasure: null,       // { kind, x, y, left }，x、y 是 0–1 的相對座標
  treasureIn: 60,       // 還要幾秒出現寶物
  shots: {},            // 角色 id → 普攻次數（佩菈歌每 10 下用）
  events: [],           // 給畫面和音效讀的事件，main.js 每幀讀完就清空
}
```

`rt.events` 裡的事件只有這幾種：`{t:'hit', src, amount, crit}`（`src` 是 `'tap'`、角色 id 或 `'skill'`）、`{t:'kill', id, kind, gold}`、`{t:'spawn', id, kind}`、`{t:'stage', stage}`、`{t:'bossFail'}`、`{t:'firstClear', lumen}`、`{t:'fever', on}`、`{t:'treasure', on}`、`{t:'loot', kind, amount}`（`kind` 是 `'gold' | 'fever' | 'charge' | 'lumen'`）、`{t:'skill', id}`。

測試共用的小工具放在 `tests/helpers.js`（Task 1 建立）：`near(a, b)` 比較浮點數（相對誤差 1e-9）；`seq(...values)` 回傳一個 rng，依序吐出這些值，用完後一直重複最後一個。

## 檔案地圖

| 檔案 | 負責 | 任務 |
|---|---|---|
| `package.json`、`.gitignore`、`tests/helpers.js` | ESM 宣告、測試小工具 | 1 |
| `js/rng.js`、`js/format.js` | 可重現的亂數、數字和時間顯示 | 1 |
| `js/formulas.js` | `K` 常數和所有純公式 | 2 |
| `js/data/regions.js`、`characters.js`、`research.js` | 地區、怪物、角色、研究資料 | 3 |
| `js/state.js` | 新遊戲、執行時資料、存讀檔、匯出入、版本轉換 | 4 |
| `js/mods.js` | 加成疊加、點擊和角色傷害、掛機收益 | 5 |
| `js/gacha.js` | 抽卡、保底、升星 | 6 |
| `js/actions.js` | 升級、隊伍、轉生、研究、離線結算 | 7 |
| `js/battle.js` | 每 0.1 秒的戰鬥邏輯、點擊、Boss、暴走、寶物、技能 | 8 |
| `tools/simulate.js` | 節奏模擬和調整數值 | 9 |
| `js/render/sprites.js`、`tools/sprites.html`、`tools/serve.js`、`.claude/launch.json` | 像素圖格式、檢查、建圖快取、看圖頁、本機伺服器 | 10 |
| `js/render/art-characters.js` | 8 隻 Q 版角色 | 11 |
| `js/render/art-monsters.js` | 12 種小怪、4 隻大 Boss、王冠、4 種寶物 | 12 |
| `index.html`、`css/style.css`、`js/main.js`、`js/render/battle.js`、`js/ui/hud.js` | 可以玩的主畫面 | 13 |
| `js/ui/tabs.js`、`js/ui/upgrade.js`、`js/ui/team.js` | 升級、隊伍分頁、角色頁 | 14 |
| `js/ui/recruit.js` | 招募分頁和點燈演出 | 15 |
| `js/ui/research.js`、`js/ui/codex.js`、`js/ui/settings.js` | 研究和轉生、圖鑑、設定 | 16 |
| `js/tutorial.js`、`js/ui/overlay.js` | 新手引導、離線報告 | 17 |
| `js/audio.js`、`js/share.js` | 8-bit 音效、炫耀卡 | 18 |
| `README.md`、`assets/portraits/` | 說明、授權、最後驗收 | 19 |

---

### Task 1：專案骨架、數字顯示、亂數

**Files:**
- Create: `package.json`、`.gitignore`、`js/rng.js`、`js/format.js`、`tests/helpers.js`
- Test: `tests/format.test.js`、`tests/rng.test.js`

**Interfaces:**
- Produces：`createRng(seed: number): () => number`（mulberry32，回傳 [0, 1)）；`formatNumber(n: number): string`；`formatDuration(ms: number): string`；`tests/helpers.js` 的 `near(a, b)`、`seq(...values)`

- [ ] **Step 1：建立 repo 和設定檔**

執行 `git init -b main`。`package.json` 的內容是 `{"name":"pixel-idle","private":true,"type":"module","scripts":{"test":"node --test"}}`；`.gitignore` 只有一行 `.claude/settings.local.json`。資料夾裡原本的 `LICENSE`（MIT）保留。

- [ ] **Step 2：寫會失敗的測試**

```js
// tests/format.test.js
test('一萬以下顯示整數（無條件捨去）', () => {
  assert.equal(formatNumber(0), '0');
  assert.equal(formatNumber(9999.9), '9999');
});
test('中文大數單位：<10 兩位小數、<100 一位小數、其餘整數，一律捨去', () => {
  assert.equal(formatNumber(12345), '1.23 萬');
  assert.equal(formatNumber(123456), '12.3 萬');
  assert.equal(formatNumber(1234567), '123 萬');
  assert.equal(formatNumber(99999999), '9999 萬');
  assert.equal(formatNumber(1e8), '1.00 億');
  assert.equal(formatNumber(115000000), '1.15 億'); // 浮點誤差不能捨成 1.14
  assert.equal(formatNumber(1.5e44), '1.50 載');
});
test('超過「載」用科學記號；Infinity、NaN 不當掉', () => {
  assert.equal(formatNumber(1.234e48), '1.23e48');
  assert.equal(formatNumber(1e60), '1.00e60');
  assert.equal(formatNumber(Infinity), '∞');
  assert.equal(formatNumber(NaN), '0');
});
test('formatDuration', () => {
  assert.equal(formatDuration(45_000), '45 秒');
  assert.equal(formatDuration(90_000), '1 分');
  assert.equal(formatDuration(3_723_000), '1 小時 2 分');
});
// tests/rng.test.js
test('同一個種子產生同樣的序列，值都在 [0, 1)', () => {
  const a = createRng(42), b = createRng(42);
  for (let i = 0; i < 1000; i++) { const x = a(); assert.equal(x, b()); assert.ok(x >= 0 && x < 1); }
  assert.notEqual(createRng(1)(), createRng(2)());
});
```

- [ ] **Step 3：執行測試，確認失敗**

Run: `node --test`
Expected: FAIL，原因是找不到 `js/format.js`、`js/rng.js`

- [ ] **Step 4：實作 `js/rng.js`、`js/format.js`、`tests/helpers.js`**

單位依序是萬、億、兆、京、垓、秭、穰、溝、澗、正、載（10^4 到 10^44，每個差 10^4）。捨去前先乘上 `1 + 1e-9`，避免 1.15 億變成 1.14 億。科學記號的小數位數也一樣只捨去，格式是 `1.23e48`（沒有 `+`）。

- [ ] **Step 5：執行測試，確認通過**

Run: `node --test`
Expected: PASS（5 個測試）

- [ ] **Step 6：Commit**

```bash
git add package.json .gitignore LICENSE js tests docs
git commit -m "chore: 專案骨架、數字顯示、亂數"
```

### Task 2：數值公式

**Files:**
- Create: `js/formulas.js`
- Test: `tests/formulas.test.js`

**Interfaces:**
- Produces：
  - `K`：`hpBase 8, hpGrowth 1.42, eliteHp 10, bossHp 15, goldRate 0.12, bossGold 10, tapCost 5, tapGrowth 1.10, charCost 10, charGrowth 1.075, milestone 25, starBonus 0.5, rarityBase {R:1, SR:1.5, SSR:2.2}, killsPerStage 10, spawnDelay 0.25, bossTime 30, critChance 0.05, critMult 5, feverPerTap 0.012, feverDecay 0.03, feverIdle 2, feverTime 10, feverMult 3, treasureMin 60, treasureMax 120, treasureLife 8, treasureGoldSec 30, treasureFever 0.5, treasureOdds [0.60, 0.20, 0.15, 0.05]`（依序是霧晶、暴走、充能、流明石），`idleKillCap 4, offlineRate 0.5, offlineCapH 8, reportAfterMs 60000, homeBonus 0.5, prestigeStage 50, prestigeLumen 5, researchGrowth 1.5, startLumen 10, bossLumen 2, regionBossLumen 8`
  - `stageKind(stage): 'normal' | 'elite' | 'boss'`：25 的倍數是 `'boss'`（地區大 Boss），其他 5 的倍數是 `'elite'`
  - `monsterHp(stage, kind = 'normal'): number`：`ceil(8 × 1.42^(stage−1))`，菁英 ×10、Boss ×15（先取整數再乘）
  - `killGold(stage, kind = 'normal'): number`：`ceil(monsterHp(stage) × 0.12)`，菁英和 Boss ×10
  - `tapBase(level)`：`(1 + level) × 2^floor(level ÷ 25)`
  - `charBase(rarity, level, stars)`：`rarityBase × level × 2^floor(level ÷ 25) × (1 + 0.5 × (stars − 1))`
  - `levelCost(kind: 'tap' | 'char', level)`：從 `level` 升到 `level + 1` 的價格，`ceil(base × growth^level)`
  - `bulkCost(kind, level, count)`、`maxAffordable(kind, level, gold): { count, cost }`
  - `prestigeReward(maxStage)`：`max(0, floor((maxStage ÷ 10)²) − 20)`
  - `researchCost(def, level)`：`ceil(def.cost × 1.5^level)`

- [ ] **Step 1：寫會失敗的測試**

```js
test('stageKind', () => {
  assert.deepEqual([4, 5, 24, 25, 50, 55].map(stageKind), ['normal', 'elite', 'normal', 'boss', 'boss', 'elite']);
});
test('monsterHp 和 killGold', () => {
  assert.equal(monsterHp(1), 8); assert.equal(monsterHp(2), 12); assert.equal(monsterHp(10), 188);
  assert.equal(monsterHp(5, 'elite'), 330); assert.equal(monsterHp(25, 'boss'), monsterHp(25) * 15);
  assert.equal(killGold(1), 1); assert.equal(killGold(2), 2); assert.equal(killGold(5, 'elite'), 40);
});
test('每 25 級傷害 ×2', () => {
  assert.deepEqual([1, 24, 25, 50].map(tapBase), [2, 25, 52, 204]);
  assert.equal(charBase('R', 1, 1), 1); assert.equal(charBase('SR', 2, 5), 9);
  assert.ok(near(charBase('SSR', 25, 3), 220));
});
test('價格', () => {
  assert.equal(levelCost('tap', 1), 6); assert.equal(levelCost('char', 1), 11);
  assert.equal(bulkCost('tap', 1, 3), 20);
  assert.deepEqual(maxAffordable('tap', 1, 20), { count: 3, cost: 20 });
  assert.deepEqual(maxAffordable('tap', 1, 5), { count: 0, cost: 0 });
});
test('天文數字和 Infinity 也會停，價格不會變成 Infinity', () => {
  for (const gold of [1e300, Infinity]) {
    const r = maxAffordable('tap', 1, gold);
    assert.ok(Number.isFinite(r.cost) && r.count > 0 && r.count <= 10000);
  }
});
test('轉生和研究', () => {
  assert.deepEqual([50, 75, 100].map(prestigeReward), [5, 36, 80]);
  assert.equal(researchCost({ cost: 3 }, 0), 3); assert.equal(researchCost({ cost: 3 }, 2), 7);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/formulas.test.js`
Expected: FAIL，找不到 `js/formulas.js`

- [ ] **Step 3：實作 `js/formulas.js`**

`maxAffordable` 一級一級累加：下一級的價格或累計總價不是有限數字、超過 `gold`，或已經買了 10000 級，就停下來。

- [ ] **Step 4：執行測試，確認通過**

Run: `node --test tests/formulas.test.js`
Expected: PASS

- [ ] **Step 5：Commit**

```bash
git add js/formulas.js tests/formulas.test.js
git commit -m "feat: 數值公式"
```

### Task 3：地區、怪物、角色、研究資料

**Files:**
- Create: `js/data/regions.js`、`js/data/characters.js`、`js/data/research.js`
- Test: `tests/data.test.js`

**Interfaces:**
- Produces：
  - `REGIONS`：依序是 `nemora` 涅莫拉、`serusha` 瑟魯沙、`bythos` 布托斯、`shamayim` 夏瑪因。每個是 `{ id, name, biome, colors: [3 個色碼], treasure, monsters: [3 隻 {id, name, blurb}], boss: {id, name, blurb} }`，配色照 §6
  - 怪物 id（名字照 §6）：`mossball` `vinemouse` `fogfly`／Boss `dryas`；`cactball` `dunelizard` `bonefox`／`bashmu`；`puffer` `inkling` `jellylamp`／`lanterna`；`cloudsheep` `chimebird` `sparkball`／`procella`；寶物依序是 `fruit` `chest` `bubble` `meteor`
  - `regionAt(stage): { region, depth }`：地區索引是 `floor(((stage − 1) % 100) ÷ 25)`，`depth = floor((stage − 1) ÷ 100)`（≥ 1 代表「深層」）
  - `pickMonster(stage, kind, rng): string`：一般怪從 3 隻裡用 `floor(rng() × 3)` 挑；菁英固定用 `monsters[(stage ÷ 5 − 1) % 3]`；Boss 是 `region.boss.id`
  - `monsterInfo(id): { id, name, blurb, regionId, isBoss }`
  - `CHARACTERS`：`{ id, name, rarity, region, role, talent1: Effect[], talent2: Effect[], skill: Skill, text: { talent1, talent2, skillName, skill, quote, away } }`，`charById(id)`，`ROLE_NAMES`（`tap` 點擊型、`dps` 輸出型、`boss` 獵首型、`gold` 財運型、`support` 輔助型）
  - `Effect = { stat, add }`，`STATS = ['tap', 'crit', 'self', 'selfVsNormal', 'selfVsBoss', 'team', 'teamBossLow', 'feverGain', 'gold', 'treasureRate', 'offline', 'chargeRate', 'bossTime', 'chargedShot']`
  - `Skill = { charge, kind, value?, duration?, bossTime? }`，`kind` 是 `'tapHits' | 'burst' | 'teamMult' | 'treasure' | 'team' | 'bite' | 'judgement' | 'fever'`
  - `RESEARCH`：`{ id, name, stat, per, max, cost }`，`researchById(id)`

角色數值（§9.3）：

| id | 名字 | 稀有度 | 地區 | 定位 | talent1 | talent2 | skill |
|---|---|---|---|---|---|---|---|
| felis | 菲莉絲 | R | nemora | tap | tap +0.30 | crit +0.05 | charge 45, tapHits 2, 10 秒 |
| sagitta | 薩吉塔 | SR | nemora | dps | self +0.40 | selfVsNormal +0.25 | charge 60, burst 30 |
| saltatrix | 莎塔翠 | SSR | serusha | support | team +0.25 | feverGain +0.30 | charge 90, teamMult 2, 20 秒 |
| aster | 雅絲黛 | R | serusha | gold | gold +0.25 | treasureRate +0.20 | charge 120, treasure |
| pelagos | 佩菈歌 | SR | bythos | dps | chargedShot +5 | chargedShot +3 | charge 75, team 0.5, 15 秒 |
| lamna | 拉姆娜 | R | bythos | boss | selfVsBoss +0.40 | teamBossLow +0.20 | charge 60, bite 0.04 |
| kanaf | 卡娜芙 | SSR | shamayim | boss | selfVsBoss +0.60 | bossTime +3 | charge 100, judgement 2, 10 秒, bossTime 10 |
| nebula | 妮布菈 | SR | shamayim | support | team +0.15、offline +0.20 | chargeRate +0.15 | charge 80, fever 0.5 |

研究（§12）：`drill` 鍛鍊 tap 0.25／無上限／起價 1；`tactics` 戰術 team 0.20／無上限／1；`forage` 尋寶 gold 0.20／無上限／1；`timer` 計時 bossTime 2／5／3；`sleep` 長眠 offlineCapH 1／8／2；`resonance` 共鳴 feverTime 1／5／3；`autocast` 自動施放 autoCast 1／1／5。無上限寫成 `Infinity`。

說明文字照 §9.3 的天賦和技能欄；`quote`、`away`（離線報告用的抱怨台詞）和怪物的 `blurb` 由實作者寫，語氣照 §9.3 的個性。

- [ ] **Step 1：寫會失敗的測試**

```js
test('8 個角色：id 不重複，3R 3SR 2SSR，地區和效果都合法', () => {
  assert.equal(new Set(CHARACTERS.map(c => c.id)).size, 8);
  const count = r => CHARACTERS.filter(c => c.rarity === r).length;
  assert.deepEqual([count('R'), count('SR'), count('SSR')], [3, 3, 2]);
  for (const c of CHARACTERS) {
    assert.ok(REGIONS.some(r => r.id === c.region));
    for (const e of [...c.talent1, ...c.talent2]) assert.ok(STATS.includes(e.stat), `${c.id} ${e.stat}`);
  }
});
test('regionAt：每 25 關換地區，100 關後進入深層', () => {
  const at = s => { const { region, depth } = regionAt(s); return `${region.id}:${depth}`; };
  assert.deepEqual([1, 25, 26, 51, 100, 101, 176].map(at),
    ['nemora:0', 'nemora:0', 'serusha:0', 'bythos:0', 'shamayim:0', 'nemora:1', 'shamayim:1']);
});
test('pickMonster', () => {
  assert.equal(pickMonster(25, 'boss'), 'dryas'); assert.equal(pickMonster(50, 'boss'), 'bashmu');
  assert.equal(new Set([5, 10, 15].map(s => pickMonster(s, 'elite'))).size, 3);
  assert.equal(pickMonster(1, 'normal', seq(0.99)), 'fogfly');
});
test('研究上限', () => {
  assert.deepEqual(['timer', 'sleep', 'resonance', 'autocast', 'drill'].map(id => researchById(id).max), [5, 8, 5, 1, Infinity]);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/data.test.js`
Expected: FAIL，找不到 `js/data/*.js`

- [ ] **Step 3：照上面的表寫三個資料檔**

- [ ] **Step 4：執行測試，確認通過**

Run: `node --test tests/data.test.js`
Expected: PASS

- [ ] **Step 5：Commit**

```bash
git add js/data tests/data.test.js
git commit -m "feat: 地區、怪物、角色、研究資料"
```

### Task 4：遊戲狀態與存檔

**Files:**
- Create: `js/state.js`
- Modify: `tests/helpers.js`（加 `memoryStorage`）
- Test: `tests/state.test.js`

**Interfaces:**
- Consumes：`K.startLumen`（Task 2）；`charById`、`researchById`、`monsterInfo`（Task 3）
- Produces：
  - `SAVE_VERSION = 1`、`SAVE_KEY = 'pixel-idle-save'`、`BROKEN_KEY = 'pixel-idle-save-broken'`
  - `newState(now = Date.now())`：照「共用資料結構」的預設值，`savedAt = now`，附上 `rt`
  - `newRuntime()`、`class SaveError extends Error`
  - `serialize(state): string`（不含 `rt`）、`deserialize(json): State`（會丟出 `SaveError`）
  - `exportSave(state): string`（`btoa(serialize(state))`）、`importSave(text): State`（`trim`、`atob`、`deserialize`，任何錯誤都轉成 `SaveError`）
  - `saveToStorage(state, storage, now = Date.now())`：先把 `state.savedAt` 設成 `now` 再寫入
  - `loadFromStorage(storage): { state, broken }`：沒有存檔時回傳 `{ state: null, broken: false }`；讀不出來時，把原文複製到 `BROKEN_KEY`，回傳 `{ state: null, broken: true }`，`SAVE_KEY` 原封不動
  - `tests/helpers.js` 的 `memoryStorage(init = {})`：有 `getItem`、`setItem`、`removeItem` 的假 storage

`deserialize` 的規則：
- 最外層要是物件；`v` 要是 1 到 `SAVE_VERSION` 的整數，比較大就丟出訊息含「新的版本」的錯誤
- 依序執行 `MIGRATIONS[v]`（第一版是空物件），再用 `newState()` 的值補上缺少的欄位
- 數字欄位都要是 ≥ 0 的有限數字，`stage`、`tapLevel` 是 ≥ 1 的整數，不合就丟錯
- 角色：不認得的 id 直接丟掉；`level ≥ 1`、`stars` 是 1–5、`copies ≥ 0`；一個角色都沒有就丟錯
- 隊伍只留已擁有、不重複的前 4 個；研究、充能、圖鑑裡不認得的 id 也丟掉

- [ ] **Step 1：寫會失敗的測試**

```js
const rawOf = s => JSON.parse(serialize(s));
test('存了再讀回來一模一樣，匯出入也是', () => {
  const s = newState(1000);
  s.gold = 12345.5; s.chars.aster = { level: 3, stars: 2, copies: 1 }; s.team.push('aster');
  s.research.drill = 2; s.firstClears.push(5); s.seen.push('mossball');
  assert.deepEqual({ ...deserialize(serialize(s)), rt: null }, { ...s, rt: null });
  assert.deepEqual(importSave(exportSave(s)).chars, s.chars);
});
test('缺欄位的舊存檔會補上預設值', () => {
  const raw = rawOf(newState(0)); delete raw.research; delete raw.tutorial; delete raw.settings;
  const s = deserialize(JSON.stringify(raw));
  assert.deepEqual(s.research, {}); assert.equal(s.settings.sound, true); assert.deepEqual(s.tutorial.shown, []);
});
test('壞掉的匯入字串會被拒絕', () => {
  const bad = { ...rawOf(newState(0)) };
  for (const text of ['垃圾', '', btoa('[]'), btoa(JSON.stringify({ ...bad, gold: 'lots' })),
    btoa(JSON.stringify({ ...bad, gold: -5 })), btoa(JSON.stringify({ ...bad, gold: null })), btoa(JSON.stringify({ ...bad, chars: {} }))])
    assert.throws(() => importSave(text), SaveError);
});
test('比遊戲新的版本會被拒絕', () => {
  assert.throws(() => deserialize(JSON.stringify({ ...rawOf(newState(0)), v: 99 })), /新的版本/);
});
test('不認得的角色會被丟掉，隊伍只留已擁有的', () => {
  const raw = rawOf(newState(0)); raw.chars.zzz = { level: 1, stars: 1, copies: 0 }; raw.team = ['felis', 'zzz', 'felis'];
  const s = deserialize(JSON.stringify(raw));
  assert.equal(s.chars.zzz, undefined); assert.deepEqual(s.team, ['felis']);
});
test('localStorage 的存檔壞掉時，備份原文，原本的不動', () => {
  const storage = memoryStorage({ [SAVE_KEY]: '{oops' });
  assert.deepEqual(loadFromStorage(storage), { state: null, broken: true });
  assert.equal(storage.getItem(BROKEN_KEY), '{oops'); assert.equal(storage.getItem(SAVE_KEY), '{oops');
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/state.test.js`
Expected: FAIL，找不到 `js/state.js`

- [ ] **Step 3：實作 `js/state.js`，並在 `tests/helpers.js` 加上 `memoryStorage`**

- [ ] **Step 4：執行測試，確認通過**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 5：Commit**

```bash
git add js/state.js tests/state.test.js tests/helpers.js
git commit -m "feat: 遊戲狀態與存檔"
```

### Task 5：加成與傷害計算

**Files:**
- Create: `js/mods.js`
- Test: `tests/mods.test.js`

**Interfaces:**
- Consumes：`K`、`tapBase`、`charBase`、`monsterHp`、`killGold`（Task 2）；`charById`、`regionAt`、`RESEARCH`（Task 3）；`newState`（Task 4）
- Produces：
  - `computeMods(state, { temporary = true } = {}): Mods`
  - `Mods = { tap, crit, tapHits, team, teamMult, bossMult, fever, gold, feverGain, treasureRate, offline, chargeRate, bossTime, offlineCapH, feverTime, autoCast }`
  - `tapDamage(state, mods)`：一下點擊的傷害（還沒算暴擊）= `tapBase(tapLevel) × mods.tap × mods.fever`
  - `charDamage(state, mods, id, targetKind = 'normal')`：這個角色每次普攻的傷害（也就是她的每秒傷害）
  - `teamDps(state, mods, targetKind = 'normal')`：上場角色的 `charDamage` 加總
  - `idleIncome(state)`：每秒掛機收益 = `min(teamDps ÷ monsterHp(stage), 4) × killGold(stage) × gold`，只用永久加成（`temporary: false`）

疊加規則（§13「同一類先相加，不同類再相乘」）：
- 只算上場角色的天賦；天賦 II 要 ★3 以上才算
- 全隊共用的類別：`tap`、`team`、`gold`、`feverGain`、`treasureRate`、`offline`、`chargeRate` 都是 `1 + 加總`；`crit = 0.05 + 加總`；`bossTime = 30 + 加總`（秒）。研究照它的 `stat` 加進同名類別；`offlineCapH = 8 + 長眠等級`、`feverTime = 10 + 共鳴等級`、`autoCast = 自動施放等級 ≥ 1`
- 只對自己有效、由 `charDamage` 處理：`self`，加上目標是一般怪時的 `selfVsNormal`，或目標是菁英／Boss 時的 `selfVsBoss`，三者同一類相加
- 只在 `temporary` 為真時才算：暴走（`fever = 3`，否則 1）、`rt.buffs` 裡的技能效果（`tapHits` 加次數、`team` 加進 team 類別、`teamMult` 和 `judgement` 相乘）、拉姆娜天賦 II（目前目標是菁英或 Boss，而且血量低於 30% 時，把 +0.2 加進 team 類別）
- `charDamage = charBase × (1 + 自身類別) × team × 主場(1.5 或 1) × teamMult × fever × (目標不是一般怪時再乘 bossMult)`；點擊不吃 team、主場、teamMult

- [ ] **Step 1：寫會失敗的測試**

```js
const withChars = ids => { const s = newState(0); for (const id of ids) s.chars[id] = { level: 1, stars: 1, copies: 0 }; s.team = [...ids]; return s; };
test('同類相加：點擊', () => {
  const s = newState(0); s.research.drill = 2; // 菲莉絲 +30%、鍛鍊 +50%
  assert.ok(near(computeMods(s).tap, 1.8)); assert.ok(near(tapDamage(s, computeMods(s)), 3.6));
});
test('同類相加：全隊；沒上場的不算', () => {
  const s = withChars(['saltatrix', 'nebula', 'aster']); s.team = ['saltatrix', 'nebula']; s.research.tactics = 1;
  assert.ok(near(computeMods(s).team, 1.6)); assert.ok(near(computeMods(s).gold, 1));
});
test('異類相乘：主場、暴走；永久模式不算暴走', () => {
  const s = withChars(['saltatrix']); const base = 2.2 * 1.25;
  s.stage = 30; assert.ok(near(charDamage(s, computeMods(s), 'saltatrix'), base * 1.5));
  s.stage = 10; assert.ok(near(charDamage(s, computeMods(s), 'saltatrix'), base));
  s.rt.feverLeft = 5; assert.ok(near(charDamage(s, computeMods(s), 'saltatrix'), base * 3));
  assert.ok(near(charDamage(s, computeMods(s, { temporary: false }), 'saltatrix'), base));
});
test('天賦 II 要 ★3', () => {
  const s = newState(0); assert.ok(near(computeMods(s).crit, 0.05));
  s.chars.felis.stars = 3; assert.ok(near(computeMods(s).crit, 0.10));
});
test('拉姆娜天賦 II：只在 Boss 血量低於 30% 時加全隊', () => {
  const s = withChars(['lamna']); s.chars.lamna.stars = 3;
  s.rt.monster = { kind: 'elite', id: 'mossball', hp: 20, maxHp: 100 }; assert.ok(near(computeMods(s).team, 1.2));
  s.rt.monster.kind = 'normal'; assert.ok(near(computeMods(s).team, 1));
});
test('idleIncome', () => {
  assert.ok(near(idleIncome(newState(0)), 0.1875)); // min(1 × 1.5 ÷ 8, 4) × 1
  const s = newState(0); s.team = []; assert.equal(idleIncome(s), 0);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/mods.test.js`
Expected: FAIL，找不到 `js/mods.js`

- [ ] **Step 3：實作 `js/mods.js`**

- [ ] **Step 4：執行測試，確認通過**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 5：Commit**

```bash
git add js/mods.js tests/mods.test.js
git commit -m "feat: 加成與傷害計算"
```

### Task 6：招募（抽卡、保底、升星）

**Files:**
- Create: `js/gacha.js`
- Test: `tests/gacha.test.js`

**Interfaces:**
- Consumes：`CHARACTERS`（Task 3）；`newState`（Task 4）
- Produces：
  - `RATES = { R: 0.70, SR: 0.25, SSR: 0.05 }`、`PITY = 50`
  - `rollRarity(rng)`：`r < 0.05` 是 SSR，`r < 0.30` 是 SR，其餘是 R
  - `pull(state, count: 1 | 10, rng): PullResult[] | null`：流明石不夠時回傳 `null`，什麼都不改
  - `PullResult = { id, rarity, isNew, starUp, refund }`

每一抽依序做這些事（亂數的使用順序固定，測試靠它）：
1. 決定稀有度：`state.pity === 49` 時直接是 SSR，不用亂數；否則 `rollRarity(rng)`
2. 十連的第 10 抽：如果 10 抽都是 R，再用一次亂數，`< 5/30` 是 SSR，否則是 SR
3. 挑角色：同稀有度的角色依 `CHARACTERS` 的順序排，用 `floor(rng() × 人數)` 挑
4. 更新保底：抽到 SSR 就把 `pity` 歸零，否則 +1
5. 新角色加入 `{ level: 1, stars: 1, copies: 0 }`，不會自動上場。重複時 `copies + 1`，`copies` 等於目前星數就升一星、`copies` 歸零（★2 到 ★5 依序要 1、2、3、4 隻）。已經 ★5 時退還 2 顆流明石

- [ ] **Step 1：寫會失敗的測試**

```js
test('10 萬次的機率誤差在容許範圍內', () => {
  const rng = createRng(42), n = { R: 0, SR: 0, SSR: 0 };
  for (let i = 0; i < 100_000; i++) n[rollRarity(rng)]++;
  assert.ok(Math.abs(n.R / 1e5 - 0.70) < 0.01 && Math.abs(n.SR / 1e5 - 0.25) < 0.01 && Math.abs(n.SSR / 1e5 - 0.05) < 0.005);
});
test('第 50 抽必出 SSR，之後重新計算', () => {
  const s = newState(0); s.lumen = 100; const all = [];
  for (let i = 0; i < 50; i++) all.push(...pull(s, 1, seq(0.99)));
  assert.ok(all.slice(0, 49).every(r => r.rarity === 'R')); assert.equal(all[49].rarity, 'SSR'); assert.equal(s.pity, 0);
});
test('十抽都是 R 時，第 10 抽至少 SR', () => {
  const r = pull(newState(0), 10, seq(0.99));
  assert.ok(r.slice(0, 9).every(x => x.rarity === 'R')); assert.equal(r[9].rarity, 'SR');
});
test('單抽和十連共用保底計數', () => {
  const s = newState(0); s.lumen = 100;
  for (let i = 0; i < 45; i++) pull(s, 1, seq(0.99));
  const r = pull(s, 10, seq(0.99));
  assert.equal(r[4].rarity, 'SSR'); assert.equal(r[9].rarity, 'R'); assert.equal(s.pity, 5);
});
test('重複升星、★5 退還、新角色', () => {
  const s = newState(0);
  assert.deepEqual(pull(s, 1, seq(0.5, 0.0))[0], { id: 'felis', rarity: 'R', isNew: false, starUp: true, refund: 0 });
  assert.deepEqual(s.chars.felis, { level: 1, stars: 2, copies: 0 });
  s.chars.felis.stars = 5; const before = s.lumen; pull(s, 1, seq(0.5, 0.0)); assert.equal(s.lumen, before - 1 + 2);
  assert.equal(pull(s, 1, seq(0.5, 0.34))[0].isNew, true); assert.deepEqual(s.chars.aster, { level: 1, stars: 1, copies: 0 });
});
test('流明石不夠時什麼都不做', () => {
  const s = newState(0); s.lumen = 9; assert.equal(pull(s, 10, seq(0.5)), null); assert.equal(s.lumen, 9);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/gacha.test.js`
Expected: FAIL，找不到 `js/gacha.js`

- [ ] **Step 3：實作 `js/gacha.js`**

- [ ] **Step 4：執行測試，確認通過**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 5：Commit**

```bash
git add js/gacha.js tests/gacha.test.js
git commit -m "feat: 招募與保底"
```

### Task 7：玩家操作（升級、隊伍、轉生、研究、離線）

**Files:**
- Create: `js/actions.js`
- Test: `tests/actions.test.js`

**Interfaces:**
- Consumes：`K`、`levelCost`、`bulkCost`、`maxAffordable`、`prestigeReward`、`researchCost`（Task 2）；`researchById`（Task 3）；`newRuntime`（Task 4）；`computeMods`、`idleIncome`（Task 5）
- Produces：
  - `upgradeQuote(state, target: 'tap' | 角色 id, count: 1 | 10 | 'max'): { count, cost }`：×1、×10 回傳固定級數和總價（夠不夠錢由介面判斷）；`'max'` 回傳 `maxAffordable`
  - `buyUpgrade(state, target, count): boolean`：沒有這個角色、級數是 0、錢不夠，都回傳 `false` 而且不改任何東西；×10 只能一次買足 10 級
  - `toggleTeam(state, id): boolean`：在隊上就下場；已擁有而且隊伍不到 4 人就上場；其他情況回傳 `false`
  - `canPrestige(state)`：`maxStage ≥ 50`
  - `prestige(state): number`：回傳拿到的觀測錄；不能轉生就回傳 0，不改任何東西。照 §12 歸零 `stage`、`kills`、`farming`、`maxStage`、`gold`、`tapLevel`、每個角色的 `level`、`charge`、`fever`，並換一個新的 `rt`；`obs` 加上獎勵、`lumen + 5`、`prestiges + 1`；其餘都保留
  - `researchQuote(state, id): { cost, maxed }`、`buyResearch(state, id): boolean`
  - `settleOffline(state, elapsedMs): { gold, ms }`：`ms` 夾在 0 到 `offlineCapH` 小時之間；`gold = idleIncome × 0.5 × mods.offline × ms ÷ 1000`（只用永久加成），加進 `state.gold`

- [ ] **Step 1：寫會失敗的測試**

```js
const hour = 3_600_000, add = (s, id) => { s.chars[id] = { level: 1, stars: 1, copies: 0 }; };
test('升級點擊：×1、×10、最大', () => {
  const s = newState(0); s.gold = 6;
  assert.equal(buyUpgrade(s, 'tap', 1), true); assert.deepEqual([s.tapLevel, s.gold], [2, 0]);
  s.gold = 20; assert.equal(buyUpgrade(s, 'tap', 10), false); assert.equal(s.tapLevel, 2);
  s.tapLevel = 1; assert.equal(buyUpgrade(s, 'tap', 'max'), true); assert.deepEqual([s.tapLevel, s.gold], [4, 0]);
});
test('升級角色；沒有的角色不能升', () => {
  const s = newState(0); s.gold = 1e9;
  assert.equal(buyUpgrade(s, 'kanaf', 1), false);
  assert.equal(buyUpgrade(s, 'felis', 1), true); assert.deepEqual([s.chars.felis.level, s.gold], [2, 1e9 - 11]);
});
test('隊伍最多 4 人', () => {
  const s = newState(0); ['sagitta', 'aster', 'lamna', 'nebula'].forEach(id => add(s, id));
  ['sagitta', 'aster', 'lamna'].forEach(id => assert.equal(toggleTeam(s, id), true));
  assert.equal(toggleTeam(s, 'nebula'), false); assert.equal(toggleTeam(s, 'kanaf'), false);
  assert.equal(toggleTeam(s, 'felis'), true); assert.deepEqual(s.team, ['sagitta', 'aster', 'lamna']);
});
test('轉生：49 關不行；75 關拿 36，該歸零的歸零、該留的留下', () => {
  const s = newState(0); s.maxStage = 49; assert.equal(prestige(s), 0);
  Object.assign(s, { maxStage: 75, stage: 75, bestStage: 75, gold: 999, tapLevel: 40, pity: 7, lumen: 3 });
  s.chars.felis = { level: 60, stars: 3, copies: 1 }; s.research.drill = 2; s.firstClears.push(5); s.seen.push('mossball');
  assert.equal(prestige(s), 36);
  assert.deepEqual([s.stage, s.maxStage, s.gold, s.tapLevel, s.chars.felis.level], [1, 1, 0, 1, 1]);
  assert.deepEqual([s.obs, s.lumen, s.pity, s.prestiges, s.bestStage, s.chars.felis.stars, s.research.drill], [36, 8, 7, 1, 75, 3, 2]);
  assert.deepEqual([s.firstClears, s.seen, s.team], [[5], ['mossball'], ['felis']]);
});
test('研究：每級 ×1.5，到上限就不能買', () => {
  const s = newState(0); s.obs = 100;
  assert.deepEqual(researchQuote(s, 'timer'), { cost: 3, maxed: false });
  for (let i = 0; i < 5; i++) assert.equal(buyResearch(s, 'timer'), true);
  assert.equal(buyResearch(s, 'timer'), false); assert.equal(s.obs, 100 - (3 + 5 + 7 + 11 + 16));
});
test('離線收益：時間倒退算 0、50%、8 小時上限、長眠延長', () => {
  assert.deepEqual(settleOffline(newState(0), -5000), { gold: 0, ms: 0 });
  const s = newState(0); assert.ok(near(settleOffline(s, 2 * hour).gold, idleIncome(s) * 0.5 * 7200));
  assert.equal(settleOffline(newState(0), 30 * 24 * hour).ms, 8 * hour);
  const t = newState(0); t.research.sleep = 2; assert.equal(settleOffline(t, 30 * 24 * hour).ms, 10 * hour);
});
test('妮布菈上場時離線收益 +20%', () => {
  const s = newState(0); add(s, 'nebula'); s.team = ['nebula'];
  assert.ok(near(settleOffline(s, hour).gold, idleIncome(s) * 0.5 * 1.2 * 3600));
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/actions.test.js`
Expected: FAIL，找不到 `js/actions.js`

- [ ] **Step 3：實作 `js/actions.js`**

- [ ] **Step 4：執行測試，確認通過**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 5：Commit**

```bash
git add js/actions.js tests/actions.test.js
git commit -m "feat: 升級、隊伍、轉生、研究、離線收益"
```

### Task 8：戰鬥邏輯（關卡、Boss、點擊、暴走、技能、寶物）

**Files:**
- Create: `js/battle.js`
- Test: `tests/battle.test.js`

**Interfaces:**
- Consumes：`K`、`stageKind`、`monsterHp`、`killGold`（Task 2）；`regionAt`、`pickMonster`、`charById`（Task 3）；`newState`（Task 4）；`computeMods`、`tapDamage`、`charDamage`、`idleIncome`（Task 5）
- Produces：
  - `TICK = 0.1`；`step(state, dt, rng)`；`tap(state, rng)`（一指點一下）；`challengeBoss(state): boolean`
  - `canCast(state, id): boolean`、`castSkill(state, id, rng): boolean`、`collectTreasure(state, rng)`
  - `drainSteps(accMs, frameMs): { steps, acc }`：每幀最多算 1000 ms，也就是最多補 10 步

`step` 每次照這個順序做（`mods` 在開頭算一次）：
1. 沒有怪時，`spawnIn` 倒數，歸零就出怪：`kind = stageKind(stage)`、`id = pickMonster(...)`、`hp = maxHp = monsterHp(stage, kind)`；不是一般怪就把 `bossLeft` 設成 `mods.bossTime`；把 `id` 記進 `seen`
2. 菁英或 Boss 在場時，`bossLeft` 倒數，歸零就判輸：`stage − 1`、`kills = 0`、`farming = true`、怪物消失、`spawnIn = 0.25`
3. `attackIn` 倒數，歸零就加回 1 秒，讓上場角色依序各打一下 `charDamage`；`shots[id]` 加 1，每 10 下乘上她的 `chargedShot` 加總（天賦 II 要 ★3）。怪物倒下後，這一輪還沒打的角色就不打了
4. `sinceTap += dt`；暴走中時 `feverLeft` 倒數，結束時發出 `fever` 事件；沒在暴走而且 `sinceTap ≥ 2` 時，暴走條每秒 −0.03
5. `buffs` 倒數，歸零就移除
6. 上場角色的 `charge` 每秒加 `mods.chargeRate`，最多到技能的充能時間；`mods.autoCast` 為真而且 `canCast` 時自動施放
7. 有寶物時倒數 8 秒後消失；沒有時 `treasureIn` 倒數，歸零就在 `x = 0.15 + rng() × 0.7`、`y = 0.15 + rng() × 0.45` 出現該地區的寶物，下一次的間隔是 `(60 + rng() × 60) ÷ mods.treasureRate`

傷害結算（點擊、普攻、技能共用）：扣血、發出 `hit` 事件；血量 ≤ 0 時算擊倒，多出來的傷害不會帶到下一隻：
- `gold += killGold(stage, kind) × mods.gold`，怪物消失，`spawnIn = 0.25`
- 一般怪：`kills + 1`，到 10 隻時 `kills = 0`，不在刷怪狀態就進下一關
- 菁英或 Boss：`firstClears` 沒有這一關就給 2 顆流明石（地區大 Boss 另外再給 8 顆）並記錄；`farming = false`，進下一關
- 進下一關時更新 `maxStage`、`bestStage`，並發出 `stage` 事件

`tap`：`sinceTap = 0`；沒在暴走時暴走條 `+0.012 × mods.feverGain`，到 1 時歸零並開始暴走 `mods.feverTime` 秒（集滿的那一下還不吃 ×3）。有怪時打 `mods.tapHits` 下，每下各自判定暴擊（`rng() < mods.crit` 時 ×5）。怪物還沒出現時，點擊只累積暴走，不造成傷害。

`challengeBoss`：只在 `farming` 時有用，`farming = false`、`stage + 1`、`kills = 0`、`spawnIn = 0`。

技能（`castSkill` 先檢查 `canCast`：在隊上、充滿；`burst`、`bite`、`judgement` 要有怪，`judgement` 還要是菁英或 Boss）：施放後充能歸零並發出 `skill` 事件。`tapHits`、`teamMult`、`team`、`judgement` 加進 `buffs`；`burst` 造成 `value ×` 她對目前目標的 `charDamage`；`bite` 造成 `maxHp × value`，主場時再 ×1.5，不吃其他加成；`judgement` 另外讓 `bossLeft + skill.bossTime`；`treasure` 召喚寶物（已經有寶物就把停留時間重設成 8 秒）；`fever` 讓暴走條加 `value`。

`collectTreasure`：依 `K.treasureOdds` 決定獎勵：霧晶 `idleIncome × 30`、暴走條 +0.5、上場角色充能全滿、流明石 +1，接著發出 `loot` 事件並移除寶物。

- [ ] **Step 1：寫會失敗的測試**

```js
const run = (s, sec, rng = seq(0.5)) => { for (let i = 0; i < Math.round(sec * 10); i++) step(s, TICK, rng); };
const killOne = s => { s.rt.monster.hp = 1e-9; tap(s, seq(0.5)); };
const hits = (s, src) => s.rt.events.filter(e => e.t === 'hit' && e.src === src);
test('開局就出第 1 關的怪，點一下打 2.6', () => {
  const s = newState(0); run(s, 0.1);
  assert.equal(s.rt.monster.maxHp, 8); assert.ok(s.seen.includes(s.rt.monster.id));
  tap(s, seq(0.5)); assert.ok(near(s.rt.monster.hp, 5.4));
});
test('打倒後 0.25 秒才出下一隻，這段時間點擊不算傷害', () => {
  const s = newState(0); run(s, 0.1); killOne(s); const gold = s.gold;
  for (let i = 0; i < 5; i++) tap(s, seq(0.5));
  assert.equal(s.gold, gold); run(s, 0.2); assert.equal(s.rt.monster, null); run(s, 0.1); assert.ok(s.rt.monster);
});
test('10 隻進下一關；第 5 關菁英限時 30 秒，輸了退回第 4 關刷怪，按挑戰再回來', () => {
  const s = newState(0); s.team = []; s.stage = 4; run(s, 0.1);
  for (let i = 0; i < 10; i++) { killOne(s); run(s, 0.3); }
  assert.deepEqual([s.stage, s.rt.monster.kind, s.rt.monster.maxHp], [5, 'elite', 330]);
  run(s, 30); assert.deepEqual([s.stage, s.farming], [4, true]);
  for (let i = 0; i < 10; i++) { killOne(s); run(s, 0.3); }
  assert.equal(s.stage, 4); assert.equal(challengeBoss(s), true); assert.equal(s.stage, 5);
});
test('Boss 首次打贏給流明石，地區大 Boss 多給 8，第二次不給', () => {
  const s = newState(0); s.team = []; s.stage = 5; run(s, 0.1); killOne(s);
  assert.deepEqual([s.lumen, s.firstClears, s.stage], [12, [5], 6]);
  s.stage = 25; run(s, 0.3); killOne(s); assert.equal(s.lumen, 22);
  s.stage = 5; run(s, 0.3); killOne(s); assert.equal(s.lumen, 22);
});
test('暴走：84 下集滿，停手 2 秒後才開始掉', () => {
  const s = newState(0); run(s, 0.1); s.rt.monster.hp = 1e12;
  for (let i = 0; i < 83; i++) tap(s, seq(0.5)); assert.equal(s.rt.feverLeft, 0);
  tap(s, seq(0.5)); assert.equal(s.rt.feverLeft, 10); assert.equal(s.fever, 0);
  const t = newState(0); tap(t, seq(0.5)); t.fever = 0.5;
  run(t, 1.5); assert.equal(t.fever, 0.5); run(t, 2); assert.ok(t.fever < 0.5 && t.fever > 0.45);
});
test('一次連點 200 下：每一下都算，暴走條不超過 100%', () => {
  const s = newState(0); run(s, 0.1); s.rt.monster.hp = 1e6; s.rt.events = [];
  for (let i = 0; i < 200; i++) { tap(s, seq(0.5)); assert.ok(s.fever <= 1); }
  assert.equal(hits(s, 'tap').length, 200);
  assert.ok(near(1e6 - s.rt.monster.hp, 84 * 2.6 + 116 * 7.8)); // 第 84 下集滿，之後 116 下 ×3
});
test('佩菈歌每 10 下普攻造成 5 倍傷害', () => {
  const s = newState(0); s.chars.pelagos = { level: 1, stars: 1, copies: 0 }; s.team = ['pelagos'];
  run(s, 0.1); s.rt.monster.hp = 1e12; run(s, 10.5);
  const h = hits(s, 'pelagos'); assert.ok(near(h[9].amount, h[0].amount * 5));
});
test('菲莉絲的技能：充能 45 秒，施放後每下點擊打 3 次', () => {
  const s = newState(0); run(s, 0.1); s.rt.monster.hp = 1e12; assert.equal(canCast(s, 'felis'), false);
  run(s, 45); assert.equal(castSkill(s, 'felis', seq(0.5)), true);
  s.rt.events = []; tap(s, seq(0.5)); assert.equal(hits(s, 'tap').length, 3);
});
test('卡娜芙只能在 Boss 戰施放，施放後限時 +10 秒', () => {
  const s = newState(0); s.chars.kanaf = { level: 1, stars: 1, copies: 0 }; s.team = ['kanaf']; s.charge.kanaf = 100;
  run(s, 0.1); assert.equal(canCast(s, 'kanaf'), false);
  s.rt.monster = null; s.rt.spawnIn = 0; s.stage = 5; run(s, 0.1);
  const left = s.rt.bossLeft; assert.equal(castSkill(s, 'kanaf', seq(0.5)), true); assert.ok(near(s.rt.bossLeft, left + 10));
});
test('寶物：時間到出現，8 秒後消失；拿到霧晶等於 30 秒的掛機收益', () => {
  const s = newState(0); s.rt.treasureIn = 0.05; run(s, 0.1); assert.equal(s.rt.treasure.kind, 'fruit');
  run(s, 8.1); assert.equal(s.rt.treasure, null);
  s.rt.treasureIn = 0.05; run(s, 0.1); const gold = s.gold;
  collectTreasure(s, seq(0.1)); assert.ok(near(s.gold - gold, idleIncome(s) * 30)); assert.equal(s.rt.treasure, null);
});
test('drainSteps：切回分頁時不會一口氣補跑好幾分鐘', () => {
  assert.deepEqual(drainSteps(0, 600_000), { steps: 10, acc: 0 });
  assert.deepEqual(drainSteps(50, 70), { steps: 1, acc: 20 });
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/battle.test.js`
Expected: FAIL，找不到 `js/battle.js`

- [ ] **Step 3：實作 `js/battle.js`**

- [ ] **Step 4：執行測試，確認通過**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 5：Commit**

```bash
git add js/battle.js tests/battle.test.js
git commit -m "feat: 戰鬥邏輯"
```

### Task 9：節奏模擬與數值調整

**Files:**
- Create: `tools/simulate.js`
- Modify: `js/formulas.js`（`K`）、`js/data/characters.js`、`js/data/research.js`（只改數字）、`docs/superpowers/specs/2026-12-21-pixel-idle-design.md` §13（寫上調好的數值）

**Interfaces:**
- Consumes：Task 2 到 Task 8 的所有邏輯，不能自己再寫一份
- Produces：`node tools/simulate.js [--seed N] [--hours H] [--check]`；加上 `--check` 時，只要有一個目標沒達成，結束代碼就是 1

模擬的玩家行為（照 §13）：
- 每 0.2 秒點一下；有寶物時那一下先拿寶物
- 每秒一次，把霧晶花在「每塊霧晶換到最多傷害」的升級上，一次買 1 級，買到買不起為止。點擊的傷害以每秒 5 下、含暴擊期望值計算
- 流明石 ≥ 10 就十連；抽完把 `charDamage` 最高的 4 人排上場
- 技能一充滿就放；打輸 Boss 後刷 30 秒再挑戰
- `canPrestige` 而且已經 5 分鐘沒有推進最高關卡，就轉生；觀測錄先買最便宜的研究

報告每個目標的實際值，並標出有沒有達成：

| 目標 | 範圍 |
|---|---|
| 到第 3 關 | 2 分鐘內 |
| 第 10 分鐘的關卡 | 15–20 |
| 第一次轉生 | 第 45–60 分鐘 |
| 第二輪回到第 50 關 | 15–25 分鐘 |
| 3 小時的最高關卡（第一天結束；3 小時是我的定義） | ≥ 76 |

另外印出每小時拿到幾顆流明石。

- [ ] **Step 1：寫 `tools/simulate.js`，用 `createRng(seed)` 當亂數**

- [ ] **Step 2：執行，記下目前的結果**

Run: `node tools/simulate.js --check`
Expected: 印出目標表；這時候沒達成是正常的

- [ ] **Step 3：調整數值，直到 `--check` 通過**

只改常數，不改 §13 公式的形狀。先調 `hpGrowth`、`tapGrowth`、`charGrowth`、`goldRate`，再調天賦、技能、研究的數字。換三個不同的 `--seed` 都要通過。

- [ ] **Step 4：更新測試裡寫死的數值，確認全部通過**

Run: `node --test`
Expected: 全部 PASS（Task 2、5、7、8 的期望值如果用到被調整的常數，跟著改）

- [ ] **Step 5：把最後的數值寫回設計文件 §13，然後 Commit**

```bash
git add tools/simulate.js js docs tests
git commit -m "feat: 節奏模擬與數值調整"
```

### Task 10：像素圖格式、檢查和看圖頁

**Files:**
- Create: `js/render/sprites.js`、`js/render/art-characters.js`（先放菲莉絲）、`js/render/art-monsters.js`（先放苔球菇）、`tools/sprites.html`、`tools/serve.js`、`.claude/launch.json`
- Test: `tests/sprites.test.js`

**Interfaces:**
- Produces：
  - `tools/serve.js`：用 `node:http` 在 `http://localhost:8080` 提供專案的靜態檔案（`.js` 要用 `text/javascript`），不能讀到專案資料夾以外的檔案；`.claude/launch.json` 的設定名稱是 `pixel-idle`，執行 `node tools/serve.js`，port 8080
  - 像素圖定義 `SpriteDef = { w, h, palette: { 字元: '#rrggbb' }, rows: string[], mirror?: boolean, frames?: { [影格名]: Array<{ x, y, rows: string[] }> } }`：`'.'` 是透明；`mirror: true` 時每列只寫左半邊，右半邊左右翻轉；`frames` 是蓋在基本圖上的小補丁，基本圖本身就是 `idle1`
  - `CHAR_ART`（`art-characters.js`）：角色 id → `SpriteDef`，32×32，需要 `idle2`、`attack`、`fever`（漩渦眼）三個補丁
  - `MONSTER_ART`（`art-monsters.js`）：小怪 id → 32×32、需要 `idle2`；Boss id → 64×64、需要 `idle2`；另外有 `crown`（菁英的王冠）和 `fruit`、`chest`、`bubble`、`meteor`（16×16）
  - `validateSprite(def, { maxColors }): string[]`：回傳錯誤訊息，空陣列代表沒問題（純函式，Node 可測）
  - `getFrame(id, frame = 'idle1'): HTMLCanvasElement`：第一次用到時畫進 `document.createElement('canvas')` 並快取；`getSilhouette(id)` 是同一張圖塗成單一深色，給還沒有立繪的角色當剪影

被黑霧侵蝕的樣子不畫進像素圖：像素圖畫的是怪物原本可愛的模樣，暗紫色霧氣和發光的眼睛由 Task 13 在戰鬥畫面上用程式疊上去，擊倒時霧散掉、怪物跑走，這樣就符合 §6 的「變回原本可愛的樣子」。

- [ ] **Step 1：寫會失敗的測試**

```js
const ALL = { ...CHAR_ART, ...MONSTER_ART };
test('每張圖的尺寸、字元、顏色數都合法', () => {
  for (const [id, def] of Object.entries(ALL)) {
    const maxColors = id in CHAR_ART ? 8 : 12;
    assert.deepEqual(validateSprite(def, { maxColors }), [], id);
  }
});
test('validateSprite 抓得到錯誤', () => {
  assert.ok(validateSprite({ w: 2, h: 1, palette: { a: '#000000' }, rows: ['ab'] }, { maxColors: 8 }).length > 0);
  assert.ok(validateSprite({ w: 2, h: 2, palette: { a: '#000000' }, rows: ['aa'] }, { maxColors: 8 }).length > 0);
});
test('角色有 3 個補丁影格、怪物有 idle2', () => {
  for (const def of Object.values(CHAR_ART)) assert.deepEqual(Object.keys(def.frames).sort(), ['attack', 'fever', 'idle2']);
  assert.ok(MONSTER_ART.mossball.frames.idle2);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/sprites.test.js`
Expected: FAIL，找不到 `js/render/sprites.js`

- [ ] **Step 3：實作 `sprites.js`，畫菲莉絲和苔球菇，做 `tools/sprites.html`**

`validateSprite` 要檢查：列數等於 `h`；每列長度等於 `w`（`mirror` 時是 `w ÷ 2`）；每個字元都在調色盤裡或是 `'.'`；調色盤的顏色數不超過 `maxColors`；補丁不能超出邊界。看圖頁把每張圖的每個影格放大 4 倍排出來，最後一排放每個角色的剪影。菲莉絲照 §9.3 畫（貓耳、貓尾、淺褐短髮、綠眼、葉子披風、肉球手套）。

- [ ] **Step 4：執行測試，確認通過；用瀏覽器打開看圖頁檢查**

Run: `node --test`
Expected: 全部 PASS。接著用 preview 打開 `pixel-idle`，進到 `http://localhost:8080/tools/sprites.html`，確認菲莉絲和苔球菇的每個影格都正確、顆粒清楚。

- [ ] **Step 5：Commit**

```bash
git add js/render tools tests/sprites.test.js .claude/launch.json
git commit -m "feat: 像素圖格式、檢查和看圖頁"
```

### Task 11：8 隻 Q 版角色

**Files:**
- Modify: `js/render/art-characters.js`

**Interfaces:**
- Consumes：`SpriteDef`、`validateSprite`、看圖頁（Task 10）
- Produces：`CHAR_ART` 有 8 個角色 id，每隻都有 `idle1`、`idle2`、`attack`、`fever`

照 §7「像素圖」和 §9.3 的外觀描述畫：二頭身、每隻最多 8 色（含描邊），保留髮色、輪廓和最好認的配件，例如雅絲黛的大星星帽、卡娜芙歪一邊的光環和長矛、妮布菈坐的雲。四個影格分別是：`idle2` 呼吸時稍微下沉的那一格、`attack` 出手的動作、`fever` 換成漩渦眼。

- [ ] **Step 1：加一個測試：8 個角色都有圖**

```js
test('8 個角色都有圖', () => {
  assert.deepEqual(Object.keys(CHAR_ART).sort(), CHARACTERS.map(c => c.id).sort());
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/sprites.test.js`
Expected: FAIL（只有菲莉絲）

- [ ] **Step 3：畫完另外 7 隻**

- [ ] **Step 4：執行測試，確認通過；在看圖頁逐隻檢查**

Run: `node --test`
Expected: 全部 PASS。在看圖頁確認每一隻都能從髮色和配件一眼認出是誰、彼此不會太像，剪影也認得出來。截一張看圖頁的圖給使用者看。

- [ ] **Step 5：Commit**

```bash
git add js/render/art-characters.js tests/sprites.test.js
git commit -m "art: 8 隻 Q 版角色"
```

### Task 12：小怪、大 Boss、王冠、寶物

**Files:**
- Modify: `js/render/art-monsters.js`

**Interfaces:**
- Consumes：`SpriteDef`、`validateSprite`、看圖頁（Task 10）；`REGIONS`（Task 3）
- Produces：`MONSTER_ART` 有 12 種小怪、4 隻大 Boss、`crown`、4 種寶物

照 §6 的怪物表和地區配色畫。Boss 是 64×64：德律雅是被藤蔓和霧纏住的古樹，巴什姆是有角的沙海巨蛇，蘭特娜是提著燈的巨大鮟鱇，普洛塞菈是風暴巨鳥。對稱的怪可以用 `mirror: true` 少寫一半。

- [ ] **Step 1：加一個測試：每個地區的怪物、Boss、寶物都有圖**

```js
test('每個地區的怪物、Boss、寶物都有圖', () => {
  for (const r of REGIONS) for (const id of [...r.monsters.map(m => m.id), r.boss.id, r.treasure]) assert.ok(MONSTER_ART[id], id);
  assert.ok(MONSTER_ART.crown);
  for (const r of REGIONS) assert.deepEqual([MONSTER_ART[r.boss.id].w, MONSTER_ART[r.boss.id].h], [64, 64]);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/sprites.test.js`
Expected: FAIL（只有苔球菇）

- [ ] **Step 3：畫完全部**

- [ ] **Step 4：執行測試，確認通過；在看圖頁檢查並截圖**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 5：Commit**

```bash
git add js/render/art-monsters.js tests/sprites.test.js
git commit -m "art: 小怪、大 Boss、王冠、寶物"
```

### Task 13：可以玩的主畫面

**Files:**
- Create: `index.html`、`css/style.css`、`js/main.js`、`js/render/battle.js`、`js/ui/hud.js`
- Test: `tests/render.test.js`

**Interfaces:**
- Consumes：`step`、`tap`、`challengeBoss`、`canCast`、`castSkill`、`collectTreasure`、`drainSteps`、`TICK`（Task 8）；`loadFromStorage`、`saveToStorage`、`newState`（Task 4）；`settleOffline`（Task 7）；`computeMods`（Task 5）；`getFrame`、`tools/serve.js`（Task 10）；`regionAt`（Task 3）；`formatNumber`（Task 1）
- Produces：
  - `pickScale(cssWidth, dpr, baseW = 180): number`（`render/battle.js`）：`max(1, floor(cssWidth × dpr ÷ baseW))`
  - `createBattleView(canvas): { draw(state, events, now), hitTreasure(state, clientX, clientY): boolean }`
  - `createHud(root, actions): { update(state) }`
  - `game` 物件：由 `main.js` 建立，用參數傳給 HUD 和 Task 14–18 的各個面板。其他模組不要 import `main.js`，以免循環引用
    - `game.state`：目前的 state
    - `game.resume()`：第一次開啟和切回分頁時要做的事：離線結算、繼續迴圈（Task 17 在這裡加上離線報告）
    - `game.replace(state)`：匯入或重置存檔時換掉整個 state，並馬上存檔
    - `game.changed()`：玩家操作後呼叫，讓畫面盡快更新
    - `game.onChange(fn)`：分頁訂閱更新，每秒最多呼叫 4 次
    - `game.onEvents(fn)`：每幀拿到這一幀的 `rt.events`
    - `game.save()`：馬上存檔

畫面規格：
- 版面照 §14 的手機直式草圖：最上面是 HUD（地區、關卡、`kills/10`、霧晶、流明石、Boss 剩餘時間條），中間是戰鬥 canvas，下面是暴走條、4 個技能頭像（外圈顯示充能；滿了會發光，不能放時變灰）、「挑戰 Boss」按鈕（`farming` 時才出現），最下面是分頁列。電腦上整個遊戲置中，最寬 480px。按鈕都要有文字標籤，可點範圍至少 44px，文字和背景的對比要夠
- 戰鬥 canvas 的邏輯解析度是 180×150：先畫進 180×150 的離屏 canvas，再用 `pickScale` 算出的整數倍、關掉平滑放大到可見 canvas；傷害數字和「暴擊」字樣放大後才畫上去，用系統字型，不會有鋸齒
- 背景依地區配色用程式畫：色帶、剪影、重複小圖塊；`depth ≥ 1` 時整體調暗、霧更濃
- 怪物：一般怪 32×32、菁英放大兩倍再戴王冠、Boss 64×64；身上用程式疊暗紫色霧氣和發光的眼睛；擊倒時霧散掉，怪物往旁邊跳走
- 隊伍：在怪物下方排成一列，畫面上做呼吸、出手往前衝、受擊閃白；暴走時換成 `fever` 影格，整個畫面變色
- `settings.reducedMotion` 為真時（`null` 就看 `matchMedia('(prefers-reduced-motion: reduce)')`）不震動、不閃爍
- 輸入：canvas 的 `pointerdown` 每一指各算一次；點到寶物就 `collectTreasure`，否則 `tap`。CSS 加 `touch-action: manipulation`（canvas 用 `none`）和 `user-select: none`，防止雙擊縮放
- 主迴圈：`requestAnimationFrame` 裡用 `drainSteps` 算這一幀要跑幾次 `step(state, TICK, Math.random)`，然後讀完 `rt.events` 交給畫面並清空
- 存檔：每 10 秒 `saveToStorage`；`visibilitychange` 變成 hidden 和 `pagehide` 時也存，並停掉迴圈。切回來和第一次開啟時：`settleOffline(state, Date.now() − state.savedAt)`，再繼續迴圈（離線報告在 Task 17）
- `loadFromStorage` 回傳 `broken: true` 時開新遊戲，並在畫面上方顯示「存檔讀取失敗，原本的資料已另外備份」
- 網址帶 `?debug=1` 時把 `game` 掛到 `window.game`，方便手動測試

- [ ] **Step 1：寫會失敗的測試**

```js
test('pickScale：整數倍、至少 1 倍', () => {
  assert.equal(pickScale(375, 3), 6); assert.equal(pickScale(375, 2), 4);
  assert.equal(pickScale(480, 1), 2); assert.equal(pickScale(100, 1), 1);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/render.test.js`
Expected: FAIL，找不到 `js/render/battle.js`

- [ ] **Step 3：做 `index.html`、`css/style.css`、`js/render/battle.js`、`js/ui/hud.js`、`js/main.js`**

`render/battle.js` 在 import 時不能碰 DOM（測試會 import 它）。

- [ ] **Step 4：執行測試，然後在瀏覽器實際玩**

Run: `node --test`
Expected: 全部 PASS

用 preview 打開 `pixel-idle`，視窗設成手機尺寸（375×812），確認：點怪會扣血、跳數字、震動；10 隻後換關；第 5 關的菁英有倒數條，輸了會出現「挑戰 Boss」；連點能進入暴走；重新整理後進度還在；console 沒有錯誤。截圖。

- [ ] **Step 5：Commit**

```bash
git add index.html css js tests/render.test.js
git commit -m "feat: 可以玩的主畫面"
```

### Task 14：升級分頁、隊伍分頁、角色頁

**Files:**
- Create: `js/ui/tabs.js`、`js/ui/upgrade.js`、`js/ui/team.js`
- Modify: `index.html`、`css/style.css`、`js/main.js`

**Interfaces:**
- Consumes：`game`（Task 13）；`upgradeQuote`、`buyUpgrade`、`toggleTeam`（Task 7）；`computeMods`、`tapDamage`、`charDamage`（Task 5）；`CHARACTERS`、`charById`、`ROLE_NAMES`、`REGIONS`（Task 3）；`getFrame`、`getSilhouette`（Task 10）；`formatNumber`（Task 1）
- Produces：
  - `mountTabs(root, game, panels)`：分頁依序是 `upgrade` 升級、`team` 隊伍、`recruit` 招募、`research` 研究、`codex` 圖鑑、`settings` 設定；每個 panel 是 `{ mount(el, game), update(state) }`；還沒做的分頁先顯示「施工中」
  - `upgradePanel`、`teamPanel`；`openCharPage(game, id)`（圖鑑也會用）

規格：
- 升級分頁：上方一組 ×1、×10、最大切換；點擊一列，加上每位上場角色各一列，每列顯示圖示、名字、等級、目前傷害、價格、「再 N 級 ×2」；錢不夠或級數是 0 時按鈕變灰
- 隊伍分頁：上方 4 個隊伍格，下方是 8 個角色的格子；沒擁有的顯示剪影和「？？？」；點已擁有的角色打開角色頁。上方右邊預留「炫耀卡」按鈕的位置（Task 18）
- 角色頁照 §14 的草圖：立繪用 `<img src="assets/portraits/<id>.png">`，打開角色頁時才設定 `src`；載入失敗就換成 `getSilhouette(id)` 放大的剪影，同一次遊戲裡不再重試。下面依序是名字、星級、稀有度、地區、定位、等級和升級價格、「再 N 隻升到 ★M」（滿星時顯示「已滿星」）、天賦 I、天賦 II（未滿 ★3 時變灰並標「★3 解鎖」）、技能名稱、充能秒數和說明、台詞、上場或下場按鈕（隊伍滿了時變灰並說明原因）

- [ ] **Step 1：做 `tabs.js`、`upgrade.js`、`team.js`，在 `main.js` 掛上去**

- [ ] **Step 2：在瀏覽器檢查**

用 preview 打開 `pixel-idle`，手機尺寸（375×812）。開 `?debug=1`，在 console 執行 `game.state.gold = 1e6; game.state.chars.aster = { level: 1, stars: 3, copies: 0 }; game.changed()`，確認：三種購買模式的級數和價格都對，錢不夠時按鈕變灰；雅絲黛能上場、下場；角色頁的剪影、天賦 II（★3 已解鎖）、台詞都正確；隊伍滿 4 人時上場按鈕變灰；console 沒有錯誤。截圖。

- [ ] **Step 3：執行測試**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 4：Commit**

```bash
git add index.html css js
git commit -m "feat: 升級分頁、隊伍分頁、角色頁"
```

### Task 15：招募分頁和點燈演出

**Files:**
- Create: `js/ui/recruit.js`
- Modify: `css/style.css`、`js/main.js`

**Interfaces:**
- Consumes：`pull`、`RATES`、`PITY`（Task 6）；`game`（Task 13）；`charById`、`CHARACTERS`（Task 3）；`getFrame`、`getSilhouette`（Task 10）；角色頁的立繪載入方式（Task 14）
- Produces：`recruitPanel`

規格（§10）：
- 分頁顯示流明石數量、單抽（1 顆）和十連（10 顆）按鈕（不夠時變灰）、「再 N 抽必出 SSR」（`N = PITY − state.pity`）、十連保底的說明，以及機率表：三種稀有度的機率和各自有哪些角色
- 抽完蓋上一層演出：霧裡出現 1 或 10 盞燈，光色代表稀有度（白 R、藍 SR、金 SSR，SSR 多一段閃光）。可以一盞一盞點開、按「全部打開」或按「略過」。打開的燈跳出 Q 版；新角色再滑出立繪卡和她的台詞；重複的顯示「★2！」之類的升星，或「+2 流明石」
- 減少動態效果開啟時不閃光，燈直接亮起
- 演出期間不能再按抽卡

- [ ] **Step 1：做 `recruit.js`，在 `main.js` 掛上去**

- [ ] **Step 2：在瀏覽器檢查**

新遊戲按十連：流明石從 10 變 0，出現 10 盞燈，三種開法都正常，新角色會出現立繪卡（或剪影）。再用 `?debug=1` 把 `game.state.lumen` 設成 100 連抽，確認保底計數會倒數，到 0 時出 SSR。截圖。

- [ ] **Step 3：執行測試**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 4：Commit**

```bash
git add css js
git commit -m "feat: 招募分頁和點燈演出"
```

### Task 16：研究和轉生、圖鑑、設定

**Files:**
- Create: `js/ui/research.js`、`js/ui/codex.js`、`js/ui/settings.js`
- Modify: `css/style.css`、`js/main.js`

**Interfaces:**
- Consumes：`canPrestige`、`prestige`、`researchQuote`、`buyResearch`（Task 7）；`prestigeReward`、`K`（Task 2）；`RESEARCH`、`REGIONS`、`CHARACTERS`、`monsterInfo`（Task 3）；`exportSave`、`importSave`、`newState`、`SaveError`、`BROKEN_KEY`（Task 4）；`openCharPage`（Task 14）；`game`（Task 13）
- Produces：`researchPanel`、`codexPanel`、`settingsPanel`

規格：
- 研究分頁：最上面是「回據點」按鈕，顯示「可得 N 觀測錄」；還不能轉生時變灰，並顯示「這一輪最高關卡到 50 才能回據點（目前 X）」。按下後先跳確認視窗，列出會保留和會歸零的東西（§12），確定才轉生。下面是研究清單：名稱、目前效果、等級和上限、價格；到上限或觀測錄不夠時變灰
- 圖鑑分頁：角色 8 格（已擁有的顯示 Q 版和名字，點了打開角色頁；沒有的顯示剪影和「？？？」），怪物依地區分組，每區 3 隻小怪加 1 隻 Boss（遇過的顯示圖、名字和介紹，沒遇過的顯示剪影和「？？？」），最上面顯示「已記錄 X / 16」
- 設定分頁：
  - 音效開關（Task 18 接上聲音）；減少動態效果（跟著系統、開、關三選一）
  - 匯出：唯讀文字框放 `exportSave`，加一顆「複製」按鈕（`navigator.clipboard.writeText`，失敗就選取文字框讓玩家自己複製）
  - 匯入：文字框加「匯入」按鈕，先確認「會覆蓋目前的進度」；`importSave` 丟出 `SaveError` 時用 `textContent` 顯示錯誤，目前的存檔不動；成功就 `game.replace(state)`
  - localStorage 裡有 `BROKEN_KEY` 時，多一顆「匯出壞掉的存檔備份」按鈕，把原文放進匯出框
  - 重置存檔：第一次按下後，按鈕變成「再按一次確定重置」，5 秒內再按一次才會 `game.replace(newState())`
  - 關於與授權：暫名、程式碼 MIT、立繪授權（先寫「由作者另外說明」）、原創聲明

- [ ] **Step 1：做三個分頁，在 `main.js` 掛上去**

- [ ] **Step 2：在瀏覽器檢查**

- 匯出後再匯入，進度一樣
- 匯入「垃圾」會顯示錯誤，進度不變
- 重置要按兩次
- 用 `?debug=1` 設 `game.state.maxStage = 60` 後回據點：觀測錄 +16、流明石 +5、關卡回到 1、星級還在；研究可以購買
- 圖鑑在打過怪之後會顯示新的怪物

截圖。

- [ ] **Step 3：執行測試**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 4：Commit**

```bash
git add css js
git commit -m "feat: 研究和轉生、圖鑑、設定"
```

### Task 17：新手引導和離線報告

**Files:**
- Create: `js/tutorial.js`、`js/ui/overlay.js`
- Modify: `js/main.js`、`css/style.css`
- Test: `tests/tutorial.test.js`

**Interfaces:**
- Consumes：`upgradeQuote`、`canPrestige`（Task 7）；`K.reportAfterMs`（Task 2）；`charById`（Task 3）；`formatNumber`、`formatDuration`（Task 1）；`game`（Task 13）
- Produces：
  - `TIPS`：依序是 `tap`、`upgrade`、`recruit`、`team`、`bossFail`、`prestige`，每個是 `{ id, text, target }`，`target` 是提示泡泡要指向的元素的 CSS 選擇器
  - `nextTip(state): string | null`：已經略過就回傳 `null`；否則照 `TIPS` 的順序，回傳第一個還沒出現過、而且條件成立的提示。條件：`tap` 一定成立；`upgrade` 是霧晶夠買 1 級點擊；`recruit` 是 `stage ≥ 3` 而且流明石 ≥ 10；`team` 是擁有 2 個以上角色而且隊伍不到 4 人；`bossFail` 是 `farming`；`prestige` 是 `canPrestige`
  - `showTip(tip, onClose)`、`showReport({ ms, gold, line })`（`overlay.js`）

規格（§8.6、§8.7）：
- 提示泡泡指向目標，點任何地方或完成那個動作就關掉，並把 id 記進 `tutorial.shown`；泡泡上有「略過教學」，按了就設 `tutorial.skipped = true`
- 離線報告：第一次開啟或切回分頁時，離開超過 `K.reportAfterMs` 才顯示，內容是離開多久、拿到多少霧晶，加上隨機一位上場角色的 `text.away` 台詞（隊伍是空的就不顯示台詞）

- [ ] **Step 1：寫會失敗的測試**

```js
test('第一步一定是點怪', () => assert.equal(nextTip(newState(0)), 'tap'));
test('每一步只出現一次，條件成立才出現', () => {
  const s = newState(0); s.tutorial.shown = ['tap'];
  assert.equal(nextTip(s), null);
  s.gold = 6; assert.equal(nextTip(s), 'upgrade'); s.tutorial.shown.push('upgrade');
  s.stage = 3; assert.equal(nextTip(s), 'recruit'); s.tutorial.shown.push('recruit');
  s.chars.aster = { level: 1, stars: 1, copies: 0 }; assert.equal(nextTip(s), 'team'); s.tutorial.shown.push('team');
  s.farming = true; assert.equal(nextTip(s), 'bossFail'); s.tutorial.shown.push('bossFail');
  s.maxStage = 50; assert.equal(nextTip(s), 'prestige');
});
test('略過之後不再出現', () => {
  const s = newState(0); s.tutorial.skipped = true; assert.equal(nextTip(s), null);
});
```

- [ ] **Step 2：執行測試，確認失敗**

Run: `node --test tests/tutorial.test.js`
Expected: FAIL，找不到 `js/tutorial.js`

- [ ] **Step 3：實作 `tutorial.js`、`overlay.js`，接上 `main.js`**

- [ ] **Step 4：執行測試，然後在瀏覽器檢查**

Run: `node --test`
Expected: 全部 PASS

在瀏覽器裡清掉 localStorage 從頭玩，確認前三個提示依序出現、各只出現一次。再開 `?debug=1`，在 console 執行 `game.state.savedAt -= 2 * 3600e3; game.resume()`，確認出現離線報告，離開時間是 2 小時，霧晶數字和 `settleOffline` 算的一樣。截圖。

- [ ] **Step 5：Commit**

```bash
git add js css tests/tutorial.test.js
git commit -m "feat: 新手引導和離線報告"
```

### Task 18：8-bit 音效和炫耀卡

**Files:**
- Create: `js/audio.js`、`js/share.js`
- Modify: `js/main.js`、`js/ui/team.js`、`js/ui/settings.js`、`js/ui/upgrade.js`、`js/ui/recruit.js`

**Interfaces:**
- Consumes：`game.onEvents`（Task 13）；`getFrame`（Task 10）；`charById`（Task 3）；`formatNumber`（Task 1）
- Produces：
  - `sfx(name)`，`name` 是 `'tap' | 'crit' | 'gold' | 'bossAppear' | 'bossDown' | 'pullR' | 'pullSR' | 'pullSSR' | 'levelUp' | 'feverStart'`；`unlockAudio()`；`setSoundEnabled(on)`
  - `shareCard(state): Promise<'copied' | 'downloaded'>`

規格：
- 音效（§18）：用 `OscillatorNode`（方波、三角波）和 `GainNode` 包絡即時合成，打擊聲可以用一小段雜訊；不放任何音檔。第一次 `pointerdown` 時才建立或恢復 `AudioContext`。`'tap'` 每 50 毫秒最多響一次，連點才不會疊成噪音。開關存在 `settings.sound`
- 事件對應：點擊的 `hit` → `tap`（暴擊 → `crit`）；`kill` → `gold`；菁英或 Boss 的 `spawn` → `bossAppear`；菁英或 Boss 的 `kill` → `bossDown`；`fever` 開始 → `feverStart`；升級成功 → `levelUp`；招募依最高稀有度播 `pullR`、`pullSR`、`pullSSR`
- 炫耀卡（§17）：畫一張 canvas，內容是 `document.title`、隊伍的 Q 版（整數倍放大）、歷來最高關卡、轉生次數、最稀有角色的立繪小圖（立繪沒載入成功就用 Q 版；「最稀有」先比稀有度再比星級）。在按鈕的點擊事件裡，同步呼叫 `navigator.clipboard.write([new ClipboardItem({ 'image/png': blob 的 Promise })])`（直接傳 Promise 給 `ClipboardItem`，iOS Safari 才會接受）；不支援或失敗時，改用 `<a download="pixel-idle.png">` 下載。完成後顯示「已複製圖片，可以直接貼到 Discord」或「已下載圖片」
- 「炫耀卡」按鈕放在隊伍分頁上方（Task 14 預留的位置）

- [ ] **Step 1：做 `audio.js`、`share.js`，接上各個畫面**

- [ ] **Step 2：在瀏覽器檢查**

第一次點擊後有聲音；連點時聲音不會疊成噪音；關掉音效後重新整理，仍然是關的。炫耀卡：複製成功時貼得出圖；在不支援剪貼簿的情況（例如把 `window.ClipboardItem` 暫時設成 `undefined`）會下載 PNG。截一張炫耀卡的圖。

- [ ] **Step 3：執行測試**

Run: `node --test`
Expected: 全部 PASS

- [ ] **Step 4：Commit**

```bash
git add js
git commit -m "feat: 8-bit 音效和炫耀卡"
```

### Task 19：說明文件和最後驗收

**Files:**
- Create: `README.md`、`assets/portraits/README.md`

**Interfaces:**
- Consumes：所有任務的成果

- [ ] **Step 1：寫說明文件**

`README.md`：遊戲介紹、怎麼在本機玩（`node tools/serve.js`）、怎麼測試（`node --test`、`node tools/simulate.js --check`）、立繪放在哪裡、授權（程式碼 MIT；立繪授權由作者決定，先寫「待定」）。`assets/portraits/README.md`：檔名用角色 id（例如 `felis.png`）、直式 PNG、最好去背、每張 300 KB 以下。

- [ ] **Step 2：跑全部的自動檢查**

Run: `node --test`
Expected: 全部 PASS

Run: `node tools/simulate.js --check --seed 1`、`--seed 2`、`--seed 3`
Expected: 三次都達成全部目標，結束代碼 0

Run: `(Get-ChildItem index.html, css, js -Recurse -File | Measure-Object Length -Sum).Sum`
Expected: 小於 1048576（1 MB）

- [ ] **Step 3：在瀏覽器手機尺寸（375×812）照 §20 完整走一輪**

點擊、升級、招募、換隊、打輸 Boss 再挑戰、轉生（用 `?debug=1` 把 `maxStage` 設成 60）、匯出入存檔、炫耀卡、重新整理後進度還在、離線報告。再用 `?debug=1` 把關卡設成 25、50、75、100，確認 4 個地區的背景和 4 隻大 Boss 都會出現；設成 101，確認是深層版的涅莫拉。console 沒有錯誤。截圖。

- [ ] **Step 4：對照 §20 的驗收標準逐項確認**

從零能玩到第一次轉生（由模擬證明，加上手動抽查前 10 分鐘）；8 個角色都能抽到、升星、上場，角色頁顯示立繪或剪影；4 個地區和 4 隻大 Boss 都會出現；手機上沒有明顯卡頓（Chrome DevTools 的 Performance 錄 10 秒連點，主執行緒沒有超過 50 ms 的長任務）。

- [ ] **Step 5：Commit，然後停下來問使用者**

```bash
git add README.md assets/portraits/README.md
git commit -m "docs: 說明文件"
```

建立 GitHub repo 和推送都要先問使用者（§21），計畫到這裡結束。
