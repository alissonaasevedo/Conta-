import os,shutil,sys
D=os.path.dirname(os.path.abspath(__file__))
R=lambda f:open(os.path.join(D,f)).read()
js=''.join(R(f) for f in ['01_util.js','02_core.js','03_grava.js','04_regras.js','05_render.js','06_forms.js','07_ex.js','08_parser.js','09_events.js','10_importar.js','11_store.js','12_init.js'])
def page(pwa):
    return ('<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
     '<title>Contaê! · contas da casa</title>\n<meta name="claude:search" content="App de contas da casa para um casal: o que vence no mês, o que já foi pago, entradas, sobra prevista e o acerto entre os dois. Lança contas escrevendo uma frase, marca como paga com um toque e mostra resumo com gráficos. Visual escuro e sóbrio de app de investimentos, com detalhes dourados e cartão de carteira.">\n<meta name="theme-color" content="#0B0B0D">\n<meta name="description" content="As contas da casa, do casal e da clínica num lugar só.">\n'
     +pwa+'\n<style>\n'+R('style.css')+'</style>\n</head>\n'+R('body.html')+'<script>\n{\n'+js+'\n}\n</script>\n</body>\n</html>\n')
PWA='''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Contaê!">
<script src="config.js"></script>'''
out=sys.argv[1]
os.makedirs(out+'/repo',exist_ok=True);os.makedirs(out+'/art',exist_ok=True)
open(out+'/repo/index.html','w').write(page(PWA))
open(out+'/art/index.html','w').write(page('<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">'))
for d in ('repo','art'):
    for sub in ('fonts','icons'):
        shutil.copytree(os.path.join(D,'..',sub),out+'/'+d+'/'+sub,dirs_exist_ok=True)
print(len(page(PWA)))
