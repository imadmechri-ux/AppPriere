import json,urllib.request,time
from playwright.sync_api import sync_playwright
B='http://localhost:8799'
def req(p,b={},h={}):
    r=urllib.request.Request(B+'/api/'+p,json.dumps(b).encode(),{'content-type':'application/json',**h})
    try:
        x=urllib.request.urlopen(r);return x.status,json.loads(x.read())
    except urllib.error.HTTPError as e:return e.code,json.loads(e.read() or b'{}')
def m(**k): return req('__m',k)[1]
def ok(n,c,i=''): print('OK ' if c else 'ÉCHEC',n,i if not c else '')
O={'origin':B}
ok('sans origine refusé',req('etat')[0]==403); ok('autre site refusé',req('etat',h={'origin':'https://x.y'})[0]==403)
ok('sans session refusé',req('action',h=O)[0]==401)
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844});g=ctx.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda c:er.append(c.text) if c.type=='error' and '40' not in c.text and '50' not in c.text else None)
    def hold(pg,ms):
        x=pg.locator('#bouton').bounding_box();pg.mouse.move(x['x']+x['width']/2,x['y']+x['height']/2);pg.mouse.down();pg.wait_for_timeout(ms);pg.mouse.up()
    sw=lambda a:[x for x in a if 'set/switch' in x['u']]
    g.goto(B);g.wait_for_selector('#entree:not([hidden])');g.screenshot(path='/tmp/1.png')
    g.fill('#code','mauvais');g.click('#form-code .plein');g.wait_for_selector('#err-code:not(:empty)');ok('mauvais code',g.is_visible('#entree'))
    g.fill('#code','code-admin-test');g.click('#form-code .plein');g.wait_for_selector('#accueil:not([hidden])');g.wait_for_timeout(1800)
    ok('connecté',g.inner_text('#liaison').strip()=='Connecté',g.inner_text('#liaison'));ok('aucune alerte',not g.is_visible('#alerte'))
    g.screenshot(path='/tmp/2.png');a=m();ok('adresse et id nettoyés',a[0]['u'].startswith('https://shelly-1-eu.shelly.cloud/v2/') and a[0]['corps']['ids']==['b48a0a1cd978'],a)
    hold(g,500);g.wait_for_timeout(1200);ok('appui court : rien',sw(m())==[])
    hold(g,1500);g.wait_for_timeout(1500);a=sw(m());ok('appui long : un ordre',len(a)==1 and a[0]['corps']=={'id':'b48a0a1cd978','channel':0,'on':True,'toggle_after':1},a);ok('Envoyé',g.inner_text('#mot')=='Envoyé');g.screenshot(path='/tmp/3.png')
    g.wait_for_timeout(4500);hold(g,6000);g.wait_for_timeout(500);ok('appui de 6 s : un seul ordre',len(sw(m()))==1)
    g.wait_for_timeout(4500)
    j="async(p)=>{const f=(c,b={})=>fetch('/api/'+c,{method:'POST',body:JSON.stringify(b)}).then(r=>r.json());"
    r=g.evaluate(j+"const t=(await f('ticket')).ticket;const a=await Promise.all([f('action',{ticket:t}),f('action',{ticket:t})]);return a}");ok('même ticket 2 fois',sorted([str(x.get('resultat') or x.get('erreur')) for x in r])==['ok','perime'],r)
    r=g.evaluate(j+"const t=(await f('ticket')).ticket;return f('action',{ticket:t})}");ok('trop vite',r.get('erreur')=='trop-vite',r)
    r=g.evaluate(j+"const t=(await f('ticket')).ticket;await new Promise(r=>setTimeout(r,6500));return f('action',{ticket:t})}");ok('ticket périmé',r.get('erreur')=='perime',r)
    m(mode='hors');hold(g,1500);g.wait_for_timeout(2500);ok('hors ligne',g.inner_text('#mot')=='Hors ligne',g.inner_text('#mot'));g.wait_for_timeout(4000)
    m(mode='lent');hold(g,1500);g.wait_for_timeout(9000);ok('sans réponse : à vérifier',g.inner_text('#mot')=='À vérifier',g.inner_text('#mot'));ok('pas de renvoi',len(sw(m(mode='ok',auto=False)))==1)
    g.wait_for_timeout(9000);g.click('nav [data-vue=historique]');g.wait_for_selector('.ev');g.wait_for_timeout(300);g.screenshot(path='/tmp/4.png')
    g.click('nav [data-vue=acces]');g.fill('#nom','<b>Sonia</b>');g.click('#form-nom .plein');g.wait_for_selector('#nouveau:not([hidden])');c=g.inner_text('#nouveau-code');ok('code créé',len(c)==14,c);ok('pas de HTML injecté',g.locator('.pers strong b').count()==0);g.wait_for_timeout(300);g.screenshot(path='/tmp/5.png',full_page=True)
    c2=b.new_context(viewport={'width':375,'height':667});s=c2.new_page();s.goto(B);s.fill('#code',c.lower());s.click('#form-code .plein');s.wait_for_selector('#accueil:not([hidden])');s.wait_for_timeout(1500);s.screenshot(path='/tmp/6.png');ok('Sonia entre',True)
    r=s.evaluate(j+"return f('personnes')}");ok('Sonia ne gère pas les accès',r.get('erreur')=='interdit',r)
    hold(s,1500);s.wait_for_timeout(1500);ok('Sonia actionne',s.inner_text('#mot')=='Envoyé',s.inner_text('#mot'))
    c3=b.new_context();q=c3.new_page();q.goto(B);q.fill('#code',c);q.click('#form-code .plein');q.wait_for_timeout(700);ok('code à usage unique',q.is_visible('#entree'))
    g.click('nav [data-vue=acces]');g.wait_for_selector('.inter');g.click('.inter');g.wait_for_timeout(500);r=s.evaluate(j+"return f('ticket')}");ok('accès coupé tout de suite',r.get('erreur')=='entrer',r);s.wait_for_selector('#entree:not([hidden])')
    g.click('nav [data-vue=accueil]');g.wait_for_timeout(2500);ok('alerte arrêt auto',g.is_visible('#alerte'));g.screenshot(path='/tmp/7.png')
    ok('pas de débordement',all(x.evaluate('document.documentElement.scrollWidth<=innerWidth') for x in(g,s)))
    h=ctx.request.get(B).headers;ok('CSP',"default-src 'none'" in h.get('content-security-policy',''))
    ck=ctx.cookies()[0];ok('cookie protégé',ck['httpOnly'] and ck['sameSite']=='Strict' and ck['secure'],ck)
    for _ in range(7): z=q.evaluate(j+"return f('entrer',{code:'x'})}")
    ok('trop d’essais bloqués',z.get('erreur')=='attendre',z);ok('erreurs JS',not er,er)
