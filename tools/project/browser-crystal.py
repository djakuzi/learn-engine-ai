"""Full game flow in Chromium. Controlled RAF timestamps; real keyboard/pointer events."""
from pathlib import Path
from os import environ
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[2]
examples=root/'examples/01-beginner'
clock='''window.pendingRAF=new Map();let serial=0,stamp=0;window.requestAnimationFrame=cb=>{pendingRAF.set(++serial,cb);return serial};window.cancelAnimationFrame=id=>pendingRAF.delete(id);window.advanceFrames=n=>{for(let i=0;i<n;i++){stamp+=1000/60;const batch=[...pendingRAF.entries()];pendingRAF.clear();for(const [id,cb] of batch)cb(stamp)}};'''

def exercise(page):
    g=page.locator('#game');stage=g.locator('[data-stage]')
    def click(a):g.locator(f'[data-action={a}]').click()
    def status():return g.locator('[data-status]').inner_text()
    def score():return g.locator('[data-score]').inner_text()
    def pending():return page.evaluate('pendingRAF.size')
    def advance(n):page.evaluate('n=>advanceFrames(n)',n)
    def inspector():return json.loads(g.locator('[data-inspector]').text_content())
    def move(key,n):
        page.keyboard.down(key);advance(n);page.keyboard.up(key)
    assert status()=='Готов' and score()=='0/8' and pending()==0
    g.locator('[data-debug]').check();click('play');assert status()=='Игра' and pending()==1;advance(1)
    move('w',30);assert abs(inspector()['position']['z']+2)<.01
    click('pause');frozen=inspector()['position'];t=g.locator('[data-time]').inner_text();advance(120);assert pending()==0 and inspector()['position']==frozen and g.locator('[data-time]').inner_text()==t
    click('step');assert status()=='Пауза' and pending()==0
    click('play');advance(1);assert inspector()['position']==frozen;move('d',180);assert inspector()['position']['x']==6.55
    page.evaluate("window.dispatchEvent(new Event('blur'))");assert status()=='Пауза' and pending()==0
    click('reset');assert inspector()['position']=={'x':0,'z':0} and score()=='0/8' and status()=='Готов'
    # Pointer controls (hold a real button through controlled frames).
    click('play');advance(1);b=g.locator('[data-key=KeyD]');b.scroll_into_view_if_needed();box=b.bounding_box();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();advance(15);page.mouse.up();assert abs(inspector()['position']['x']-1)<.01;advance(20);assert abs(inspector()['position']['x']-1)<.01
    click('reset');click('play');advance(1)
    # Visit all eight actual layout positions through real keyboard input.
    for x,z in [(-5,-4),(0,-5),(5,-4),(5,1),(3,5),(-3,5),(-5,1),(0,2)]:
        p=inspector()['position'];dx=x-p['x'];dz=z-p['z'];
        if abs(dx)>.01:move('d' if dx>0 else 'a',round(abs(dx)*15))
        if abs(dz)>.01:move('s' if dz>0 else 'w',round(abs(dz)*15))
    assert score()=='8/8' and status()=='Победа' and pending()==0,(score(),inspector())
    assert g.locator('[data-action=play]').is_disabled();assert g.locator('[data-action=step]').is_disabled();assert g.locator('[data-overlay]').is_visible();t=g.locator('[data-time]').inner_text();advance(120);assert g.locator('[data-time]').inner_text()==t
    click('reset');assert score()=='0/8' and g.locator('[data-time]').inner_text()=='0.0 с' and status()=='Готов'
    click('play');advance(1);page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");assert pending()==0 and status()=='Пауза';page.evaluate('delete document.hidden')
    page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');click('play');assert pending()==1;advance(1);move('w',15);frozen=inspector()['position'];page.evaluate("window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))");assert pending()==0 and status()=='Пауза' and inspector()['position']==frozen;page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))");click('play');advance(1);move('w',15);assert abs(inspector()['position']['z']-frozen['z']+1)<.01;page.evaluate("window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))");assert pending()==0 and g.locator('.crystal-game').count()==0

with TemporaryDirectory() as tmp:
    out=Path(tmp)/'crystal.html';run(['node',str(root/'tools/project/export-crystal-preview.mjs'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        for bundled in [True,False]:
            page=browser.new_page(viewport={'width':1000,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.evaluate(clock)
            if bundled:page.set_content(out.read_text())
            else:
                directory=examples/'crystal-collector';names=['../input-labs/movement','../time-labs/loop','model','preview-renderer','view'];modules={n+'.mjs':(directory/(n+'.mjs')).read_text() for n in names};html=(directory/'index.html').read_text().split('<script type="module">')[0].replace('<link rel="stylesheet" href="./styles.css">','<style>'+(directory/'styles.css').read_text()+'</style>')+'</body></html>';page.set_content(html)
                page.evaluate('''async modules=>{const urls={};for(const [name,source] of Object.entries(modules)){const text=source.replace(/from '([^']+)'/g,(_,n)=>"from '"+urls[n.replace(/^\\.\\//,'')]+"'");urls[name]=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));}const mod=await import(urls['view.mjs']);mod.mountCrystalCollector(document.querySelector('#game'));}''',modules)
            exercise(page);assert not errors,errors;page.close()
        # Real RAF smoke test, no injected clock.
        page=browser.new_page(viewport={'width':1000,'height':900});page.set_content(out.read_text());page.locator('[data-debug]').check();page.locator('[data-action=play]').click();page.keyboard.down('w');page.wait_for_timeout(300);page.keyboard.up('w');assert json.loads(page.locator('[data-inspector]').text_content())['position']['z']<-.5;page.locator('[data-action=pause]').click();page.close();browser.close()
print('PASS: Crystal Collector (standalone + ES modules), keyboard, pointer, bounds, victory, restart, pause, visibility, mobile, synthetic BFCache pause/restore, RAF cleanup; real RAF smoke.')
