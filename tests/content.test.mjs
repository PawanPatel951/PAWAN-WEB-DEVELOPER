import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateContent} from '../scripts/validate-content.mjs';
import {handler} from '../netlify/functions/portfolio.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../src/data/portfolio.json',import.meta.url),'utf8'));
test('snapshot is valid and has resume projects',()=>{
  assert.equal(validateContent(data),data);
  assert.equal(data.projects.length,5);
  for(const id of data.resume[0].projectIds)assert.ok(data.projects.some(p=>p.id===id));
});
test('invalid record and unsafe links are rejected',()=>{
  let copy=structuredClone(data);copy.projects[0].live='javascript:alert(1)';assert.throws(()=>validateContent(copy),/HTTPS/);
  copy=structuredClone(data);copy.hero=[];assert.throws(()=>validateContent(copy),/hero/);
  copy=structuredClone(data);copy.projects.push(copy.projects[0]);assert.throws(()=>validateContent(copy),/duplicate/);
});
test('public CMS refuses writes',async()=>{assert.equal((await handler({httpMethod:'POST'})).statusCode,405);});
test('unconfigured CMS responds without external requests',async()=>{const previous=process.env.GAS_PUBLIC_URL;delete process.env.GAS_PUBLIC_URL;try{assert.equal((await handler({httpMethod:'GET'})).statusCode,503);}finally{if(previous)process.env.GAS_PUBLIC_URL=previous;}});
