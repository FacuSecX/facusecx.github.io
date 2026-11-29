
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
