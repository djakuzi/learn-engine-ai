"""Run with Python Playwright + Chromium; tests the dependency-free shared view."""
from pathlib import Path
from os import environ
from playwright.sync_api import sync_playwright
from subprocess import run
from tempfile import TemporaryDirectory
root = Path(__file__).resolve().parents[2]
with TemporaryDirectory() as tmp:
    out = Path(tmp) / 'preview.html'
    run(['node', str(root / 'tools/project/export-preview.mjs'), str(out)], check=True)
    html = out.read_text()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 850})
    errors=[]
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_content(html)
    page.get_by_role('button', name='Собрать 1').click()
    assert page.locator('[data-model]').inner_text() == '1'
    page.get_by_label('Обновлять изображение').uncheck()
    page.get_by_role('button', name='Собрать 2').click()
    assert page.locator('[data-model]').inner_text() == '2'
    assert page.locator('[data-frame]').inner_text() == '1'
    page.get_by_role('button', name='Собрать 2').click()
    assert page.locator('[data-model]').inner_text() == '2'
    page.get_by_label('Обновлять изображение').check()
    assert page.locator('[data-frame]').inner_text() == '2'
    page.get_by_role('button', name='Собрать 3').click()
    assert page.locator('[data-won]').inner_text() == 'да'
    page.get_by_label('Показывать сцену').uncheck()
    assert page.locator('[data-viewport]').inner_text().startswith('Сцена скрыта')
    page.get_by_role('button', name='1 / 0').click()
    assert page.locator('[data-feedback]').inner_text().startswith('Верно')
    page.get_by_role('button', name='Сброс').click()
    assert page.locator('[data-model]').inner_text() == '0'
    assert page.locator('[data-frame]').inner_text() == '0'
    assert page.locator('[data-feedback]').inner_text() == ''
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    # verify isolation and disposal on the same page
    page.evaluate("""async () => { const other=document.createElement('section');document.body.append(other);const dispose=mountGameState(other);other.querySelector('[data-collect="1"]').click(); if(other.querySelector('[data-model]').textContent!=='1'||document.querySelector('#lab [data-model]').textContent!=='0')throw Error('isolation');dispose();if(other.childNodes.length)throw Error('dispose');other.remove(); }""")
    browser.close()
    print('PASS: Chromium state laboratory — freeze/resume, duplicate guard, win, hide, feedback, reset, mobile overflow, isolation and cleanup.')
