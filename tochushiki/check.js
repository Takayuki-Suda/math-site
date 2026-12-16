// Integer coefficients with a shared positive denominator. Never execute input.
(function(){
'use strict';
const fail=m=>{throw new Error(m)};
function gcd(a,b){if(a<0n)a=-a;while(b)[a,b]=[b,a%b];return a}
function poly(c,d=1n){
 if(!d)fail('0 で割ることはできません。');
 while(c.length>1&&c[c.length-1]===0n)c.pop();
 if(c.length>3)fail('途中も含めて x の2次式までに対応しています。');
 if(d<0n){c=c.map(a=>-a);d=-d}
 const g=c.reduce((v,a)=>gcd(a,v),d);
 const p={c:c.map(a=>a/g),d:d/g};
 if([...p.c,p.d].some(a=>String(a).length>30))fail('計算の途中で数が大きくなりすぎました。');
 return p;
}
const add=(a,b,s=1n)=>poly(Array.from({length:Math.max(a.c.length,b.c.length)},(_,i)=>(a.c[i]||0n)*b.d+s*(b.c[i]||0n)*a.d),a.d*b.d);
function mul(a,b){
 const c=Array(a.c.length+b.c.length-1).fill(0n);
 a.c.forEach((v,i)=>b.c.forEach((w,j)=>{c[i+j]+=v*w}));
 return poly(c,a.d*b.d)
}
function parse(raw){
 if(raw.length>80)fail('式は片側80文字までです。');
 const s=raw.replace(/²/g,'^2').normalize('NFC').replace(/[！-～]/g,k=>String.fromCharCode(k.charCodeAt(0)-65248)).replace(/X/g,'x').replace(/[−－]/g,'-').replace(/[×·・]/g,'*').replace(/÷/g,'/').trim();
 if(!s)fail('左右の欄に、式を一つずつ入れてください。');
 if(/\d\s+\d/.test(s)||/[^0-9x+\-*/^()\s]/.test(s))fail('整数と x、+ − × / ( ) ^2 で入力してください。小数は分数に直します。');
 let i=0,out='';
 const t=s.match(/[0-9]+|[^\s]/g);
 function take(){const a=t[i++];out+=({'*':' × ','-':' − ','+':' + ','/':' ÷ ','^':'^'}[a]||a);return a}
 function atom(){
  let a;
  if(t[i]==='('){take();a=sum();if(t[i]!==')')fail('かっこの対応を確認してください。');take()}
  else if(t[i]==='x'){take();a=poly([0n,1n])}
  else if(/^[0-9]+$/.test(t[i]))a=poly([BigInt(take())]);
  else fail('記号の前後や、かっこの中の式を確認してください。');
  if(t[i]==='^'){
   take();if(t[i]!=='2')fail('指数は ^2 または ² で入力してください。');
   take();a=mul(a,a)
  }
  return a
 }
 function signed(){
  if(t[i]==='-'||t[i]==='+'){const sign=take();return mul(poly([sign==='-'?-1n:1n]),atom())}
  return atom()
 }
 function product(){
  let a=signed(),div=false;
  while(t[i]==='*'||t[i]==='/'||t[i]==='x'||t[i]==='('){
   const implicit=t[i]==='x'||t[i]==='(';
   if(implicit&&div)fail('割る範囲を明確にしましょう。例 (2/3)x または 2/(3x)。文字を含む分母は対象外です。');
   if(implicit&&t[i]==='x'&&t[i-1]!==')'&&!/^\d+$/.test(t[i-1]))fail('文字同士のかけ算には × を入れてください。');
   if(implicit&&t[i-2]==='^')fail('2乗の後のかけ算には × を入れてください。');
   if(implicit)out+=' × ';
   const op=implicit?'*':take(),start=i,b=signed();div=op==='/';
   if(div){
    if(t.slice(start,i).includes('x'))fail('分母に x がある式は対象外です。分母が0になる値にも注意しましょう。');
    a=mul(a,poly([b.d],b.c[0]))
   }else a=mul(a,b)
  }
  return a
 }
 function sum(){
  let a=product();
  while(t[i]==='+'||t[i]==='-'){const op=take();a=add(a,product(),op==='+'?1n:-1n)}
  return a
 }
 const p=sum();
 if(i!==t.length)fail('余分な記号や閉じかっこがないか確認してください。');
 return {...p,text:out.trim().replace(/\^2/g,'²')}
}
function fmt(a,d){const g=gcd(a,d);return String(a/g)+(d===g?'':'/'+String(d/g))}
const value=(p,x)=>fmt(p.c.reduceRight((s,v)=>s*BigInt(x)+v,0n),p.d);
function compare(a,b){
 const terms=[2,1,0].filter(i=>(a.c[i]||0n)*b.d!==(b.c[i]||0n)*a.d);
 const x=[1,2,0].find(n=>value(a,n)!==value(b,n));
 return {terms,x}
}
if(typeof module!=='undefined'&&module.exports){module.exports={parse,compare,value};return}
const $=id=>document.getElementById(id),examples=[
 ['(x+3)^2','x^2+9','同じかっこを2回書いてみよう。x と 3 の積は何回出てきますか？','expand'],
 ['2(x-3)','2x-3','かっこの前の 2 は、x と −3 の両方にかかります。','distribute'],
 ['(2x+6)/2','x+6','分子をひとまとまりで見て、2x と 6 をそれぞれ 2 で割ってみましょう。','fraction']
];
let ex=0,revising=false;
const track=name=>{if(typeof window.gtag==='function')window.gtag('event',name,{example_id:examples[ex]?.[3]||'own'})};
const samples=Array.from(document.querySelectorAll('[data-example]'));
function read(){
 $('result').hidden=true;
 $('help').hidden=true;
 $('status').textContent='';
 try{
  const parts=['left','right'].map(id=>{try{return parse($(id).value)}catch(e){fail((id==='left'?'左の式　':'右の式　')+e.message)}});
  $('preview').textContent=parts[0].text+'　と　'+parts[1].text;
  return parts
 }catch(e){$('preview').textContent=e.message;return null}
}
function pick(i){
 ex=i;revising=false;
 $('left').value=examples[i][0];$('right').value=examples[i][1];
 samples.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 read()
}
samples.forEach((b,i)=>b.onclick=()=>{pick(i);track('math_example')});
for(const id of ['left','right'])$(id).oninput=()=>{
 if(id==='left'){ex=-1;revising=false;samples.forEach(b=>b.setAttribute('aria-pressed','false'))}
 read()
};
$('check').onclick=()=>{
 const p=read();
 if(!p){$('status').textContent='入力例を見ながら、式を直してください。';return}
 const [a,b]=p,{terms,x}=compare(a,b),same=!terms.length;
 const original=ex>=0&&$('right').value===examples[ex][1];
 $('result').hidden=false;$('result').classList.toggle('ok',same);
 $('headline').textContent=same?'どの x でも、左右は同じです。':'x ＝ '+x+' で、左右がずれます。';
 $('values').textContent=same?'整理すると、x² の係数、x の係数、定数項がすべて一致します。':'左の値　'+value(a,x)+'　≠　右の値　'+value(b,x);
 $('reason').textContent=same?'次は、なぜ同じになるかを言葉で説明してみましょう。':'見直すところ　'+terms.map(i=>['定数項','x の係数','x² の係数'][i]).join('、');
 $('hint').textContent=same?'':original?examples[ex][2]:'かっこを外し、同じ次数の項をまとめて比べてみましょう。';
 $('help').hidden=same||ex<0;$('help').href='#'+(examples[ex]?.[3]||'guide');
 $('edit').textContent=same?'ほかの式を試す':'右の式を書き直す';
 $('status').textContent=$('headline').textContent+' '+$('values').textContent+' '+$('reason').textContent;
 track('math_check');if(same&&revising)track('math_retry_ok');revising=!same;
 if($('result').getBoundingClientRect().bottom>innerHeight)$('result').scrollIntoView({block:'nearest'})
};
$('edit').onclick=()=>{$('right').focus();$('right').select()};
for(const id of ['left','right'])$(id).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)$('check').click()});
document.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{pick(Number(b.dataset.try));$('right').focus();$('lab').scrollIntoView({block:'start'});track('math_example')});
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){track('math_sample_view');io.disconnect()}},{threshold:.5});
 io.observe($('sample'))
}
pick(location.hash==='#ex2'?1:location.hash==='#ex3'?2:0);
document.body.classList.add('ready');$('lab').hidden=false
})();
