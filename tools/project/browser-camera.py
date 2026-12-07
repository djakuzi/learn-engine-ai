"""Exercise camera labs in standalone HTML and browser-native ES modules."""
from pathlib import Path
from os import environ
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
ids=['camera-playground','fov-playground','clipping-planes','light-playground']
def exercise(page):
    lab=page.locator('#lab')
    def choose(id):
        page.locator(f'nav [data-lab="{id}"]').click()
        assert lab.locator('.camera-lab').count()==1
    def slider(key,v):lab.locator(f'[data-key="{key}"]').evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));}',str(v))
    def select(key,v):lab.locator(f'[data-key="{key}"]').select_option(v)
    def metric(name):return lab.locator('.spatial-metrics>div').filter(has=page.get_by_text(name,exact=True)).locator('strong').inner_text()
    def check(expected=True):
        lab.get_by_role('button',name='Проверить').click()
        assert lab.locator('[data-feedback]').inner_text().startswith('Верно' if expected else 'Пока нет')
    def reset():
        lab.get_by_role('button',name='Сброс').click();assert lab.locator('[data-feedback]').inner_text()==''
    choose(ids[0]);assert metric('Размер A / высота кадра')!=metric('Размер B / высота кадра');check(False)
    select('mode','orthographic');assert metric('Размер A / высота кадра')==metric('Размер B / высота кадра')=='12.5%';check();slider('offset',3);slider('target',2);check(False);reset()
    slider('dpr',2);assert metric('Буфер, px')=='1200 × 800';slider('aspect',2);assert metric('Буфер, px')=='1600 × 800';reset()
    choose(ids[1]);slider('fov',90);assert metric('Высота на глубине d')=='14';check();slider('distance',4.5);assert metric('Высота на глубине d')=='9';reset()
    choose(ids[2]);slider('near',2);slider('far',10);slider('objectDepth',1);assert metric('Центр')=='Отсечён';select('guess','clipped');check();slider('objectDepth',2);assert metric('Центр')=='Виден';check(False);select('guess','visible');check();slider('objectDepth',10);assert metric('Центр')=='Виден';slider('objectDepth',11);assert metric('Центр')=='Отсечён';reset()
    choose(ids[3]);slider('lightAngle',90);assert metric('Яркость модели')=='0.2';check();slider('lightAngle',180);assert metric('Яркость модели')=='0.2';select('material','unlit');assert metric('Яркость модели')=='1';check(False);reset()
    choose(ids[0]);page.evaluate('''() => {const mount=typeof mountCameraLab==='function'?mountCameraLab:window.testMount;const other=document.createElement('div');document.body.append(other);const dispose=mount(other,'camera-playground');const el=other.querySelector('[data-key=dpr]');el.value=3;el.dispatchEvent(new Event('input',{bubbles:true}));if(!other.querySelector('.spatial-metrics').textContent.includes('1800 × 1200')||!document.querySelector('#lab .spatial-metrics').textContent.includes('600 × 400'))throw Error('Isolation');dispose();if(other.childNodes.length)throw Error('Cleanup');other.remove();}''')
    page.set_viewport_size({'width':390,'height':844})
    for id in ids:
        choose(id);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),id
        assert page.locator('#source').text_content().startswith('//')
    choose(ids[1]);el=lab.locator('[data-key=fov]');el.focus();el.press('ArrowRight');assert el.input_value()=='65'
with TemporaryDirectory() as tmp:
    out=Path(tmp)/'camera.html';run(['node',str(root/'tools/project/export-camera-preview.mjs'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        for bundled in [True,False]:
            page=browser.new_page(viewport={'width':1000,'height':900});errors=[];page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
            if bundled:page.set_content(out.read_text())
            else:
                directory=root/'examples/01-beginner/camera-labs';modules={n+'.mjs':(directory/(n+'.mjs')).read_text() for n in ['camera','lighting','view']}
                html=(directory/'index.html').read_text().split('<script type="module">')[0].replace('<link rel="stylesheet" href="../spatial-labs/styles.css">','<style>'+(directory.parent/'spatial-labs/styles.css').read_text()+'</style>')+'</body></html>'
                page.set_content(html)
                page.evaluate(r'''async modules => {const urls={};for(const [name,source] of Object.entries(modules)){const text=source.replace(/from '\.\/([^']+)'/g,(_,n)=>"from '"+urls[n]+"'");urls[name]=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));}const mod=await import(urls['view.mjs']);window.testMount=mod.mountCameraLab;const ids=mod.cameraLabIds;const nav=document.querySelector('#labs'),host=document.querySelector('#lab');let dispose;function activate(id){dispose?.();dispose=mod.mountCameraLab(host,id);document.querySelector('#source').textContent=modules[id==='light-playground'?'lighting.mjs':'camera.mjs'];}ids.forEach(id=>{const b=document.createElement('button');b.dataset.lab=id;b.textContent=id;b.onclick=()=>activate(id);nav.append(b);});activate(ids[0]);}''',modules)
            page.locator('nav [data-lab="camera-playground"]').wait_for();exercise(page);assert not errors,errors;page.close()
        browser.close()
print('PASS: 4 camera labs, standalone and ES modules; projection, FOV, clipping, light, DPR, isolation, keyboard and mobile.')
