const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src data: blob:; connect-src 'self'; worker-src blob: 'self'";
http.createServer((q,r)=>{ let f=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(f.endsWith('/')) f+='index.html';
  fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.json')?'application/json':'text/plain','Content-Security-Policy':CSP}); r.end(d); }); }).listen(8765);
