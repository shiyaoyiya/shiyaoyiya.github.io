(function () {
'use strict';
var doc = document;
var root = doc.documentElement;
root.classList.add('js');
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
var revealEls = doc.querySelectorAll('[data-reveal]');
if (revealEls.length) {
if ('IntersectionObserver' in window && !reduceMotion.matches) {
var io = new IntersectionObserver(function (entries) {
for (var i = 0; i < entries.length; i++) {
var e = entries[i];
if (e.isIntersecting) {
e.target.classList.add('is-in');
io.unobserve(e.target);
}
}
}, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
for (var i = 0; i < revealEls.length; i++) io.observe(revealEls[i]);
} else {
for (var j = 0; j < revealEls.length; j++) revealEls[j].classList.add('is-in');
}
}
var years = doc.querySelectorAll('[data-year]');
var y = String(new Date().getFullYear());
for (var k = 0; k < years.length; k++) years[k].textContent = y;
})();
