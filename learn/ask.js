(() => {
'use strict';
const courses=[["school","小中高の算数・数学","学校の一問をじっくり考えたい","教科書やプリントがあれば手元に。保護者の方は、どの場面で止まったか一言あれば十分です。","3,000","https://www.street-academy.com/myclass/219220?conversion_name=direct_message&openExternalBrowser=1&tracking_code=6f7e14ae62865609e10b39645025b68a"],["spi","SPI非言語","就職・転職に向けて式の立て方を練習したい","ノートと筆記用具を準備。疑問の残る一問や途中式があれば、そこから始められます。","3,000","https://www.street-academy.com/myclass/223345?conversion_name=direct_message&openExternalBrowser=1&tracking_code=d7771ff4891c9a851200ec3024e4326e"],["exam","高卒認定の数学","受験までの復習の順番を決めたい","初回は現在地の確認と学習の順番から。教材は講師が用意。解いてほしい問題はレッスンの3日前までに。18歳未満の方は保護者の同意が必要です。","2,000","https://www.street-academy.com/myclass/224289?conversion_name=direct_message&openExternalBrowser=1&tracking_code=0fb1d594552d1f2a7e491c56f7ba31dd"],["college","大学数学","定義と証明の間の一行を読みたい","予約時に扱いたい範囲をお知らせください。前日送付の教材準備や課題・レポート代行はできません。カメラとマイクが使えるPCかタブレット、紙とペンをご用意ください。","5,000","https://www.street-academy.com/myclass/225462"]],
topics=[[["文章題","learn/division/","計算はできても、どの式を立てるかで迷います"],["分数のわり算","learn/divide-fractions/","逆数をかける理由を図で理解したいです"],["方程式","chu/houteishiki.html","移項で符号が変わる理由を知りたいです"],["二次関数","learn/complete-square/","頂点の座標を読み取るところで手が止まります"],["微分","ko/bibun.html","微分係数と接線の傾きの関係を知りたいです"],["保護者からの相談","learn/parent-talk/","子どもがどこまで理解しているのか、声のかけ方に迷います"]],[["平均の速さ","spi/average-speed/","距離が同じときの往復の平均が分かりません"],["損益算","spi/profit/","原価と定価のどちらに割合をかけるか迷います"],["集合算","spi/sets/","「両方」と「一方だけ」の数え分けを知りたいです"],["仕事算","spi/work/","2人で働くときに時間を足せない理由を知りたいです"],["確率","spi/probability/","戻さずに引くとき、2回目の分母に迷います"],["順位推論","learn/ranking/","どの条件から空欄を埋めるか迷います"],["濃度算","learn/salt/","混ぜる前後で食塩の重さをどう使えばいいか分かりません"],["場合の数","learn/counting/","順番を区別するかどうかで迷います"],["表の読み取り","learn/data-reading/","前年比と増加率を混同します"],["旅人算","learn/meeting-speed/","向きが変わると速さの和と差をどう使うか迷います"]],[["学習の順番","practice/math-i/","中学のどの単元まで戻ればよいか迷っています"],["不等式","practice/math-i/inequality/","不等号の向きや、整数の数え方で迷います"],["平方完成","learn/complete-square/","式の途中で定数が変わる理由を知りたいです"],["三角比","ko/sankakuhi.html","図のどの辺を使うか分かりません"],["データの分析","learn/mean-median/","中央値と平均値を使い分けたいです"]],[["線形代数","dai/senkei.html","固有値と固有ベクトルの意味を知りたいです"],["線形写像の証明","practice/proof/","核がゼロであることを証明のどこで使うか分かりません"],["環論・合同式","learn/cancellation/","両辺から同じ因子を消せる条件を知りたいです"],["群論","dai/gun.html","抽象的な定義と身近な具体例を結び付けたいです"],["整数論","dai/seisuron.html","合同式の計算と証明のつながりを理解したいです"],["楕円曲線","in/aec.html","教科書の記号と定理の仮定を整理したいです"]]],wants=["この一問を図や具体例を使って説明していただけますか。","途中まで書いた式を見ながら、どの行で考え違いをしたのか相談できますか。","基礎に戻るとすれば、何から復習するのがよいか相談できますか。","似た問題を自分で解くには、何に注目すればよいか相談できますか。"];
const el=id=>document.getElementById(id),select=el('topicChoice'),goal=el('wantChoice'),text=el('messageDraft'),buttons=[...document.querySelectorAll('[data-course]')];
let category=0;
function render(){
 const [,name,,note,price,url]=courses[category], [title,path,line]=topics[category][select.selectedIndex];
 el('topicNote').textContent=line+'。';const lead=title==='保護者からの相談'?'保護者です。':name+'の「'+title+'」について質問です。';
 text.value=lead+line+'。'+wants[goal.selectedIndex]+(category===3?'この範囲を個別指導で扱えるか教えてください。':'');
 el('draftState').textContent='';
 el('freeLink').href='/math-site/'+path;el('freeLink').textContent='まず無料で試す　'+title+'の教材 →';
 el('lessonName').textContent=name+'　60分・'+price+'円（税込）';
 el('lessonNote').textContent=note;el('classLink').href=url;
}
function choose(k){
 category=k;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
 select.replaceChildren(...topics[k].map(([title,,line],i)=>new Option(title,i)));
 select.selectedIndex=0;render();
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i));
function fromHash(){let i=courses.findIndex(c=>c[0]===location.hash.slice(1));choose(i<0?0:i)}
window.addEventListener('hashchange',fromHash);
select.onchange=goal.onchange=render;
el('copyDraft').onclick=async()=>{try{await navigator.clipboard.writeText(text.value);el('draftState').textContent='コピーしました。送信はしていません。';if(window.gtag)window.gtag('event','lesson_note_copy')}catch{text.focus();text.select();el('draftState').textContent='選択した文をコピーしてください。'}};
fromHash()
})();