/* 블랭크 — 상품 상세페이지 */
(function () {
  'use strict';

  /* ---------- 헤더: 스크롤하면 한 줄로 (시안 1과 같음) ---------- */
  var gh = document.getElementById('gh');
  var ghWrap = document.querySelector('.gh-wrap');

  function syncHeaderHeight() {
    if (!gh.classList.contains('is-compact')) ghWrap.style.height = gh.offsetHeight + 'px';
  }
  function onScroll() {
    var compact = window.scrollY > ghWrap.offsetHeight;
    if (compact !== gh.classList.contains('is-compact')) gh.classList.toggle('is-compact', compact);
    if (topBtn) topBtn.classList.toggle('on', window.scrollY > 600);
  }

  /* 모바일 검색 열기 */
  var searchBtn = document.getElementById('ghSearchBtn');
  var searchForm = document.getElementById('ghSearch');
  searchBtn.addEventListener('click', function () {
    var open = gh.classList.toggle('search-open');
    searchBtn.setAttribute('aria-expanded', open);
    syncHeaderHeight();
    if (open) searchForm.querySelector('input').focus();
  });
  searchForm.addEventListener('submit', function (e) { e.preventDefault(); }); // 검색 기능은 다음 단계

  /* 무료자료 드롭다운: 터치 기기에서는 첫 탭에 메뉴만 열기 */
  var dd = document.getElementById('dd');
  var ddBtn = dd.querySelector('.dd-btn');
  ddBtn.addEventListener('click', function (e) {
    var hoverable = window.matchMedia('(hover: hover)').matches;
    var desktop = window.innerWidth > 860;
    if (desktop && !hoverable && !dd.classList.contains('open')) {
      e.preventDefault();
      dd.classList.add('open');
    }
  });
  document.addEventListener('click', function (e) {
    if (!dd.contains(e.target)) dd.classList.remove('open');
  });

  /* ---------- 맨 위로 ---------- */
  var topBtn = document.getElementById('pdTop');
  topBtn.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', syncHeaderHeight);
  syncHeaderHeight();
  onScroll();

  /* ---------- 실제 결과물: 개수 표시 + 화살표로 넘기기 ---------- */
  var list = document.getElementById('pdResults');
  var prev = document.getElementById('pdResultsPrev');
  var next = document.getElementById('pdResultsNext');
  document.getElementById('pdResultsNum').textContent = list.children.length;

  function page() {
    var item = list.firstElementChild;
    var gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    var w = item.offsetWidth + gap;
    return w * Math.max(1, Math.floor((list.clientWidth + gap) / w));
  }
  function updateArrows() {
    prev.hidden = list.scrollLeft < 4;
    next.hidden = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
  }
  prev.addEventListener('click', function () { list.scrollBy({ left: -page() }); });
  next.addEventListener('click', function () { list.scrollBy({ left: page() }); });
  list.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();

  /* ---------- 필요 사양: Windows / Mac 탭 ---------- */
  var tabs = [].slice.call(document.querySelectorAll('.pd-tabs [role="tab"]'));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(n);
      n.focus();
    });
  });

  /* ---------- 자주 묻는 질문: PC는 오른쪽, 폰·태블릿은 상세 소개 아래 ---------- */
  var faq = document.getElementById('pdFaq');
  var aside = document.getElementById('purchase');
  var slot = document.getElementById('pdFaqSlot');
  var wide = window.matchMedia('(min-width: 1024px)');
  function placeFaq() {
    var target = wide.matches ? aside : slot;
    if (faq.parentNode !== target) target.appendChild(faq);
  }
  if (wide.addEventListener) wide.addEventListener('change', placeFaq);
  else wide.addListener(placeFaq);
  placeFaq();

  /* ---------- 시안 안내 상자 : 내 컴퓨터에서 볼 때(또는 주소 끝에 ?draft)만 나옴, 실제 홈페이지에는 없음.
     켜고 끄는 기준은 html 맨 위 작은 코드 (거기서 html 에 is-draft 또는 hide-blanks 를 붙임) ---------- */
  if (document.documentElement.classList.contains('is-draft')) {
    var note = document.createElement('aside');
    note.className = 'draft-note';
    note.innerHTML = '<p><b>시안</b> · 빗금 칸 = 사진 · 영상 자리 · <span class="blank">노란 칸</span> = 채울 내용 <small>(실제 홈페이지에는 노란 칸 · 이 상자 안 보임)</small></p>' +
      '<div><button type="button">노란 칸 표시 끄기</button><button type="button" aria-label="시안 안내 닫기">×</button></div>';
    document.body.appendChild(note);
    var noteBtn = note.querySelectorAll('button');
    noteBtn[0].addEventListener('click', function () {
      var hidden = document.documentElement.classList.toggle('hide-blanks');
      noteBtn[0].textContent = hidden ? '노란 칸 표시 켜기' : '노란 칸 표시 끄기';
    });
    noteBtn[1].addEventListener('click', function () { note.classList.add('gone'); });
  }
})();

/* 뒤로가기 : 이 사이트 안에서 들어왔으면 바로 전 페이지로 돌아감.
   다른 사이트(인스타 · 카톡 등)에서 바로 들어왔으면 사이트 밖으로 나가지 않게 홈(index.html)으로 */
(function () {
  var back = document.querySelector('.pd-back');
  if (!back) return;
  back.addEventListener('click', function (e) {
    var fromHere = false;
    try { fromHere = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (err) {}
    if (location.protocol === 'file:') fromHere = history.length > 1; /* 내 컴퓨터에서 파일로 열어 볼 때 */
    if (fromHere) { e.preventDefault(); history.back(); }
  });
})();
