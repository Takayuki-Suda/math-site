/* 単元のページ：ころべこを押すところぶ。正解したら、おもちがとぶ */
(function(){
var K=window.KORO; if(!K) return;
var a=document.querySelector('.kduo .a'), b=document.querySelector('.kb.ra'), busy=false;
if(a){ var first=b?b.textContent:'', n=0, UP=['よいしょ！','なんどでも！','へいき！','まだまだ！'];
  a.addEventListener('click',function(){ if(busy) return; busy=true; n++;
    a.src=K.base+'koro-s-ax.webp'; if(!K.calm){ a.classList.add('fall'); } if(b) b.textContent=K.pick(K.NG);
    setTimeout(function(){ a.classList.remove('fall'); a.src=K.base+'koro-s-as.webp'; if(b) b.textContent=UP[n%UP.length]; },K.calm?500:1250);
    setTimeout(function(){ a.src=K.base+'koro-s-ao.webp'; if(b) b.textContent=first; busy=false; },2900); }); }
/* パズル：正解・クリアで、おもちの紙ふぶき */
if(window.MutationObserver) document.querySelectorAll('.pz-fb,.maze-result').forEach(function(e){ var was='';
  new MutationObserver(function(){ var g=/good|win/.test(e.className)?e.textContent:''; if(g&&g!==was){ var r=e.getBoundingClientRect(); K.burst(r.left+r.width/2,r.top,/クリア/.test(g)||/win/.test(e.className)?44:20); } was=g; }).observe(e,{attributes:true,childList:true,subtree:true}); });
})();
