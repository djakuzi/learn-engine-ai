// Dependency-free isometric educational fallback. The game model is shared with WebGL.
export function mountPreviewRenderer(host){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 760 470');svg.setAttribute('role','img');svg.setAttribute('aria-label','Изометрическая проекция арены Crystal Collector');svg.classList.add('crystal-scene');host.append(svg);
  const project=(x,y,z)=>[380+(x-z)*23,250+(x+z)*11-y*27];
  const polygon=(points,fill,stroke='none')=>`<polygon points="${points.map(p=>project(...p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-linejoin="round"/>`;
  const line=(a,b,color,width=1)=>`<line x1="${project(...a)[0]}" y1="${project(...a)[1]}" x2="${project(...b)[0]}" y2="${project(...b)[1]}" stroke="${color}" stroke-width="${width}"/>`;
  const box=(x,z,w,h,d,colors)=>{const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;return polygon([[a,0,e],[b,0,e],[b,h,e],[a,h,e]],colors[0])+polygon([[b,0,c],[b,0,e],[b,h,e],[b,h,c]],colors[1])+polygon([[a,h,c],[b,h,c],[b,h,e],[a,h,e]],colors[2]);};
  const shadow=(x,z,r)=>{const [a,b]=project(x,.02,z);return `<ellipse cx="${a}" cy="${b}" rx="${r*31}" ry="${r*13}" fill="#040d18" opacity=".55"/>`;};
  const crystal=(c,time)=>{const {x,z,id}=c,y=1.05+Math.sin(time*3+id)*.13,r=.43;const top=[x,y+.9,z],bottom=[x,y-.65,z],ring=[[x-r,y,z],[x,y,z+r],[x+r,y,z],[x,y,z-r]];return shadow(x,z,.65)+polygon([top,ring[0],ring[1]],'#9cffe8')+polygon([top,ring[1],ring[2]],'#29bfa4')+polygon([top,ring[2],ring[3]],'#5ae8cf')+polygon([bottom,ring[0],ring[1]],'#36bca9')+polygon([bottom,ring[1],ring[2]],'#11796d')+polygon([top,ring[1],bottom],'none','#d2fff5');};
  let base='<rect width="760" height="470" rx="12" fill="#0a1525"/>';
  base+=polygon([[-7,-.55,7],[7,-.55,7],[7,0,7],[-7,0,7]],'#1b3346')+polygon([[7,-.55,-7],[7,-.55,7],[7,0,7],[7,0,-7]],'#132739')+polygon([[-7,0,-7],[7,0,-7],[7,0,7],[-7,0,7]],'#203e4a','#5a8b8b');
  for(let i=-7;i<=7;i++){base+=line([i,0,-7],[i,0,7],'#355460')+line([-7,0,i],[7,0,i],'#355460');}
  base+=line([-7,.04,-7],[7,.04,-7],'#7ab6ac',2)+line([-7,.04,-7],[-7,.04,7],'#7ab6ac',2);
  return {render(state,debug){const p=state.player;let html=base;
    if(debug){const ring=Array.from({length:48},(_,i)=>{const a=i/48*Math.PI*2;return [p.x+Math.cos(a)*.85,.03,p.z+Math.sin(a)*.85];});html+=polygon(ring,'#e9b65b22','#ffd48b');html+=line([p.x,.05,p.z],[p.x+1.6,.05,p.z],'#ff8b8b',2)+line([p.x,.05,p.z],[p.x,.05,p.z+1.6],'#80aaff',2);}
    const objects=state.crystals.filter(c=>!c.collected).map(c=>({...c,kind:'crystal'}));objects.push({...p,kind:'player'});
    for(const o of objects.sort((a,b)=>a.x+a.z-b.x-b.z)){if(o.kind==='crystal')html+=crystal(o,state.elapsed);else html+=shadow(o.x,o.z,.65)+box(o.x,o.z,.9,.95,.9,['#ac6b34','#875022','#ffcf81'])+box(o.x,o.z,.46,1.27,.46,['#d69854','#a16736','#ffe4aa']);}
    html+='<text x="24" y="30" font-size="13" fill="#9cb7cc" font-family="monospace">ISOMETRIC PREVIEW / XZ</text>';svg.innerHTML=html;
  },dispose(){svg.remove();}};
}
