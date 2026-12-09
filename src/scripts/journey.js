const form = document.querySelector('#request-form');
if (form) {
  const review = document.querySelector('#review');
  const success = document.querySelector('#success');
  const start = form.elements.start;
  const flexible = form.elements.flexible;
  const button = form.querySelector('button[type="submit"]');
  start.min = new Intl.DateTimeFormat('sv-SE', { timeZone:'Europe/Andorra' }).format(new Date());
  button.disabled = false;
  function syncDate() { start.disabled = flexible.checked; start.required = !flexible.checked; }
  flexible.addEventListener('change', syncDate);
  syncDate();
  const heading = panel => panel.querySelector('h3')?.focus();
  function show(view) {
    for (const panel of [form, review, success]) panel.hidden = panel !== view;
  }
  function clearReview() {
    review.querySelectorAll('dd').forEach(el => { el.textContent = ''; });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of form.querySelectorAll('input[type="text"],input[type="email"],textarea')) {
      field.value = field.value.trim();
    }
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const locale = document.documentElement.lang === 'ca' ? 'ca-AD' : 'es-ES';
    for (const row of review.querySelectorAll('[data-review-row]')) {
      const key = row.dataset.reviewRow;
      let value = String(values.get(key) || '').trim();
      if (key === 'start') {
        if (flexible.checked) value = flexible.closest('label').innerText.trim();
        else if (value) value = new Intl.DateTimeFormat(locale, {dateStyle:'long', timeZone:'UTC'}).format(new Date(value + 'T12:00:00Z'));
      }
      row.hidden = !value;
      row.querySelector('dd').textContent = value;
    }
    show(review); heading(review);
  });
  document.querySelector('#edit').addEventListener('click', () => {
    show(form); button.focus();
  });
  document.querySelector('#confirm').addEventListener('click', () => {
    form.reset(); syncDate(); clearReview(); show(success); heading(success);
  });
  document.querySelector('#reset').addEventListener('click', () => {
    show(form); form.elements.location.focus();
  });

}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const watcher = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('in-view'); watcher.unobserve(entry.target);
    }
  }, {threshold:.18});
  document.querySelectorAll('.steps li, .process-shot, .billing').forEach(el=>watcher.observe(el));
}
