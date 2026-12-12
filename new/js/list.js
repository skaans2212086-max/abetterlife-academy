/* 블랭크 — 상품 목록 페이지 */
(function () {
  'use strict';

  var PER_PAGE = 12; // 한 쪽에 보여줄 상품 수

  /* ---------- 헤더: 스크롤하면 한 줄로 (시안 1과 같음) ---------- */
  var gh = document.getElementById('gh');
  var ghWrap = document.querySelector('.gh-wrap');

  function syncHeaderHeight() {
    if (!gh.classList.contains('is-compact')) ghWrap.style.height = gh.offsetHeight + 'px';
  }
  function onScroll() {
    var compact = window.scrollY > ghWrap.offsetHeight;
    if (compact !== gh.classList.contains('is-compact')) gh.classList.toggle('is-compact', compact);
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

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', syncHeaderHeight);
  syncHeaderHeight();
  onScroll();

  /* ---------- 어느 묶음을 보여줄지 : 주소의 ?cat= ---------- */
  var params = new URLSearchParams(location.search);
  var sections = [].slice.call(document.querySelectorAll('.lp-cat'));
  var active = sections.filter(function (s) { return s.getAttribute('data-cat') === params.get('cat'); })[0] || sections[0];
  sections.forEach(function (s) { s.hidden = s !== active; });
  document.title = active.querySelector('.lp-title').textContent + ' · 블랭크';

  /* 머리글 메뉴에 지금 분류 표시 + 맨 아래 '분류별로 둘러보기'에서 지금 분류는 빼기 */
  var catKey = active.getAttribute('data-cat');
  document.querySelectorAll('.gh-nav a[href="list.html?cat=' + catKey + '"]').forEach(function (a) {
    a.setAttribute('aria-current', 'page');
  });
  document.querySelectorAll('.browse-list [data-cat]').forEach(function (li) {
    li.hidden = li.getAttribute('data-cat') === catKey;
  });

  var grid = active.querySelector('.lp-grid');
  var pager = active.querySelector('.lp-pager');
  var sortBtns = [].slice.call(active.querySelectorAll('.lp-sort button'));
  var original = [].slice.call(grid.children); // 적힌 순서 = 최신순
  var items = original.slice();
  var current = 1;

  /* ---------- 정렬 : 최신순(적힌 순서) / 판매순(data-sales 큰 순) ---------- */
  function sales(el) {
    var n = parseFloat((el.getAttribute('data-sales') || '').replace(/,/g, ''));
    return isNaN(n) ? -1 : n;
  }
  function sortBy(kind) {
    items = original.slice();
    if (kind === 'sales') {
      items.sort(function (a, b) { return sales(b) - sales(a) || original.indexOf(a) - original.indexOf(b); });
    }
    items.forEach(function (el) { grid.appendChild(el); });
    sortBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sort') === kind); });
    show(1, false);
  }
  sortBtns.forEach(function (b) {
    b.addEventListener('click', function () { sortBy(b.getAttribute('data-sort')); });
  });

  /* ---------- 쪽 번호 ---------- */
  var ARROW = {
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };
  function pageBtn(html, page, label, disabled, isCurrent) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = html;
    b.setAttribute('aria-label', label);
    if (disabled) b.disabled = true;
    if (isCurrent) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', function () { show(page, true); });
    return b;
  }
  function show(page, scroll) {
    var pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
    current = Math.min(Math.max(page, 1), pages);
    items.forEach(function (el, i) {
      el.hidden = Math.floor(i / PER_PAGE) + 1 !== current;
    });
    pager.innerHTML = '';
    pager.appendChild(pageBtn(ARROW.prev, current - 1, '이전 쪽', current === 1));
    for (var p = 1; p <= pages; p++) pager.appendChild(pageBtn(String(p), p, p + '쪽', false, p === current));
    pager.appendChild(pageBtn(ARROW.next, current + 1, '다음 쪽', current === pages));
    if (scroll) {
      var top = active.querySelector('.lp-sort').getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, top) });
    }
  }

  if (!items.length) {
    var empty = document.createElement('p');
    empty.className = 'lp-empty';
    empty.textContent = '준비 중입니다.';
    grid.parentNode.insertBefore(empty, grid);
  }
  sortBy(params.get('sort') === 'sales' || params.get('sort') === 'new' ? params.get('sort') : active.getAttribute('data-sort'));

  /* ---------- 찜하기 ---------- */
  document.querySelectorAll('.card-like').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true');
    });
  });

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

/* 상품 카드 움직이는 썸네일 : 컴퓨터에서 '동작 줄이기'를 켜 둔 사람에게는 멈춘 그림만 */
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  [].forEach.call(document.querySelectorAll('.card-video'), function (v) { v.removeAttribute('autoplay'); v.pause(); });
}
