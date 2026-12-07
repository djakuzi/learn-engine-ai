"""Exercise the shared spatial lab implementation in Chromium, both bundled and ES modules."""
from pathlib import Path
from os import environ
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[2]

def exercise(page):
    lab = page.locator('#lab')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def choose(id):
        page.locator(f'nav [data-lab="{id}"]').click()
        assert lab.locator('.spatial-lab').count() == 1
    def set_range(key, value):
        lab.locator(f'[data-key="{key}"]').evaluate('(el, v) => { el.value = v; el.dispatchEvent(new Event("input", {bubbles:true})); }', str(value))
    def select(key,value): lab.locator(f'[data-key="{key}"]').select_option(value)
    def check(key, checked=True): lab.locator(f'[data-key="{key}"]').set_checked(checked)
    def metric(name): return lab.locator('.spatial-metrics > div').filter(has=page.get_by_text(name,exact=True)).locator('strong').inner_text()
    def success():
        lab.get_by_role('button',name='Проверить').click()
        assert lab.locator('[data-feedback]').inner_text().startswith('Верно')
    def reset():
        lab.get_by_role('button',name='Сброс').click()
        assert lab.locator('[data-feedback]').inner_text()==''
    choose('xyz-playground'); set_range('pX',-2); set_range('pY',3); set_range('pZ',1)
    svg=lab.locator('svg').inner_html(); set_range('orbit',90)
    assert metric('Позиция P')=='(-2; 3; 1)' and metric('Проекция XZ')=='(-2; 0; 1)'
    assert lab.locator('svg').inner_html()!=svg; success(); reset(); assert metric('Позиция P')=='(2; 1; -1)'
    choose('coordinate-systems'); select('hand','left'); select('axis','x');set_range('angle',90)
    assert metric('R в общем виде')=='(0; 0; -1)'; success();reset()
    choose('vector-editor');set_range('vX',-3);set_range('vY',0);set_range('vZ',4)
    assert metric('Длина |v|')=='5'; success(); reset();set_range('vX',0);set_range('vY',0);set_range('vZ',0);assert metric('Длина |v|')=='0'
    choose('vector-operations');assert metric('Результат')=='Скрыт до прогноза'
    lab.get_by_role('button',name='Проверить').click();assert lab.locator('[data-feedback]').inner_text().startswith('Пока нет')
    for key,v in [('guessX','1'),('guessY','2'),('guessZ','2')]: lab.locator(f'[data-key="{key}"]').fill(v)
    success(); check('reveal');assert metric('Результат')=='(1; 2; 2)';select('op','subtract');assert metric('Результат')=='(3; 0; -2)';select('op','scale');set_range('k',-2);assert metric('Результат')=='(-4; -2; 0)';reset()
    choose('normalization');assert metric('Длина результата')=='1';check('normalize',False);assert metric('Длина результата')=='5';check('normalize');set_range('vX',0);set_range('vZ',0);assert metric('Результат')=='(0; 0; 0)';success();reset()
    choose('distance');assert metric('Сбор')=='Нет — вне радиуса';set_range('radius',5);assert metric('Сбор')=='Да — в радиусе';success();set_range('bY',4);assert metric('Сбор')=='Нет — вне радиуса';reset()
    choose('trigonometry');set_range('angle',90);assert metric('tan')=='Не определён';assert metric('Направление')=='(0; 0; 1)';success();select('units','radians');assert metric('Градусы')=='90°';assert metric('Направление')=='(0; 0; 1)';success();select('units','degrees');set_range('angle',-90);assert metric('Направление')=='(0; 0; -1)';reset()
    choose('interpolation');assert metric('P')=='(0; 1; 0)';set_range('t',1.5);assert metric('P')=='(4; 3; 2)';check('clamp');assert metric('P')=='(2; 2; 1)';success();reset()
    # All panels fit a narrow phone and expose source code without injected markup.
    page.set_viewport_size({'width':390,'height':844})
    for id in ['xyz-playground','coordinate-systems','vector-editor','vector-operations','normalization','distance','trigonometry','interpolation']:
        choose(id); assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),id
        assert page.locator('#source').text_content().startswith(('//','export','import')),(id,page.locator('#source').text_content())
    choose('xyz-playground'); slider=lab.locator('[data-key="pX"]');slider.focus();slider.press('ArrowRight');assert metric('Позиция P')=='(2.25; 1; -1)'
    assert not errors,errors

with TemporaryDirectory() as tmp:
    out=Path(tmp)/'spatial.html'
    run(['node',str(root/'tools/project/export-spatial-preview.mjs'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        for bundled in [True,False]:
            page=browser.new_page(viewport={'width':1000,'height':900})
            if bundled: page.set_content(out.read_text())
            else:
                # Import the real ES modules using blob URLs, preserving ES module boundaries.
                directory=root/'examples/01-beginner/spatial-labs'
                files=['xyz','handedness','vector','operations','normalization','distance','trigonometry','interpolation','projection','view']
                modules={n+'.mjs':(directory/(n+'.mjs')).read_text() for n in files}
                html=(directory/'index.html').read_text().split('<script type="module">')[0].replace('<link rel="stylesheet" href="styles.css">','<style>'+(directory/'styles.css').read_text()+'</style>')+'</body></html>'
                page.set_content(html)
                page.evaluate(r'''async modules => { const urls={}; for(const [name,source] of Object.entries(modules)){const text=source.replace(/from '\.\/([^']+)'/g,(_,n)=>"from '"+urls[n]+"'");urls[name]=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));} const mod=await import(urls['view.mjs']);window.testMount=mod.mountSpatialLab;const ids=mod.spatialLabIds, names=['XYZ','Системы координат','Векторы','Операции','Нормализация','Расстояние','Тригонометрия','Интерполяция'],sourceNames=['xyz','handedness','vector','operations','normalization','distance','trigonometry','interpolation']; const nav=document.querySelector('#labs'),host=document.querySelector('#lab');let dispose;function activate(id){dispose?.();dispose=mod.mountSpatialLab(host,id);document.querySelector('#source').textContent=modules[sourceNames[ids.indexOf(id)]+'.mjs'];}ids.forEach((id,i)=>{const b=document.createElement('button');b.dataset.lab=id;b.textContent=names[i];b.onclick=()=>activate(id);nav.append(b);});activate(ids[0]); }''',modules)
            exercise(page)
            page.evaluate('''async () => { const mod = {mountSpatialLab:window.testMount||mountSpatialLab}; const other=document.createElement('div');document.body.append(other);const dispose=mod.mountSpatialLab(other,'xyz-playground');const el=other.querySelector('[data-key=pX]');el.value=-4;el.dispatchEvent(new Event('input',{bubbles:true}));if(!other.querySelector('.spatial-metrics').textContent.includes('(-4; 1; -1)')||!document.querySelector('#lab .spatial-metrics').textContent.includes('(2.25; 1; -1)'))throw Error('Isolation failure');dispose();if(other.childNodes.length)throw Error('Cleanup failure');other.remove(); }''')
            page.close()
        browser.close()
print('PASS: 8 spatial laboratories in standalone HTML and ES modules; controls, prediction, checks, reset, keyboard, mobile, isolation and cleanup.')
