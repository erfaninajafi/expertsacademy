/*
 * Progressive enhancement for published CMS pages.
 * No framework, no build step, no network requests. If this file fails to load,
 * the page remains fully readable: only the entrance animation is skipped.
 */
(function () {
    'use strict';
    var page = document.querySelector('.cms-page');
    if (!page) { return; }

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var targets = page.querySelectorAll('[data-cms-motion]');

    function revealAll() {
        targets.forEach(function (node) { node.classList.add('is-inview'); });
    }

    if (reduced.matches || !('IntersectionObserver' in window) || targets.length === 0) {
        revealAll();
        return;
    }

    page.setAttribute('data-cms-motion-ready', 'true');

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) { return; }
            var node = entry.target;
            var delay = parseInt(node.getAttribute('data-cms-delay') || '0', 10);
            window.setTimeout(function () { node.classList.add('is-inview'); }, delay);
            observer.unobserve(node);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    targets.forEach(function (node) {
        if (node.getAttribute('data-cms-motion') === 'stagger') {
            var children = node.querySelectorAll('.cms-features__item, .cms-gallery__item, .cms-courses__item, .cms-stats__item');
            children.forEach(function (child, index) {
                child.style.transitionDelay = (index * 60) + 'ms';
            });
        }
        observer.observe(node);
    });

    reduced.addEventListener('change', function (event) {
        if (event.matches) { observer.disconnect(); revealAll(); }
    });
})();

/* EA fullscreen gallery slider */
(function () {
 'use strict';
 document.querySelectorAll('[data-fullslider]').forEach(function(root) {
  var track=root.querySelector('.cms-fullslider__track');
  var slides=Array.from(track.children), controls=root.querySelector('.cms-fullslider__controls');
  if(slides.length<2 || !controls) return;
  controls.hidden=false;
  var index=0, paused=false, hover=false, focused=false;
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  var dots=Array.from(root.querySelectorAll('[data-slide]'));
  function mark(){dots.forEach(function(d,i){d.setAttribute('aria-current',String(i===index));});}
  function go(i){index=(i+slides.length)%slides.length; track.scrollBy({left:slides[index].getBoundingClientRect().left-track.getBoundingClientRect().left+(getComputedStyle(track).direction==='rtl'?slides[index].offsetWidth-track.clientWidth:0),behavior:reduced.matches?'auto':'smooth'});mark();}
  track.addEventListener('scroll',function(){var rect=track.getBoundingClientRect();var best=Infinity;slides.forEach(function(slide,i){var distance=Math.abs(slide.getBoundingClientRect().left-rect.left);if(distance<best){best=distance;index=i;}});mark();},{passive:true});
  controls.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-step'))go(index+Number(b.dataset.step));if(b.hasAttribute('data-slide'))go(Number(b.dataset.slide));if(b.hasAttribute('data-pause')){paused=!paused;b.setAttribute('aria-pressed',String(paused));b.textContent=paused?'▶':'Ⅱ';}});
  root.addEventListener('mouseenter',function(){hover=true;});root.addEventListener('mouseleave',function(){hover=false;});
  root.addEventListener('focusin',function(){focused=true;});root.addEventListener('focusout',function(e){focused=root.contains(e.relatedTarget);});
  track.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+((e.key==='ArrowRight')===(getComputedStyle(track).direction!=='rtl')?1:-1));}});
  if(root.dataset.auto==='on') window.setInterval(function(){if(!paused&&!hover&&!focused&&!reduced.matches&&!document.hidden&&root.getBoundingClientRect().bottom>0&&root.getBoundingClientRect().top<window.innerHeight)go(index+1);},Number(root.dataset.interval)*1000);
  mark();
 });
})();
