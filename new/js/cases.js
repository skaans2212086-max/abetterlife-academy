/* 블랭크 — 성공 사례 게시판(cases.html) · 사례 글(case.html) 같이 씀 */
(function () {
  'use strict';

  var PER_PAGE = 10; // 게시판 한 쪽에 보여줄 사례 수 (공지 빼고)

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

  /* ---------- 게시판 (cases.html) ---------- */
  var list = document.getElementById('csList');
  if (list) {
    var rows = [].slice.call(list.querySelectorAll('.cs-row:not([data-pin])'));
    var empty = document.getElementById('csEmpty');
    var count = document.getElementById('csCount');
    var pager = document.getElementById('csPager');
    var tabs = [].slice.call(document.querySelectorAll('.cs-tabs button'));
    var form = document.getElementById('csSearch');
    var board = document.querySelector('.cs-board');

    /* 번호 자동 : 맨 위 사례가 가장 큰 번호 */
    rows.forEach(function (r, i) {
      var no = r.querySelector('.c-no');
      if (no && !no.textContent.trim()) no.textContent = rows.length - i;
    });

    /* 주소에 분야 · 쪽이 적혀 있으면 그대로 (글을 보고 '목록'으로 돌아와도 같은 자리) */
    var params = new URLSearchParams(location.search);
    var state = {
      field: tabs.some(function (t) { return t.getAttribute('data-field') === params.get('field'); }) ? params.get('field') : 'all',
      page: Math.max(1, parseInt(params.get('page'), 10) || 1),
      query: '',
      scope: 'title'
    };

    var ARROW = {
      prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
    };

    function matches(r) {
      if (state.field !== 'all' && r.getAttribute('data-field') !== state.field) return false;
      if (state.query) {
        var cell = r.querySelector(state.scope === 'author' ? '.c-author' : '.c-title');
        if (!cell || cell.textContent.toLowerCase().indexOf(state.query) < 0) return false;
      }
      return true;
    }

    function pageBtn(html, page, label, disabled, current) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = html;
      if (label) b.setAttribute('aria-label', label);
      if (disabled) b.disabled = true;
      if (current) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', function () { state.page = page; render(true); });
      return b;
    }

    function saveToAddress() {
      var p = new URLSearchParams(location.search);
      if (state.field === 'all') p.delete('field'); else p.set('field', state.field);
      if (state.page === 1) p.delete('page'); else p.set('page', state.page);
      var q = p.toString();
      try { history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (err) {}
    }

    function render(scroll) {
      var hits = rows.filter(matches);
      var pages = Math.max(1, Math.ceil(hits.length / PER_PAGE));
      if (state.page > pages) state.page = pages;
      var from = (state.page - 1) * PER_PAGE;
      rows.forEach(function (r) { r.hidden = true; });
      hits.slice(from, from + PER_PAGE).forEach(function (r) { r.hidden = false; });
      empty.hidden = hits.length > 0;
      count.textContent = hits.length;

      tabs.forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-field') === state.field); });

      pager.innerHTML = '';
      if (pages > 1) {
        pager.appendChild(pageBtn(ARROW.prev, state.page - 1, '이전 쪽', state.page === 1));
        for (var i = 1; i <= pages; i++) pager.appendChild(pageBtn(String(i), i, i + '쪽', false, i === state.page));
        pager.appendChild(pageBtn(ARROW.next, state.page + 1, '다음 쪽', state.page === pages));
      }

      saveToAddress();
      if (scroll) {
        var top = board.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: Math.max(0, top) });
      }
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        state.field = t.getAttribute('data-field');
        state.page = 1;
        render(false);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      state.query = form.querySelector('input').value.trim().toLowerCase();
      state.scope = form.querySelector('select').value;
      state.page = 1;
      render(true);
    });
    /* 검색어를 다 지우면 바로 전체로 */
    form.querySelector('input').addEventListener('input', function () {
      if (!this.value.trim() && state.query) { state.query = ''; state.page = 1; render(false); }
    });

    render(false);
  }

  /* ---------- 사례 글 (case.html) : '목록으로' · '목록' ---------- */
  /* 게시판에서 들어왔으면 보던 쪽 · 분야 그대로 돌아가고, 다른 곳에서 바로 들어왔으면 게시판 첫 쪽으로 */
  [].forEach.call(document.querySelectorAll('.cs-back, .cs-list-btn'), function (a) {
    a.addEventListener('click', function (e) {
      var fromBoard = false;
      try {
        var ref = new URL(document.referrer);
        fromBoard = ref.origin === location.origin && /cases\.html$/.test(ref.pathname);
      } catch (err) {}
      if (fromBoard) { e.preventDefault(); history.back(); }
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
