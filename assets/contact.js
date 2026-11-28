/* Contact form: validation + optional submit to a form service (Formspree / Web3Forms).
 * Set data-endpoint on #contactForm to start receiving messages. */
(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = form.querySelector('[data-status]');
  const label = form.querySelector('[data-label]');
  const btn = form.querySelector('button[type="submit"]');

  const show = (msg, ok) => {
    status.textContent = msg;
    status.classList.remove('hidden', 'text-mint', 'text-red-300');
    status.classList.add(ok ? 'text-mint' : 'text-red-300');
  };

  form.querySelectorAll('.field').forEach((f) =>
    f.addEventListener('input', () => f.classList.remove('is-invalid'))
  );

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let firstBad = null;
    form.querySelectorAll('.field').forEach((f) => {
      const bad = !f.checkValidity() || (f.required && !f.value.trim());
      f.classList.toggle('is-invalid', bad);
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) { firstBad.focus(); show('Please fill in the highlighted fields.', false); return; }

    const endpoint = form.dataset.endpoint;
    if (!endpoint) {                       // demo mode
      form.reset();
      show("Thanks! Your message is ready. (Demo mode: connect a form service to receive it.)", true);
      return;
    }

    btn.disabled = true; label.textContent = 'Sending…';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      show("Thanks! I'll get back to you within one business day.", true);
    } catch {
      show('Something went wrong. Please email me directly instead.', false);
    } finally {
      btn.disabled = false; label.textContent = 'Send Message';
    }
  });
})();
