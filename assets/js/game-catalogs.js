(() => {
  const data = window.HOOD_CATALOGS;
  const collection = document.getElementById('catalog-collection');
  if (!data || !collection) return;

  const definitions = {
    items: { category: 'category', columns: [
      ['id', 'Item ID'], ['name', 'Name'], ['category', 'Category'], ['buy', 'Buy'],
      ['sell', 'Sell'], ['stack', 'Stack'], ['tier', 'Tier'], ['path', 'Resource'],
    ] },
    recipes: { category: 'station', columns: [
      ['id', 'Recipe ID'], ['station', 'Station'], ['inputs', 'Ingredients'],
      ['output', 'Output'], ['count', 'Quantity'], ['tier', 'Tier'], ['path', 'Resource'],
    ] },
    vehicles: { columns: [['id', 'Dealer ID'], ['name', 'Name'], ['price', 'Price'], ['scene', 'Scene']] },
    jobs: { columns: [['id', 'Template ID'], ['title', 'Title'], ['base', 'Base pay']] },
    quests: { columns: [['id', 'Quest ID'], ['title', 'Title'], ['objectives', 'Objectives']] },
  };
  const input = document.getElementById('catalog-query');
  const filter = document.getElementById('catalog-category');
  const filterLabel = document.getElementById('catalog-category-label');
  const results = document.getElementById('catalog-results');
  const status = document.getElementById('catalog-status');
  const back = document.getElementById('catalog-back');
  const forward = document.getElementById('catalog-forward');
  const url = new URL(location.href);
  const locale = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
  const size = 25;
  let page = 0;
  let sortKey = 'id';
  let descending = false;

  function element(tag, value) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    return node;
  }
  function asText(value) {
    if (value === null || value === undefined || value === '') return '';
    if (typeof value === 'object') {
      return Object.entries(value).map(([id, count]) => count + ' × ' + id).join(', ');
    }
    return String(value);
  }
  function resetFilter() {
    const field = definitions[collection.value].category;
    filter.replaceChildren(new Option('All', ''));
    filterLabel.parentElement.hidden = !field;
    if (!field) return;
    filterLabel.textContent = field === 'category' ? 'Category' : 'Station';
    const values = [...new Set(data[collection.value].map(row => row[field]))].filter(Boolean).sort(locale.compare);
    for (const value of values) filter.add(new Option(value, value));
  }
  function syncUrl() {
    if (location.protocol === 'file:') return;
    for (const [key, value] of [['table', collection.value], ['q', input.value.trim()], ['filter', filter.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
  }
  function render() {
    const active = collection.value;
    const { category, columns } = definitions[active];
    const query = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matching = data[active].filter(row => {
      if (category && filter.value && row[category] !== filter.value) return false;
      const text = Object.values(row).map(asText).join(' ').toLowerCase();
      return query.every(word => text.includes(word));
    }).sort((a, b) => locale.compare(asText(a[sortKey]), asText(b[sortKey])) * (descending ? -1 : 1));
    const start = page * size;
    const end = Math.min(start + size, matching.length);
    back.disabled = page === 0;
    forward.disabled = end >= matching.length;
    status.textContent = matching.length ? `Showing ${start + 1}–${end} of ${matching.length} entries.` : 'No matching entries.';
    if (!matching.length) {
      results.replaceChildren();
      return;
    }
    const wrapper = element('div');
    wrapper.className = 'table-scroll';
    const table = element('table');
    const head = table.createTHead().insertRow();
    for (const [key, caption] of columns) {
      const th = element('th');
      th.scope = 'col';
      if (key === sortKey) th.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
      const button = element('button', caption);
      button.type = 'button';
      button.addEventListener('click', () => {
        descending = sortKey === key && !descending;
        sortKey = key;
        page = 0;
        render();
        results.querySelectorAll('th button')[columns.findIndex(([column]) => column === key)]?.focus();
      });
      th.append(button);
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of matching.slice(start, end)) {
      const tr = body.insertRow();
      for (const [key] of columns) {
        const cell = tr.insertCell();
        const value = asText(row[key]);
        if (value.startsWith('res://')) {
          const link = element('a', 'View path');
          link.href = 'pck-reference.html?q=' + encodeURIComponent(value);
          link.title = value;
          cell.append(link);
        } else if (key === 'id') {
          cell.append(element('code', value));
        } else {
          cell.textContent = value || '–';
        }
      }
    }
    wrapper.append(table);
    results.replaceChildren(wrapper);
  }

  const requested = url.searchParams.get('table');
  if (Object.hasOwn(definitions, requested)) collection.value = requested;
  input.value = url.searchParams.get('q') || '';
  resetFilter();
  filter.value = url.searchParams.get('filter') || '';
  if (filter.selectedIndex < 0) filter.selectedIndex = 0;
  input.addEventListener('input', () => { page = 0; syncUrl(); render(); });
  filter.addEventListener('change', () => { page = 0; syncUrl(); render(); });
  collection.addEventListener('change', () => {
    page = 0;
    sortKey = 'id';
    descending = false;
    resetFilter();
    syncUrl();
    render();
  });
  back.addEventListener('click', () => { page--; render(); });
  forward.addEventListener('click', () => { page++; render(); });
  render();
})();
