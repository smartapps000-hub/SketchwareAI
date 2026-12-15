"""Optional, deterministic semantic shot direction. Explicit authored choices always win."""
import hashlib
RULES={
 'problem':('karuna','Questioning','medium','print_shop'), 'conflict':('raudra','Frustrated','medium','white_grid'),
 'joke':('hasya','Laughing/Celebrating','medium','white_grid'), 'sarcasm':('hasya','Questioning','medium','white_grid'),
 'solution':('vira','Solution','medium','white_grid'), 'discovery':('adbhuta','Idea','medium','white_grid'),
 'tutorial':('shanta','Pointing','medium','white_grid'), 'reconcile':('shanta','Calm','wide','white_grid'),
 'surprise':('adbhuta','Surprised','medium','white_grid'), 'explain':('shanta','Explaining','medium','white_grid')}
def direct(shot,start,end):
    beat=shot.get('beat');
    if not beat:return
    if beat not in RULES:raise ValueError('Unknown semantic beat '+beat)
    rasa,pose,camera,env=RULES[beat];span=end-start;seed=int(hashlib.sha256(shot['id'].encode()).hexdigest()[:8],16)
    shot.setdefault('rasa',rasa);shot.setdefault('cameraId',camera);shot.setdefault('environmentId',env)
    lead=shot.get('speakerId') or (shot['speech'][0]['actor'] if shot.get('speech') else None)
    for a in shot.get('actors',[]):
        a.setdefault('pose',pose if a['id']==lead or not lead else 'Neutral')
        if a['id']!=lead and lead and span>80 and not a.get('poseKeys'):
            choice=['Questioning','Calm','Surprised'][seed%3] if beat in ('joke','sarcasm','problem','discovery') else 'Calm'
            a['poseKeys']=[{'frame':start+span//3,'pose':choice},{'frame':start+span*3//4,'pose':a['pose']}]
    if span>=30 and not shot.get('cameraKeys'):
        zoom=1.025 if beat in ('solution','discovery') else 1.012
        shot['cameraKeys']=[{'frame':start,'scale':1},{'frame':end-1,'scale':zoom,'x':(-1 if seed%2 else 1)*8,'ease':'smooth'}]
