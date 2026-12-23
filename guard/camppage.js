// 營地的畫面：天賦（和三格配置）、寶物（解鎖、寶箱候選池）、外觀。規則在 camp.js，工具由 main.js 給
import { RELICS, rarityOf, typeOf } from './sim.js?v=bb64df3b';
import * as home from './camp.js?v=bb64df3b';
import { TRIALS } from './board.js?v=bb64df3b';
import { drawHero } from '../squad/js/render/figure.js';

export function makeCamp(k) {
  const { el, button, rare, relicIcon, relicText, play } = k;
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

    function talents() {
      const c = k.saved;
      const box = el('section', 'dark wide');
      box.append(el('h2', '', '天賦'), el('small', c.back ? 'got-it' : '', c.back ? `天賦改成三條路線了，以前花的 ${c.back} 霧晶全部退給你，重新選吧` : '一條路線帶一個，隨時可以換，下一場生效。都是多給選擇，不加攻擊和血'));
      home.TREE.forEach((r, i) => { // 從左到右開，開過的都能選
        const deep = home.depth(c, i);
        const top = el('div', 'row-top');
        top.style.setProperty('--c', r.color);
        const name = el('b', '', r.name);
        name.append(el('small', '', r.text));
        top.append(name);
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
      const plans = el('div', 'plans'); // 配置：天賦和名單一起存
      plans.append(el('b', '', '配置'), el('small', '', '把現在的天賦和名單存成一組，下次一按就換好'));
      c.plans.forEach((p, i) => {
        const same = home.samePlan(c, i);
        const d = el('div', `planbox${same ? ' on' : ''}`);
        d.append(el('b', '', `第 ${i + 1} 組`), el('span', '', !p ? '空的' : p.on.map(id => home.TALENTS[id].name).join('、') || '沒帶天賦'));
        if (p && !same) d.append(keyed(`use${i}`, 'price', '換這組', () => act(x => home.usePlan(x, i), 'place')));
        if (same) d.append(el('span', 'have-it', '用著'));
        else d.append(keyed(`save${i}`, 'undo', p ? '用現在的蓋掉' : '存現在的', () => act(x => home.savePlan(x, i), 'place')));
        plans.append(d);
      });
      box.append(plans);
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
    const from = x => (x.medal ? `成就「${home.MEDALS[x.medal].name}」送` : x.trial ? `試煉「${TRIALS[x.trial].name}」送` : `契約 ${x.deal} 點以上通關送`);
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
      const kinds = el('div', 'tabs kinds');
      kinds.append(...Object.entries(all).map(([id, l]) => {
        const b = keyed(`k${id}`, kind === id ? 'on' : '', l.name, () => { kind = id; play('click'); draw(); });
        b.setAttribute('aria-pressed', String(kind === id));
        return b;
      }));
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
      box.append(el('h2', '', '外觀'), el('small', '', '只換樣子。用霧晶買，或從成就、試煉、契約拿到'), kinds, el('p', '', note), grid);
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
