const terminal = document.querySelector('[data-terminal]');

if (terminal) {
    const boot = terminal.querySelector('[data-terminal-boot]');
    const lines = Array.from(boot.querySelectorAll('.ln'));
    const bootControl = terminal.querySelector('[data-terminal-boot-control]');
    const shell = terminal.querySelector('[data-terminal-shell]');
    const output = terminal.querySelector('[data-terminal-output]');
    const form = terminal.querySelector('[data-terminal-form]');
    const input = form.querySelector('input');
    const path = terminal.querySelector('[data-terminal-path]');
    const projects = Array.from(document.querySelectorAll('[data-project]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let currentProject = null;
    let timer;
    let booting = false;

    function openShell(focusInput = false) {
        window.clearTimeout(timer);
        booting = false;
        boot.hidden = true;
        shell.hidden = false;
        bootControl.textContent = 'Replay boot';
        if (focusInput) input.focus();
    }

    function replay() {
        if (reducedMotion.matches) {
            openShell();
            return;
        }

        booting = true;
        bootControl.textContent = 'Skip boot';
        shell.hidden = true;
        boot.hidden = false;
        lines.forEach(line => line.classList.add('is-pending'));
        let index = 0;

        function revealLine() {
            lines[index++].classList.remove('is-pending');
            timer = index < lines.length
                ? window.setTimeout(revealLine, 380)
                : window.setTimeout(openShell, 650);
        }

        timer = window.setTimeout(revealLine, 250);
    }

    // The only navigable entries are the curated cards rendered by the server.
    function selectProject(project) {
        currentProject = project;
        path.textContent = project ? `~/projects/${project.dataset.project} $` : '~/projects $';
        document.dispatchEvent(new CustomEvent('portfolio:select-project', { detail: project }));
    }

    function execute(command) {
        const [, action, argument = ''] = command.match(/^(\S+)(?:\s+(.+))?$/) ?? [];
        const destination = argument.toLowerCase().trim();
        switch (action?.toLowerCase()) {
            case 'ls':
                if (destination) return 'Usage: ls';
                return currentProject
                    ? currentProject.dataset.projectName
                    : projects.map(project => project.dataset.projectName).join('\n');
            case 'cd': {
                if (['', '..', '~', '/', 'projects', '~/projects', '/projects'].includes(destination)) {
                    selectProject(null);
                    return 'Projects';
                }
                const name = destination.replace(/^(?:~?\/)?projects\//, '').replace(/\/$/, '');
                const project = projects.find(card =>
                    card.dataset.project === name || card.dataset.projectName.toLowerCase() === name);
                if (!project) return 'Project not found. Try cd .. and then ls.';
                selectProject(project);
                return project.dataset.projectName;
            }
            default:
                return 'Only ls and cd are available.';
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        const command = input.value.trim();
        if (!command) return;
        const response = document.createElement('p');
        response.textContent = execute(command);
        output.append(response);
        while (output.childElementCount > 24) output.firstElementChild.remove();
        output.scrollTop = output.scrollHeight;
        input.value = '';
        input.focus();
    });

    bootControl.hidden = reducedMotion.matches;
    bootControl.addEventListener('click', () => booting ? openShell(true) : replay());
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches && booting) openShell();
        if (reducedMotion.matches && document.activeElement === bootControl) input.focus();
        bootControl.hidden = reducedMotion.matches;
    });
    if (reducedMotion.matches) openShell();
    else replay();
}
