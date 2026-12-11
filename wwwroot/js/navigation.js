(() => {
  const header = document.querySelector('[data-site-header]');
  if (!header) return;

  const toggle = header.querySelector('.nav-toggle');
  const navigation = header.querySelector('#main-navigation');
  if (!toggle || !navigation) return;

  const narrow = matchMedia('(max-width: 43rem)');
  const sections = [...navigation.querySelectorAll('[data-section-link]')]
    .map(link => ({ link, section: document.getElementById(link.dataset.sectionLink) }))
    .filter(item => item.section);
  let expanded = false;
  let active;
  let frame = 0;

  function setExpanded(open) {
    expanded = narrow.matches && open;
    toggle.hidden = !narrow.matches;
    toggle.setAttribute('aria-expanded', String(expanded));
    navigation.hidden = narrow.matches && !expanded;
  }

  function syncHeaderOffset() {
    document.documentElement.style.setProperty('--header-offset', `${Math.ceil(header.getBoundingClientRect().height) + 14}px`);
  }

  function updateLocation() {
    frame = 0;
    syncHeaderOffset();
    if (!sections.length) return;

    const marker = header.getBoundingClientRect().bottom + 28;
    let current = sections.findLast(item => item.section.getBoundingClientRect().top <= marker);
    const atEnd = scrollY > 0 && document.documentElement.scrollHeight - innerHeight - scrollY <= 2;
    if (atEnd) current = sections.at(-1);

    if (current === active) return;
    active?.link.removeAttribute('aria-current');
    current?.link.setAttribute('aria-current', 'location');
    active = current;
  }

  function queueLocationUpdate() {
    if (!frame) frame = requestAnimationFrame(updateLocation);
  }

  setExpanded(false);
  header.classList.add('nav-enhanced');
  toggle.addEventListener('click', () => setExpanded(!expanded));
  narrow.addEventListener('change', () => {
    const focused = document.activeElement;
    setExpanded(false);
    if (narrow.matches && navigation.contains(focused)) toggle.focus();
    if (!narrow.matches && focused === toggle) navigation.querySelector('a')?.focus();
    queueLocationUpdate();
  });

  navigation.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !expanded || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = sections.find(item => item.link === link)?.section;
    setExpanded(false);
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !expanded) return;
    setExpanded(false);
    toggle.focus();
  });

  document.addEventListener('click', event => {
    if (expanded && !header.contains(event.target)) setExpanded(false);
  });

  document.addEventListener('focusin', event => {
    if (expanded && !header.contains(event.target)) setExpanded(false);
  });

  window.addEventListener('scroll', queueLocationUpdate, { passive: true });
  window.addEventListener('resize', queueLocationUpdate);
  window.addEventListener('hashchange', queueLocationUpdate);
  queueLocationUpdate();
})();
