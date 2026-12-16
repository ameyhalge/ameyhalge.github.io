{
const BASE = 'https://cdn.myportfolio.com/f1bd6cff-ee69-4d5a-ae8d-9b1066caf84e/';
// Images can be moved into a local "img/" folder later: set LOCAL = true after running get-images.py
const LOCAL = !!window.LOCAL_IMAGES;
const url = s => {
  if (!s) return '';
  if (!s.startsWith('@')) return s;
  const [file, h] = s.slice(1).split('~');
  return LOCAL ? 'img/' + file : BASE + file + (h ? '?h=' + h : '');
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const S = window.SITE;
const app = document.getElementById('app');
const nav = document.getElementById('nav');
const top = document.querySelector('.top');
document.getElementById('yr').textContent = new Date().getFullYear();

nav.innerHTML = S.nav.map(n => `<a href="#/${n.slug}" data-s="${n.slug}">${esc(n.label)}</a>`).join('');
document.querySelector('.burger').onclick = e => {
  const o = top.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o);
};
addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 10), {passive:true});

// which gallery a project belongs to (first match), for prev/next
const owner = {};
for (const n of S.nav) (S.pages[n.slug]?.covers || []).forEach(c => { owner[c.h] ??= n.slug; });

const card = c => `<a class="card" href="#/${c.h}">
  <div class="ph"><img loading="lazy" src="${esc(url(c.im))}" alt="${esc(c.t)}"></div>
  <h3>${esc(c.t)}</h3>${c.tg ? `<p>${esc(c.tg)}</p>` : ''}</a>`;

function gallery(slug) {
  const p = S.pages[slug], label = S.nav.find(n => n.slug === slug)?.label || '';
  document.title = `${label} — Amey Halge`;
  return `<div class="wrap"><h1 class="page-title">${esc(label)}</h1>
    <div class="grid">${p.covers.map(card).join('')}</div></div>`;
}

let LB = [];
function mod(m) {
  if (m.t != null) return `<div class="txt ${m.al === 'center' ? 'center' : ''}">${m.t}</div>`;
  if (m.e) return m.e.map(src => `<div class="embed"><iframe src="${esc(src)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`).join('');
  let h = '';
  if (m.v) h += m.v.map(v => `<video class="vid mod" src="${esc(v)}" controls playsinline preload="metadata"></video>`).join('');
  if (m.i && m.i.length) {
    if (m.i.length > 4) h += `<div class="mod masonry">${m.i.map(s => { LB.push(url(s)); return `<img loading="lazy" data-i="${LB.length-1}" src="${esc(url(s))}" alt="">`; }).join('')}</div>`;
    else h += `<div class="mod row">${m.i.map(s => { LB.push(url(m.big?.[m.i.indexOf(s)] || s)); return `<div><img loading="lazy" data-i="${LB.length-1}" src="${esc(url(s))}" alt=""></div>`; }).join('')}</div>`;
  }
  if (m.cap) h += `<p class="cap">${m.cap.map(esc).join(' · ')}</p>`;
  return h;
}

function project(slug) {
  const p = S.projects[slug];
  const g = owner[slug], covers = S.pages[g]?.covers || [];
  const c = covers.find(x => x.h === slug) || {};
  const i = covers.findIndex(x => x.h === slug);
  const prev = covers[i - 1], next = covers[i + 1];
  LB = [];
  document.title = `${p.title || c.t} — Amey Halge`;
  const others = covers.filter(x => x.h !== slug).slice(0, 3);
  return `<article class="proj">
    <div class="proj-head"><h1>${esc(c.t || p.title)}</h1>
      ${c.tg ? `<div class="tags">${esc(c.tg)}</div>` : ''}
      ${c.de ? `<div class="desc">${esc(c.de)}</div>` : ''}</div>
    ${p.mods.map(mod).join('')}
    <nav class="pager">
      ${prev ? `<a href="#/${prev.h}"><small>Previous</small>${esc(prev.t)}</a>` : '<span></span>'}
      ${next ? `<a href="#/${next.h}" style="text-align:right"><small>Next</small>${esc(next.t)}</a>` : '<span></span>'}
    </nav>
    ${others.length ? `<section class="more"><h2>You may also like</h2><div class="grid">${others.map(card).join('')}</div></section>` : ''}
  </article>`;
}

function bio() {
  const b = S.bio;
  document.title = 'Bio — Amey Halge';
  return `<div class="bio">
    <div>${b.paras.map(p => `<p>${esc(p)}</p>`).join('')}
      <div class="contact">
        <p>Phone — <a href="tel:${esc(b.phone.replace(/\s/g,''))}">${esc(b.phone)}</a></p>
        <p>Email — ${b.emails.map(e => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join(' ; ')}</p>
      </div>
      <div class="social">${b.social.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.l)}</a>`).join('')}</div>
    </div>
    <div class="pic"><img src="${esc(url(b.photo))}" alt="Portrait of Amey Halge"></div>
  </div>
  <div class="skills">${b.skills.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
}

function render() {
  const slug = location.hash.replace(/^#\/?/, '') || S.home;
  let html;
  if (slug === 'bio') html = bio();
  else if (S.pages[slug]) html = gallery(slug);
  else if (S.projects[slug]) html = project(slug);
  else html = gallery(S.home);
  app.innerHTML = html;
  const active = slug === 'bio' ? 'bio' : (S.pages[slug] ? slug : owner[slug]);
  nav.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.s === active));
  top.classList.remove('open');
  scrollTo(0, 0);
}
addEventListener('hashchange', render);
render();

// side-by-side images: give each its width in proportion to its shape, so rows line up
app.addEventListener('load', e => {
  const im = e.target;
  if (im.tagName === 'IMG' && im.parentElement.parentElement.classList.contains('row') && im.parentElement.parentElement.children.length > 1 && im.naturalHeight)
    im.parentElement.style.flex = `${im.naturalWidth / im.naturalHeight} 1 0`;
}, true);

// lightbox
const lb = document.getElementById('lb'), lbi = lb.querySelector('img');
let cur = 0;
const show = n => { cur = (n + LB.length) % LB.length; lbi.src = LB[cur]; };
app.addEventListener('click', e => {
  const im = e.target.closest('img[data-i]'); if (!im) return;
  show(+im.dataset.i); lb.hidden = false; lb.querySelector('.lb-x').focus();
});
lb.querySelector('.lb-x').onclick = () => lb.hidden = true;
lb.querySelector('.lb-p').onclick = () => show(cur - 1);
lb.querySelector('.lb-n').onclick = () => show(cur + 1);
lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });
addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') lb.hidden = true;
  if (e.key === 'ArrowLeft') show(cur - 1);
  if (e.key === 'ArrowRight') show(cur + 1);
});
}
