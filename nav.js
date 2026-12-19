/* nav.js — single nav loader for all Ms. Liu Math & Computer Science Tools pages
   Each page only needs:
     <div id="sidebar-mount"></div>   inside <aside class="sidebar">
     <div id="sheet-mount"></div>     inside the sheet div
   nav.js does the rest automatically. */

(function () {

  /* ── detect current page filename ── */
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  window.addEventListener('hashchange', function () {
    if (currentPage === 'index.html') {
      var h = (window.location.hash || '').replace('#', '');
      document.querySelectorAll('.sidebar .nav-section').forEach(function (sec) {
        sec.classList.toggle('open', !h || sec.getAttribute('data-section') === h);
      });
    }
  });

  /* ── fetch nav.html and boot everything ── */
  fetch('nav.html')
    .then(function (r) { return r.text(); })
    .then(function (html) {
      /* parse the fetched HTML */
      var parser = new DOMParser();
      var doc    = parser.parseFromString(html, 'text/html');

      /* inject sidebar */
      var sidebarMount = document.getElementById('sidebar-mount');
      var sidebarTpl   = doc.getElementById('nav-sidebar-template');
      if (sidebarMount && sidebarTpl) {
        sidebarMount.innerHTML = sidebarTpl.innerHTML;
      }

      /* inject mobile sheet */
      var sheetMount = document.getElementById('sheet-mount');
      var sheetTpl   = doc.getElementById('nav-sheet-template');
      if (sheetMount && sheetTpl) {
        sheetMount.innerHTML = sheetTpl.innerHTML;
      }

      /* mark active links — match href filename to current page */
      document.querySelectorAll('.nav-item, .sheet-item').forEach(function (a) {
        var href = a.getAttribute('href') || '';
        var page = href.split('/').pop();
        if (page === currentPage) {
          a.classList.add('active');
          a.classList.remove('soon');  /* live pages are never greyed out */
        }
      });

      /* run accordion and sheet behaviour now that DOM is ready */
      initSidebar();
      initSheet();
    })
    .catch(function (err) {
      /* graceful fallback — nav just won't appear, page still works */
      console.warn('nav.html could not be loaded:', err);
    });

  /* ── SIDEBAR: two levels (section → group) ── */
  function initSidebar() {
    var sections = document.querySelectorAll('.sidebar .nav-section');
    var groups   = document.querySelectorAll('.sidebar .nav-group');
    groups.forEach(function (g) { g.classList.remove('open'); });

    var active = document.querySelector('.sidebar .nav-item.active');
    var hash   = (window.location.hash || '').replace('#', '');
    sections.forEach(function (sec) {
      var id = sec.getAttribute('data-section');
      /* open: the section holding the active page; on the home page,
         the chosen section (or all of them if none is chosen) */
      var open = active ? sec.contains(active)
                        : (hash ? id === hash : true);
      sec.classList.toggle('open', open);
    });
    if (active) {
      var pg = active.closest('.nav-group');
      if (pg) pg.classList.add('open');
    }

    /* section header: on the home page it switches tab (link); the arrow toggles */
    sections.forEach(function (sec) {
      var hdr = sec.querySelector('.nav-section-header');
      var arrow = sec.querySelector('.nav-section-arrow');
      if (arrow) arrow.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        sec.classList.toggle('open');
      });
      if (hdr) hdr.addEventListener('click', function () {
        sec.classList.add('open');
      });
    });

    /* group header: toggle this group, close its siblings in the same section */
    groups.forEach(function (group) {
      var hdr = group.querySelector('.nav-group-header');
      if (!hdr) return;
      hdr.addEventListener('click', function () {
        var isOpen = group.classList.contains('open');
        var sec = group.closest('.nav-section');
        (sec || document).querySelectorAll('.nav-group').forEach(function (g) { g.classList.remove('open'); });
        if (!isOpen) group.classList.add('open');
      });
    });
  }

  /* ── MOBILE SHEET ── */
  function initSheet() {
    var overlay = document.getElementById('sheet-overlay');
    var sheet   = document.getElementById('nav-sheet');
    var menuBtn = document.getElementById('menu-btn');

    function openSheet() {
      if (!overlay || !sheet) return;
      overlay.style.display = 'block';
      sheet.style.display   = 'block';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          overlay.classList.add('open');
          sheet.classList.add('open');
        });
      });
      document.body.style.overflow = 'hidden';
    }

    function closeSheet() {
      if (!overlay || !sheet) return;
      overlay.classList.remove('open');
      sheet.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(function () {
        overlay.style.display = 'none';
        sheet.style.display   = 'none';
      }, 300);
    }

    if (menuBtn) menuBtn.addEventListener('click', openSheet);
    if (overlay) overlay.addEventListener('click', closeSheet);

    /* auto-open sheet section and group containing active item */
    var sheetActive = document.querySelector('.sheet-item.active');
    if (sheetActive) {
      var ss = sheetActive.closest('.sheet-section');
      if (ss) ss.classList.add('open');
      var sg = sheetActive.closest('.sheet-group');
      if (sg) sg.classList.add('open');
    }

    /* section toggles */
    document.querySelectorAll('.sheet-section-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.closest('.sheet-section').classList.toggle('open');
      });
    });

    /* close the sheet after choosing a link (needed for home-page tabs) */
    document.querySelectorAll('.sheet-item').forEach(function (a) {
      a.addEventListener('click', closeSheet);
    });

    /* sheet group toggles */
    document.querySelectorAll('.sheet-group-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.closest('.sheet-group').classList.toggle('open');
      });
    });
  }

}());
