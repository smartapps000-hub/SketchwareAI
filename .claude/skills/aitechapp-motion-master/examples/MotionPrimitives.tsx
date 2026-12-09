/** Illustrative integration primitives. Adapt to installed Remotion version and test. */
import React from 'react';
import {Easing, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const unit = (v:number) => Math.max(0, Math.min(1,v));
export const ramp = (f:number, a:number, b:number) => ease(unit((f-a)/Math.max(1,b-a)));
const clamp = (v:number, min:number, max:number) => Math.max(min, Math.min(max,v));

export type Word = {text:string; start:number; weight?:number; italic?:boolean; newLine?:boolean};
/** Fixed reserved glyph positions: incoming words do not move existing words. */
export const KineticText: React.FC<{words:Word[]; size?:number; color?:string; align?:'left'|'center'}> = ({words,size=54,color='#111114',align='center'}) => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const lines: Word[][]=[[]]; for(const w of words){if(w.newLine && lines[lines.length-1].length)lines.push([]);lines[lines.length-1].push(w);}
  return <div style={{textAlign:align,fontSize:size,lineHeight:1.18,color}}>{lines.map((line,i)=><div key={i}>{line.map((w,j)=>{
    const p=ramp(frame,w.start,w.start+Math.round(.16*fps));
    return <React.Fragment key={j}>{j>0?' ':null}<span style={{display:'inline-block',fontWeight:w.weight??400,fontStyle:w.italic?'italic':'normal',opacity:p,transform:`translateY(${(1-p)*10}px)`,filter:`blur(${(1-p)*2}px)`}}>{w.text}</span></React.Fragment>;
  })}</div>)}</div>;
};

export type ScrollKey = {frame:number; offset:number};
export const offsetAt = (frame:number, keys:ScrollKey[], max:number) => {
  if(!keys.length)return 0;
  if(keys.length===1)return clamp(keys[0].offset,0,max);
  return clamp(interpolate(frame, keys.map(k=>k.frame), keys.map(k=>k.offset), {easing:Easing.bezier(.4,0,.2,1),extrapolateLeft:'clamp',extrapolateRight:'clamp'}),0,max);
};
export const shadow = (s=1,h=0) => `0 ${2*s}px ${4*s}px rgba(17,17,20,${.16*(1-.45*unit(h))}), ${12*s}px ${(18+12*unit(h))*s}px ${(24+18*unit(h))*s}px rgba(17,17,20,.16), 0 ${12*s}px ${(60+16*unit(h))*s}px rgba(17,17,20,.09)`;
/** Outer shadow is not clipped. All scroll happens in inner fixed viewport. */
export const MaskedViewport:React.FC<{src:string;width:number;height:number;contentHeight:number;scroll:ScrollKey[];radius?:number;highlight?:{x:number;y:number;w:number;h:number;visible:boolean}}> = ({src,width,height,contentHeight,scroll,radius=24,highlight}) => {
  const f=useCurrentFrame();const offset=offsetAt(f,scroll,Math.max(0,contentHeight-height));
  return <div style={{width,height,borderRadius:radius,boxShadow:shadow(width/800),background:'#fff'}}><div style={{position:'relative',width,height,borderRadius:radius,overflow:'hidden'}}><div style={{position:'absolute',width,height:contentHeight,transform:`translateY(${-offset}px)`}}><Img src={src} style={{width,height:contentHeight,objectFit:'fill'}}/>{highlight?.visible&&<div style={{position:'absolute',left:highlight.x,top:highlight.y,width:highlight.w,height:highlight.h,border:'3px solid #DF142A',boxSizing:'border-box',borderRadius:5}}/>}</div></div></div>;
};
// For src images, calculate contentHeight from source aspect ratio before calling MaskedViewport.

/** Screen content and bezel share one transform. Parent stage must center this component. */
export const PhoneWrap:React.FC<{screenW:number;screenH:number;start:number;duration:number;children:React.ReactNode;finalScale?:number}> = ({screenW,screenH,start,duration,children,finalScale=.65})=>{
  const f=useCurrentFrame();const {width,height}=useVideoConfig();
  const p=ramp(f,start,start+duration),initial=Math.max(width/screenW,height/screenH),scale=initial+(finalScale-initial)*p;
  const bezel=Math.max(10,screenW*.025);
  return <div style={{position:'absolute',left:'50%',top:'50%',width:screenW+2*bezel,height:screenH+2*bezel,transform:`translate(-50%,-50%) scale(${scale})`,transformOrigin:'center',borderRadius:screenW*.075,background:'#161619',padding:bezel,boxSizing:'border-box',boxShadow:shadow(screenW/800)}}><div style={{position:'relative',overflow:'hidden',width:screenW,height:screenH,borderRadius:screenW*.055,background:'#F5F5F7'}}>{children}<div style={{position:'absolute',left:'50%',top:screenW*.025,transform:'translateX(-50%)',width:screenW*.24,height:screenW*.035,borderRadius:100,background:'#161619',opacity:p}}/></div></div>;
};

/** Same edge speed and same reverse path; start offsets equalize arrival. */
export const GridStage:React.FC<{pitch?:number;dotRadius?:number;opacity?:number;impactFrame?:number;stepFrames?:number;pathLength?:number;active?:{col:number;row:number};accent?:string}> = ({pitch=56,dotRadius=1.5,opacity=.34,impactFrame,stepFrames=2,pathLength=5,active={col:0,row:0},accent='#DF142A'})=>{
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const cx=width/2,cy=height/2;const cols=Math.ceil(cx/pitch),rows=Math.ceil(cy/pitch);
  const dots:React.ReactNode[]=[];
  for(let r=-rows;r<=rows;r++)for(let c=-cols;c<=cols;c++){
    const x=cx+c*pitch,y=cy+r*pitch,dist=Math.abs(c-active.col)+Math.abs(r-active.row);
    const axis=(c===active.col||r===active.row)&&dist<=pathLength;
    const pulse=impactFrame!==undefined&&axis ? Math.max(0,1-Math.abs(Math.abs(f-impactFrame)-dist*stepFrames)/Math.max(1,stepFrames)) : 0;
    const mask=Math.max(0,1-Math.hypot(c/(cols||1),r/(rows||1))*.75);
    const isActive=c===active.col&&r===active.row;
    const highlighted=pulse>.05;
    dots.push(isActive&&pulse===0?<path key={`${c},${r}`} d={`M${x-4} ${y}h8 M${x} ${y-4}v8`} fill="none" stroke={accent} strokeWidth={1} opacity={.55}/>:<circle key={`${c},${r}`} cx={x} cy={y} r={dotRadius} fill={highlighted?accent:'#AEB0B6'} opacity={highlighted?Math.max(opacity, pulse*.85):opacity*mask}/>);
  }
  return <svg width={width} height={height} style={{position:'absolute',inset:0,pointerEvents:'none'}}>{dots}</svg>;
};
