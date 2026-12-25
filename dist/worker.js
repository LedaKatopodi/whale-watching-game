// Whale Watching: serves the page and stores quizzes. Cloudflare Worker + one KV namespace.
// Needs one KV namespace, bound to this Worker with the variable name QUIZZES.
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default {
  async fetch(request,env){
    const {pathname}=new URL(request.url);
    if(pathname.startsWith('/api/')&&!env.QUIZZES)return json({error:'Storage is not connected. Add a KV binding named QUIZZES.'},500);
    const m=pathname.match(/^\/api\/quiz\/([A-Z0-9]{6})$/);
    if(m&&request.method==='GET'){const code=await env.QUIZZES.get(m[1]);return code?json({code}):json({error:'Not found'},404)}
    // POST makes a quiz, PUT replaces one. Only a hash of the maker's edit key is stored.
    if(pathname==='/api/quiz'&&request.method==='POST'||m&&request.method==='PUT'){
      if(+request.headers.get('content-length')>60000)return json({error:'Quiz too large'},413);
      const code=await request.text(),key=request.headers.get('x-edit-key')||'';
      if(code.length>60000)return json({error:'Quiz too large'},413);
      if(!/^k[zr]-[A-Za-z0-9-]+$/.test(code)||!/^[0-9a-f]{32}$/.test(key))return json({error:'Not a quiz'},400);
      const k=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))].map(b=>b.toString(16).padStart(2,'0')).join('');
      if(m){
        const old=await env.QUIZZES.getWithMetadata(m[1]);
        if(!old.value)return json({error:'Not found'},404);
        if(old.metadata&&old.metadata.k&&old.metadata.k!==k)return json({error:'Wrong edit key'},403);
      }
      const id=m?m[1]:[...crypto.getRandomValues(new Uint8Array(6))].map(b=>ABC[b%ABC.length]).join('');
      await env.QUIZZES.put(id,code,{metadata:{k}});
      return json({id});
    }
    if(pathname==='/')return new Response(PAGE,{headers:{'content-type':'text/html; charset=utf-8','x-content-type-options':'nosniff'}});
    return new Response('Not found',{status:404});
  }
};
// build.mjs replaces this placeholder with src/index.html.
const PAGE='__PAGE__';
