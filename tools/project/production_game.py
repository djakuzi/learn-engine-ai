"""Exercise the complete game using controlled timestamps, real input and the actual mounted renderer.
The clock is installed only after the game is mounted, and restored afterwards.
"""
import json
from pathlib import Path
from subprocess import check_output

ROOT=Path(__file__).resolve().parents[2]

def exercise_round(page, game):
    layout=json.loads(check_output(['node','--input-type=module','-e',"import {layout} from './examples/01-beginner/crystal-collector/model.mjs'; console.log(JSON.stringify(layout))"],cwd=ROOT,text=True))
    # Use 100 ms timestamps; movement is 0.4 units per frame, within the accepted delta limit.
    page.evaluate('''() => {const oldRequest=window.requestAnimationFrame,oldCancel=window.cancelAnimationFrame;
        let serial=0,stamp=0;const queue=new Map();window.requestAnimationFrame=cb=>{queue.set(++serial,cb);return serial};window.cancelAnimationFrame=id=>queue.delete(id);
        window.__learnRoundClock={advance(n){for(let i=0;i<n;i++){stamp+=100;const batch=[...queue.values()];queue.clear();for(const cb of batch)cb(stamp)}},pending:()=>queue.size,restore(){queue.clear();window.requestAnimationFrame=oldRequest;window.cancelAnimationFrame=oldCancel;delete window.__learnRoundClock}};}''')
    def click(action):game.locator(f'[data-action={action}]').click()
    def advance(n):page.evaluate('n=>window.__learnRoundClock.advance(n)',n)
    def position():return json.loads(game.locator('[data-inspector]').text_content())['position']
    def move(key,n):
        if n<=0:return
        page.keyboard.down(key)
        try:advance(n)
        finally:page.keyboard.up(key)
    try:
        game.locator('[data-debug]').check();click('reset');click('play');advance(1)
        move('w',5);assert abs(position()['z']+2)<.01
        click('pause');frozen=position();advance(5);assert position()==frozen
        click('reset');click('play');advance(1)
        for crystal in layout:
            if game.locator('[data-status]').inner_text()=='Победа':break
            dx=crystal['x']-position()['x'];move('d' if dx>0 else 'a',round(abs(dx)/.4))
            dz=crystal['z']-position()['z'];move('s' if dz>0 else 'w',round(abs(dz)/.4))
        assert game.locator('[data-score]').inner_text()==f'{len(layout)}/{len(layout)}'
        assert game.locator('[data-status]').inner_text()=='Победа'
        assert game.locator('[data-action=play]').is_disabled()
        assert game.locator('[data-action=step]').is_disabled()
        frozen=position();elapsed=game.locator('[data-time]').inner_text();advance(5)
        assert position()==frozen and game.locator('[data-time]').inner_text()==elapsed
        assert page.evaluate('window.__learnRoundClock.pending()')==0
        click('reset');assert position()=={'x':0,'z':0} and game.locator('[data-score]').inner_text()==f'0/{len(layout)}'
        assert game.locator('[data-status]').inner_text()=='Готов'
        print('PASS: full game round, actual mounted renderer, pause, victory and reset')
    finally:
        page.evaluate('window.__learnRoundClock?.restore()')
