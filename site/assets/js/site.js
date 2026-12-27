// Progressive enhancement only: every page reads and links correctly without this file.
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'nudge-theme';
  var system = window.matchMedia('(prefers-color-scheme: dark)');

  function stored() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  // Screens carry both themes: src is the light one, data-dark the other.
  function paint() {
    var dark = root.dataset.theme === 'dark';
    document.querySelectorAll('img[data-dark]').forEach(function (img) {
      if (!img.dataset.light) img.dataset.light = img.getAttribute('src');
      var next = dark ? img.dataset.dark : img.dataset.light;
      if (img.getAttribute('src') !== next) img.setAttribute('src', next);
    });
    var toggle = document.querySelector('[data-theme-toggle]');
    if (toggle) toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#161513' : '#f7f6f3');
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    paint();
  }

  var toggle = document.querySelector('[data-theme-toggle]');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {
        /* private mode: the choice lasts for this page only */
      }
      setTheme(next);
    });
  }
  system.addEventListener('change', function (e) {
    if (!stored()) setTheme(e.matches ? 'dark' : 'light');
  });
  paint();

  // Swaps the screen an image shows, keeping the current theme.
  function show(img, light, dark, alt) {
    img.dataset.light = light;
    img.dataset.dark = dark;
    if (alt) img.alt = alt;
    paint();
  }

  // Tour tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var tourImg = document.querySelector('#tour-screen img');
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    var name = tab.dataset.screen;
    show(tourImg, 'assets/img/' + name + '-light.webp', 'assets/img/' + name + '-dark.webp', tab.dataset.alt);
    document.getElementById('tour-screen').setAttribute('aria-labelledby', tab.id);
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      select(tab);
    });
    tab.addEventListener('keydown', function (e) {
      var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });

  // Palette picker
  var palImg = document.querySelector('#palette-screen img');
  var swatches = document.querySelectorAll('.swatch');
  swatches.forEach(function (swatch) {
    swatch.addEventListener('click', function () {
      swatches.forEach(function (s) {
        s.setAttribute('aria-pressed', String(s === swatch));
      });
      var id = swatch.dataset.palette;
      show(
        palImg,
        'assets/img/pal-' + id + '-light.webp',
        'assets/img/pal-' + id + '-dark.webp',
        'Nudge Home screen in the ' + swatch.textContent.trim() + ' palette',
      );
    });
  });

  // One reveal per section
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          seen.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    reveals.forEach(function (el) {
      seen.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('in');
    });
  }

  // Guide: mark the section being read
  var links = document.querySelectorAll('.toc a');
  if (links.length) {
    var sections = Array.prototype.map.call(links, function (a) {
      return document.querySelector(a.getAttribute('href'));
    });
    var mark = function () {
      var current = 0;
      sections.forEach(function (s, i) {
        if (s.getBoundingClientRect().top < 160) current = i;
      });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections.length - 1;
      links.forEach(function (a, i) {
        a.classList.toggle('on', i === current);
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    var toc = document.querySelector('.toc');
    if (window.matchMedia('(max-width: 920px)').matches) toc.open = false;
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        if (window.matchMedia('(max-width: 920px)').matches) toc.open = false;
      });
    });
    window.addEventListener('scroll', mark, { passive: true });
    mark();
  }

  // Download: show the newest published APK, or say plainly that there is none.
  var status = document.getElementById('release-status');
  var button = document.getElementById('release-button');
  if (status && button) {
    var REPO = 'https://github.com/khanblair/nudge/releases/';
    var say = function (text) {
      status.textContent = text;
    };
    fetch('https://api.github.com/repos/khanblair/nudge/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then(function (r) {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then(function (release) {
        var apks = ((release && release.assets) || []).filter(function (a) {
          // Only ever link to a file from this repository's releases.
          return /\.apk$/i.test(a.name) && a.browser_download_url.indexOf(REPO + 'download/') === 0;
        });
        // A release has one APK per processor type; the name's ending says which.
        var pick = function (ending) {
          return apks.filter(function (a) {
            return a.name.slice(-ending.length) === ending;
          })[0];
        };
        var apk = pick('-arm64.apk') || pick('-universal.apk') || apks[0];
        if (!apk) {
          say('The first release is not published yet. It will appear here when it is.');
          return;
        }
        var armv7 = pick('-armv7.apk');
        var universal = pick('-universal.apk');
        if (armv7 && universal) {
          document.getElementById('apk-armv7').href = armv7.browser_download_url;
          document.getElementById('apk-universal').href = universal.browser_download_url;
          document.getElementById('release-others').hidden = false;
        }
        var date = new Date(release.published_at).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
        say(
          'Version ' +
            String(release.tag_name).replace(/^v/, '') +
            ', ' +
            Math.round(apk.size / 1048576) +
            ' MB, released ' +
            date +
            '.',
        );
        button.href = apk.browser_download_url;
        button.querySelector('span').textContent = 'Download the APK';
      })
      .catch(function () {
        say('Could not reach GitHub. Open the releases page to get the newest version.');
      });
  }
})();
