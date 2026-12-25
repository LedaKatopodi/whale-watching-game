import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/worker.js';

const kv=()=>{const m=new Map();return {
  get:async k=>m.get(k)?.v??null,
  getWithMetadata:async k=>({value:m.get(k)?.v??null,metadata:m.get(k)?.m??null}),
  put:async(k,v,o)=>void m.set(k,{v,m:o?.metadata??null})}};
const A='a'.repeat(32),B='b'.repeat(32);
const call=(env,path,method='GET',body,key)=>worker.fetch(new Request('https://example.test'+path,{method,body,headers:key?{'x-edit-key':key}:{}}),env);

test('serves the page, and 404s elsewhere',async()=>{
  const r=await call({},'/');
  assert.equal(r.status,200);
  assert.match(await r.text(),/<title>Whale Watching<\/title>[\s\S]*KRILL_API=true/);
  assert.equal((await call({},'/nope')).status,404);
});
test('creates and reads a quiz',async()=>{
  const env={QUIZZES:kv()},{id}=await (await call(env,'/api/quiz','POST','kz-abc',A)).json();
  assert.match(id,/^[A-Z2-9]{6}$/);
  assert.deepEqual(await (await call(env,'/api/quiz/'+id)).json(),{code:'kz-abc'});
  assert.equal((await call(env,'/api/quiz/ZZZZZZ')).status,404);
});
test('only the maker can replace a quiz',async()=>{
  const env={QUIZZES:kv()},{id}=await (await call(env,'/api/quiz','POST','kz-abc',A)).json();
  assert.equal((await call(env,'/api/quiz/'+id,'PUT','kz-bad',B)).status,403);
  assert.equal((await call(env,'/api/quiz/'+id,'PUT','kz-new',A)).status,200);
  assert.equal((await (await call(env,'/api/quiz/'+id)).json()).code,'kz-new');
});
test('a quiz without a key belongs to the first key that saves it',async()=>{
  const env={QUIZZES:kv()};await env.QUIZZES.put('OLD222','kz-old');
  assert.equal((await call(env,'/api/quiz/OLD222','PUT','kz-old',A)).status,200);
  assert.equal((await call(env,'/api/quiz/OLD222','PUT','kz-old',B)).status,403);
});
test('refuses bad input and missing storage',async()=>{
  const env={QUIZZES:kv()};
  assert.equal((await call(env,'/api/quiz','POST','<script>',A)).status,400);
  assert.equal((await call(env,'/api/quiz','POST','kz-abc')).status,400);
  assert.equal((await call(env,'/api/quiz','POST','kz-'+'a'.repeat(60001),A)).status,413);
  assert.equal((await call({},'/api/quiz/ABCDEF')).status,500);
});
