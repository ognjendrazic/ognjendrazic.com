const terminal = document.querySelector('[data-terminal-loop]');

if (terminal) {
    const lines = Array.from(terminal.querySelectorAll('.term-body .ln'));
    const toggle = terminal.querySelector('.terminal-toggle');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = false;
    let timer;

    function replay() {
        lines.forEach(line => line.classList.add('is-pending'));
        let index = 0;

        function revealLine() {
            lines[index].classList.remove('is-pending');
            index += 1;
            timer = index < lines.length
                ? window.setTimeout(revealLine, 380)
                : window.setTimeout(replay, 4500);
        }

        timer = window.setTimeout(revealLine, 250);
    }

    function updatePlayback() {
        window.clearTimeout(timer);
        toggle.hidden = reducedMotion.matches;
        toggle.textContent = paused ? 'Play' : 'Pause';
        toggle.setAttribute('aria-label', paused ? 'Play terminal animation' : 'Pause terminal animation');

        if (paused || reducedMotion.matches || document.hidden) {
            lines.forEach(line => line.classList.remove('is-pending'));
            return;
        }

        replay();
    }

    toggle.addEventListener('click', () => {
        paused = !paused;
        updatePlayback();
    });
    reducedMotion.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    updatePlayback();
}
