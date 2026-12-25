// 停靠站的畫面：打完選下一站、王關獎勵、鍛造／盟約／補給站裡做的事、開局立約。只管畫面，規則在 sim.js，工具由 main.js 給
import { AIMS, FOES, ITEMS, MISTS, PACTS, REGIONS, RELICS, RULES, STOPS, T, UNITS, answer, bonuses, boost, borrow, buyItem, copy, foeName, forge, heal, heartMax, prizeName, lookAhead, mapNow, lvOf, melt, needOf, onField, optOf, seenTo, tierOf, vow } from './sim.js?v=6257fa20';

const starsOf = n => '★'.repeat(n);
const bare = run => bonuses(run.units, { ...optOf(run), plus: run.vow ? [run.vow] : [] }); // 還沒算本波增員的盟約
export function makeStops(k) {
  const { el, button, face, relicIcon, play } = k;

  function foes(wave) { // 一波有哪些怪
    const sum = new Map();
    for (const g of wave.groups) {
      const key = [g.id, g.elite, g.hunt, g.bet].join();
      const s = sum.get(key) ?? { ...g, n: 0 };
      s.n += g.n;
      sum.set(key, s);
    }
    const d = el('div', 'foes');
    d.append(...[...sum.values()].map(g => {
      const x = el('span', g.elite ? 'elite' : FOES[g.id] ? '' : 'boss');
      x.append(face(g.id, Boolean(g.elite)), document.createTextNode(g.bet ? '加碼' : g.hunt ? '追擊' : g.elite ? '菁英' : FOES[g.id] ? `×${g.n}` : 'Boss'));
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
    const can = Object.entries(bare(run)).filter(([x, p]) => needOf(x).includes(p.count + 1)).map(([x]) => PACTS[x].name);
    return can.length ? `+1 就啟動：${can.slice(0, 3).join('、')}` : '現在沒有只差 1 種的盟約';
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
    box.append(line, ...(run.wave.boss || run.hunted ? [el('div', 'prize-note', `${run.wave.boss ? '打贏 Boss 了：到站後先領王關獎勵' : '打贏追擊的菁英怪了：到站後先領追擊獎勵'}，可以花 ${T.pact.boost} 金幣強化一個絕技`)] : []), row);
    return box;
  }
  const ask = () => k.open(true, choose());

  // 站裡面 ------------------------------------------------------------------
  let picked = 0; // 鍛造站點了誰
  let said = ''; // 做不成的原因、做成了什麼
  let twice = 0; // 熔掉要按兩次
  let redraw = () => visit(); // 做完一筆買賣，重畫現在這一頁
  function deal(icon, name, text, price, act, off) { // 一筆買賣：圖、名字、說明、按鈕。已經做過的，按鈕換成一行字
    const d = el('div', 'deal');
    const words = el('div');
    words.append(el('b', '', name), ...[text].flat().filter(Boolean).map(t => (typeof t === 'string' ? el('p', '', t) : t)));
    const b = act ? button('price', price, () => done(act)) : el('span', 'have-it', price);
    if (act) b.disabled = Boolean(off);
    d.append(relicIcon(icon), words, b);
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
    redraw();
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
  function block(title, tag, text, list) { // 一塊：標題、效果多久、說明、一排買賣
    const box = el('section', 'dark wide');
    const grid = el('div', 'tasks');
    grid.append(...list);
    box.append(el('h2', '', title), el('span', 'lasts', tag), el('p', '', text), grid);
    return box;
  }
  function pactPage(run) { // 盟約增員：先看得到人數會變多少、會不會啟動
    const rows = Object.entries(bare(run)).filter(([id, p]) => (run.flag ? id === run.flag : p.count)).map(([id, p]) => {
      const need = needOf(id), next = need.find(n => p.count < n), wakes = p.count + 1 === next;
      return { id, p, next, wakes, max: need.at(-1), then: bonuses(run.units, { ...optOf(run), plus: [run.vow, id].filter(Boolean) })[id] };
    }).sort((a, b) => b.wakes - a.wakes || Boolean(b.next) - Boolean(a.next) || b.p.count - a.p.count);
    if (!rows.length) return [el('p', '', '場上還沒有人。先買夥伴上場，再點左下角的「回盟約站」')];
    return [block('盟約增員｜本波盟約人數 +1', '本波生效', '選擇一個盟約，本波計算人數 +1。若達到啟動門檻，立即啟動該盟約；下一波重置。只多算人數，場上不會多一個夥伴。', rows.map(({ id, p, next, wakes, max, then }) => {
      const r = PACTS[id];
      const effect = `本波啟動「${r.name}」${next > 2 ? ` ${next} 種的` : ''}效果`;
      return deal(id, next ? `${r.name}：${p.count}／${next} → ${p.count + 1}／${next}` : `${r.name}：${p.count}／${max}`, [
        !next ? '人數已經夠了，不用增員' : wakes ? el('p', 'got-it', effect) : `${p.level ? `已經啟動了；${next} 種的效果` : '離啟動'}還差 ${next - p.count} 種，+1 還不夠`,
        wakes ? r.text(then.n) : '',
      ], run.flag ? '本波已增員' : next ? `增員　${T.pact.flag} 金幣` : '已滿', run.flag || !next ? null : () => borrow(run, id), run.gold < T.pact.flag);
    }))];
  }
  // 王關獎勵：打贏 Boss 後的那一波，花金幣讓一個地區的絕技每波多放一次。到站先看這一頁，略過了，開打前還能從左下角回來
  function prize(fresh) {
    const run = k.run;
    redraw = () => prize();
    if (fresh) said = '';
    const list = Object.entries(bonuses(run.units, optOf(run))).filter(([id, p]) => REGIONS[id] && p.count).sort((a, b) => b[1].count - a[1].count);
    const poor = run.gold < T.pact.boost, ready = list.filter(([, p]) => p.level), open = ready.some(([, p]) => p.up < T.art.most);
    const can = run.prize && !poor && open;
    const why = !run.prize ? `選好了。下次打贏 Boss${run.hard.includes('chase') ? '或追擊的菁英怪' : ''}，可以再強化一次` : !ready.length ? '場上先湊到 2 種同一個地區的夥伴，才能選' : !open ? '現在的絕技都強化到頂了，可以先略過' : poor ? `金幣不夠：要 ${T.pact.boost} 金幣，現在有 ${run.gold}。可以先略過` : `花 ${T.pact.boost} 金幣選一個，或先略過`;
    const go = button(can ? 'plainbtn' : 'go', run.prize ? '略過' : '繼續', () => {
      close();
      k.ask();
    });
    const rows = list.map(([id, p]) => {
      const { name, text } = REGIONS[id].art, top = p.up >= T.art.most;
      return deal(id, `${name}　${PACTS[id].name} ${p.count} 種`, [text, el('p', p.level > 1 ? 'got-it' : '', `${p.level > 1 ? '' : `還差 ${4 - p.count} 種才會放。`}一波放 ${1 + p.up} 次${top || !run.prize ? '' : ` → ${2 + p.up} 次`}`)], top ? '強化到頂了' : p.level ? `強化　${T.pact.boost} 金幣` : '先湊到 2 種', top || !p.level ? null : () => boost(run, id), !run.prize || poor);
    });
    k.open(false, top('medal', prizeName(run), run.gold, '金幣', `${why}${run.prize ? '。開打前都能再回來' : ''}`, go), block('強化絕技', '本場生效', '同一個地區湊滿 4 種，全隊每一波會放一次絕技。強化一次，就多放一次。', rows));
    k.sheet.className = 'page station';
  }
  function supplyPage(run) {
    const seen = seenTo(run);
    const grid = el('div', 'dark dealgrid');
    const cost = n => (run.gratis ? '免費（補給券）' : `${n} 金幣`);
    const poor = n => !run.gratis && run.gold < n;
    grid.append(
      deal('friend', '補一顆心', `現在 ${run.hearts}／${heartMax(run)} 顆。這一站還能補 ${T.supply.heals - run.heals} 顆`, cost(T.supply.heal), () => heal(run), run.hearts >= heartMax(run) || run.heals >= T.supply.heals || poor(T.supply.heal)),
      deal('scout', '偵查', `先看第 ${run.no + 1}～${run.no + T.supply.see} 波有什麼怪，好決定要找誰`, run.scout >= run.no + T.supply.see ? '看過了' : cost(T.supply.scout), () => lookAhead(run), run.scout >= run.no + T.supply.see || poor(T.supply.scout)),
      ...Object.entries(ITEMS).map(([id, i]) => deal(id, i.name, `${i.text}。只有本波有用`, run.items.includes(id) ? '帶著了' : cost(i.cost), () => buyItem(run, id), run.items.includes(id) || poor(i.cost))),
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
  function top(icon, name, n, unit, text, go) { // 最上面一排：圖、名字、還有多少錢、說明（做不成的原因）、離開
    const head = el('div', 'camp-head');
    const purse = el('div', 'dark purse');
    purse.append(...(unit === '素材' ? [relicIcon('ore')] : []), el('b', '', String(n)), document.createTextNode(unit));
    head.append(relicIcon(icon), el('h1', '', name), purse, el('p', said ? 'bad' : '', said || text), go);
    return head;
  }
  function visit(fresh) {
    const run = k.run;
    if (run.stop === 'recruit') return;
    redraw = () => visit();
    if (fresh) [picked, said, twice] = [0, '', 0];
    const ore = run.stop === 'forge';
    k.open(false, top(run.stop, STOPS[run.stop].name, ore ? run.ore : run.gold, ore ? '素材' : '金幣', `${ore ? '素材會一直留著。弄好了再去買夥伴、擺位置，' : ''}開打前都能再回來`, button('go', '好了', () => close())), ...{ forge: forgePage, pact: pactPage, supply: supplyPage }[run.stop](run));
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
      const who = run.pool.filter(x => UNITS[x].pacts.includes(id)).sort((a, b) => UNITS[a].tier - UNITS[b].tier).map(x => UNITS[x].name);
      b.append(relicIcon(id), el('div', 'n', PACTS[id].name), el('p', '', PACTS[id].text(PACTS[id].n[0])), el('small', '', who.length ? `先找${who.slice(0, 3).join('、')}` : '招募池裡沒有這種夥伴'));
      return b;
    }));
    k.open(true, el('h1', '', '立約：選一種盟約'), el('p', '', '本場一直多算一種夥伴，所以場上只要 1 種就湊成'), row);
  }
  // 其他要選的事：點兵、行囊、客座（開局的天賦）、指點（第一個閃耀）、霧象（無限模式換地圖）
  function askNext() {
    const run = k.run;
    const { kind, list, uid } = run.asks[0];
    const u = run.units.find(o => o.uid === uid);
    const from = r => tierOf(run, 1).filter(x => UNITS[x].region === r).map(x => UNITS[x].name).join('、');
    const [title, sub] = {
      troop: ['點兵：先選一個地區', '下一步從那個地區三選一，送你一個夥伴'], pack: ['行囊：帶什麼上路？', '二選一'], guest: ['客座：請誰來？', '本場的商店也會賣他，還沒招募到的也行'],
      aim: [`指點：${u ? UNITS[u.id].name : '他'}的大招怎麼練？`, '選了就不能改，一直到本場結束'], mist: [`${mapNow(run).name}起霧了，挑一種霧象`, '每一種都有壞處和好處，管到離開這張地圖為止'],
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
      troop: () => loot(id, REGIONS[id].name, PACTS[id].text(PACTS[id].n[0]), `會來的有：${from(id)}`)(id),
      pack: () => (id === 'gold' ? loot('piggy', `${T.pack} 金幣`, '第一波就能多買一個夥伴', '現在就花得到')(id) : loot('pack', '一件隨機寶物', '從你的寶箱候選池裡抽一件，本場生效', '打開才知道是什麼')(id)),
      guest: () => k.card(id, () => pick(id)),
      aim: () => loot('aim', AIMS[id].name, AIMS[id].text, '')(id),
      mist: () => loot('mist', MISTS[id].name, [el('p', 'bad', `壞處：${MISTS[id].bad}`), el('p', 'got-it', `好處：${MISTS[id].good}`)], '')(id),
    })[kind]()));
    k.open(true, el('h1', '', title), el('p', '', sub), row);
  }
  return { foes, choose, ask, visit, prize, askVow, askNext };
}
