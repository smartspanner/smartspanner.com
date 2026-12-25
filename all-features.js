(() => {
  const root = document.querySelector('.catalogue');
  const search = root.querySelector('input');
  const plan = root.querySelector('select');
  const toggle = root.querySelector('button');
  const groups = [...root.querySelectorAll('details')];
  const tiers = [...plan.options].map(option => option.value);
  const expanded = () => groups.every(group => group.hidden || group.open);

  function updateToggle() {
    toggle.textContent = expanded() ? 'Collapse all' : 'Expand all';
  }

  function filter() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    const filtering = Boolean(search.value.trim() || plan.value);
    let count = 0;
    for (const group of groups) {
      const title = group.querySelector('summary').textContent.toLowerCase();
      for (const row of group.querySelectorAll('li')) {
        const tier = tiers.indexOf(row.querySelector('span').textContent);
        const text = title + ' ' + row.textContent.toLowerCase();
        row.hidden = (plan.value && tier > plan.selectedIndex) || !words.every(word => text.includes(word));
        if (!row.hidden) count++;
      }
      group.hidden = !group.querySelector('li:not([hidden])');
      group.open = !group.hidden && (filtering || group === groups[0]);
    }
    root.querySelector('[role=status]').textContent = count
      ? count + (count === 1 ? ' feature' : ' features') + ' · First available plan shown'
      : 'No matches. Try another search or choose All plans.';
    toggle.hidden = !count;
    updateToggle();
  }

  for (const group of groups) group.addEventListener('toggle', updateToggle);
  toggle.addEventListener('click', () => {
    const open = !expanded();
    for (const group of groups) if (!group.hidden) group.open = open;
    updateToggle();
  });
  search.addEventListener('input', filter);
  plan.addEventListener('change', filter);
  const requestedPlan = new URLSearchParams(location.search).get('plan');
  if (tiers.includes(requestedPlan)) plan.value = requestedPlan;
  root.querySelector('.catalogue-tools').hidden = false;
  filter();
})();
