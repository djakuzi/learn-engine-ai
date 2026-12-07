"""Generate a review-only single-file course from canonical Markdown and lab exporters."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, re, subprocess, sys, os, html
import mistune
ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
manifest=json.loads((ROOT/'curriculum/manifest.json').read_text())
labs=json.loads((ROOT/'curriculum/laboratories.json').read_text())['laboratories']
registry=json.loads((ROOT/'examples/registry.json').read_text())
lessons=[l for l in manifest['lessons'] if l['level']==1 and l['status']!='planned']
paths={(ROOT/l['document']).resolve():l['id'] for l in lessons}
texts={l['id']:re.sub(r'\A---\n.*?\n---\n','',(ROOT/l['document']).read_text(),count=1,flags=re.S) for l in lessons}
# Render both portable math fences and inline math into native MathML at build time.
formula_re=re.compile(r'^```math\n(.*?)\n```[ \t]*$',re.M|re.S)
inline_re=re.compile(r'(?<!\$)\$([^$\n]+)\$(?!\$)')
def without_code(s):return re.sub(r'```[\s\S]*?```|`[^`\n]*`','',s)
formulas=list(dict.fromkeys(f for t in texts.values() for f in formula_re.findall(t)))
inline_formulas=list(dict.fromkeys(f for t in texts.values() for f in inline_re.findall(without_code(t))))
requests=[{'tex':f,'display':True} for f in formulas]+[{'tex':f,'display':False} for f in inline_formulas]
env=os.environ.copy(); env['NODE_PATH']=os.pathsep.join(filter(None,[env.get('NODE_PATH'),subprocess.check_output(['npm','root','-g'],text=True).strip()]))
converted=json.loads(subprocess.check_output(['node',str(HERE/'math.cjs')],input=json.dumps(requests),text=True,env=env))
math=dict(zip(formulas,converted[:len(formulas)],strict=True));inline_math=dict(zip(inline_formulas,converted[len(formulas):],strict=True))

def graph(source):
    lines=source.strip().splitlines(); direction={'flowchart LR':'LR','flowchart TD':'TB'}.get(lines[0]);
    if not direction: raise ValueError('unsupported graph '+lines[0])
    nodes={}; edges=[]
    def node(s):
        match=re.fullmatch(r'([A-Za-z0-9]+)(?:\[(.*?)\])?',s.strip())
        if not match: raise ValueError(s)
        n,label=match.groups()
        if label is not None: nodes[n]=label
        else: nodes.setdefault(n,n)
        return n
    for line in lines[1:]:
        match=re.fullmatch(r'\s*(.*?)\s*-->\s*(?:\|([^|]+)\|\s*)?(.*?)\s*',line)
        if not match:raise ValueError(line)
        a,label,b=match.groups(); edges.append((node(a),node(b),label or ''))
    q=lambda x:json.dumps(x,ensure_ascii=False)
    code='digraph G { graph [rankdir='+direction+',bgcolor="transparent",pad=".12"];node [shape=box,style="rounded,filled",fillcolor="#e2f0ed",color="#648b84",fontname="DejaVu Sans",fontsize=11];edge [color="#718f91",fontname="DejaVu Sans",fontsize=9];'
    code+=''.join(f'{n}[label={q(label)}];' for n,label in nodes.items())
    code+=''.join(f'{a}->{b}[label={q(label)}];' for a,b,label in edges)+'}'
    svg=subprocess.check_output(['dot','-Tsvg'],input=code,text=True);svg=svg[svg.index('<svg'):]
    return '<figure class="diagram">'+svg+'<details><summary>Исходник схемы</summary><pre>'+html.escape(source)+'</pre></details></figure>'

class Renderer(mistune.HTMLRenderer):
    def __init__(self,path):super().__init__(escape=False);self.path=path
    def link(self,text,url,title=None):
        if not re.match(r'^https?://',url) and url.endswith('.md'):
            path=(self.path.parent/url).resolve()
            if path not in paths: raise ValueError('Unmapped lesson link '+str(path))
            url='#'+paths[path]
        return super().link(text,url,title)
    def block_code(self,code,info=None):
        lang=(info or '').split(' ')[0]; id=code.strip()
        if lang=='learn-lab':
            lab=next(x for x in labs if x['id']==id)
            return f'<section class="lab"><div class="eyebrow">INTERACTIVE LAB</div><h3>{html.escape(lab["question"])}</h3><button class="launch" data-lab="{id}">Запустить эксперимент</button><div class="lab-host"></div><p>{html.escape(lab["challenge"])}</p></section>\n'
        if lang=='learn-challenge':return f'<section class="lab"><div class="eyebrow">BUILD CHALLENGE</div><button class="launch" data-challenge="{html.escape(id)}">Открыть редактор и тесты</button><div class="lab-host"></div></section>\n'
        if lang=='learn-source':return '<details class="source"><summary>Исходный исполняемый код</summary><pre><code>'+html.escape((ROOT/registry[id]).read_text())+'</code></pre></details>\n'
        if lang=='learn-progress':return f'<aside class="self-check"><label><input type="checkbox" data-progress="{id}"> Самостоятельно освоил механизм (самооценка)</label><small>Это локальная отметка, не подтверждение готовности урока.</small></aside>\n'
        if lang=='mermaid':return graph(code)
        if lang=='math':return '<div class="formula">'+math[id]+'</div>\n'
        return super().block_code(code,info)

pages=[]
for l in lessons:
    body=texts[l['id']]
    renderer=Renderer(ROOT/l['document'])
    md=mistune.create_markdown(renderer=renderer,plugins=['table','strikethrough','task_lists','math'])
    renderer.register('inline_math',lambda _,tex:inline_math[tex])
    pages.append({**l,'html':md(body),'search':re.sub(r'\s+',' ',texts[l['id']])})

# Reuse tested standalone exporters; select the requested lab before script initialization.
exporters={'first-scene':'first-scene-preview','game-state':'preview','spatial-labs':'spatial-preview','object-labs':'object-preview','camera-labs':'camera-preview','time-labs':'time-preview','input-labs':'input-preview','crystal-collector':'crystal-preview'}
exports={};lab_group={}
with TemporaryDirectory() as tmp:
    for group,script in exporters.items():
        out=Path(tmp)/f'{group}.html';subprocess.run(['node',str(ROOT/f'tools/project/export-{script}.mjs'),str(out)],check=True)
        page=out.read_text(); exports[group]=page
    for id,source in registry.items():
        group=Path(source).parent.name
        if group in exports:lab_group[id]=group

def safe_json(o):return json.dumps(o,ensure_ascii=False).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
payload={'lessons':pages,'levels':manifest['levels'],'labs':labs,'labGroup':lab_group,'exports':exports,'assessment':json.loads((ROOT/'curriculum/beginner-assessment.json').read_text()),'challengeSpecs':[{k:c[k] for k in ('id','title','lesson','prompt')} for c in json.loads((ROOT/'curriculum/challenges.json').read_text())['challenges']],'challenges':json.loads(subprocess.check_output(['node',str(ROOT/'tools/project/challenge-frame.mjs')],text=True))}
template=(HERE/'shell.html').read_text(); result=template.replace('/*__STYLE__*/',(HERE/'style.css').read_text()).replace('/*__DATA__*/',safe_json(payload)).replace('/*__SCRIPT__*/',((ROOT/'apps/documentation/src/components/challenge-drafts.mjs').read_text().replace('export ', '')+'\n'+(ROOT/'apps/documentation/src/components/learning-hub.mjs').read_text().replace('export ', '')+'\n'+(HERE/'runtime.js').read_text()))
output=Path(sys.argv[1] if len(sys.argv)>1 else 'learn-engine-offline.html');output.write_text(result)
print(f'Offline preview: {len(pages)} lessons, {len(lab_group)} labs, {len(formulas)} display + {len(inline_formulas)} inline formulas; {output.stat().st_size} bytes')
