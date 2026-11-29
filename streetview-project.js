
(() => {
  'use strict';
  const card=document.getElementById('streetview-timestamp-project');
  if(!card)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches||!('IntersectionObserver' in window))return;
  card.classList.add('svpf-animated');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      card.classList.toggle('svpf-visible',entry.isIntersecting);
    }
  },{threshold:0.12,rootMargin:'0px 0px -24px 0px'});
  observer.observe(card);
  card.addEventListener('focusin',()=>card.classList.add('svpf-visible'));
  motion.addEventListener('change',event=>{
    if(event.matches){
      observer.disconnect();
      card.classList.remove('svpf-animated');
      card.classList.add('svpf-visible');
    }
  });
})();

/* SVPF_CARD_FIX_START */
(() => {
  function fixPortfolioCard() {
    const card = document.getElementById('streetview-timestamp-project');
    if (!card) return;

    const tool = [...card.querySelectorAll('a[href]')].find(a =>
      a.href.replace(/\/$/, '') ===
      'https://facusecx.github.io/StreetView-Timestamp-Finder'
    );
    if (!tool) return;

    const others = [...card.parentElement.children].filter(el =>
      el !== card && el.querySelector('a[href*="github.com/FacuSecX/"]')
    );
    const reference = others[others.length - 1];
    const originalButton = reference &&
      reference.querySelector('a[href*="github.com/FacuSecX/"]');

    if (!reference || !originalButton) {
      console.warn('No se encontró una tarjeta de referencia para Street View.');
      return;
    }

    let actions = tool.closest('.svpf-actions');
    if (!actions || !card.contains(actions)) {
      actions = document.createElement('div');
      actions.className = 'svpf-actions';
      tool.before(actions);
      actions.append(tool);
    }

    let repo = card.querySelector('.svpf-repository-link');
    if (!repo) {
      repo = originalButton.cloneNode(true);
      repo.removeAttribute('id');
      repo.classList.add('svpf-repository-link');
      repo.href = 'https://github.com/FacuSecX/StreetView-Timestamp-Finder';
      repo.target = '_blank';
      repo.rel = 'noopener noreferrer';
      repo.setAttribute('aria-label', 'Ver repositorio de Street View en GitHub');
      actions.append(repo);
    }

    if (!document.getElementById('svpf-card-fix-style')) {
      const style = document.createElement('style');
      style.id = 'svpf-card-fix-style';
      style.textContent = `
        #streetview-timestamp-project .svpf-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          margin-top: 24px;
        }
        #streetview-timestamp-project .svpf-actions > a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin: 0 !important;
          min-height: 48px;
          max-width: 100%;
          box-sizing: border-box;
        }
        #streetview-timestamp-project .svpf-repository-link {
          padding: 12px 18px;
          border: 1px solid var(--svpf-repo-border) !important;
          border-radius: var(--svpf-repo-radius, 10px);
          background: var(--svpf-repo-bg) !important;
          color: var(--svpf-repo-color) !important;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.4;
          text-decoration: none;
          transition: filter .2s;
        }
        #streetview-timestamp-project .svpf-repository-link svg,
        #streetview-timestamp-project .svpf-repository-link img {
          width: 20px;
          height: 20px;
          flex: none;
        }
        #streetview-timestamp-project .svpf-repository-link:hover {
          filter: brightness(1.15);
        }
        #streetview-timestamp-project .svpf-repository-link:focus-visible {
          outline: 2px solid #b58aff;
          outline-offset: 4px;
        }
        @media (max-width: 480px) {
          #streetview-timestamp-project .svpf-actions > a {
            width: 100%;
          }
        }
      `;
      document.head.append(style);
    }

    function syncColors() {
      const surface = getComputedStyle(reference);
      card.style.setProperty('background', surface.background, 'important');
      card.style.setProperty('border-color', surface.borderColor, 'important');

      const button = getComputedStyle(originalButton);
      card.style.setProperty('--svpf-repo-bg', button.backgroundColor);
      card.style.setProperty('--svpf-repo-border', button.borderTopColor);
      card.style.setProperty('--svpf-repo-color', button.color);
      card.style.setProperty('--svpf-repo-radius', button.borderTopLeftRadius);
    }

    syncColors();

    let refresh;
    const observer = new MutationObserver(() => {
      syncColors();
      clearTimeout(refresh);
      refresh = setTimeout(syncColors, 400);
    });

    for (const element of [document.documentElement, document.body]) {
      observer.observe(element, {
        attributes: true,
        attributeFilter: ['data-theme', 'class', 'style']
      });
    }

    window.addEventListener('resize', syncColors, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fixPortfolioCard, { once: true });
  } else {
    fixPortfolioCard();
  }
})();
/* SVPF_CARD_FIX_END */
