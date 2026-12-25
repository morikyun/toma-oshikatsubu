// Native disclosures and links still work without JavaScript.
for (const card of document.querySelectorAll('.world-card[aria-controls]')) {
  const dialog = document.getElementById(card.getAttribute('aria-controls'));
  if (!dialog?.showModal) continue;
  card.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => card.focus({preventScroll:true}));
}

const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
for (const list of document.querySelectorAll('[data-guide-filter]')) {
  const controls = list.querySelector('.guide-controls');
  const type = controls.querySelector('select');
  const input = controls.querySelector('input');
  const count = controls.querySelector('output b');
  const empty = list.querySelector('.guide-none');
  const groups = [...list.querySelectorAll('details')];
  const entries = [...list.querySelectorAll('[data-entry]')].map(node => {
    const fields = node.querySelectorAll('time, strong, .guide-venue, .guide-credit, .guide-tracks li > span');
    const text = [node.dataset.keywords, ...Array.from(fields, field => field.textContent)];
    return {node, text:normalize(text.join(' '))};
  });
  let previousOpen;
  function apply() {
    const words = input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const filtering = words.length > 0 || type.value !== 'all';
    list.classList.toggle('guide-filtering', filtering);
    if (filtering && !previousOpen) previousOpen = groups.filter(group=>group.open);
    let visible = 0;
    for (const {node,text} of entries) {
      node.hidden = (type.value !== 'all' && type.value !== node.dataset.entry) || !words.every(word=>text.includes(word));
      if (!node.hidden) visible++;
    }
    for (const group of groups) {
      if (group.classList.contains('guide-year')) {
        const total = group.querySelectorAll('li:not([hidden])').length;
        const countLabel = group.querySelector('.guide-count');
        countLabel.querySelector('b').textContent = total;
        countLabel.hidden = total === 1;
        group.querySelector('.guide-single').hidden = total !== 1;
        group.hidden = !total;
      }
      if (filtering) group.open = !group.hidden;
      else if (previousOpen) group.open = previousOpen.includes(group);
    }
    if (!filtering) previousOpen = null;
    count.textContent = visible;
    empty.hidden = !!visible;
  }
  function reset() {
    type.value = 'all';
    input.value = '';
    apply();
  }
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !list.contains(target)) return;
    reset();
    const group = target.closest('details');
    if (group) group.open = true;
    target.scrollIntoView({block:'start', behavior:'instant'});
  }
  type.addEventListener('change', apply);
  input.addEventListener('input', apply);
  controls.querySelector('button').addEventListener('click', () => { reset(); input.focus(); });
  window.addEventListener('hashchange', reveal);
  window.addEventListener('pageshow', event => { if (event.persisted) apply(); });
  controls.hidden = false;
  apply();
  reveal();
}
