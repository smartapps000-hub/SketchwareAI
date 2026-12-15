const fs=require('fs'), path=require('path'), assert=require('node:assert/strict'), os=require('os'), cp=require('child_process');
const engine=path.resolve(__dirname,'..'), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'aitech-test-'));
try{cp.execFileSync('tsc',[path.join(engine,'core.ts'),path.join(engine,'types.ts'),path.join(engine,'motion.ts'),'--target','ES2023','--module','commonjs','--strict','--skipLibCheck','--outDir',tmp],{stdio:'inherit'});const c=require(path.join(tmp,'core.js'));let count=0;const test=(name,fn)=>{fn();console.log('PASS',name);count++};const load=n=>JSON.parse(fs.readFileSync(path.join(engine,'examples',n+'.compiled.json')));const cal=load('calendar_2027'),sk=load('sketchware_ai');
test('arc-length path and exact endpoints',()=>{assert.deepEqual(c.pathAt([[0,0],[10,0],[10,20]],.5).at(-1),[10,5]);assert.deepEqual(c.pathAt([[0,0],[10,0]],1).at(-1),[10,0])});
test('persistent board across cut',()=>{const f=sk.shots[1].start;assert(c.boardAt(sk.compiledBoard,'lesson',f).length>20);assert(c.boardAt(sk.compiledBoard,'lesson',f).every(s=>s.start<=f))});
test('pen lift silence',()=>{const a=sk.compiledBoard.strokes[0];assert(c.contactAt(sk.compiledBoard,a.start,['lesson']));assert.equal(c.contactAt(sk.compiledBoard,a.end,['lesson']),undefined)});
test('erase resets only named board',()=>{const board={strokes:[{id:'x',surface:'a',start:0,end:2,points:[[0,0],[1,1]],pen:'pen'}],erasures:[{surface:'a',frame:3}],warnings:[]};assert.equal(c.boardAt(board,'a',3).length,0)});
test('every Calendar frame covered once',()=>{for(let f=0;f<cal.durationFrames;f++)assert(c.shotAt(cal,f));assert.equal(c.shotAt(cal,cal.durationFrames),undefined)});
test('silence, non-speaking actor, exact viseme',()=>{const s=cal.shots[0],v=s.speech[0];assert.equal(c.mouthAt(s,v.start-1,v.actor),'rest');assert.equal(c.mouthAt(s,v.start,'developer'),'rest');for(let i=0;i<v.rms.length;i++)assert.equal(c.mouthAt(s,v.start+i,v.actor),v.rms[i]>=.006?v.visemes[i]:'rest')});
test('BGM weights normalize and dialogue caps',()=>{for(let f=0;f<cal.durationFrames;f++){const m=c.mixAt(cal,f);assert(m.gain<=.0500001&&m.gain>=0);assert(Math.abs(Object.values(m.weights).reduce((x,y)=>x+y,0)-1)<1e-8);if(c.speaking(c.shotAt(cal,f),f))assert.equal(m.gain,.03)}});
test('legacy 2 percent dialogue profile',()=>{const p={...cal,audioProfile:'v1_v8_legacy'};assert.equal(c.mixAt(p,p.shots[0].speech[0].start).gain,.02)});
test('actor-specific deterministic blink',()=>{const a=Array.from({length:600},(_,i)=>c.blinkAt(i,60,'developer'));const b=Array.from({length:600},(_,i)=>c.blinkAt(i,60,'co-presenter'));assert(a.some(Boolean));assert.notDeepEqual(a,b)});
test('gaze leads head, head leads torso',()=>{const s=cal.shots[0],a={...s.actors[0],gaze:1,turnFrame:100};const m=c.actorMotion(a,s,104,60);assert(m.gaze>0);assert.equal(m.torso,0)});
const m=require(path.join(tmp,'motion.js'));
test('camera key interpolation and hold',()=>{assert.equal(m.evaluateKeys([{frame:0,scale:1},{frame:60,scale:2}],30).scale,1.5);assert.equal(m.evaluateKeys([{frame:0,x:0},{frame:60,x:40,ease:'hold'}],59).x,0)});
test('normalized phone mapping',()=>assert.deepEqual(m.mapPhone([.5,.25],[100,200,300,600]),[150,150]));
test('light azimuth reverses shadow direction',()=>assert.equal(m.shadowFor(-35,45,700).dx,-m.shadowFor(35,45,700).dx));
test('pen lift visibly travels without contact',()=>{const b={strokes:[{id:'x',surface:'a',start:0,end:3,points:[[0,0],[10,0]],pen:'pen'},{id:'y',surface:'a',start:7,end:10,points:[[20,0],[30,0]],pen:'pen'}],erasures:[],warnings:[]};assert.equal(c.penAt(b,'a',5).down,false);assert.equal(c.contactAt(b,5,['a']),undefined);assert(c.penAt(b,'a',5).point[0]>10)});
console.log(`${count} core tests passed`)}finally{fs.rmSync(tmp,{recursive:true,force:true})}
