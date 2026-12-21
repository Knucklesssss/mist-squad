// 新手引導（§8.7）：每一步只出現一次，條件成立才出現，可以全部略過
import { upgradeQuote, canPrestige } from './actions.js';
import { K } from './formulas.js';

// target 是提示泡泡要指的元素（CSS 選擇器）
export const TIPS = [
  { id: 'tap', target: '#battle', text: '點怪物就能攻擊！連點還會累積暴走條。' },
  { id: 'upgrade', target: '#tab-upgrade', text: '霧晶夠了！到「升級」提升點擊等級，打得更痛。' },
  { id: 'recruit', target: '#tab-recruit', text: '用開局的 10 顆流明石，到「招募」來一次十連吧！' },
  { id: 'team', target: '#tab-team', text: '有新夥伴了！到「隊伍」點她，讓她上場一起打。' },
  { id: 'bossFail', target: '.challenge', text: '時間到也沒關係，先在這一關刷怪、升級變強，準備好再按「挑戰 Boss」。' },
  { id: 'prestige', target: '#tab-research', text: '可以回據點了！角色、星級、流明石和研究會留下，關卡、霧晶和等級會歸零，換到的觀測錄可以買永久加成。' },
];

const READY = {
  tap: () => true,
  upgrade: s => s.gold >= upgradeQuote(s, 'tap', 1).cost,
  recruit: s => s.stage >= 3 && s.lumen >= 10,
  team: s => Object.keys(s.chars).length >= 2 && s.team.length < K.teamSize,
  bossFail: s => s.farming,
  prestige: s => canPrestige(s),
};

export function nextTip(state) {
  const { shown, skipped } = state.tutorial;
  if (skipped) return null;
  return TIPS.find(t => !shown.includes(t.id) && READY[t.id](state))?.id ?? null;
}
