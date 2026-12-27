import sys,zipfile,pickle,io,numpy as np,cv2,onnx,onnxruntime as ort
from onnx import helper as H,numpy_helper as N,TensorProto as T
from collections import OrderedDict
pth,src,dst=sys.argv[1:4]
z=zipfile.ZipFile(pth); root=z.namelist()[0].split('/')[0]
class St: pass
def rebuild(st,off,size,stride,*a):
    n=int(np.prod(size)); return st[off:off+n].reshape(size).copy()
class U(pickle.Unpickler):   # hanya tipe tensor yang diizinkan
    def find_class(s,m,n):
        if n=='OrderedDict': return OrderedDict
        if n=='_rebuild_tensor_v2': return rebuild
        if n in('FloatStorage','HalfStorage'): return {'FloatStorage':np.float32,'HalfStorage':np.float16}[n]
        raise Exception((m,n))
    def persistent_load(s,p): return np.frombuffer(z.read(f'{root}/data/{p[2]}'),p[1])
d=U(io.BytesIO(z.read(f'{root}/data.pkl'))).load(); d=d.get('params',d.get('params_ema',d))
keys=sorted({int(k.split('.')[1]) for k in d}); nodes=[];ini=[];x='x'
for i in keys:
    w=d[f'body.{i}.weight'].astype(np.float32);o=f'h{i}'
    if w.ndim==4:
        ini+=[N.from_array(w,f'w{i}'),N.from_array(d[f'body.{i}.bias'].astype(np.float32),f'b{i}')]
        nodes.append(H.make_node('Conv',[x,f'w{i}',f'b{i}'],[o],pads=[1]*4,kernel_shape=[3,3]))
    else:
        ini.append(N.from_array(w.reshape(-1,1,1),f'w{i}'));nodes.append(H.make_node('PRelu',[x,f'w{i}'],[o]))
    x=o
ini.append(N.from_array(np.array([1,1,4,4],np.float32),'sc'))
nodes+=[H.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'),H.make_node('Resize',['x','','sc'],['up'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'),H.make_node('Add',['ps','up'],['y'])]
g=H.make_graph(nodes,'g',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',T.FLOAT,None)],ini)
m=H.make_model(g,opset_imports=[H.make_opsetid('',13)]);m.ir_version=8
s=ort.InferenceSession(m.SerializeToString(),providers=['CPUExecutionProvider'])
im=cv2.imread(src)[:,:,::-1].astype(np.float32)/255;h,w=im.shape[:2];P=16;B=480
out=np.zeros((h*2,w*2,3),np.uint8);pad=np.pad(im,((P,P),(P,P),(0,0)),'reflect')
for y in range(0,h,B):
  for x0 in range(0,w,B):
    bh,bw=min(B,h-y),min(B,w-x0);t=pad[y:y+bh+2*P,x0:x0+bw+2*P].transpose(2,0,1)[None]
    r=s.run(None,{'x':np.ascontiguousarray(t)})[0][0].transpose(1,2,0)[P*4:(P+bh)*4,P*4:(P+bw)*4]
    r=cv2.resize(r,(bw*2,bh*2),interpolation=cv2.INTER_AREA);out[y*2:(y+bh)*2,x0*2:(x0+bw)*2]=(np.clip(r,0,1)*255+.5).astype(np.uint8)
cv2.imwrite(dst,out[:,:,::-1]);print(out.shape)
