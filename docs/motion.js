// Visual transitions only. Text and accessible values update synchronously.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  function animate(node, frames, duration, delay=0) {
    if (reduce.matches || !node.animate) return;
    const effect = node.animate(frames, {
      duration, delay, easing:'cubic-bezier(.22,.75,.3,1)', fill:'backwards'
    });
    running.add(effect);
    effect.onfinish = effect.oncancel = () => running.delete(effect);
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) for (const effect of running) effect.cancel();
  });
  const plots = document.querySelector('#plots');
  if (plots && !reduce.matches) {
    plots.classList.add('enter');
    const stop = () => plots.classList.remove('enter');
    setTimeout(stop,900);
    document.querySelector('.controls').addEventListener('click',stop,{once:true});
  }
  const reveal = root => {
    root.querySelectorAll('.track2 div,.fill,.hero-track span').forEach((bar,i)=>{
      animate(bar,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],450,Math.min(i,12)*24);
    });
  };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      observer.unobserve(entry.target);
      reveal(entry.target);
    }
  },{threshold:0.06}) : null;
  document.querySelectorAll('.hero-note,.chart,#timeline,.ranks,#prediction').forEach(root=>{
    if(observer)observer.observe(root);
    else reveal(root);
    if(!root.matches('.chart,.hero-note')){
      new MutationObserver(()=>reveal(root)).observe(root,{childList:true});
    }
  });
  const lift=[{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}];
  document.querySelectorAll('#feedback,#notes,.gap-metrics').forEach(node=>{
    new MutationObserver(()=>animate(node,lift,230)).observe(node,{childList:true,subtree:true});
  });
})();
