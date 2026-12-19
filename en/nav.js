/* ════════════════════════════════════════════════════════
   サイト共通ナビ：スマホ等タッチ端末でドロップダウンをタップ開閉
   PC（ホバー可）はCSSの :hover に任せ、挙動を変えない。
   ════════════════════════════════════════════════════════ */
(function(){
  'use strict';

  /* タッチ端末用のCSSを注入（.site-nav を前置して詳細度を上げ既存ルールに勝つ） */
  function injectCSS(){
    var css =
      '@media (hover: none),(pointer: coarse){'+
        /* ホバー/フォーカスでは開かない（タップ開閉に一本化） */
        '.site-nav .site-nav__item:hover>.site-nav__dropdown,'+
        '.site-nav .site-nav__item:focus-within>.site-nav__dropdown{display:none;}'+
        /* タップで開いた項目：画面幅いっぱいの固定パネルにして見切れを防ぐ */
        '.site-nav .site-nav__item.is-open>.site-nav__dropdown{'+
          'display:block;position:fixed;left:8px;right:8px;'+
          'top:var(--site-nav-h,48px);min-width:0;max-height:72vh;'+
          'overflow-y:auto;-webkit-overflow-scrolling:touch;z-index:10000;}'+
        '.site-nav .site-nav__item.is-open .site-nav__arrow{transform:rotate(180deg);}'+
      '}'+
      /* 中くらいの画面幅：メニューが入りきらないときは2段に折り返す（横スクロールを出さない） */
      '@media (max-width:700px){'+
        '.site-nav::after{content:"";position:absolute;top:0;right:0;bottom:1px;width:30px;pointer-events:none;'+
          'background:linear-gradient(90deg,rgba(10,14,26,0),#0a0e1a 85%);}'+
        '.site-nav .site-nav__inner{padding-right:26px;scrollbar-width:none;}'+
        '.site-nav .site-nav__inner::-webkit-scrollbar{display:none;}'+
      '}'+
      '@media (min-width:701px) and (max-width:1000px){'+
        '.site-nav .site-nav__inner{flex-wrap:wrap;justify-content:center;}'+
        '.site-nav .site-nav__list{flex-wrap:wrap;justify-content:center;}'+
      '}'+
      /* 英語版：項目名が長いので余白を詰め、幅を広げる */
      'html[lang="en"] .site-nav .site-nav__inner{max-width:1320px;}'+
      'html[lang="en"] .site-nav .site-nav__link{padding-left:8px;padding-right:8px;}'+
      '@media (min-width:701px) and (max-width:1240px){'+
        'html[lang="en"] .site-nav .site-nav__inner{flex-wrap:wrap;justify-content:center;}'+
        'html[lang="en"] .site-nav .site-nav__list{flex-wrap:wrap;justify-content:center;}'+
        'html[lang="en"] .site-nav .site-nav__logo{padding-bottom:0;}'+
      '}';
    var s=document.createElement('style');
    s.textContent=css;
    document.head.appendChild(s);
  }

  /* ── 「大学院」メニューを動的に追加 ──
     各ページのナビHTMLを書き換えずに、全ページ共通でドロップダウンを足す。
     挿入位置は「なぜ学ぶのか」の直前（無ければ末尾）。 */
  function injectGradMenu(nav){
    var list=nav.querySelector('.site-nav__list');
    if(!list || nav.querySelector('.site-nav__item--grad')) return;
    var li=document.createElement('li');
    li.className='site-nav__item site-nav__item--grad';
    li.innerHTML=
      '<a class="site-nav__link" role="button" tabindex="0" aria-haspopup="true">Graduate <span class="site-nav__arrow">▼</span></a>'+
      '<div class="site-nav__dropdown">'+
        '<a href="/math-site/en/in/aec.html">Arithmetic of Elliptic Curves ─ The Big Map</a>'+
        '<a href="/math-site/en/in/weakmw.html">The Weak Mordell–Weil Theorem</a>'+
        '<a href="/math-site/en/in/kummer.html">The Kummer Pairing and Cohomology</a>'+
        '<a href="/math-site/en/in/descent.html">Descent and the Mordell–Weil Theorem</a>'+
        '<a href="/math-site/en/in/selmer.html">The Selmer Group and Ш</a>'+
        '<a href="/math-site/en/in/atec.html">Beyond ─ Advanced Topics</a>'+
        '<a href="/math-site/en/in/ant.html">Algebraic Number Theory Toolkit</a>'+
      '</div>';
    var ref=null, ch=list.children;
    for(var i=0;i<ch.length;i++){
      var a=ch[i].querySelector && ch[i].querySelector('a.site-nav__link[href]');
      if(a && (a.getAttribute('href')||'').indexOf('why.html')>-1){ ref=ch[i]; break; }
    }
    if(ref){ list.insertBefore(li,ref); } else { list.appendChild(li); }
  }

  /* ── 「Card Game」メニュー（数学カードバトル英語版の 5 レベル）── 挿入位置は「Why Learn Math?」の直前 */
  function injectCardMenu(nav){
    var list=nav.querySelector('.site-nav__list');
    if(!list || nav.querySelector('.site-nav__item--card')) return;
    var li=document.createElement('li');
    li.className='site-nav__item site-nav__item--card';
    li.innerHTML=
      '<a class="site-nav__link" role="button" tabindex="0" aria-haspopup="true">Card Game <span class="site-nav__arrow">\u25bc</span></a>'+
      '<div class="site-nav__dropdown" style="min-width:250px">'+
        '<a href="/math-site/en/chu/card-battle.html?deck=sho-low">Lower Elementary (Grades 1\u20133)</a>'+
        '<a href="/math-site/en/chu/card-battle.html?deck=sho-high">Upper Elementary (Grades 4\u20136)</a>'+
        '<a href="/math-site/en/chu/card-battle.html?deck=chu">Middle School (Grades 7\u20139)</a>'+
        '<a href="/math-site/en/chu/card-battle.html?deck=ko">High School</a>'+
        '<a href="/math-site/en/chu/card-battle.html?deck=dai">University</a>'+
      '</div>';
    var ref=null, ch=list.children;
    for(var i=0;i<ch.length;i++){
      var x=ch[i].querySelector && ch[i].querySelector('a.site-nav__link[href]');
      if(x && (x.getAttribute('href')||'').indexOf('why.html')>-1){ ref=ch[i]; break; }
    }
    if(ref){ list.insertBefore(li,ref); } else { list.appendChild(li); }
  }

  /* ── 言語切替（日本語 ⇄ English）──
     英語版は /math-site/en/ 以下に同じ構成で置いてある。
     ラベルはUnicodeエスケープ（英語版ビルドの翻訳対象にしないため）。 */
  function injectLangSwitch(nav){
    var list=nav.querySelector('.site-nav__list');
    if(!list || nav.querySelector('.site-nav__item--lang')) return;
    var p=location.pathname, en='/math-site/en/', base=en.slice(0,-3); /* 英語版ビルドのパス書き換えを受けない書き方 */
    var isEn=p.indexOf(en)===0, href;
    if(isEn){ href=base+p.slice(en.length); }
    else if(p.indexOf(base)===0){ href=en+p.slice(base.length); }
    else return;
    var li=document.createElement('li');
    li.className='site-nav__item site-nav__item--lang';
    var a=document.createElement('a');
    a.className='site-nav__link';
    var dq=/[?&](deck=[\w-]+)/.exec(location.search); /* カードバトルのレベルを引きつぐ */
    a.href=href+(dq?'?'+dq[1]:'')+location.hash;
    a.setAttribute('hreflang', isEn?'ja':'en');
    a.setAttribute('lang', isEn?'ja':'en');
    a.textContent=isEn?'日本語':'English';
    li.appendChild(a);
    list.appendChild(li);
  }

  function init(){
    var nav=document.querySelector('.site-nav');
    if(!nav) return;
    injectGradMenu(nav);
    injectCardMenu(nav);
    injectLangSwitch(nav);
    injectCSS();

    /* 固定パネルの位置（ナビの高さ）をCSS変数に反映 */
    var root=document.documentElement;
    function setH(){
      var r=nav.getBoundingClientRect();
      root.style.setProperty('--site-nav-h', Math.max(r.height, Math.min(r.bottom, window.innerHeight*0.6))+'px');
    }
    setH();
    window.addEventListener('resize',setH);
    window.addEventListener('orientationchange',setH);

    function closeAll(){
      var open=nav.querySelectorAll('.site-nav__item.is-open');
      for(var i=0;i<open.length;i++) open[i].classList.remove('is-open');
    }

    /* ドロップダウンのトリガー（href無し・role="button"）にタップ開閉を付与 */
    var btns=nav.querySelectorAll('.site-nav__link[role="button"]');
    for(var i=0;i<btns.length;i++){
      btns[i].addEventListener('click',function(e){
        e.preventDefault();
        e.stopPropagation();
        var item=this.parentNode;
        while(item && (!item.classList || !item.classList.contains('site-nav__item'))){
          item=item.parentNode;
        }
        if(!item) return;
        var wasOpen=item.classList.contains('is-open');
        closeAll();
        if(!wasOpen){ setH(); item.classList.add('is-open'); }
      });
    }

    /* メニュー外をタップしたら閉じる */
    window.addEventListener('scroll',function(){
      if(nav.querySelector('.site-nav__item.is-open')) setH();
    },{passive:true});

    document.addEventListener('click',function(e){
      if(!nav.contains(e.target)) closeAll();
    });
  }

  /* ラベルのないスライダー・選択欄に、すぐ前の文字から名前をつける（読み上げソフト用） */
  function nameControls(){
    var els=document.querySelectorAll('input[type=range],select');
    for(var i=0;i<els.length;i++){
      var e=els[i];
      if(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.title||(e.labels&&e.labels.length)) continue;
      var t='',p=e.previousElementSibling;
      if(p) t=p.textContent;
      if(!t.replace(/\s/g,'')&&e.parentElement&&e.parentElement.previousElementSibling) t=e.parentElement.previousElementSibling.textContent;
      t=t.replace(/\s+/g,' ').replace(/[\s:：=＝→]+$/,'').replace(/^\s+/,'').slice(0,40);
      e.setAttribute('aria-label',t||'Slider');
    }
    /* 横にスクロールする式・表は、キーボードでも動かせるようにする */
    var sc=document.querySelectorAll('.formula,.table-wrap,pre');
    for(var k=0;k<sc.length;k++){
      if(sc[k].scrollWidth>sc[k].clientWidth+1&&!sc[k].hasAttribute('tabindex')) sc[k].tabIndex=0;
    }
  }
  if(document.readyState==='complete') nameControls(); else window.addEventListener('load',nameControls);

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',init);
  }else{
    init();
  }
})();
