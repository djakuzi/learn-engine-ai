"""Production-site smoke test. Requires a successful Docusaurus build and Chromium.
This is intentionally separate from portable HTML tests; it must fail if WebGL is unavailable.
Set LEARN_PUBLIC_URL to test the published HTTPS site instead of a local build.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from os import environ
import json
from subprocess import check_output
from production_game import exercise_round
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[2]
build=root/'apps/documentation/build'
public_url=environ.get('LEARN_PUBLIC_URL')
if public_url:
    from urllib.parse import urlsplit
    parsed=urlsplit(public_url)
    assert parsed.scheme=='https' and parsed.hostname and not parsed.username and not parsed.password and not parsed.query and not parsed.fragment and public_url.endswith('/'), 'Expected HTTPS site URL with trailing slash'
else:
    assert (build/'index.html').is_file(), 'Run npm run build first'
base=environ.get('DOCS_BASE_URL','/'+environ.get('GITHUB_REPOSITORY','djakuzi/learn-engine-ai').split('/')[-1]+'/')
manifest=json.loads((root/'curriculum/manifest.json').read_text());labs=json.loads((root/'curriculum/laboratories.json').read_text())['laboratories']
lessons=[l for l in manifest['lessons'] if l['level']==1 and l['status']!='planned']
challenges={c['lesson']:c for c in json.loads((root/'curriculum/challenges.json').read_text())['challenges']}
expected=json.loads(check_output(['node','--input-type=module','-e',"import {challenges,executeChallenge} from './tools/project/challenge-frame.mjs';console.log(JSON.stringify(Object.fromEntries(challenges.map(c=>[c.id,executeChallenge(c.solution,c.tests).map(r=>r.name)]))))"],cwd=root,text=True))
with TemporaryDirectory() as tmp:
    server=None
    if public_url:
        origin=public_url
        print(f'Checking public origin: {origin}',flush=True)
    else:
        dest=Path(tmp)/base.strip('/')
        if base=='/': directory=build
        else:
            dest.parent.mkdir(parents=True,exist_ok=True);dest.symlink_to(build,target_is_directory=True);directory=Path(tmp)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(directory)))
        Thread(target=server.serve_forever,daemon=True).start(); origin=f'http://127.0.0.1:{server.server_port}{base}'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            page=browser.new_page(viewport={'width':1360,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            visual=Path(environ['VISUAL_EVIDENCE_DIR']) if environ.get('VISUAL_EVIDENCE_DIR') else None
            if visual:
                visual.mkdir(parents=True,exist_ok=True)
                (visual/'labs').mkdir(exist_ok=True)
                (visual/'labs-390').mkdir(exist_ok=True)
            def assert_viewport(label):
                try:
                    page.wait_for_function('document.documentElement.scrollWidth <= innerWidth',timeout=3000)
                except Exception as error:
                    metrics=page.evaluate("""()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('article *,main *,footer *')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}).slice(0,30).map(el=>({tag:el.tagName,cls:String(el.className),width:el.getBoundingClientRect().width,right:el.getBoundingClientRect().right}))})""")
                    raise AssertionError((label,metrics)) from error
            # Count actual GL draw commands per canvas, not just the presence of a canvas.
            page.add_init_script("""(() => {window.__learnGL=[];const get=HTMLCanvasElement.prototype.getContext;
              HTMLCanvasElement.prototype.getContext=function(kind,...args){const gl=get.call(this,kind,...args);if(gl&&kind==='webgl2'&&!window.__learnGL.some(r=>r.gl===gl))window.__learnGL.push({canvas:this,gl,draws:0});return gl;};
              for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const fn=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...args){const r=window.__learnGL.find(r=>r.gl===this);if(r)r.draws++;return fn.apply(this,args);};}
            })()""")
            assert page.goto(origin).ok;page.locator('h1').wait_for()
            if public_url:
                assert page.url==origin, ('Unexpected public origin',page.url)
                assert page.locator('h1').inner_text().strip().startswith('Понимай, как'), 'Unexpected homepage'
                assert '50 / 50' in page.locator('main').inner_text(), 'Published Beginner must be ready'
            # The level map, six level pages and ten Beginner module pages must all resolve.
            overviews=['learning/']+[f"learning/0{level['id']}-{level['slug']}/" for level in manifest['levels']]+[f'learning/01-beginner/{module}/' for module in manifest['levels'][0]['modules']]
            for path in overviews:
                assert page.goto(origin+'docs/'+path).ok,path
                page.locator('article h1').wait_for()
                assert page.locator('article').inner_text().strip(),path
                assert_viewport(path)
            for lesson in lessons:
                url=origin+'docs/'+lesson['document'].removeprefix('docs/').removesuffix('.md')+'/'
                assert page.goto(url).ok,lesson['id'];page.locator('article h1').wait_for();assert page.locator('article').inner_text(),lesson['id']
                assert_viewport(lesson['id'])
                page.set_viewport_size({'width':390,'height':844});assert_viewport(lesson['id']);page.set_viewport_size({'width':1360,'height':900})
                source=(root/lesson['document']).read_text();
                if '```math\n' in source:assert page.locator('article .katex-display .katex').count()>0,lesson['id']
                if lesson['id'] in challenges:
                    spec=challenges[lesson['id']];page.get_by_role('button',name='Открыть редактор и тесты',exact=True).click();frame=page.frame_locator(f'iframe[title="Практическое задание: {spec["id"]}"]');frame.locator('#code').fill(spec['solution']);frame.locator('#run').click();frame.locator('#solution:not([disabled])').wait_for(timeout=5000);assert frame.locator('li.pass').all_text_contents()==['PASS · '+name for name in expected[spec['id']]] and frame.locator('li.fail').count()==0,spec['id'];page.get_by_role('button',name='Закрыть редактор',exact=True).click()
            assert page.goto(origin+'labs/').ok;page.locator('#lab-search').wait_for()
            for lab in labs:
                page.locator('#lab-search').fill(lab['id']);choice=page.locator(f'.lab-choice[data-practice-kind=lab][data-practice-id="{lab["id"]}"]');choice.click();section=page.get_by_role('region',name=lab['question'],exact=True)
                section.get_by_role('button',name='Запустить эксперимент',exact=True).click();section.get_by_role('button',name='Закрыть лабораторию',exact=True).wait_for();page.wait_for_function("!document.querySelector('.learn-lab')?.textContent.includes('Загрузка…')")
                assert not section.get_by_role('alert').count(),lab['id']
                if lab['id'] in ('first-scene','crystal-collector'):
                    canvas=section.locator('canvas');canvas.wait_for();assert canvas.evaluate('(c)=>c.width>0&&c.height>0'),lab['id']
                    page.wait_for_function("window.__learnGL.some(r=>r.canvas.isConnected&&r.draws>0&&!r.gl.isContextLost())")
                    assert canvas.evaluate('(c)=>window.__learnGL.some(r=>r.canvas===c&&r.draws>0&&r.gl.getError()===r.gl.NO_ERROR)'),lab['id']
                    before=canvas.evaluate('(c)=>window.__learnGL.find(r=>r.canvas===c).draws')
                    if lab['id']=='first-scene':section.get_by_label('Количество кубов').fill('3')
                    else:section.locator('[data-action=step]').click()
                    page.wait_for_function('n=>window.__learnGL.some(r=>r.canvas.isConnected&&r.draws>n)',arg=before)
                    if lab['id']=='crystal-collector':
                        exercise_round(page,section.locator('.crystal-game'));assert canvas.evaluate('(c)=>window.__learnGL.some(r=>r.canvas===c&&r.draws>0&&!r.gl.isContextLost()&&r.gl.getError()===r.gl.NO_ERROR)')
                    page.set_viewport_size({'width':390,'height':844});assert_viewport(lab['id']);page.set_viewport_size({'width':1360,'height':900})
                # Test every mounted lab on mobile, not only WebGL scenes.
                page.set_viewport_size({'width':390,'height':844});assert_viewport(lab['id'])
                if visual:
                    # Remove only the fixed header from the screenshot, not from the running UI.
                    section.screenshot(path=str(visual/'labs-390'/f"{lab['id']}.png"),animations='disabled',style='.navbar { visibility: hidden !important; }')
                page.set_viewport_size({'width':1360,'height':900});assert_viewport(lab['id'])
                if visual:
                    section.screenshot(path=str(visual/'labs'/f"{lab['id']}.png"),animations='disabled',style='.navbar { visibility: hidden !important; }')
                section.get_by_role('button',name='Закрыть лабораторию',exact=True).click();assert not section.locator('canvas').count(),lab['id']
                if lab['id'] in ('first-scene','crystal-collector'):
                    page.wait_for_function('window.__learnGL.every(r=>!r.canvas.isConnected&&r.gl.isContextLost())')
                    section.get_by_role('button',name='Запустить эксперимент',exact=True).click();section.locator('canvas').wait_for();page.wait_for_function('window.__learnGL.some(r=>r.canvas.isConnected&&r.draws>0&&!r.gl.isContextLost())');section.get_by_role('button',name='Закрыть лабораторию',exact=True).click();page.wait_for_function('window.__learnGL.every(r=>!r.canvas.isConnected&&r.gl.isContextLost())')
            # Real origin persistence, not the mock used for the offline preview.
            first=next(l for l in lessons if l['id']=='L01-normalization');url=origin+'docs/'+first['document'].removeprefix('docs/').removesuffix('.md')+'/'
            assert page.goto(url).ok;progress=page.get_by_label('Могу выполнить самостоятельно (самооценка)');progress.check();page.reload();expect(progress).to_be_checked();progress.uncheck()
            spec=next(c for c in challenges.values() if c['id']=='round-model');lesson=next(l for l in lessons if l['id']==spec['lesson']);assert page.goto(origin+'docs/'+lesson['document'].removeprefix('docs/').removesuffix('.md')+'/').ok
            page.get_by_role('button',name='Открыть редактор и тесты',exact=True).click();frame=page.frame_locator(f'iframe[title="Практическое задание: {spec["id"]}"]');draft=spec['solution']+'\n// persistence round-trip';frame.locator('#code').fill(draft);frame.locator('#draftStatus').filter(has_text='Изменения сохранены').wait_for();page.reload();page.get_by_role('button',name='Открыть редактор и тесты',exact=True).click();frame.locator('#draftStatus').filter(has_text='черновик восстановлен').wait_for();expect(frame.locator('#code')).to_have_value(draft);frame.locator('#reset').click();frame.locator('#draftStatus').filter(has_text='Изменения сохранены').wait_for();page.get_by_role('button',name='Закрыть редактор',exact=True).click()
            assert page.goto(origin+'assessment/').ok;page.locator('#note-architecture').wait_for();page.locator('#note-architecture').fill('Проверено в тесте');page.locator('.assessment-check input').first.check();page.get_by_role('status').filter(has_text='1 / 10').wait_for();page.reload();expect(page.locator('#note-architecture')).to_have_value('Проверено в тесте');expect(page.locator('.assessment-check input').first).to_be_checked()
            page.set_viewport_size({'width':390,'height':844});assert_viewport('assessment');assert not errors,errors
            print(f'PASS: production build, {len(lessons)} lessons, {len(labs)} lab mounts, two WebGL scenes with real draw calls and context cleanup, {len(challenges)} editable challenges / {sum(map(len,expected.values()))} exact assertions, full game round, real storage reload, mobile width')
            if visual:
                # Review material, not proof of manual approval. Fresh context for each theme and width.
                sample=[('home',''),('learning','docs/learning/'),('practice','labs/'),('assessment','assessment/')]
                for module in manifest['levels'][0]['modules']:
                    lesson=next(l for l in lessons if l['module']==module)
                    sample.append((lesson['id'],'docs/'+lesson['document'].removeprefix('docs/').removesuffix('.md')+'/'))
                for theme in ('light','dark'):
                    for width,height in ((390,844),(1360,900)):
                        directory=visual/f'{theme}-{width}';directory.mkdir(exist_ok=True)
                        review=browser.new_page(viewport={'width':width,'height':height},color_scheme=theme)
                        try:
                            for name,path in sample:
                                assert review.goto(origin+path).ok,name
                                review.locator('h1').first.wait_for()
                                review.wait_for_function('(theme)=>document.documentElement.dataset.theme===theme',arg=theme)
                                review.evaluate('document.fonts.ready')
                                review.screenshot(path=str(directory/f'{name}.png'),animations='disabled')
                        finally:review.close()
                (visual/'README.txt').write_text('Visual review material, not approval. 14 representative routes in each of 4 theme/viewport combinations and 26 mounted lab regions at both widths (52 PNGs). Inspect actual PNGs and use the compiled preview for remaining interactions.\n',encoding='utf-8')
            browser.close()
    finally:
        if server is not None:server.shutdown();server.server_close()
