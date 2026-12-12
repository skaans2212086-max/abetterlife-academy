/* 블랭크 — 메인 홈 (시안 1) */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 헤더: 스크롤하면 한 줄로 ---------- */
  var gh = document.getElementById('gh');
  var ghWrap = document.querySelector('.gh-wrap');

  function syncHeaderHeight() {
    if (!gh.classList.contains('is-compact')) ghWrap.style.height = gh.offsetHeight + 'px';
  }
  function onScroll() {
    var compact = window.scrollY > ghWrap.offsetHeight;
    if (compact !== gh.classList.contains('is-compact')) gh.classList.toggle('is-compact', compact);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', syncHeaderHeight);
  syncHeaderHeight();
  onScroll();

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

  /* ---------- 메인 배너 ---------- */
  var hero = document.getElementById('hero');
  var view = hero.querySelector('.hero-view');
  var track = hero.querySelector('.hero-track');
  var words = [].slice.call(hero.querySelectorAll('.hw')); // 왼쪽 빨간 단어 (배너와 같은 순서)
  var wordNow = 0;
  var originals = [].slice.call(track.children);
  var n = originals.length;
  var cur = hero.querySelector('.hc-cur');
  var playBtn = hero.querySelector('.hc-play');
  var timer = null, paused = reduceMotion;

  hero.querySelector('.hc-total').textContent = n;

  /* 앞뒤로 배너를 한 벌씩 복사해 붙임 → 마지막에서 첫 배너로 넘어갈 때도 끊김 없이 이어지고, 양옆이 늘 보임 */
  function cloneSet() {
    return originals.map(function (s) {
      var c = s.cloneNode(true);
      c.classList.add('is-clone');
      c.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
      return c;
    });
  }
  cloneSet().forEach(function (c) { track.appendChild(c); });
  cloneSet().reverse().forEach(function (c) { track.insertBefore(c, track.firstChild); });
  var all = [].slice.call(track.children);
  var pos = n; // 지금 가운데 있는 칸 (진짜 배너 묶음은 n ~ 2n-1)

  function place(animate) {
    if (!animate) hero.classList.add('no-anim');
    var s = all[pos];
    var x = view.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2);
    track.style.transform = 'translateX(' + x + 'px)';
    all.forEach(function (el, k) {
      var on = k === pos;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', !on);
      el.querySelectorAll('a, button').forEach(function (f) { f.tabIndex = on ? 0 : -1; });
    });
    var real = ((pos - n) % n + n) % n;
    cur.textContent = real + 1;
    showWord(real);
    if (!animate) { void track.offsetWidth; hero.classList.remove('no-anim'); }
  }
  /* 왼쪽 빨간 단어 : 나가는 단어는 위로, 새 단어는 아래에서 올라옴 */
  function showWord(k) {
    if (!words.length || k === wordNow || !words[k]) return;
    var old = words[wordNow];
    old.setAttribute('data-state', 'leaving');
    words[k].setAttribute('data-state', 'active');
    wordNow = k;
    setTimeout(function () {
      if (old === words[wordNow]) return;
      old.style.transition = 'none';
      old.setAttribute('data-state', 'waiting');
      void old.offsetWidth;
      old.style.transition = '';
    }, 600);
  }
  /* 복사본 칸에 멈췄으면 같은 그림의 진짜 칸으로 몰래 옮김 (화면은 그대로) */
  function normalize() {
    var real = ((pos - n) % n + n) % n + n;
    if (real !== pos) { pos = real; place(false); }
  }
  function step(d) {
    if (pos + d < 0 || pos + d >= all.length) normalize();
    pos += d;
    place(true);
    if (reduceMotion) normalize();
  }
  track.addEventListener('transitionend', function (e) {
    if (e.target === track && e.propertyName === 'transform') normalize();
  });

  function stop() { clearInterval(timer); timer = null; }
  function start() { stop(); if (!paused) timer = setInterval(function () { step(1); }, 5000); }

  hero.querySelector('.hc-prev').addEventListener('click', function () { step(-1); start(); });
  hero.querySelector('.hc-next').addEventListener('click', function () { step(1); start(); });
  playBtn.addEventListener('click', function () {
    paused = !paused;
    hero.classList.toggle('paused', paused);
    playBtn.setAttribute('aria-label', paused ? '자동 넘김 시작' : '자동 넘김 멈추기');
    start();
  });
  /* 옆에 흐리게 보이는 배너를 누르면 그 배너로 넘어감 */
  track.addEventListener('click', function (e) {
    var s = e.target.closest('.slide');
    if (!s || s.classList.contains('is-active')) return;
    e.preventDefault();
    step(all.indexOf(s) - pos);
    start();
  });
  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', start);
  window.addEventListener('resize', function () { place(false); });

  var touchX = null;
  hero.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; stop(); }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    touchX = null;
    start();
  });

  if (paused) hero.classList.add('paused');
  place(false);
  start();

  /* ---------- 가로 슬라이드 (화살표) ---------- */
  document.querySelectorAll('[data-rail]').forEach(function (sec) {
    var rail = sec.querySelector('.rail');
    var prev = sec.querySelector('.r-prev');
    var next = sec.querySelector('.r-next');
    if (!rail || !prev || !next) return;

    function page() {
      var item = rail.firstElementChild;
      var gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
      var w = item.offsetWidth + gap;
      return w * Math.max(1, Math.floor((rail.clientWidth + gap) / w));
    }
    function update() {
      prev.disabled = rail.scrollLeft < 4;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    }
    prev.addEventListener('click', function () { rail.scrollBy({ left: -page() }); });
    next.addEventListener('click', function () { rail.scrollBy({ left: page() }); });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- 찜하기 ---------- */
  document.querySelectorAll('.card-like').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true');
    });
  });

  /* ---------- 영상 카드: 누르면 그 자리에서 재생 ---------- */
  document.querySelectorAll('.vcard[data-video]').forEach(function (card) {
    var btn = card.querySelector('.vcard-btn');
    btn.addEventListener('click', function () {
      var v = document.createElement('video');
      v.src = card.getAttribute('data-video');
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.poster = btn.querySelector('img').src;
      card.replaceChild(v, btn);
    });
  });

  /* ---------- 신청 현황: 끊김 없이 흐르도록 한 벌 더 붙이기 ---------- */
  var tickerTrack = document.querySelector('.ticker-track');
  if (tickerTrack) {
    [].slice.call(tickerTrack.children).forEach(function (el) {
      var c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      tickerTrack.appendChild(c);
    });
  }

  /* ---------- 분류 탭 ---------- */
  var tabs = document.querySelectorAll('.tabs a');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) { o.classList.toggle('on', o === t); });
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
