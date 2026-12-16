/* ════════════════════════════════════════════════════════
   アクセス解析（Google アナリティクス 4）
   ・GA_ID が空のあいだは何もしない
   ・自分の端末を数えない：ページのURLの末尾に ?me=1 を付けて一度開くと、
     その端末（そのブラウザ）は以後カウントされない。?me=0 で元に戻る。
   ════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  var GA_ID = 'G-31W8341QR0';
  var KEY = 'suda_no_count';

  function get(){ try{ return localStorage.getItem(KEY)==='1'; }catch(e){ return false; } }
  function set(v){ try{ if(v) localStorage.setItem(KEY,'1'); else localStorage.removeItem(KEY); }catch(e){} }

  function toast(msg){
    function show(){
      var d=document.createElement('div');
      d.textContent=msg;
      d.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:100000;'+
        'background:#111827;color:#f0f4ff;border:1px solid #c8a84b;border-radius:10px;padding:12px 18px;'+
        'font:14px/1.5 sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5);max-width:90vw;text-align:center;';
      document.body.appendChild(d);
      setTimeout(function(){ d.remove(); },6000);
    }
    if(document.body) show(); else document.addEventListener('DOMContentLoaded',show);
  }

  var m=/[?&]me=([01])/.exec(location.search);
  if(m){
    set(m[1]==='1');
    toast(m[1]==='1'
      ? '✅ この端末のアクセスは数えません'
      : 'この端末のアクセスも数えるように戻しました');
  }

  if(!GA_ID || get() || /[?&]suda_preview=1(?:&|$)/.test(location.search)) return;
  if(/^(localhost|127\.|192\.168\.)/.test(location.hostname)) return;

  var s=document.createElement('script');
  s.async=true;
  s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
  document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){ dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);
  // Compare entry points and shop destinations. Only public product IDs, never form values.
  document.addEventListener('click',function(e){
    var a=e.target.closest && e.target.closest('a[href]');
    if(!a || e.defaultPrevented || a.protocol!=='https:')return;
    if(a.origin===location.origin && a.pathname==='/math-site/tochushiki/' && location.pathname!==a.pathname){
      window.gtag('event','math_lab_open',{link_type:a.hash==='#sample'?'sample':'practice'});
      return;
    }
    var item;
    // Only stable public product identifiers. No query strings, form data or quiz answers.
    var placement=a.closest('.suda-picker')?'chooser':a.closest('.suda-route')?'lesson':a.closest('#sa-cta')?'tutor':'inline';
    function trackOffer(name,product){
      window.gtag('event',name,{product_id:product,placement:placement,page_path:location.pathname});
    }
    if(a.hostname==='www.udemy.com' && (item=a.pathname.match(/^\/course\/([a-z0-9-]+)\/?$/))){
      trackOffer('suda_udemy_click',item[1]);return;
    }
    if(a.hostname==='www.amazon.co.jp' && (item=a.pathname.match(/^\/dp\/([A-Z0-9]{10})\/?$/))){
      trackOffer('suda_kindle_click',item[1]);return;
    }
    if(a.hostname==='www.street-academy.com' && /^\/subscription\/services\/5196\/?$/.test(a.pathname)){
      trackOffer('storeaca_click','subscription_5196');return;
    }
    if(a.hostname==='www.street-academy.com' && (item=a.pathname.match(/^\/(myclass|steachers)\/(\d+)\/?$/))){
      if(!a.closest('#sa-cta'))trackOffer('storeaca_click',item[1]+'_'+item[2]);return;
    }
    if(a.hostname==='coconala.com' && (item=a.pathname.match(/^\/(?:services|contents_market\/pictures)\/([a-zA-Z0-9_-]+)\/?$/))){
      window.gtag('event',item[1]==='4588401'?'math_feedback_click':'suda_coconala_click',{product_id:item[1]});
    }else if(a.hostname==='sudamathaizu.booth.pm' && (item=a.pathname.match(/^\/(?:ja\/)?items\/(\d+)\/?$/))){
      window.gtag('event','suda_booth_click',{product_id:item[1]});
    }
  });
})();
