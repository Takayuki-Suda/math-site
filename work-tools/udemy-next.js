/* 仕事の道具ページの最後に、内容に合うUdemyの動画講座を案内する。
   ・紹介リンクつき。クーポンは期限（2027/1/19）までだけ付ける。
   ・対応するページだけに出す（下の MAP にないページでは何もしない）。 */
(function(){
  'use strict';
  var U='https://www.udemy.com/course/';
  var C={
    pq:['excel-power-query-csv-sales','22372374C4EBD81BF829','PQ1500','Excel Power Query入門｜毎月のCSVをまとめて更新する売上集計','型・見えない空白・更新後の検算まで（約33分）'],
    py:['python-csv-reconciliation','6C9D080A51CD2AB412F0','PYCSV1500','Python入門｜2つのCSVを照合して差額と入力漏れを見つける','行の順番ではなく、番号で照合する（約33分）'],
    order:['chatgpt-excel-order-check-jp','C78069C3F3B457A127C6','JUCHU1500','ChatGPT×Excel｜受注表で学ぶ関数の作り方と集計ミスの見抜き方','AIへの頼み方から検算・引き継ぎまで（約38分）'],
    minutes:['chatgpt-claude-meeting-minutes','6ADD5E176C8626705956','GIJIROKU1500','ChatGPTとClaudeの仕事術｜会議メモから正確な議事録とタスク表を作る','決定・提案・確認待ちを取り違えない（約34分）'],
    test:['software-testing-coupon-boundary-values','5C1AEBABCEADFBF0F9E6','TESTCASE1500','ソフトウェアテスト入門｜割引クーポンで学ぶ境界値分析とテストケース作成','境目の値と、再現できる不具合報告（約34分）'],
    aitest:['generative-ai-test-design-booking','5F7072D88D2F117C244C','AITEST1500','生成AIで学ぶテスト設計｜予約システムの仕様漏れと例外を見つける','AIのテスト候補を仕様の原文で確かめる（約34分）'],
    stock:['excel-inventory-reorder-formulas','1038723136C95BF10467','ZAIKO1500','Excel関数入門｜在庫表から発注が必要な商品と数量を求める','IF関数と、境目・空欄の確かめ方（約34分）']
  };
  // 講座の前に、選ぶだけの10問で試せるもの
  var TRY={
    test:['/math-site/play/coupon-boundary/','まず10問で試す：「3,000円以上で割引」をどの金額で確かめる？ →'],
    minutes:['/math-site/play/meeting-sort/','まず10問で試す：この発言は決定？提案？確認待ち？ →'],
    order:['/math-site/play/order-total/','まず10問で試す：受注表の合計が2,000円多い。犯人の行は？ →'],
    stock:['/math-site/play/reorder/','まず10問で試す：在庫10、発注点10。今日、発注する？ →'],
    pq:['/math-site/play/csv-type/','まず10問で試す：CSVをExcelで開くと、形が変わる値は？ →'],
    py:['/math-site/play/csv-match/','まず10問で試す：2つのCSV、本当に金額が違う注文は？ →'],
    aitest:['/math-site/play/ai-spec/','まず10問で試す：AIのテスト候補、仕様書にないのはどれ？ →']
  };
  var MAP={
    'price-check/':['py','order'],
    'csv-merge/':['pq','py'],
    'check/':['pq','py'],
    'ai-numbers/':['minutes','order'],
    'checkout/':['test','aitest'],
    'guides/coupon.html':['test'],
    'guides/form-size.html':['test','aitest'],
    'guides/test-report.html':['test','aitest'],
    'guides/csv-order.html':['py','pq'],
    'guides/duplicate-key.html':['py','order'],
    'guides/leading-zero.html':['pq','py'],
    'guides/meeting-status.html':['minutes'],
    'guides/weekly-base.html':['minutes','order'],
    'guides/monthly-chart.html':['order','stock'],
    'guides/request-scope.html':['order','aitest']
  };
  var m=/\/work-tools\/(.+)$/.exec(location.pathname.replace(/index\.html$/,''));
  var keys=m && MAP[m[1]];
  if(!keys) return;
  var coupon=new Date()<new Date('2027-01-19T00:00:00+09:00');
  function run(){
    if(document.getElementById('udemy-next')) return;
    var box=document.createElement('aside');
    box.id='udemy-next';
    box.setAttribute('aria-label','関連する動画講座');
    box.style.cssText='box-sizing:border-box;margin:26px auto;padding:18px 20px;background:#fff;border:1px solid #c9dddf;border-radius:16px;color:#132e43;text-align:left;font:16px/1.75 system-ui,"Yu Gothic",sans-serif';
    var h='<strong style="display:block;font-size:13px;color:#00675c;letter-spacing:.06em">動画で、最初から最後まで練習する（Udemy）</strong>';
    keys.forEach(function(k){
      var c=C[k]; if(!c) return;
      var href=U+c[0]+'/?referralCode='+c[1]+(coupon?'&couponCode='+c[2]:'');
      h+='<a href="'+href+'" target="_blank" rel="noopener" style="display:block;margin-top:10px;padding-top:10px;border-top:1px solid #dbe8e6;color:#006358;font-weight:700;text-decoration:underline;text-underline-offset:4px">'+c[3]+' ↗</a>'+
         '<span style="display:block;color:#405a6d;font-size:14px">'+c[4]+'</span>';
      if(TRY[k]) h+='<a href="'+TRY[k][0]+'" style="display:inline-block;margin-top:4px;color:#7a4300;font-weight:700;font-size:14px;text-underline-offset:4px">'+TRY[k][1]+'</a>';
    });
    if(coupon) h+='<span style="display:block;margin-top:10px;font-size:13px;color:#405a6d">上のリンクから開くと、定価2,600円の講座が1,500円になります（2027年1月18日まで）。</span>';
    box.innerHTML=h;
    var main=document.querySelector('main');
    if(main) main.appendChild(box); else { box.style.maxWidth='880px'; document.body.appendChild(box); }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();
