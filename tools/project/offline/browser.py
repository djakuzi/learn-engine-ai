"""Exercise the full portable preview, not a Docusaurus build."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
from os import environ
import json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[3]
with TemporaryDirectory() as tmp:
    out=Path(tmp)/'course.html'
    run(['python',str(root/'tools/project/offline/export.py'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1360,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.evaluate("window.mockStorage=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mockStorage.get(k)??null,setItem:(k,v)=>mockStorage.set(k,v)}})");page.set_content(out.read_text());page.locator('h1').wait_for();assert page.locator('#content .cards .card').count()==16;assert '26 доступных автономных лабораторий' in page.locator('.hero').inner_text()
        lessons=page.evaluate('DATA.lessons.map(l=>({id:l.id,title:l.title}))')
        labs=page.evaluate('Object.keys(DATA.labGroup)');seen=set()
        for l in lessons:
            page.evaluate('id=>location.hash=id',l['id']);page.wait_for_function('id=>active===id',arg=l['id'])
            assert page.locator('article h1').count()==1,l
            assert page.locator('article [data-progress]').count()==1,l
            assert page.locator('article details').count()>0,l
            for a in page.locator('article a[href^="#"]').all():
                assert a.get_attribute('href')[1:] in {x['id'] for x in lessons}
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),l
            for b in page.locator('article [data-lab]').all():
                id=b.get_attribute('data-lab')
                if id in seen:continue
                b.click();frame=b.locator('..').frame_locator('iframe');frame.locator('main').wait_for()
                if id not in ('game-state','crystal-collector','first-scene'):
                    frame.locator(f'nav button[data-lab="{id}"][aria-pressed=true]').wait_for(timeout=5000)
                assert frame.locator('main').inner_text().strip(),id
                b.click();assert page.locator('iframe').count()==0,id;seen.add(id)
        assert seen==set(labs),(seen,set(labs)-seen)
        page.evaluate("location.hash='L01-normalization'");page.wait_for_function("active==='L01-normalization'")
        assert page.locator('math').count()>0
        page.locator('.skip').evaluate('(el)=>el.click()');assert page.evaluate("active==='L01-normalization' && document.activeElement.id==='content'")
        box=page.locator('[data-progress]');box.check();assert page.evaluate("JSON.parse(localStorage.getItem(KEY)).includes('L01-normalization')");page.evaluate("progress=new Set(stored(KEY,[]));render()");assert page.locator('[data-progress]').is_checked();assert '1 / 50' in page.locator('#counter').inner_text()
        page.locator('#search').fill('нормализация вектора');assert page.locator('#navigation a[href="#L01-normalization"]').count()==1
        page.locator('#search').fill('zzzznothing');assert 'Ничего не найдено' in page.locator('#navigation').inner_text();page.locator('#search').fill('')
        theme=page.locator('html').get_attribute('data-theme');page.locator('#theme').click();assert page.locator('html').get_attribute('data-theme')!=theme
        page.set_viewport_size({'width':390,'height':844})
        for lesson in lessons:
            page.evaluate('id=>location.hash=id',lesson['id']);page.wait_for_function('id=>active===id',arg=lesson['id']);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),lesson['id']
        page.evaluate("location.hash='L01-normalization'");page.wait_for_function("active==='L01-normalization'");page.locator('#menu').click();assert page.locator('#sidebar').is_visible();page.locator('#navigation a[href="#L01-normalization"]').click();page.keyboard.press('Escape');assert not page.locator('#sidebar').is_visible()
        assert not errors,errors
        print(f'PASS: {len(lessons)} lessons, {len(seen)} embedded labs, search, progress storage adapter (mock), themes, mobile navigation, no page errors')
        browser.close()
