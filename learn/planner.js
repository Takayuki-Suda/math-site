(() => {
'use strict';
const refs={"平均の速さ":"https://takayuki-suda.github.io/math-site/spi/average-speed/","損益算":"https://takayuki-suda.github.io/math-site/spi/profit/","集合算":"https://takayuki-suda.github.io/math-site/spi/sets/","仕事算":"https://takayuki-suda.github.io/math-site/spi/work/","確率":"https://takayuki-suda.github.io/math-site/spi/probability/","順位推論":"https://takayuki-suda.github.io/math-site/learn/ranking/","濃度算":"https://takayuki-suda.github.io/math-site/learn/salt/","場合の数":"https://takayuki-suda.github.io/math-site/learn/counting/","表の読み取り":"https://takayuki-suda.github.io/math-site/learn/data-reading/","旅人算":"https://takayuki-suda.github.io/math-site/learn/meeting-speed/"},topics=Object.keys(refs),tasks=["片道を同じ距離と置き、往復の距離を合計時間で割る。","原価・定価・売価の順に、何が100％かを書く。","どちらでもない人数を全体から引き、重複分を探す。","仕事量をそろえ、1日でできる量を足す。","1回目の後に残る玉の数を書き、分母を確かめる。","「前」と「すぐ前」を区別し、空欄を埋める。","食塩の重さと食塩水の重さを別々に書く。","2人を入れ替えたら別の結果かを考える。","前年の値か今年の合計か、分母に丸を付ける。","1分後に2人の間が何m縮まるかを図にする。"];
const ms=86400000;
function stamp(y,m,d){return Date.UTC(y,m-1,d)/ms}
function dayNow(){const d=new Date();return stamp(d.getFullYear(),d.getMonth()+1,d.getDate())}
function iso(day){return new Date(day*ms).toISOString().slice(0,10)}
function label(day){let d=new Date(day*ms);return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日（'+'日月火水木金土'[d.getUTCDay()]+'）'}
function build(today,deadline,minutes,targets){
 const available=deadline-today;
 if(!targets.length||!Number.isInteger(available)||available<1)return [];
 const days=Math.min(available,14),limit=minutes/10;
 const chosen=targets.slice(0,Math.min(days*limit,targets.length));
 const sessions=Math.min(days,Math.ceil(chosen.length/limit)*2+1);
 const rows=Array.from({length:sessions},(_,i)=>({day:today+(sessions===1?0:Math.floor((days-1)*i/(sessions-1))),items:[]}));
 chosen.forEach((id,i)=>rows[Math.floor(i/limit)].items.push({id,review:false}));
 const firstPass=Math.ceil(chosen.length/limit);
 for(let j=firstPass;j<sessions;j++){
  const start=((j-firstPass)*limit)%chosen.length;
  for(let k=0;k<Math.min(limit,chosen.length-start);k++)rows[j].items.push({id:chosen[start+k],review:true});
 }
 return rows
}
function mount(host,initial){
 const today=dayNow(),all=topics.map((_,i)=>i),first=initial.length?initial.slice():all;
 host.classList.add('bench');
 host.innerHTML='<div class="overline">SPI　／　復習カレンダー</div><h2>今日の10分をどこに使う？</h2><p>'+(initial.length?'間違えた分野と印を付けた分野を先に並べました。':'10分野から、今週取り組みたいものを選べます。')+'試験当日を除き、今日から最長14日分を表示します。</p>'+
 '<div class="pair"><label>試験日または目標日<input type="date" id="goalDay" min="'+iso(today+1)+'" value="'+iso(today+7)+'"></label><label>1日の目安<select id="minutesChoice"><option value="10">10分・1分野</option><option value="20">20分・2分野まで</option><option value="30">30分・3分野まで</option></select></label></div>'+
 '<div class="switchline">'+[1,3,7,14].map(n=>'<button type="button" data-days="'+n+'">'+(n===1?'明日':n+'日後')+'</button>').join('')+'</div>'+
 '<details class="calendar"><summary>優先する分野を選ぶ・順番を変える</summary><p class="muted">選んだ順に組みます。外して選び直すと末尾に移ります。</p><div class="barline"><button type="button" id="clearTopics">選択を外す</button><button type="button" id="restoreTopics">最初の選択に戻す</button></div><div class="switchline">'+topics.map((n,i)=>'<button type="button" data-id="'+i+'">'+n+'</button>').join('')+'</div></details>'+
 '<div role="status" id="statusPlan" class="tip"></div><ol class="weeks"></ol><div class="barline"><button class="cta" type="button" id="copyPlan">予定をコピー</button><span id="finished"></span></div><p role="status" id="copyStatus"></p><small>予定はこの画面のみ。再読み込み・次の問題への移動で予定は消えます。条件を変えると完了の印はリセットされます。必要ならコピーして手元に残してください。カレンダーや予約先への送信はありません。</small>';
 const $=s=>host.querySelector(s),$$=s=>[...host.querySelectorAll(s)];
 let selected=first.slice(),text='';
 const date=$('#goalDay'),minutes=$('#minutesChoice'),list=$('ol');
 function render(){
  const end=Date.parse(date.value+'T00:00:00Z')/ms,diff=end-today;

  $$('[data-id]').forEach(b=>{let i=selected.indexOf(+b.dataset.id);b.setAttribute('aria-pressed',String(i>=0));b.textContent=(i>=0?(i+1)+'　':'')+topics[+b.dataset.id]});
  $$('[data-days]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.days===diff)));
  list.replaceChildren();$('#finished').textContent='';$('#copyStatus').textContent='';$('#copyPlan').disabled=true;
  if(!Number.isInteger(diff)||diff<=0||!selected.length){$('#statusPlan').textContent=!selected.length?'分野を1つ以上選んでください。':'明日以降の日付を選んでください。試験当日は直前に見直したい一問に絞りましょう。';return}
  let plan=build(today,end,+minutes.value,selected),count=plan.flatMap(r=>r.items).filter(it=>!it.review).length;
  const left=selected.slice(count).map(id=>topics[id]);
  $('#statusPlan').textContent=label(today)+'から'+plan.length+'日分・'+count+'分野。'+(diff>14?'まずは直近14日間で計画します。':'')+(left.length?'時間に収まらない分野は「'+left.join('・')+'」。優先順を変えるか、1日の時間を増やせます。':'予定のない日は休みや予備日に使えます。');
  text='SPI復習予定　目標 '+date.value+' ／ 1日'+minutes.value+'分以内\n';
  plan.forEach((r,i)=>{
    const li=document.createElement('li');
    const notes=r.items.map(item=>{
      const name=topics[item.id],href=refs[name],task=item.review?'前の式を隠して解き直し、理由を一文で説明する。':tasks[item.id];
      text+=iso(r.day)+' '+name+'　'+task+' '+href+'\n';
      return '<div><b>'+name+'</b>　'+(item.review?'復習':'図解')+'<br>'+task+' <a href="'+href+'" target="_blank" rel="noopener">問題へ ↗</a></div>'
    }).join('');
    li.innerHTML='<label><input type="checkbox" aria-label="'+label(r.day)+'の練習完了"><time datetime="'+iso(r.day)+'">'+label(r.day)+'</time></label><div>'+notes+'</div>';
    list.append(li);
  });
  if(left.length)text+='次に回す分野　'+left.join('・')+'\n';
  $('#copyPlan').disabled=false;progress();
 }
 function progress(){$('#finished').textContent=$$('li input:checked').length+' / '+list.children.length+'日分 完了'}
 list.addEventListener('change',progress);
 date.addEventListener('change',render);minutes.addEventListener('change',render);
 $$('[data-days]').forEach(b=>b.onclick=()=>{date.value=iso(today+Number(b.dataset.days));render()});
 $$('[data-id]').forEach(b=>b.onclick=()=>{let id=+b.dataset.id;selected=selected.includes(id)?selected.filter(x=>x!==id):[...selected,id];render()});
 $('#restoreTopics').onclick=()=>{selected=first.slice();render()};$('#clearTopics').onclick=()=>{selected=[];render()};
 $('#copyPlan').onclick=async()=>{try{await navigator.clipboard.writeText(text);$('#copyStatus').textContent='予定をコピーしました。';if(window.gtag)window.gtag('event','spi_plan_copy')}catch{const t=document.createElement('textarea');t.readOnly=true;t.value=text;t.setAttribute('aria-label','コピー用の予定');$('#copyStatus').replaceChildren('この欄を選択してコピーできます。',t);t.select()}};
 render();
}
window.sudaStudyPlan=mount;
const standalone=document.getElementById('soloPlan');if(standalone)mount(standalone,[]);
})();