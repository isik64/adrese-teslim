import sys,time,json,subprocess
srv=subprocess.Popen(['node','/home/claude/tools/serve.js','.'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
from playwright.sync_api import sync_playwright
out=sys.argv[1]; steps=sys.argv[2:]
ML=open('node_modules/maplibre-gl/dist/maplibre-gl.js','rb').read()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    cx=b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True,is_mobile=True)
    pg=cx.new_page(); logs=[]
    pg.on('console',lambda m:logs.append(m.type+': '+m.text) if 'GL Driver' not in m.text and 'TUNNEL' not in m.text and 'AudioContext' not in m.text else None)
    pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)))
    pg.route('https://cdn.jsdelivr.net/**',lambda r:r.fulfill(body=ML,content_type='application/javascript'))
    pg.goto('http://localhost:8765/'); n=0
    for s in steps:
        if s.startswith('w'): time.sleep(float(s[1:]))
        elif s.startswith('m:'): x,y=s[2:].split(','); pg.mouse.click(float(x),float(y))
        elif s.startswith('e:'):
            try: logs.append('EVAL '+json.dumps(pg.evaluate(s[2:]),ensure_ascii=False)[:700])
            except Exception as e: logs.append('EVALERR '+str(e)[:300])
        elif s=='s': n+=1; pg.screenshot(path=f'{out}{n}.png')
    print('\n'.join(logs[:40])); b.close()
finally:
  srv.terminate()
