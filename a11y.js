(function () {
  var root = document.documentElement;
  var KEY = 'pardo_a11y_v1';
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { state = {}; }
  if (typeof state.font !== 'number') state.font = 1;

  // סמן מוגדל רלוונטי רק למי שיש לו עכבר
  var hasMouse = !window.matchMedia || window.matchMedia('(any-pointer: fine)').matches;
  var cursorUrl = function (path, x, y) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24"><path d="' + path + '" fill="#000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>') + '") ' + x + ' ' + y;
  };
  var ARROW = cursorUrl('M3 2v17l4.6-4.3L10.6 22l3.2-1.4-3-7H17z', 6, 4) + ',auto';
  var HAND = cursorUrl('M8 11V3.6a1.6 1.6 0 0 1 3.2 0V9l6.9 1.5c1 .2 1.7 1.1 1.6 2.1l-.6 5.6c-.2 2-1.800 3.300-3.700 3.300h-3.200c-1.200 0-2.300-.6-3-1.600L4.300 14.200c-.9-1.300.8-2.700 1.900-1.700z', 18, 4) + ',pointer';

  var css = ''
    + '#a11y-btn{position:fixed;bottom:18px;inset-inline-start:18px;z-index:9999;width:56px;height:56px;border-radius:50%;'
    + 'background:#5e2b3a;color:#f7efe9;border:2px solid #f7efe9;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;'
    + 'display:flex;align-items:center;justify-content:center;font-size:28px;line-height:1;}'
    + '#a11y-btn:hover{background:#4a2230;}'
    + '#a11y-panel{position:fixed;bottom:84px;inset-inline-start:18px;z-index:9999;width:280px;max-width:calc(100vw - 36px);'
    + 'background:#fff;color:#3d2a2e;border:1px solid #b79891;border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);'
    + 'padding:16px;font-family:Assistant,sans-serif;display:none;max-height:calc(100vh - 100px);max-height:calc(100dvh - 100px);overflow-y:auto;overscroll-behavior:contain;}'
    + '#a11y-panel.open{display:block;}'
    + '#a11y-panel h2{font-family:"Frank Ruhl Libre",serif;color:#5e2b3a;font-size:min(1.15rem,26px);margin:0 0 10px;text-align:center;}'
    + '#a11y-panel .a11y-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}'
    + '#a11y-panel button.opt{background:#f7f2ea;border:1px solid #d9c7bf;border-radius:9px;padding:10px 8px;cursor:pointer;'
    + 'font-size:min(.9rem,20px);color:#3d2a2e;font-family:inherit;text-align:center;}'
    + '#a11y-panel button.opt:hover{border-color:#5e2b3a;}'
    + '#a11y-panel button.opt.active{background:#5e2b3a;color:#f7efe9;border-color:#5e2b3a;}'
    + '#a11y-panel .a11y-reset{grid-column:1 / -1;background:#efe6d8;}'
    + '#a11y-panel .a11y-wide{grid-column:1 / -1;}'
    + '#a11y-panel .a11y-report{display:block;margin-top:10px;padding:10px 8px;border:1px solid #5e2b3a;border-radius:9px;color:#5e2b3a;text-align:center;font-size:min(.9rem,20px);font-weight:700;text-decoration:none;}'
    + '#a11y-ruler{position:fixed;left:0;right:0;top:40%;height:3.2em;z-index:9990;pointer-events:none;display:none;'
    + 'background:rgba(255,212,0,.2);border-top:3px solid #5e2b3a;border-bottom:3px solid #5e2b3a;box-sizing:border-box;transform:translateY(-50%);}'
    + 'html.a11y-ruler #a11y-ruler{display:block;}'
    + 'html.a11y-contrast #a11y-ruler{border-color:#ffd400;}'
    + '#a11y-panel .a11y-stmt{display:block;text-align:center;margin-top:12px;color:#5e2b3a;text-decoration:underline;font-size:min(.85rem,19px);}'
    + '#a11y-skip{position:fixed;top:-100px;right:16px;z-index:10000;background:#5e2b3a;color:#fff;padding:12px 22px;border-radius:0 0 12px 12px;'
    + 'font-family:Assistant,sans-serif;font-weight:700;text-decoration:underline;}'
    + '#a11y-skip:focus{top:0;outline:3px solid #fff;outline-offset:-6px;}'
    + 'main:focus{outline:none;}'
    + '#a11y-btn:focus-visible,#a11y-panel button:focus-visible,#a11y-panel a:focus-visible{outline:3px solid #5e2b3a;outline-offset:2px;}'
    + '#a11y-btn:focus-visible{box-shadow:0 0 0 2px #fff;outline-offset:4px;}'
    + 'html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation:none !important;transition:none !important;}'
    // effect classes
    + 'html.a11y-readable, html.a11y-readable *{font-family:Arial,"Assistant",sans-serif !important;letter-spacing:.01em !important;}'
    + 'html.a11y-spacing :is(p,li,td,th,label,dd,dt,blockquote,summary,h1,h2,h3,h4,figcaption){line-height:2 !important;}'
    + 'html.a11y-spacing :is(p,li,td,th,label,dd,dt,blockquote,summary,h1,h2,h3,h4,figcaption,a,button,span,strong){letter-spacing:.12em !important;word-spacing:.16em !important;}'
    // טקסט מוגדל: מונעים גלישה מהמסך בתפריט העליון, בשורת הרשתות ובכרטיסיות
    + 'html.a11y-big nav .h-20{height:auto !important;min-height:80px;flex-wrap:wrap;gap:8px;padding:8px 0;}'
    + 'html.a11y-big nav .h-14{height:56px !important;width:56px !important;}'
    + 'html.a11y-big nav .items-baseline{flex-wrap:wrap;gap:6px 24px !important;}'
    + 'html.a11y-big :is(.gap-6,.gap-7,.gap-8){flex-wrap:wrap;}'
    + 'html.a11y-big .shrink-0.flex{flex-shrink:1 !important;flex-wrap:wrap;}'
    + 'html.a11y-big .flex > .flex-1{min-width:min(100%,16rem);}'
    + 'html.a11y-big .cat-header{flex-wrap:wrap;}'
    + 'html.a11y-big .cat-header > img,html.a11y-big .cat-header > div.shrink-0{width:112px !important;height:112px !important;}'
    + 'html.a11y-big :is(h1,h2,h3,p,li,a,span){overflow-wrap:break-word;}'
    + 'html.a11y-big :is(.px-5,.px-6,.px-7,.px-8,.px-9){padding-left:18px !important;padding-right:18px !important;}'
    + 'html.a11y-big :is(.p-8,.p-6){padding:22px !important;}'
    + 'html.a11y-big .shrink-0.flex{max-width:100%;}'
    + 'html.a11y-spacing main p{margin-bottom:1.6em !important;}'
    + 'html.a11y-cursor,html.a11y-cursor *{cursor:' + ARROW + ' !important;}'
    + 'html.a11y-cursor :is(a,button,label,select,summary,[role="button"]),html.a11y-cursor :is(a,button,label,summary,[role="button"]) *{cursor:' + HAND + ' !important;}'
    + 'html.a11y-links a{text-decoration:underline !important;background:#fff2b8 !important;color:#3d2a2e !important;box-shadow:0 0 0 2px #fff2b8;}'
    + 'html.a11y-gray, html.a11y-gray body{filter:grayscale(1) !important;}'
    + 'html.a11y-contrast, html.a11y-contrast body{background:#000 !important;color:#fff !important;}'
    + 'html.a11y-contrast .card,html.a11y-contrast .bg-cream-alt,html.a11y-contrast section,html.a11y-contrast nav,html.a11y-contrast footer{background:#000 !important;}'
    + 'html.a11y-contrast h1,html.a11y-contrast h2,html.a11y-contrast h3,html.a11y-contrast p,html.a11y-contrast label,html.a11y-contrast summary,html.a11y-contrast div,html.a11y-contrast strong,html.a11y-contrast td,html.a11y-contrast th,html.a11y-contrast blockquote,html.a11y-contrast span,html.a11y-contrast li,html.a11y-contrast a{color:#fff !important;}'
    + 'html.a11y-contrast a{color:#ffd400 !important;}'
    + 'html.a11y-contrast .btn-wine{background:#ffd400 !important;color:#000 !important;}'
    + 'html.a11y-contrast .btn-wine *{color:#000 !important;}'
    + 'html.a11y-contrast main *:not(img):not(video):not(iframe):not(.btn-wine):not(svg):not(path):not(input):not(select):not(option):not(textarea){background-color:#000 !important;}'
    + 'html.a11y-contrast [role="main"] *:not(img):not(canvas):not(input):not(select):not(option):not(textarea){background-color:#000 !important;color:#fff !important;}'
    + 'html.a11y-contrast [role="main"] .chip input:checked + span,html.a11y-contrast [role="main"] button{background:#ffd400 !important;color:#000 !important;}'
    + 'html.a11y-contrast .bg-wine{background:#000 !important;color:#fff !important;border:1px solid #fff;}'
    + 'html.a11y-contrast nav div,html.a11y-contrast #mobile-menu{background-color:#000 !important;}'
    + 'html.a11y-contrast *:focus-visible{outline-color:#ffd400 !important;}'
    + 'html.a11y-contrast #a11y-panel,html.a11y-contrast #a11y-panel *,html.a11y-contrast #share-panel,html.a11y-contrast #share-panel *{background:#000 !important;color:#fff !important;border-color:#fff !important;}'
    + 'html.a11y-contrast #a11y-panel button.active{background:#ffd400 !important;color:#000 !important;}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function apply() {
    root.style.fontSize = Math.round(state.font * 100) + '%';
    root.classList.toggle('a11y-readable', !!state.readable);
    root.classList.toggle('a11y-links', !!state.links);
    root.classList.toggle('a11y-gray', !!state.gray);
    root.classList.toggle('a11y-contrast', !!state.contrast);
    root.classList.toggle('a11y-still', !!state.still);
    root.classList.toggle('a11y-big', state.font > 1.25);
    root.classList.toggle('a11y-spacing', !!state.spacing);
    root.classList.toggle('a11y-ruler', !!state.ruler);
    root.classList.toggle('a11y-cursor', !!state.cursor && hasMouse);
    if (state.still) document.querySelectorAll('video').forEach(function (v) { v.autoplay = false; v.pause(); });
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    focusableTables();
    ['readable', 'links', 'gray', 'contrast', 'still', 'spacing', 'ruler', 'cursor'].forEach(function (k) {
      var b = document.getElementById(k === 'ruler' ? 'a11y-ruler-btn' : 'a11y-' + k);
      if (b) { b.classList.toggle('active', !!state[k]); b.setAttribute('aria-pressed', String(!!state[k])); }
    });
  }

  // קישור דילוג: הדבר הראשון שמקבל מוקד בטאב, ומעביר ישר לתוכן העמוד
  function addSkipLink() {
    var main = document.querySelector('main, [role="main"]');
    if (!main) return;
    if (!main.id) main.id = 'main-content';
    main.setAttribute('tabindex', '-1');
    var skip = document.createElement('a');
    skip.id = 'a11y-skip';
    skip.href = '#' + main.id;
    skip.textContent = 'דילוג לתוכן העמוד';
    skip.addEventListener('click', function (e) { e.preventDefault(); main.focus({ preventScroll: true }); main.scrollIntoView(); });
    document.body.insertBefore(skip, document.body.firstChild);
  }

  // טבלה שנגללת לצדדים: מאפשרים לגלול אותה גם מהמקלדת
  function focusableTables() {
    document.querySelectorAll('.overflow-x-auto').forEach(function (box) {
      if (box.scrollWidth <= box.clientWidth + 1 || box.querySelector('a,button')) return;
      box.tabIndex = 0;
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'טבלה, אפשר לגלול לצדדים');
    });
  }

  function build() {
    addSkipLink();
    focusableTables();
    window.addEventListener('load', focusableTables);
    window.addEventListener('resize', focusableTables);
    var btn = document.createElement('button');
    btn.id = 'a11y-btn';
    btn.setAttribute('aria-label', 'תפריט נגישות');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'a11y-panel');
    btn.innerHTML = '<span aria-hidden="true">&#9855;</span>';

    var panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'הגדרות נגישות');
    var reportUrl = 'https://wa.me/972552845920?text=' + encodeURIComponent('היי כוכבית, נתקלתי בבעיית נגישות באתר.\nהעמוד: ' + location.origin + location.pathname + '\nמה לא עבד: ');
    panel.innerHTML =
      '<h2>תפריט נגישות</h2>' +
      '<div class="a11y-grid">' +
      '<button type="button" class="opt" id="a11y-font-plus">א+ הגדלת טקסט</button>' +
      '<button type="button" class="opt" id="a11y-font-minus">א- הקטנת טקסט</button>' +
      '<button type="button" class="opt" id="a11y-contrast">ניגודיות גבוהה</button>' +
      '<button type="button" class="opt" id="a11y-gray">גווני אפור</button>' +
      '<button type="button" class="opt" id="a11y-links">הדגשת קישורים</button>' +
      '<button type="button" class="opt" id="a11y-readable">גופן קריא</button>' +
      '<button type="button" class="opt" id="a11y-spacing">ריווח טקסט</button>' +
      '<button type="button" class="opt" id="a11y-ruler-btn">סרגל קריאה</button>' +
      (hasMouse ? '<button type="button" class="opt" id="a11y-cursor">סמן גדול</button>' : '') +
      '<button type="button" class="opt' + (hasMouse ? '' : ' a11y-wide') + '" id="a11y-still">עצירת אנימציות</button>' +
      '<button type="button" class="opt a11y-reset" id="a11y-reset">איפוס הגדרות</button>' +
      '</div>' +
      '<a class="a11y-report" href="' + reportUrl + '" target="_blank" rel="noopener">נתקלת בבעיית נגישות? כתבו לי בוואטסאפ</a>' +
      '<a class="a11y-stmt" href="accessibility.html">להצהרת הנגישות</a>';

    document.body.appendChild(btn);
    document.body.appendChild(panel);

    // סרגל קריאה: עוקב אחרי העכבר, האצבע, או הרכיב שבמוקד המקלדת
    var ruler = document.createElement('div');
    ruler.id = 'a11y-ruler';
    ruler.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ruler);
    function moveRuler(y) { if (state.ruler) ruler.style.top = Math.max(0, Math.min(window.innerHeight, y)) + 'px'; }
    document.addEventListener('mousemove', function (e) { moveRuler(e.clientY); }, { passive: true });
    ['touchstart', 'touchmove'].forEach(function (ev) {
      document.addEventListener(ev, function (e) { if (e.touches[0] && !panel.contains(e.target)) moveRuler(e.touches[0].clientY); }, { passive: true });
    });
    document.addEventListener('focusin', function (e) {
      if (panel.contains(e.target) || e.target === btn || e.target.tagName === 'MAIN') return;
      var box = e.target.getBoundingClientRect();
      moveRuler(box.top + Math.min(box.height / 2, 40));
    });

    function setOpen(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    }
    btn.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !panel.classList.contains('open')) return;
      var inside = panel.contains(document.activeElement);
      setOpen(false);
      if (inside) btn.focus();
    });

    document.getElementById('a11y-font-plus').addEventListener('click', function () { state.font = Math.min(2, state.font + 0.1); apply(); });
    document.getElementById('a11y-font-minus').addEventListener('click', function () { state.font = Math.max(0.9, state.font - 0.1); apply(); });
    document.getElementById('a11y-contrast').addEventListener('click', function () { state.contrast = !state.contrast; apply(); });
    document.getElementById('a11y-gray').addEventListener('click', function () { state.gray = !state.gray; apply(); });
    document.getElementById('a11y-links').addEventListener('click', function () { state.links = !state.links; apply(); });
    document.getElementById('a11y-readable').addEventListener('click', function () { state.readable = !state.readable; apply(); });
    document.getElementById('a11y-still').addEventListener('click', function () { state.still = !state.still; apply(); });
    document.getElementById('a11y-spacing').addEventListener('click', function () { state.spacing = !state.spacing; apply(); });
    document.getElementById('a11y-ruler-btn').addEventListener('click', function () { state.ruler = !state.ruler; apply(); });
    if (hasMouse) document.getElementById('a11y-cursor').addEventListener('click', function () { state.cursor = !state.cursor; apply(); });
    document.getElementById('a11y-reset').addEventListener('click', function () { state = { font: 1 }; apply(); });

    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
