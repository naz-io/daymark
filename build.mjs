import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=f=>readFileSync('web/'+f,'utf8')
const css=read('style.css').replace(/url\(\/(.*?)\)/g,(_,path)=>'url(data:'+(path.endsWith('.webp')?'image/webp':'font/woff2')+';base64,'+readFileSync('web/'+path).toString('base64')+')')
const js=read('model.mjs').replace(/^export /gm,'')+'\n'+read('app.mjs').split('// Local server features')[0].replace(/^import .*$/m,'').replace('if(live)refine(i)','')
const licenses=['caveat','cormorant-garamond'].map(f=>readFileSync(f+'-LICENSE.txt','utf8')).join('\n')
const html=read('index.html').replace('<link rel="stylesheet" href="/style.css">',()=>`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; font-src data:; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'"><style>${css}</style>`).replace('<script type="module" src="/app.mjs"></script>',()=>`<script type="module">${js}</script><!--${licenses}-->`)
mkdirSync('docs',{recursive:true})
writeFileSync('docs/index.html',html)
