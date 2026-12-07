// A normal Markdown code fence remains readable on GitHub.
export default function learnLab() {
  return (tree) => {
    function walk(node) {
      if (!node.children) return;
      node.children = node.children.map(child => {
        // GitHub renders math fences; remark-math normally parses dollar delimiters.
        // Supply the same mdast data shape so rehype-katex handles portable fences.
        if (child.type === 'code' && child.lang === 'math') {
          const value = child.value;
          return {type:'math',value, data:{hName:'pre',hChildren:[{type:'element',tagName:'code',properties:{className:['language-math','math-display']},children:[{type:'text',value}]}]}};
        }
        if (child.type === 'code' && ['learn-lab','learn-source','learn-progress','learn-challenge'].includes(child.lang)) {
          const id = child.value.trim();
          if (!/^[a-zA-Z0-9-]+$/.test(id)) throw new Error(`Invalid ${child.lang} ID: ${id}`);
          const name = {'learn-lab':'LearnLab','learn-source':'LearnSource','learn-progress':'LearnProgress','learn-challenge':'LearnChallenge'}[child.lang];
          return { type:'mdxJsxFlowElement', name, attributes:[{type:'mdxJsxAttribute',name:'id',value:id}], children:[] };
        }
        walk(child); return child;
      });
    }
    walk(tree);
  };
}
