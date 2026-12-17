(() => {
  const index = window.HOOD_PACK;
  const input = document.getElementById('pack-search');
  if (!index || !input) return;

  const group = document.getElementById('pack-group');
  const type = document.getElementById('pack-type');
  const results = document.getElementById('pack-results');
  const status = document.getElementById('pack-status');
  const previous = document.getElementById('pack-previous');
  const next = document.getElementById('pack-next');
  const size = 40;
  const number = new Intl.NumberFormat('en');
  let page = 0;
  let matching = [];

  function element(tag, value) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    return node;
  }

  for (const [name, count] of Object.entries(index.counts)) {
    group.add(new Option(name + ' (' + number.format(count) + ')', name));
  }
  for (const extension of [...new Set(index.files.map(file => file.type))].sort()) {
    type.add(new Option(extension, extension));
  }
  const url = new URL(location.href);
  input.value = url.searchParams.get('q') || '';
  group.value = url.searchParams.get('group') || '';
  type.value = url.searchParams.get('type') || '';
  if (group.selectedIndex < 0) group.selectedIndex = 0;
  if (type.selectedIndex < 0) type.selectedIndex = 0;
  document.getElementById('pack-snapshot').textContent =
    'HOOD ' + index.gameVersion + ' / Godot ' + index.engine +
    ' / ' + number.format(index.files.length) + ' pack entries';
  document.getElementById('pack-digest').textContent = index.sha256;

  function renderFile({ file, symbols }) {
    const entry = element('details');
    entry.append(element('summary', 'res://' + file.path));
    entry.append(element('p', number.format(file.bytes) + ' bytes' +
      (file.lines === undefined ? '' : ' / ' + number.format(file.lines) + ' lines')));
    if (file.target) entry.append(element('p', 'Remaps to ' + file.target));
    if (file.schema) {
      entry.append(element('p', 'JSON ' + file.schema +
        (file.records === undefined ? '' : ' / ' + file.records + ' top-level entries')));
      if (file.keys) entry.append(element('p', file.keys.join(', ')));
    }
    if (symbols.length) {
      const list = element('ul');
      for (const [kind, name, line, signature] of symbols) {
        const row = element('li');
        row.append(element('code', signature || kind + ' ' + name), document.createTextNode(' (line ' + line + ')'));
        list.append(row);
      }
      entry.append(list);
    }
    return entry;
  }

  function draw() {
    const start = page * size;
    const end = Math.min(start + size, matching.length);
    status.textContent = matching.length
      ? 'Showing ' + number.format(start + 1) + ' to ' + number.format(end) +
        ' of ' + number.format(matching.length) + ' entries.'
      : 'No entries match this search.';
    previous.disabled = page === 0;
    next.disabled = end >= matching.length;
    results.replaceChildren(...matching.slice(start, end).map(renderFile));
  }

  function search() {
    if (location.protocol !== 'file:') {
      for (const [key, value] of [['q', input.value.trim()], ['group', group.value], ['type', type.value]]) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      history.replaceState(null, '', url);
    }
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    matching = [];
    for (const file of index.files) {
      if ((group.value && file.group !== group.value) || (type.value && file.type !== type.value)) continue;
      const path = ('res://' + file.path + ' ' + (file.target || '')).toLowerCase();
      const symbols = file.symbols || [];
      if (words.every(word => path.includes(word))) {
        matching.push({ file, symbols });
        continue;
      }
      const found = symbols.filter(([kind, name]) =>
        words.every(word => path.includes(word) || (kind + ' ' + name).toLowerCase().includes(word)));
      if (found.length) matching.push({ file, symbols: found });
    }
    page = 0;
    draw();
  }

  input.addEventListener('input', search);
  group.addEventListener('change', search);
  type.addEventListener('change', search);
  previous.addEventListener('click', () => { page--; draw(); });
  next.addEventListener('click', () => { page++; draw(); });
  search();
})();
