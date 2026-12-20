(function () {
  var root = document.documentElement;
  var KEY = 'pardo_a11y_v1';
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { state = {}; }
  if (typeof state.font !== 'number') state.font = 1;

  // בטלפון: הכפתורים (נגישות ושיתוף) יושבים בשורת הכותרת שנשארת למעלה, ולא צפים מעל התוכן.
  // כך הם תמיד זמינים ואף פעם לא מסתירים תפריט, מחיר או טופס. במחשב הם נשארים צפים בפינות.
  // share.js משתמש באותה פונקציה. דף בלי שורת כותרת: הכפתור נשאר צף.
  var mobile = window.matchMedia('(max-width: 767px)');
  window.pardoDock = function (btn, panel) {
    var row = document.querySelector('nav.sticky .justify-between, nav.fixed .justify-between');
    function place() {
      var docked = !!row && mobile.matches;
      if (docked) {
        var dock = document.getElementById('nav-dock');
        if (!dock) {
          dock = document.createElement('div');
          dock.id = 'nav-dock';
          row.insertBefore(dock, row.lastElementChild);
        }
        dock.appendChild(btn);
      } else {
        document.body.appendChild(btn);
      }
      btn.classList.toggle('docked', docked);
      panel.classList.toggle('docked', docked);
    }
    place();
    if (mobile.addEventListener) mobile.addEventListener('change', place);
    else mobile.addListener(place);
  };

  var css = ''
    + '#nav-dock{display:flex;gap:6px;margin-inline-start:auto;margin-inline-end:8px;flex-shrink:0;}'
    + '#nav-dock #a11y-btn{order:0;}#nav-dock #share-btn{order:1;}'
    + '#nav-dock + a{min-width:0;padding-inline:14px;text-align:center;}'
    + '#nav-dock button.docked{position:static;width:44px;height:44px;background:transparent;color:#5e2b3a;'
    + 'border:1.5px solid rgba(94,43,58,.35);box-shadow:none;}'
    + '#nav-dock button.docked:hover{background:#5e2b3a;color:#f7efe9;}'
    + '#nav-dock button.docked svg{width:22px;height:22px;}'
    + '#a11y-panel.docked,#share-panel.docked{top:88px;bottom:auto;inset-inline-start:auto;inset-inline-end:16px;'
    + 'max-width:calc(100vw - 32px);max-height:calc(100vh - 104px);overflow-y:auto;}'
    + '@media (max-width:767px){nav .justify-between > a:first-child{flex-shrink:0;}'
    + 'nav .justify-between > a:first-child img{max-width:56px;max-height:56px;}}'
    + '#a11y-btn{position:fixed;bottom:18px;inset-inline-start:18px;z-index:9999;width:56px;height:56px;border-radius:50%;'
    + 'background:#5e2b3a;color:#f7efe9;border:2px solid #f7efe9;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;'
    + 'display:flex;align-items:center;justify-content:center;padding:0;}'
    + '#a11y-btn svg{width:30px;height:30px;}'
    + '#a11y-btn:hover{background:#4a2230;}'
    + '#a11y-panel{position:fixed;bottom:84px;inset-inline-start:18px;z-index:9999;width:280px;max-width:calc(100vw - 36px);'
    + 'background:#fff;color:#3d2a2e;border:1px solid #b79891;border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);'
    + 'padding:16px;font-family:Assistant,sans-serif;display:none;}'
    + '#a11y-panel.open{display:block;}'
    + '#a11y-panel h3{font-family:"Frank Ruhl Libre",serif;color:#5e2b3a;font-size:1.15rem;margin:0 0 10px;text-align:center;}'
    + '#a11y-panel .a11y-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}'
    + '#a11y-panel button.opt{background:#f7f2ea;border:1px solid #d9c7bf;border-radius:9px;padding:10px 8px;cursor:pointer;'
    + 'font-size:.9rem;color:#3d2a2e;font-family:inherit;text-align:center;}'
    + '#a11y-panel button.opt:hover{border-color:#5e2b3a;}'
    + '#a11y-panel button.opt.active{background:#5e2b3a;color:#f7efe9;border-color:#5e2b3a;}'
    + '#a11y-panel .a11y-reset{grid-column:1 / -1;background:#efe6d8;}'
    + '#a11y-panel .a11y-stmt{display:block;text-align:center;margin-top:12px;color:#5e2b3a;text-decoration:underline;font-size:.85rem;}'
    // effect classes
    + 'html.a11y-readable, html.a11y-readable *{font-family:Arial,"Assistant",sans-serif !important;letter-spacing:.01em !important;}'
    + 'html.a11y-links a{text-decoration:underline !important;background:#fff2b8 !important;color:#3d2a2e !important;box-shadow:0 0 0 2px #fff2b8;}'
    // בטקסט מוגדל מאוד טבלת מחירים רחבה נגללת לצד במקום להיחתך
    + 'html.a11y-big .content table{display:block;overflow-x:auto;}'
    + 'html.a11y-gray{filter:grayscale(1) !important;}'
    + 'html.a11y-contrast, html.a11y-contrast body{background:#000 !important;color:#fff !important;}'
    + 'html.a11y-contrast .card,html.a11y-contrast .bg-cream-alt,html.a11y-contrast section,html.a11y-contrast nav,html.a11y-contrast footer{background:#000 !important;}'
    + 'html.a11y-contrast h1,html.a11y-contrast h2,html.a11y-contrast h3,html.a11y-contrast p,html.a11y-contrast span,html.a11y-contrast li,html.a11y-contrast a{color:#fff !important;}'
    + 'html.a11y-contrast a{color:#ffd400 !important;}'
    + 'html.a11y-contrast .btn-wine,html.a11y-contrast .bg-wine{background:#ffd400 !important;color:#000 !important;}'
    + 'html.a11y-contrast #nav-dock button.docked,html.a11y-contrast #mobile-menu-button,html.a11y-contrast #mobile-menu summary svg{color:#ffd400 !important;border-color:#ffd400;}'
    + 'html.a11y-contrast #mobile-menu,html.a11y-contrast #mobile-menu summary{background:#000 !important;color:#fff !important;}'
    + 'html.a11y-contrast #mobile-menu a.btn-wine{color:#000 !important;}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function apply() {
    root.style.fontSize = Math.round(state.font * 100) + '%';
    root.classList.toggle('a11y-big', state.font > 1.15);
    root.classList.toggle('a11y-readable', !!state.readable);
    root.classList.toggle('a11y-links', !!state.links);
    root.classList.toggle('a11y-gray', !!state.gray);
    root.classList.toggle('a11y-contrast', !!state.contrast);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    ['readable', 'links', 'gray', 'contrast'].forEach(function (k) {
      var b = document.getElementById('a11y-' + k);
      if (b) b.classList.toggle('active', !!state[k]);
    });
  }

  function build() {
    var btn = document.createElement('button');
    btn.id = 'a11y-btn';
    btn.setAttribute('aria-label', 'תפריט נגישות');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'a11y-panel');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4" r="2"/>'
      + '<path d="M19 13v-2c-1.54.02-3.09-.75-4.07-1.83l-1.29-1.43c-.17-.19-.38-.34-.61-.45-.01 0-.01-.01-.02-.01H13c-.35-.2-.75-.3-1.19-.26C10.76 7.11 10 8.04 10 9.09V15c0 1.1.9 2 2 2h5v5h2v-5.5c0-1.1-.9-2-2-2h-3v-3.45c1.29 1.07 3.25 1.94 5 1.95zm-6.17 5c-.41 1.16-1.52 2-2.83 2-1.66 0-3-1.34-3-3 0-1.31.84-2.41 2-2.83V12.1c-2.28.46-4 2.48-4 4.9 0 2.76 2.24 5 5 5 2.42 0 4.44-1.72 4.9-4h-2.07z"/></svg>';

    var panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'הגדרות נגישות');
    panel.innerHTML =
      '<h3>תפריט נגישות</h3>' +
      '<div class="a11y-grid">' +
      '<button class="opt" id="a11y-font-plus">א+ הגדלת טקסט</button>' +
      '<button class="opt" id="a11y-font-minus">א- הקטנת טקסט</button>' +
      '<button class="opt" id="a11y-contrast">ניגודיות גבוהה</button>' +
      '<button class="opt" id="a11y-gray">גווני אפור</button>' +
      '<button class="opt" id="a11y-links">הדגשת קישורים</button>' +
      '<button class="opt" id="a11y-readable">גופן קריא</button>' +
      '<button class="opt a11y-reset" id="a11y-reset">איפוס הגדרות</button>' +
      '</div>' +
      '<a class="a11y-stmt" href="accessibility.html">להצהרת הנגישות</a>';

    document.body.appendChild(panel);
    window.pardoDock(btn, panel);

    function setOpen(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    }
    btn.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

    document.getElementById('a11y-font-plus').addEventListener('click', function () { state.font = Math.min(1.6, state.font + 0.1); apply(); });
    document.getElementById('a11y-font-minus').addEventListener('click', function () { state.font = Math.max(0.9, state.font - 0.1); apply(); });
    document.getElementById('a11y-contrast').addEventListener('click', function () { state.contrast = !state.contrast; apply(); });
    document.getElementById('a11y-gray').addEventListener('click', function () { state.gray = !state.gray; apply(); });
    document.getElementById('a11y-links').addEventListener('click', function () { state.links = !state.links; apply(); });
    document.getElementById('a11y-readable').addEventListener('click', function () { state.readable = !state.readable; apply(); });
    document.getElementById('a11y-reset').addEventListener('click', function () { state = { font: 1 }; apply(); });

    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
