// /benchmarks/vs-induction: switch the chart panels when a .vi-toggle is present (the page shows cost % only since 2026-12-11).
(()=>{addEventListener('DOMContentLoaded',()=>{
document.querySelectorAll('.vi-toggle').forEach(t=>{var box=t.closest('.vi-chart'),ps=box.querySelectorAll('.vi-panel'),bs=t.querySelectorAll('button');
var show=k=>{bs.forEach(b=>b.setAttribute('aria-pressed',b.getAttribute('data-show')===k?'true':'false'));
ps.forEach(p=>{p.hidden=p.getAttribute('data-panel')!==k;});};
bs.forEach(b=>b.addEventListener('click',()=>show(b.getAttribute('data-show'))));show('pct');});
});})();
