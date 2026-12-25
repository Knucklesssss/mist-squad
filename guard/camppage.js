// 營地的畫面：天賦（策略、永久）、寶物（解鎖、寶箱候選池）、外觀。點了營地才載。規則在 camp.js，工具由 main.js 給
import { PACTS, REGIONS, RELICS, T, rarityOf, typeOf } from './sim.js?v=6257fa20';
import * as home from './camp.js?v=6257fa20';
import { TRIALS } from './board.js?v=6257fa20';
import { drawHero } from '../squad/js/render/figure.js';

export function makeCamp(k) {
  const { el, button, rare, relicIcon, relicText, play } = k;
  let tree = 'plan', eye = 'atk'; // 天賦頁正在看哪一種、永久天賦盤選著哪個節點。下次打開還在原來的地方
  function show(back, tab = 'talents', kind = 'tent', shelf = 'goods') {
    const act = (fn, name) => {
      if (!k.change(fn)) return play('no');
      play(name, { big: 1 });
      draw();
      k.bars();
    };
    const priced = (cost, word, fn, key) => { // 買的按鈕：買不起就說還差多少
      const have = k.saved.dust;
      const b = button('price', have < cost ? `${cost} 霧晶（還差 ${cost - have}）` : `${word}　${cost} 霧晶`, () => act(fn, 'pullSR'));
      b.disabled = have < cost;
      b.dataset.key = key;
      return b;
    };
    const keyed = (key, cls, str, fn) => { const b = button(cls, str, fn); b.dataset.key = key; return b; };

    const kindsOf = (list, now, pick) => { // 一頁裡面再分幾種
      const d = el('div', 'tabs kinds');
      d.append(...Object.entries(list).map(([id, name]) => {
        const b = keyed(`k${id}`, now === id ? 'on' : '', name, () => { pick(id); play('click'); draw(); });
        b.setAttribute('aria-pressed', String(now === id));
        return b;
      }));
      return d;
    };
    const talents = () => {
      const box = el('section', 'dark wide treebox');
      box.append(kindsOf({ plan: '策略天賦', perm: '永久天賦' }, tree, id => { tree = id; }));
      return tree === 'perm' ? perm(box) : plans(box);
    };

    // 永久天賦盤：三條分支。左邊三個小節點連到中間的連線節點，再連到大型專精；右邊是選著的節點
    const back2 = i => { // 重置：先寫清楚退多少
      const n = home.permBack(k.saved, i), name = i === undefined ? '整棵永久天賦盤' : `「${home.PERM[i].name}」這條分支`;
      k.sure(`要重置${name}嗎？`, [`退回 ${n} 霧晶（現在有 ${k.saved.dust}，會變成 ${k.saved.dust + n}）。`, '節點會全部變回 0 級。大型專精不會重新鎖上，配置也不變。'], `重置，退 ${n} 霧晶`, () => { k.unlay(); act(x => home.resetPerm(x, i), 'place'); });
    };
    function perm(box) {
      const c = k.saved, all = home.permBack(c), left = el('div', 'branches'), two = el('div', 'permgrid');
      box.append(el('small', '', '每一場都有效，每日挑戰和約戰不算。升級用霧晶，重置會全部退回來'));
      if (all) box.append(keyed('backall', 'undo', `全部重置（退 ${all} 霧晶）`, () => back2()));
      home.PERM.forEach((b, i) => {
        const d = el('div', 'branch'), top = el('div', 'row-top'), name = el('b', '', b.name), knots = el('div', 'knots'), back = home.permBack(c, i);
        d.style.setProperty('--c', b.color);
        name.append(el('small', '', `${b.text}・投入 ${home.spent(c, i)} 級`));
        top.append(name);
        if (back) top.append(keyed(`back${i}`, 'undo', `重置（退 ${back}）`, () => back2(i)));
        const knot = (id, cls, title, foot, on) => {
          const x = keyed(id, `knot ${cls}${on ? ' on' : ''}${eye === id ? ' sel' : ''}`, undefined, () => { eye = id; play('click'); draw(); });
          x.append(el('b', '', title), el('span', '', foot));
          x.setAttribute('aria-pressed', String(eye === id));
          return x;
        };
        const node = (id, cls) => {
          const [n, max, why] = [home.levelOf(c, id), T.perm[id].max, home.nodeWhy(c, id)];
          return knot(id, `${cls}${why ? '' : ' can'}`, home.NODES[id].name, `${n}／${max}`, n > 0);
        };
        const has = home.hasBig(c, b.big), worn = c.big === b.big;
        knots.append(...b.nodes.map(id => node(id, 'small')), node(b.link, 'link'), knot(`big-${b.big}`, `big${has ? '' : ' shut'}`, home.BIGS[b.big].name, worn ? '帶著' : has ? '可以帶' : `盟約試煉 ${home.TIERS[i].name}`, worn));
        d.append(top, knots);
        left.append(d);
      });
      two.append(left, eye in home.NODES ? detail(eye) : bigOne(eye.slice(4))); // 大型專精前面有 big-：「盟約」兩邊都有
      box.append(two);
      return box;
    }
    const facts = (...rows) => { // 一行一件事：左邊是什麼，右邊是內容
      const d = el('dl');
      d.append(...rows.filter(Boolean).flatMap(([name, str, cls]) => [el('dt', '', name), el('dd', cls ?? '', str)]));
      return d;
    };
    function total() { // 目前已套用的總加成
      const c = k.saved, list = home.gains(c), d = el('div', 'total'), big = home.BIGS[c.big];
      if (big) list.push(c.bond ? `${PACTS[c.bond].name}效果強度 +${T.big.pact.more * 100}%，${big.cost}` : `${big.text}，${big.cost}`);
      d.append(el('h3', '', '目前全部的加成'), ...(list.length ? list : ['還沒有。先升一個節點']).map(str => el('span', '', str)));
      return d;
    }
    function detail(id) {
      const c = k.saved, x = home.NODES[id], [n, max] = [home.levelOf(c, id), T.perm[id].max], why = home.nodeWhy(c, id);
      const i = home.PERM.findIndex(b => b.link === id), top = n >= max, gate = T.perm.gate[n];
      const d = el('div', 'detail');
      d.append(el('h2', '', `${x.name}　${n}／${max}`), facts(
        ['目前', n ? x.text(n) : '還沒有加成'],
        !top && ['升級後', x.text(n + 1), 'got-it'],
        !top && ['升級成本', `${home.nodeCost(c, id)} 霧晶（現在有 ${c.dust}）`],
        ['前置條件', i < 0 ? '沒有，開始就能升' : top ? '都達成了' : `「${home.PERM[i].name}」投入 ${gate} 級（現在 ${home.spent(c, i)}）`, i >= 0 && !top && home.spent(c, i) < gate ? 'bad' : ''],
        ['算在誰身上', x.on],
      ));
      const b = keyed('raise', 'price', top ? '已經升到最高' : why || `升級　${home.nodeCost(c, id)} 霧晶`, () => act(y => home.raise(y, id), 'pullSR'));
      b.disabled = Boolean(why);
      d.append(b, total());
      return d;
    }
    function bigOne(id) {
      const c = k.saved, x = home.BIGS[id], tier = home.TIERS[home.PERM.findIndex(b => b.big === id)].name, has = home.hasBig(c, id), worn = c.big === id;
      const d = el('div', 'detail');
      d.append(el('h2', '', `大型專精：${x.name}`), facts(['效果', x.text, 'got-it'], ['代價', x.cost, 'bad'], ['適合', x.for], !has && ['解鎖', `第一次通過盟約試煉 ${tier}`]));
      if (has && id === 'pact') { // 要先選一個核心盟約
        const row = el('div', 'bonds');
        row.append(...Object.keys(REGIONS).map(p => {
          const on = worn && c.bond === p, b = keyed(`bond${p}`, on ? 'on' : '', undefined, () => act(y => home.equip(y, 'pact', p), 'place'));
          b.append(relicIcon(p), el('span', '', PACTS[p].name));
          b.setAttribute('aria-pressed', String(on));
          return b;
        }));
        d.append(el('p', '', worn ? '正在帶著，點另一個就換' : '選一個核心盟約，就會帶上'), row);
      } else if (!worn) {
        const b = keyed('wear', 'price', has ? '帶這個' : `先通過盟約試煉 ${tier}`, () => act(y => home.equip(y, id), 'place'));
        b.disabled = !has;
        d.append(b);
      }
      if (worn) d.append(keyed('off', 'undo', '拿下來，都不帶', () => act(y => home.equip(y, null), 'sell')));
      d.append(el('small', '', '一場最多帶一個，下一場生效。預設會一起存'), total());
      return d;
    }

    function plans(box) {
      const c = k.saved;
      box.append(el('small', c.back ? 'got-it' : '', c.back ? `天賦改成路線了，以前花的 ${c.back} 霧晶全部退給你，重新選吧` : '一條路線帶一個，隨時可以換，下一場生效。招募池的預設會連天賦一起存'));
      home.TREE.forEach((r, i) => { // 從左到右開，開過的都能選
        const deep = home.depth(c, i), shut = r.need && !home.passed(c, r.need);
        const top = el('div', `row-top${shut ? ' shut' : ''}`);
        top.style.setProperty('--c', r.color);
        const name = el('b', '', r.name);
        name.append(el('small', '', shut ? `第一次通過盟約試煉 ${home.TIERS[r.need - 1].name} 就打開：${r.nodes.map(id => home.TALENTS[id].name).join('、')}` : r.text));
        top.append(name);
        if (shut) return box.append(top);
        if (deep) top.append(keyed(`undo${i}`, 'undo', `重來（退 ${r.nodes.slice(0, deep).reduce((n, _, x) => n + home.costOf(x), 0)} 霧晶）`, () => act(x => home.resetPath(x, i), 'place')));
        const line = el('div', 'tree');
        line.style.setProperty('--c', r.color);
        line.style.setProperty('--n', r.nodes.length);
        line.append(...r.nodes.map((id, n) => {
          const [mine, on] = [n < deep, c.on.includes(id)];
          const d = el('div', `talent${on ? ' on' : mine ? ' mine' : ''}`);
          d.append(relicIcon(id), el('b', '', home.TALENTS[id].name), el('p', '', home.TALENTS[id].text));
          let foot = el('span', 'have-it', on ? '帶著' : `先開左邊（${home.costOf(n)}）`);
          if (mine && !on) foot = keyed(id, 'price', '改帶這個', () => act(x => home.choose(x, id), 'place'));
          else if (n === deep) {
            foot = priced(home.costOf(n), '打開', x => home.openNode(x, i), `node${i}`);
            if (foot.disabled) foot.textContent = `還差 ${home.costOf(n) - c.dust} 霧晶`;
          }
          d.append(foot);
          return d;
        }));
        box.append(top, line);
      });

      return box;
    }

    function goods() { // 解鎖寶物，再決定 Boss 的寶箱會開到哪些
      const c = k.saved, [n, least] = [home.poolOf(c).length, home.STOCK.length];
      const box = el('section', 'dark wide');
      const shelves = { goods: ['普通到史詩', home.GOODS.filter(id => RELICS[id].cost < 13)], high: ['傳說到唯一', home.GOODS.filter(id => RELICS[id].cost > 13)], stock: ['一開始就有的', home.STOCK] }; // 分三頁才不用捲
      const kinds = el('div', 'tabs kinds');
      kinds.append(...Object.entries(shelves).map(([id, [name, ids]]) => {
        const b = keyed(`s${id}`, shelf === id ? 'on' : '', `${name}（${ids.length}）`, () => { shelf = id; play('click'); draw(); });
        b.setAttribute('aria-pressed', String(shelf === id));
        return b;
      }), el('b', 'pool', `寶箱候選池：已選 ${n} 件`), el('small', '', `最少留 ${least} 件・下一場生效，開始之後就鎖定`));
      const grid = el('div', 'goods');
      grid.append(...shelves[shelf][1].map(id => {
        const [on, cost] = [home.inPool(c, id), RELICS[id].cost];
        const d = el('div', `good${on ? ' have' : ''}${rarityOf(id).name === '唯一' ? ' only' : ''}`);
        d.style.setProperty('--c', rarityOf(id).color);
        const words = el('div');
        words.append(el('b', '', RELICS[id].name), rare(rarityOf(id), `・${typeOf(id)}`), el('p', '', relicText(id)));
        let foot;
        if (cost && !c.goods.includes(id)) {
          foot = priced(cost, '', x => home.buyGood(x, id), id);
          foot.textContent = `解鎖寶物｜${cost} 霧晶${foot.disabled ? `（還差 ${cost - c.dust}）` : ''}`;
        } else {
          foot = keyed(id, on ? 'have-it' : 'price', !on ? '加入寶箱候選池' : n > least ? '已加入｜點擊移出' : `已加入（最少留 ${least} 件）`, () => act(x => home.togglePool(x, id), on ? 'sell' : 'place'));
          foot.disabled = on && n <= least;
        }
        d.append(relicIcon(id), words, foot);
        return d;
      }));
      box.append(el('h2', '', '寶物'), el('small', '', '打贏 Boss 的寶箱，只會從「寶箱候選池」開出寶物。解鎖後自己決定要不要放進去，加入、移出都不用霧晶'), kinds, grid);
      return box;
    }

    // 外觀：每一種都先畫出來看，再決定要不要換
    const from = x => (x.medal ? `成就「${home.MEDALS[x.medal].name}」送` : x.trial ? `試煉「${TRIALS[x.trial].name}」送` : `盟約試煉 ${x.deal} 點以上通關送`);
    function preview(kind, id, x) {
      const c = document.createElement('canvas');
      [c.width, c.height] = [150, 104];
      const g = c.getContext('2d');
      const paint = x.paint;
      const pal = name => drawHero(g, { id: 'felis', x: 75, y: 98, name, t: 0.2 });
      if (kind === 'tent') k.tentOn(g, 76, 92, id);
      else if (kind === 'fire') k.fireOn(g, 75, 78, paint);
      else if (kind === 'flag') k.flagOn(g, 62, 94, paint);
      else if (kind === 'sky') {
        const s = g.createLinearGradient(0, 0, 0, 104);
        s.addColorStop(0, paint?.[1] ?? '#2a2050');
        s.addColorStop(1, paint?.[0] ?? '#6a5a9a');
        g.fillStyle = s;
        g.fillRect(8, 6, 134, 92);
        k.tentOn(g, 76, 96, k.saved.tent);
      } else if (kind === 'enter' && paint) {
        pal('idle');
        for (let i = 0; i < 26; i++) { g.fillStyle = paint[i % paint.length]; g.fillRect(20 + ((i * 47) % 110), 8 + ((i * 31) % 84), 5, 5); }
      } else if (kind === 'glow') {
        g.lineWidth = 7;
        g.strokeStyle = paint || '#5fae48';
        g.beginPath();
        g.ellipse(75, 88, 58, 13, 0, 0, Math.PI * 2);
        g.stroke();
        pal('skill');
      } else if (kind === 'frame') {
        g.fillStyle = '#37285a';
        g.fillRect(43, 8, 64, 88);
        pal('idle');
        g.lineWidth = 5;
        g.strokeStyle = paint || '#4b3a72';
        g.strokeRect(43, 8, 64, 88);
      } else pal(kind === 'pose' ? id : kind === 'act' ? paint || 'idle' : 'idle');
      return c;
    }
    function looks() {
      const c = k.saved;
      const box = el('section', 'dark wide');
      const all = { tent: { name: '帳篷', items: home.TENTS }, ...home.LOOKS };
      const kinds = kindsOf(Object.fromEntries(Object.entries(all).map(([id, l]) => [id, l.name])), kind, id => { kind = id; });
      const grid = el('div', 'looks');
      grid.append(...Object.entries(all[kind].items).map(([id, x]) => {
        const tent = kind === 'tent', full = `${kind}.${id}`;
        const [have, on] = tent ? [c.tents.includes(id), c.tent === id] : [home.hasLook(c, full), c.wear[kind] === id];
        const wear = tent ? y => home.buyTent(y, id) : y => home.wearLook(y, full);
        const d = el('div', `good${on ? ' have' : ''}`);
        d.append(kind === 'title' ? el('div', 'nick', id === 'none' ? '（不顯示）' : `「${x.name}」`) : preview(kind, id, x), el('b', '', x.name));
        d.append(on ? el('span', 'have-it', '用著') : have ? keyed(id, 'price', '換上', () => act(wear, 'place')) : x.cost ? priced(x.cost, '買', wear, id) : el('span', 'have-it off', from(x)));
        return d;
      }));
      const note = { fire: '營地和戰場上都看得到', flag: '插在帳篷旁邊', tent: '營地和戰場上都看得到', sky: '主頁的天空', frame: '商店和待機區的夥伴', enter: '每一波開打的時候', glow: '大招腳下那一圈光', pose: '守住一波的時候', act: '主頁營地裡的夥伴', title: '寫在主頁標題下面' }[kind];
      box.append(el('h2', '', '外觀'), el('small', '', '只換樣子。用霧晶買，或從成就、營地試煉、盟約試煉拿到'), kinds, el('p', '', note), grid);
      return box;
    }
    const TABS = { talents: ['天賦', talents], goods: ['寶物', goods], looks: ['外觀', looks] };
    function draw() {
      const key = document.activeElement?.dataset?.key;
      const tabs = el('div', 'tabs');
      tabs.append(...Object.entries(TABS).map(([id, [name]]) => {
        const b = keyed(`t${id}`, tab === id ? 'on' : '', name, () => { tab = id; play('click'); draw(); });
        b.setAttribute('aria-pressed', String(tab === id));
        return b;
      }));
      k.pages.page(k.pages.head('營地', '霧晶：每守住一波 +1，打贏 Boss 再 +2、菁英怪再 +1，挑戰板也有', tabs), TABS[tab][1]());
      if (key) k.sheet.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
    }
    k.lay(draw, back);
  }
  return { show };
}
