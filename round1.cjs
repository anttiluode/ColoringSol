'use strict';
function experiment() {
  const NAMES=["single","pair","region"];
  const POLICIES=[...NAMES,"uniform","global","context","parallel"];
  const CAP=60000, TRAIN_STEPS=24, TRAIN_N=16, TEST_N=20;
  const STOP={};
  function rng(seed) {
    let a=seed>>>0;
    return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  }
  const pick=(r,n)=>Math.floor(r()*n);
  function meter(cap=Infinity){return {used:0,tick(n=1){if(this.used+n>cap){this.used=cap;throw STOP;}this.used+=n;}};}
  function graph(seed,family,impossible=false){
    const r=rng(seed), n=family==="shift"?60:36;
    const planted=Array.from({length:n},()=>pick(r,3));
    const edges=[], seen=new Set(), adj=Array.from({length:n},()=>[]);
    function add(a,b,force=false){
      if(a===b||(!force&&planted[a]===planted[b]))return;
      if(a>b)[a,b]=[b,a]; const key=a*n+b;if(seen.has(key))return;
      seen.add(key);const id=edges.length;edges.push([a,b]);adj[a].push(id);adj[b].push(id);
    }
    const target=Math.floor(n*(family==="random"?6:family==="block"?7:8)/2);
    for(let i=0;edges.length<target&&i<target*100;i++){
      const a=pick(r,n);let b=pick(r,n);
      if(family==="block"&&r()<.75)b=Math.floor(a/9)*9+pick(r,9);
      if(family==="shift"&&r()<.75)b=(a+1+pick(r,10))%n;
      add(a,b);
    }
    if(edges.length!==target)throw Error("generator exhausted");
    if(impossible){for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)add(a,b,true);}
    if(!impossible&&!verify({n,edges},planted))throw Error("invalid generator");
    return {n,edges,adj};
  }
  function verify(g,x){return x.length===g.n&&x.every(c=>Number.isInteger(c)&&c>=0&&c<3)&&g.edges.every(([a,b])=>x[a]!==x[b]);}
  function initial(g,r){return Array.from({length:g.n},()=>pick(r,3));}
  function observe(g,x,r,m,context){
    const start=m.used, bad=[];
    for(const [a,b] of g.edges){m.tick();if(x[a]===x[b])bad.push([a,b]);}
    if(!bad.length)return null;
    let [p,q]=bad[pick(r,bad.length)];if(r()<.5)[p,q]=[q,p];
    let key="none";
    if(context){
      let mask=0,same=0;
      for(const id of g.adj[p]){m.tick();const [a,b]=g.edges[id],v=a===p?b:a;mask|=1<<x[v];if(x[v]===x[p])same++;}
      const distinct=((mask&1)>0)+((mask&2)>0)+((mask&4)>0);
      key=[distinct,Math.min(same,3),bad.length>g.n/4?1:0].join(":");
      m.tick(3);
    }
    return {p,q,key,scan:m.used-start};
  }
  function propose(g,x,o,kind,r,m){
    const start=m.used, patch=[o.p];
    if(kind!=="single")patch.push(o.q);
    if(kind==="region"){
      const pool=[];
      for(const id of g.adj[o.p]){m.tick();const [a,b]=g.edges[id],v=a===o.p?b:a;if(!patch.includes(v))pool.push(v);}
      while(pool.length&&patch.length<4){m.tick();patch.push(pool.splice(pick(r,pool.length),1)[0]);}
    }
    const ix=new Map(patch.map((v,i)=>[v,i])), ids=new Set();
    for(const v of patch)for(const id of g.adj[v]){m.tick();ids.add(id);}
    const affected=[...ids].map(id=>{m.tick();const [a,b]=g.edges[id];return [ix.has(a)?ix.get(a):-1,ix.has(b)?ix.get(b):-1,x[a],x[b]];});
    let old=0;for(const e of affected){m.tick();old+=+(e[2]===e[3]);}
    let best=Infinity, ties=0, values=null;
    for(let j=0;j<3**patch.length;j++){
      m.tick();let k=j;const y=patch.map(()=>{const c=k%3;k=Math.floor(k/3);return c;});
      if(y.every((c,i)=>c===x[patch[i]]))continue;
      let cost=0;
      for(const [a,b,ca,cb] of affected){m.tick();cost+=+((a<0?ca:y[a])===(b<0?cb:y[b]));}
      if(cost<best){best=cost;ties=0;}
      if(cost===best){ties++;if(pick(r,ties)===0)values=y;}
    }
    return {kind,patch,values,gain:old-best,work:m.used-start};
  }
  function apply(x,p,r,m){
    m.tick();if(p.gain>=0||r()<.08){m.tick(p.patch.length);p.patch.forEach((v,i)=>x[v]=p.values[i]);}
  }
  const reward=gain=>gain>0?gain:gain===0?.12:0;
  const utility=(p,o)=>reward(p.gain)/(p.work+o.scan);
  const blank=()=>({n:0,reward:0,cost:0});
  const table=Object.fromEntries(NAMES.map(a=>[a,blank()])), bins={};
  let trainWork=0, trainStates=0;
  for(const [fi,family] of ["random","block"].entries())for(let i=0;i<TRAIN_N;i++){
    const seed=10000+fi*1000+i,g=graph(seed,family),r=rng(seed+70000),x=initial(g,r),m=meter();
    for(let t=0;t<TRAIN_STEPS;t++){
      const o=observe(g,x,r,m,true);if(!o)break;
      const probes=NAMES.map(a=>propose(g,x,o,a,rng(pick(r,2**32)),m));
      bins[o.key]??=Object.fromEntries(NAMES.map(a=>[a,blank()]));
      for(const p of probes){
        m.tick(2);
        for(const z of [table[p.kind],bins[o.key][p.kind]]){z.n++;z.reward+=reward(p.gain);z.cost+=p.work+o.scan;}
      }
      trainStates++;apply(x,probes[pick(r,3)],r,m);
    }
    trainWork+=m.used;
  }
  function choose(key,context){
    let best=-1, winner=NAMES[0];
    for(const a of NAMES){
      const z=table[a], b=context?bins[key]?.[a]:null;
      const w=4, score=b?(b.reward+w*z.reward/z.n)/(b.cost+w*z.cost/z.n):z.reward/z.cost;
      if(score>best){best=score;winner=a;}
    }
    return winner;
  }
  function solve(g,seed,policy){
    const r=rng(seed),x=initial(g,r),m=meter(CAP),calls=Object.fromEntries(NAMES.map(a=>[a,0]));
    let steps=0;
    try{
      while(true){
        const o=observe(g,x,r,m,policy==="context");if(!o)break;
        let p;
        if(policy==="parallel"){
          const ps=NAMES.map(a=>{calls[a]++;return propose(g,x,o,a,rng(pick(r,2**32)),m);});
          m.tick(3);p=ps.reduce((a,b)=>utility(b,o)>utility(a,o)?b:a);
        }else{
          m.tick();
          let a=policy;
          if(policy==="uniform")a=NAMES[pick(r,3)];
          if(policy==="global"||policy==="context"){m.tick(3);a=choose(o.key,policy==="context");}
          calls[a]++;p=propose(g,x,o,a,rng(pick(r,2**32)),m);
        }
        apply(x,p,r,m);steps++;
      }
    }catch(e){if(e!==STOP)throw e;}
    const valid=verify(g,x), residue=g.edges.reduce((s,[a,b])=>s+ +(x[a]===x[b]),0);
    if(valid!==(residue===0))throw Error("verification disagreement");
    return {valid,work:m.used,residue,steps,calls,certificate:valid?x:null};
  }
  const rows=[];
  for(const [fi,family] of ["random","block","shift"].entries())for(let i=0;i<TEST_N;i++){
    const seed=20000+fi*1000+i,g=graph(seed,family);
    for(const policy of POLICIES)rows.push({family,seed,policy,...solve(g,seed+70000,policy)});
  }
  const controls=[];
  for(let i=0;i<4;i++){const seed=30000+i,g=graph(seed,"random",true);for(const policy of POLICIES){
    const s=solve(g,seed+70000,policy);if(s.valid)throw Error("K4 accepted");controls.push({seed,policy,...s});
  }}
  function summarize(rs){return {solved:rs.filter(x=>x.valid).length,n:rs.length,meanWork:Math.round(rs.reduce((s,x)=>s+x.work,0)/rs.length),meanResidue:Math.round(100*rs.reduce((s,x)=>s+x.residue,0)/rs.length)/100,calls:Object.fromEntries(NAMES.map(a=>[a,rs.reduce((s,x)=>s+x.calls[a],0)]))};}
  const summary=Object.fromEntries(POLICIES.map(p=>[p,Object.fromEntries(["random","block","shift","all"].map(f=>[f,summarize(rows.filter(x=>x.policy===p&&(f==="all"||x.family===f)))]))]));
  const paired=Object.fromEntries(POLICIES.filter(p=>p!=="context").map(p=>{let wins=0,losses=0,ties=0;for(const x of rows.filter(x=>x.policy==="context")){const y=rows.find(y=>y.seed===x.seed&&y.policy===p);if(x.valid&&!y.valid)wins++;else if(y.valid&&!x.valid)losses++;else ties++;}return [p,{wins,losses,ties}];}));
  const contextWork=summary.context.all.meanWork, globalWork=summary.global.all.meanWork;
  return {protocol:{cap:CAP,trainSteps:TRAIN_STEPS,trainGraphs:2*TRAIN_N,testGraphs:3*TEST_N,work:"edge inspections, candidate visits, patch and policy bookkeeping; external final verification excluded equally",reward:"positive conflict reduction; 0.12 for a neutral move; zero for uphill",training:"uniform trajectory, all three counterfactual probes per state",seeds:"train 10000/11000; test 20000/21000/22000; K4 30000"},trainWork,trainStates,table,bins,globalReader:choose("none",false),contextReaders:Object.fromEntries(Object.keys(bins).sort().map(k=>[k,choose(k,true)])),summary,paired,trainingBreakEvenVsGlobal:globalWork>contextWork?Math.ceil(trainWork/(globalWork-contextWork)):null,controls,rows};
}
if(require.main===module) console.log(JSON.stringify(experiment(),null,2));
module.exports=experiment;
