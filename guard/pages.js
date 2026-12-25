// 主頁和暫停選單打開的頁面：本場招募池和圖鑑、招募、戰績、怎麼玩。只管畫面；規則在 camp.js，疊畫面和畫圖的工具由 main.js 給
import { CUT, BOSSES, ELITES, FIVE, FOES, GIFTED, IDS, KIN, KINDS, NEW, PACTS, RARITY, REGIONS, RELICS, T, UNITS, foeName, needOf, oddsAt, rarityOf, tierName, typeOf, ultOf } from './sim.js?v=6257fa20';
import * as home from './camp.js?v=6257fa20';
import { setup } from './board.js?v=6257fa20';


export function makePages(k) {
  const { el, button, face, relicIcon, tagsOf, pactTag, whereOf, kindTag, relicText, play } = k;
  const pct = n => `${Math.round(n * 1000) / 10}%`;
  const purse = (icon, n, name) => {
    const d = el('div', 'dark purse');
    d.append(relicIcon(icon), el('b', '', String(n)), document.createTextNode(name));
    return d;
  };
  // 每一頁最上面：回去、標題、手上有多少霧晶、一句說明
  function head(title, note, ...more) {
    const d = el('div', 'camp-head');
    d.append(button('go back', '回去', k.unlay), el('h1', '', title), purse('dust', k.saved.dust, '霧晶'), ...more);
    if (note) d.append(el('p', '', note));
    return d;
  }
  function page(...nodes) {
    k.open(false, ...nodes);
    k.sheet.className = 'page';
  }
  let ahead = false; // 從出擊準備打開的：看的是下一場的招募池，可以改
  const playing = () => (ahead ? null : k.run); // 玩到一半看的是這一場的招募池，不能改
  const inDeck = id => (playing()?.pool ?? k.saved.deck).includes(id);
  const isCore = id => (playing()?.picks ?? k.saved.core).includes(id);
  const due = id => { const no = T.coreAt[UNITS[id].tier - 1]; return no > 1 ? `最晚第 ${no} 波` : '第 1 波就來'; }; // 核心夥伴什麼時候一定來
  const share = p => `${Math.round(p < 1 ? p * 10 : p) / (p < 1 ? 10 : 1)}%`;
  // 第 no 波四種稀有度各幾 %，用那一種的顏色寫。ids 是招募池
  const oddsLine = (ids, no) => oddsAt(ids, no).map((p, i) => {
    const s = el('span', p ? '' : 'nil', `${tierName(i + 1)} ${share(p)}`);
    s.style.color = RARITY[i].color;
    return s;
  });
  // 每一波的機率：一波一根柱子，指著（手機點）哪一波，上面就寫那一波的數字
  function chances(ids, no, act = () => {}) {
    const box = el('div', 'chances'), say = el('p', 'say'), row = el('div', 'bars'), end = T.odds.length;
    const tell = n => {
      say.replaceChildren(el('b', '', `第 ${n} 波`), ...oddsLine(ids, n));
      [...row.children].forEach((b, i) => b.classList.toggle('on', i === n - 1));
      act(n);
    };
    row.append(...T.odds.map((_, i) => {
      const b = button('', undefined, () => tell(i + 1));
      b.append(...oddsAt(ids, i + 1).map((p, k) => {
        const part = el('i');
        part.style.background = RARITY[k].color;
        part.style.flexGrow = p;
        return p ? part : '';
      }), el('small', '', `${i + 1}${i + 1 === end ? '+' : ''}`));
      b.setAttribute('aria-label', `第 ${i + 1} 波：${oddsLine(ids, i + 1).map(s => s.textContent).join('、')}`);
      b.addEventListener('pointerenter', () => tell(i + 1));
      return b;
    }));
    tell(Math.min(no, end));
    box.append(say, row);
    return box;
  }
  // 五星的三種效果：進化的畫面和圖鑑共用。now 是正在用的那種，foot(n, way) 給每一張下面要放的東西
  function ways(id, now, foot) {
    const box = el('div', 'ways');
    box.append(...FIVE[id].map((w, i) => {
      const d = el('div', `way${now === i + 1 ? ' on' : ''}`), name = el('b', '', w.name);
      name.append(el('em', '', `${w.kind}型`));
      d.append(name, el('p', '', w.text), ...foot(i + 1, w));
      return d;
    }));
    return box;
  }
  const topStar = id => (FIVE[id] ? '・可進化五星' : '・最高閃耀四星');
  let waveAt = 1; // 招募池頁的圖正在看第幾波
  const drop = (name, value, options, act) => { // 下拉選單：用瀏覽器原本的
    const s = el('select');
    s.append(...options);
    s.value = value;
    s.dataset.id = name;
    s.setAttribute('aria-label', name);
    s.addEventListener('change', () => { play('click'); act(s.value); });
    return s;
  };
  // 換一組招募池預設：招募池頁和出擊準備共用
  let theme = ''; // 剛選了哪個盟約：夥伴還少的時候，好幾種排出來會一模一樣
  function presets(done) {
    const c = k.saved, open = home.passed(c, 1);
    const at = c.plans.findIndex((_, i) => home.samePlan(c, i));
    const now = at >= 0 ? `p${at}` : theme && home.isTheme(c, theme) ? theme : home.even(c) ? 'even' : '';
    const more = el('optgroup');
    more.label = open ? '盟約推薦' : '盟約推薦（盟約試煉 I 通關解鎖）';
    more.disabled = !open;
    more.append(...Object.keys(PACTS).map(id => new Option(`${PACTS[id].name}多一點`, id)));
    return drop('招募池預設', now, [...(now ? [] : [new Option('自己排的（還沒存）', '')]), new Option('均衡推薦', 'even'), ...c.plans.map((p, i) => new Option(p.name, `p${i}`)), more], v => {
      theme = v in PACTS ? v : '';
      k.change(x => (v === 'even' ? home.useEven(x) : /^p\d$/.test(v) ? home.usePlan(x, Number(v[1])) : home.useTheme(x, v)));
      done();
    });
  }
  const matesOf = p => IDS.filter(id => UNITS[id].pacts.includes(p));
  // 一個盟約要幾種、會怎樣、招募池裡有誰
  function pactLine(p) {
    const d = el('p', 'pactline');
    const mine = matesOf(p).filter(inDeck);
    d.append(pactTag(p), document.createTextNode(needOf(p).map((n, i) => `${n} 種：${PACTS[p].go[i]}`).join('　')), el('small', '', mine.length ? `招募池裡有${mine.slice(0, 4).map(id => UNITS[id].name).join('、')}${mine.length > 4 ? `等 ${mine.length} 名` : ''}` : '招募池裡還沒有人'));
    return d;
  }

  function waiting(what, need, str, again) { // 看的時候才載的東西（k[what]）：先說一聲，載好了、人還在這一頁才重畫
    const p = el('p', 'fine', str);
    need().then(() => k[what] && p.isConnected && again());
    return p;
  }
  const demoOf = (id, again) => k.demo?.show(id) ?? waiting('demo', k.needDemo, '正在準備示範……', again);

  // 本場招募池和圖鑑 ----------------------------------------------------------
  let side = 'demo'; // 夥伴右邊看示範、技能還是檔案。下次打開還是看同一種
  const ROLES = { road: ['擋路的', u => u.spot === 'road'], wall: ['擋路的，擋 2 隻以上', u => u.spot === 'road' && u.block > 1], high: ['高台的', u => u.spot === 'high'], far: ['高台的，射程遠', u => u.spot === 'high' && u.range > 3] };
  function book(at = 'felis', tab = 'friends', back) {
    ahead = Boolean(back);
    const pick = { friends: at, foes: 'mossball', relics: 'crown', pacts: 'nemora' };
    const sift = { pact: '', role: '', rare: '' }; // 篩選：空的就是全部
    let said = '', typed = ''; // 加不進去的原因、正在取的預設名字
    const have = id => home.hasFriend(k.saved, id);
    const met = id => k.saved.seen.includes(id) || k.saved.goods.includes(id);
    const TABS = { friends: '招募池', pacts: '盟約', relics: '寶物', foes: '怪物' };
    function cell(id, img, name, cls, title) {
      const b = button(`pal ${cls}${pick[tab] === id ? ' sel' : ''}`, undefined, () => {
        pick[tab] = id;
        play('click');
        show();
      });
      b.dataset.id = id;
      b.append(img, el('span', '', name));
      b.setAttribute('aria-label', title ?? name);
      return b;
    }
    function group(name, small, list) {
      const d = el('div', 'tier');
      const t = el('div', 'tier-name');
      t.append(el('b', '', name), el('small', '', small));
      const row = el('div', 'pals');
      row.append(...list);
      d.append(t, row);
      return d;
    }
    const fits = id => {
      const u = UNITS[id];
      return (!sift.pact || u.pacts.includes(sift.pact)) && (!sift.role || ROLES[sift.role][1](u)) && (!sift.rare || rarityOf(id).name === sift.rare);
    };
    const edit = (id, fn, why) => { // 加入、移出、設核心：只改這一張，清單不重排、不捲動
      const was = inDeck(id);
      said = k.change(c => fn(c, id)) ? '' : why;
      play(said ? 'no' : was && !inDeck(id) ? 'sell' : 'place');
      pick.friends = id;
      show();
    };
    const put = id => edit(id, home.toggle, `已經 ${T.deck.max} 名了，先移出一名再加`);
    function chosen(id) { // 一張夥伴卡：點頭像看資料，下面那條加入或移出
      const [on, mine] = [inDeck(id), have(id)];
      const d = el('div', `pal member ${on ? 'in' : mine ? 'out' : 'none'}${pick.friends === id ? ' sel' : ''}`);
      const look = button('', undefined, () => { pick.friends = id; said = ''; play('click'); show(); });
      look.dataset.id = id;
      look.append(face(id), el('span', '', UNITS[id].name));
      look.setAttribute('aria-label', `${UNITS[id].name}：${on ? '已加入本場招募池' : mine ? '未加入本場招募池' : '還沒招募'}${isCore(id) ? '，核心夥伴' : ''}`);
      const b = button('put', on ? '✓ 已選' : !mine ? '未招募' : playing() ? '沒帶' : '＋ 加入', () => put(id));
      b.dataset.id = `put-${id}`;
      b.disabled = Boolean(playing()) || !mine;
      b.setAttribute('aria-label', `${on ? '移出' : '加入'}${UNITS[id].name}`);
      d.append(look, b);
      if (isCore(id)) d.append(el('i', 'star', '★'));
      return d;
    }
    function roster() { // 左邊：這一場可能招募到誰。卡片照稀有度和固定的順序排，選了也不會動
      const c = k.saved, now = playing();
      const deck = now?.pool ?? c.deck, core = now?.picks ?? c.core;
      const box = el('section', 'dark poolbox');
      const counts = el('div', 'counts');
      const warn = said || (now ? '' : home.warns(c)[0]);
      counts.append(el('b', deck.length < T.deck.least ? 'low' : '', `已選 ${deck.length}／${T.deck.max} 名`), el('b', '', `核心夥伴 ${core.length}／${T.deck.core} 名`), el('p', warn ? 'bad' : '', warn || (now ? '這一場的招募池，開始之後不能改。回營地可以改下一場的' : '點頭像看資料，點下面那條加入或移出。同一種帶越多越常來')));
      const filters = el('div', 'sift');
      const one = (key, name, list) => drop(name, sift[key], [new Option(`全部${name.replace('戰鬥', '')}`, ''), ...list.map(([v, t]) => new Option(t, v))], v => { sift[key] = v; show(); });
      filters.append(
        one('pact', '盟約', Object.keys(PACTS).map(id => [id, PACTS[id].name])),
        one('role', '戰鬥定位', Object.entries(ROLES).map(([id, [name]]) => [id, name])), one('rare', '稀有度', [...new Set(IDS.map(id => rarityOf(id).name))].map(n => [n, n])),
      );
      const clear = button('undo', '清除篩選', () => { Object.keys(sift).forEach(x => (sift[x] = '')); play('click'); show(); });
      clear.disabled = !Object.values(sift).some(Boolean);
      filters.append(clear);
      const top = el('div', 'pooltop');
      top.append(counts, filters, chances(deck, now ? now.no : waveAt, n => { if (!now) waveAt = n; }));
      box.append(top);
      const [from, to] = [1, T.odds.length].map(no => oddsAt(deck, no).map(share));
      T.pool.forEach((_, i) => {
        const all = IDS.filter(id => UNITS[id].tier === i + 1), n = all.filter(inDeck).length, shown = all.filter(fits);
        const when = !n ? (all.some(have) ? '沒有選\n不會出現' : '還沒\n招募到人') : `第 1 波 ${from[i]}\n第 ${T.odds.length} 波 ${to[i]}`, most = T.most[i - 1];
        const row = group(tierName(i + 1), `${i + 1 === T.pool.length ? '可進化五星\n' : ''}${n} 名${n > most ? `，算 ${most} 名` : ''}\n${when}`, shown.length ? shown.map(chosen) : [el('p', 'fine', '沒有符合的夥伴')]);
        row.classList.toggle('empty', !n);
        row.style.setProperty('--c', RARITY[i].color);
        box.append(row);
      });
      if (now) return box;
      const bar = el('div', 'presets');
      const name = el('input');
      Object.assign(name, { value: typed, maxLength: 8, placeholder: '取名，像「燃燒盟約」' });
      name.dataset.id = 'name';
      name.setAttribute('aria-label', '預設的名字');
      const at = c.plans.findIndex((_, i) => home.samePlan(c, i));
      const save = button('price', '', () => {
        said = k.change(x => home.savePlan(x, typed)) ? '' : `最多存 ${home.PLANS} 組，先刪掉一組`;
        play(said ? 'no' : 'place');
        if (!said) typed = '';
        show();
      });
      const word = () => (save.textContent = c.plans.some(p => p.name === typed.trim()) ? '蓋掉同名的' : '存成預設');
      word();
      name.addEventListener('input', () => { typed = name.value; word(); });
      name.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) save.click(); });
      bar.append(el('b', '', '預設'), presets(() => { said = ''; show(); }), name, save, el('small', '', '核心夥伴、天賦、大型專精一起存'));
      if (at >= 0) bar.append(button('undo', '刪掉這組', () => k.sure(`要刪掉預設「${c.plans[at].name}」嗎？`, ['只刪掉這組預設，現在的招募池不會變。'], '刪掉', () => { k.change(x => home.dropPlan(x, at)); k.unlay(); show(); })));
      box.append(bar);
      return box;
    }
    function mine(id) { // 這個夥伴在不在招募池、是不是核心，還有兩顆按鈕
      const d = el('div', 'mine');
      const [on, core] = [inDeck(id), isCore(id)];
      if (!have(id) && !on) return d.append(el('p', 'state off', `還沒招募。招募一次有 ${pct(home.chanceOf(id))} 會來`)), d;
      d.append(el('p', `state${on ? '' : ' off'}`, on ? '已加入本場招募池' : '未加入本場招募池'));
      if (playing()) return core && d.append(el('small', '', k.run.must.includes(id) ? `核心夥伴：${due(id)}，保證出現一次` : '核心夥伴：已經出現過了')), d;
      const row = el('div', 'row');
      const a = button(on ? 'undo' : 'price', on ? '移出招募池' : '加入招募池', () => put(id));
      const full = !core && k.saved.core.length >= T.deck.core;
      const b = button(core ? 'undo' : 'price', core ? '取消核心夥伴' : full ? `核心夥伴已經 ${T.deck.core} 名` : '★ 設為核心夥伴', () => edit(id, home.star, ''));
      b.disabled = !on || full;
      a.dataset.id = 'put';
      b.dataset.id = 'star';
      row.append(a, b);
      d.append(row, el('small', core ? 'got-it' : '', `核心夥伴：保證出現在一次招募選項中（${due(id)}）`));
      return d;
    }
    function friend(id) { // 右邊：這個夥伴的全部資料
      const u = UNITS[id];
      const box = el('section', 'dark info');
      const top = el('div', 'info-top');
      const words = el('div');
      words.append(el('h2', '', u.name), k.rare(rarityOf(id), topStar(id)), whereOf(id), tagsOf(id), el('p', '', `${u.atk ? `攻 ${u.atk}　` : ''}血 ${u.hp}${u.atk ? `　每 ${u.every} 秒打` : ''}`));
      const pic = k.drawFriend(id, 110, 104);
      const [waves, lit, five, passed] = k.saved.pals[id] ?? [0, 0, 0, 0];
      if (five) pic.classList.add('rainbow'); // 卡面：閃耀過是金色、五星過是彩色
      else if (lit) pic.classList.add('golden');
      top.append(pic, words);
      const tabs = el('div', 'tabs small');
      tabs.append(...[['demo', '示範'], ['skill', '技能'], ['tale', '檔案']].map(([x, name]) => button(side === x ? 'on' : '', name, () => { side = x; play('click'); show(); })));
      box.append(top, mine(id), tabs);
      if (side === 'demo') return box.append(demoOf(id, show)), box;
      if (side === 'tale' && !k.tales) return box.append(waiting('tales', k.needTales, '正在翻檔案……', show)), box;
      if (side === 'tale') {
        const t = k.tales[id];
        const from = !NEW.includes(id) ? (GIFTED.includes(id) ? '每個人都有' : '一開始就有') : have(id) ? '招募來的' : `招募一次有 ${pct(home.chanceOf(id))} 會來`;
        box.append(el('p', '', t.intro), el('p', 'fine', `怎麼來的：${from}`), el('p', 'fine', `一起守住 ${waves} 波`));
        box.append(el('h3', '', '故事'), waves >= home.BOND ? el('p', '', t.story) : el('p', 'locked', `再一起守住 ${home.BOND - waves} 波就看得到`));
        box.append(el('h3', '', '卡面'), el('p', lit && five ? '' : 'locked', `${lit ? '金色：拿到了' : '金色：讓他變閃耀一次'}${five ? '　彩色：拿到了' : FIVE[id] ? '　彩色：讓他變五星一次' : ''}`));
        box.append(el('h3', '', '營地裡說的話'), passed ? el('p', '', `「${t.line}」`) : el('p', 'locked', '通過他的個人試煉就聽得到'));
        if (have(id) && !passed) box.append(button('price', '去他的個人試煉', () => k.go(setup('pal', { id }, home.loadout(k.saved)))));
        return box;
      }
      box.append(el('h3', '', `「${u.shout}」`));
      for (const s of [1, 2, 3]) {
        const p = el('p', 'lv');
        p.append(el('b', '', '★'.repeat(s)), document.createTextNode(u.text(s)));
        box.append(p);
      }
      if (FIVE[id]) box.append(el('p', 'fine', `上場打仗就會升星：守住 ${T.train[0]} 波升 ★★，再 ${T.train[1]} 波升 ★★★`));
      const p = el('p', 'lv ult');
      p.append(el('b', '', '四星'), document.createTextNode(`閃耀，多一個大招「${ultOf({ id }).name}」：${ultOf({ id }).text}`));
      box.append(p);
      if (FIVE[id]) {
        const now = (k.run ?? k.saved).ways[id], p5 = el('p', 'lv ult'); // 打到一半看，是這一場用的那種
        p5.append(el('b', '', '五星'), document.createTextNode(`再用 ${T.five.cost} 顆星核進化：攻擊和血 +${FIVE[id][0].n * 100}%，從三種效果選一種${now ? '' : '。進化過一次，就能在這裡免費換'}`));
        box.append(p5, ways(id, now, n => (!now ? [] : now === n ? [el('span', 'have-it', '用著')] : k.run ? [] : [button('price', '換成這個（下一場生效）', () => { k.change(c => home.setWay(c, id, n)); play('place'); show(); })])));
      }
      box.append(...u.pacts.map(pactLine));
      return box;
    }
    function thing(id) { // 右邊：怪物、菁英怪、寶物
      const box = el('section', 'dark info');
      const known = met(id) || RELICS[id]; // 寶物沒看過也查得到，才能先想好要買哪個、怎麼搭
      const pic = el('div', 'info-pic');
      if (!known) box.append(el('h2', '', '？？？'), el('p', '', '還沒遇過'));
      else if (RELICS[id]) {
        const c = k.saved, [pacts, who] = home.FITS[id] ?? [[], []];
        pic.append(relicIcon(id));
        box.append(pic, el('h2', '', RELICS[id].name), k.rare(rarityOf(id), `・${typeOf(id)}`), el('p', '', relicText(id)));
        box.append(el('h3', '', '從哪裡來'), el('p', '', `${home.inPool(c, id) ? '在寶箱候選池裡：打贏 Boss 的寶箱會開到' : c.out.includes(id) ? '你把它移出寶箱候選池了：寶箱不會開到。在營地的寶物頁可以加回來' : `在營地的寶物頁用 ${RELICS[id].cost} 霧晶解鎖，之後打贏 Boss 的寶箱就會開到`}${c.met[id]?.length ? `；看過它的地方：第 ${c.met[id].join('、')} 波` : ''}`));
        box.append(el('h3', '', '跟誰搭'));
        if (pacts.length || who.length) {
          const tags = el('div', 'tags');
          tags.append(...pacts.map(p => pactTag(p)));
          const faces = el('div', 'faces');
          faces.append(...who.map(x => { const f = face(x); f.title = UNITS[x].name; return f; }));
          box.append(tags, faces, el('small', '', who.map(x => UNITS[x].name).join('、')));
        } else box.append(el('p', '', '什麼隊伍都用得上'));
        box.append(el('p', 'state', c.best[id] ? `帶著它最遠守到第 ${c.best[id]} 波` : '還沒帶著它守過'));
      } else if (ELITES[id]) {
        pic.append(face('mossball', true));
        box.append(pic, el('h2', '', `菁英怪：${ELITES[id].name}`), el('p', '', ELITES[id].text), el('small', '', `戴著王冠，血是一般的 ${T.elite.hp} 倍，漏掉扣 ${T.elite.leak} 顆心。打贏多給 ${T.elite.gold} 金幣和 1 霧晶`));
      } else {
        pic.append(face(id));
        box.append(pic, el('h2', '', foeName(id)), kindTag(id), el('p', '', FOES[id] ? KINDS[FOES[id].kind].text : BOSSES[id].text), ...(BOSSES[id] ? [el('p', 'got-it', CUT)] : []));
        if (KIN[id]) box.append(el('small', '', `同族的夥伴：${UNITS[KIN[id]].name}`));
      }
      return box;
    }
    function pact(id) { // 右邊：盟約要誰、湊幾種、湊成過嗎
      const r = PACTS[id], best = k.saved.pacts[id] ?? 0;
      const box = el('section', 'dark info');
      const pic = el('div', 'info-pic');
      pic.append(relicIcon(id));
      box.append(pic, el('h2', '', `${r.name}（${REGIONS[id] ? '核心盟約' : '附加盟約'}）`), ...needOf(id).map((n, i) => {
        const p = el('p', `lv${best > i ? ' got-it' : ''}`);
        p.append(el('b', '', `${n} 種`), document.createTextNode(`${r.text(r.n[i])}${best > i ? '（湊成過）' : ''}`));
        return p;
      }));
      if (r.art) {
        const p = el('p', `lv${best > 1 ? ' got-it' : ''}`);
        p.append(el('b', '', '絕技'), document.createTextNode(`湊滿 4 種，一波自動放一次「${r.art.name}」：${r.art.text}`));
        box.append(p);
      }
      if (r.note) box.append(el('small', '', r.note));
      const who = el('div', 'pals small');
      who.append(...matesOf(id).map(x => {
        const b = button(`pal ${have(x) ? (inDeck(x) ? 'in' : 'out') : 'none'}`, undefined, () => { [tab, pick.friends] = ['friends', x]; play('click'); show(); });
        b.append(face(x), el('span', '', UNITS[x].name));
        return b;
      }));
      box.append(el('h3', '', `算數的夥伴（招募池裡有 ${matesOf(id).filter(inDeck).length} 名）`), who);
      return box;
    }
    function show() {
      const focus = document.activeElement?.dataset?.id;
      const far = tab === 'friends' && [...k.sheet.querySelectorAll('.pooled, .pooled .info')].map(x => x.scrollTop);
      const tabs = el('div', 'tabs');
      tabs.append(...Object.entries(TABS).map(([id, name]) => {
        const b = button(tab === id ? 'on' : '', name, () => {
          tab = id;
          play('click');
          show();
        });
        b.setAttribute('aria-pressed', String(tab === id));
        return b;
      }));
      const list = el('div', 'list');
      const quiet = id => (met(id) ? '' : 'none');
      if (tab === 'pacts') {
        const of = ids => ids.map(id => cell(id, relicIcon(id), PACTS[id].name, `thing ${k.saved.pacts[id] ? '' : 'out'}`, `${PACTS[id].name}，${k.saved.pacts[id] ? '湊成過' : '還沒湊成過'}`));
        const sides = Object.keys(PACTS).filter(id => !REGIONS[id]);
        list.append(group('核心盟約', '同一個地區', of(Object.keys(REGIONS))), group('附加盟約', '同一種打法', of(sides)));
        const seen = el('section', 'dark');
        seen.append(el('h2', '', `湊成過 ${Object.keys(k.saved.pacts).length}／${Object.keys(PACTS).length} 種`), el('p', '', '亮的是湊成過的。場上湊到幾種「不一樣」的夥伴才算，兩個一樣的只算一種'));
        list.append(seen);
      } else if (tab === 'foes') {
        const of = ids => ids.map(id => cell(id, face(id), met(id) ? foeName(id) : '？', quiet(id)));
        list.append(group('小怪', `${Object.keys(FOES).filter(met).length}／${Object.keys(FOES).length}`, of(Object.keys(FOES))), group('Boss', '每一區一隻', of(Object.keys(BOSSES))),
          group('菁英怪', '戴王冠', Object.keys(ELITES).map(id => cell(id, face('mossball', true), met(id) ? ELITES[id].name : '？', quiet(id)))));
      } else if (tab === 'relics') list.append(group('寶物', `${Object.keys(RELICS).filter(met).length}／${Object.keys(RELICS).length}`, Object.keys(RELICS).map(id => cell(id, relicIcon(id), RELICS[id].name, `thing ${met(id) ? '' : 'out'}`))));
      const two = el('div', `book${tab === 'friends' ? ' pooled' : ''}`);
      if (tab === 'friends') two.append(roster(), friend(pick.friends));
      else two.append(list, tab === 'pacts' ? pact(pick.pacts) : thing(pick[tab]));
      page(head(tab === 'friends' ? '本場招募池' : '圖鑑', tab === 'friends' ? '選擇這場遊戲可能招募到的夥伴；核心夥伴會保證出現在一次招募選項中。' : tab === 'foes' ? '遇過的才會記下來' : tab === 'relics' ? '亮的是看過的' : '', tabs), two);
      if (far) k.sheet.querySelectorAll('.pooled, .pooled .info').forEach((x, i) => (x.scrollTop = far[i] ?? 0));
      if (focus) k.sheet.querySelector(`[data-id="${focus}"]`)?.focus({ preventScroll: true });
    }
    k.lay(show, back);
  }

  // 招募 --------------------------------------------------------------------
  function recruit() {
    let got = null, eye = null; // eye：點了誰，先看他的盟約
    const act = (fn, name) => {
      let made = null;
      const ok = k.change(c => {
        made = fn(c);
        return Boolean(made);
      });
      if (!ok) return play('no');
      got = made === true ? got : made;
      eye = null;
      play(name ?? (made.odds.high ? 'pullSSR' : made.odds === home.ODDS[0] ? 'pullR' : 'pullSR'), { big: 1.2 });
      let medals = [];
      k.change(c => (medals = home.checkMedals(c)).length > 0);
      k.cheer(medals);
      show();
    };
    function show() {
      const c = k.saved;
      const cost = home.pullCost(c);
      const all = c.friends.length === NEW.length;
      const left = el('section', 'dark draw');
      const short = all ? 0 : Math.max(0, cost - c.dust); // 還差幾霧晶。寫在按鈕上，不另外多一行，不然最下面的按鈕會被擠出畫面
      const b = button('go', all ? '全部到齊了' : `招募一次　${short ? `還差 ${short} 霧晶` : cost ? `${cost} 霧晶` : '免費'}`, () => act(home.pull)); // 固定在圖的下面，連抽的時候不會跑掉
      b.disabled = all || short > 0;
      const sure = home.sureIn(c);
      const press = [b, ...(sure ? [el('p', 'sure', sure === 1 ? '這一次一定來一個還沒有的史詩以上' : `再抽 ${sure} 次以內，一定來一個還沒有的史詩以上`)] : [])];
      if (got || eye) {
        const id = eye ?? got.id;
        const odds = home.oddsOf(id), mine = c.friends.includes(id), lucky = !eye && got.fresh, only = odds === home.ODDS.at(-1);
        const stage = el('div', `stage${lucky ? ' fresh' : ''}${lucky && odds.high ? ' high' : ''}${lucky && only ? ' only' : ''}`);
        stage.style.setProperty('--c', only ? '#ffd76a' : odds.color); // 唯一的顏色是一整條彩虹，底色先用金色
        stage.append(k.drawFriend(id));
        const live = eye && demoOf(id, show); // 點名單上的人：圖換成示範，開關和技能寫在下面
        const name = el('h2', '', UNITS[id].name);
        name.append(k.rare(rarityOf(id), topStar(id)));
        const about = el('div', 'about'); // 字太多只捲這一塊：圖、招募、最下面的按鈕都不會動
        about.append(name, live || el('p', '', got.fresh ? `新夥伴！${UNITS[id].text(1)}` : `已經有了，變成 ${got.shards} 個碎片`));
        if (lucky) about.append(el('small', '', inDeck(id) ? '已加入本場招募池，下一場就可能遇到他' : '還沒加入本場招募池，按下面的按鈕去加'));
        const pacts = el('div', 'pactlist'); // 招募前就看得到：他有哪些盟約、要湊幾種、招募池裡有誰
        pacts.append(...UNITS[id].pacts.map(pactLine));
        about.append(pacts);
        const row = el('div', 'row');
        if (!mine) {
          const less = odds.trade - c.shards, b = button('price', less > 0 ? `${odds.trade} 碎片換他，差 ${less}` : `用 ${odds.trade} 個碎片換他`, () => act(x => home.trade(x, id) && { id, fresh: true, odds }));
          b.disabled = less > 0;
          row.append(b);
        }
        if (!eye) row.append(button('plainbtn', '看他怎麼打', () => { eye = id; play('click'); show(); }));
        row.append(button('plainbtn', mine && !inDeck(id) ? '去招募池加入' : '看完整資料', () => book(id)));
        left.append(live && k.demo ? k.demo.screen : stage, ...press, about, row);
      } else {
        const stage = el('div', 'stage');
        stage.append(relicIcon('ticket'));
        left.append(stage, ...press, el('h2', '', all ? `${NEW.length} 個新夥伴都在營地了` : `還有 ${NEW.length - c.friends.length} 個新夥伴在路上`), el('p', '', short ? '每守住一波 +1 霧晶，打贏 Boss 再 +2' : '招募到的夥伴會一直留著，隨時能放進招募池'));
      }
      const right = el('section', 'dark odds');
      right.append(el('h2', '', '會來的人和機率'), el('small', '', `重複的變成碎片（史詩以上變 ${home.PULL.high} 個），碎片可以換還沒來的，越稀有要越多。寫著 5★ 的可以進化成五星，其他最高四星`));
      for (const o of [...home.ODDS].reverse()) { // 最稀有的放前面
        const row = el('div', 'odd');
        const t = el('div', 'odd-name');
        t.append(k.rare(o), el('b', '', pct(o.rate)));
        const list = el('div', 'pals');
        list.append(...o.ids.map(id => {
          const own = c.friends.includes(id);
          const can = !own && c.shards >= o.trade;
          const d = button(`pal ${own ? 'in' : 'out'}${eye === id ? ' sel' : ''}`, undefined, () => { eye = id; play('click'); show(); });
          if (o.high) d.append(el('i', 'top5', '5★')); // 可以進化五星
          d.append(face(id), el('span', '', UNITS[id].name), el('em', can ? 'can' : '', own ? '有了' : can ? '用碎片換' : pct(home.chanceOf(id))));
          return d;
        }));
        row.append(t, list);
        right.append(row);
      }
      right.append(el('p', '', '點一個看他怎麼打、有哪些盟約。放進招募池，下一場就可能遇到；史詩以上越後面越常來，其他的跟同稀有度的差不多強，只是多了別的打法。'));
      const two = el('div', 'book gacha');
      two.append(left, right);
      page(head('招募', '', purse('shard', c.shards, '碎片')), two);
    }
    k.lay(show);
  }

  // 戰績和成就 ----------------------------------------------------------------
  function records() {
    k.lay(() => {
      const c = k.saved;
      const nums = el('div', 'nums');
      for (const [n, name] of [[c.total.best ? `第 ${c.total.best} 波` : '－', '最遠'], [c.total.runs, '玩了幾場'], [c.total.wins, '通關'], [c.total.waves, '守住幾波'], [c.total.bosses, '打贏 Boss'], [c.total.elites, '打贏菁英怪'], [c.total.shines, '變閃耀']]) {
        const d = el('div');
        d.append(el('b', '', String(n)), document.createTextNode(name));
        nums.append(d);
      }
      const medals = el('section', 'dark');
      const grid = el('div', 'medals');
      grid.append(...Object.entries(home.MEDALS).map(([id, m]) => {
        const done = c.medals.includes(id);
        const now = Math.min(m.need, m.now(c));
        const d = el('div', `medal${done ? ' done' : ''}`);
        const words = el('div');
        const name = el('b', '', m.name);
        name.append(el('small', '', done ? `拿到 ${m.dust} 霧晶` : `${now}／${m.need}　給 ${m.dust} 霧晶`));
        words.append(name, el('p', '', m.text));
        const bar = el('u');
        bar.style.setProperty('--k', now / m.need);
        words.append(bar);
        d.append(relicIcon('medal'), words);
        return d;
      }));
      medals.append(el('h2', '', '成就'), el('small', '', `${c.medals.length}／${Object.keys(home.MEDALS).length}，達成就直接給霧晶`), grid);
      const log = el('section', 'dark log');
      log.append(el('h2', '', '最近幾場'));
      if (!c.log.length) log.append(el('p', '', '還沒有。打完一場，用過的隊伍會記在這裡'));
      for (const e of c.log) {
        const d = el('div', `past${e.won ? ' done' : ''}`);
        const when = new Date(e.at);
        const top = el('div');
        top.append(el('b', '', `第 ${e.no} 波${e.won ? '・通關' : ''}`), ...(e.mode ? [el('span', 'fact', e.mode)] : []), el('small', '', `${when.getMonth() + 1}/${when.getDate()}・${e.min} 分`), ...e.perks.map(id => pactTag(id)));
        const team = el('div', 'team');
        team.append(...e.team.map(u => {
          const x = el('div', u.shine ? 'shine' : '');
          x.append(face(u.id), el('span', '', u.star > 1 ? '★'.repeat(u.five ? 5 : u.shine ? 4 : u.star) : ''));
          x.title = UNITS[u.id].name;
          return x;
        }));
        d.append(top, team);
        log.append(d);
      }
      const two = el('div', 'book past-book');
      two.append(medals, log);
      page(head('戰績和成就'), nums, two);
    });
  }

  function how() {
    k.lay(() => {
      const box = el('div', 'how');
      for (const [name, t] of [
        ['買夥伴', `每一波 ${T.gold} 金幣，一個 ${T.price} 金幣，先放待機區。三個一樣的合成高一星，再送你一個。史詩以上的上場打仗就會升星：守住 ${T.train[0]} 波升二星，再 ${T.train[1]} 波升三星。不要的賣掉拿回 1 金幣。想留的牌按右鍵，換一批也不會不見`],
        ['每場走不同的路', `四段路各有兩張地圖，每場各抽一張。最上面那排滑鼠移過去（手機點一下），看得到地圖和怪。撐過第 ${T.waves} 波還能繼續守：每三波換一張地圖，從兩種霧象挑一種`],
        ['隊長等級', `守住一波 ${home.LEVEL.wave} 點經驗、打贏 Boss ${home.LEVEL.boss} 點、通關 ${home.LEVEL.win} 點，挑戰也算。升級送 ${home.LEVEL.dust} 霧晶，前 ${home.OPENS.trial.lv} 級一樣一樣開放新的東西。等級不會讓夥伴變強，也不會擋住夥伴`],
        ['出擊準備', '出發前看招募池、封鎖一種怪。盟約試煉有三階，條件自己挑，越難霧晶越多', 'prep'],
        ['擺位置，看他們守', `先看得到怪從哪條路來。擋路的放路上，遠攻的放高台，打架是自動的。漏掉一隻扣 1 顆心，菁英怪扣 ${T.elite.leak} 顆，Boss 扣 ${T.bossLeak} 顆`],
        ['頭目出招', `頭目出招前會站著準備 ${T.cast.time} 秒，地上亮出打得到的範圍。停住或推開牠就能打斷，牠還會露出弱點。「控制」的夥伴會自己去打斷，每人 ${T.cast.rest} 秒一次。被打斷過一次，牠會有防備（頭上有記號）：下一次打不斷，要靠擋和補血`],
        ['衝鋒和護盾', `第 ${T.ram.since} 波起，有的快跑怪會衝過來撞人：用擋得住 2 隻以上的夥伴接，牠會自己撞暈。第 ${T.link.since} 波起，有的厚血怪會用護盾連著旁邊的怪：先停住、推開或打倒帶盾的`],
        ['看說明', '打架的時候，滑鼠移到（手機點一下）夥伴、怪和上面的頭目，就看得到他們身上有什麼、會做什麼'],
        ['越來越稀有', '越稀有的夥伴一開始越少，每一波多一點，機率寫在金幣下面。打贏 Boss，下一批一定有一張：第一隻給稀有、第二隻給罕見、之後都給史詩以上'],
        ['湊盟約', '牌的最上面是盟約。場上湊到 2 種不一樣的夥伴就有效果；同一個地區湊滿 4 種，快守不住時全隊會放絕技，一波一次。左邊看得到還差幾種'],
        ['選停靠站', '打完一波，選下一站：招募站買最多牌，鍛造站強化招式，盟約站讓一個盟約本波多算 1 種，補給站補心和偵查'],
        ['加碼', `沒有 Boss 的波，開打前可以多引 1～${T.bet.hp.length} 隻強怪，一隻比一隻硬。這一波全部擋住：每隻給 ${T.bet.gold} 金幣，每 ${T.bet.chest} 隻開一個寶箱`],
        ['王關獎勵', `打贏 Boss：先從寶箱挑一件寶物，到下一站再花 ${T.pact.boost} 金幣強化一個地區的絕技，每一波多放一次。兩個都持續到本場結束。寶箱會開到什麼，在營地的寶物頁自己決定`],
        ['四星和五星', `每隻 Boss 給 1 顆星核。三星的用 1 顆，或兩個一樣的三星合在一起，變閃耀：多一個大招，點他可以選什麼時候放。史詩以上再用 ${T.five.cost} 顆星核變五星，從自己的三種效果選一種`],
        ['永久天賦', '在營地用霧晶升級，每一場都有效，隨時能全部退回來。通過盟約試煉會送大型專精，一場帶一個。每日挑戰和約戰不算', 'camp'],
      ].filter(([, , id]) => !id || home.isOpen(k.saved, id))) { // 還沒開放的先不講
        const d = el('div', 'dark');
        d.append(el('b', '', name), document.createTextNode(t));
        box.append(d);
      }
      page(head('怎麼玩', `撐過 ${T.waves} 波就通關，還可以繼續守。快速鍵：1～5 買牌，右鍵留牌，R 換一批，Esc 暫停`), box);
    });
  }
  return { head, page, drop, ways, presets, book, recruit, records, how, oddsLine, chances };
}
