(() => {
  const form = document.querySelector('.directory-controls');
  const search = document.getElementById('dataset-search');
  const topic = document.getElementById('dataset-topic');
  const clear = document.getElementById('dataset-clear');
  const list = document.getElementById('dataset-list');
  const count = document.getElementById('dataset-count');
  const empty = document.getElementById('dataset-empty');

  function normalize(text) {
    return text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  const entries = [...list.querySelectorAll('.dataset')].map((card, index) => {
    const link = card.querySelector('h3 a');
    const title = normalize(link.textContent);
    const content = normalize([card.textContent, card.dataset.keywords, link.pathname.split('/').pop()].join(' '));
    return {card, title, content, words: [...new Set(content.split(' '))], index};
  });

  function oneEditApart(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    if (a.length > b.length) [a, b] = [b, a];
    let left = 0, right = 0;
    while (left < a.length && a[left] === b[right]) {
      left++;
      right++;
    }
    if (a.length < b.length) return a.slice(left) === b.slice(right + 1);
    return a.slice(left + 1) === b.slice(right + 1)
      || (a[left] === b[right + 1] && a[left + 1] === b[right]
        && a.slice(left + 2) === b.slice(right + 2));
  }

  function parseQuery(value) {
    return [...value.matchAll(/"([^"]+)"|[^\s"]+/g)].flatMap(match => {
      const value = normalize(match[1] ?? match[0]);
      if (!value) return [];
      return match[1] ? [{value, phrase: true}] : value.split(' ').map(value => ({value, phrase: false}));
    });
  }

  function score(entry, term) {
    const value = term.value;
    if (term.phrase) {
      const phrase = ' ' + value + ' ';
      if ((' ' + entry.title + ' ').includes(phrase)) return 8;
      return (' ' + entry.content + ' ').includes(phrase) ? 4 : 0;
    }
    if (entry.title.split(' ').includes(value)) return 8;
    if (entry.words.includes(value)) return 5;
    if (value.length >= 3 && entry.words.some(word => word.startsWith(value))) return 3;
    return value.length >= 4 && entry.words.some(word => oneEditApart(value, word)) ? 1 : 0;
  }

  function filter() {
    const terms = parseQuery(search.value);
    const ranked = entries.map(entry => {
      const scores = terms.map(term => score(entry, term));
      const visible = (!topic.value || entry.card.dataset.topic === topic.value) && scores.every(Boolean);
      entry.card.hidden = !visible;
      return {entry, visible, relevance: scores.reduce((sum, part) => sum + part, 0)};
    });
    ranked.sort((a, b) => Number(b.visible) - Number(a.visible)
      || b.relevance - a.relevance || a.entry.index - b.entry.index);
    for (const {entry} of ranked) list.append(entry.card);

    const visible = ranked.filter(item => item.visible).length;
    count.textContent = visible === entries.length ? visible + ' datasets' : visible + ' of ' + entries.length + ' datasets';
    empty.hidden = visible !== 0;
  }

  form.addEventListener('submit', event => event.preventDefault());
  search.addEventListener('input', filter);
  topic.addEventListener('change', filter);
  clear.addEventListener('click', () => {
    form.reset();
    filter();
    search.focus();
  });
  filter();
  form.hidden = false;
})();
