"""Exercise the learning hub, combined filters, evidence rubric and mobile layout."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from os import environ
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[3]
with TemporaryDirectory() as tmp:
    out=Path(tmp)/'course.html'
    run(['python',str(root/'tools/project/offline/export.py'),str(out)],check=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1360,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.evaluate("window.mockStorage=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mockStorage.get(k)??null,setItem:(k,v)=>mockStorage.set(k,v)}})")
        page.set_content(out.read_text());page.locator('.hub-strip').wait_for();assert '0/50' in page.locator('.hub-strip').inner_text()
        page.locator('.top-nav a[href="#practice"]').click();page.locator('#practice-results').wait_for();assert page.locator('.practice-card').count()==57
        page.locator('#practice-kind').select_option('code');assert page.locator('.practice-card').count()==31
        page.locator('#practice-module').select_option('game-time');page.locator('#practice-search').fill('fps');assert page.locator('.practice-card').count()==1
        page.locator('.practice-card [data-challenge]').click();frame=page.frame_locator('iframe');frame.locator('#code').wait_for();page.locator('#practice-search').fill('zzzznothing');assert page.locator('iframe').count()==0;page.locator('#practice-search').fill('fps');page.locator('.practice-card a').first.click();page.wait_for_function("active==='L01-frame-time'");assert page.locator('[data-challenge]').count()==1
        page.locator('[data-progress]').check();page.locator('.top-nav a[href="#home"]').click();page.locator('.hub-strip').wait_for();assert '1/50' in page.locator('.hub-strip').inner_text()
        page.locator('.top-nav a[href="#assessment"]').click();page.locator('.assessment-list').wait_for();assert page.locator('.assessment-card').count()==10
        page.locator('[data-criterion="architecture"]').check();assert '0 / 10' in page.locator('#assessment-status').inner_text()
        page.locator('#note-architecture').fill('Тест выполнен: повторный сбор не меняет счёт.');assert '1 / 10' in page.locator('#assessment-status').inner_text()
        page.locator('.top-nav a[href="#home"]').click();page.locator('.hub-strip').wait_for();assert '1/10' in page.locator('.hub-strip').inner_text()
        page.locator('.top-nav a[href="#assessment"]').click();assert page.locator('[data-criterion="architecture"]').is_checked();assert 'Тест выполнен' in page.locator('#note-architecture').input_value()
        for c in page.locator('[data-note]').all():c.fill('Самостоятельная проверка: тест пройден.')
        for c in page.locator('[data-criterion]').all():c.check()
        assert 'Самооценка завершена' in page.locator('#assessment-status').inner_text();page.locator('#note-architecture').fill('  ');assert '9 / 10' in page.locator('#assessment-status').inner_text()
        page.evaluate("assessment=normalizeAssessment(DATA.assessment,stored(assessmentKey,{}));render()");assert '9 / 10' in page.locator('#assessment-status').inner_text()
        page.locator('#note-architecture').fill('Проверено');page.evaluate("()=>{localStorage.setItem=()=>{throw Error('denied')}}");page.locator('[data-criterion="architecture"]').uncheck();assert 'Хранилище недоступно' in page.locator('#assessment-storage').inner_text()
        for width in (390,320,768,1360):
            page.set_viewport_size({'width':width,'height':844})
            for id in ('home','practice','assessment'):
                page.evaluate('id=>location.hash=id',id);page.wait_for_function('id=>location.hash==="#"+id',arg=id);page.wait_for_timeout(70)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,id)
        page.evaluate("location.hash='practice'");page.locator('#practice-results').wait_for();page.locator('#practice-module').select_option('all');page.locator('#practice-kind').select_option('all');page.locator('#practice-search').fill('');page.locator('.practice-card [data-lab=game-state]').click();page.frame_locator('iframe').locator('main').wait_for();page.locator('.practice-card [data-lab=xyz-playground]').click();assert page.locator('iframe').count()==1;page.frame_locator('iframe').locator('main').wait_for();page.locator('.practice-card [data-lab=xyz-playground]').click();assert page.locator('iframe').count()==0;page.screenshot(path='/tmp/learn14-practice.png',full_page=False)
        page.evaluate("location.hash='assessment'");page.locator('.assessment-list').wait_for();page.screenshot(path='/tmp/learn14-assessment.png',full_page=False)
        assert not errors,errors;browser.close()
        print('PASS: 57 practice entries, combined filters, links, dashboard, 10 evidence criteria, empty evidence, storage failure, mock restore, 320/390/768/1360 px')
