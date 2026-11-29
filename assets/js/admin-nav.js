// Adds an "Admin" link to the Sharing His Love navbar ONLY when the visitor
// is signed into GitHub with write/push access to Sharing-His-Love/Sharing-His-Love.github.io.
(function () {
  var ADMIN_APP_URL = 'https://blog-editor-674737249940.us-east1.run.app';
  var OWNER = 'Sharing-His-Love';
  var REPO = 'Sharing-His-Love.github.io';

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
    var endpoint = ADMIN_APP_URL
      + '/api/auth/can-edit?owner=' + encodeURIComponent(OWNER)
      + '&repo=' + encodeURIComponent(REPO);

    fetch(endpoint, { credentials: 'include' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && data.canEdit === true) {
          injectAdminNavLink(data.adminUrl || ADMIN_APP_URL);
        }
      })
      .catch(function () {
        // Silently ignore when offline or unauthenticated
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkEditPermission);
  } else {
    checkEditPermission();
  }
})();
