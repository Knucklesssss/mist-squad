// 主頁和暫停選單打開的頁面：圖鑑和名單、招募、戰績、怎麼玩。只管畫面；規則在 camp.js，疊畫面和畫圖的工具由 main.js 給
import { BOSSES, ELITES, FIVE, FOES, GIFTED, IDS, KIN, KINDS, MISTS, NEW, PACTS, REGIONS, RELICS, T, UNITS, foeName, needOf, rarityOf, typeOf, ultOf } from './sim.js?v=ee528b9e';
import * as home from './camp.js?v=ee528b9e';
import { setup } from './board.js?v=ee528b9e';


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
  const inDeck = id => k.saved.deck.includes(id);
  const matesOf = p => IDS.filter(id => UNITS[id].pacts.includes(p));
  // 一個盟約要幾種、會怎樣、名單裡有誰
  function pactLine(p) {
    const d = el('p', 'pactline');
    const mine = matesOf(p).filter(inDeck);
    d.append(pactTag(p), document.createTextNode(needOf(p).map((n, i) => `${n} 種：${PACTS[p].go[i]}`).join('　')), el('small', '', mine.length ? `名單裡有${mine.slice(0, 4).map(id => UNITS[id].name).join('、')}${mine.length > 4 ? `等 ${mine.length} 個` : ''}` : '名單裡還沒有人'));
    return d;
  }

  // 圖鑑和名單 --------------------------------------------------------------
  function book(at = 'felis', tab = 'friends') {
    const pick = { friends: at, foes: 'mossball', relics: 'crown', pacts: 'nemora' };
    let side = 'skill'; // 夥伴右邊看技能還是檔案
    const have = id => home.hasFriend(k.saved, id);
    const met = id => k.saved.seen.includes(id) || k.saved.goods.includes(id);
    const TABS = { friends: '夥伴', pacts: '盟約', relics: '寶物', foes: '怪物' };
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
    function friend(id) { // 右邊：這個夥伴的全部資料，還有換名單的按鈕
      const u = UNITS[id];
      const box = el('section', 'dark info');
      const top = el('div', 'info-top');
      const words = el('div');
      words.append(el('h2', '', u.name), k.rare(rarityOf(id)), whereOf(id), tagsOf(id), el('p', '', `${u.atk ? `攻 ${u.atk}　` : ''}血 ${u.hp}${u.atk ? `　每 ${u.every} 秒打` : ''}`));
      const pic = k.drawFriend(id);
      const [waves, lit, five, passed] = k.saved.pals[id] ?? [0, 0, 0, 0];
      if (five) pic.classList.add('rainbow'); // 卡面：閃耀過是金色、五星過是彩色
      else if (lit) pic.classList.add('golden');
      top.append(pic, words);
      const tabs = el('div', 'tabs small');
      tabs.append(...[['skill', '技能'], ['tale', '檔案']].map(([x, name]) => button(side === x ? 'on' : '', name, () => { side = x; play('click'); show(); })));
      box.append(top, tabs);
      if (side === 'tale') {
        const t = k.tales[id];
        const from = !NEW.includes(id) ? (GIFTED.includes(id) ? '每個人都有' : '一開始就有') : have(id) ? '招募來的' : `招募一次有 ${pct(home.chanceOf(id))} 會來`;
        box.append(el('p', '', t.intro), el('p', 'fine', `怎麼來的：${from}`), el('p', 'fine', `一起守住 ${waves} 波`));
        box.append(el('h3', '', '故事'), waves >= home.BOND ? el('p', '', t.story) : el('p', 'locked', `再一起守住 ${home.BOND - waves} 波就看得到`));
        box.append(el('h3', '', '卡面'), el('p', lit && five ? '' : 'locked', `${lit ? '金色：拿到了' : '金色：讓他變閃耀一次'}　${five ? '彩色：拿到了' : '彩色：讓他變五星一次'}`));
        box.append(el('h3', '', '營地裡說的話'), passed ? el('p', '', `「${t.line}」`) : el('p', 'locked', '通過他的個人試煉就聽得到'));
        if (have(id) && !passed) box.append(button('price', '去他的個人試煉', () => { const how = setup('pal', { id }, home.loadout(k.saved)), old = k.kept(); if (old) k.sure('要開始試煉嗎？', [`打到第 ${old.run.no} 波的那一場會清掉，不能再接著玩。`], '清掉，開始試煉', () => k.start(how)); else k.start(how); }));
        return box;
      }
      box.append(el('h3', '', `「${u.shout}」`));
      for (const s of [1, 2, 3]) {
        const p = el('p', 'lv');
        p.append(el('b', '', '★'.repeat(s)), document.createTextNode(u.text(s)));
        box.append(p);
      }
      const p = el('p', 'lv ult');
      p.append(el('b', '', '四星'), document.createTextNode(`閃耀，多一個大招「${ultOf({ id }).name}」：${ultOf({ id }).text}`));
      const p5 = el('p', 'lv ult');
      p5.append(el('b', '', '五星'), document.createTextNode(`再選一條路：${Object.values(FIVE).map(f => f.name).join('、')}`));
      box.append(p, p5, ...u.pacts.map(pactLine));
      const mates = IDS.filter(o => o !== id && UNITS[o].tier === u.tier && have(o) && inDeck(o) !== inDeck(id));
      if (!have(id)) box.append(el('p', 'state', `還沒招募。招募一次有 ${pct(home.chanceOf(id))} 會來`));
      else if (!mates.length) box.append(el('p', 'state', inDeck(id) ? '在名單裡，每一場都會遇到' : ''));
      else {
        box.append(el('p', 'state', inDeck(id) ? '在名單裡。想換掉的話，點要換成誰：' : '沒帶著。點要換下誰，就能帶上路：'));
        const row = el('div', 'swap');
        row.append(...mates.map(o => {
          const b = button('', undefined, () => {
            if (!k.change(c => (inDeck(id) ? home.swap(c, o, id) : home.swap(c, id, o)))) return play('no');
            play('place');
            show();
          });
          b.append(face(o), el('span', '', UNITS[o].name));
          return b;
        }));
        box.append(row);
      }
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
        box.append(pic, el('h2', '', foeName(id)), kindTag(id), el('p', '', FOES[id] ? KINDS[FOES[id].kind].text : BOSSES[id].text));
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
      if (r.note) box.append(el('small', '', r.note));
      const who = el('div', 'pals small');
      who.append(...matesOf(id).map(x => {
        const b = button(`pal ${have(x) ? (inDeck(x) ? 'in' : 'out') : 'none'}`, undefined, () => { [tab, pick.friends] = ['friends', x]; play('click'); show(); });
        b.append(face(x), el('span', '', UNITS[x].name));
        return b;
      }));
      box.append(el('h3', '', `算數的夥伴（名單裡有 ${matesOf(id).filter(inDeck).length} 個）`), who);
      return box;
    }
    function show() {
      const focus = document.activeElement?.dataset?.id;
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
      if (tab === 'friends') for (const [i, n] of T.pool.entries()) {
        const all = IDS.filter(id => UNITS[id].tier === i + 1).sort((a, b) => inDeck(b) - inDeck(a) || have(b) - have(a));
        const has = all.filter(inDeck).length; // 五級的都要招募，還沒來滿就先空著
        list.append(group(`營地 ${i + 1} 級`, has < n ? `帶 ${has}／${n} 個` : `帶 ${n} 個`, all.map(id => cell(id, face(id), UNITS[id].name, have(id) ? (inDeck(id) ? 'in' : 'out') : 'none', `${UNITS[id].name}，${have(id) ? (inDeck(id) ? '在名單裡' : '沒帶著') : '還沒招募'}`))));
      } else if (tab === 'pacts') {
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
      } else list.append(group('寶物', `${Object.keys(RELICS).filter(met).length}／${Object.keys(RELICS).length}`, Object.keys(RELICS).map(id => cell(id, relicIcon(id), RELICS[id].name, `thing ${met(id) ? '' : 'out'}`))));
      const two = el('div', 'book');
      two.append(list, tab === 'friends' ? friend(pick.friends) : tab === 'pacts' ? pact(pick.pacts) : thing(pick[tab]));
      page(head('圖鑑和名單', tab === 'friends' ? `亮的是名單：一場只會遇到這 ${k.saved.deck.length} 個，每一級帶的人數固定。換了下一場生效` : tab === 'foes' ? '遇過的才會記下來' : tab === 'relics' ? '亮的是看過的' : '', tabs), two);
      if (focus) k.sheet.querySelector(`[data-id="${focus}"]`)?.focus({ preventScroll: true });
    }
    k.lay(show);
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
        const name = el('h2', '', UNITS[id].name);
        name.append(k.rare(rarityOf(id)));
        left.append(stage, ...press, name, el('p', '', !eye && !got.fresh ? `已經有了，變成 ${got.shards} 個碎片` : `${eye ? '' : '新夥伴！'}${UNITS[id].text(1)}`));
        if (lucky && odds.high) left.append(el('small', '', inDeck(id) ? '已經坐進名單，營地升到五級就遇得到他' : '名單的五級坐滿了，換掉一個才帶得走'));
        const pacts = el('div', 'pactlist'); // 招募前就看得到：他有哪些盟約、要湊幾種、名單裡有誰
        pacts.append(...UNITS[id].pacts.map(pactLine));
        left.append(pacts);
        const row = el('div', 'row');
        if (!mine && c.shards >= odds.trade) row.append(button('price', `用 ${odds.trade} 個碎片換他`, () => act(x => home.trade(x, id) && { id, fresh: true, odds })));
        else if (!mine) left.append(el('small', '', `${odds.trade} 個碎片可以直接換他，還差 ${odds.trade - c.shards} 個`));
        row.append(button('plainbtn', mine && !inDeck(id) ? '換進名單' : '看完整資料', () => book(id)));
        left.append(row);
      } else {
        const stage = el('div', 'stage');
        stage.append(relicIcon('ticket'));
        left.append(stage, ...press, el('h2', '', all ? `${NEW.length} 個新夥伴都在營地了` : `還有 ${NEW.length - c.friends.length} 個新夥伴在路上`), el('p', '', short ? '每守住一波 +1 霧晶，打贏 Boss 再 +2' : '招募到的夥伴會一直留著，每一場都能帶上路'));
      }
      const right = el('section', 'dark odds');
      right.append(el('h2', '', '會來的人和機率'), el('small', '', `重複的變成碎片（史詩以上變 ${home.PULL.high} 個），碎片可以換還沒來的，越稀有要越多`));
      for (const o of [...home.ODDS].reverse()) { // 最稀有的放前面
        const row = el('div', 'odd');
        const t = el('div', 'odd-name');
        t.append(k.rare(o), el('b', '', pct(o.rate)));
        const list = el('div', 'pals');
        list.append(...o.ids.map(id => {
          const own = c.friends.includes(id);
          const can = !own && c.shards >= o.trade;
          const d = button(`pal ${own ? 'in' : 'out'}${eye === id ? ' sel' : ''}`, undefined, () => { eye = id; play('click'); show(); });
          d.append(face(id), el('span', '', UNITS[id].name), el('em', can ? 'can' : '', own ? '有了' : can ? '用碎片換' : pct(home.chanceOf(id))));
          return d;
        }));
        row.append(t, list);
        right.append(row);
      }
      right.append(el('p', '', '點一個先看他的盟約。史詩以上都是營地五級的夥伴，來了才升得到五級；其他的跟同一級的差不多強，只是多了別的打法。'));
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
        ['買夥伴', `每一波 ${T.gold} 金幣，一個 ${T.price} 金幣，先放待機區。三個一樣的合成高一星，再送你一個。不要的賣掉拿回 1 金幣。想留的牌按右鍵，換一批也不會不見`],
        ['擺位置', '先看得到怪從哪條路來。擋路的放路上，遠攻的放高台。滑鼠指到誰，就看得到他的說明'],
        ['看他們守', `打架是自動的，沒有運氣。漏掉一隻扣 1 顆心，菁英怪扣 ${T.elite.leak} 顆，Boss 扣 ${T.bossLeak} 顆`],
        ['升級營地', '開放更多夥伴。早點升要花金幣，等久一點就免費。不升也可以，比較好湊三個一樣的。第 5 級要先招募到史詩以上的夥伴'],
        ['湊盟約', '每個夥伴有 1～3 種盟約，寫在牌的最上面。場上湊到 2 種不一樣的夥伴就有效果，地區的盟約湊到 4 種更強。左邊看得到湊到哪了'],
        ['選停靠站', '打完一波，選下一站：招募站買最多牌，鍛造站強化招式，盟約站讓一個盟約本波多算 1 種，補給站補心和偵查'],
        ['王關獎勵', `打贏 Boss：先從寶箱挑一件寶物，到下一站再花 ${T.pact.boost} 金幣強化一個湊成的盟約。兩個都持續到本場結束。寶箱會開到什麼，在營地的寶物頁自己決定`],
        ['四星和五星', `三星的夥伴用 1 顆星核，或兩個一樣的三星合在一起，會變閃耀：多一個大招，點他可以選什麼時候放。閃耀的再用 ${T.five.cost} 顆星核變五星，從${Object.values(FIVE).map(f => f.name).join('、')}選一條`],
        ['繼續守', `第 ${T.waves} 波之後每三波換一張地圖，換的時候從兩種霧象挑一種，像「${MISTS.dense.name}：${MISTS.dense.bad}，但${MISTS.dense.good}」`],
      ]) {
        const d = el('div', 'dark');
        d.append(el('b', '', name), document.createTextNode(t));
        box.append(d);
      }
      page(head('怎麼玩', `撐過 ${T.waves} 波就通關，還可以繼續守。快速鍵：1～5 買牌，右鍵留牌，R 換一批，E 升營地，Esc 暫停`), box);
    });
  }
  return { head, page, book, recruit, records, how };
}
