// Build-time conversion, no MathJax runtime or fonts shipped to the learner.
const {readFileSync}=require('node:fs');
const {mathjax}=require('mathjax-full/js/mathjax.js');
const {TeX}=require('mathjax-full/js/input/tex.js');
const {SerializedMmlVisitor}=require('mathjax-full/js/core/MmlTree/SerializedMmlVisitor.js');
const {liteAdaptor}=require('mathjax-full/js/adaptors/liteAdaptor.js');
const {RegisterHTMLHandler}=require('mathjax-full/js/handlers/html.js');
const {STATE}=require('mathjax-full/js/core/MathItem.js');
RegisterHTMLHandler(liteAdaptor());
const doc=mathjax.document('',{InputJax:new TeX()});
const visitor=new SerializedMmlVisitor();
const formulas=JSON.parse(readFileSync(0,'utf8'));
const output=formulas.map(s=>visitor.visitTree(doc.convert(s.tex,{display:s.display,end:STATE.CONVERT})));
if(output.some(x=>x.includes('<merror')))throw Error('Invalid TeX formula');
process.stdout.write(JSON.stringify(output));
