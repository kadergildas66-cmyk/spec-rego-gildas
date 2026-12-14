import { test } from 'node:test'; import assert from 'node:assert/strict';
import { evaluate } from '../src/evaluate.js';
test('assign', ()=>assert.deepEqual(evaluate('package a\np := 1'), {p:1}));
test('rule if', ()=>assert.deepEqual(evaluate('package a\np := 1\nq if { p == 1 }'), {p:1, q:true}));
test('default', ()=>assert.deepEqual(evaluate('package a\ndefault p := false\np := true if { 1 == 1 }'), {p:true}));
test('input', ()=>assert.deepEqual(evaluate('package a\np if { input.x == 5 }', {x:5}), {p:true}));
test('array count', ()=>assert.deepEqual(evaluate('package a\np := count([1,2,3])'), {p:3}));
