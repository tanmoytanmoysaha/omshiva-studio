/* Renders the portfolio grid + filters from portfolio-data.js.
 * Loaded BEFORE main.js so the reveal / fade animations pick up the cards. */
(() => {
  const grid = document.getElementById('portfolioGrid');
  const bar = document.getElementById('portfolioFilters');
  if (!grid || !window.PORTFOLIO) return;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  /* Filter buttons (only categories that have at least one work) */
  const used = window.PORTFOLIO_FILTERS.filter((f) => window.PORTFOLIO.some((p) => p.category === f));
  bar.innerHTML = ['All', ...used].map((f, i) =>
    `<button type="button" class="pf-filter${i === 0 ? ' is-active' : ''}" data-filter="${i === 0 ? '*' : slug(f)}">${esc(f)}</button>`
  ).join('');

  /* Cards */
  grid.innerHTML = window.PORTFOLIO.map((p) => {
    const external = /^https?:/.test(p.link);
    return `
    <article class="pf-item fade-up group" data-cat="${slug(p.category)}">
      <a href="${esc(p.link)}" class="block"${external ? ' target="_blank" rel="noopener"' : ''}>
        <div class="relative mb-5">
          <figure class="reveal-img overflow-hidden rounded-[30px] border border-line">
            <img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" class="aspect-square w-full object-cover transition duration-500 ease-out group-hover:scale-110" />
          </figure>
          <span class="pf-readmore bg-accent-slide grid h-20 w-20 place-items-center rounded-full text-ink">
            <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 17 17 5M7 5h10v10"/></svg>
          </span>
        </div>
        <h3 class="font-display text-xl font-semibold transition group-hover:text-lime">${esc(p.title)}</h3>
        <p class="mt-1 text-sm text-mint">${esc(p.category)}</p>
        <p class="mt-2 text-sm text-mute">${esc(p.summary)}</p>
      </a>
    </article>`;
  }).join('');

  /* Filtering with a quick fade/scale (Isotope-style feel, no plugin) */
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('.pf-filter');
    if (!btn || btn.classList.contains('is-active')) return;
    bar.querySelectorAll('.pf-filter').forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    const items = [...grid.querySelectorAll('.pf-item')];
    const show = items.filter((it) => f === '*' || it.dataset.cat === f);
    const hide = items.filter((it) => !show.includes(it));

    gsap.to(items, {
      autoAlpha: 0, scale: 0.92, duration: 0.25, ease: 'power2.in',
      onComplete: () => {
        hide.forEach((it) => (it.style.display = 'none'));
        show.forEach((it) => {
          it.style.display = '';
          const img = it.querySelector('.reveal-img img');
          if (img) img.style.clipPath = 'inset(0 0% 0 0)'; // already revealed
        });
        gsap.fromTo(show, { autoAlpha: 0, scale: 0.92, y: 0 },
          { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power3.out', stagger: 0.06,
            onComplete: () => ScrollTrigger.refresh() });
      },
    });
  });
})();
