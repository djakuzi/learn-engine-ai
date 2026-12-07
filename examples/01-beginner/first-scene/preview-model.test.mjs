import {test} from 'node:test';
import assert from 'node:assert/strict';
import {previewCamera,previewView,previewProject,previewLine,previewScene} from './preview-model.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
test('camera looks at origin with positive depth, symmetric field of view',()=>{for(const x of [-6,-4,0,4,6]){const c=previewCamera(x,1.5);const p=previewProject(previewView([0,0,0],c),c);close(p[0],0);close(p[1],0);close(p[2],Math.hypot(x,3,5));}});
test('perspective shrinks with depth, aspect affects horizontal dimension only',()=>{const c=previewCamera(4,2),a=previewProject([1,1,2],c),b=previewProject([1,1,4],c);close(a[0],2*b[0]);close(a[1],2*b[1]);close(a[1],2*a[0]);assert.equal(previewProject([1,1,-1],c),null);});
test('grid line crossing near plane is clipped to positive depth',()=>{const c=previewCamera(0,1);const line=previewLine(c.eye,[0,0,0],c);assert.ok(line);close(line[0][2],.1);assert.ok(line.flat().every(Number.isFinite));assert.equal(previewLine(c.eye,[0,4,6],c),null);});
test('scene renders all objects, finite coordinates, far-to-near order throughout slider range',()=>{for(const x of [-6,-4,0,4,6])for(const count of [0,1,3,5]){const s=previewScene(count,x,1.6);assert.equal(new Set(s.polygons.map(f=>f.object)).size,count);assert.ok(s.grid.length>0);assert.ok(s.polygons.every(f=>f.points.flat().every(Number.isFinite)));assert.ok(s.polygons.every((f,i)=>i===0||s.polygons[i-1].depth>=f.depth));}});
test('invalid object count and camera are rejected',()=>{assert.throws(()=>previewScene(6,4,1),RangeError);assert.throws(()=>previewScene(1,NaN,1),RangeError);assert.throws(()=>previewScene(1,4,0),RangeError);});
