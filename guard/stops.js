// 停靠站的畫面：打完選下一站、鍛造／盟約／補給站裡做的事、開局立約。只管畫面，規則在 sim.js，工具由 main.js 給
import { AIMS, FOES, ITEMS, MISTS, PACTS, REGIONS, RELICS, RULES, STOPS, T, UNITS, answer, bonuses, boost, borrow, buyItem, copy, foeName, forge, heal, heartMax, lookAhead, mapAt, lvOf, melt, needOf, onField, optOf, seenTo, vow } from './sim.js?v=22061f2c';

const starsOf = n => '★'.repeat(n);
export function makeStops(k) {
  const { el, button, face, relicIcon, play } = k;

  function foes(wave) { // 一波有哪些怪
    const sum = new Map();
    for (const g of wave.groups) {
      const s = sum.get(g.id + (g.elite ?? '')) ?? { ...g, n: 0 };
      s.n += g.n;
      sum.set(g.id + (g.elite ?? ''), s);
    }
    const d = el('div', 'foes');
    d.append(...[...sum.values()].map(g => {
      const x = el('span', g.elite ? 'elite' : FOES[g.id] ? '' : 'boss');
      x.append(face(g.id, Boolean(g.elite)), document.createTextNode(g.elite ? '菁英' : FOES[g.id] ? `×${g.n}` : 'Boss'));
      x.title = foeName(g.id);
      return x;
    }));
    return d;
  }

  // 打完一波：下一站去哪 ----------------------------------------------------
  function note(id) { // 現在去這一站，有什麼好做
    const run = k.run;
    if (id === 'recruit') return `下一波有 ${run.gold + T.gold + run.rules.reduce((n, r) => n + (RULES[r].gold ?? 0), 0)} 金幣`;
    if (id === 'supply') return `現在 ${run.hearts} 顆心${run.talents.includes('ticket') ? '・第一樣免費' : ''}`;
    if (id === 'forge') return `到了就有 ${run.ore + T.forge.gift} 素材`;
    const can = Object.entries(bonuses(run.units, optOf(run))).filter(([, p]) => p.level && !p.up).map(([x]) => PACTS[x].name);
    return can.length ? `可以加強：${can.slice(0, 3).join('、')}` : '還沒有湊成的盟約';
  }
  function choose() {
    const run = k.run;
    const box = el('div', 'nextstop');
    const wave = run.waves[run.no]; // run.no 從 1 開始數，所以這就是下一波
    const line = el('div', 'ahead');
    line.append(el('b', '', '下一站去哪？'));
    if (wave) line.append(el('span', '', `第 ${run.no + 1} 波會來：`), foes(wave));
    const row = el('div', 'row');
    row.append(...run.stops.map(id => {
      const b = button('stop', undefined, () => k.next(id));
      b.dataset.stop = id;
      const words = el('span');
      words.append(el('b', '', STOPS[id].name), el('span', '', STOPS[id].text), el('small', '', note(id)));
      b.append(relicIcon(id), words);
      return b;
    }));
    box.append(line, row);
    return box;
  }
  const ask = () => k.open(true, choose());

  // 站裡面 ------------------------------------------------------------------
  let picked = 0; // 鍛造站點了誰
  let said = ''; // 做不成的原因、做成了什麼
  let twice = 0; // 熔掉要按兩次
  function deal(icon, name, text, price, act, off) { // 一筆買賣：圖、名字、說明、按鈕
    const d = el('div', 'deal');
    const words = el('div');
    words.append(el('b', '', name), ...[text].flat().filter(Boolean).map(t => (typeof t === 'string' ? el('p', '', t) : t)));
    d.append(relicIcon(icon), words);
    for (const [str, fn, no] of Array.isArray(price) ? price : [[price, act, off]]) {
      const b = button('price', str, () => done(fn));
      b.disabled = Boolean(no);
      d.append(b);
    }
    return d;
  }
  function done(fn) {
    const why = fn();
    said = typeof why === 'string' ? why : '';
    if (said) play('no');
    else play('pullSR', { big: 1 });
    k.render();
    if (typeof why === 'object' && why.made.length) return close(why); // 補牌補到升星：回去看他升星
    if (typeof why === 'object') k.settle(why);
    visit();
  }
  function close(got) {
    k.sheet.hidden = true;
    if (got?.unit) k.settle(got);
    else k.render();
  }
  function forgePage(run) {
    const order = [...onField(run), ...run.units.filter(u => u.cell == null)];
    const u = run.units.find(o => o.uid === picked) ?? order.filter(o => !o.forged).sort((a, b) => b.star - a.star)[0] ?? order[0];
    if (!u) return [el('p', '', '還沒有夥伴。先去買一個，再點左下角的「回鍛造站」')];
    picked = u.uid;
    const d = UNITS[u.id];
    const left = el('section', 'dark');
    const pals = el('div', 'pals');
    pals.append(...order.map(o => {
      const b = button(`pal in${o === u ? ' sel' : ''}`, undefined, () => {
        [picked, said, twice] = [o.uid, '', 0];
        play('click');
        visit();
      });
      b.append(face(o.id), el('span', '', UNITS[o.id].name), el('em', '', `${o.five ? '五星' : o.shine ? '閃耀' : starsOf(o.star)}${o.forged ? '・強化過' : ''}`));
      return b;
    }));
    left.append(el('h2', '', '你的夥伴'), el('small', '', '點一個，右邊選要做什麼。前面的是在場上的'), pals);
    const right = el('section', 'dark deals');
    const name = el('h2', '', `${d.name} ${starsOf(u.star)}`);
    const [now, then] = [lvOf(u), lvOf(u) + 1].map(d.text);
    const twins = run.units.filter(o => o.id === u.id && o.star === 1).length;
    const n = T.forge.melt[u.star - 1];
    right.append(name,
      deal('forge', '強化招式', u.forged ? [now, '強化過了，一個夥伴一次'] : now === then ? '他的招式不會隨星星變強' : [`招式當作多一顆星。現在：${now}`, el('p', 'got-it', `變成：${then}`)], `${T.forge.skill} 素材`, () => forge(run, u.uid), u.forged || now === then || run.ore < T.forge.skill),
      deal('recruit', `補一張${d.name}（一星）`, u.star > 2 ? '已經三星了' : twins === 2 ? '手上有 2 個一星的，補了就升星' : `手上有 ${twins} 個一星的，三個一樣的升一星`, `${T.forge.copy} 素材`, () => copy(run, u.id), u.star > 2 || run.ore < T.forge.copy),
      deal('ore', '熔掉', `${d.name}會離開，換 ${n} 個素材`, twice === u.uid ? '確定熔掉' : `換 ${n} 素材`, () => {
        if (twice !== u.uid) return (twice = u.uid), `真的要熔掉${d.name}嗎？再按一次`;
        twice = 0;
        return melt(run, u.uid);
      }));
    const two = el('div', 'book');
    two.append(left, right);
    return [two];
  }
  function pactPage(run) {
    const opt = optOf(run);
    const all = bonuses(run.units, opt);
    const list = Object.entries(all).filter(([, p]) => p.count).sort((a, b) => b[1].level - a[1].level || b[1].count - a[1].count);
    if (!list.length) return [el('p', '', '場上還沒有人。先買夥伴上場，再點左下角的「回盟約站」')];
    const grid = el('div', 'dark dealgrid');
    grid.append(...list.map(([id, p]) => {
      const r = PACTS[id];
      const next = needOf(id).find(n => p.count < n);
      const more = bonuses(run.units, { ...opt, plus: [...opt.plus, id] })[id];
      const up = bonuses(run.units, { ...opt, boosts: [...opt.boosts, id] })[id];
      return deal(id, `${r.name}　${p.count}${next ? `/${next}` : ''} 種${p.up ? '・加強過' : ''}`, [
        p.level ? `現在：${r.text(p.n)}` : `還沒湊成。湊成會：${r.text(r.n[0])}`,
        p.level && !p.up ? el('p', 'got-it', `加強後：${r.text(up.n)}`) : '',
        run.flag === id ? el('p', 'got-it', '這一波借了一面旗，多算一種') : more.level > p.level ? el('p', 'got-it', '借一面旗，這一波就湊成') : '',
      ], [
        [p.up ? '加強過了' : `加強　${T.pact.boost} 金幣`, () => boost(run, id), p.up || !p.level || run.gold < T.pact.boost],
        [`借旗　${T.pact.flag} 金幣`, () => borrow(run, id), run.flag || run.gold < T.pact.flag],
      ]);
    }));
    return [grid];
  }
  function supplyPage(run) {
    const seen = seenTo(run);
    const grid = el('div', 'dark dealgrid');
    const cost = n => (run.gratis ? '免費（補給券）' : `${n} 金幣`);
    const poor = n => !run.gratis && run.gold < n;
    grid.append(
      deal('friend', '補一顆心', `現在 ${run.hearts}／${heartMax(run)} 顆。這一站還能補 ${T.supply.heals - run.heals} 顆`, cost(T.supply.heal), () => heal(run), run.hearts >= heartMax(run) || run.heals >= T.supply.heals || poor(T.supply.heal)),
      deal('scout', '偵查', `先看第 ${run.no + 1}～${run.no + T.supply.see} 波有什麼怪，好決定要找誰`, run.scout >= run.no + T.supply.see ? '看過了' : cost(T.supply.scout), () => lookAhead(run), run.scout >= run.no + T.supply.see || poor(T.supply.scout)),
      ...Object.entries(ITEMS).map(([id, i]) => deal(id, i.name, `${i.text}。只有這一波有用`, run.items.includes(id) ? '帶著了' : cost(i.cost), () => buyItem(run, id), run.items.includes(id) || poor(i.cost))),
    );
    const out = [grid];
    if (seen > run.no) {
      const next = el('div', 'dark scouted');
      for (let n = run.no + 1; n <= seen && run.waves[n - 1]; n++) {
        const d = el('div');
        d.append(el('b', '', `第 ${n} 波`), foes(run.waves[n - 1]));
        next.append(d);
      }
      out.push(next);
    }
    return out;
  }
  function visit(fresh) {
    const run = k.run;
    if (run.stop === 'recruit') return;
    if (fresh) [picked, said, twice] = [0, '', 0];
    const head = el('div', 'camp-head');
    const purse = el('div', 'dark purse');
    const ore = run.stop === 'forge';
    purse.append(...(ore ? [relicIcon('ore')] : []), el('b', '', String(ore ? run.ore : run.gold)), document.createTextNode(ore ? '素材' : '金幣'));
    head.append(relicIcon(run.stop), el('h1', '', STOPS[run.stop].name), purse, el('p', said ? 'bad' : '', said || { forge: '素材會一直留著。弄好了再去買夥伴、擺位置，開打前都能再回來', pact: '加強過的一直到這一輪結束都有用；旗子只有這一波。開打前都能再回來', supply: '開打前都能再回來' }[run.stop]), button('go', '好了', () => close()));
    k.open(false, head, ...{ forge: forgePage, pact: pactPage, supply: supplyPage }[run.stop](run));
    k.sheet.className = 'page station';
  }

  // 天賦「立約」：開局選一種附加盟約 --------------------------------------------
  function askVow() {
    const run = k.run;
    const row = el('div', 'row');
    row.append(...run.vows.map(id => {
      const b = button('card loot', undefined, () => {
        if (!vow(run, id)) return;
        play('pullSR', { big: 1 });
        close();
        k.ask();
      });
      const who = run.pool.filter(x => UNITS[x].pacts.includes(id) && UNITS[x].tier < 3).map(x => UNITS[x].name);
      b.append(relicIcon(id), el('div', 'n', PACTS[id].name), el('p', '', PACTS[id].text(PACTS[id].n[0])), el('small', '', who.length ? `先找${who.slice(0, 3).join('、')}` : '這一輪比較晚才遇得到'));
      return b;
    }));
    k.open(true, el('h1', '', '立約：選一種盟約'), el('p', '', '這一輪一直多算一種夥伴，所以場上只要 1 種就湊成'), row);
  }
  // 其他要選的事：點兵、行囊、客座（開局的天賦）、指點（第一個閃耀）、霧象（無限模式換地圖）
  function askNext() {
    const run = k.run;
    const { kind, list, uid } = run.asks[0];
    const u = run.units.find(o => o.uid === uid);
    const far = (r, n) => run.pool.filter(x => UNITS[x].region === r && UNITS[x].tier <= n).map(x => UNITS[x].name);
    const [title, sub] = {
      troop: ['點兵：先選一個地區', '下一步從那個地區三選一，送你一個夥伴'], pack: ['行囊：帶什麼上路？', '二選一'], guest: ['客座：請誰來？', '這一輪的商店也會賣他，還沒招募到的也行'],
      aim: [`指點：${u ? UNITS[u.id].name : '他'}的大招怎麼練？`, '選了就不能改，一直到這一輪結束'], mist: [`${mapAt(run.no).name}起霧了，挑一種霧象`, '每一種都有壞處和好處，管到離開這張地圖為止'],
    }[kind];
    const row = el('div', 'row');
    const pick = id => {
      const had = run.relics.length;
      if (!answer(run, id)) return;
      play('pullSR', { big: 1 });
      close();
      if (run.relics.length > had) k.say(`行囊：${RELICS[run.relics.at(-1)].name}`, k.relicText(run.relics.at(-1)), '#ffe27a', 2600);
      k.ask();
    };
    const loot = (icon, name, text, small) => id => {
      const b = button('card loot', undefined, () => pick(id));
      b.append(relicIcon(icon), el('div', 'n', name), ...[text].flat().map(t => (typeof t === 'string' ? el('p', '', t) : t)), el('small', '', small));
      return b;
    };
    row.append(...list.map(id => ({
      troop: () => loot(id, REGIONS[id].name, PACTS[id].text(PACTS[id].n[0]), `前兩級有：${far(id, 2).join('、')}`)(id),
      pack: () => (id === 'gold' ? loot('piggy', `${T.pack} 金幣`, '第一波就能多買一個夥伴', '現在就花得到')(id) : loot('pack', '一件隨機寶物', '從你的寶箱候選池裡抽一件，這一輪都有用', '打開才知道是什麼')(id)),
      guest: () => k.card(id, () => pick(id)),
      aim: () => loot('aim', AIMS[id].name, AIMS[id].text, '')(id),
      mist: () => loot('mist', MISTS[id].name, [el('p', 'bad', `壞處：${MISTS[id].bad}`), el('p', 'got-it', `好處：${MISTS[id].good}`)], '')(id),
    })[kind]()));
    k.open(true, el('h1', '', title), el('p', '', sub), row);
  }
  return { foes, choose, ask, visit, askVow, askNext };
}
