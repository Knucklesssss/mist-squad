// 分頁（§14）：升級、隊伍、招募、研究、圖鑑、設定。第一次打開才建立內容，只更新正在看的分頁。
import { el, button } from './dom.js';

const TABS = [
  ['upgrade', '升級'], ['team', '隊伍'], ['recruit', '招募'],
  ['research', '研究'], ['codex', '圖鑑'], ['settings', '設定'],
];

// panels：{ upgrade: { mount(el, game), update(state) }, ... }；還沒做的分頁顯示「施工中」
export function mountTabs(root, game, panels) {
  const bar = el('div', 'tab-bar');
  bar.setAttribute('role', 'tablist');
  const body = el('div', 'tab-body');
  root.append(bar, body);

  const tabs = TABS.map(([id, label]) => {
    const btn = button('tab', label, () => show(id));
    btn.id = `tab-${id}`;
    btn.setAttribute('role', 'tab');
    const page = el('section', 'tab-page');
    page.setAttribute('role', 'tabpanel');
    page.setAttribute('aria-labelledby', btn.id);
    bar.append(btn);
    body.append(page);
    return { id, btn, page, panel: panels[id], mounted: false };
  });

  let active = null;
  function show(id) {
    active = tabs.find(t => t.id === id);
    for (const t of tabs) {
      t.page.hidden = t !== active;
      t.btn.setAttribute('aria-selected', String(t === active));
    }
    if (!active.mounted) {
      active.mounted = true;
      if (active.panel) active.panel.mount(active.page, game);
      else active.page.append(el('p', 'wip', '施工中'));
    }
    body.scrollTop = 0;
    active.panel?.update(game.state);
  }

  game.onChange(state => active.panel?.update(state));
  show('upgrade');
}
