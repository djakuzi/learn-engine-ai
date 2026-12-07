// A deliberately conservative source rule, not a substitute for the real MDX compiler.
// Lessons are portable Markdown: inline code and math own syntax; raw JSX is limited
// to the explicitly supported disclosure elements.
export function findUnsafeMdxProse(source) {
  const issues=[];
  let fence=null,frontmatter=false;
  const lines=source.split(/\r?\n/);
  for(const [index,line] of lines.entries()){
    if(index===0&&line==='---'){frontmatter=true;continue;}
    if(frontmatter){if(line==='---')frontmatter=false;continue;}
    const marker=line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if(fence){if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length&&!marker[2].trim())fence=null;continue;}
    if(marker){fence=marker[1];continue;}
    if(/^\s*<details>\s*<summary>/.test(line))issues.push({line:index+1,text:line});
    // Mask code spans, inline TeX, escaped punctuation, and the two allowed HTML tags.
    const prose=line.replace(/(`+)(.*?)\1/g,'').replace(/(?<!\\)\$[^$\n]+(?<!\\)\$/g,'').replace(/\\[{}<>\\]/g,'').replace(/<\/?(?:details|summary)>/g,'');
    if(/[{}<]/.test(prose))issues.push({line:index+1,text:line});
  }
  return issues;
}
