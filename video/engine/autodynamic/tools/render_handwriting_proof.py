#!/usr/bin/env python3
"""Independent CPU proof of the compiled ordered pen paths (not a Remotion render)."""
import json,math,subprocess,wave,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
ROOT=Path(__file__).resolve().parents[4]; E=Path(__file__).resolve().parents[1]; P=json.loads((E/'examples/handwriting_2027.compiled.json').read_text()); strokes=P['compiledBoard']['strokes']; W,H=1280,720; F=30; D=P['durationFrames']/P['fps']; scale=W/1920
out=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'proofs/Ordered_Handwriting_Proof.mp4';out.parent.mkdir(parents=True,exist_ok=True)
font=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
small=font(16); title=font(24); tiny=font(13)
base=Image.new('RGB',(W,H),'#F5F5F7'); d=ImageDraw.Draw(base)
for y in range(20, H,37):
 for x in range(20,W,37):
  if (x-20)%148==0 and (y-20)%148==0:d.line((x-3,y,x+3,y),fill='#D1D1D6');d.line((x,y-3,x,y+3),fill='#D1D1D6')
  else:d.ellipse((x,y,x+1,y+1),fill='#D9D9DD')
shadow=Image.new('RGBA',(W,H));ds=ImageDraw.Draw(shadow);ds.rounded_rectangle((173,108,1110,602),radius=15,fill=(24,30,48,42));base=Image.alpha_composite(base.convert('RGBA'),shadow.filter(ImageFilter.GaussianBlur(14))).convert('RGB');d=ImageDraw.Draw(base);d.rounded_rectangle((173,100,1107,593),radius=12,fill='white',outline='#E1E2E7');d.text((201,125),'AITECHAPP  /  ORDERED PEN-STROKE PROOF',font=small,fill='#152747');d.line((201,155,1080,155),fill='#E6E6EB',width=1)
d.text((174,38),'V9.2  /  HANDWRITING ENGINE',font=title,fill='#111114');d.text((175,67),'Original trajectories • no font reveal • 30 fps CPU proof',font=tiny,fill='#6D737D')
d.text((174,645),'Pen tip follows ink geometry. Silence during every lift.',font=small,fill='#64748B');
def smooth(t):t=min(1,max(0,t));return t*t*(3-2*t)
def part(p,u):
 lengths=[math.dist(a,b) for a,b in zip(p,p[1:])];left=sum(lengths)*u;v=[p[0]]
 for a,b,l in zip(p,p[1:],lengths):
  if left>=l:v.append(b);left-=l
  else:
   r=left/l if l else 0;v.append([a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r]);break
 return v
def xy(p):return (173+p[0]*scale,100+p[1]*scale)
# Use exact contact frame mask for audio; source waveform is existing procedural writing foley.
rate=24000; wav=out.with_suffix('.wav')
with wave.open(str(Path(__import__('os').environ.get('AUTODYNAMIC_ASSETS') or ROOT/'video/public/v9')/'sfx/write_marker.wav'),'rb') as w:
 raw=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768; sr=w.getframerate()
 if sr!=rate:raw=np.interp(np.arange(round(len(raw)*rate/sr))*sr/rate,np.arange(len(raw)),raw)
audio=np.zeros(round(D*rate))
for s in strokes:
 a=round(s['start']/60*rate);b=round(s['end']/60*rate);n=b-a;sig=np.resize(raw,n)*.28;fade=min(36,n//2);sig[:fade]*=np.linspace(0,1,fade);sig[-fade:]*=np.linspace(1,0,fade);audio[a:b]=sig
with wave.open(str(wav),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes((audio*32767).astype('<i2').tobytes())
cmd=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-','-i',str(wav),'-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',str(out)]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for k in range(round(D*F)):
 f=k*60/F;im=base.copy();d=ImageDraw.Draw(im);active=None;tip=None;down=False;prev=None;nexts=None
 for s in strokes:
  if f<s['start']:
   nexts=s;break
  if f>=s['end']:q=s['points'];prev=s
  else:q=part(s['points'],smooth((f-s['start'])/max(1,s['end']-s['start']-1)));active=s;tip=q[-1];down=True
  coords=[xy(a) for a in q];col=s.get('color','#152747');width=4 if s['pen']=='marker' else 2
  if len(coords)>1:d.line(coords,fill=col,width=width,joint='curve')
  for a in coords[::max(1,len(coords)-1)]:d.ellipse((a[0]-width/2,a[1]-width/2,a[0]+width/2,a[1]+width/2),fill=col)
 if tip is None and prev and nexts and nexts['start']-prev['end']<=12:
  a=prev['points'][-1];b=nexts['points'][0];u=smooth((f-prev['end'])/max(1,nexts['start']-prev['end']));tip=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-5*math.sin(u*math.pi)]
 if tip is not None:
  x,y=xy(tip);ang=math.radians(33 if down else 47);vx,vy=math.sin(ang),-math.cos(ang);nx,ny=-vy,vx;end=(x+vx*54,y+vy*54);d.line((x+3,y+3,end[0]+3,end[1]+3),fill='#D3D4DA',width=9);d.polygon([(x,y),(x+vx*9+nx*4,y+vy*9+ny*4),(end[0]+nx*4,end[1]+ny*4),(end[0]-nx*4,end[1]-ny*4),(x+vx*9-nx*4,y+vy*9-ny*4)],fill='#343B49');d.line((end[0]-vx*9,end[1]-vy*9,end[0],end[1]),fill='#E58A28',width=7)
 status='PEN DOWN' if down else 'PEN UP';d.ellipse((201,555,209,563),fill='#238451' if down else '#9CA3AF');d.text((217,550),status+('  /  '+str(active.get('glyph','markup')) if active else '  /  audio off'),font=tiny,fill='#405067');d.text((997,550),f'{k/F:04.1f}s',font=tiny,fill='#64748B');p.stdin.write(im.tobytes())
 if k==round(D*F)-1:im.save(out.with_suffix('.jpg'),quality=94)
p.stdin.close();assert p.wait()==0;wav.unlink();print(out)
