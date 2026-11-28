/* OmShiva Studio — animation layer
 * Lenis smooth scroll + GSAP (ScrollTrigger, SplitText) + custom cursor + counters.
 */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Duplicate ticker content for a seamless CSS marquee ---------- */
  document.querySelectorAll('[data-ticker]').forEach((set) => {
    const clone = set.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    set.after(clone);
  });

  /* ---------- Preloader ---------- */
  window.addEventListener('load', () => {
    const pre = document.getElementById('preloader');
    pre.style.opacity = '0';
    setTimeout(() => pre.remove(), 700);
  });

  /* ---------- Lenis smooth scroll, synced with ScrollTrigger ---------- */
  let lenis;
  if (!reduceMotion) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // anchor links go through Lenis
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length > 1 && document.querySelector(id)) {
          e.preventDefault();
          lenis.scrollTo(id, { offset: -80 });
          document.getElementById('mobileMenu').classList.add('hidden');
        }
      });
    });
  }

  /* ---------- Sticky header: blur + border once scrolled ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    const scrolled = window.scrollY > 40;
    header.classList.toggle('bg-ink/80', scrolled);
    header.classList.toggle('backdrop-blur-lg', scrolled);
    header.classList.toggle('border-b', scrolled);
    header.classList.toggle('border-line', scrolled);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  document.getElementById('menuBtn').addEventListener('click', () =>
    document.getElementById('mobileMenu').classList.toggle('hidden')
  );

  /* ---------- Video modal ---------- */
  const modal = document.getElementById('videoModal');
  const frame = document.getElementById('videoFrame');
  const VIDEO_URL = 'https://www.youtube.com/embed/ScMzIvxBSi4?autoplay=1'; // replace with your intro video
  if (modal) {
    document.querySelectorAll('#openVideo, [data-video-open]').forEach((btn) =>
      btn.addEventListener('click', () => { frame.src = VIDEO_URL; modal.showModal(); })
    );
    const closeModal = () => { modal.close(); frame.src = ''; };
    document.getElementById('closeVideo').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    modal.addEventListener('close', () => { frame.src = ''; });
  }

  /* ---------- Feature list: hovered card becomes the active (filled) one ---------- */
  document.querySelectorAll('[data-feature-list]').forEach((list) => {
    const items = list.querySelectorAll('.feature-item');
    items.forEach((it) => it.addEventListener('mouseenter', () => {
      items.forEach((o) => o.classList.toggle('is-active', o === it));
    }));
  });

  /* ---------- Accordions: only one open per group ---------- */
  document.querySelectorAll('[data-accordion]').forEach((group) => {
    const items = group.querySelectorAll('details');
    items.forEach((d) => d.addEventListener('toggle', () => {
      if (d.open) items.forEach((o) => o !== d && (o.open = false));
      ScrollTrigger.refresh();
    }));
  });

  /* ---------- Testimonial slider ---------- */
  if (document.querySelector('.testimonialSwiper')) new Swiper('.testimonialSwiper', {
    loop: true,
    speed: 800,
    spaceBetween: 24,
    autoplay: { delay: 5000, disableOnInteraction: false },
    pagination: { el: '.swiper-pagination', clickable: true },
  });

  /* ---------- Counters + progress bars (run once when visible) ---------- */
  const countUp = (el) => {
    const target = +el.dataset.target;
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 2, ease: 'power2.out',
      onUpdate: () => (el.textContent = Math.round(obj.v)),
    });
  };
  document.querySelectorAll('.counter').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) });
  });
  document.querySelectorAll('[data-bar]').forEach((row) => {
    ScrollTrigger.create({
      trigger: row, start: 'top 90%', once: true,
      onEnter: () => (row.querySelector('.bar-fill').style.width = row.dataset.bar + '%'),
    });
  });

  if (reduceMotion) return;

  /* ---------- Custom magic cursor ---------- */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (window.matchMedia('(hover: hover)').matches) {
    const dx = gsap.quickTo(dot, 'x', { duration: 0.1 }), dy = gsap.quickTo(dot, 'y', { duration: 0.1 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    window.addEventListener('mousemove', (e) => {
      dot.classList.add('is-visible'); ring.classList.add('is-visible');
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    });
    document.querySelectorAll('a, button, summary, input, textarea').forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });
  }

  /* SplitText wraps every word/char in its own animated <div>. The parent's
   * gradient `background-clip: text` doesn't reach those layers, so .text-accent
   * words vanished. Re-apply the gradient on each piece, offset so it stays one
   * continuous gradient across the whole accent phrase. */
  const ACCENT = 'linear-gradient(90deg,#F0FF6C,#6BFDD9)';
  const fixAccent = (el) => el.querySelectorAll('.text-accent').forEach((acc) => {
    const box = acc.getBoundingClientRect();
    acc.querySelectorAll('div').forEach((piece) => {
      if (piece.querySelector('div')) return;            // only leaf pieces carry text
      const r = piece.getBoundingClientRect();
      Object.assign(piece.style, {
        backgroundImage: ACCENT,
        backgroundSize: `${box.width}px 100%`,
        backgroundPosition: `${box.left - r.left}px 0`,
        webkitBackgroundClip: 'text', backgroundClip: 'text',
        color: 'transparent', webkitTextFillColor: 'transparent',
      });
    });
  });

  /* Wait for fonts so SplitText measures correctly */
  document.fonts.ready.then(() => {
    /* ---------- Heading style 1: words slide in (stagger .05) ---------- */
    document.querySelectorAll('.anim-heading-1').forEach((el) => {
      const split = new SplitText(el, { type: 'words' });
      fixAccent(el);
      gsap.from(split.words, {
        duration: 1, delay: 0.5, x: 20, autoAlpha: 0, stagger: 0.05,
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });

    /* ---------- Heading style 2: chars slide in (stagger .03) ---------- */
    document.querySelectorAll('.anim-heading-2').forEach((el) => {
      const split = new SplitText(el, { type: 'words,chars' });
      fixAccent(el);
      gsap.from(split.chars, {
        duration: 1, delay: 0.1, x: 20, autoAlpha: 0, stagger: 0.03, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });

    /* ---------- Heading style 3: chars with perspective + back ease (hero) ---------- */
    document.querySelectorAll('.anim-heading-3').forEach((el) => {
      const split = new SplitText(el, { type: 'lines,words,chars', linesClass: 'split-line' });
      fixAccent(el);
      gsap.set(el, { perspective: 400 });
      gsap.set(split.chars, { opacity: 0, x: 50 });
      gsap.to(split.chars, {
        x: 0, y: 0, rotateX: 0, opacity: 1, duration: 1, ease: 'back.out', stagger: 0.02,
        delay: 0.6, // after preloader
        scrollTrigger: { trigger: el, start: 'top 90%' },
      });
    });

    /* ---------- Image wipe reveal (left → right) ---------- */
    gsap.utils.toArray('.reveal-img img').forEach((img) => {
      gsap.to(img, {
        clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'power2.out',
        scrollTrigger: { trigger: img, start: 'top 90%' },
      });
    });

    /* ---------- About orbit portrait: ring + photo zoom in ---------- */
    if (document.querySelector('.about-visual')) gsap.from('.about-visual .about-ring, .about-visual .about-photo', {
      scale: 0.8, autoAlpha: 0, duration: 1.2, ease: 'power3.out', stagger: 0.15,
      scrollTrigger: { trigger: '.about-visual', start: 'top 85%' },
    });
    if (document.querySelector('.about-visual')) gsap.from('.about-visual .orbit circle:not(:first-child)', {
      scale: 0, transformOrigin: 'center', duration: 0.6, ease: 'back.out(3)', stagger: 0.12, delay: 0.6,
      scrollTrigger: { trigger: '.about-visual', start: 'top 85%' },
    });

    /* ---------- fadeInUp for generic blocks (batched) ---------- */
    gsap.set('.fade-up', { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch('.fade-up', {
      start: 'top 90%',
      once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12 }),
    });

    ScrollTrigger.refresh();
  });
})();
