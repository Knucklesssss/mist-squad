// 挑戰板的畫面：今天（委託＋每日挑戰）、盟約試煉、約戰、營地試煉、個人試煉、頭目練習。規則在 board.js，工具由 main.js 給
import { BOSSES, IDS, RULES, T, UNITS } from './sim.js?v=eff1b26a';
import * as home from './camp.js?v=eff1b26a';
import { QUEST, TRIAL, TRIALS, dailyRules, decode, encode, questsOf, reach, rosterOf, seedOf, setup, today, versus } from './board.js?v=eff1b26a';

export function makeBoard(k) {
  const { el, button, face, relicIcon, play } = k;
  const day = () => (k.saved.day.d === today() ? k.saved.day : { d: today(), n: [0, 0, 0], best: 0 });
  const brief = () => { const d = day(); return `今天的委託 ${questsOf(d.d).filter((q, i) => d.n[i] >= q.need).length}／3・${home.isOpen(k.saved, 'pact') ? '盟約試煉、' : ''}每日挑戰、約戰`; };
  const own = () => home.loadout(k.saved);
  const ruleTags = rules => { const d = el('div', 'rules'); d.append(...rules.map(id => el('span', 'fact', `${RULES[id].name}：${RULES[id].text}`))); return d; };

  const { go } = k; // 打到一半的那一場會清掉：開始之前先問一次
  // 同樣的條件再來一次：從這一輪自己記的東西組回來
  const again = run => setup(run.mode.kind, { id: run.mode.id, seed: run.mode.seed, rules: run.rules, rival: run.mode.rival, d: Number(run.mode.id) }, own());

  // 約戰和每日挑戰打完：給代碼、跟對方比
  const line = (name, track, cls) => {
    const d = el('div', `trackline ${cls}`);
    const dots = el('span');
    dots.append(...track.slice(0, 20).map(n => el('i', n > 0 ? (n >= 8 ? 'full' : n >= 4 ? 'half' : 'low') : 'out', String(n))));
    d.append(el('b', '', name), dots, el('small', '', `守住 ${reach(track)} 波`));
    return d;
  };
  function result(run) {
    const m = run.mode;
    if (!['daily', 'duel'].includes(m.kind)) return null;
    const box = el('section', 'dark duel');
    if (m.rival) {
      const won = versus(run.track, m.rival);
      box.append(el('h2', '', won > 0 ? '你贏了！' : won < 0 ? '這次是對方贏' : '平手！'));
    } else box.append(el('h2', '', '換朋友試試'));
    box.append(el('small', '', '格子裡是每一波打完剩幾顆心'), line('你', run.track, 'me'));
    if (m.rival) box.append(line('對方', m.rival, 'you'));
    const code = encode({ seed: m.seed, rules: run.rules, track: run.track });
    const field = el('input');
    Object.assign(field, { readOnly: true, value: code, className: 'code' });
    field.setAttribute('aria-label', '約戰代碼');
    const copy = button('price', '複製代碼', async () => {
      field.select();
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = '複製好了';
      } catch { copy.textContent = '已選取，按 Ctrl+C'; } // 瀏覽器不准就讓他自己複製
      play('click');
    });
    const row = el('div', 'coderow');
    row.append(field, copy);
    box.append(el('small', '', '把代碼傳給朋友：他會遇到同樣的怪、同樣的招募池，打完就能比'), row);
    return box;
  }

  function show(tab = 'today') {
    let rules = [], pal = Object.keys(k.saved.pals).find(id => !k.saved.pals[id][3]) ?? 'felis', typed = '', said = '';
    const ALL = { today: ['今天', now], pact: ['盟約試煉', pact, 'pact'], duel: ['約戰', duel], trial: ['營地試煉', trials, 'trial'], pal: ['個人試煉', pals, 'trial'], boss: ['頭目練習', bosses, 'trial'] };
    const TABS = Object.fromEntries(Object.entries(ALL).filter(([, t]) => !t[2] || home.isOpen(k.saved, t[2]))); // 隊長等級還沒到的先不出現
    const next = ['pact', 'trial'].filter(id => !home.isOpen(k.saved, id)).map(id => home.OPENS[id])[0];
    const card = (icon, name, nodes, foot, done) => {
      const d = el('div', `task${done ? ' done' : ''}`);
      const words = el('div');
      words.append(el('b', '', name), ...nodes.filter(Boolean).map(t => (typeof t === 'string' ? el('p', '', t) : t)));
      d.append(typeof icon === 'string' ? relicIcon(icon) : icon, words, foot);
      return d;
    };
    const play1 = (str, how) => button('price', str, () => go(how));

    function now() {
      const d = day();
      const left = el('section', 'dark');
      left.append(el('h2', '', '今天的委託'), el('small', '', `平常玩就會累積，挑戰也算。做完一個 ${QUEST} 霧晶，明天換新的`));
      questsOf(d.d).forEach((q, i) => {
        const done = d.n[i] >= q.need;
        const bar = el('u');
        bar.style.setProperty('--k', d.n[i] / q.need);
        left.append(card('board', q.text, [bar], el('span', 'have-it', done ? '完成' : `${d.n[i]}／${q.need}`), done));
      });
      const right = el('section', 'dark');
      const seed = seedOf(d.d);
      const faces = el('div', 'faces');
      faces.append(...rosterOf(seed).map(id => { const f = face(id); f.title = UNITS[id].name; return f; }));
      right.append(el('h2', '', '每日挑戰'), el('p', '', '今天每個人遇到的怪和招募池都一樣，不帶天賦和自己的寶物。打完會給一組代碼，貼給朋友比誰守得久'), ruleTags(dailyRules(d.d)), el('small', '', '今天的招募池'), faces, el('p', 'state', d.best ? `今天最遠：第 ${d.best} 波` : '今天還沒玩'), button('go', '開始每日挑戰', () => go(setup('daily', { d: d.d }))));
      return [left, right];
    }
    function duel() {
      const left = el('section', 'dark');
      const field = el('input', 'code');
      Object.assign(field, { value: typed, placeholder: '貼上朋友給的代碼（MIST-…）', maxLength: 600, spellcheck: false });
      field.setAttribute('aria-label', '朋友給的代碼');
      field.addEventListener('input', () => { typed = field.value; });
      const read = decode(typed);
      const info = el('div');
      if (read) info.append(line('對方', read.rival, 'you'), ruleTags(read.rules), button('go', '接受約戰', () => go(setup('duel', read))));
      left.append(el('h2', '', '接受約戰'), el('p', '', '不用帳號、不用同時在線：你們打的是同一組怪、同一個招募池'), field, button('price', '看看這組代碼', () => {
        said = decode(typed) ? '' : '這組代碼看不懂，請整串複製再貼一次';
        play(said ? 'no' : 'click');
        draw();
      }), said ? el('p', 'bad', said) : '', info);
      const right = el('section', 'dark');
      right.append(el('h2', '', '發起約戰'), el('p', '', '先打一場，打完會有一組代碼。想加條件的話先點起來：'), picker(), button('go', '開始', () => go(setup('duel', { seed: Math.floor(Math.random() * 2 ** 31), rules }))));
      return [left, right];
    }
    const picker = () => {
      const d = el('div', 'picker');
      d.append(...Object.entries(RULES).map(([id, r]) => {
        const on = rules.includes(id);
        const b = button(on ? 'on' : '', undefined, () => { rules = on ? rules.filter(x => x !== id) : [...rules, id]; play('click'); draw(); });
        b.dataset.key = id;
        b.setAttribute('aria-pressed', String(on));
        b.append(el('b', '', r.name), el('span', '', r.text), el('em', '', `${r.n} 點`));
        return b;
      }));
      return d;
    };
    function trials() {
      const box = el('section', 'dark wide');
      const grid = el('div', 'tasks');
      grid.append(...Object.entries(TRIALS).map(([id, t]) => {
        const done = k.saved.trials.includes(id);
        return card(done ? 'medal' : 'board', t.name, [t.text, ruleTags(t.rules), el('small', 'got-it', done ? `拿到了：${t.gift}` : `第一次通過：${TRIAL.first} 霧晶和${t.gift}`)], play1(done ? '再挑戰一次' : '挑戰', setup('trial', { id }, own())), done);
      }));
      box.append(el('h2', '', '營地試煉'), el('small', '', `用自己的招募池和天賦，守住 ${T.waves} 波就算通過。之後每次再通過 ${TRIAL.again} 霧晶`), grid);
      return [box];
    }
    function pact() { // 高難度：敵人有新的打法，條件自己挑。真正的選單在出擊準備
      const box = el('section', 'dark wide'), best = k.saved.total.deal, looks = el('div', 'rules');
      looks.append(...Object.entries(home.LOOKS).flatMap(([, l]) => Object.values(l.items)).filter(x => x.deal).sort((a, b) => a.deal - b.deal).map(x => el('span', `fact${best >= x.deal ? ' has' : ''}`, `${x.deal} 點：${x.name}${best >= x.deal ? ' ✓' : ''}`)));
      box.append(el('h2', '', '盟約試煉'), el('small', '', `敵人會有新的打法，條件自己挑。守住 ${T.waves} 波就通關，選得越多，霧晶越多；沒通關也照守住幾波給一點`), k.prep.tiers(tier => k.prep.show(tier)),
        el('p', 'state', best ? `通關過最難的一次：${best} 點` : '還沒通關過'), el('small', '', '一次通關幾點以上，另外送外觀和稱號：'), looks);
      return [box];
    }
    function pals() {
      const left = el('section', 'dark');
      const list = el('div', 'pals small');
      list.append(...IDS.filter(id => home.hasFriend(k.saved, id)).map(id => {
        const b = button(`pal ${k.saved.pals[id]?.[3] ? 'in' : 'out'}${pal === id ? ' sel' : ''}`, undefined, () => { pal = id; play('click'); draw(); });
        b.dataset.key = id;
        b.append(face(id), el('span', '', UNITS[id].name), el('em', '', k.saved.pals[id]?.[3] ? '通過了' : ''));
        return b;
      }));
      left.append(el('h2', '', '個人試煉'), el('small', '', '選一個夥伴當主角：一開始就送你，要一直在場上，守住 6 波就過關'), list);
      const right = el('section', 'dark info');
      const done = k.saved.pals[pal]?.[3];
      right.append(k.drawFriend(pal), el('h2', '', UNITS[pal].name), el('p', '', `「${UNITS[pal].shout}」${UNITS[pal].text(1)}`), el('p', 'state', done ? `他在營地會說：「${k.tales?.[pal].line ?? '……'}」` : `第一次過關：${TRIAL.pal} 霧晶，他會在主頁的營地跟你說話`), button('go', done ? '再試一次' : '開始', () => go(setup('pal', { id: pal }, own()))));
      return [left, right];
    }
    function bosses() {
      const box = el('section', 'dark wide');
      const grid = el('div', 'tasks');
      grid.append(...Object.entries(BOSSES).map(([id, b]) => {
        const met = k.saved.seen.includes(id), r = k.saved.boss[id];
        const btn = play1('練習', setup('boss', { id }, own()));
        btn.disabled = !met;
        return card(face(id), met ? b.name : '還沒遇過', [met ? b.text : '在旅程裡遇到一次，就能來這裡練習', r ? el('small', 'got-it', `最好的一次：${r.sec} 秒，扣 ${r.lost} 顆心（打贏 ${r.n} 次）`) : el('small', '', '還沒有紀錄')], btn, Boolean(r));
      }));
      box.append(el('h2', '', '頭目練習'), el('small', '', '直接站在 Boss 那一波前面，金幣先給你，夥伴照那一波的機率來。打贏記下最好的一次，沒有霧晶，也不算戰績'), grid);
      return [box];
    }
    function draw() {
      if (tab === 'pal' && !k.tales) k.needTales().then(() => k.tales && tab === 'pal' && draw());
      const key = document.activeElement?.dataset?.key;
      const tabs = el('div', 'tabs');
      tabs.append(...Object.entries(TABS).map(([id, [name]]) => {
        const b = button(tab === id ? 'on' : '', name, () => { tab = id; said = ''; play('click'); draw(); });
        b.dataset.key = `t${id}`;
        b.setAttribute('aria-pressed', String(tab === id));
        return b;
      }));
      const parts = TABS[tab][1]();
      const two = el('div', parts.length > 1 ? 'book half' : 'book one');
      two.append(...parts);
      k.pages.page(k.pages.head('挑戰板', next ? `隊長 ${next.lv} 級開放${next.name}` : '', tabs), two);
      if (key) k.sheet.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
    }
    k.lay(draw);
  }
  return { show, brief, again, result };
}
