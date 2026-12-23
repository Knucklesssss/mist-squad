// 角色（§9.3）。天賦是 { stat, add } 的陣列；天賦 II 要 ★3 才生效。
// 台詞（quote、away）是 Claude 依個性寫的，可以改。
export const STATS = [
  'tap', 'crit', 'self', 'selfVsNormal', 'selfVsBoss', 'team', 'teamBossLow', 'feverGain',
  'gold', 'treasureRate', 'offline', 'chargeRate', 'bossTime', 'chargedShot',
];

export const ROLE_NAMES = { tap: '點擊型', dps: '輸出型', boss: '獵首型', gold: '財運型', support: '輔助型' };

export const CHARACTERS = [
  {
    id: 'felis', name: '菲莉絲', rarity: 'R', region: 'nemora', role: 'tap',
    talent1: [{ stat: 'tap', add: 0.3 }],
    talent2: [{ stat: 'crit', add: 0.05 }],
    skill: { charge: 45, kind: 'tapHits', value: 2, duration: 10 },
    text: {
      talent1: '點擊傷害 +30%', talent2: '點擊暴擊率 +5%',
      skillName: '肉球連打', skill: '10 秒內每次點擊多打 2 下',
      quote: '喵哈！這次換我出爪啦！',
      away: '你跑去哪裡了啦～我一直在等你摸頭耶！',
    },
  },
  {
    id: 'sagitta', name: '薩吉塔', rarity: 'SR', region: 'nemora', role: 'dps',
    talent1: [{ stat: 'self', add: 0.4 }],
    talent2: [{ stat: 'selfVsNormal', add: 0.25 }],
    skill: { charge: 60, kind: 'burst', value: 30 },
    text: {
      talent1: '自身傷害 +40%', talent2: '對一般怪傷害 +25%',
      skillName: '枝箭雨', skill: '立刻造成自身 30 秒份的傷害',
      quote: '……目標確認。（不要飛過來、不要飛過來）',
      away: '……你不在的時候，有一隻蟲停在我的弓上。我沒有叫。',
    },
  },
  {
    id: 'saltatrix', name: '莎塔翠', rarity: 'SSR', region: 'serusha', role: 'support',
    talent1: [{ stat: 'team', add: 0.25 }],
    talent2: [{ stat: 'feverGain', add: 0.3 }],
    skill: { charge: 90, kind: 'teamMult', value: 2, duration: 20 },
    text: {
      talent1: '全隊傷害 +25%', talent2: '暴走條累積速度 +30%',
      skillName: '赤砂旋舞', skill: '20 秒內全隊傷害 ×2',
      quote: '看好囉～沙漠最閃亮的舞步，只跳給你看！',
      away: '你錯過我的獨舞了耶！沒辦法，只好再跳一次給你看囉～',
    },
  },
  {
    id: 'aster', name: '雅絲黛', rarity: 'R', region: 'serusha', role: 'gold',
    talent1: [{ stat: 'gold', add: 0.25 }],
    talent2: [{ stat: 'treasureRate', add: 0.2 }],
    skill: { charge: 120, kind: 'treasure' },
    text: {
      talent1: '霧晶 +25%', talent2: '隨機寶物出現頻率 +20%',
      skillName: '流星預言', skill: '立刻招來一個隨機寶物',
      quote: '嗯……星星說……今天會撿到好東西……呼……',
      away: '我早就預言你會回來了……呼……你看，很準吧……',
    },
  },
  {
    id: 'pelagos', name: '佩菈歌', rarity: 'SR', region: 'bythos', role: 'dps',
    talent1: [{ stat: 'chargedShot', add: 5 }],
    talent2: [{ stat: 'chargedShot', add: 3 }],
    skill: { charge: 75, kind: 'team', value: 0.5, duration: 15 },
    text: {
      talent1: '每 10 秒，下一次攻擊造成 5 倍傷害', talent2: '天賦 I 的 5 倍改成 8 倍',
      skillName: '浪潮合唱', skill: '15 秒內全隊傷害 +50%',
      quote: '啦～啦～……啊，魚群又被我唱過來了。',
      away: '你不在的時候，我唱歌給小魚聽……結果來了一整群。',
    },
  },
  {
    id: 'lamna', name: '拉姆娜', rarity: 'R', region: 'bythos', role: 'boss',
    talent1: [{ stat: 'selfVsBoss', add: 0.4 }],
    talent2: [{ stat: 'teamBossLow', add: 0.2 }],
    skill: { charge: 60, kind: 'bite', value: 0.04 },
    text: {
      talent1: '對 Boss 傷害 +40%', talent2: 'Boss 血量低於 30% 時，全隊傷害 +20%',
      skillName: '深淵咬擊', skill: '造成目前目標最大血量 4% 的傷害',
      quote: '哼，大傢伙交給我。咬下去就對了！',
      away: '……才、才沒有在等你！只是剛好沒事做而已！',
    },
  },
  {
    id: 'kanaf', name: '卡娜芙', rarity: 'SSR', region: 'shamayim', role: 'boss',
    talent1: [{ stat: 'selfVsBoss', add: 0.6 }],
    talent2: [{ stat: 'bossTime', add: 3 }],
    skill: { charge: 100, kind: 'judgement', value: 2, duration: 10, bossTime: 10 },
    text: {
      talent1: '對 Boss 傷害 +60%', talent2: 'Boss 限時常駐 +3 秒',
      skillName: '審判之羽', skill: '只能在 Boss 戰中施放：Boss 限時 +10 秒，10 秒內全隊對 Boss 傷害 ×2',
      quote: '見習天使卡娜芙，前來審判！……等一下，我先站穩。',
      away: '我有好好守著大家喔！只是中間掉下來兩次……',
    },
  },
  {
    id: 'nebula', name: '妮布菈', rarity: 'SR', region: 'shamayim', role: 'support',
    talent1: [{ stat: 'team', add: 0.15 }, { stat: 'offline', add: 0.2 }],
    talent2: [{ stat: 'chargeRate', add: 0.15 }],
    skill: { charge: 80, kind: 'fever', value: 0.5 },
    text: {
      talent1: '全隊傷害 +15%、離線收益 +20%', talent2: '全隊技能充能速度 +15%',
      skillName: '驟雨', skill: '暴走條立刻 +50%',
      quote: '嗯～……再睡五分鐘……就去幫忙……',
      away: '你終於回來了……我剛剛差點生氣下雨了喔～',
    },
  },
];

export const charById = id => CHARACTERS.find(c => c.id === id);
