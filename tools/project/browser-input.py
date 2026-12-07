"""Exercise the input labs using actual browser events, bundled and native ES modules."""
from pathlib import Path
from os import environ
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
examples=root/'examples/01-beginner'

def exercise(page):
    lab=page.locator('#lab'); surface=lab.locator('[data-surface]')
    def choose(id):page.locator(f'nav [data-lab="{id}"]').click()
    def click(action):lab.locator(f'[data-action="{action}"]').click()
    def key(k):lab.locator(f'[data-key="Key{k}"]').click()
    def metric(name):return lab.locator('.spatial-metrics>div').filter(has=page.get_by_text(name,exact=True)).locator('strong').inner_text()
    def check(ok=True):
        click('check');assert lab.locator('[data-feedback]').inner_text().startswith('Верно' if ok else 'Пока нет')
    def pending():return page.evaluate('window.pendingRAF.size')
    choose('input-inspector');check(False)
    surface.focus();page.keyboard.down('w');assert metric('Held')=='KeyW' and metric('Pressed')=='KeyW';page.keyboard.press('Space');assert metric('Pressed')=='—' and metric('Held')=='KeyW';page.keyboard.down('w');assert metric('Pressed')=='—';page.keyboard.up('w');assert metric('Released')=='KeyW';page.keyboard.press('Space');assert metric('Released')=='—'
    page.keyboard.press('w');page.keyboard.press('Space');assert 'pressed [KeyW]' in lab.locator('[data-last]').inner_text() and 'released [KeyW]' in lab.locator('[data-last]').inner_text()
    page.keyboard.down('d');lab.locator('[data-action=sample]').focus();assert metric('Held')=='—';page.keyboard.up('d');check()
    click('reset');surface.scroll_into_view_if_needed();box=surface.bounding_box();x=box['x']+box['width']*.25;y=box['y']+box['height']*.4;page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+80,y-40,steps=4);page.mouse.up();assert metric('Yaw')=='20°' and metric('Pitch')=='10°';page.keyboard.press('Space');assert 'Δ (80, -40)' in lab.locator('[data-last]').inner_text();page.keyboard.press('Space');assert 'Δ (0, 0)' in lab.locator('[data-last]').inner_text()
    # Two distinct gestures before one sample: preserve both deltas, not the gap between anchors.
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+20,y+4);page.mouse.up()
    page.mouse.move(x+50,y+30);page.mouse.down();page.mouse.move(x+58,y+26);page.mouse.up()
    page.keyboard.press('Space');assert 'Δ (28, 0)' in lab.locator('[data-last]').inner_text();page.keyboard.press('Space');assert 'Δ (0, 0)' in lab.locator('[data-last]').inner_text()
    for _ in range(7):click('aim-up')
    assert metric('Pitch')=='85°'
    choose('movement');key('W');key('D');assert metric('Intent XZ')=='(1, -1)';assert metric('С ограничением')=='3 м/с';assert metric('Скорость без ограничения')=='4.243 м/с'
    for fps in [30,60,144]:
        lab.locator('[data-setting=fps]').select_option(str(fps));click('trial');assert metric('Limited расстояние от старта')=='6 м';assert metric('Raw расстояние от старта')=='8.485 м';check()
    click('reset');key('W');key('S');click('trial');assert metric('Позиция игрока')=='(0, 0) м';check(False)
    click('reset');key('D');click('step');assert metric('Позиция игрока')=='(0.05, 0) м';click('play');page.wait_for_function("document.querySelector('[data-action=pause]').disabled===false");page.wait_for_timeout(120);assert pending()==1;page.keyboard.down('w');assert metric('Intent XZ')=='(1, -1)';page.keyboard.up('w');page.evaluate("window.dispatchEvent(new Event('blur'))");assert pending()==0 and metric('Intent XZ')=='(0, 0)';frozen=metric('Позиция игрока');page.wait_for_timeout(100);assert metric('Позиция игрока')==frozen
    click('play');choose('diagonal-movement');assert pending()==0;key('W');key('D');click('trial');check();lab.locator('[data-setting=normalize]').select_option('false');click('trial');assert metric('Позиция игрока')=='(6, -6) м';check(False)
    click('play');page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");assert pending()==0;page.evaluate('delete document.hidden');click('reset');assert metric('Время')=='0 с'
    page.set_viewport_size({'width':390,'height':844})
    for id in ['input-inspector','movement','diagonal-movement']:
        choose(id);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert 'export function' in page.locator('#source').text_content()
    lab.locator('[data-setting=speed]').focus();lab.locator('[data-setting=speed]').press('ArrowRight');assert lab.locator('[data-setting=speed]').input_value()=='4'

with TemporaryDirectory() as tmp:
    out=Path(tmp)/'input.html';run(['node',str(root/'tools/project/export-input-preview.mjs'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        for bundled in [True,False]:
            page=browser.new_page(viewport={'width':1000,'height':900});errors=[];page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
            page.evaluate('''window.pendingRAF=new Set();const req=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);window.requestAnimationFrame=cb=>{const id=req(t=>{window.pendingRAF.delete(id);cb(t)});window.pendingRAF.add(id);return id};window.cancelAnimationFrame=id=>{window.pendingRAF.delete(id);cancel(id)};''')
            if bundled:page.set_content(out.read_text())
            else:
                directory=examples/'input-labs';modules={n+'.mjs':(directory/(n+'.mjs')).read_text() for n in ['input','movement','../time-labs/loop','view']}
                html=(directory/'index.html').read_text().split('<script type="module">')[0].replace('<link rel="stylesheet" href="../spatial-labs/styles.css">','<style>'+(examples/'spatial-labs/styles.css').read_text()+'</style>')+'</body></html>'
                page.set_content(html)
                page.evaluate(r'''async modules => {const urls={};for(const [name,source] of Object.entries(modules)){const text=source.replace(/from '([^']+)'/g,(_,n)=>"from '"+urls[n.replace(/^\.\//,'')]+"'");urls[name]=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));}const mod=await import(urls['view.mjs']);const nav=document.querySelector('#labs'),host=document.querySelector('#lab');let dispose;function activate(id){dispose?.();dispose=mod.mountInputLab(host,id);document.querySelector('#source').textContent=modules[id==='input-inspector'?'input.mjs':'movement.mjs'];}mod.inputLabIds.forEach(id=>{const b=document.createElement('button');b.dataset.lab=id;b.textContent=id;b.onclick=()=>activate(id);nav.append(b);});activate(mod.inputLabIds[0]);} ''',modules)
            page.locator('nav [data-lab="input-inspector"]').wait_for();exercise(page);assert not errors,errors;page.close()
        browser.close()
print('PASS: 3 input labs, standalone and ES modules; real keys, edges, blur, pointer drag, yaw/pitch, trials, RAF cleanup, visibility, mobile.')
