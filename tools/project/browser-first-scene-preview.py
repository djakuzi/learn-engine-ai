"""CPU preview only: actual Canvas 2D pixels, control changes, reset and resize."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
from os import environ
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
with TemporaryDirectory() as tmp:
    out=Path(tmp)/'scene.html'
    run(['node',str(root/'tools/project/export-first-scene-preview.mjs'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':950,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(out.read_text());page.wait_for_function("document.querySelector('#status').textContent.includes('Кубов: 1')")
        canvas=page.locator('canvas');canvas.wait_for();assert page.locator('#cpu-source').text_content()==(root/'examples/01-beginner/first-scene/preview-model.mjs').read_text()
        image=lambda:canvas.evaluate('(c)=>c.toDataURL()')
        initial=image();assert canvas.evaluate("c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return d.some((v,i)=>i%4===0&&v===98&&d[i+1]===217&&d[i+2]===184)}"),'Initial material not drawn'
        page.locator('#count').fill('0');assert 'Кубов: 0 · видимых граней: 0' in page.locator('#status').inner_text();assert image()!=initial
        page.locator('#count').fill('3');before=image();page.locator('#camera-x').fill('-4');assert image()!=before
        page.locator('#color').fill('#eab308');assert canvas.evaluate("c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return d.some((v,i)=>i%4===0&&v===234&&d[i+1]===179&&d[i+2]===8)}")
        page.locator('#check').click();assert 'Верно' in page.locator('#feedback').inner_text()
        page.locator('#reset').click();assert page.locator('#count').input_value()=='1' and page.locator('#camera-x').input_value()=='4';assert image()==initial
        before_width=canvas.evaluate('c=>c.width');page.set_viewport_size({'width':320,'height':844});page.wait_for_function('w=>document.querySelector("canvas").width!==w',arg=before_width)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors
        browser.close();print('PASS: actual Canvas 2D pixels, 0/3 cubes, camera, material, challenge, reset, resize, 320px; not WebGL')
