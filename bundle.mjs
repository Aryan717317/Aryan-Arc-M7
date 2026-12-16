import {readFileSync as read, writeFileSync as write} from 'node:fs'
const page=read('out/index.html','utf8')
const src=page.match(/<script [^>]*src="([^"]+)"/)[1]
const styles=page.match(/<link [^>]*href="([^"]+\.css)"/)[1]
const local=path=>read('out/'+path,'utf8')
const asset=name=>{
 const mime={svg:'image/svg+xml',webp:'image/webp',ttf:'font/ttf',pdf:'application/pdf'}[name.split('.').pop()]
 return 'data:'+mime+';base64,'+read('out/assets/'+name).toString('base64')
}
const embed=s=>s.replace(/(?:\.\.?\/|\/)assets\/(portrait\.webp|sprite\.webp|barlow\.ttf|anton\.ttf|instrument\.ttf|arc\.svg|Aryan-Bharat-Kumar\.pdf)/g,(_,name)=>asset(name))
const licenses=['barlow-OFL.txt','instrument-OFL.txt','anton-OFL.txt','three-LICENSE.txt','third-party.txt'].map(n=>local('assets/'+n)).join('\n')
const html=embed(page.replace(/<script [^>]+><\/script>/,'').replace(/<link [^>]*\.css"[^>]*>/,()=>'<style>'+local(styles)+'</style>')
  .replace('</body>',()=>'<script type="module">'+local(src).replace(/<\/script/gi,'<\\/script')+'</script>\n<!--'+licenses+'-->\n</body>'))
if(html.includes('./assets/portrait.webp')||!html.includes('data:image/webp'))throw new Error('Check local assets')
write('Aryan-Arc-V4.html',html)
