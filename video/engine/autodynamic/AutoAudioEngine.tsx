import React from 'react';
import {Audio,Sequence,staticFile,useCurrentFrame} from 'remotion';
import {contactAt,mixAt,shotAt} from './core';
import type {Project,Rasa} from './types';
const rasas:Rasa[]=['sringara','hasya','karuna','raudra','vira','bhayanaka','bibhatsa','adbhuta','shanta'];
const sound=(s:string)=>staticFile('v9/'+s);
export const AutoAudioEngine:React.FC<{project:Project}>=({project:p})=>{const f=useCurrentFrame();const m=mixAt(p,f),s=shotAt(p,f);const surfaces=s?[s.board?.surface,s.phone?(s.phone.surface??'phone'):undefined].filter((x):x is string=>!!x):[];const contact=contactAt(p.compiledBoard,f,surfaces);return <>
{rasas.map(r=><Audio key={r} src={sound(`bgm/${r}.wav`)} loop volume={m.gain*(m.weights[r]??0)}/>)}
{p.shots.flatMap(s=>s.speech.map(v=><Sequence key={`${s.id}-${v.start}`} from={v.start} durationInFrames={v.end-v.start}><Audio src={sound(v.file)} volume={.9}/></Sequence>))}
{p.shots.flatMap(s=>(s.sfx??[]).map((v,i)=><Sequence key={`${s.id}-fx-${i}`} from={v.frame} durationInFrames={Math.min(v.duration??p.fps,p.durationFrames-v.frame)}><Audio src={sound(`sfx/${v.file}`)} volume={v.gain}/></Sequence>))}
{(['chalk','marker','stylus','pen','highlighter'] as const).map(pen=><Audio key={pen} src={sound(`sfx/write_${pen}.wav`)} loop volume={contact?.pen===pen ? .09 : 0}/>)}
</>;};
