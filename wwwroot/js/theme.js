(() => {
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const storageKey = 'theme';
  const colors = { dark: '#19202a', light: '#f6f5ee' };

  function currentTheme() {
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme, persist) {
    const isLight = theme === 'light';
    if (isLight) {
      root.dataset.theme = 'light';
    } else {
      delete root.dataset.theme;
    }

    const label = isLight ? 'Switch to dark mode' : 'Switch to light mode';
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
    themeColor?.setAttribute('content', isLight ? colors.light : colors.dark);

    if (persist) {
      try {
        localStorage.setItem(storageKey, isLight ? 'light' : 'dark');
      } catch { }
    }
  }

  applyTheme(currentTheme(), false);
  toggle.hidden = false;

  toggle.addEventListener('click', () => {
    applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true);
  });

  window.addEventListener('storage', event => {
    if (event.key === storageKey) {
      applyTheme(event.newValue === 'light' ? 'light' : 'dark', false);
    }
  });
})();
