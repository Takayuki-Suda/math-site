(() => {
  'use strict';
  const id = s => document.getElementById(s);
  const value = s => Number(id(s).value);
  const put = (s,t) => {id(s).textContent=t;};
  const lab = document.querySelector('.lab');
  const topic=document.body.dataset.topic;
  let mode=lab.querySelector('[data-choice][aria-pressed="true"]')?.dataset.choice;
  let divisor=3;
  const cards=(n,className)=>('<i class="'+className+'"></i>').repeat(n);
  function ten(){
    const a=value('leftNum'),b=value('rightNum'),m=mode==='after'?10-a:0;
    id('blocks').innerHTML='<div class="ten">'+cards(a,'pine')+cards(m,'gold')+cards(10-a-m,'')+'</div><div class="ten">'+cards(b-m,'gold')+cards(10-b+m,'')+'</div>';
    put('tenResult',m ? a+' ＋ '+b+' ＝ '+a+' ＋ '+m+' ＋ '+(b-m)+' ＝ 10 ＋ '+(b-m)+' ＝ '+(a+b) : a+' ＋ '+b+'。上の箱の空きは'+(10-a)+'個。下から何個動かしますか？');
  }
  function divide(){
    const n=mode==='people'?divisor:12/divisor,k=12/n;
    id('piles').innerHTML=Array.from({length:n},(_,i)=>'<div class="pile"><small>'+(i+1)+'人目</small>'+cards(k,'gold')+'</div>').join('');
    // All values are integers from the four fixed divisors.
    const unit=s=>'<span class="unit">'+s+'</span>';
    const sentence=mode==='people' ? unit('12個')+'を'+unit(n+'人')+'で分けると、'+unit('1人'+k+'個')+'です。' : unit('12個')+'を'+unit('1人に'+k+'個ずつ')+'配ると、'+unit(n+'人分')+'です。';
    id('divideResult').innerHTML=unit('12 ÷ '+divisor+' ＝ '+12/divisor)+'。'+sentence;
  }
  function salt(){
    const a=value('waterA'),b=value('waterB'),x=a*8/100,y=b*2/100,s=x+y,t=a+b;
    [a,b,t].forEach((mass,i)=>{id('jar'+i).style.height=mass/6+'%';put('mass'+i,mass+'g');});
    const percent=Math.round(s*10000/t)/100;
    put('saltResult','食塩 '+x+'g ＋ '+y+'g ＝ '+s+'g。'+s+' ÷ '+t+' × 100 '+(s*10000%t?'≒ ':'＝ ')+percent+'％。'+(a===b?'同じ重さなので、2つの濃度の平均と一致します。':(a>b?'8':'2')+'％の方が多いので、そちらの濃度に近づきます。'));
  }
  function permutations(s){
    if(!s.length)return [''];
    return [...s].flatMap(c=>permutations(s.replace(c,'')).map(t=>c+t));
  }
  const ranks=topic==='ranking'?permutations('ABCDE'):[];
  function rank(){
    const n=value('rules'),tests=[s=>s[0]==='D',s=>s.indexOf('B')-s.indexOf('A')===2,s=>s.indexOf('C')<s.indexOf('E'),s=>s[4]!=='E'];
    const pool=ranks.filter(s=>tests.slice(0,n).every(test=>test(s)));
    put('ruleName',['まだ条件を使いません。','① D は1位。残り4人はまだ自由に並べられます。','①〜② A は B より2つ上。','①〜③ C は E より先。','①〜④ E は最下位ではない。'][n]);
    put('rankResult','残り'+pool.length+'通り。'+(pool.length===1?'3位は'+pool[0][2]+'です。':'3位の候補は'+[...new Set(pool.map(s=>s[2]))].sort().join('、')+'。'));
    id('rankOptions').innerHTML=pool.slice(0,4).map(s=>'<ol class="rank">'+[...s].map((c,i)=>'<li class="'+(i===2?'on':'')+'">'+(i+1)+'位<b>'+c+'</b></li>').join('')+'</ol>').join('');
    lab.querySelectorAll('[data-step]').forEach(e=>{e.disabled=n+Number(e.dataset.step)<0||n+Number(e.dataset.step)>4;});
  }
  function count(){
    const n=value('groupSize'),pool='ABCDEF'.slice(0,n),all=[];
    for(const a of pool)for(const b of pool)if(mode==='pair'?a<b:a!==b)all.push(a+b);
    id('pairs').innerHTML=all.map(p=>'<span>'+p+'</span>').join('');
    put('pairCount',n+' × '+(n-1)+(mode==='pair'?' ÷ 2':'')+' ＝ '+all.length+'通り。'+(mode==='pair'?'ABとBAは同じペアです。':'ABとBAは役割が逆です。'));
  }
  const render={'make-ten':ten,division:divide,salt,ranking:rank,counting:count}[topic];
  function update(){
    lab.querySelectorAll('input[type=range]').forEach(e=>put(e.id+'V',e.value));
    lab.querySelectorAll('[data-choice]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.choice===mode)));
    lab.querySelectorAll('[data-divisor]').forEach(e=>e.setAttribute('aria-pressed',String(Number(e.dataset.divisor)===divisor)));
    render();
  }
  lab.addEventListener('input',update);
  lab.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.choice)mode=b.dataset.choice;
    if(b.dataset.divisor)divisor=Number(b.dataset.divisor);
    if(b.dataset.mix)[id('waterA').value,id('waterB').value]=b.dataset.mix.split(',');
    if(b.dataset.step)id('rules').value=String(value('rules')+Number(b.dataset.step));
    update();
  });
  update();
})();
