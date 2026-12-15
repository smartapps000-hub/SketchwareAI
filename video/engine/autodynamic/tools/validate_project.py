#!/usr/bin/env python3
"""Preflight validator. Demo approximations are explicit; release blocks unsupported assets."""
import json,sys,hashlib,wave,math,os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4];BASE=Path(os.environ.get('AUTODYNAMIC_ASSETS') or ROOT/'video/public/v9');E=ROOT/'video/engine/autodynamic'
REG=json.loads((E/'config/registry.json').read_text());LOGOS=json.loads((E/'config/logo_registry.json').read_text());MATS=json.loads((E/'config/materials.json').read_text())
POSES={'Neutral','Explaining','Pointing','Questioning','Crying/Panicked','Surprised','Laughing/Celebrating','Seated','Walking','StandingUp','SittingDown','Idea','ThumbsUp','BothIndexUp','PhoneTap','Laptop','Frustrated','Sad','Solution','Reject','Calm'}
ANGLES={'wide','medium','close','front','front_left','front_right','left','right','back_left','back_right','bottom','tilt_dynamic','high','low','top','ots','profile','rear','orbit'}
RASAS={'sringara','hasya','karuna','raudra','vira','bhayanaka','bibhatsa','adbhuta','shanta'}
PENS={'chalk','marker','stylus','pen','highlighter'}
def validate(p):
 errors=[]; warnings=[];release=p.get('mode')=='release'
 def check(x,m):
  if not x:errors.append(m)
 def warn(m):warnings.append(m)
 def asset(path):
  if not isinstance(path,str):return False
  q=(BASE/path).resolve();return q.is_relative_to(BASE.resolve()) and q.is_file()
 def rect(q):return isinstance(q,list) and len(q)==4 and all(isinstance(x,(int,float)) and math.isfinite(x) for x in q) and q[0]>=0 and q[1]>=0 and q[2]>0 and q[3]>0 and q[0]+q[2]<=1920 and q[1]+q[3]<=1080
 check(p.get('fps') in [24,25,30,50,60], 'Unsupported fps');check(p.get('width',0)>0 and p.get('height',0)>0,'Invalid output dimensions');check(p.get('audioProfile') in ['v9_pre_rise','v1_v8_legacy'],'Unknown audio profile');check(p.get('mode') in ['demo','release'],'Invalid mode')
 last=0;ids=set();sids=set();spoken=[];strokes=p['compiledBoard']['strokes'];erasures=p['compiledBoard']['erasures'];previous=None
 for w in p['compiledBoard'].get('warnings',[]):warn(w)
 phone_surfaces={}
 for s in p['shots']:
  sid=s['id'];check(sid not in ids,'Duplicate shot '+sid);ids.add(sid);check(s['start']==last and s['end']>s['start'],'Gap or invalid duration '+sid);last=s['end'];check(s['rasa'] in RASAS,'Unknown rasa '+sid);check(s['appId'] in REG['apps'],'Unknown app '+sid);check(s['environmentId'] in REG['environments'] or asset('backgrounds/'+s['environmentId']+'.png'),'Missing environment '+sid);check(s['propId'] in REG['props'],'Unknown prop '+sid);check(s['cameraId'] in ANGLES,'Unknown camera '+sid)
  if s['propId']=='board':check(bool(s.get('board')),'Board required '+sid)
  if s['propId']=='phone':check(bool(s.get('phone')),'Phone required '+sid)
  if s.get('board'):check(rect(s['board']['rect']),'Invalid board rect '+sid)
  for field in ('cameraKeys','phoneKeys'):
   keys=s.get(field,[]);frames=[k['frame'] for k in keys];check(frames==sorted(set(frames)) and all(s['start']<=f<s['end'] for f in frames),'Invalid keyframe order/range '+sid+':'+field)
   for key in keys:
    check(all(isinstance(v,(int,float)) and math.isfinite(v) for k,v in key.items() if k!='ease'),'Non-finite key '+sid)
    check(key.get('scale',1)>0 and key.get('opacity',1)>=0 and key.get('opacity',1)<=1 and key.get('ease','smooth') in ('linear','smooth','hold'),'Invalid keyframe '+sid)
  if s.get('phone'):
   ph=s['phone'];surface=ph.get('surface','phone');signature=(ph.get('file'),ph.get('sourceStart'),tuple(ph['rect'][2:]));check(surface not in phone_surfaces or phone_surfaces[surface]==signature,'Phone annotation surface reused with different capture '+sid);phone_surfaces[surface]=signature;check(rect(ph['rect']),'Invalid phone rect '+sid);check(s['start']<=ph['scrollSettledFrame']<=s['end'],'Invalid settled frame '+sid)
   if ph.get('file'):check(asset(ph['file']),'Missing capture '+sid)
   elif release:check(False,'Release requires real phone capture '+sid)
   else:warn(sid+': demo phone placeholder')
  if s.get('broll'):b=s['broll'];check(rect(b['rect']) and asset(b['file']) and s['start']<=b['start']<b['end']<=s['end'],'Invalid B-roll '+sid)
  actors={a['id']:a for a in s['actors']};check(len(actors)==len(s['actors']),'Duplicate actor '+sid)
  for a in s['actors']:
   aid=a['id'];check(aid in REG['actors'],'Unknown actor '+aid);check(a['pose'] in POSES,'Unknown pose '+aid);check(0<a['height']<=1080 and 0<=a['x']<=1920 and a['height']<=a['y']<=1080,'Actor framing '+sid+':'+aid)
   if aid=='mascot':check(asset('logos/'+a.get('logoId',s['appId'])+'.png'),'Missing mascot logo')
   if a.get('chairBadgeId'):check(asset('logos/'+a['chairBadgeId']+'.png'),'Missing chair badge')
   if a.get('chairId'):check(a['chairId'] in REG['chairVariants'],'Unknown chair')
   if a.get('materialOverrides'):check(set(a['materialOverrides'])<=set(MATS),'Unknown material channel')
   for field in ['approvedPoseAsset','approvedViewAsset']:
    if a.get(field):check(asset(a[field]),'Missing approved asset '+field)
   if a['pose'] in ['Seated','Walking','StandingUp','SittingDown','Laptop'] and not a.get('approvedPoseAsset'):
    check(not release,'Release requires actual pose asset '+aid);warn(sid+': '+a['pose']+' is not a rigged pose; approved artwork required')
   if aid=='friend_b':check(not release,'Friend B separate approved speaking rig still required')
   if s['cameraId'] not in ['front','medium','wide','close'] and not a.get('approvedViewAsset'):check(not release,'Release requires approved angle-specific artwork '+sid);warn(sid+': camera angle is metadata only for this 2D actor')
   if release and a.get('materialOverrides') and any(not k.startswith('chair_') for k in a['materialOverrides']):check(False,'Per-surface material masks unavailable '+aid)
   for key in a.get('poseKeys',[]):check(s['start']<=key['frame']<s['end'] and key['pose'] in POSES,'Invalid actor pose key '+aid)
   if a.get('motion'):
    for key in a['motion']:check(s['start']<=key['frame']<s['end'],'Motion key outside shot')
  for v in s['speech']:
   check(v['actor'] in actors,'Invisible speaker '+sid);check(s['start']<=v['start']<v['end']<=s['end'],'Speech outside shot '+sid);n=v['end']-v['start'];check(len(v['rms'])==len(v['visemes'])==n,'Cue length '+sid);check(all(x in ['rest','mbp','aa','oo','ee','fv'] for x in v['visemes']),'Invalid viseme '+sid);check(all(isinstance(x,(float,int)) and math.isfinite(x) and 0<=x<=1 for x in v['rms']),'Invalid RMS '+sid);check(asset(v['file']),'Missing speech WAV '+sid)
   if asset(v['file']):
    with wave.open(str(BASE/v['file']),'rb') as f:check(abs(math.ceil(f.getnframes()*p['fps']/f.getframerate())-n)<=1,'WAV duration mismatch '+sid)
   if release:
    check('reviewed' in v['timingSource'].lower() and 'espeak-demo' not in v.get('voiceId','').lower(),'Release requires reviewed voice/cues '+sid);check(bool(v.get('words')),'Release requires reviewed word timing '+sid)
    if v['actor'] in actors and (actors[v['actor']].get('approvedPoseAsset') or actors[v['actor']].get('approvedViewAsset')) and v['actor']!='mascot':check(False,'Flattened pose has no mouth rig '+sid)
   spoken.append(v)
  for fx in s.get('sfx',[]):check(s['start']<=fx['frame']<s['end'] and 0<=fx['gain']<=1 and asset('sfx/'+fx['file']),'Invalid SFX '+sid)
  for e in s.get('events',[]):check(s['start']<=e['start']<e['end']<=s['end'],'Event outside shot '+sid)
  if previous and previous.get('board') and s.get('board') and previous['board']['surface']==s['board']['surface']:check(previous['board']['rect'][2:]==s['board']['rect'][2:],'Persistent surface dimensions changed '+sid)
  previous=s
 check(last==p['durationFrames'],'Duration mismatch');spoken.sort(key=lambda v:v['start'])
 for a,b in zip(spoken,spoken[1:]):check(a['end']<=b['start'],'Overlapping primary dialogue')
 for stroke in strokes:
  check(stroke['id'] not in sids,'Duplicate stroke '+stroke['id']);sids.add(stroke['id']);check(stroke['pen'] in PENS and 0<=stroke['start']<stroke['end']<=p['durationFrames'] and len(stroke['points'])>=2,'Invalid stroke '+stroke['id']);check(all(len(q)==2 and all(isinstance(x,(int,float)) and math.isfinite(x) for x in q) for q in stroke['points']),'Invalid points '+stroke['id'])
  shot=next((s for s in p['shots'] if s['start']<=stroke['start']<s['end']),None)
  if shot:
   check(stroke['end']<=shot['end'],'Stroke crosses shot boundary');surface=stroke['surface'];r=shot.get('phone') if surface=='phone' or surface.startswith('phone:') else shot.get('board');check(bool(r),'Stroke without surface')
   if r:
    check(all(0<=x<=r['rect'][2] and 0<=y<=r['rect'][3] for x,y in stroke['points']),'Stroke outside surface');
    if surface=='phone' or surface.startswith('phone:'):check(stroke['start']>=r['scrollSettledFrame'],'Writing before scroll settles')
 for a,b in zip(strokes,strokes[1:]):check(a['end']<=b['start'],'Overlapping pen ownership')
 for l in LOGOS['available']:
  check(asset(l['file']) and hashlib.sha256((BASE/l['file']).read_bytes()).hexdigest()==l['sha256'],'Original logo hash mismatch '+l['id'])
 if release:
  check(all(p.get('review',{}).get(k) is True for k in ['identity','voice','rights','ui','render']),'Release requires human review attestations');check(not p['compiledBoard']['warnings'],'Release requires reviewed handwriting')
 return errors,warnings
if __name__=='__main__':
 p=json.loads(Path(sys.argv[1]).read_text());e,w=validate(p)
 for x in w:print('WARN:',x)
 for x in e:print('FAIL:',x)
 print(f'{"FAIL" if e else "PASS"}: {len(e)} error(s), {len(w)} warning(s)');sys.exit(bool(e))
