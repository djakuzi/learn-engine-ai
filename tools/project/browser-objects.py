"""Exercise six labs in bundled HTML and independent ES modules via blob imports."""
from pathlib import Path
from os import environ
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]

def exercise(page):
    lab=page.locator('#lab')
    def choose(id):
        page.locator(f'nav [data-lab="{id}"]').click()
        assert lab.locator('.object-lab').count()==1
    def set_range(key,value):
        lab.locator(f'[data-key="{key}"]').evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));}',str(value))
    def select(key,value):lab.locator(f'[data-key="{key}"]').select_option(value)
    def check(key,value=True):lab.locator(f'[data-key="{key}"]').set_checked(value)
    def button(key):lab.locator(f'[data-key="{key}"]').click()
    def metric(name):return lab.locator('.spatial-metrics>div').filter(has=page.get_by_text(name,exact=True)).locator('strong').inner_text()
    def success():
        lab.get_by_role('button',name='Проверить').click()
        assert lab.locator('[data-feedback]').inner_text().startswith('Верно')
    def reset():
        lab.get_by_role('button',name='Сброс').click()
        assert lab.locator('[data-feedback]').inner_text()==''
    choose('transform-editor');assert lab.locator('svg text[paint-order="stroke fill"][stroke="#111b26"]').count()>0;set_range('rZ',90);assert metric('Центр')=='(2; 0; 0)';select('order','TSR');assert metric('Центр')=='(0; 2; 0)';success();reset();set_range('tX',0);set_range('rX',90);set_range('rY',90);assert metric('Точка (1;0;0)')=='(0; 0; -1)';select('rotationOrder','YXZ');assert metric('Точка (1;0;0)')=='(0; 1; 0)';reset();set_range('sX',0);assert metric('Точка (1;0;0)')=='(2; 0; 0)';reset()
    choose('scene-graph');set_range('parentYaw',90);assert metric('Мировая позиция')=='(1; 0; -2)';success();select('parent','root');assert metric('Мировая позиция')=='(2; 0; 0)';reset()
    choose('local-world');assert metric('Мировая позиция')=='Скрыта до прогноза';lab.get_by_role('button',name='Проверить').click();assert lab.locator('[data-feedback]').inner_text().startswith('Пока нет');set_range('parentY',1);set_range('parentScale',2);set_range('parentYaw',90);set_range('childX',1);set_range('childZ',1)
    for key,v in [('guessX','3'),('guessY','1'),('guessZ','-2')]:lab.locator(f'[data-key="{key}"]').fill(v)
    success();check('reveal');assert metric('Мировая позиция')=='(3; 1; -2)';select('space','world');assert metric('Мировая позиция')=='(3; 1; -2)';reset()
    choose('geometry-inspector');assert metric('Вершины')=='8';select('primitive','plane');set_range('segments',4);assert metric('Вершины')=='25' and metric('Треугольники')=='32';success();set_range('segments',12);assert metric('Треугольники')=='288';check('wire',False);assert lab.locator('polygon[fill="#5eead4"]').count()==288;reset()
    choose('material-editor');select('color','#fcd34d');check('wire');assert metric('Геометрия общая')=='true' and metric('Вершины каждой')=='8';success();set_range('opacity',0);assert lab.locator('polygon[stroke="#fcd34d"][stroke-opacity="0"]').count()==12;reset()
    choose('scene-lifecycle');button('mount');button('add');button('add');assert metric('Ресурсы')=='1';button('resize');assert metric('Resize events')=='1';button('remove');assert metric('Ресурсы')=='1';button('unmount');assert metric('Слушатели')=='0' and metric('Ресурсы')=='0';success();page.evaluate("window.dispatchEvent(new Event('resize'))");assert metric('Resize events')=='1';reset();assert metric('Освобождено')=='0';check('shared',False);button('mount');button('add');button('add');assert metric('Ресурсы')=='2';button('remove');assert metric('Ресурсы')=='1';button('unmount');assert metric('Освобождено')=='2';reset();button('mount');choose('transform-editor')
    # Isolation and dispose: use the same mounted implementation, then check no DOM remains.
    page.evaluate('''async () => {const mount=typeof mountObjectLab==='function'?mountObjectLab:window.testMount;const other=document.createElement('div');document.body.append(other);const dispose=mount(other,'transform-editor');const el=other.querySelector('[data-key=tX]');el.value=-2;el.dispatchEvent(new Event('input',{bubbles:true}));if(!other.querySelector('.spatial-metrics').textContent.includes('(-2; 0; 0)')||!document.querySelector('#lab .spatial-metrics').textContent.includes('(2; 0; 0)'))throw Error('Isolation');dispose();if(other.childNodes.length)throw Error('Cleanup');other.remove();}''')
    page.set_viewport_size({'width':390,'height':844})
    for id in ['transform-editor','scene-graph','local-world','geometry-inspector','material-editor','scene-lifecycle']:
        choose(id);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),id
        assert page.locator('#source').text_content().startswith(('//','export','import'))
    choose('transform-editor');slider=lab.locator('[data-key=tX]');slider.focus();slider.press('ArrowRight');assert metric('Центр')=='(2.5; 0; 0)'

with TemporaryDirectory() as tmp:
    out=Path(tmp)/'objects.html';run(['node',str(root/'tools/project/export-object-preview.mjs'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        for bundled in [True,False]:
            page=browser.new_page(viewport={'width':1000,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            if bundled:page.set_content(out.read_text())
            else:
                directory=root/'examples/01-beginner/object-labs'
                files=['transform','hierarchy','geometry','material','lifecycle','view']
                modules={n+'.mjs':(directory/(n+'.mjs')).read_text() for n in files}
                html=(directory/'index.html').read_text().split('<script type="module">')[0].replace('<link rel="stylesheet" href="../spatial-labs/styles.css">','<style>'+(directory.parent/'spatial-labs/styles.css').read_text()+'</style>')+'</body></html>'
                page.set_content(html)
                page.evaluate(r'''async modules => {const urls={};for(const [name,source] of Object.entries(modules)){const text=source.replace(/from '\.\/([^']+)'/g,(_,n)=>"from '"+urls[n]+"'");urls[name]=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));}const mod=await import(urls['view.mjs']);window.testMount=mod.mountObjectLab;const ids=mod.objectLabIds,names=['Transform','Scene Graph','Local / World','Geometry','Material','Lifecycle'],sourceNames=['transform','hierarchy','hierarchy','geometry','material','lifecycle'];const nav=document.querySelector('#labs'),host=document.querySelector('#lab');let dispose;function activate(id){dispose?.();dispose=mod.mountObjectLab(host,id);document.querySelector('#source').textContent=modules[sourceNames[ids.indexOf(id)]+'.mjs'];}ids.forEach((id,i)=>{const b=document.createElement('button');b.dataset.lab=id;b.textContent=names[i];b.onclick=()=>activate(id);nav.append(b);});activate(ids[0]);} ''',modules)
            page.locator('nav [data-lab="transform-editor"]').wait_for();exercise(page);assert not errors,errors;page.close()
        browser.close()
print('PASS: 6 object laboratories in standalone HTML and ES modules; transforms, hierarchy, prediction, geometry, material, lifecycle, keyboard, mobile, isolation.')
