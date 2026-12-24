(function () {
'use strict';
var root = document.querySelector('[data-yz-demo]');
if (!root) return;
var N = 120;
var FPS = 30;
var BASE_GAP = 12;
var STIFF = 420;
var DAMP = 28;
var framesBase = root.dataset.frames || '../assets/img/frames/';
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
var previewImg = root.querySelector('.yz-preview-img');
var frameNo = root.querySelector('.yz-frame-no');
var tcEl = root.querySelector('.yz-tc');
var countEl = root.querySelector('.yz-count');
var zoomBadge = root.querySelector('.yz-zoom');
var track = root.querySelector('.yz-track');
var strip = root.querySelector('.yz-strip');
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function pad3(n) { return n < 10 ? '00' + n : n < 100 ? '0' + n : '' + n; }
function frameSrc(i) { return framesBase + 'f' + pad3(i) + '.webp'; }
function timecode(i) {
var ff = i % FPS;
var sec = Math.floor(i / FPS);
var ss = sec % 60;
var mm = Math.floor(sec / 60) % 60;
var hh = Math.floor(sec / 3600);
return pad2(hh) + ':' + pad2(mm) + ':' + pad2(ss) + ':' + pad2(ff);
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
var built = false;
var zoomed = false;
var tileW = 0;
var step = 100;
var trackW = 0;
var pos = 0;
var vel = 0;
var target = 0;
var raf = 0;
var lastT = 0;
var shownIdx = -1;
var dragging = false;
var pointerId = null;
var startX = 0;
var startPos = 0;
var movedPx = 0;
var tapT = 0;
var tapX = 0;
var wheelAcc = 0;
var touchMode = false;
function applyTransform() {
var x = trackW / 2 - (pos * step + tileW / 2);
strip.style.transform = 'translate3d(' + x.toFixed(2) + 'px, 0, 0)';
}
function setFrame(v) {
var i = clamp(Math.round(v), 0, N - 1);
if (i === shownIdx) return;
shownIdx = i;
previewImg.src = frameSrc(i);
previewImg.alt = '第 ' + (i + 1) + ' 帧画面（F' + i + '）';
frameNo.textContent = 'F' + i;
tcEl.textContent = timecode(i);
countEl.textContent = '第 ' + (i + 1) + ' 帧 / 共 ' + N + ' 帧';
track.setAttribute('aria-valuenow', String(i + 1));
track.setAttribute('aria-valuetext', 'F' + i + '，' + timecode(i));
}
function recompute() {
if (!built) return;
var first = strip.children[0];
var second = strip.children[1];
tileW = first.getBoundingClientRect().width;
trackW = track.clientWidth;
var baseStep = tileW + BASE_GAP;
if (zoomed) {
var factor = trackW < 520 ? 1.9 : 2.4;
strip.style.columnGap = Math.round(baseStep * factor - tileW) + 'px';
} else {
strip.style.columnGap = BASE_GAP + 'px';
}
step = second.offsetLeft - first.offsetLeft;
}
function tick(now) {
var dt = Math.min(0.032, Math.max(0.001, (now - lastT) / 1000));
lastT = now;
var steps = Math.max(1, Math.ceil(dt / 0.004));
var h = dt / steps;
for (var s = 0; s < steps; s++) {
var a = -STIFF * (pos - target) - DAMP * vel;
vel += a * h;
pos += vel * h;
}
var settled = Math.abs(pos - target) < 0.0006 && Math.abs(vel) < 0.01;
if (settled) {
pos = target;
vel = 0;
raf = 0;
applyTransform();
setFrame(pos);
return;
}
applyTransform();
setFrame(pos);
raf = window.requestAnimationFrame(tick);
}
function stopAnim() {
if (raf) {
window.cancelAnimationFrame(raf);
raf = 0;
}
}
function goTo(n) {
n = clamp(n, 0, N - 1);
target = n;
if (reduce.matches) {
stopAnim();
pos = n;
vel = 0;
applyTransform();
setFrame(pos);
return;
}
if (!raf) {
lastT = performance.now();
raf = window.requestAnimationFrame(tick);
}
}
function snap() {
var t = Math.round(clamp(pos, 0, N - 1));
target = t;
if (reduce.matches) {
stopAnim();
pos = t;
vel = 0;
applyTransform();
setFrame(pos);
return;
}
if (!raf) {
lastT = performance.now();
raf = window.requestAnimationFrame(tick);
}
}
function stepBy(dir) {
var base = dragging ? Math.round(pos) : Math.round(pos);
goTo(base + dir);
}
function toggleZoom() {
zoomed = !zoomed;
stopAnim();
pos = clamp(Math.round(pos), 0, N - 1);
vel = 0;
target = pos;
zoomBadge.textContent = zoomed ? '12.0×' : '5.0×';
root.dataset.zoom = zoomed ? '12' : '5';
recompute();
applyTransform();
setFrame(pos);
}
function onDown(e) {
if (!built) return;
if (e.pointerType === 'mouse' && e.button !== 0) return;
touchMode = e.pointerType !== 'mouse';
dragging = true;
pointerId = e.pointerId;
startX = e.clientX;
startPos = pos;
movedPx = 0;
stopAnim();
track.classList.add('is-dragging');
try { track.setPointerCapture(e.pointerId); } catch (err) {  }
if (e.pointerType !== 'mouse') e.preventDefault();
}
function onMove(e) {
if (!dragging || e.pointerId !== pointerId) return;
var dx = e.clientX - startX;
if (dx > 0 ? dx > movedPx : -dx > movedPx) movedPx = Math.abs(dx);
pos = clamp(startPos - dx / step, 0, N - 1);
applyTransform();
setFrame(pos);
}
function onUp(e) {
if (!dragging || e.pointerId !== pointerId) return;
dragging = false;
pointerId = null;
track.classList.remove('is-dragging');
try { track.releasePointerCapture(e.pointerId); } catch (err) {  }
if (movedPx < 8 && e.pointerType !== 'mouse') {
var t = e.timeStamp;
if (t - tapT < 320 && Math.abs(e.clientX - tapX) < 28) {
tapT = 0;
toggleZoom();
return;
}
tapT = t;
tapX = e.clientX;
}
snap();
}
track.addEventListener('pointerdown', onDown);
track.addEventListener('pointermove', onMove);
track.addEventListener('pointerup', onUp);
track.addEventListener('pointercancel', onUp);
track.addEventListener('lostpointercapture', function () {
if (dragging) { dragging = false; pointerId = null; track.classList.remove('is-dragging'); snap(); }
});
track.addEventListener('dblclick', function (e) {
if (!built || touchMode) return;
e.preventDefault();
toggleZoom();
});
track.addEventListener('wheel', function (e) {
if (!built) return;
var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
if (e.deltaMode === 1) d *= 16;
if (Math.abs(d) < 1) return;
e.preventDefault();
wheelAcc += d;
if (Math.abs(wheelAcc) >= 28) {
var dir = wheelAcc > 0 ? 1 : -1;
wheelAcc = 0;
stopAnim();
stepBy(dir);
}
}, { passive: false });
track.addEventListener('keydown', function (e) {
if (!built) return;
var handled = true;
switch (e.key) {
case 'ArrowLeft': stopAnim(); stepBy(-1); break;
case 'ArrowRight': stopAnim(); stepBy(1); break;
case 'Home': goTo(0); break;
case 'End': goTo(N - 1); break;
case 'PageUp': goTo(Math.round(pos) - 10); break;
case 'PageDown': goTo(Math.round(pos) + 10); break;
case '+': case '=': if (!zoomed) toggleZoom(); break;
case '-': case '_': if (zoomed) toggleZoom(); break;
default: handled = false;
}
if (handled) e.preventDefault();
});
function build() {
if (built) return;
built = true;
var frag = document.createDocumentFragment();
for (var i = 0; i < N; i++) {
var img = document.createElement('img');
img.src = frameSrc(i);
img.alt = '';
img.draggable = false;
img.decoding = 'async';
frag.appendChild(img);
}
strip.appendChild(frag);
recompute();
applyTransform();
setFrame(0);
root.dataset.ready = 'true';
}
previewImg.src = frameSrc(0);
root.dataset.zoom = '5';
frameNo.textContent = 'F0';
tcEl.textContent = timecode(0);
countEl.textContent = '第 1 帧 / 共 ' + N + ' 帧';
if ('IntersectionObserver' in window) {
var io = new IntersectionObserver(function (entries) {
for (var i = 0; i < entries.length; i++) {
if (entries[i].isIntersecting) {
io.disconnect();
build();
}
}
}, { rootMargin: '360px 0px' });
io.observe(root);
} else {
build();
}
if ('ResizeObserver' in window) {
var ro = new ResizeObserver(function () {
if (!built) return;
recompute();
if (!dragging && !raf) { pos = target; vel = 0; }
applyTransform();
});
ro.observe(track);
} else {
window.addEventListener('resize', function () {
if (!built) return;
recompute();
applyTransform();
});
}
})();
