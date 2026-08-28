/* script.js (updated)
   - Existing features: nav toggle, theme toggle, region selector + HK gating
   - Added: timeline expand/collapse and university filter
*/

/* Helpers */
const el = (sel) => document.querySelector(sel);
const els = (sel) => Array.from(document.querySelectorAll(sel));

/* Year placeholders */
const yearEls = els('#year, #year-about, #year-finance, #year-phone, #year-mustread, #year-timeline');
yearEls.forEach(e => { if(e) e.textContent = new Date().getFullYear(); });

/* NAV toggle (mobile) */
els('.nav-toggle').forEach(btn=>{
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('aria-controls') || btn.dataset.controls;
    const nav = document.getElementById(targetId) || document.querySelector('.nav-list');
    if(!nav) return;
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    nav.style.display = expanded ? '' : (nav.style.display === 'flex' ? '' : 'flex');
  });
});

/* Theme toggle */
function setTheme(t) {
  if(t === 'dark') document.body.classList.add('theme-dark');
  else document.body.classList.remove('theme-dark');
  const buttons = els('[id^=theme-toggle]');
  buttons.forEach(b => b.setAttribute('aria-pressed', String(t === 'dark')));
  localStorage.setItem('site-theme', t);
}
els('[id^=theme-toggle]').forEach(btn => {
  btn.addEventListener('click', () => {
    const current = localStorage.getItem('site-theme') || 'light';
    setTheme(current === 'light' ? 'dark' : 'light');
  });
});
setTheme(localStorage.getItem('site-theme') || 'light');

/* Region selector logic */
function getRegion() { return localStorage.getItem('site-region') || 'Hong Kong'; }
function setRegion(r) {
  localStorage.setItem('site-region', r);
  els('select[id^="region-select"]').forEach(s => { s.value = r; });
}
els('select[id^="region-select"]').forEach(select => {
  select.value = getRegion();
  select.addEventListener('change', (e) => setRegion(e.target.value));
});

/* HK-only content gating (finance, phone, mustread) */
document.addEventListener('DOMContentLoaded', () => {
  const region = getRegion();
  els('select[id^="region-select"]').forEach(s => s.value = region);
  const hkOnlyPages = {
    'finance.html': 'region-warning',
    'phone.html': 'region-warning-phone',
    'mustread.html': 'region-warning-mustread'
  };
  const path = location.pathname.split('/').pop() || 'index.html';
  if(hkOnlyPages[path] && region !== 'Hong Kong') {
    const warnId = hkOnlyPages[path];
    const warnEl = document.getElementById(warnId);
    if(warnEl) warnEl.hidden = false;
    const mainSec = document.querySelector('main');
    if(mainSec){
      mainSec.innerHTML = `
        <section class="container">
          <div class="region-warning" role="status">
            <strong>Under construction — ${region}</strong>
            <p>Content for <em>${region}</em> is not ready yet. Please switch to <strong>Hong Kong</strong> in the region selector to view the complete guidance today.</p>
          </div>
        </section>
      `;
    }
  }

  /* Timeline: init expand/collapse and uni filter (if timeline exists) */
  const timelineList = document.getElementById('timeline-list');
  if(timelineList) {
    // toggle behaviour
    timelineList.querySelectorAll('.timeline-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.timeline-item');
        const body = item.querySelector('.timeline-body');
        if(!body) return;
        const open = body.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });

    // uni filter
    const uniFilter = document.getElementById('uni-filter');
    if(uniFilter) {
      uniFilter.addEventListener('change', (e) => {
        const val = e.target.value;
        // show/hide uni-subitems
        timelineList.querySelectorAll('.uni-subitems').forEach(el=>{
          const uni = el.getAttribute('data-uni');
          if(val === 'all') { el.style.display = ''; }
          else { el.style.display = (uni === val ? '' : 'none'); }
        });
      });
      // initialize (set to current selection or all)
      uniFilter.dispatchEvent(new Event('change'));
    }
  }
});

/* Smooth scroll for same-page anchors */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', function(e){
    const target = document.querySelector(this.getAttribute('href'));
    if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth'}); }
  });
});

// attach click handlers to any element with class "theme-toggle"
document.querySelectorAll('.theme-toggle').forEach(btn=>{
  // avoid binding multiple times if script runs twice
  if(btn.dataset.themeHandlerAttached) return;
  btn.dataset.themeHandlerAttached = '1';
  btn.addEventListener('click', ()=>{
    const current = document.body.classList.contains('theme-dark') ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
});