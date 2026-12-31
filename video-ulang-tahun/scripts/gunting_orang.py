import cv2,numpy as np,onnxruntime as ort,sys
d,m=sys.argv[1:3]; o=ort.SessionOptions(); o.intra_op_num_threads=4
s=ort.InferenceSession(m,o,providers=['CPUExecutionProvider']);n=s.get_inputs()[0].name
for f in('gunung','merah','anggun'):
    im=cv2.imread(f'{d}/{f}.jpg');h,w=im.shape[:2]
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1]/255.
    x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    y=s.run(None,{n:x})[-1].squeeze();y=1/(1+np.exp(-y)); a=cv2.resize(y.astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
    ys,xs=np.where(a>.5);print(f,(w,h),'bbox',xs.min(),ys.min(),xs.max(),ys.max(),flush=True)
    cv2.imwrite(f'{d}/{f}_potong.png',np.dstack([im,(a*255).astype(np.uint8)]))
    bg=np.full_like(im,(180,200,120));p=(im*a[...,None]+bg*(1-a[...,None])).astype(np.uint8);cv2.imwrite(f'{sys.argv[3]}/{f}.jpg',cv2.resize(p,(700,int(h*700/w))))
