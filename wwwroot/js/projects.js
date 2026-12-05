const rail = document.querySelector('[data-project-rail]');
const controls = document.querySelector('[data-project-controls]');

if (rail && controls) {
    const previous = controls.querySelector('[data-project-prev]');
    const next = controls.querySelector('[data-project-next]');
    const cards = Array.from(rail.querySelectorAll('[data-project]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const maxScroll = () => rail.scrollWidth - rail.clientWidth;

    function cardPosition(card) {
        const inset = parseFloat(getComputedStyle(rail).paddingInlineStart);
        return rail.scrollLeft + card.getBoundingClientRect().left
            - rail.getBoundingClientRect().left - inset;
    }

    function scrollTo(left, animate) {
        rail.scrollTo({ left, behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant' });
    }

    function move(direction) {
        const positions = [0, ...cards.map(cardPosition), maxScroll()];
        const current = rail.scrollLeft;
        const eligible = positions.filter(left => direction > 0 ? left > current + 2 : left < current - 2);
        if (eligible.length) scrollTo(direction > 0 ? Math.min(...eligible) : Math.max(...eligible), true);
    }

    function updateControls() {
        const scrollable = maxScroll() > 2;
        controls.hidden = !scrollable;
        rail.tabIndex = scrollable ? 0 : -1;
        previous.setAttribute('aria-disabled', String(rail.scrollLeft <= 2));
        next.setAttribute('aria-disabled', String(rail.scrollLeft >= maxScroll() - 2));
    }

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    rail.addEventListener('scroll', updateControls, { passive: true });
    new ResizeObserver(updateControls).observe(rail);
    document.addEventListener('portfolio:select-project', event => {
        const current = event.detail;
        cards.forEach(card => card.classList.toggle('is-selected', card === current));
        if (maxScroll() > 2) scrollTo(current ? cardPosition(current) : 0, false);
    });
    updateControls();
}
