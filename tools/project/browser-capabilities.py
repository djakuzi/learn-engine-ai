"""Fail-closed WebGL2 probe: draw a real triangle and read its center pixel.
Not a substitute for testing the two Three.js scenes in the built site.
"""
from os import environ
from playwright.sync_api import sync_playwright

PROBE = '''() => {
 const canvas=document.createElement('canvas');canvas.width=canvas.height=16;
 const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true});
 if(!gl)return {ok:false,reason:'WebGL2 context unavailable'};
 const shaders=[];let program,buffer,vao;
 try {
  const compile=(kind,source)=>{const s=gl.createShader(kind);shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,`#version 300 es
  in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;out vec4 color;void main(){color=vec4(0.,1.,0.,1.);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);vao=gl.createVertexArray();gl.bindVertexArray(vao);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);gl.viewport(0,0,16,16);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
  const pixel=new Uint8Array(4);gl.readPixels(8,8,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);const error=gl.getError();return {ok:error===gl.NO_ERROR&&pixel[1]===255&&pixel[0]===0&&pixel[2]===0,pixel:[...pixel],error,version:gl.getParameter(gl.VERSION)};
 }catch(e){return {ok:false,reason:String(e)}}finally{if(buffer)gl.deleteBuffer(buffer);if(vao)gl.deleteVertexArray(vao);if(program)gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));gl.getExtension('WEBGL_lose_context')?.loseContext();}
}'''
if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        page=browser.new_page();result=page.evaluate(PROBE);print(result);browser.close()
    if not result['ok']:raise SystemExit(1)
