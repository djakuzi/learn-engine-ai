"""Production smoke for both compiled Vite examples (requires WebGL2 and HTTP)."""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from os import environ
from playwright.sync_api import sync_playwright
from production_game import exercise_round
ROOT=Path(__file__).resolve().parents[2]
examples=ROOT/'examples/01-beginner'
with TemporaryDirectory() as tmp:
    # Deliberately use a nested mount so root-relative paths cannot accidentally work.
    mount=Path(tmp)/'standalone';mount.mkdir()
    for name in ('first-scene','crystal-collector'):
        dist=examples/name/'dist'
        assert (dist/'index.html').is_file(),f'Compile {name} first'
        (mount/name).symlink_to(dist,target_is_directory=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=tmp))
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}/standalone/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            page=browser.new_page(viewport={'width':1000,'height':900});errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('response',lambda r:errors.append(f'{r.status}: {r.url}') if r.status>=400 and r.request.resource_type in ('script','stylesheet') else None)
            page.add_init_script("""window.draws=0;for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const fn=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...args){window.draws++;return fn.apply(this,args)}}""")
            assert page.goto(origin+'first-scene/').ok
            page.locator('#scene canvas').wait_for();page.wait_for_function('draws>0');before=page.evaluate('draws')
            page.locator('#count').fill('3');page.wait_for_function('n=>draws>n',arg=before);assert page.locator('#status').inner_text()=='Кубов: 3'
            page.locator('#reset').click();assert page.locator('#status').inner_text()=='Кубов: 1'
            page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.goto(origin+'crystal-collector/').ok
            game=page.locator('.crystal-game');game.locator('canvas').wait_for();page.wait_for_function('draws>0')
            assert 'Three.js / WebGL' in game.locator('[data-mode]').inner_text()
            exercise_round(page,game);assert page.evaluate('draws>0')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert not errors,errors
            browser.close()
            print('PASS: both compiled Vite examples, nested path, real GL draws, inputs, reset, full game round, mobile width')
    finally:server.shutdown();server.server_close()
