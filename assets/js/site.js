(function () {
'use strict';

var doc = document;
var body = doc.body;
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
doc.documentElement.classList.add('js');

/* ---------- 顶栏滚动态 ---------- */
var header = doc.querySelector('.site-header');
if (header) {
  var ticking = false;
  var syncHeader = function () {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  };
  syncHeader();
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(syncHeader);
    }
  }, { passive: true });
}

/* ---------- 滚动入场 ---------- */
var revealEls = doc.querySelectorAll('[data-reveal]');
var revealIO = null;
var bindReveal = function () {
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    if (revealIO) revealIO.disconnect();
    revealIO = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-in');
          revealIO.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    for (var j = 0; j < revealEls.length; j++) revealIO.observe(revealEls[j]);
  } else {
    for (var k = 0; k < revealEls.length; k++) revealEls[k].classList.add('is-in');
  }
};
if (revealEls.length) bindReveal();

/* ---------- 年份 ---------- */
var years = doc.querySelectorAll('[data-year]');
var yearText = String(new Date().getFullYear());
for (var y = 0; y < years.length; y++) years[y].textContent = yearText;

/* ---------- 首页：FitNote / 一帧 原地换肤 ---------- */
if (body.classList.contains('home-stage')) {
  var BG = {
    fitnote: 'linear-gradient(160deg, #f7fbff 0%, #e3eeff 55%, #d7e7ff 100%)',
    yizhen: 'radial-gradient(900px 620px at 86% 14%, rgba(255, 200, 0, 0.10), transparent 65%), radial-gradient(820px 560px at 8% 72%, rgba(255, 200, 0, 0.05), transparent 65%), #0b0a08'
  };
  var THEME_COLOR = { fitnote: '#eef4fc', yizhen: '#0b0a08' };
  var stageBg = doc.querySelector('.stage-bg');
  var stageReveal = doc.querySelector('.stage-reveal');
  var themeColor = doc.getElementById('themeColor');
  var switchBtns = doc.querySelectorAll('.switch-btn');
  var current = body.getAttribute('data-app') === 'yizhen' ? 'yizhen' : 'fitnote';
  var switching = false;

  if (stageBg) stageBg.style.background = BG[current];

  var syncSwitch = function (app) {
    for (var i = 0; i < switchBtns.length; i++) {
      var on = switchBtns[i].getAttribute('data-switch') === app;
      switchBtns[i].classList.toggle('is-active', on);
      switchBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (themeColor) themeColor.setAttribute('content', THEME_COLOR[app]);
  };

  var pendingIcon = null;
  var restoreIcon = function () {
    if (pendingIcon) {
      pendingIcon.style.visibility = '';
      pendingIcon = null;
    }
  };

  var flyIcon = function (sourceIcon, app, fromRect) {
    restoreIcon();
    if (!sourceIcon || reduceMotion.matches || !sourceIcon.getBoundingClientRect) return;
    var targetIcon = doc.querySelector('.home-copy.only-' + (app === 'fitnote' ? 'fit' : 'yz') + ' .home-app-icon');
    if (!targetIcon) return;
    /* Hero 标题块带 data-reveal 的初始位移（translateY），先把目标块置为落位状态再量位置，
       否则克隆会落在图标最终位置偏下的地方 */
    var host = targetIcon.closest ? targetIcon.closest('[data-reveal]') : null;
    if (host) host.classList.add('is-in');
    var from = fromRect || sourceIcon.getBoundingClientRect();
    var to = targetIcon.getBoundingClientRect();
    if (!to.width || !from.width) return;
    var csFrom = window.getComputedStyle(sourceIcon);
    var csTo = window.getComputedStyle(targetIcon);
    var clone = sourceIcon.cloneNode(true);
    clone.removeAttribute('class');
    clone.removeAttribute('id');
    clone.className = 'fly-clone';
    clone.style.left = from.left + 'px';
    clone.style.top = from.top + 'px';
    clone.style.width = from.width + 'px';
    clone.style.height = from.height + 'px';
    /* 以左上角为缩放原点，否则按中心缩放会让落点偏移 (目标尺寸 - 源尺寸) / 2 */
    clone.style.transformOrigin = '0 0';
    /* 落位前 Hero 图标位保持空白，等克隆飞到位再把它显出来 */
    targetIcon.style.visibility = 'hidden';
    pendingIcon = targetIcon;
    doc.body.appendChild(clone);
    var dx = to.left - from.left;
    var dy = to.top - from.top;
    var scale = to.width / from.width;
    var duration = 620;
    var anim = clone.animate([
      { transform: 'translate(0, 0) scale(1)', borderRadius: csFrom.borderRadius || '8px' },
      { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + scale + ')', borderRadius: csTo.borderRadius || '24px' }
    ], { duration: duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    var settled = false;
    var land = function () {
      if (settled) return;
      settled = true;
      if (pendingIcon === targetIcon) restoreIcon();
      if (clone.parentNode) clone.parentNode.removeChild(clone);
    };
    anim.onfinish = land;
    anim.oncancel = function () { if (!settled) { settled = true; restoreIcon(); if (clone.parentNode) clone.parentNode.removeChild(clone); } };
    setTimeout(land, duration + 200);
  };

  var restagger = function (app) {
    if (reduceMotion.matches || !revealEls.length) return;
    var scope = '.only-' + (app === 'fitnote' ? 'fit' : 'yz');
    for (var i = 0; i < revealEls.length; i++) {
      if (revealEls[i].closest && revealEls[i].closest(scope)) revealEls[i].classList.remove('is-in');
    }
    window.requestAnimationFrame(function () { window.requestAnimationFrame(bindReveal); });
  };

  /* 回顶部要瞬时完成：全站 html 设了 scroll-behavior: smooth，
       平滑滚动期间量到的 Hero 图标坐标是旧滚动位置上的，会让飞行落点跑偏 */
  var jumpTop = function () {
    if (window.scrollY <= 240) return;
    var root = doc.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    void root.offsetHeight; /* 强制刷新样式，否则 scrollTo 仍按 CSS 里的 smooth 走 */
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  };

  var switchTo = function (app, origin, sourceIcon, fromRect) {
    if (!BG[app] || app === current || switching) return;
    switching = true;
    jumpTop();
    var targetBg = BG[app];
    var reduce = reduceMotion.matches;
    if (!reduce && origin && stageReveal) {
      stageReveal.style.background = targetBg;
      stageReveal.style.transition = 'none';
      stageReveal.style.clipPath = 'circle(0px at ' + origin.x + 'px ' + origin.y + 'px)';
      void stageReveal.offsetWidth;
      stageReveal.style.transition = 'clip-path 650ms cubic-bezier(0.22, 1, 0.36, 1)';
      stageReveal.style.clipPath = 'circle(150vmax at ' + origin.x + 'px ' + origin.y + 'px)';
    }
    current = app;
    body.setAttribute('data-app', app);
    syncSwitch(app);
    restagger(app);
    if (window.history && history.replaceState) history.replaceState(null, '', '#' + app);
    flyIcon(sourceIcon, app, fromRect);
    setTimeout(function () {
      if (stageBg) stageBg.style.background = targetBg;
      if (stageReveal) {
        stageReveal.style.transition = 'none';
        stageReveal.style.clipPath = 'circle(0px at 50% 0%)';
      }
      switching = false;
    }, reduce ? 0 : 680);
  };

  doc.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-switch]') : null;
    if (!el) return;
    var app = el.getAttribute('data-switch');
    if (!app) return;
    var rect = el.getBoundingClientRect();
    var origin = ev.detail === 0
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : { x: ev.clientX, y: ev.clientY };
    var icon = el.querySelector('.switch-icon, .other-icon');
    /* 先量源图标位置（点底部卡片时马上会滚回顶部，滚完再量就不在点击处了） */
    var fromRect = icon ? icon.getBoundingClientRect() : null;
    switchTo(app, origin, icon, fromRect);
  });

  window.addEventListener('hashchange', function () {
    var app = location.hash.replace('#', '');
    if ((app === 'fitnote' || app === 'yizhen') && app !== current) {
      var btn = doc.querySelector('.switch-btn[data-switch="' + app + '"]');
      switchTo(app, { x: window.innerWidth / 2, y: 76 }, btn ? btn.querySelector('.switch-icon') : null);
    }
  });

  var initial = location.hash.replace('#', '');
  if (initial === 'yizhen' || initial === 'fitnote') current = initial;
  body.setAttribute('data-app', current);
  syncSwitch(current);
  if (stageBg) stageBg.style.background = BG[current];
  if (themeColor) themeColor.setAttribute('content', THEME_COLOR[current]);

  /* 首屏加载完、空闲时预取另一主题的懒加载截图，第一次切换不空屏 */
  var warm = function () {
    var other = current === 'fitnote' ? '.only-yz' : '.only-fit';
    var imgs = doc.querySelectorAll(other + ' img[loading="lazy"]');
    for (var i = 0; i < imgs.length; i++) {
      var pre = new Image();
      pre.src = imgs[i].getAttribute('src');
    }
  };
  if (window.requestIdleCallback) window.requestIdleCallback(warm, { timeout: 2500 });
  else window.addEventListener('load', function () { setTimeout(warm, 1200); });
}
})();