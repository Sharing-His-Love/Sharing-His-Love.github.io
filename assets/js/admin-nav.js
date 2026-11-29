// Adds an "Admin" link to the Sharing His Love navbar ONLY when the visitor
// is verified as a GitHub collaborator with push access to Sharing-His-Love/Sharing-His-Love.github.io.
// Uses a server-signed read-only display badge so it works even when browsers block third-party cookies.
(function () {
  var ADMIN_APP_URL = 'https://blog-editor-674737249940.us-east1.run.app';
  var OWNER = 'Sharing-His-Love';
  var REPO = 'Sharing-His-Love.github.io';
  var BADGE_STORAGE_KEY = 'shl_editor_badge_v1';

  function readStoredBadge() {
    try {
      return window.localStorage.getItem(BADGE_STORAGE_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function saveStoredBadge(badge) {
    try {
      if (badge) {
        window.localStorage.setItem(BADGE_STORAGE_KEY, badge);
      } else {
        window.localStorage.removeItem(BADGE_STORAGE_KEY);
      }
    } catch (e) {}
  }

  function consumeHashBadge() {
    var hash = window.location.hash || '';
    if (hash === '#shl_editor_logout') {
      saveStoredBadge('');
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
      return '';
    }
    var match = hash.match(/^#shl_editor=([A-Za-z0-9._~%-]+)$/);
    if (match) {
      var decoded = decodeURIComponent(match[1]);
      saveStoredBadge(decoded);
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
      return decoded;
    }
    return readStoredBadge();
  }

  function injectAdminNavLink(targetUrl) {
    if (typeof targetUrl !== 'string' || !/^https?:\/\//i.test(targetUrl)) {
      return;
    }
    var navList = document.querySelector('.navbar-custom .navbar-nav.navbar-right')
      || document.querySelector('.navbar-nav.navbar-right')
      || document.querySelector('nav ul');
    if (!navList || navList.querySelector('[data-shl-admin-link="true"]')) {
      return;
    }

    var li = document.createElement('li');
    var link = document.createElement('a');
    link.href = targetUrl;
    link.textContent = 'Admin';
    link.setAttribute('data-shl-admin-link', 'true');
    li.appendChild(link);
    navList.appendChild(li);
  }

  function checkEditPermission() {
    var badge = consumeHashBadge();
    var endpoint = ADMIN_APP_URL
      + '/api/auth/can-edit?owner=' + encodeURIComponent(OWNER)
      + '&repo=' + encodeURIComponent(REPO)
      + '&t=' + Date.now();
    if (badge) {
      endpoint += '&badge=' + encodeURIComponent(badge);
    }

    fetch(endpoint, { credentials: 'include', cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && data.canEdit === true) {
          if (data.editorBadge) {
            saveStoredBadge(data.editorBadge);
          }
          injectAdminNavLink(data.adminUrl || ADMIN_APP_URL);
        } else if (badge) {
          // Badge expired or revoked — remove stored display badge
          saveStoredBadge('');
        }
      })
      .catch(function () {
        // Silently ignore when offline
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkEditPermission);
  } else {
    checkEditPermission();
  }
})();
