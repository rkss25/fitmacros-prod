(function () {
  var SESSION_HINT_KEY = 'fitmacros.auth.sessionHint';
  var root = document.documentElement;
  var path = window.location.pathname || '/';

  try {
    if (window.localStorage.getItem(SESSION_HINT_KEY) === 'authenticated') {
      root.setAttribute('data-auth-session-hint', 'authenticated');
      if (path === '/' || path === '/login') {
        root.setAttribute('data-auth-entry-surface', 'protected');
      }
    }
  } catch (_error) {
    // Storage is only a presentation hint. Firebase remains authoritative.
  }
})();
