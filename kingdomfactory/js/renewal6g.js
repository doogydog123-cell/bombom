/* OPEN-6G: single-step return from facility layers to management. */
(() => {
  'use strict';
  function attach() {
    const head = document.getElementById('rLayerHead112');
    if (!head) return false;
    if (head.querySelector('.renew6g-back')) return true;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'renew6g-back';
    button.dataset.r = 'more';
    button.title = '왕국 관리로 돌아가기';
    button.setAttribute('aria-label', button.title);
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m7-7-7 7 7 7"/></svg><span>관리</span>';
    head.prepend(button);
    return true;
  }
  if (!attach()) {
    const observer = new MutationObserver(() => { if (attach()) observer.disconnect(); });
    observer.observe(document.body, {childList:true, subtree:true});
    window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
  }
})();
