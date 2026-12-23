"""Bundle the portable preview without dependencies."""
import base64, json, pathlib, sys
root = pathlib.Path(__file__).parent
html = (root/'index.html').read_text()
css = (root/'style.css').read_text().replace('.scene{background-image:url(assets/garage.png)}','.scene{background-image:var(--garage)}')
for asset in (root/'assets').glob('*.png'):
    css = css.replace('assets/'+asset.name, 'data:image/png;base64,'+base64.b64encode(asset.read_bytes()).decode())
data = (root/'content.json').read_text()
html = html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html = html.replace('<script src="game.js"></script>', '<script>window.GARAGE='+data.replace('</','<\\/')+';\n'+(root/'game.js').read_text()+'</script>')
pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'Lab-Life-Garage.html').write_text(html)
