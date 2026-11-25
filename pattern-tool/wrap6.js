// Uflo material layer — wrap rule v1 (renderer). Icon form + motion come from the Form Tool unchanged.
window.RULE={
 width:{hair:5,thin:18,mid:30,thick:42},              // thickness → band width (rest units)
 spacing:{tight:[.92,1.02],loose:[.5,1.3]},    // weave tightness → step between bands (× width)
 tilt:{firm:.08,mid:.25,soft:.8},              // stiffness → angle randomness (rad)
 passes:{single:1,multi:2},junction:{single:4,multi:14}, // layering
 sheen:{leather:.22,nylon:.3},                 // only glossy materials catch light
 response:{thread:'follow',knit:'follow',rib:'follow',plain:'hold',twill:'hold',melton:'hold',leather:'crease'}, // motion response
 craftCap:.2};
window.W4=(()=>{
 let seed=7;const rnd=(a,b)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647);};
 function idw(Pdef,step){const X=[],Y=[],DX=[],DY=[];for(let i=0;i<N;i+=step){X.push(REST[i][0]);Y.push(REST[i][1]);DX.push(Pdef[i][0]-REST[i][0]);DY.push(Pdef[i][1]-REST[i][1]);}
  const M=X.length;return(x,y)=>{let sw=0,sx=0,sy=0;for(let i=0;i<M;i++){const dx=x-X[i],dy=y-Y[i];const d=dx*dx+dy*dy+1e-6;const w=1/(d*Math.sqrt(d));sw+=w;sx+=w*DX[i];sy+=w*DY[i];}return[x+sx/sw,y+sy/sw];};}
 const HC=()=>{let x=0,y=0;for(let i=NO;i<N;i++){x+=REST[i][0];y+=REST[i][1];}return[x/NH,y/NH];};
 const pathOf=P=>{const p=new Path2D();traceTo(p,P,0,NO);traceTo(p,P,NO,NH);return p;};
 const sh=(hex,f)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const t=f<0?0:255,k=Math.abs(f);return`rgb(${Math.round(r+(t-r)*k)},${Math.round(g+(t-g)*k)},${Math.round(b+(t-b)*k)})`;};
 // garment spec → bands (rule applied here)
 function build(G){seed=G.seed||7;const R=RULE;const mats=G.materials.map(m=>({...m,w:R.width[m.thickness]}));
  const w0=mats.reduce((a,m)=>a+m.w*m.share,0);const [s0,s1]=R.spacing[G.weave];const tilt=R.tilt[G.stiffness];const passes=R.passes[G.layers];
  const pick=()=>{let r=rnd(0,1);for(const m of mats){r-=m.share;if(r<=0)return m;}return mats[mats.length-1];};
  const B=[];const H=HC();
  const add=(cx,cy,a,pass)=>{const m=pick();const cr=G.crafts&&G.crafts[m.structure];B.push({cx,cy,a,w:m.w*rnd(.9,1.1),L:900,z:rnd(0,1)+pass,tone:rnd(-1,1),m,craft:cr&&rnd(0,1)<R.craftCap?cr:null});};
  for(let pass=0;pass<passes;pass++)for(let k=0;k<3;k++){const u=ARM[k].u,n=[-u[1],u[0]];const bias=pass?(k%2?.35:-.35):0;
   for(let s=30+pass*w0*.5;s<1100;s+=w0*rnd(s0,s1))add(C[0]+u[0]*s,C[1]+u[1]*s,Math.atan2(n[1],n[0])+bias+rnd(-tilt,tilt),pass);}
  for(let j=0;j<R.junction[G.layers];j++){const r=rnd(0,90),t=rnd(0,6.283);add(H[0]+Math.cos(t)*r,H[1]+Math.sin(t)*r,rnd(0,Math.PI),passes-1);}
  B.sort((p,q)=>p.z-q.z);return B;}
 // ---- v2 draw: per-sample stretch, material behaviour from the real garment
 const PHYS={ // e: how much of the body's stretch the band accepts (0 rigid → 1 elastic)
  melton:{e:.12,fold:'soft'},   // thick felted wool: barely stretches, compresses into broad soft rolls
  leather:{e:.03,fold:'sharp'}, // no stretch: gathers into sharp creases (IMG_0759 above the cuff)
  rib:{e:.95,fold:'none'},      // elastic: ridges spread apart, valleys open
  thread:{e:0,fold:'none'}};    // embroidery thread: does not stretch, stays taut
 window.PHYS=PHYS;
 function draw(g,G,B,a,place,base,opt){opt=opt||{};const W=g.canvas.width,H=g.canvas.height;const Pd=shapeAt(a);const map=opt.map||idw(Pd,3);const M=(x,y)=>place(map(x,y));const F=Pd.map(place);const fp=pathOf(F);
  g.save();if(!opt.free){g.shadowColor='rgba(30,30,30,.28)';g.shadowBlur=40;g.shadowOffsetY=18;g.fillStyle=G.under;g.fill(fp,'evenodd');g.restore();
  g.save();g.clip(fp,'evenodd');g.fillStyle=G.under;g.fillRect(0,0,W,H);}
  const vis=p=>p[0]>-40&&p[0]<W+40&&p[1]>-40&&p[1]<H+40;
  for(const b of B){const c=Math.cos(b.a),s=Math.sin(b.a),nx=-s,ny=c,K=48;const p0=M(b.cx,b.cy);if(p0[0]<-700||p0[0]>W+700||p0[1]<-700||p0[1]>H+700)continue;
   const m=b.m,col=m.col,st=m.structure,ph=PHYS[st]||{e:.5,fold:'none'};const bs=(Math.floor(Math.abs(b.cx*13.7+b.cy*7.3+b.a*1e3))%99991)+1;seed=bs;
   const T=i=>(i/K-.5)*b.L;
   // centre line + local stretch per sample
   const cl=[],sT=[],sN=[];const e=3;
   for(let i=0;i<=K;i++){const t=T(i),x=b.cx+c*t,y=b.cy+s*t;const q=M(x,y),qt=M(x+c*e,y+s*e),qn=M(x+nx*e,y+ny*e);cl.push(q);sT.push(Math.hypot(qt[0]-q[0],qt[1]-q[1])/(base*e));sN.push(Math.hypot(qn[0]-q[0],qn[1]-q[1])/(base*e));}
   // width: elastic bands follow the body, rigid ones keep their cut width
   const half=j=>{const i=Math.max(0,Math.min(K,Math.round(j)));return b.w/2*(1+(sN[i]-1)*ph.e)/sN[i];}; // in rest units, so mapped width = w*(1+(sN-1)e)
   const at=(i,f)=>{const t=T(i);const o=f*half(i);return M(b.cx+c*t+nx*o,b.cy+s*t+ny*o);};
   const atT=(t,f)=>{const i=Math.max(0,Math.min(K,Math.round((t/b.L+.5)*K)));const o=f*half(i);return M(b.cx+c*t+nx*o,b.cy+s*t+ny*o);};
   const edge=f=>{const P=[];for(let i=0;i<=K;i++)P.push(at(i,f));return P;};
   const line=P=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));};
   const e1=edge(-1),e2=edge(1);const poly=new Path2D();e1.forEach((p,i)=>i?poly.lineTo(p[0],p[1]):poly.moveTo(p[0],p[1]));for(let i=K;i>=0;i--)poly.lineTo(e2[i][0],e2[i][1]);poly.closePath();
   g.save();g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=st==='leather'?9:st==='melton'?8:5;g.shadowOffsetY=2;g.fillStyle=sh(col,b.tone*.05);g.fill(poly);g.restore();
   g.save();g.clip(poly);
   // ---- surface
   if(st==='rib'){ // ridges along the band; stretch across width opens the dark valleys
     const n=Math.round(b.w/2.6);for(let k=0;k<n;k++){const f=-1+(k+.5)/n*2;const P=edge(f);
       g.globalAlpha=1;g.lineWidth=1;g.strokeStyle=sh(col,.16);line(P);g.stroke();}
     for(let i=0;i<K;i++){const open=Math.max(0,Math.min(1,(sN[i]*(1+(sN[i]-1)*0)-1)*4));const shut=Math.max(0,Math.min(1,(1-sN[i])*6));
       for(let k=0;k<n;k++){const f=-1+(k+1)/n*2;if(f>=1)continue;const p1=at(i,f),p2=at(i+1,f);if(!vis(p1))continue;
         g.globalAlpha=.35+.55*open-.2*shut;g.strokeStyle=sh(col,-.55);g.lineWidth=.8+1.6*open;g.beginPath();g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.stroke();}}}
   if(st==='melton'){g.globalAlpha=.10;g.fillStyle=sh(col,.35);for(let k=0;k<b.L*b.w/16;k++){const p=atT(rnd(-b.L/2,b.L/2),rnd(-1,1));if(!vis(p))continue;g.fillRect(p[0],p[1],rnd(1,2.4),rnd(1,2.4));}}
   if(st==='leather'){g.globalAlpha=.06;g.fillStyle='#3a362e';for(let k=0;k<b.L*b.w/22;k++){const p=atT(rnd(-b.L/2,b.L/2),rnd(-1,1));if(!vis(p))continue;g.beginPath();g.arc(p[0],p[1],rnd(.7,1.5),0,6.283);g.fill();}}
   if(st==='thread'){g.globalAlpha=.4;g.strokeStyle=sh(col,-.35);g.lineWidth=.6;for(let i=0;i<K;i++)for(let k=0;k<4;k++){const p1=at(i+k/4,-1),p2=at(Math.min(K,i+k/4+.3),1);if(!vis(p1))continue;g.beginPath();g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.stroke();}}
   // ---- behaviour under compression along the band (sT<1)
   for(let i=0;i<K;i++){seed=(bs*31+i*7919)%2147483646+1;rnd(0,1);const comp=Math.max(0,1-sT[i]);const ten=Math.max(0,sT[i]-1);const p=at(i,0);if(!vis(p))continue;
     if(ph.fold==='sharp'&&comp>.015&&rnd(0,1)<comp*2.2){ // gathered leather: a few long creases, dark valley + lit ridge
       const u=i+rnd(0,1),sk=rnd(-.6,.6),bow=rnd(-.5,.5);const P=[];for(let k=0;k<=6;k++){const f=-1+k/3;P.push(at(Math.max(0,Math.min(K,u+sk*f+bow*(1-f*f))),f));}
       const ln=(dx,dy)=>{g.beginPath();P.forEach((q,k)=>k?g.lineTo(q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy));};
       const k=Math.min(1,comp*5);g.save();g.filter='blur(1.2px)';g.globalAlpha=.32*k;g.strokeStyle='#4a4335';g.lineWidth=3.2;ln(0,0);g.stroke();g.restore();
       g.globalAlpha=.45*k;g.strokeStyle='#3a342a';g.lineWidth=.9;ln(0,0);g.stroke();g.globalAlpha=.7*k;g.strokeStyle='#fff';g.lineWidth=1.6;ln(1.8,-1.3);g.stroke();}
     if(ph.fold==='soft'&&comp>.02&&rnd(0,1)<comp*1.1){ // thick felt: few broad, soft rolls
       const span=Math.max(2,Math.round(rnd(.7,1.3)*b.w/(b.L/K)));const i2=Math.min(K,i+span);const k=Math.min(.28,comp*1.8);
       const a1=at(i,-1),a2=at(i,1),c1=at(i2,-1),c2=at(i2,1);const gr=g.createLinearGradient((a1[0]+a2[0])/2,(a1[1]+a2[1])/2,(c1[0]+c2[0])/2,(c1[1]+c2[1])/2);
       gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.35,`rgba(255,255,255,${k*.5})`);gr.addColorStop(.6,`rgba(0,0,0,${k})`);gr.addColorStop(1,'rgba(0,0,0,0)');
       g.save();g.filter='blur(3px)';g.globalAlpha=1;g.fillStyle=gr;g.beginPath();g.moveTo(a1[0],a1[1]);g.lineTo(a2[0],a2[1]);g.lineTo(c2[0],c2[1]);g.lineTo(c1[0],c1[1]);g.closePath();g.fill();g.restore();}
     if(st==='melton'&&ten>.06){g.globalAlpha=Math.min(.3,ten*.8);g.strokeStyle=sh(col,-.5);g.lineWidth=.8;for(const f of [-.75,-.45,-.15,.15,.45,.75]){const q1=at(i,f),q2=at(i+1,f);g.beginPath();g.moveTo(q1[0],q1[1]);g.lineTo(q2[0],q2[1]);g.stroke();}}
   }
   if(st==='leather'){ // taut leather: the sheen lengthens and sharpens where the band is pulled
     let acc=0,n=0;const P=[];for(let i=0;i<=K;i++){const q=at(i,-.3);if(vis(q)){P.push(q);acc+=Math.max(0,sT[i]-1);n++;}}const k=n?Math.min(1,Math.max(0,(acc/n-.01)/.2)):0;
     if(k>0&&P.length>1){g.save();g.filter='blur(3px)';g.globalAlpha=.55*k;g.strokeStyle='#fff';g.lineCap='round';g.lineJoin='round';g.lineWidth=Math.max(2,b.w*base*(.08+.1*k));line(P);g.stroke();g.restore();}}
   const shn=RULE.sheen[st]||0;if(shn){g.globalAlpha=shn*.7;g.strokeStyle='#fff';g.lineWidth=Math.max(2,b.w*base*.22);line(edge(-.3));g.stroke();}
   // piping edge (pocket welt) — rigid, keeps its width
   if(b.craft==='piping'){g.globalAlpha=1;g.strokeStyle=G.piping;g.lineWidth=Math.max(2.4,b.w*base*.08);line(edge(-.93));g.stroke();g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1;line(edge(-.84));g.stroke();}
   g.restore();}
  if(!opt.free){g.strokeStyle='rgba(20,14,8,1)';for(let ww=90;ww>=6;ww-=12){g.globalAlpha=.045;g.lineWidth=ww;g.stroke(fp);}}g.globalAlpha=1;g.restore();return F;}
 return{build,draw};})();
