(() => {
  const search = document.getElementById('dataset-search');
  const topic = document.getElementById('dataset-topic');
  const cards = [...document.querySelectorAll('#dataset-list .dataset')];
  const count = document.getElementById('dataset-count');
  const empty = document.getElementById('dataset-empty');

  function filter() {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let visible = 0;
    for (const card of cards) {
      const text = card.textContent.toLowerCase();
      card.hidden = (Boolean(topic.value) && card.dataset.topic !== topic.value)
        || !terms.every(term => text.includes(term));
      if (!card.hidden) visible++;
    }
    count.textContent = visible + (visible === 1 ? ' dataset' : ' datasets');
    empty.hidden = visible !== 0;
  }

  search.addEventListener('input', filter);
  topic.addEventListener('change', filter);
  search.closest('.directory-controls').hidden = false;
})();
