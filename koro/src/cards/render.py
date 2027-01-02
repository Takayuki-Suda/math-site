import asyncio,re,json,os,subprocess,base64
from playwright.async_api import async_playwright
H='/home/claude/cards'; OUT='/home/claude/math-site/images/cards/deck'; os.makedirs(OUT,exist_ok=True)
def css():
    o=''
    for f,ws in (('kaisei-decol',['700']),('noto-sans-jp',['500','700','900']),('cinzel',['700','900']),('eb-garamond',['400-italic'])):
        for w in ws: o+=open(f'{H}/node_modules/@fontsource/{f}/{w}.css').read().replace('url(./files/',f'url(http://x.local/{f}/')
    return o
def split(p):
    s=open(f'{H}/{p}.html').read(); t=s[s.index('</helmet>')+9:s.index('</x-dc>')]; c=s[s.index('class Component'):s.rindex('</script>')]
    return t,c
JS=r'''(t,data)=>{ // sc-for・sc-if・{{}} を展開する
 const get=(p,c)=>p.trim().split('.').reduce((o,k)=>o==null?o:o[k],c);
 const run=(h,c)=>{const d=new DOMParser().parseFromString('<body>'+h+'</body>','text/html');const walk=(n,c)=>{for(const k of [...n.childNodes]){if(k.nodeType===3){k.textContent=k.textContent.replace(/\{\{(.+?)\}\}/g,(m,p)=>{const v=get(p,c);return v==null?'':v});continue}if(k.nodeType!==1)continue;const tg=k.tagName.toLowerCase();if(tg==='sc-for'){const l=get(k.getAttribute('list').replace(/[{}]/g,''),c)||[],as=k.getAttribute('as');for(const it of l){const f=k.cloneNode(true);walk(f,{...c,[as]:it});while(f.firstChild)k.parentNode.insertBefore(f.firstChild,k)}k.remove();continue}if(tg==='sc-if'){if(get(k.getAttribute('value').replace(/[{}]/g,''),c)){walk(k,c);while(k.firstChild)k.parentNode.insertBefore(k.firstChild,k)}k.remove();continue}for(const a of [...k.attributes])if(a.value.includes('{{'))k.setAttribute(a.name,a.value.replace(/\{\{(.+?)\}\}/g,(m,p)=>{const v=get(p,c);return v==null?'':v}));walk(k,c)}};walk(d.body,c);return d.body.innerHTML};
 document.body.innerHTML=run(t,data)}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':1600,'height':1200})
        async def rt(r):
            u=r.request.url
            if 'x.local/img/' in u: await r.fulfill(path='/home/claude/math-site/images/cards/'+u.split('/img/')[1],headers={'Access-Control-Allow-Origin':'*'})
            elif 'x.local/' in u:
                f,n=u.split('x.local/')[1].split('/'); await r.fulfill(path=f'{H}/node_modules/@fontsource/{f}/files/{n}',headers={'Access-Control-Allow-Origin':'*'})
            else: await r.abort()
        await g.route('**/*',rt); await g.set_content('<style>'+css()+'html,body{margin:0;background:transparent!important}</style><body></body>')
        async def shot(t,c,names,w,data=None,q=86):
            # 背景の紺とカードの影を消し、カードだけにする
            await g.evaluate("([t,c,extra])=>{window.__d=extra||(()=>{class DCLogic{};const C=eval('(class extends DCLogic'+c.replace(/^class Component extends DCLogic/,'')+')');return new C().renderVals()})();("+JS+")(t,window.__d);const r=document.body.firstElementChild;r.style.background='transparent'}",[t,c,data])
            await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(700)
            cards=await g.query_selector_all('body > div > div'); assert len(cards)>=len(names),(len(cards),len(names))
            await g.evaluate("()=>document.querySelectorAll('body > div > div').forEach(e=>e.style.boxShadow='none')")
            for el,n in zip(cards,names):
                if not n: continue
                await el.screenshot(path='/tmp/_c.png',omit_background=True); subprocess.run(['convert','/tmp/_c.png','-resize',f'{w}x','-quality',str(q),f'{OUT}/{n}.webp'],check=True)
        t,c=split('Main'); await shot(t,c,['euclid','gauss','riemann','euler','fermat','takagi'],560)
        t,c=split('Specials'); await shot(t,c,['swap',None,'counter',None,'shield',None,'draw','heal'],460)
        t,c=split('Back'); await shot(t,c,['back'],420)
        # 問題カード：枠・色・しるし・ます目はそのまま。答えの帯の所にモンスターを立たせる（問題の文字は画面で重ねる）
        t,c=split('Problems'); a=t.index('<div style="position: relative; display: flex; align-items: center; gap: 10px; padding: 10px 28px 8px">'); e=t.index('</sc-for>'); tail='</div></div>'
        t=t[:a]+tail+t[e:]
        t=re.sub(r'<div style="position: relative; font-weight: 700; font-size: \{\{c\.size\}\}px;.*?</div>\s*<sc-if.*?</sc-if>','''<div style="position:absolute;left:0;right:0;bottom:88px;height:400px;display:flex;justify-content:center;align-items:flex-end"><div style="position:absolute;left:50%;bottom:-6px;width:420px;height:70px;margin-left:-210px;border-radius:50%;background:radial-gradient(ellipse,{{c.accent}},transparent 70%);opacity:.55"></div><img src="{{c.img}}" style="position:relative;width:400px;height:400px;object-fit:contain;filter:drop-shadow(0 0 16px {{c.glow}}) drop-shadow(0 10px 8px rgba(0,0,0,.55))"></div><div style="position:absolute;left:0;right:0;bottom:16px;text-align:center;font-family:'Kaisei Decol',serif;font-weight:700;font-size:{{c.ns}}px;line-height:1.2;white-space:nowrap;background:linear-gradient(180deg,#ffffff,#fff1c4 30%,#e8c96b 62%,#b58a2c);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #10131c) drop-shadow(0 0 12px {{c.glow}})">{{c.name}}</div>''',t,flags=re.S)
        t=t.replace('padding: 26px 28px 0; flex: 1','padding: 26px 28px 22px; flex: 1').replace('MATH CARD BATTLE ・ 中学','MATH CARD BATTLE ・ {{c.lv}}').replace('No.C-{{c.n}}','No.{{c.no}}')
        R={m:dict(re.findall(r"(\w+): '([^']*)'",b)) for m,b in re.findall(r"\n(\d): \{ (frame.*?) \}",c)}; assert len(R)==3
        D=json.loads(subprocess.check_output(['node','-e',"const D=require('/home/claude/math-site/chu/card-battle-decks.js');const r={};require('/home/claude/math-site/chu/card-battle-monsters.js');const M=globalThis.CB_MON;const lv={'sho-low':['低学年','L'],'sho-high':['高学年','S'],chu:['中学','C'],ko:['高校','K'],dai:['大学','D']};const o=[];for(const k in D){const s={};D[k].problems.forEach(p=>{const q=p[1]+p[0];if(!s[q]){s[q]=1;o.push({u:p[1],s:p[0],lv:lv[k][0],no:lv[k][1]+'-'+String(Object.keys(s).length).padStart(2,'0'),img:M[p[1]][0]+'-'+p[0],name:M[p[1]][4][p[0]-1],mark:M[p[1]][3]})}})}console.log(JSON.stringify(o))"]))
        MK={'±':'±','＝':'='}
        for i in range(0,len(D),24):
            L=D[i:i+24]; cs=[]
            for d in L:
                n=len(d['name']); cs.append(dict(R[str(d['s'])],u=d['u'],s=d['s'],stars='★'*d['s'],mark=MK.get(d['mark'],d['mark']),lv=d['lv'],no=d['no'],name=d['name'],ns=min(58,int(500/n)),img='http://x.local/img/m'+d['img']+'.webp',hasAsk=False))
            await shot(t,'',['p'+d['img'] for d in L],420,{'cards':cs},82)
        await b.close(); print(len(D))
asyncio.run(main())
