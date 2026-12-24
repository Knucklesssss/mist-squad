// 出擊準備：出發前的最後一頁。招募池預設、核心夥伴、封鎖一種怪、盟約試煉、獎勵和所有生效的規則。只管畫面，規則在 sim.js、camp.js、board.js，工具由 main.js 給
import { BOSSES, FOES, HARD, KINDS, PACTS, PAIR, SHAPES, T, UNITS, banName, banWhy, fieldMax, hardWhy } from './sim.js?v=eff1b26a';
import * as home from './camp.js?v=eff1b26a';
import { payOf, setup } from './board.js?v=eff1b26a';

export function makePrep(k) {
  const { el, button, face, relicIcon, play } = k;
  const { TIERS } = home;
  const nameOf = tier => (tier ? `試煉 ${TIERS[tier - 1].name}` : '平常的旅程');

  // 三階各要幾點、送什麼、打到哪：出擊準備和挑戰板共用
  function tiers(pick) {
    const c = k.saved, d = el('div', 'tasks three');
    d.append(...TIERS.map((t, i) => {
      const n = i + 1, open = n <= home.tierOpen(c), done = home.passed(c, n);
      const x = el('div', `task${done ? ' done' : ''}`), words = el('div');
      const fresh = home.hardOf(n).filter(id => HARD[id].tier === n).map(id => HARD[id].name).join('、');
      words.append(el('b', '', nameOf(n)), el('p', '', `最少選 ${t.need} 點條件${T.hard.tough[i] ? `，怪的血 +${Math.round(T.hard.tough[i] * 100)}%` : ''}`), el('p', '', `${i ? '多了' : '有'}：${fresh}`), el('p', done ? 'got-it' : 'gift', `${done ? '拿到了' : '第一次通關'}：${t.gift}`), el('small', '', done ? '通關過了' : c.tests[i] ? `最遠守住 ${c.tests[i]} 波` : '還沒挑戰'));
      const b = button('price', open ? '選這一階' : `先通過試煉 ${TIERS[i - 1].name}`, () => pick(n));
      b.disabled = !open;
      b.dataset.key = `tier${n}`;
      x.append(words, b);
      return x;
    }));
    return d;
  }

  function show(want) {
    const set = more => {
      k.change(c => Object.assign(c, { prep: { ...c.prep, ...more } }));
      play('click');
      draw();
    };
    const pickTier = tier => set({ tier, hard: k.saved.prep.hard.filter(id => HARD[id].tier <= tier) });
    const box = (name, small, ...nodes) => {
      const d = el('section', 'dark');
      d.append(el('h2', '', name), el('small', '', small), ...nodes.filter(Boolean));
      return d;
    };

    function pool() {
      const c = k.saved, warn = home.warns(c)[0];
      const row = el('div', 'presets');
      row.append(k.pages.presets(draw), button('undo', '去調整', () => k.pages.book(undefined, 'friends', draw)));
      return box('招募池', '這一場可能招募到誰', row, el('p', warn ? 'bad' : '', warn ?? `已選 ${c.deck.length}／${T.deck.max} 名`));
    }
    function core() {
      const ids = k.saved.core, row = el('div', 'faces');
      row.append(...ids.map(id => { const d = el('span'); d.append(face(id), document.createTextNode(UNITS[id].name)); return d; }));
      return box('核心夥伴', '保證出現在一次招募選項中', ids.length ? row : el('p', '', `還沒指定。到招募池最多選 ${T.deck.core} 名`));
    }
    function cap() {
      const { crew } = home.loadout(k.saved), top = T.field.length;
      return box('人口上限', '最多能帶幾名上場', el('p', '', `第 1 波 ${fieldMax(1, [], crew)} 名，第 ${top} 波起 ${fieldMax(top, [], crew)} 名${crew ? '（含試煉 III 的 +1）' : ''}`));
    }
    function bans() {
      const c = k.saved, { ban, hard } = c.prep;
      const option = (id, name) => { const o = new Option(name, id); o.disabled = Boolean(banWhy(id, hard)); return o; };
      const part = (name, list) => { const g = el('optgroup'); g.label = name; g.append(...list); return g; };
      const kinds = Object.keys(KINDS).filter(id => home.metFoe(c, id)), ones = Object.keys(FOES).filter(id => c.seen.includes(id));
      const pick = k.pages.drop('怪物封鎖', ban ?? '', [new Option('不封鎖', ''), part('封鎖一整類', kinds.map(id => option(id, KINDS[id].full))), part('只封鎖一種', ones.map(id => option(id, `${FOES[id].name}（${KINDS[FOES[id].kind].name}）`)))], v => set({ ban: v || null }));
      const row = el('div', 'faces');
      row.append(...ones.filter(id => id === ban || FOES[id].kind === ban).map(id => { const f = face(id); f.title = FOES[id].name; return f; }));
      const why = kinds.map(id => [id, banWhy(id, hard)]).filter(x => x[1]);
      return box('怪物封鎖', '選一種，或不封鎖。遇過的才能選', pick, ban ? el('b', 'locked-foe', `本場封鎖：${banName(ban)}`) : null, ban ? row : null,
        el('p', '', ban ? `一般波次不會出現${banName(ban)}。Boss 與固定遭遇不受影響。` : ones.length ? '每一種怪都可能來。封鎖之後，會從其他的怪補滿同樣的數量' : '還沒遇過怪。先出發一次，下次就能選'),
        ...why.map(([id, str]) => el('p', 'fine', `${KINDS[id].full}不能封鎖：${str}`)));
    }

    function hards(tier) { // 這一階的條件：還不能選的也看得到
      const { ban, hard } = k.saved.prep, d = el('div', 'picker');
      d.append(...Object.entries(HARD).map(([id, h]) => {
        const on = hard.includes(id), far = h.tier > tier, why = far ? `試煉 ${TIERS[h.tier - 1].name} 才能選` : hardWhy(id, ban);
        const b = button(on ? 'on' : '', undefined, () => set({ hard: on ? hard.filter(x => x !== id) : [...hard, id] }));
        b.disabled = Boolean(why);
        b.dataset.key = id;
        b.setAttribute('aria-pressed', String(on));
        const name = el('b', '', h.name);
        name.append(el('em', '', `${h.n} 點`));
        b.append(name, el('span', '', h.text), el('small', why && !far ? 'bad' : '', why || `應付：${h.vs}`));
        return b;
      }));
      return d;
    }
    function bosses() { // 頭目什麼時候來、會什麼，選了條件多了什麼
      const { hard } = k.saved.prep, d = el('div', 'bosses');
      d.append(...T.bossAt.map((no, i) => {
        const id = Object.keys(BOSSES)[i], two = hard.includes('twin') && no > T.bossAt[1];
        const x = el('div'), words = el('div');
        words.append(el('b', '', `第 ${no} 波　${[id, ...(two ? [PAIR[id]] : [])].map(b => BOSSES[b].name).join('＋')}`), el('p', '', BOSSES[id].text), ...(hard.includes('omen') ? [el('p', 'new', `新招「${SHAPES[id].name}」：打紅色格子`)] : []));
        x.append(face(id), words);
        return x;
      }));
      return d;
    }
    function foot() {
      const c = k.saved, { ban, tier, hard } = c.prep, own = home.loadout(c), t = TIERS[tier - 1], why = home.readyWhy(c, c.prep);
      const words = el('div'), rules = el('div', 'rules');
      const more = `怪也多 ${T.hard.crowd.more * 100}%`;
      rules.append(el('b', '', '本場生效'), ...[
        nameOf(tier), T.hard.tough[tier - 1] && `怪的血 +${Math.round(T.hard.tough[tier - 1] * 100)}%`, ...hard.map(id => HARD[id].name), ban && `封鎖${banName(ban)}`, own.crew && `人口上限 +1（${tier === 3 ? '這一階' : `第 ${T.waves + 1} 波開始`}${more}）`, own.talents.length && `天賦：${own.talents.map(id => home.TALENTS[id].name).join('、')}`,
        own.big && `大型專精：${home.BIGS[own.big].name}${own.bond ? `（${PACTS[own.bond].name}）` : ''}`, home.gains(own).length && `永久天賦 ${Object.values(own.perm).reduce((a, b) => a + b, 0)} 級`,
      ].filter(Boolean).map(str => el('span', 'fact', str)));
      words.append(rules, el('p', '', !t ? '獎勵：每守住一波 1 霧晶，打贏 Boss 再加 2，菁英怪再加 1' : `獎勵：平常的照拿，通關再多 ${payOf(hard, T.waves)} 霧晶${home.passed(c, tier) ? '' : `。第一次通關還有：${t.gift}`}。沒通關照守住幾波給，最多 ${payOf(hard, T.waves - 1)}`), ...(why ? [el('p', 'bad', why)] : []));
      const b = button('go', '出發', () => k.go(setup(tier ? 'pact' : 'free', k.saved.prep, home.loadout(k.saved))));
      b.disabled = Boolean(why);
      b.dataset.key = 'go';
      const d = el('section', 'dark depart');
      d.append(words, b);
      return d;
    }
    function draw() {
      const key = document.activeElement?.dataset?.key ?? 'go', name = document.activeElement?.dataset?.id;
      const c = k.saved, { tier, hard } = c.prep, n = home.hardPoints(hard);
      const tabs = el('div', 'tabs');
      tabs.append(...[0, 1, 2, 3].map(i => {
        const b = button(tier === i ? 'on' : '', nameOf(i), () => pickTier(i));
        b.disabled = i > home.tierOpen(c);
        b.title = b.disabled ? `先通過試煉 ${TIERS[i - 2].name}` : '';
        b.dataset.key = `tab${i}`;
        b.setAttribute('aria-pressed', String(tier === i));
        return b;
      }));
      const left = el('div', 'stack'), right = el('section', 'dark stack');
      left.append(pool(), core(), cap(), bans());
      const top = el('div', 'counts'), vowed = home.isOpen(c, 'pact'); // 隊長等級還沒到，不出現試煉
      top.append(tabs, el('p', tier && n < TIERS[tier - 1].need ? 'bad' : '', tier ? `選了 ${n} 點，最少 ${TIERS[tier - 1].need} 點。越多，通關給越多` : ''));
      if (!vowed) top.replaceChildren(el('h2', '', '這一場'));
      right.append(top, ...(!vowed ? [el('p', '', `撐過 ${T.waves} 波就通關，還能一直守下去。隊長 ${home.OPENS.pact.lv} 級開放盟約試煉：敵人會有新的打法，霧晶更多`), bosses()] : tier ? [hards(tier), bosses()] : [el('p', '', `撐過 ${T.waves} 波就通關，還能一直守下去。想要更難、更多霧晶，選一階盟約試煉：敵人會有新的打法，條件自己挑`), tiers(pickTier)]));
      const two = el('div', 'book prep');
      two.append(left, right, foot());
      k.pages.page(k.pages.head('出擊準備', ''), two);
      (name ? k.sheet.querySelector(`[data-id="${name}"]`) : k.sheet.querySelector(`[data-key="${key}"]`))?.focus({ preventScroll: true });
    }
    if (want) k.change(c => Object.assign(c, { prep: { ...c.prep, tier: want, hard: c.prep.hard.filter(id => HARD[id].tier <= want) } }));
    k.lay(draw);
  }
  return { show, tiers };
}
