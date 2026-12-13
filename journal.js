const el=id=>document.getElementById(id);
let level='cet4',field='scores';
const pct=n=>(100*n).toFixed(2)+'%';
const points=n=>(100*n).toFixed(2);
const groups=[['段落匹配','#a8b7ff'],['仔细阅读','#ffe36f']];
el('plots').innerHTML=groups.map(([name,color])=>
  '<div>'+name+'<strong></strong><div class="grid" style="--tone:'+color+'" aria-hidden="true">'+
  Array.from({length:100},(_,i)=>'<span style="--step:'+i+'"></span>').join('')+'</div></div>').join('');
const labels=['段落匹配 · 所有段落','段落匹配 · 只留四段','仔细阅读 · 随机选段','仔细阅读 · 按题干定位','仔细阅读 · 换干扰项'];
el('chart').innerHTML=labels.map(name=>'<div class="row"><span>'+name+'</span><div class="track2"><div></div></div><strong></strong></div>').join('');
function draw(){
 const d=RESULTS[level+'_'+field],is4=level==='cet4',words=field==='scores';
 el('badge').textContent=(is4?'四级':'六级')+' · '+(words?'按单词':'按四字符');
 [d.match4,d.read4[0]].forEach((v,i)=>{
   const plot=el('plots').children[i];
   plot.querySelector('strong').textContent=pct(v);
   plot.querySelectorAll('.grid span').forEach((cell,j)=>{
     cell.style.setProperty('--fraction',Math.max(0,Math.min(1,v*100-j)));
   });
 });
 el('algorithm').textContent=(words?'按单词比较，重复出现的词只算一次。':'去掉空格和标点，把每连续四个字符算作一个片段。例如，study 可拆成 stud 和 tudy。')+
 '两段文字共有的内容占比越大，重合度越高。本组有 '+(is4?390:640)+' 道段落匹配题和 '+(is4?399:639)+' 道仔细阅读题。';
 [d.match,d.match4,d.random[0],d.read4[0],d.synthetic[0]].forEach((v,i)=>{
    const row=el('chart').children[i];
    row.querySelector('.track2 div').style.setProperty('--ratio',v);
    row.querySelector('strong').textContent=pct(v);
 });
 el('notes').innerHTML=[['按题干找原文',d.local_gain,'和随机选取原文片段相比，命中率没有稳定提高。'],['换掉三个错误选项',d.swap_gain,'换成同一篇文章里其他题的错误选项后，正确答案更容易被认出。这项实验不能用来估算提分。']].map(([name,v,note])=>'<div><p><b>'+name+'　'+(v[0]>0?'+':'')+points(v[0])+' 个百分点</b><br>'+note+'<small>差值的 95% 置信区间为 '+points(v[1])+' 至 '+points(v[2])+' 个百分点。</small></p></div>').join('');
}
document.querySelectorAll('.controls button').forEach(b=>b.onclick=()=>{
 if(b.getAttribute('aria-pressed')==='true')return;
 if(b.dataset.l)level=b.dataset.l;else field=b.dataset.f;
 for(const option of b.parentElement.children)option.setAttribute('aria-pressed',option===b);
 draw();
});
document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
 for(const option of document.querySelectorAll('[data-answer]'))option.setAttribute('aria-pressed',option===b);
 el('evidence').classList.add('shown');
 el('feedback').textContent=b.dataset.answer==='1'?'选对了。B 用 stayed open longer 表达了 extended 的意思，也保留了关键条件 weekends（周末）。':'再看 weekday（工作日）。A 沿用了 extended 和 hours，却把周末改成了工作日。原文说工作日的开放时间不变。';
});
draw();
