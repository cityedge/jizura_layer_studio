// Compare what reaches the renderer, not just the fields the serializer knows.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const sandbox = vm.createContext({window:{},document:{documentElement:{lang:'ja'},
  createElement:()=>({getContext:()=>({measureText:text=>({width:text.length*20})})})},console});
const root = path.join(__dirname, '../src');
for (const file of fs.readdirSync(root).filter(n=>n.endsWith('.js') && n<'12').sort())
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),sandbox,{filename:file});
const J = sandbox.window.J, copy = x => JSON.parse(JSON.stringify(x));
const audio = {duration:50,beats:Array.from({length:110},(_,i)=>.117+.445*i)};
function fixture(n=1) {
  const p=J.defaultProject();
  Object.assign(p,J.omakase(p,J.rng(n)),{unify:!!(n%2),fps:30,aspect:'16:9'});
  const text=['朝から一緒にいるつもりだった','僕らはここにいる','Had a Dream in the Neon','君のことばかり考えてるんだ','あの時のこと、覚えている！'];
  p.subtitleCues=Array.from({length:10},(_,i)=>({id:'s'+i,text:text[i%5],start:i*3.77,end:(i+1)*3.77,filler:i===2&&n%3===0}));
  p.lyrics=p.subtitleCues.map(c=>c.text).join('\n\n');
  return p;
}
function edited(n) {
  let p=fixture(n);
  for (const [i,m] of [[0,'mood'],[1,'motion'],[3,'random'],[5,'all'],[6,'style'],[7,'color'],[8,'font']])
    p=J.prepareCueReroll(p,J.plan(p,audio),i,audio,m);
  return p;
}
function saved(p,plan=J.plan(p,audio)) {
  const q=copy(p);
  J.captureLocalLooks(q,plan);
  return copy(q);
}
function chosen(plan) {
  return copy(plan.cuts.map(c=>{
    const st=c.renderLook?.style || plan.style;
    return {line:c.line,text:c.utext,layout:c.layout,enter:c.enter,hold:c.hold,exit:c.exit,trans:c.trans,
      bg:c.bg,cam:c.cam,treat:c.treat,decor:c.decor.map(d=>d.id),seed:c.seed,fonts:st.fonts,
      scheme:c.scheme,colors:st.schemes[c.scheme%st.schemes.length]};
  }));
}
test('a fresh draw is retained from the first replan, while explicit redraws still work',()=>{
  const p=fixture(),a=J.plan(p,audio);
  J.rememberPlannedLooks(p,a);
  p.aspect='9:16';p.fps=60;
  const b=J.plan(p,null);
  assert.deepEqual(chosen(b),chosen(a));
  p.seed++;
  const c=J.planGlobalTechniqueDraw(p,audio);
  assert.notDeepEqual(chosen(c),chosen(a));
  assert.deepEqual(chosen(J.plan(copy(p),null)),chosen(c));
});
test('all cuts survive framerate, geometry, cue shifts, time controls and display settings',()=>{
  for (const n of [1,2,3,8,11]) {
    const p=saved(edited(n)),a=J.plan(p,audio),expected=chosen(a);
    for(const edit of [
      q=>q.fps=60,q=>q.fps=24,q=>q.aspect='9:16',
      q=>q.subtitleCues=J.prepareLayerCueShift(q.subtitleCues,.1),
      q=>q.timing.bpm=137,q=>q.timing.snap=!q.timing.snap,
      q=>q.fx.hud='off',q=>{q.fx.koma=10;q.mood=null;}
    ]){
      const q=copy(p);edit(q);
      const b=J.plan(q,audio);
      assert.deepEqual(chosen(b),expected,String(edit));
      assert.deepEqual(chosen(J.plan(saved(q,b),null)),expected);
    }
  }
});
test('a 1.5.5 cue key survives resizing and uses the original layout recipe and new dimensions',()=>{
  const p=edited(1),a=J.plan(p,audio),q=saved(p,a);
  delete q.localLooks.version;
  for (const [i,ln] of a.lines.entries()) {
    const entry=q.localLooks.lines[q.subtitleCues[i].id];
    entry.key=JSON.stringify([ln.text,ln.start,ln.end,ln.part,q.overrides[i]||{}]);
    for(const c of entry.cuts) {delete c.frame;delete c.emph;delete c.twin;}
  }
  q.aspect='9:16';
  const b=J.plan(q,audio);
  assert.deepEqual(chosen(b),chosen(a));
  const c=a.cuts.find(c=>c.line===7),d=b.cuts.find(c=>c.line===7);
  assert.deepEqual(copy(d.params),copy(J.replayMotionParams(J.recordMotionParams(c.params,c.layout),c.text,1080,1920,
    d.dur*d.motionPitch,c.renderLook.style)));
  const back=saved(q,b);back.aspect='16:9';back.fps=24;
  assert.deepEqual(chosen(J.plan(back,null)),chosen(a));
});
test('a single hold edit after key 5 cannot change the other components or palette',()=>{
  const p=saved(edited(1)),expected=chosen(J.plan(p,audio)),cut=expected.find(c=>c.line===7);
  cut.hold=cut.hold==='still'?'jitter':'still';
  p.overrides[7].cutTech={0:{hold:cut.hold}};
  const result=J.plan(p,audio);
  assert.deepEqual(chosen(result),expected);
  const q=saved(p,result);
  delete q.overrides[7].cutTech;
  J.releaseCutChoice(q,audio,7,0,'hold');
  const after=chosen(J.plan(q,audio));
  cut.hold=after.find(c=>c.line===7).hold;
  assert.deepEqual(after,expected);
});
function split() {
  const p=J.defaultProject();p.centerFree=true;
  p.subtitleCues=['夜明けの光を抱いて','朝焼けの空に歌う','新しい一日'].map((text,i)=>({id:String(i+1),start:i*2,end:i*2+2,text}));
  p.overrides=Object.fromEntries(p.subtitleCues.map((_,i)=>[i,{single:true,layout:'center',enter:'cut',exit:'shrink',
    hold:'still',decor:[],treat:'none',cam:'push',bg:'none',trans:'wipe'}]));
  return p;
}
test('the other side keeps its own exit, both after save and a remote key 5',()=>{
  const p=split(),before=J.plan(p);
  assert.equal(before.cuts[0].exit,'cut');
  assert.equal(before.cuts[0].companion.exit,'shrink');
  for(const q of [saved(p,before),J.prepareCueReroll(p,before,2,null,'color')]){
    for(const aspect of ['16:9','9:16']){
      q.aspect=aspect;
      const c=J.plan(q).cuts[0];
      assert.equal(c.exit,'cut');assert.equal(c.companion.exit,'shrink');
      assert.equal(c.companion.outDur,.55);
      assert.equal(c.companion.zone.side,aspect==='16:9'?'right':'bottom');
    }
  }
});
test('a break temporarily suppresses a join and the other side scales with duration',()=>{
  const p=split(),a=J.plan(p);
  delete p.overrides[1].trans; // retain the drawn join without a manual instruction
  const q=saved(p,a);q.subtitleCues[1].partBefore=true;
  const b=J.plan(q);
  assert.equal(b.cuts[1].trans,null);
  const r=saved(q,b);r.subtitleCues[1].partBefore=false;
  assert.equal(J.plan(r).cuts[1].trans,'wipe');
  r.subtitleCues[0].end=1;
  const shortened=J.plan(r);
  assert.equal(shortened.cuts[0].companion.outDur,.275);
  assert.equal(shortened.cuts[1].trans,null);
});
test('pitch edits do not transplant an internal transition to the previous cue',()=>{
  for(const n of [1,2,4,8]){
    const p=edited(n),a=J.plan(p,audio);
    p.cuePitchSetting=.5;
    const q=J.prepareCueReroll(p,a,9,audio,'pitch'),b=J.plan(q,audio);
    assert.deepEqual(chosen(b).filter(c=>c.line<9),chosen(a).filter(c=>c.line<9));
  }
});
test('a timestamp shift updates text with the selected colors and split still attached',()=>{
  let p=fixture(3);
  p.subtitleCues[2].text='[timestamp]';
  p.overrides[2]={cuts:3};
  p=J.prepareCueReroll(p,J.plan(p),2,null,'color');
  const a=J.plan(p),old=chosen(a).filter(c=>c.line===2);
  for(const lock of [true,false]){
    const q=saved(p,a);
    if(lock) q.overrides[2]={...q.overrides[2],lock:true,lockedCuts:J.lineSnapshot(a,2)};
    q.subtitleCues=J.prepareLayerCueShift(q.subtitleCues,.1);
    const now=chosen(J.plan(q)).filter(c=>c.line===2);
    assert.equal(now.map(c=>c.text).join('').replace(/\s/g,''),'0007640');
    assert.deepEqual(now.map(({text,...rest})=>rest),old.map(({text,...rest})=>rest));
  }
});
test('glyph fragments ignore tint cache ids and invalidate cached results for a different seed',()=>{
  const piece={w:1,h:1,id:10,fractureKey:718},first=copy(J.fragments(piece,84));
  assert.notDeepEqual(copy(J.fragments(piece,100)),first);
  assert.deepEqual(copy(J.fragments(piece,84)),first);
  assert.deepEqual(copy(J.fragments({...piece,id:303,frags:null},84)),first);
});
