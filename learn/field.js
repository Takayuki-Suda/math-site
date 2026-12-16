(() => {
  'use strict';
  const el=id=>document.getElementById(id), set=(id,t)=>{el(id).textContent=t};
  const kind=document.body.dataset.topic, buttons=[...document.querySelectorAll('[data-mode]')];
  let mode=0;
  function fraction(a,b){
    let x=a,y=b;
    while(y){const r=x%y;x=y;y=r}
    return b===x?String(a/x):(a/x)+'/'+(b/x);
  }
  function litres(n){
    const raw=n+'/8',short=fraction(n,8);
    return raw+' L'+(raw!==short?'（＝'+short+' L）':'');
  }
  function render(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(mode===i)));
    if(kind==='data-reading'){
      for(const cell of document.querySelectorAll('td')){
        cell.classList.toggle('base',cell.id===['a0','total1','total0'][mode]);
        cell.classList.toggle('target',cell.id===['a1','a1','a0'][mode]);
      }
      set('out',['増加率　(100 − 80) ÷ 80 ＝ 25％。前年のAだけが基準です。','今年の構成比　100 ÷ 200 ＝ 50％。今年の合計が基準です。','前年の構成比　80 ÷ 200 ＝ 40％。今年との差は50 − 40 ＝ 10ポイントです。'][mode]);
    }
    if(kind==='meeting-speed'){
      const t=el('clock').valueAsNumber, end=mode?30:2, a=t*80,b=300+(mode?70:-70)*t, max=mode?2400:300;
      el('runnerA').style.left=100*a/max+'%';el('runnerB').style.left=100*b/max+'%';
      el('gap').style.left=100*a/max+'%';el('gap').style.width=100*(b-a)/max+'%';
      set('minute',t+'分後');set('scale','Aの出発点から '+max.toLocaleString('ja-JP')+' m までの図');
      set('out','Aは'+a+' m地点、Bは'+b+' m地点。'+(t===end?'ここで'+(mode?'追いつきます。':'出会います。'):'あと'+(b-a)+' m。毎分'+(mode?'10':'150')+' mずつ縮まります。'));
    }
    if(kind==='divide-fractions'){
      const n=el('water').valueAsNumber, size=[4,2,1][mode], full=Math.floor(n/size),rem=n%size;
      [...el('cups').children].forEach((c,i)=>{
        c.className=(i<n?(Math.floor(i/size)%2?'alt':'filled'):'')+((i+1)%size===0?' edge':'');
      });
      const value=n/size,frac=fraction(n,size);
      const written=Number.isInteger(value)?value+'杯分':frac+'杯分（'+value+'杯分）';
      set('amount',litres(n));set('out',fraction(n,8)+' ÷ 1/'+(8/size)+' ＝ '+written+'。満杯は'+full+'杯'+(rem?'、余りは'+litres(rem)+'。':'、余りはありません。'));
      set('cupSize','1杯は'+size+'マス。白い縦線で1杯ずつ区切っています。');
    }
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{
    mode=i;
    if(kind==='meeting-speed'){el('clock').max=mode?30:2;el('clock').value=0}
    render();
  }));
  const input=document.querySelector('.lab input');
  if(input) input.addEventListener('input',render);
  if(el('finish'))el('finish').addEventListener('click',()=>{input.value=input.max;render()});
  render();
})();