/* ============================================================
   공통 헤더(네비게이션) + 하단 정보 바 + 푸터
   ─ 메인(index.html)과 모든 하위 페이지가 함께 사용합니다.
   ─ 이 파일은 수정할 필요 없습니다. 내용은 data.js 에서 관리됩니다.
   ============================================================ */

/* 현재 페이지가 pages 폴더 안인지 판단해서 경로 앞에 붙일 접두어 결정
   (index.html 은 '' , pages/xxx.html 은 '../') */
const IN_PAGES = location.pathname.includes('/pages/');
const ROOT = IN_PAGES ? '../' : '';

function _(id){ return document.getElementById(id); }

/* 화살표 아이콘 */
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12h15M13.5 6l6 6-6 6"/></svg>';

/* ---------- 상담사 이력 HTML 만들기 (index + 상담사 소개 페이지 공용) ---------- */
function buildCareerHTML(c){
  function list(items){ return `<ul class="career-list">${items.map(i=>`<li>${i}</li>`).join('')}</ul>`; }
  function block(label, items){ return `<div class="prof-block"><h4 class="prof-label">${label}</h4>${list(items)}</div>`; }
  let html = '';
  if(c.highlights && c.highlights.length) html += `<ul class="career-list career-top">${c.highlights.map(i=>`<li>${i}</li>`).join('')}</ul>`;
  if(c.education && c.education.length) html += block('학력', c.education);
  if(c.licenses && c.licenses.length) html += block('자격', c.licenses);
  if(c.more && c.more.length){
    const inner = c.more.map(g=>block(g.group, g.items)).join('');
    html += `<details class="prof-toggle">
      <summary><span class="pt-txt">전체 이력 더보기</span><span class="pt-ico" aria-hidden="true">＋</span></summary>
      <div class="prof-more">${inner}</div>
    </details>`;
  }
  return html;
}

/* target(메뉴 목적지)을 실제 링크 주소로 변환 */
function resolveTarget(t){
  if(!t || t==='#') return '#';
  if(t==='apply') return SITE.applyForm;
  if(t==='blog')  return SITE.blogUrl;
  if(t==='brunch')return SITE.brunchUrl;
  if(t==='tour')  return ROOT + 'index.html#tour'; // 둘러보기: 메인으로 가서 팝업
  if(t.startsWith('http')) return t;
  return ROOT + t; // pages/xxx.html 같은 내부 경로
}

/* ---------- 지금 보고 있는 페이지 찾기 ---------- */
const HERE = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
const isHere = t => IN_PAGES && !!t && t.startsWith('pages/') && t.slice(6).replace(/\.html$/, '') === HERE;
const HERE_GROUP = SITE.nav.find(g => (g.items || []).some(i => isHere(i.target)));
const TEL = 'tel:' + SITE.phone.replace(/[^0-9+]/g, '');

function navLink(it){
  const t = it.target || '';
  const ext = (t==='apply' || t==='blog' || t==='brunch' || t.startsWith('http')) ? ' target="_blank" rel="noopener"' : '';
  return `<a href="${resolveTarget(t)}" data-target="${t}"${ext}${isHere(t) ? ' aria-current="page"' : ''}>${it.label}</a>`;
}

/* ---------- 헤더(네비게이션) 만들기 ---------- */
function renderHeader(){
  const host = _('siteHeader');
  if(!host) return;

  const logo = SITE.logo ? `<img class="brand-logo" src="${ROOT}images/${SITE.logo}" alt="">` : '';
  const navHtml = SITE.nav.map((g,i)=> g.cta
    ? `<a class="nav-cta" href="${resolveTarget(g.target)}">${g.title}<span class="nc-arw" aria-hidden="true">→</span></a>`
    : `<div class="nav-group${g===HERE_GROUP ? ' here' : ''}">
        <button type="button" class="nav-title" aria-expanded="false" aria-controls="navDrop${i}">${g.title}</button>
        <div class="nav-drop" id="navDrop${i}">${(g.items||[]).map(navLink).join('')}</div>
      </div>`).join('');

  host.style.display = 'contents';   // 상단 바가 스크롤해도 위에 붙어 있도록
  host.innerHTML = `
    <header class="topbar">
      <div class="topbar-in">
        <a href="${ROOT}index.html" class="brand">${logo}<span class="txt">${SITE.centerName}</span></a>
        <nav class="mainnav" id="mainnav" aria-label="주 메뉴"><div class="mainnav-inner">${navHtml}</div></nav>
        <a class="top-apply" href="${SITE.applyForm}" target="_blank" rel="noopener">상담 예약</a>
        <button type="button" class="nav-toggle" id="navToggle" aria-label="메뉴" aria-expanded="false" aria-controls="mainnav"><i></i><i></i></button>
      </div>
    </header>`;

  const nav = _('mainnav'), toggle = _('navToggle');
  function closeGroups(){
    host.querySelectorAll('.nav-group.open').forEach(g=>{
      g.classList.remove('open');
      g.querySelector('.nav-title').setAttribute('aria-expanded','false');
    });
  }
  function setMenu(open){
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if(!open) closeGroups();
  }
  // 둘러보기: 메인에서는 팝업, 하위 페이지에서는 메인으로 이동
  host.querySelectorAll('a[data-target="tour"]').forEach(a=>{
    a.addEventListener('click', e=>{
      if(typeof openTour === 'function' && !IN_PAGES){ e.preventDefault(); openTour(); }
    });
  });
  // 카테고리 제목을 누르면 펼치기 (터치 기기 포함)
  host.querySelectorAll('.nav-title').forEach(title=>{
    title.addEventListener('click', e=>{
      const group = title.parentElement, wasOpen = group.classList.contains('open');
      closeGroups();
      if(!wasOpen){ group.classList.add('open'); title.setAttribute('aria-expanded','true'); }
      e.stopPropagation();
    });
  });
  host.querySelectorAll('.nav-drop a').forEach(a=> a.addEventListener('click', ()=> setMenu(false)));
  toggle.addEventListener('click', e=>{ e.stopPropagation(); setMenu(!nav.classList.contains('open')); });
  document.addEventListener('click', closeGroups);
  document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ setMenu(false); document.activeElement?.blur(); } });
  matchMedia('(max-width:1180px)').addEventListener('change', ()=> setMenu(false));
}

/* ---------- 하단 만들기 ---------- */
function renderFooter(){
  const host = _('siteFooter');
  if(!host) return;
  const channels = [['인스타그램',SITE.instagramUrl],['유튜브',SITE.youtubeUrl]]
    .filter(c=>c[1]).map(c=>`<a href="${c[1]}" target="_blank" rel="noopener">${c[0]}</a>`).join('');
  const biz = [
    SITE.representative ? '대표 '+SITE.representative : '',
    SITE.businessNumber ? '사업자등록번호 '+SITE.businessNumber : '',
    SITE.mailOrderNumber ? '통신판매업 '+SITE.mailOrderNumber : ''
  ].filter(Boolean).map(t=>`<span style="white-space:nowrap">${t}</span>`).join(' · ');

  host.innerHTML = `
    <footer class="site-foot" id="contact">
      <div class="wrap foot-call">
        <div>
          <p>전화로 편하게 문의해 주세요.</p>
          <a class="foot-tel" href="${TEL}">${SITE.phone}</a>
          ${SITE.phone2 ? `<p>${SITE.phone2}</p>` : ''}
        </div>
        <div class="foot-acts"><a class="btn light" href="${SITE.applyForm}" target="_blank" rel="noopener">상담 신청서 작성하기</a></div>
      </div>
      <div class="wrap foot-cols">
        <div><h4>운영시간</h4>${SITE.hours.map(h=>`<div>${h.day} ${h.time}</div>`).join('')}${SITE.hoursNote ? `<div>${SITE.hoursNote}</div>` : ''}</div>
        <div><h4>주소</h4>${SITE.addressBr || SITE.address}</div>
        <div class="ch"><h4>채널</h4>${SITE.blogUrl ? `<a class="blog-btn" href="${SITE.blogUrl}" target="_blank" rel="noopener" aria-label="네이버 블로그"><span class="sns-mark" aria-hidden="true">N</span>블로그</a>` : ''}${channels}${SITE.email ? `<div>${SITE.email}</div>` : ''}</div>
      </div>
      <div class="foot-legal"><div class="wrap">
        <div>${SITE.centerName}${biz ? ' · '+biz : ''}</div>
        <a href="${ROOT}pages/privacy.html">개인정보처리방침</a>
        <p class="foot-copy">© ${SITE.copyrightYear||new Date().getFullYear()} ${SITE.centerName}. All rights reserved.<br>
          이 홈페이지의 사진과 글은 저작권법의 보호를 받으며, 무단 복제·전재·배포를 금합니다.</p>
      </div></div>
    </footer>
    <div class="dock"><a href="${TEL}">전화하기</a><a href="${SITE.applyForm}" target="_blank" rel="noopener">상담 신청하기</a></div>`;
}

/* ---------- 하위 페이지 꾸미기 ----------
   · 상단: 제목 옆에 사진 (메뉴 묶음별 사진은 data.js 의 pageHeroImages)
     센터 안내·인사말은 heroImages 중 한 장이 무작위로 깔립니다.
   · 본문 왼쪽: 같은 묶음의 다른 페이지 목록 + 전화번호 */
function renderSubpage(){
  const hero = document.querySelector('.page-hero');
  if(!hero) return;
  const eyebrow = hero.querySelector('.eyebrow');
  if(eyebrow){ if(HERE_GROUP) eyebrow.textContent = HERE_GROUP.title; else eyebrow.remove(); }

  let pic;
  if(hero.classList.contains('hero-photo') && (SITE.heroImages||[]).length){
    pic = SITE.heroImages[Math.floor(Math.random() * SITE.heroImages.length)];
  }else{
    const map = SITE.pageHeroImages || {};
    pic = map[HERE_GROUP ? HERE_GROUP.title : ''] || map.default;
  }
  if(pic){
    const el = document.createElement('div');
    el.className = 'hero-pic';
    el.style.backgroundImage = `url("${ROOT}images/${pic.src || pic}")`;
    if(pic.pos) el.style.backgroundPosition = pic.pos;
    hero.appendChild(el);
  }

  const body = document.querySelector('.page-body');
  if(!body) return;
  const items = HERE_GROUP ? HERE_GROUP.items : [];
  const side = document.createElement('aside');
  side.className = 'side';
  side.innerHTML = (items.length > 1 ? `<nav class="side-nav" aria-label="${HERE_GROUP.title}">${items.map(navLink).join('')}</nav>` : '')
    + `<div class="side-call">전화 문의<a href="${TEL}">${SITE.phone}</a><span>${SITE.hours.map(h=>h.day+' '+h.time).join('<br>')}</span></div>`;
  body.prepend(side);
  body.classList.add('has-side');
  // 좁은 화면의 가로 목록에서 현재 페이지가 보이도록
  const nav = side.querySelector('.side-nav'), cur = side.querySelector('[aria-current]');
  if(nav && cur) nav.scrollLeft = cur.offsetLeft - 24;
}

/* ---------- 갤러리 입장 전환 ----------
   '사진 구매(갤러리)' 링크를 누르면, 보던 화면이 핸드폰 밝기 낮추듯
   부드럽게 어두워진 뒤 갤러리로 이동합니다. */
function initGalleryDim(){
  document.addEventListener('click', e=>{
    if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button!==0) return; // 새 탭 열기 등은 그대로
    let a = e.target;
    while(a && a.tagName!=='A') a = a.parentElement;
    if(!a) return;
    const href = a.getAttribute('href')||'';
    if(href.indexOf('gallery.html')===-1 || a.target==='_blank') return;
    e.preventDefault();
    const ov = document.createElement('div');
    ov.id = 'galleryDim';
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#e2e1dd;opacity:0;transition:opacity .85s ease;pointer-events:none';
    document.body.appendChild(ov);
    requestAnimationFrame(()=> requestAnimationFrame(()=> ov.style.opacity='1'));
    setTimeout(()=>{ location.href = href; }, 870);
  });
  // 뒤로가기로 돌아왔을 때 어둠이 남지 않도록 제거
  window.addEventListener('pageshow', ()=>{
    const ov = document.getElementById('galleryDim');
    if(ov) ov.remove();
  });
}

/* ---------- 갤러리에서 돌아왔을 때 ----------
   어두운 화면에서 시작해, 사이트가 서서히 밝아지며 나타납니다. */
function initArriveFade(){
  let arrived = false;
  try{
    arrived = sessionStorage.getItem('sydArrive')==='1';
    if(arrived) sessionStorage.removeItem('sydArrive');
  }catch(e){}
  if(!arrived) return;
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;opacity:1;transition:opacity 1.1s ease;pointer-events:none';
  document.body.appendChild(ov);
  requestAnimationFrame(()=> requestAnimationFrame(()=>{ ov.style.opacity='0'; }));
  setTimeout(()=> ov.remove(), 1300);
}

renderHeader();
renderFooter();
renderSubpage();
initGalleryDim();
initArriveFade();
