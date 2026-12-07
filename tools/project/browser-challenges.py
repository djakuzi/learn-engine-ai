"""Run editable challenges in the portable course, including failure and cancellation."""
import argparse
import json
from os import environ
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
specs=json.loads((root/'curriculum/challenges.json').read_text())['challenges']
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--start',type=int,default=0);parser.add_argument('--limit',type=int);args=parser.parse_args()
if args.start<0 or args.start>=len(specs) or args.limit is not None and args.limit<1:parser.error('Invalid batch range')
specs=specs[args.start:None if args.limit is None else args.start+args.limit]
with TemporaryDirectory() as tmp:
    out=Path(tmp)/'course.html'
    run(['python',str(root/'tools/project/offline/export.py'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1360,'height':900});errors=[];page.set_default_timeout(10000);page.on('pageerror',lambda e:errors.append(str(e)));page.evaluate("window.mockStorage=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mockStorage.get(k)??null,setItem:(k,v)=>mockStorage.set(k,v),removeItem:k=>mockStorage.delete(k)}})");page.set_content(out.read_text());total=0
        for spec in specs:
            page.evaluate('id=>location.hash=id',spec['lesson']);page.wait_for_function('id=>active===id',arg=spec['lesson'])
            open_button=page.locator(f'[data-challenge="{spec["id"]}"]');open_button.click()
            iframe=page.locator('iframe');assert iframe.get_attribute('sandbox')=='allow-scripts';frame=page.frame_locator('iframe');frame.locator('#code').wait_for()
            assert frame.locator('#solution').is_disabled();assert not frame.locator('#answer').is_visible();assert frame.locator('#code').input_value()==spec['starter']
            frame.locator('#run').click();frame.locator('#solution:not([disabled])').wait_for(timeout=5000);assert frame.locator('li.fail').count()>0,spec['id']
            frame.locator('#hint').click();assert frame.locator('#hintText').is_visible();frame.locator('#solution').click();assert frame.locator('#answer').is_visible()
            frame.locator('#code').fill(spec['solution']);frame.locator('#draftStatus').filter(has_text='Изменения сохранены').wait_for();open_button.click();assert page.locator('iframe').count()==0;open_button.click();frame.locator('#draftStatus').filter(has_text='черновик восстановлен').wait_for();assert frame.locator('#code').input_value()==spec['solution'];frame.locator('#run').click();frame.locator('#run:not([disabled])').wait_for(timeout=5000)
            n=frame.locator('li.pass').count();assert n>=3 and frame.locator('li.fail').count()==0,(spec['id'],frame.locator('#results').inner_text());total+=n
            frame.locator('#reset').click();frame.locator('#draftStatus').filter(has_text='Изменения сохранены').wait_for();assert frame.locator('#code').input_value()==spec['starter'];assert frame.locator('#solution').is_disabled();assert not frame.locator('#answer').is_visible()
            if spec['id']=='round-model':
                frame.locator('#code').fill('x'*65537);frame.locator('#run').click();assert '65536' in frame.locator('#status').inner_text();assert frame.locator('#run').is_enabled();frame.locator('#reset').click()
                frame.locator('#code').fill('function {');frame.locator('#run').click();frame.locator('li.fail').wait_for();assert 'Выполнение кода' in frame.locator('#results').inner_text()
                frame.locator('#code').fill('while(true) {}');frame.locator('#run').click();frame.locator('li.fail').filter(has_text='Лимит времени').wait_for(timeout=5000)
                frame.locator('#run').click();frame.locator('#stop').click();assert 'остановлено' in frame.locator('#status').inner_text();frame.locator('#reset').click()
            page.set_viewport_size({'width':390,'height':844})
            child=iframe.element_handle().content_frame()
            # The iframe receives its resize asynchronously; wait for its layout, not a fixed delay.
            page.wait_for_function('document.documentElement.scrollWidth <= innerWidth')
            try:
                child.wait_for_function('document.body.scrollWidth <= document.body.clientWidth && innerWidth <= 390',timeout=3000)
            except Exception as e:
                metrics=child.evaluate('()=>({viewport:innerWidth,body:document.body.clientWidth,scroll:document.body.scrollWidth,overflow:[...document.body.querySelectorAll("*")].filter(el=>el.getBoundingClientRect().right>innerWidth).map(el=>({tag:el.tagName,id:el.id,right:el.getBoundingClientRect().right}))})')
                raise AssertionError((spec['id'],metrics)) from e
            page.set_viewport_size({'width':1360,'height':900})
            open_button.click();assert page.locator('iframe').count()==0
            print(f'PASS: {spec["id"]} ({n} assertions)',flush=True)
        assert not errors,errors
        special=', syntax error, oversized code rejection, infinite loop timeout, manual cancellation' if any(s['id']=='round-model' for s in specs) else ''
        print(f'PASS: {len(specs)} editable challenges, {total} solution assertions, starter failures, hints, reset, draft restore and reset (mock storage), mobile and iframe removal{special}')
        browser.close()
