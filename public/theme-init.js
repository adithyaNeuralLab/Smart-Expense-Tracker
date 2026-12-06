(function () {
  try {
    var stored = localStorage.getItem('theme-preference');
    var meta = document.querySelector('meta[name="color-scheme"]');
    var scheme = stored === 'light' || stored === 'dark' ? stored : 'light dark';
    if (meta) meta.setAttribute('content', scheme);

    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = stored === 'dark' || (stored !== 'light' && prefersDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {
    // Ignore storage access errors in restricted environments
  }
})();
