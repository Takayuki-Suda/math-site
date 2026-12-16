(() => {
'use strict';
const $=id=>document.getElementById(id),put=(id,v)=>{$(id).textContent=v},num=n=>String(n).replace('-','−'),signed=(n,t='')=>n?(n<0?' − ':' ＋ ')+(Math.abs(n)===1&&t?'':Math.abs(n))+t:'';
function square(){
 const b=+$('coef').value,c=+$('constant').value,h=-b/2,k=c-h*h;
 const X=x=>180+22*x,Y=y=>120-12*y;
 put('eq','y ＝ x²'+signed(b,'x')+signed(c));
 put('bVal',num(b));put('cVal',num(c));
 put('answerSq','y ＝ '+(h?'(x'+signed(-h)+')²':'x²')+signed(k)+'　頂点 ('+num(h)+', '+num(k)+')');
 put('explainSq','x の係数 '+num(b)+' の半分は '+num(-h)+'。その2乗は '+h*h+'。平方完成後、2乗の外に残る数は '+num(c)+' − '+h*h+' ＝ '+num(k)+' になります。');
 const a=X(h),d=Y(k);
 $('squarePath').setAttribute('d','M'+X(-7)+' '+Y(49-7*b+c)+' Q180 '+Y(c-49)+' '+X(7)+' '+Y(49+7*b+c));
 $('vertex').setAttribute('cx',a);$('vertex').setAttribute('cy',d);
 $('vertexLine').setAttribute('d','M180 '+d+' H'+a+' V120');
}
function table(){
 const n=+$('modulus').value,a=+$('factor').value;
 let d=a,t=n;while(t){let r=d%t;d=t;t=r}
 const y=n/d,hit=d>1,first=y>1?1:0,second=first+y;
 put('nVal',n);put('aVal',a);
 const cells=$('residues');cells.style.setProperty('--n',n>6?Math.ceil(n/2):n);
 cells.innerHTML=Array.from({length:n},(_,i)=>'<div class="'+(hit&&(i===first||i===second)?'hit':'')+'"><em>x</em><span>'+i+'</span><em>↓</em><span>'+(i*a%n)+'</span></div>').join('');
 put('collision',hit?'x が '+first+' と '+second+' のとき、どちらも余りは '+first*a%n+'。同じ法では消せません。':'余りはすべて異なります。'+a+' を消しても法は '+n+' のままです。');
 put('reduction','gcd('+a+', '+n+') ＝ '+d+'。'+(y===1?'積の余りは全部0。元の余りを区別できません。':a+'x ≡ '+a+'y (mod '+n+') と、x ≡ y (mod '+y+') は同値です。'));
}
if($('coef')){
 const reset=(b,c)=>{$('coef').value=b;$('constant').value=c;square()};
 $('coef').oninput=$('constant').oninput=square;$('resetSq').onclick=()=>reset(-4,1);$('positiveSq').onclick=()=>reset(6,5);square();
}else{
 const change=(a,n)=>{$('factor').value=a;$('modulus').value=n;table()};
 $('factor').oninput=$('modulus').oninput=table;$('twoMod').onclick=()=>change(2,6);$('fiveMod').onclick=()=>change(5,6);$('threeMod').onclick=()=>change(3,9);table();
}
})();