/* OPEN-6E: presentation-only shortcuts. All actions use the original shell's delegated handler. */
(() => {
  'use strict';
  function attach() {
    const portal = document.getElementById('rtsPortal1005');
    const nav = document.getElementById('rNav112');
    const town = document.getElementById('townTools1005');
    if (!portal || !nav || !town || !portal.querySelector('[data-r="factory"]')) return false;
    if (portal.dataset.renew6e === '1') return true;
    const sources = [
      [nav.querySelector('[data-r="growth"]'), '병영', '병과 생산 및 강화'],
      [town.querySelector('[data-r="quest"]'), '퀘스트', '퀘스트 확인 및 보상 수령'],
      [nav.querySelector('[data-r="more"]'), '관리', '성장 및 왕국 관리']
    ];
    if (sources.some(([source]) => !source)) return false;
    const castle = portal.querySelector('[data-r="factory"]');
    function decorate(button, label, title) {
      const artwork = button.querySelector('img,svg');
      const text = document.createElement('span'); text.textContent = label;
      button.replaceChildren(...(artwork ? [artwork, text] : [text]));
      button.classList.add('renew6e-shortcut'); button.title = title; button.setAttribute('aria-label', title);
    }
    decorate(castle, '왕국', '왕국으로 이동');
    for (const [source, label, title] of sources) {
      const button = source.cloneNode(true); button.removeAttribute('id');
      button.removeAttribute('aria-current'); button.removeAttribute('aria-pressed'); button.classList.remove('sel','active');
      decorate(button, label, title); portal.append(button);
    }
    portal.dataset.renew6e = '1'; portal.setAttribute('role','group'); portal.setAttribute('aria-label','왕국 관리 바로가기');
    return true;
  }
  if (!attach()) {
    const observer = new MutationObserver(() => { if (attach()) observer.disconnect(); });
    observer.observe(document.body, {childList:true, subtree:true});
    window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
  }
})();
