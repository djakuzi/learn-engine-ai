import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateLockfile} from './lockfile.mjs';
const root={name:'learn-engine',version:'0.1.0',workspaces:['apps/documentation'],dependencies:{three:'0.180.0'}};
const site={name:'learn-engine-documentation',version:'0.1.0',dependencies:{react:'19.1.1'}};
const fixture=()=>({lockfileVersion:3,packages:{'':structuredClone(root),'apps/documentation':structuredClone(site),'node_modules/learn-engine-documentation':{resolved:'apps/documentation',link:true}}});
test('lockfile structure matches workspace manifests',()=>assert.deepEqual(validateLockfile(fixture(),root,site),[]));
test('lockfile rejects stale dependency declarations',()=>{const l=fixture();l.packages[''].dependencies.three='0.179.0';assert.ok(validateLockfile(l,root,site).some(e=>e.includes('dependencies')));});
test('lockfile rejects missing workspace link and incompatible format',()=>{const l=fixture();delete l.packages['node_modules/learn-engine-documentation'];assert.ok(validateLockfile(l,root,site).some(e=>e.includes('workspace link')));assert.ok(validateLockfile({lockfileVersion:2},root,site).length);});
