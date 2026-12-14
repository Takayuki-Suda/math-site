(()=>{const box=document.querySelector('[data-suda-links]');if(!box)return;
const label=box.dataset.sudaLinks;
function record(name,action){if(typeof window.gtag==='function')window.gtag('event',name,{content_id:label,action_type:action})}
box.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>record('suda_next',a.dataset.next)));
box.querySelectorAll('button').forEach(b=>b.addEventListener('click',async()=>{
const msg=box.querySelector('[role=status]'),url=document.querySelector('link[rel=canonical]').href;
const text=b.dataset.copy==='page'?document.title+'\n'+url:box.querySelector('[data-brief]').textContent;
msg.replaceChildren();try{await navigator.clipboard.writeText(text);msg.textContent='コピーしました。送信はされていません。';record('suda_copy',b.dataset.copy)}
catch{const t=document.createElement('textarea');t.readOnly=true;t.setAttribute('aria-label','コピーする内容');t.style.cssText='width:100%;font-size:16px';t.value=text;msg.append('選択した内容を手動でコピーしてください。',t);t.select()}
}))
})();