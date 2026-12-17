"""Build the portable sample, using only the Python standard library."""
from pathlib import Path
import hashlib,json,sys,zipfile,urllib.parse
ROOT=Path(__file__).resolve().parents[1]
APP=ROOT/'app'
OUT=ROOT/'dist'
VERSION='0.1.0'
def examples():
    rows=json.loads((ROOT/'data/examples.json').read_text('utf-8'))
    if len(rows)!=3 or len({s['key'] for s in rows})!=3:
        raise ValueError('Expected three distinct modules')
    for s in rows:
        if len(s['variants'])!=3 or len(s['insight'])!=2:
            raise ValueError(s['key'])
        for v in s['variants']:
            if not v['mark'] or v['text'].count(v['mark'])!=1:
                raise ValueError(v['label'])
    return rows

def html(local=False):
    load=lambda name:(APP/name).read_text('utf-8').rstrip()+'\n'
    text=load('template.html').replace('%%CONNECT%%',"'self'" if local else "'none'")
    css=load('font.css')+'\n'+load('edition.css')
    js=';\n'.join(load(x+'.js') for x in ('basic','earth','paint','notebook28','reader'))
    if local:js='window.IZ_LOCAL=true;\n'+js
    text=text.replace('%%ICON%%',urllib.parse.quote(load('icon.svg'),safe='')).replace('%%CSS%%',css).replace('%%JS%%',js)
    return text.replace('%%DATA%%',json.dumps(examples(),ensure_ascii=False).replace('<',r'\u003c')).encode('utf-8')

def build():
    OUT.mkdir(exist_ok=True)
    data=html()
    (OUT/'Start.html').write_bytes(data)
    filename='Izvod-'+VERSION+'-Demo.zip'
    with zipfile.ZipFile(OUT/filename,'w') as archive:
        files={'Start.html':data,'font-ofl.txt':(APP/'font-ofl.txt').read_bytes(),
               'READ-ME.txt':(ROOT/'packaging/READ-ME.txt').read_bytes(),
               'Start-Mac.command':(ROOT/'packaging/Start-Mac.command').read_bytes()}
        for name,body in files.items():
            f=zipfile.ZipInfo('Izvod/'+name,(2026,12,17,0,0,0))
            f.create_system=3
            f.external_attr=(0o100755 if name.endswith('.command') else 0o100644)<<16
            archive.writestr(f,body,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    sums=''.join(hashlib.sha256((OUT/x).read_bytes()).hexdigest()+'  '+x+'\n' for x in (filename,'Start.html'))
    (OUT/'SHA256SUMS').write_bytes(sums.encode())
    print(sums,end='')
if __name__=='__main__':build()
