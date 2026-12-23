import sys,glob
from PIL import Image,ImageDraw
pat,out,n=sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 6
a,b=(int(x) for x in (sys.argv[4].split(':') if len(sys.argv)>4 else (0,999)))
f=sorted(glob.glob(pat))[a:b]; ims=[Image.open(x).convert('RGB') for x in f]
w=330; ims=[i.resize((w,i.height*w//i.width),Image.LANCZOS) for i in ims]; h=max(i.height for i in ims); r=-(-len(ims)//n)
S=Image.new('RGB',(n*(w+8),r*(h+22)),'white');d=ImageDraw.Draw(S)
for k,(i,x) in enumerate(zip(ims,f)): S.paste(i,(k%n*(w+8),k//n*(h+22)+16)); d.text((k%n*(w+8)+4,k//n*(h+22)+2),x.split('/')[-1],fill='black')
S.save(out)
