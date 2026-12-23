// 主頁和暫停選單打開的頁面：圖鑑和名單、招募、戰績、怎麼玩。只管畫面；規則在 camp.js，疊畫面和畫圖的工具由 main.js 給
import { BOSSES, ELITES, FOES, KIN, KINDS, NEW, PACTS, RELICS, T, ULTS, UNITS, foeName, ultOf } from './sim.js';
import * as home from './camp.js';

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

  // 圖鑑和名單 --------------------------------------------------------------
  function book(at = 'felis', tab = 'friends') {
    const pick = { friends: at, foes: 'mossball', relics: 'crown' };
    const have = id => home.hasFriend(k.saved, id);
    const met = id => k.saved.seen.includes(id) || k.saved.goods.includes(id);
    const TABS = { friends: '夥伴', foes: '怪物', relics: '寶物' };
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
      words.append(el('h2', '', u.name), whereOf(id), tagsOf(id), el('p', '', `${u.atk ? `攻 ${u.atk}　` : ''}血 ${u.hp}${u.atk ? `　每 ${u.every} 秒打` : ''}`));
      top.append(k.drawFriend(id), words);
      box.append(top, el('h3', '', `「${u.shout}」`));
      for (const s of [1, 2, 3]) {
        const p = el('p', 'lv');
        p.append(el('b', '', '★'.repeat(s)), document.createTextNode(u.text(s)));
        box.append(p);
      }
      const p = el('p', 'lv ult');
      p.append(el('b', '', '閃耀'), document.createTextNode(`${ULTS[id] ? '專屬大招' : '大招'}「${ultOf({ id }).name}」：${ultOf({ id }).text}`));
      box.append(p);
      const mates = home.BASE.concat(NEW).filter(o => o !== id && UNITS[o].tier === u.tier && have(o) && inDeck(o) !== inDeck(id));
      if (!have(id)) box.append(el('p', 'state', `還沒招募。招募一次有 ${pct(home.chanceOf(id))} 會來`));
      else if (!mates.length) box.append(el('p', 'state', inDeck(id) ? '在名單裡，每一輪都會遇到' : ''));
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
      const known = met(id);
      const pic = el('div', 'info-pic');
      if (!known) box.append(el('h2', '', '？？？'), el('p', '', RELICS[id] ? (RELICS[id].cost ? '在營地的商店買了，才會出現在 Boss 的寶箱裡' : '打贏 Boss，寶箱裡看到就會記下來') : '還沒遇過'));
      else if (RELICS[id]) {
        pic.append(relicIcon(id));
        box.append(pic, el('h2', '', RELICS[id].name), el('p', '', relicText(id)));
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
        const all = [...home.BASE, ...NEW].filter(id => UNITS[id].tier === i + 1).sort((a, b) => inDeck(b) - inDeck(a) || have(b) - have(a));
        list.append(group(`營地 ${i + 1} 級`, `帶 ${n} 個`, all.map(id => cell(id, face(id), UNITS[id].name, have(id) ? (inDeck(id) ? 'in' : 'out') : 'none', `${UNITS[id].name}，${have(id) ? (inDeck(id) ? '在名單裡' : '沒帶著') : '還沒招募'}`))));
      } else if (tab === 'foes') {
        const of = ids => ids.map(id => cell(id, face(id), met(id) ? foeName(id) : '？', quiet(id)));
        list.append(group('小怪', `${Object.keys(FOES).filter(met).length}／${Object.keys(FOES).length}`, of(Object.keys(FOES))), group('Boss', '每一區一隻', of(Object.keys(BOSSES))),
          group('菁英怪', '戴王冠', Object.keys(ELITES).map(id => cell(id, face('mossball', true), met(id) ? ELITES[id].name : '？', quiet(id)))));
      } else list.append(group('寶物', `${Object.keys(RELICS).filter(met).length}／${Object.keys(RELICS).length}`, Object.keys(RELICS).map(id => cell(id, relicIcon(id), met(id) ? RELICS[id].name : '？', `thing ${quiet(id)}`))));
      const two = el('div', 'book');
      two.append(list, tab === 'friends' ? friend(pick.friends) : thing(pick[tab]));
      page(head('圖鑑和名單', tab === 'friends' ? '亮的是名單：一輪只會遇到這 20 個，每一級帶的人數固定。換了下一輪開始有用' : '遇過、看過的才會記下來', tabs), two);
      if (focus) k.sheet.querySelector(`[data-id="${focus}"]`)?.focus({ preventScroll: true });
    }
    k.lay(show);
  }

  // 招募 --------------------------------------------------------------------
  function recruit() {
    let got = null;
    const act = (fn, name) => {
      let made = null;
      const ok = k.change(c => {
        made = fn(c);
        return Boolean(made);
      });
      if (!ok) return play('no');
      got = made === true ? got : made;
      play(name ?? (made.odds === home.ODDS[2] ? 'pullSSR' : made.odds === home.ODDS[1] ? 'pullSR' : 'pullR'), { big: 1.2 });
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
      if (got) {
        const stage = el('div', `stage${got.fresh ? ' fresh' : ''}`);
        stage.style.setProperty('--c', got.odds.color);
        stage.append(k.drawFriend(got.id));
        left.append(stage, el('h2', '', UNITS[got.id].name), el('p', '', got.fresh ? `新夥伴！${UNITS[got.id].text(1)}` : '已經有了，變成 1 個碎片'));
        if (got.fresh) left.append(button('plainbtn', inDeck(got.id) ? '看看名單' : '換進名單', () => book(got.id)));
      } else {
        const stage = el('div', 'stage');
        stage.append(relicIcon('ticket'));
        left.append(stage, el('h2', '', `還有 ${NEW.length - c.friends.length} 個新夥伴在路上`), el('p', '', '招募到的夥伴會一直留著，之後每一輪都能帶上路'));
      }
      const b = button('go', all ? '全部到齊了' : cost ? `招募一次　${cost} 霧晶` : '招募一次　免費', () => act(home.pull));
      b.disabled = all || c.dust < cost;
      left.append(b);
      if (!all && c.dust < cost) left.append(el('small', '', `還差 ${cost - c.dust} 霧晶。每守住一波 +1，打贏 Boss 再 +2`));
      const right = el('section', 'dark odds');
      right.append(el('h2', '', '會來的人和機率'), el('small', '', `重複的變成碎片，${home.PULL.trade} 個碎片可以自己挑一個還沒來的`));
      for (const o of home.ODDS) {
        const row = el('div', 'odd');
        row.style.setProperty('--c', o.color);
        const t = el('div', 'tier-name');
        t.append(el('b', '', o.name), el('small', '', pct(o.rate)));
        const list = el('div', 'pals');
        list.append(...o.ids.map(id => {
          const own = c.friends.includes(id);
          const can = !own && c.shards >= home.PULL.trade;
          const d = button(`pal ${own ? 'in' : 'out'}`, undefined, () => (can ? act(x => home.trade(x, id) && { id, fresh: true, odds: home.oddsOf(id) }) : book(id)));
          d.append(face(id), el('span', '', UNITS[id].name), el('em', can ? 'can' : '', own ? '有了' : can ? '用碎片換' : pct(home.chanceOf(id))));
          return d;
        }));
        row.append(t, list);
        right.append(row);
      }
      right.append(el('p', '', '原本的 20 個夥伴一開始就有，不用招募。新夥伴跟同一級的舊夥伴差不多強，只是多了別的打法。'));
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
      for (const [n, name] of [[c.total.best ? `第 ${c.total.best} 波` : '－', '最遠'], [c.total.runs, '玩了幾輪'], [c.total.wins, '通關'], [c.total.waves, '守住幾波'], [c.total.bosses, '打贏 Boss'], [c.total.elites, '打贏菁英怪'], [c.total.shines, '變閃耀']]) {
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
      log.append(el('h2', '', '最近幾輪'));
      if (!c.log.length) log.append(el('p', '', '還沒有。打完一輪，用過的隊伍會記在這裡'));
      for (const e of c.log) {
        const d = el('div', `past${e.won ? ' done' : ''}`);
        const when = new Date(e.at);
        const top = el('div');
        top.append(el('b', '', `第 ${e.no} 波${e.won ? '・通關' : ''}`), el('small', '', `${when.getMonth() + 1}/${when.getDate()}・${e.min} 分`), ...e.perks.map(id => pactTag(id)));
        const team = el('div', 'team');
        team.append(...e.team.map(u => {
          const x = el('div', u.shine ? 'shine' : '');
          x.append(face(u.id), el('span', '', u.star > 1 ? '★'.repeat(u.star) : ''));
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
        ['買夥伴', `每一波 ${T.gold} 金幣，一個 ${T.price} 金幣，先放待機區。三個一樣的合成高一星，再送你一個。不要的賣掉拿回 1 金幣`],
        ['擺位置', '先看得到怪從哪條路來。擋路的放路上，遠攻的放高台。滑鼠指到誰，就看得到他的說明'],
        ['看他們守', `打架是自動的，沒有運氣。漏掉一隻扣 1 顆心，菁英怪扣 ${T.elite.leak} 顆，Boss 扣 ${T.bossLeak} 顆`],
        ['升級營地', '開放更多夥伴。早點升要花金幣，等久一點就免費。不升也可以，比較好湊三個一樣的'],
        ['湊盟約', '每個夥伴有 1～3 種盟約，寫在牌的最上面。場上湊到 2 種不一樣的夥伴就有效果，地區的盟約湊到 4 種更強。左邊看得到湊到哪了'],
        ['選停靠站', '打完一波，選下一站：招募站買最多牌，鍛造站強化招式，盟約站加強盟約，補給站補心和偵查'],
        ['變閃耀', '三星的夥伴用 1 顆星核，或兩個一樣的三星合在一起，會變閃耀，多一個大招。腳下粉紅色的條滿了就放，點他可以選什麼時候放'],
      ]) {
        const d = el('div', 'dark');
        d.append(el('b', '', name), document.createTextNode(t));
        box.append(d);
      }
      page(head('怎麼玩', `撐過 ${T.waves} 波就通關，還可以繼續守。快速鍵：1～5 買牌，R 換一批，E 升營地，Esc 暫停`), box);
    });
  }
  return { head, page, book, recruit, records, how };
}
