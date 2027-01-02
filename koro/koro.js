/* ころべこ・しろべこの共通部品（小学・中学・高校のページと、冒険ゲームで使う） */
(function(){
'use strict';
var D=document,R=D.documentElement,B='/math-site/images/top/';
R.classList.add('koro');
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var COL=['#fff6e8','#ffa5ba','#bdf09a','#ffdf3d'];
/* おもちの紙ふぶき */
function burst(x,y,n){ if(calm) return; for(var i=0;i<(n||24);i++) (function(i){
  var m=D.createElement('i'),d=Math.random()*6.283,v=130+Math.random()*260,s=.5+Math.random()*.8,dx=Math.cos(d)*v,dy=Math.sin(d)*v-150,r=(Math.random()-.5)*900;
  m.className='kmo'; m.style.background=COL[i%4]; D.body.appendChild(m);
  if(!m.animate){ m.remove(); return; }
  m.animate([{transform:'translate('+(x-17)+'px,'+(y-10)+'px) scale('+s*.3+')'},{transform:'translate('+(x-17+dx)+'px,'+(y-10+dy)+'px) rotate('+r*.5+'deg) scale('+s+')',offset:.35,easing:'cubic-bezier(.4,0,.9,.6)'},{transform:'translate('+(x-17+dx*1.5)+'px,'+(y+innerHeight*.75)+'px) rotate('+r+'deg) scale('+s+')'}],{duration:1400+Math.random()*600,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=function(){ m.remove(); };
})(i); }
function burstAt(el,n){ var r=el.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/2,n); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
/* 2人の会話。a＝ころべこ（赤）、w＝しろべこ（白） */
function say(list){ return '<div class="say">'+list.map(function(o){ return '<p class="'+o[0]+'"><i class="fc '+(o[2]||(o[0]==='a'?'aw':'wn'))+'"></i><span>'+o[1]+'</span></p>'; }).join('')+'</div>'; }
/* 色をつけたおもち：白いおもちの絵に、色をかける */
var base=new Image(),ready=false,wait=[],cache={};
base.onload=function(){ ready=true; wait.forEach(function(f){ f(); }); wait=[]; };
base.src=B+'koro-s-m0.webp';
function mochi(c){ if(!ready) return null; if(cache[c]) return cache[c];
  var v=D.createElement('canvas'); v.width=384; v.height=122; var g=v.getContext('2d');
  g.drawImage(base,18,152,384,122,0,0,384,122); g.globalCompositeOperation='multiply'; g.fillStyle=c; g.globalAlpha=.82; g.fillRect(0,0,384,122);
  g.globalAlpha=1; g.globalCompositeOperation='destination-in'; g.drawImage(base,18,152,384,122,0,0,384,122);
  /* かお */ g.globalCompositeOperation='source-over'; g.fillStyle='#2a1a1a'; [158,226].forEach(function(x){ g.beginPath(); g.ellipse(x,80,8,10,0,0,7); g.fill(); }); g.fillStyle='#fff'; [155,223].forEach(function(x){ g.beginPath(); g.arc(x,76,3,0,7); g.fill(); });
  g.fillStyle='rgba(255,110,130,.5)'; [132,252].forEach(function(x){ g.beginPath(); g.ellipse(x,92,13,7,0,0,7); g.fill(); }); g.strokeStyle='#2a1a1a'; g.lineWidth=4.5; g.lineCap='round'; g.beginPath(); g.arc(192,84,10,.3,2.84); g.stroke(); return cache[c]=v; }
function whenMochi(f){ ready?f():wait.push(f); }
/* 答えが短い（2列にならべられる）か */
function short(c,max){ return c.every(function(x){ var t=String(x).replace(/<[^>]*>/g,''),n=0; for(var i=0;i<t.length;i++) n+=t.charCodeAt(i)>0x2000?2:1; return n<=max; }); }
var OK=['やったー！','せいかいだ！','あたった！','できた！','ほらね！'], NG=['いてて。','あれれ？','うわあ。','また、ころんだ！','そっちか！'];
var OKW=['うん、あってる。','いいね。','そのとおり。'];
window.KORO={base:B,calm:calm,burst:burst,burstAt:burstAt,pick:pick,short:short,say:say,mochi:mochi,whenMochi:whenMochi,OK:OK,NG:NG,OKW:OKW};
})();
