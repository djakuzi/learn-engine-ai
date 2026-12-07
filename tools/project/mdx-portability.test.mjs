import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {findUnsafeMdxProse} from './mdx-portability.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
function* walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())yield* walk(p);else if(e.name.endsWith('.md')&&e.name!=='AGENTS.md')yield p;}}
test('all published learning and reference Markdown passes conservative MDX prose rule',()=>{
 for(const area of ['learning','reference'])if(existsSync(join(root,'docs',area)))for(const p of walk(join(root,'docs',area)))assert.deepEqual(findUnsafeMdxProse(readFileSync(p,'utf8')),[],p);
});
test('unsafe raw expressions and less-than comparisons are detected with line numbers',()=>{
 assert.deepEqual(findUnsafeMdxProse('---\nslug: /x/\n---\nReturn {x,y}\n0 < near < far\n<script>\n').map(x=>x.line),[4,5,6]);
});
test('inline code, math, escaped symbols, supported disclosure and fenced code are allowed',()=>{
 assert.deepEqual(findUnsafeMdxProse('`{x,y}` and `a < b`\n$x_{1}$ and \\{x\\} \\<\n<details>\n<summary>Answer</summary>\n```js\nconst a = {x: 1};\n```\n</details>\n~~~~js\n{a}\n~~~~'),[]);
});
test('block disclosures reject inline opening tags',()=>{assert.equal(findUnsafeMdxProse('<details><summary>Answer</summary>\n\nText\n\n</details>').length,1);});
