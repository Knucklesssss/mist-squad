// 地區、怪物（§6）。圖鑑的介紹文字是 Claude 寫的，可以改。
export const REGIONS = [
  {
    id: 'nemora', name: '涅莫拉', biome: '叢林', colors: ['#1d3b2a', '#5f8a3c', '#c8f04a'], treasure: 'fruit',
    monsters: [
      { id: 'mossball', name: '苔球菇', blurb: '圓滾滾的蘑菇，被踩到會「噗」一聲，而且很記仇。' },
      { id: 'vinemouse', name: '藤蔓鼠', blurb: '尾巴是一條藤蔓，常常跟自己的尾巴打結。' },
      { id: 'fogfly', name: '霧螢蟲', blurb: '屁股會發光，但電量只夠亮到晚上九點。' },
    ],
    boss: { id: 'dryas', name: '德律雅', blurb: '千年古樹的守護者。被黑霧纏住後脾氣變差，連年輪都長成漩渦狀。' },
  },
  {
    id: 'serusha', name: '瑟魯沙', biome: '沙漠', colors: ['#a5482b', '#e0b04f', '#4a2c1c'], treasure: 'chest',
    monsters: [
      { id: 'cactball', name: '仙人掌球', blurb: '很想被抱抱，可惜全身都是刺。' },
      { id: 'dunelizard', name: '沙丘蜥', blurb: '把自己埋進沙裡就以為沒人看得到，尾巴還露在外面。' },
      { id: 'bonefox', name: '骨頭狐', blurb: '戴著撿來的頭骨當帽子，覺得自己帥翻了。' },
    ],
    boss: { id: 'bashmu', name: '巴什姆', blurb: '在沙海裡游泳的有角大蛇，打個哈欠就是一場沙塵暴。' },
  },
  {
    id: 'bythos', name: '布托斯', biome: '海底', colors: ['#12234f', '#3b2a6e', '#3ff0e0'], treasure: 'bubble',
    monsters: [
      { id: 'puffer', name: '泡泡魨', blurb: '一緊張就鼓起來，所以一直都很緊張。' },
      { id: 'inkling', name: '墨小章', blurb: '噴墨汁時常常把自己也染黑。' },
      { id: 'jellylamp', name: '水母燈', blurb: '深海的路燈，偶爾會跟著洋流下班。' },
    ],
    boss: { id: 'lanterna', name: '蘭特娜', blurb: '提著燈的巨大鮟鱇。最大的煩惱是燈太亮，看不清楚前面。' },
  },
  {
    id: 'shamayim', name: '夏瑪因', biome: '天空', colors: ['#6fb7f0', '#f4f7fb', '#f2d98a'], treasure: 'meteor',
    monsters: [
      { id: 'cloudsheep', name: '雲朵羊', blurb: '毛是一朵雲，下雨天會縮水。' },
      { id: 'chimebird', name: '風鈴鳥', blurb: '叫聲像風鈴，沒人分得出牠是開心還是生氣。' },
      { id: 'sparkball', name: '雷電球', blurb: '靜電太強，靠近的東西都會黏在牠身上。' },
    ],
    boss: { id: 'procella', name: '普洛塞菈', blurb: '風暴巨鳥，拍一下翅膀就是一場颱風。請不要在牠附近曬衣服。' },
  },
];

// 每 25 關換一個地區；第 100 關之後照順序再輪一次，depth ≥ 1 是「深層」
export function regionAt(stage) {
  return {
    region: REGIONS[Math.floor(((stage - 1) % 100) / 25)],
    depth: Math.floor((stage - 1) / 100),
  };
}

export function pickMonster(stage, kind, rng) {
  const { region } = regionAt(stage);
  if (kind === 'boss') return region.boss.id;
  if (kind === 'elite') return region.monsters[(stage / 5 - 1) % 3].id;
  return region.monsters[Math.floor(rng() * 3)].id;
}

export function monsterInfo(id) {
  for (const r of REGIONS) {
    if (r.boss.id === id) return { ...r.boss, regionId: r.id, isBoss: true };
    const m = r.monsters.find(x => x.id === id);
    if (m) return { ...m, regionId: r.id, isBoss: false };
  }
  return null;
}
