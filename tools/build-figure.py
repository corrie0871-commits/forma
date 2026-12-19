"""Build FORMA's stylized training suit and rig from CC0 MakeHuman assets.
Run from the project root with Python 3 + NumPy. No third-party software is embedded.
"""
from pathlib import Path
import os,subprocess,base64,struct,hashlib
out=Path('dist/figure-data.mjs').resolve()
work=Path('outputs/body06')
work.mkdir(exist_ok=True,parents=True)
os.chdir(work)
base='https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/'
paths=['3dobjs/base.obj','rigs/default.mhskel','rigs/default_weights.mhw']+['targets/macrodetails/'+n+'.target' for n in ['african-female-young','asian-female-young','caucasian-female-young','universal-female-young-maxmuscle-averageweight']]
for path in paths:
 if not Path(path).name or not Path(Path(path).name).is_file():
  subprocess.run(['curl','--fail','--location','--silent','--show-error',base+path,'-o',Path(path).name],check=True)
import numpy as np,json,collections, pathlib
F=collections.defaultdict(list);V=[];g=''
for l in open('base.obj'):
 if l.startswith('v '):V.append([float(n) for n in l.split()[1:4]])
 if l.startswith('g '):g=l.split()[1]
 if l.startswith('f '):F[g].append([int(n.split('/')[0])-1 for n in l.split()[1:]])
V=np.array(V)
for n,mix in [('african',1/3),('asian',1/3),('caucasian',1/3),('universal',.63)]:
 t=np.loadtxt(n+'-female-young'+('-maxmuscle-averageweight' if n=='universal' else '')+'.target')
 V[t[:,0].astype(int)]+=t[:,1:]*mix
R=json.load(open('default.mhskel'))
W=json.load(open('default_weights.mhw'))['weights']
b=np.unique(np.array(F['body']).flatten())
V[:,1]-=V[b,1].min()
V*=1.72/V[b,1].max()
j=lambda k,end='head':V[R['joints'][R['bones'][k][end]]].mean(axis=0)
V[:,2]-=j('upperleg01.L')[2]
# Collapse the full source rig to 16 independently moving sections.
def bone(name):
 r=9 if name.endswith('.R') else 3
 if name.startswith('upperarm'):return r
 if name.startswith('lowerarm'):return r+1
 if name.startswith(('finger','metacarpal','wrist')):return r+2
 if name.startswith('upperleg'):return r+3
 if name.startswith('lowerleg'):return r+4
 if name.startswith(('toe','foot')):return r+5
 if name.startswith(('clavicle','shoulder')):return 16 if r==9 else 15
 if name.startswith(('root','pelvis','spine05')):return 0
 if name.startswith(('spine','breast','neck01')):return 1
 return 2
w=np.zeros((len(V),17))
for k,weights in W.items():
 for i,f in weights:w[i,bone(k)]+=f
# Smooth a continuous opaque athletic suit over the torso, hips and footwear.
adj=[set() for _ in V]
Q=F['body']+F['helper-l-eye']+F['helper-r-eye']
for q in Q:
 for i,a in enumerate(q):
  adj[a].update([q[(i-1)%4],q[(i+1)%4]])
for _ in range(8):
 P=V.copy()
 for i in b:
  x,y,z=V[i]
  if (.7<y<1.390 and abs(x)<.175 and z>.055) or (.725<y<.92 and abs(x)<.060) or y<.06:
   V[i]=.5*P[i]+.5*P[list(adj[i])].mean(axis=0)
# Compress the toes into the toe box of a training shoe.
for i in b:
 x,y,z=V[i]
 if y<.09:
  V[i,1]=max(.003,y-.004)
  if z>.1: V[i,1]+=.014*max(0,min(1,y/.03))
 if y>1.48 and (abs(x)>.072 or y>1.625 or z<.012):
  # Contoured cap, leaving ears and face uncovered.
  if y>1.62+(z-.07)*.65:
   V[i]+=np.array([x,(y-1.593)*.64,z-.025])*.085
indices=np.unique(np.array(Q).ravel())
index={n:k for k,n in enumerate(indices)}
# Quantize positions to 0.1 mm. Four joint indices and normalized weights.
verts=bytearray()
for i in indices:
 ids=w[i].argsort()[::-1][:4]; wt=w[i,ids]
 if not wt.sum():ids[0]=2;wt[0]=1
 wt=np.rint(255*wt/wt.sum()).astype(int);wt[0]+=255-sum(wt)
 verts.extend(struct.pack('<3h4B4B',*np.round(V[i]*10000).astype(int),*ids,*wt))
quads=np.array([[index[n] for n in q]for q in Q],dtype='<u2').tobytes()
data=base64.b64encode(verts+quads).decode()
out.write_text('// FORMA sports mannequin · CC0 geometry credits in ATTRIBUTION.md\nexport const count='+str(len(indices))+';\nexport const raw=[\n'+',\n'.join("'"+data[i:i+120]+"'" for i in range(0,len(data),120))+"\n].join('');\n")
print(len(verts),len(indices),len(Q),hashlib.sha256(out.read_bytes()).hexdigest())
