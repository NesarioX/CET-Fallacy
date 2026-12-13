const $=id=>document.getElementById(id);
const levels=[...document.querySelectorAll('.level button')];
const types=[...document.querySelectorAll('.types button')];
const rules=['不听录音，每题都选最短的答案','哪一段跟题目相同的词最多，就选哪段','找到原句，选用词最像的答案','只看空格前后的词，猜该填什么词'];
// Keep both sets of controls on the same selection and event handlers.
function mirrorControls(buttons){
 const group=buttons[0].parentElement.cloneNode(true);
 $('lessonFilters').append(group);
 const copies=[...group.querySelectorAll('button')];
 copies.forEach((copy,i)=>{
  copy.setAttribute('aria-controls','howTitle lesson');
  copy.onclick=()=>{
   if(copy.getAttribute('aria-pressed')==='true')return;
   const top=group.getBoundingClientRect().top;
   buttons[i].click();
   // The introduction above may reflow when the question changes.
   window.scrollBy({top:group.getBoundingClientRect().top-top,behavior:'instant'});
  };
 });
 return copies;
}
const lessonLevels=mirrorControls(levels), lessonTypes=mirrorControls(types);
function lesson(r){
 const name=level?'六级':'四级', data=TACTICS[level?'cet6':'cet4'];
 const {table:t,matching:m,cloze:c}=data;
 const pc=n=>(n*100).toFixed(1)+'%';
 const num=n=>Number(n.toFixed(2));
 const unit=topic===0?25:10;
 const avg=v=>(unit*v).toFixed(1);
 const letters=t.slice(0,4).map(row=>row[0]);
 const spread=(Math.max(...letters)-Math.min(...letters)).toFixed(2);
 const example=(title,text)=>'<div class="case"><b>'+title+'</b><p>'+text+'</p></div>';
 const strategy=(title,text)=>'<h3>'+title+'</h3><p>'+text+'</p>';
 const label=name+' · '+r.name;
 let title,lead,rows,verdict,tip,question,body;
 if(topic===0){
  title='听力没听清，<br><span>全选 C 还是选短的？</span>';
  lead='我们用同一批'+name+'听力题比较了两种选法。每套 25 题，全选 C 平均对 '+t[2][0].toFixed(1)+' 题，按统一字体选最短的平均对 '+t[6][0].toFixed(1)+' 题。<b>全选最短，平均也要错 '+(25-t[6][0]).toFixed(1)+' 题。</b>';
  rows=[['全选 C',t[2][3]],['选单词最少的',t[4][3]],['选排版最短的',t[6][3]],['选排版最长的',t[7][3]]];
  verdict='选最短的比全选 C 平均每套多对 '+(t[6][0]-t[2][0]).toFixed(1)+' 题。但最差的一套，选最短的只对了 '+num(t[6][1])+' 题。';
  tip='漏听了一题，先排除跟录音对不上的选项。完全没头绪，才考虑选明显短的。看不出长短就赶紧选一个，别耽误听下一题。';
  question='三种常见的蒙法，哪种值得用？';
  const names=['全选 A','全选 B','全选 C','全选 D','单词最少','字符最少（不含空格）','排版最短','排版最长'];
  function table(lo,hi){
   return '<div class="strategyTable"><table><thead><tr><th>做法</th><th>平均答对<br>每套 25 题</th><th>最少到最多<br>每套答对题数</th><th>答对比例</th></tr></thead><tbody>'+t.slice(lo,hi).map(([mean,min,max,rate],i)=>'<tr><th>'+names[i+lo]+'</th><td>'+mean.toFixed(2)+'</td><td>'+num(min)+' – '+num(max)+'</td><td>'+pc(rate)+'</td></tr>').join('')+'</tbody></table></div>';
  }
  body=strategy('一、全涂一个字母。选哪个都差不多。','听力最后剩几道题没把握，常有人纠结“全涂 B 还是全涂 C”。先看把整套卷都涂成同一个字母的结果。')+table(0,4)+
   example('结论：不用押字母。','四种选法里，平均答对最多和最少的，每套只差 '+spread+' 题。上一题你选了 B，这一题听着也像 B，没必要为了错开字母改答案。')+
   strategy('二、全选最短的。先分清“短”指什么。','“单词少”和“印出来短”是两回事。比如 <em>international cooperation</em> 只有两个词，<em>a lot of people</em> 有四个词，后者在纸上反而更短。')+table(4,8)+
   '<p class="fine">共 1,075 题。程序用同一种字体量宽度。遇到两个选项并列最短，其中一个正确，就按半题算，所以会出现小数。</p>'+
   example('结论：别花时间数单词。','光数单词，1,075 题里有 '+data.ties[0]+' 题并列最短。按排版宽度算，只有 '+data.ties[2]+' 题并列。但电脑能量出细微差别，人眼未必看得准。')+
   strategy('三、排除两个以后，剩下的选短的？','我们给每道题留下正确答案，再分别配上三个错误答案中的一个。这样一共能配出 3,225 对。每对都选较短的，答对比例是 <b>'+pc(data.pair)+'</b>，随便选是 50%。一样长时按半题算。')+
   example('这里有个前提：正确答案一定还在。','实考时，你可能已经把正确答案排除了，也可能刚好剩下最容易混淆的两个选项。所以这个比例不能当作你的二选一正确率。')+
   example('举个例子：听到的是星期几？','录音说 <em>We moved the meeting from Friday to Monday morning.</em> 问现在什么时候开会。你听清了改到周一上午，就选 <em>On Monday morning</em>。<em>On Friday</em> 更短，录音里也提到了 Friday，但那是改期前的时间。')+
   '<p class="fine">整套卷的平均数只用于比较不同选法。没听懂的那几道题是否也有同样规律，目前没有考生作答记录可以验证。<a href="length.html">逐场查看数据 →</a></p>';
 }else if(topic===1){
  title='段落匹配，<br><span>先找哪些词？</span>';
  lead='先圈题目里<b>文章中很少出现的词</b>，再去找段落。'+name+'的 '+r.n+' 道题里，单看有多少相同的词，每 10 题约对 '+avg(m[0])+' 题。让少见的词更重要，约对 '+avg(m[1])+' 题。';
  rows=[['随机挑一段',r.base],['看相同的词有几个',m[0]],['优先看文中少见的词',m[1]]];
  verdict='这里的“少见”是指这篇文章里出现得少。哪怕只是一个普通地名，也可能比整篇反复出现的主题词更好找。';
  tip='先做有人名、年份或具体地点的句子。找到那一段后，核对这句话到底说了什么。同一段有可能用两次。';
  question='两个段落都有原词，先看哪一段？';
  body=example('例题：哪一段讲了学校在 2019 年取消考试？','题目是 <em>The school stopped giving exams in 2019.</em> 文中很多段都写了 school 和 exams，只有 B、E 两段写了 2019。')+
   strategy('第一步，先找 2019。','这一步把要细读的范围缩到两段。先别急着选 B，看清年份后面发生了什么。')+
   strategy('第二步，核对动作。','B 段写 <em>added two exams</em>，增加了两场考试。E 段写 <em>did away with exams</em>，取消了考试。<b>选 E。</b> 题目里的 stopped 和原文里的 did away with 说的是同一件事。')+
   example('结论：原词帮你找位置，意思帮你定答案。','程序只是把出现在较少段落里的单词算得更重。上面的找年份是做题示例，我们没有单独测试只找年份的正确率。');
 }else if(topic===2){
  title='仔细阅读，<br><span>原词多就选它？</span>';
  lead='不建议。先用问题找一段原文，再选跟它用词最像的一项。按'+name+'历史题折算，每 10 题平均对 <b>'+avg(data.reading)+' 题</b>。四选一随便选也能对 2.5 题。';
  rows=[['随便选四项中的一项',.25],['随机找段话，比用词',data.randomWindow],['按问题找原文，比用词',data.reading]];
  verdict='从原文里找到相同的词，还不能证明这个选项说得对。错选项只要改掉一个词，就可能把意思整个改掉。';
  tip='剩下两项拿不准时，先找它们不同的地方。一个说“有些人”，一个说“所有人”，就回到原文查这个范围。';
  question='两个选项都像原文，怎么排除一个？';
  body=example('例题：原文说谁喜欢线上课？','<em>Some students prefer online classes.</em> 意思是“有些学生更喜欢线上课”。')+
   strategy('A　All students prefer online classes.','只把 Some 换成了 All，就从“有些学生”变成了“所有学生”。<b>原文没说所有人都喜欢，排除 A。</b>')+
   strategy('B　Online lessons are the first choice for some students.','虽然换了说法，但仍然是“有些学生首选线上课”。<b>选 B。</b>')+
   example('考场上重点核对三个地方','谁做的？是全部还是部分？是已经发生，还是有可能发生？哪一处和原文对不上，哪一项就要重新考虑。')+
   '<p><a href="#try">再做一道练习 ↓</a>　<a href="#experiment">看换掉错误选项后的结果 ↓</a></p>';
 }else{
  title='选词填空，<br><span>15 个词怎么挑？</span>';
  lead='先看空格里缺哪类词，再把剩下的词放回去读。我们试过只看空格前后、每词限用一次，'+name+'每篇 10 个空平均只填对 <b>'+avg(c[4])+' 个</b>。';
  rows=[['把词随机填进去',1/15],['看相邻词，允许重复填',c[3]],['看相邻词，每词限用一次',c[4]]];
  verdict='第二行只用来比较，考试不能重复用词。能看出这里要填动词，不代表能从几个动词里挑对一个。';
  tip='先做能确定搭配的空，填完就划掉这个词。卡在两个词之间，先跳过，做完其他空再回来。';
  question='看出要填动词，下一步怎么选？';
  body=example('例题：The company plans to ___ costs.','候选词有 expensive（昂贵的）、reduce（降低）、increase（增加）。')+
   strategy('第一步，看空格前面的 plans to。','这里表示“计划做某事”，后面要接动词原形。expensive 是形容词，先排除。')+
   strategy('第二步，看上下文。','如果前一句是 <em>The company needs to save money.</em>，公司需要省钱，那么“降低成本”才合适。<b>填 reduce。</b>')+
   example('结论：词性只能帮你排除一部分。','如果只有例题这一句，增加和降低成本都说得通。没有更多线索时，不要硬猜，先做其他空。');
 }
 $('question').innerHTML=title;
 $('leadAnswer').innerHTML=lead;
 $('sheetLabel').textContent=label+' · '+unit+(topic===3?' 空':' 题');
 $('sheetSample').textContent=topic===0?'43 套卷':topic===3?'15 篇 · 150 空':r.n+' 道题';
 $('choices').innerHTML=rows.map(([text,v])=>'<tr><th>'+text+'</th><td>'+avg(v)+(topic===3?' 个':' 题')+'</td><td>'+pc(v)+'</td></tr>').join('');
 $('sheetVerdict').textContent=verdict;
 $('advice').textContent=tip;
 $('lessonLabel').textContent=label+'　/　具体做法';
 $('howTitle').textContent=question;
 $('lesson').innerHTML=body;
 $('nextButtons').replaceChildren();
 types.forEach((type,i)=>{
  if(i===topic)return;
  const btn=document.createElement('button');
  btn.textContent=type.textContent+' →';
  btn.onclick=()=>{type.click();lessonTypes[i].focus({preventScroll:true});$('how').scrollIntoView()};
  $('nextButtons').append(btn);
 });
 play($('choices'),[{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}]);
}
const dots=Array.from({length:100},(_,i)=>{
 const dot=document.createElement('i');
 dot.dataset.index=i; $('matrix').append(dot); return dot;
});
let level=0,topic=0;
const round=x=>Math.round(x*100);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const effects=new Map();
function play(node,frames,duration=320,delay=0){
 if(reduced.matches || !node.animate) return;
 effects.get(node)?.cancel();
 const effect=node.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.8,.26,1)'});
 effects.set(node,effect);
 effect.onfinish=effect.oncancel=()=>{if(effects.get(node)===effect) effects.delete(node)};
}
reduced.addEventListener('change',()=>{
 if(reduced.matches) for(const effect of effects.values())effect.cancel();
});
function roll(id,value){
 const node=$(id),before=node.textContent;
 if(before===String(value))return;
 node.textContent=value;
 if(!before || reduced.matches)return;
 const direction=value>Number(before)?1:-1;
 play(node,[{opacity:0,transform:'translateY('+(direction*48)+'%)'},
   {opacity:1,transform:'translateY('+(-direction*6)+'%)',offset:.72},
   {opacity:1,transform:'translateY(0)'}],360);
}
function update(){
 const prior=Number($('correct').textContent);
 const changed=types[topic].getAttribute('aria-pressed')!=='true';
 const r=OVERVIEW[level*4+topic], a=round(r.rate), b=round(r.base), extra=a-b;
 for(const group of [levels,lessonLevels])group.forEach((el,i)=>el.setAttribute('aria-pressed',i===level));
 for(const group of [types,lessonTypes])group.forEach((el,i)=>el.setAttribute('aria-pressed',i===topic));
 $('subject').textContent=(level?'六级':'四级')+'  /  '+r.name;
 $('rule').textContent=rules[topic];
 roll('correct',a);roll('wrong',100-a);roll('chance',b);
 $('difference').textContent=extra>0?'约多对 '+extra+' 题':'和随机选差不多';
 $('sample').textContent=r.start.replace('-','.')+' – 2026.06　·　'+r.n.toLocaleString('en-US')+(topic===3?' 个空':' 道历年题');
 lesson(r);
 // Sweep outwards from the previous count, reversing when the result falls.
 dots.forEach((dot,i)=>{
   if(!prior) play(dot,[
     {opacity:0,transform:'translateY(6px) scale(.3)'},
     {opacity:1,transform:'translateY(-1px) scale(1.12)',offset:.72},
     {opacity:1,transform:'none'}
   ],320,80+(i%20)*13+Math.floor(i/20)*46);
   if(dot.classList.contains('on')===(i<a))return;
   const step=a>prior?i-prior:prior-i-1;
   dot.style.setProperty('--wait', Math.min(220,step*7)+'ms');
   dot.classList.toggle('on',i<a);
 });
 if(prior){
   const fade=[{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}];
   play($('difference'),fade,290,80);
   if(changed) for(const id of ['rule','advice'])play($(id),fade);
   play($('matrix').parentElement,[{transform:'scale(1)'},{transform:'scale(.992)',offset:.28},{transform:'scale(1)'}],350);
 }
 document.querySelectorAll('#rows tr').forEach((row,i)=>row.classList.toggle('selected',i===topic));
}
levels.forEach((el,i)=>el.onclick=()=>{if(level===i)return;level=i;update()});
types.forEach((el,i)=>el.onclick=()=>{if(topic===i)return;topic=i;update()});
for(let i=0;i<4;i++){
 const r=OVERVIEW[i];
 const tr=$('rows').insertRow();
 tr.innerHTML='<th scope="row">'+r.name+'<span>'+rules[i]+'</span></th>'+[r,OVERVIEW[i+4]].map(o=>'<td>'+round(o.rate)+'<small>（'+round(o.base)+'）</small><div class="meter" aria-hidden="true" style="--rate:'+100*o.rate+'%;--base:'+100*o.base+'%"><i></i></div></td>').join('');
}
update();

// Trigger comparison bars once, when the table enters the viewport.
if('IntersectionObserver' in window){
 const bars=document.querySelector('.tablebox');
 const watch=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   watch.disconnect();
   bars.querySelectorAll('.meter i').forEach((bar,i)=>play(bar,
     [{transform:'scaleX(0)'},{transform:'scaleX(1)'}],540,i*44));
 },{threshold:.12});
 watch.observe(bars);
}
// The ripple only moves the circles. It never changes their colour or the score.
let last=0;
$('matrix').addEventListener('pointerover',event=>{
 if(event.pointerType!=='mouse'||reduced.matches||performance.now()-last<65)return;
 const i=Number(event.target.dataset.index);
 if(!Number.isInteger(i))return;
 last=performance.now();
 for(const n of [i,i-20,i+20,i-1,i+1]){
   if(!dots[n]||Math.abs(i%20-n%20)>1)continue;
   play(dots[n],[{transform:'translateY(0)'},{transform:n===i?'translateY(-3px) scale(1.18)':'translateY(-1.5px)',offset:.35},{transform:'translateY(0)'}],340,n===i?0:48);
 }
});

// Keep both experiments on the guide page, including direct links and history navigation.
function openPanel(hash){
 const panel=document.getElementById(hash.slice(1));
 if(!panel?.classList.contains('inlineLab'))return;
 panel.open=true;
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)openPanel(a.hash)});
window.addEventListener('hashchange',()=>openPanel(location.hash));
openPanel(location.hash);

document.querySelectorAll('[data-answer]').forEach(button=>{
 button.onclick=()=>{
   const right=button.dataset.answer==='1';
   for(const choice of document.querySelectorAll('[data-answer]'))choice.setAttribute('aria-pressed',choice===button);
   $('try').classList.add('answered');
   $('verdict').textContent=(right?'答对了！':'这题选 B。')+'原文说周末（weekend）开得更久，工作日（weekday）时间不变。A 把周末换成了工作日。B 换了个说法，意思没变。';
 };
});
let exam='cet4',algo='scores';
const series=['从所有段落里选一段','只留四段，再选一段','随便找一段原文来选答案','按问题找原文来选答案','把三个错误选项换掉再选'];
$('labChart').innerHTML=series.map(name=>'<div><span>'+name+'</span><div><i></i></div><b></b></div>').join('');
function drawExperiment(){
 const d=RESULTS[exam+'_'+algo],four=exam==='cet4';
 const percent=n=>(n*100).toFixed(2)+'%';
 document.querySelectorAll('[data-exam]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.exam===exam));
 document.querySelectorAll('[data-algo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.algo===algo));
 const group=OVERVIEW.slice(four?0:4);
 const match=round(group[1].rate),read=round(group[2].rate);
 $('plainSummary').textContent=(four?'四级':'六级')+'每做 100 题，只找相同的词，段落匹配大约能对 '+match+' 题，仔细阅读只能对 '+read+' 题。仔细阅读就算随便选，平均也能对 25 题。';
 $('matchCount').textContent='约对 '+match+' 题';
 $('readCount').textContent='约对 '+read+' 题';
 const words=RESULTS[exam+'_scores'];
 $('swapText').textContent='会。我们保留仔细阅读的正确答案，把三个错误选项换成同一篇文章里其他题的错误选项。程序还是照样找原词，每 100 题从约对 '+read+' 题变成约对 '+round(words.synthetic[0])+' 题。';
 $('labMethod').textContent=(algo==='scores'?'看两边有多少相同的单词。':'把单词拆开比较。比如 study 能拆成 stud 和 tudy。')+'前两行是段落匹配（'+group[1].n+' 题），后三行是仔细阅读（'+group[2].n+' 题）。数字表示答对的比例。';
 [d.match,d.match4,d.random[0],d.read4[0],d.synthetic[0]].forEach((value,i)=>{
   const row=$('labChart').children[i];
   row.querySelector('i').style.setProperty('--score',value);
   row.querySelector('b').textContent=percent(value);
 });

}
document.querySelectorAll('.labSettings button').forEach(button=>button.onclick=()=>{
 exam=button.dataset.exam||exam;
 algo=button.dataset.algo||algo;
 drawExperiment();
});
drawExperiment();
levels.forEach(button=>button.addEventListener('click',()=>{exam=button.dataset.level;drawExperiment()}));

// Keep each letter in the text flow so that line breaks stay fixed as it appears.
(() => {
 const panel=$('try');
 const prompt=panel.querySelector('.quiz > div[lang="en"]');
 let frame=0,original=null;
 function finish(){
   cancelAnimationFrame(frame);
   if(original)prompt.replaceChildren(...original);
   original=null;
   prompt.classList.remove('typing');
 }
 function start(){
   finish();
   if(!panel.open || reduced.matches || panel.classList.contains('answered'))return;
   original=[...prompt.childNodes];
   const copy=prompt.cloneNode(true);
   const text=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT);
   const nodes=[],letters=[];
   while(text.nextNode())nodes.push(text.currentNode);
   for(const node of nodes){
     const spans=Array.from(node.data,char=>{
       const span=document.createElement('span');
       span.textContent=char;
       span.className='pending';
       letters.push(span);
       return span;
     });
     node.replaceWith(...spans);
   }
   prompt.classList.add('typing');
   prompt.replaceChildren(...copy.childNodes);
   const endOfPassage=prompt.querySelector('blockquote').textContent.length;
   let shown=0,begin;
   function tick(now){
     begin??=now;
     const elapsed=now-begin;
     const target=Math.min(letters.length,1+Math.floor(elapsed/14),
       elapsed<endOfPassage*14+90?endOfPassage:1+Math.floor((elapsed-90)/14));
     if(shown<target){
       letters[shown-1]?.classList.remove('caret');
       while(shown<target)letters[shown++].classList.remove('pending');
       letters[shown-1].classList.add('caret');
     }
     if(shown===letters.length)finish();
     else frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);
 }
 panel.addEventListener('toggle',start);
 panel.querySelector('.quiz').addEventListener('click',finish,true);
 reduced.addEventListener('change',finish);
})();
