import test from 'node:test';import assert from 'node:assert/strict';
import {createAdaptivePolicy,chooseResult} from '../site/mobile-adaptive-v032/adaptive-policy.mjs';
const caps={webgl2:true,maxTextureSize:8192,colourFloat:true};
function move(p,ms,n=40){let t=0;for(let i=0;i<n;i++){p.completed({startMs:t,endMs:t+ms,moving:true});t+=ms+1;}}
test('good reuse stays without probing or changing quality',()=>{const p=createAdaptivePolicy({gpuEligible:true,capabilities:caps});move(p,16,70);assert.equal(p.mode,'reuse');assert.equal(p.snapshot().phase,'settled');});
test('unqualified personalised geometry never enters GPU modes',()=>{const p=createAdaptivePolicy({gpuEligible:false,capabilities:caps,forced:'gpu-reuse'});move(p,90,70);assert.equal(p.mode,'reuse');assert.equal(p.snapshot().gpuEligible,false);});
test('slower moving frames try eligible modes; stall rolls back and blacklists',()=>{const p=createAdaptivePolicy({gpuEligible:true,capabilities:caps});move(p,45,20);assert.equal(p.mode,'gpu-reuse');p.completed({startMs:1000,endMs:1350,moving:true});assert.equal(p.mode,'reuse');assert(p.snapshot().blocked.includes('gpu-reuse'));});
test('fallback is bounded and cannot loop',()=>{const p=createAdaptivePolicy({gpuEligible:true,capabilities:caps});assert(p.fail('allocation'));assert.equal(p.mode,'baseline');assert.equal(p.fail('context'),false);});
test('capability failure blocks GPU independently of device identity',()=>{const p=createAdaptivePolicy({gpuEligible:true,capabilities:{...caps,maxTextureSize:1024}});move(p,90,40);assert.equal(p.mode,'reuse');});
test('selection excludes failed arms and requires material gain',()=>{const base={frames:30,activeMs:1200,maxMs:50};assert.equal(chooseResult([{...base,mode:'reuse',meanMs:40},{...base,mode:'gpu-reuse',meanMs:38}]),'reuse');assert.equal(chooseResult([{...base,mode:'reuse',meanMs:40},{...base,mode:'gpu-reuse',meanMs:20}]),'gpu-reuse');});
test('idle and hidden time do not drive performance selection',()=>{const p=createAdaptivePolicy({gpuEligible:true,capabilities:caps});for(let i=0;i<100;i++)p.completed({startMs:i*200,endMs:i*200+100,moving:false});assert.equal(p.snapshot().results.length,0);});
