# 角色立繪

每位角色一張，打開角色頁或抽到新角色時才下載。想換掉某一張，用同樣的檔名蓋過去；檔案不見的角色會顯示剪影。

- 檔名用角色 id，例如 `felis.svg`
- 直式 SVG，800×1200，去背；`<svg>` 要寫 `width="800" height="1200"`
- 臉和手上的東西放在上面八成（y = 990 以上）：角色頁大約露到膝蓋，下面會被文字蓋住
- 每張 40 KB 以下（手機要下載）
- 想改用 PNG 或 WebP：把 `js/ui/team.js` 的 `portrait()` 和 `js/share.js` 裡的副檔名一起改掉

| id | 名字 | 稀有度 |
|---|---|---|
| `felis` | 菲莉絲 | R |
| `aster` | 雅絲黛 | R |
| `lamna` | 拉姆娜 | R |
| `sagitta` | 薩吉塔 | SR |
| `pelagos` | 佩菈歌 | SR |
| `nebula` | 妮布菈 | SR |
| `saltatrix` | 莎塔翠 | SSR |
| `kanaf` | 卡娜芙 | SSR |
