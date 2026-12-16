(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const put = (id, v) => { get(id).textContent = v; };
  const fmt = n => n.toLocaleString('ja-JP', {maximumFractionDigits:4});
  const val = id => get(id).valueAsNumber;
  const bar = (id,w,t) => {
    get(id).style.width = w+'%';
    put(id+'Text', t);
  };
  const topic = document.body.dataset.topic;
  const events = new Set();
  function event(name) {
    if (!window.gtag || events.has(name)) return;
    events.add(name);
    window.gtag('event', name, {lesson:topic});
  }
  function render() {
    if (topic==='mean-median') {
      const v=val('wait'),s=14+v;
      put('last',v+'分');
      bar('wait4',v/60*100,v+'分');
      put('mean','合計'+s+'分 ÷ 5人 ＝ 平均'+fmt(s/5)+'分。中央値は4分。');
    }
    if (topic==='percent') {
      const up=val('up'),down=val('down'),price=1000+10*up,cut=price*down/100;
      const total=price-cut,change=(total-1000)/10;
      put('plus',up+'％'); put('minus',down+'％');
      bar('raised',price/20,fmt(price)+'円');
      bar('result',total/20,fmt(total)+'円');
      put('change',fmt(price-1000)+'円増えて'+fmt(cut)+'円引き。'+(change===0?'元の金額に戻ります。':'最初と比べて'+fmt(Math.abs(change))+'％'+(change>0?'増':'減')+'です。'));
    }
    if (topic==='minutes') {
      const m=val('min'),h=val('hours');
      if (Number.isInteger(m) && m>=0 && m<=60000) {
        const approx=m%3!==0;
        put('minOut',fmt(m)+' ÷ 60 '+(approx?'≒ ':'＝ ')+fmt(m/60)+'時間（'+Math.floor(m/60)+'時間'+(m%60)+'分）');
        bar('part',m%60/60*100,(m%60)+'/60');
      } else {
        put('minOut','0〜60,000の整数を入力してください。');
        bar('part',0,'—');
      }
      if (h>=0 && h<=1000 && h===Number(h.toFixed(4))) {
        const unit=Math.round(h*10000)*60;
        put('hoursOut',fmt(h)+' × 60 ＝ '+fmt(unit/10000)+'分（'+Math.floor(h)+'時間'+fmt(unit%600000/10000)+'分）');
      } else put('hoursOut','0〜1,000の時間を小数第4位までで入力してください。');
    }
  }
  function plan(fields) {
    const box=get('plan');
    if(!box) return;
    const hint=get('before-plan');if(hint)hint.hidden=true;
    const retry=fields.filter(f=>f.dataset.ready==='again');
    const urls=retry.length?retry.map(f=>f.dataset.review):['learn/odd-proof/','spi/retry/'];
    const labels={'sho/bunsu.html':'通分を図で考える','learn/percent/':'割合の基準を確かめる','tochushiki/':'かっこの前の符号を確かめる','learn/odd-proof/':'理由を文章で書く練習','spi/retry/':'SPI非言語に挑戦'};
    box.replaceChildren(document.createTextNode(retry.length?'見直すなら、上から一つずつ。':'3問ともできました。次の挑戦を選びましょう。'));
    urls.forEach(url=>{
      const a=document.createElement('a'); a.href='/math-site/'+url; a.textContent=labels[url]+' →';
      box.append(document.createElement('br'),a);
    });
  }
  document.addEventListener('input', e=>{
    if(e.target.matches('.lab input')) {render();event('learn_experiment');}
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('main a[href^="/math-site/"]')) event('learn_next');
    const b=e.target.closest('button');
    if(!b) return;
    if (b.dataset.set || b.dataset.pair) {
      if(b.dataset.set) get(b.dataset.set).value=b.value;
      else [get('up').value,get('down').value]=b.dataset.pair.split(',');
      render();event('learn_experiment');
    }
    if (b.closest('.lab')) event('learn_experiment');
    if (!b.dataset.tip) return;
    const f=b.closest('fieldset'), ok=b.hasAttribute('data-good');
    f.querySelectorAll('button').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));
    const a=f.querySelector('.answer');
    a.textContent=(ok?'正解です。':'もう一度。')+b.dataset.tip;
    a.classList.toggle('retry',!ok);
    f.dataset.ready=ok?'done':'again';
    const fields=[...document.querySelectorAll('.quiz fieldset')];
    if(fields.every(v=>v.dataset.ready)) {plan(fields);event('learn_quiz_complete');}
  });
  render();
})();
