import warnings;warnings.filterwarnings('ignore')
from pyogrio.raw import read
S='C:/Users/Janus/AppData/Local/Temp/claude/5e43b568d8cec3dd/3e6f7fc0-8b01-4a79-83cf-84b27c82996c/scratchpad/'
def rd(g,l,cols=None,geom=False):
    meta,fids,gm,fields=read(S+g,layer=l,columns=cols,read_geometry=geom)
    names=list(meta['fields'])
    rows=[dict(zip(names,[f[i] for f in fields])) for i in range(len(fields[0]) if fields else 0)]
    if geom:
        for r,gg in zip(rows,gm): r['_wkb']=gg
    return rows,meta
