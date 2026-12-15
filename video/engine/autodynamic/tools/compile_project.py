#!/usr/bin/env python3
"""Resolve reusable compact scenes into a deterministic, offline Remotion project."""
import json,sys,copy,argparse,wave,os
from pathlib import Path
from auto_direct import direct
from compile_board import compile_project as compile_board
ROOT=Path(__file__).resolve().parents[4];ENGINE=ROOT/'video/engine/autodynamic';ASSETS=Path(os.environ.get('AUTODYNAMIC_ASSETS') or ROOT/'video/public/v9')  # media (rigs, logos, voices) is private: scripts/fetch-sources.sh puts it here
ROLE={'samba':'developer','ananya':'co-presenter','editor':'editor','chitti':'mascot'}
POSE={'crying':'Crying/Panicked','point_screen':'Pointing','irritated':'Frustrated','idle':'Neutral','explain_open':'Explaining','celebrating':'Laughing/Celebrating'}
VOICES={'developer':'Charon','co-presenter':'Kore','editor':'Enceladus','friend_b':'Achird'}

def read(p):return json.loads(p.read_text())
def load_asset(p):
    dest=(ASSETS/p).resolve()
    if not dest.is_relative_to(ASSETS.resolve()) or not dest.is_file():raise ValueError('Missing or nonlocal asset: '+p)
    return dest

def resolve(compact):
    p=copy.deepcopy(compact);p.setdefault('fps',60);p.setdefault('width',1920);p.setdefault('height',1080);p.setdefault('mode','demo');p.setdefault('audioProfile','v9_pre_rise');p.setdefault('title','AiTechApp');defaults=p.pop('defaults',{})
    src=read(ENGINE/'data/christian_2027_v9_timeline.json');lib={s['id']:s for s in src['scenes']};at=0
    for i,shot in enumerate(p['shots']):
        for k,v in defaults.items():shot.setdefault(k,copy.deepcopy(v))
        shot.setdefault('id',f's{i:02d}');shot.setdefault('start',at);
        if shot.get('beat'):
            from auto_direct import RULES
            r,_,c,env=RULES[shot['beat']];shot.setdefault('rasa',r);shot.setdefault('cameraId',c);shot.setdefault('environmentId',env)
        shot.setdefault('appId','sketchware_ai');shot.setdefault('environmentId','white_grid');shot.setdefault('propId','none');shot.setdefault('cameraId','medium');shot.setdefault('rasa','shanta');shot.setdefault('actors',[{'id':'mascot','x':460,'y':900,'height':760,'pose':'Neutral'}]);shot.setdefault('speech',[])
        for ref in shot.pop('speechRefs',[]):
            if isinstance(ref,str):ref={'id':ref}
            s=lib[ref['id']];n=s['speechEnd']-s['speechStart'];fps=src['fps'];
            if p['fps']!=fps:raise ValueError('Legacy cue FPS differs; regenerate cues from WAV at target FPS')
            start=shot['start']+ref.get('offset',60);actor=ref.get('actor',ROLE[s['speaker']]);shot['speech'].append({'actor':actor,'start':start,'end':start+n,'file':s['voice'],'visemes':s['visemes'],'rms':s['rms'],'caption':ref.get('caption',s['caption']),'emphasis':s['emphasis'],'timingSource':s['timingSource'],'voiceId':'espeak-demo (not '+VOICES.get(actor,'approved voice')+')'})
        for v in shot['speech']:
            if 'cueFile' in v:
                c=read(load_asset(v.pop('cueFile')))
                if c['fps']!=p['fps']:raise ValueError('Cue FPS mismatch')
                v.update({k:c[k] for k in ('visemes','rms','timingSource')});v.setdefault('end',v['start']+c['durationFrames'])
        if 'end' not in shot:shot['end']=shot['start']+shot.pop('frames',max([120]+[v['end']-shot['start']+24 for v in shot['speech']]))
        direct(shot,shot['start'],shot['end'])
        if shot['propId']=='phone':
            shot.setdefault('phone',{'rect':[815,110,290,620],'kind':'image','scrollSettledFrame':shot['start']+30})
            shot['phone'].setdefault('surface','phone:'+shot['id'])
        if shot['propId']=='board':shot.setdefault('board',{'surface':'lesson','rect':[800,110,1000,650]})
        for event in shot.get('events',[]):
            if 'at' in event:event['start']=shot['start']+event.pop('at');event['end']=event['start']+event.pop('frames')
            if event.get('viewportUV') is not None:
                if not shot.get('phone'):raise ValueError('Normalized viewport annotation needs phone')
                x,y,w,h=event['viewportUV'];pw,ph=shot['phone']['rect'][2:];event['rect']=[x*pw,y*ph,w*pw,h*ph]
            event.setdefault('surface',shot['phone']['surface'] if shot.get('phone') else shot.get('board',{}).get('surface','lesson'))
            if event['surface']=='phone' and shot.get('phone'):event['surface']=shot['phone']['surface']
        at=shot['end']
    p['durationFrames']=at
    return compile_board(p)
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('input');a.add_argument('output');x=a.parse_args();p=resolve(read(Path(x.input)));Path(x.output).parent.mkdir(parents=True,exist_ok=True);Path(x.output).write_text(json.dumps(p,ensure_ascii=False,indent=2));print('Compiled',len(p['shots']),'shots,',p['durationFrames'],'frames,',len(p['compiledBoard']['strokes']),'strokes')
