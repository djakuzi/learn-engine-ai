"""Exercise bundled HTML and browser-native ES modules via Blob URLs."""
from pathlib import Path
from os import environ
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
examples=root/'examples/01-beginner'

def exercise(page):
    lab=page.locator('#lab')
    def choose(id):page.locator(f'nav [data-lab="{id}"]').click()
    def click(action):lab.locator(f'[data-action="{action}"]').click()
    def select(key,value):lab.locator(f'[data-key="{key}"]').select_option(str(value))
    def metric(name):return lab.locator('.spatial-metrics>div').filter(has=page.get_by_text(name,exact=True)).locator('strong').inner_text()
    def check(ok=True):
        click('check');assert lab.locator('[data-feedback]').inner_text().startswith('Верно' if ok else 'Пока нет')
    def pending():return page.evaluate('window.pendingRAF.size')
    choose('fps-comparison')
    for fps,distance in [(30,'3 м'),(60,'6 м'),(144,'14.4 м')]:
        select('fps',fps);click('step');assert metric('Кадры')==f'1 / {fps*2}';click('finish');assert metric('С dt')=='6 м';assert metric('Без dt')==distance;assert metric('Время симуляции')=='2 с';check(fps==144)
    click('reset');click('play');page.wait_for_function("document.querySelector('.spatial-metrics strong').textContent!=='0 / 120'");assert pending()==1;click('pause');frozen=metric('Кадры');page.wait_for_timeout(120);assert metric('Кадры')==frozen and pending()==0
    click('play');page.wait_for_timeout(100);choose('game-loop');assert pending()==0
    check(False);click('update');assert metric('Update')=='1' and metric('Render')=='0' and metric('Game State')=='0.05 м' and metric('Rendered State')=='0 м';assert lab.locator('[data-action=play]').is_disabled();click('render');assert metric('Render')=='1' and metric('Rendered State')=='0.05 м'
    click('gap');assert metric('Raw Δt')=='1000 мс' and metric('Принято Δt')=='100 мс' and metric('Game State')=='0.35 м';check()
    select('policy','raw');click('gap');assert metric('Принято Δt')=='1000 мс' and metric('Game State')=='3.35 м';check(False)
    click('reset');click('play');page.wait_for_function("Number(document.querySelector('.spatial-metrics strong').textContent)>2");assert pending()==1;click('pause');pos=metric('Game State');page.wait_for_timeout(150);assert metric('Game State')==pos and pending()==0
    click('play');page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");assert pending()==0 and metric('Владелец RAF')=='0';page.evaluate("delete document.hidden")
    click('play');click('reset');assert pending()==0 and metric('Update')=='0'
    click('play');choose('fps-comparison');assert pending()==0;assert metric('Кадры')=='0 / 120'
    page.set_viewport_size({'width':390,'height':844})
    for id in ['fps-comparison','game-loop']:
        choose(id);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert page.locator('#source').text_content().startswith('//')
    lab.locator('[data-key=speed]').focus();lab.locator('[data-key=speed]').press('ArrowRight');assert lab.locator('[data-key=speed]').input_value()=='4'

with TemporaryDirectory() as tmp:
    out=Path(tmp)/'time.html';run(['node',str(root/'tools/project/export-time-preview.mjs'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        for bundled in [True,False]:
            page=browser.new_page(viewport={'width':1000,'height':900});errors=[];page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
            page.evaluate('''window.pendingRAF=new Set();const req=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);window.requestAnimationFrame=cb=>{const id=req(t=>{window.pendingRAF.delete(id);cb(t)});window.pendingRAF.add(id);return id};window.cancelAnimationFrame=id=>{window.pendingRAF.delete(id);cancel(id)};''')
            if bundled:page.set_content(out.read_text())
            else:
                directory=examples/'time-labs';modules={n+'.mjs':(directory/(n+'.mjs')).read_text() for n in ['fps','loop','view']}
                html=(directory/'index.html').read_text().split('<script type="module">')[0].replace('<link rel="stylesheet" href="../spatial-labs/styles.css">','<style>'+(examples/'spatial-labs/styles.css').read_text()+'</style>')+'</body></html>'
                page.set_content(html)
                page.evaluate(r'''async modules => {const urls={};for(const [name,source] of Object.entries(modules)){const text=source.replace(/from '\.\/([^']+)'/g,(_,n)=>"from '"+urls[n]+"'");urls[name]=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));}const mod=await import(urls['view.mjs']);const nav=document.querySelector('#labs'),host=document.querySelector('#lab');let dispose;function activate(id){dispose?.();dispose=mod.mountTimeLab(host,id);document.querySelector('#source').textContent=modules[id==='fps-comparison'?'fps.mjs':'loop.mjs'];}mod.timeLabIds.forEach(id=>{const b=document.createElement('button');b.dataset.lab=id;b.textContent=id;b.onclick=()=>activate(id);nav.append(b);});activate(mod.timeLabIds[0]);} ''',modules)
            page.locator('nav [data-lab="fps-comparison"]').wait_for();exercise(page);assert not errors,errors;page.close()
        browser.close()
print('PASS: 2 time labs, standalone and ES modules; FPS, phase order, real RAF, pause, reset, artificial gap, visibility, navigation, keyboard, mobile.')
