(function () {
'use strict';
var root = document.querySelector('[data-fd-demo]');
if (!root) return;
var STIFF = 320;
var DAMP = 26;
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
var stage = root.querySelector('.fd-stage');
var dock = root.querySelector('.fd-dock');
var indicator = root.querySelector('.fd-indicator');
var tabs = Array.prototype.slice.call(root.querySelectorAll('.fd-dock button'));
var shots = Array.prototype.slice.call(root.querySelectorAll('.fd-screens img'));
var caption = root.querySelector('.fd-caption');
var modeBtns = Array.prototype.slice.call(root.querySelectorAll('.fd-controls button'));
var index = 0;
var target = 0;
var pos = 0;
var vel = 0;
var raf = 0;
var last = 0;
var pad = 4;
function itemWidth() {
return (dock.clientWidth - pad * 2) / tabs.length;
}
function place() {
indicator.style.transform = 'translate3d(' + (pad + pos * itemWidth()).toFixed(2) + 'px, 0, 0)';
}
function tick(now) {
var dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
last = now;
var steps = Math.max(1, Math.ceil(dt / 0.004));
var h = dt / steps;
for (var i = 0; i < steps; i++) {
var a = -STIFF * (pos - target) - DAMP * vel;
vel += a * h;
pos += vel * h;
}
var settled = Math.abs(pos - target) < 0.0006 && Math.abs(vel) < 0.012;
if (settled) {
pos = target;
vel = 0;
place();
raf = 0;
return;
}
place();
raf = window.requestAnimationFrame(tick);
}
function springTo(next) {
target = next;
if (reduce.matches) {
if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
pos = next; vel = 0; place();
return;
}
if (!raf) {
last = performance.now();
raf = window.requestAnimationFrame(tick);
}
}
function select(next, focusTab) {
if (next < 0 || next >= tabs.length) return;
if (next === index) {
if (focusTab) tabs[next].focus();
return;
}
index = next;
for (var i = 0; i < tabs.length; i++) {
var on = i === next;
tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
tabs[i].tabIndex = on ? 0 : -1;
shots[i].classList.toggle('is-active', on);
}
if (caption) caption.innerHTML = caption.dataset.caps ? caption.dataset.caps.split('|')[next] : '';
springTo(next);
if (focusTab) tabs[next].focus();
}
tabs.forEach(function (tab, i) {
tab.addEventListener('click', function () { select(i, false); });
tab.addEventListener('keydown', function (e) {
var n = -1;
if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (index + 1) % tabs.length;
else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (index - 1 + tabs.length) % tabs.length;
else if (e.key === 'Home') n = 0;
else if (e.key === 'End') n = tabs.length - 1;
if (n >= 0) {
e.preventDefault();
select(n, true);
}
});
});
modeBtns.forEach(function (btn) {
btn.addEventListener('click', function () {
var theme = btn.dataset.theme || 'light';
stage.dataset.theme = theme;
modeBtns.forEach(function (b) {
b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
});
});
});
function syncLayout() {
if (!raf) place();
}
syncLayout();
if ('ResizeObserver' in window) {
new ResizeObserver(syncLayout).observe(dock);
} else {
window.addEventListener('resize', syncLayout);
}
window.addEventListener('load', syncLayout);
if ('IntersectionObserver' in window) {
var seen = false;
var io = new IntersectionObserver(function (entries) {
if (seen) return;
for (var i = 0; i < entries.length; i++) {
if (entries[i].isIntersecting) {
seen = true;
place();
io.disconnect();
}
}
}, { rootMargin: '200px 0px' });
io.observe(dock);
}
})();
