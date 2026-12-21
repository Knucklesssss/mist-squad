// 研究（§12）：用觀測錄買永久加成。cost 是起價，每升一級 ×K.researchGrowth
export const RESEARCH = [
  { id: 'drill', name: '鍛鍊', stat: 'tap', per: 0.25, max: Infinity, cost: 1, desc: '每級點擊傷害 +25%' },
  { id: 'tactics', name: '戰術', stat: 'team', per: 0.2, max: Infinity, cost: 1, desc: '每級全隊傷害 +20%' },
  { id: 'forage', name: '尋寶', stat: 'gold', per: 0.2, max: Infinity, cost: 1, desc: '每級霧晶 +20%' },
  { id: 'timer', name: '計時', stat: 'bossTime', per: 2, max: 5, cost: 3, desc: '每級 Boss 限時 +2 秒' },
  { id: 'sleep', name: '長眠', stat: 'offlineCapH', per: 1, max: 8, cost: 2, desc: '每級離線上限 +1 小時' },
  { id: 'resonance', name: '共鳴', stat: 'feverTime', per: 1, max: 5, cost: 3, desc: '每級暴走時間 +1 秒' },
  { id: 'autocast', name: '自動施放', stat: 'autoCast', per: 1, max: 1, cost: 5, desc: '技能充滿就自動施放' },
];

export const researchById = id => RESEARCH.find(r => r.id === id);
