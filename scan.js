/* Fish outline: finds the fish on the phone itself, returns a closed path of [x,y] fractions. */
{
let wk,seq=0;const wait=new Map();
const page=async(a,k)=>{if(!self.runNet)await new Promise((r,j)=>{const e=document.createElement('script');e.src='outline.js';e.onload=r;e.onerror=j;document.head.append(e)});return(k=='fish'?runFish:runNet)(a)};
const infer=(a,k)=>{if(wk===undefined)try{wk=new Worker('outline.js');wk.onmessage=e=>{const w=wait.get(e.data.id);wait.delete(e.data.id);e.data.m?w?.r(e.data.m):w?.j(e.data.x)};wk.onerror=e=>{e.preventDefault();wk=null;for(const w of wait.values())w.j('worker');wait.clear()}}catch{wk=null}
  return wk?new Promise((r,j)=>{const id=++seq;wait.set(id,{r,j});wk.postMessage({id,a,k})}).catch(()=>page(a,k)):page(a,k)};
async function mask(cv,x,y,w,h){const S=320,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(cv,x,y,w,h,0,0,S,S);const d=g.getImageData(0,0,S,S).data,a=new Float32Array(S*S*3);let m=1;for(let i=0;i<d.length;i++)if(i%4<3&&d[i]>m)m=d[i];const M=[.485,.456,.406],D=[.229,.224,.225];for(let i=0;i<S*S;i++)for(let k=0;k<3;k++)a[i*3+k]=(d[i*4+k]/m-M[k])/D[k];
  return infer(a)}
/* biggest solid blob in the mask, walked round its edge */
function trace(m,S,th=.5){const L=new Int32Array(S*S),st=[];let best=0,bn=0,id=0,bs=0;for(let i=0;i<S*S;i++)if(m[i]>th&&!L[i]){id++;let n=0;st.push(i);L[i]=id;while(st.length){const p=st.pop(),x=p%S;n++;for(const q of[x?p-1:-1,x<S-1?p+1:-1,p-S,p+S])if(q>=0&&q<S*S&&m[q]>th&&!L[q]){L[q]=id;st.push(q)}}if(n>bn){bn=n;best=id;bs=i}}
  if(!best)return{n:0};const on=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&L[y*S+x]==best,D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];let x=bs%S,y=bs/S|0,d=0,sx=x,sy=y,P=[];for(let k=0;k<9000;k++){P.push([x+.5,y+.5]);let f=0;for(let j=0;j<8;j++){const e=(d+6+j)%8;if(on(x+D[e][0],y+D[e][1])){x+=D[e][0];y+=D[e][1];d=e;f=1;break}}if(!f||(x==sx&&y==sy))break}
  let a=S,b=S,c=0,e=0;for(const [u,v] of P){a=Math.min(a,u);b=Math.min(b,v);c=Math.max(c,u);e=Math.max(e,v)}return{n:bn,P,b:[a,b,c,e]}}
const smooth=(P,w)=>P.map((_,i)=>{let x=0,y=0,s=0;for(let k=-w;k<=w;k++){const p=P[(i+k+P.length)%P.length],g=w+1-Math.abs(k);x+=p[0]*g;y+=p[1]*g;s+=g}return[x/s,y/s]});
const even=(P,N)=>{const d=[0];for(let i=1;i<=P.length;i++){const a=P[i-1],b=P[i%P.length];d.push(d[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]))}const T=d[P.length],o=[];let j=0;for(let k=0;k<N;k++){const t=T*k/N;while(d[j+1]<t)j++;const f=(t-d[j])/(d[j+1]-d[j]||1),a=P[j],b=P[(j+1)%P.length];o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}return o};
/* snap a soft mask to the edges in the photo, so that thin fins and tail tips are kept (guided filter) */
const boxB=(a,S,r)=>{const t=new Float32Array(S*S),o=new Float32Array(S*S);for(let y=0;y<S;y++){let s=0;for(let x=-r;x<S;x++){if(x+r<S)s+=a[y*S+x+r];if(x-r-1>=0)s-=a[y*S+x-r-1];if(x>=0)t[y*S+x]=s/(Math.min(S-1,x+r)-Math.max(0,x-r)+1)}}for(let x=0;x<S;x++){let s=0;for(let y=-r;y<S;y++){if(y+r<S)s+=t[(y+r)*S+x];if(y-r-1>=0)s-=t[(y-r-1)*S+x];if(y>=0)o[y*S+x]=s/(Math.min(S-1,y+r)-Math.max(0,y-r)+1)}}return o};
function snap(cv,x,y,w,h,m,S,N,r=7,e=.0012){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(cv,x,y,w,h,0,0,N,N);const d=g.getImageData(0,0,N,N).data,n=N*N,p=new Float32Array(n),R=[];for(let k=0;k<3;k++){const I=new Float32Array(n);for(let i=0;i<n;i++)I[i]=d[i*4+k]/255;R.push(I)}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=Math.min(S-1.001,Math.max(0,(i+.5)*S/N-.5)),v=Math.min(S-1.001,Math.max(0,(j+.5)*S/N-.5)),a=u|0,b=v|0,f=u-a,q=v-b;p[j*N+i]=(m[b*S+a]*(1-f)+m[b*S+a+1]*f)*(1-q)+(m[(b+1)*S+a]*(1-f)+m[(b+1)*S+a+1]*f)*q}
  const mp=boxB(p,N,r),o=new Float32Array(n),W=new Float32Array(n);for(const I of R){const mi=boxB(I,N,r),ip=boxB(I.map((v,i)=>v*p[i]),N,r),ii=boxB(I.map(v=>v*v),N,r),A=new Float32Array(n),B=new Float32Array(n);for(let i=0;i<n;i++){const va=ii[i]-mi[i]*mi[i];A[i]=(ip[i]-mi[i]*mp[i])/(va+e);B[i]=mp[i]-A[i]*mi[i]}const a=boxB(A,N,r),b=boxB(B,N,r);for(let i=0;i<n;i++){const w=.02+Math.abs(a[i]);o[i]+=w*(a[i]*I[i]+b[i]);W[i]+=w}}for(let i=0;i<n;i++)o[i]=Math.max(o[i]/W[i],p[i]>.9?p[i]:0);return o}
const flipM=(m,S)=>{const o=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)o[y*S+x]=m[y*S+S-1-x];return o};
/* o.quick: one light look for live view. o.box: where the fish should be, as fractions */
window.fishOutline=async(s,o={})=>{const S=320,W=s.w,H=s.h;let b=o.box;if(!b){const t=trace(await mask(s.c,0,0,W,H),S);if(t.n<S*S*.012||t.n>S*S*.8)return null;if(o.quick)return t.P.length<40?null:even(smooth(t.P,3),120).map(p=>[p[0]/S,p[1]/S]);b=t.b.map(v=>v/S);b.P=t.P}
  let P=null,X,Y,w,h,N=440;for(let k=0;k<(o.passes??1);k++){const [a,c,d,e]=b,pd=Math.max((d-a)*W,(e-c)*H)*(k?.07:.13);X=Math.max(0,a*W-pd);Y=Math.max(0,c*H-pd);w=Math.min(W,d*W+pd)-X;h=Math.min(H,e*H+pd)-Y;
    let m=await mask(s.c,X,Y,w,h);if(o.flip??k){const f=document.createElement('canvas');f.width=Math.round(w);f.height=Math.round(h);const g=f.getContext('2d');g.translate(f.width,0);g.scale(-1,1);g.drawImage(s.c,X,Y,w,h,0,0,f.width,f.height);const z=flipM(await mask(f,0,0,f.width,f.height),S);m=m.map((v,i)=>(v+z[i])/2)}
    const u=trace(o.gf===0?(N=S,m):snap(s.c,X,Y,w,h,m,S,N),N,o.th??.36);if(u.n<N*N*.06){if(!P)break;else break}P=u.P.map(p=>[(X+p[0]/N*w)/W,(Y+p[1]/N*h)/H]);b=[(X+u.b[0]/N*w)/W,(Y+u.b[1]/N*h)/H,(X+u.b[2]/N*w)/W,(Y+u.b[3]/N*h)/H]}
  if(!P&&b.P)P=b.P.map(p=>[p[0]/S,p[1]/S]);if(!P||P.length<40)return null;return even(smooth(P,2),260)};
/* Is it really a fish? Looks at the outlined part and at the whole picture. Above 0 = fish. */
const F=224,boxOf=P=>{const b=[1,1,0,0];for(const [x,y] of P){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}return b};
const tile=(draw)=>{const c=document.createElement('canvas');c.width=c.height=F;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#7f7f7f';g.fillRect(0,0,F,F);g.imageSmoothingQuality='high';draw(g);const d=g.getImageData(0,0,F,F).data,a=new Float32Array(F*F*3);for(let i=0;i<F*F;i++)for(let k=0;k<3;k++)a[i*3+k]=d[i*4+k]/127.5-1;return a};
const join=L=>{const a=new Float32Array(L.length*F*F*3);L.forEach((l,i)=>a.set(l,i*F*F*3));return a};
const put=(g,c,x,y,w,h)=>{const k=F/Math.max(w,h);g.drawImage(c,x,y,w,h,(F-w*k)/2,(F-h*k)/2,w*k,h*k)};
window.fishCheck=async(s,P)=>{const W=s.w,H=s.h,L=[tile(g=>put(g,s.c,0,0,W,H))];if(P){const b=boxOf(P),m=Math.max((b[2]-b[0])*W,(b[3]-b[1])*H)*.08,x=Math.max(0,b[0]*W-m),y=Math.max(0,b[1]*H-m),w=Math.min(W,b[2]*W+m)-x,h=Math.min(H,b[3]*H+m)-y;L.push(tile(g=>put(g,s.c,x,y,w,h)))}const r=(await infer(join(L),'fish')).s;return{all:r[0],cut:r[1]??-9,s:P?(r[0]*.4+r[1]*.6):r[0]}};
/* which species photos look most like it: the fish alone, laid level, both ways up */
window.fishKin=async(s,P)=>{const [a,b]=fishEnds(P,s.w,s.h),t=Math.atan2((b[1]-a[1])*s.h,(b[0]-a[0])*s.w);const Q=P.map(p=>[p[0]*s.w,p[1]*s.h]),R=Q.map(([x,y])=>[x*Math.cos(t)+y*Math.sin(t),-x*Math.sin(t)+y*Math.cos(t)]),x0=Math.min(...R.map(p=>p[0])),x1=Math.max(...R.map(p=>p[0])),y0=Math.min(...R.map(p=>p[1])),y1=Math.max(...R.map(p=>p[1])),k=F/1.06/Math.max(x1-x0,y1-y0);
  let best={};for(const f of[1,-1]){const r=(await infer(tile(g=>{g.translate(F/2,F/2);g.scale(k,k*f);g.translate(-(x0+x1)/2,-(y0+y1)/2);g.rotate(-t);g.beginPath();Q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.clip();g.drawImage(s.c,0,0,s.w,s.h)}),'fish')).like;for(const i in r)best[i]=Math.max(best[i]??-1,r[i])}return best};
/* does the outline have the build of a fish? */
window.fishLike=(P,W,H)=>{let a=0,x0=1,x1=0,y0=1,y1=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});a=Math.abs(a/2);if(a<.015||a>.6)return false;const [u,v]=fishEnds(P,W,H),L=Math.hypot((u[0]-v[0])*W,(u[1]-v[1])*H),mid=a*W*H/L,r=L/mid;const edge=(x0<.012)+(x1>.988)+(y0<.012)+(y1>.988);return r>2.1&&r<22&&edge<2};
/* the two ends of the fish: farthest pair on the outline */
window.fishEnds=(P,W,H)=>{let m=0,r;for(let i=0;i<P.length;i+=2)for(let j=i+2;j<P.length;j+=2){const d=Math.hypot((P[i][0]-P[j][0])*W,(P[i][1]-P[j][1])*H);if(d>m){m=d;r=[P[i],P[j]]}}return r};

/* One frame of the scan. P = outline, k = how much of it is drawn (0-1), t = seconds, o = {dim, lock, pts, len} */
window.scanFx=(cv,P,k,t,o={})=>{const w=cv.clientWidth,h=cv.clientHeight,D=Math.min(2,devicePixelRatio||1);if(!w)return;if(cv.width!=Math.round(w*D)||cv.height!=Math.round(h*D)){cv.width=Math.round(w*D);cv.height=Math.round(h*D)}const g=cv.getContext('2d');g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h);
  const Q=P?.map(p=>[p[0]*w,p[1]*h]);let b=[w*.06,h*.2,w*.94,h*.8];if(Q){b=[1e9,1e9,-1e9,-1e9];for(const [x,y] of Q){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}}
  const body=new Path2D;Q?.forEach((p,i)=>i?body.lineTo(...p):body.moveTo(...p));body.closePath();
  /* everything but the fish goes dark */
  const dim=new Path2D;dim.rect(-2,-2,w+4,h+4);if(Q)dim.addPath(body);g.fillStyle=`rgba(4,52,43,${(o.dim??.6)*(Q?Math.min(1,k*1.6):.7)})`;g.fill(dim,'evenodd');
  g.save();if(Q)g.clip(body);const bw=b[2]-b[0],bh=b[3]-b[1];if(!o.still&&Q){g.fillStyle='rgba(6,60,46,.34)';g.fillRect(b[0],b[1],bw,bh)}g.globalCompositeOperation='lighter';
  if(!o.still){
    /* slanted light streaks */
    const sl=bh*.45,run=bw+bh+160;for(const [sp,wd,al,of] of[[.55,bw*.24,.75,0],[.55,bw*.05,1.3,.13],[.55,bw*.03,1.1,.19],[.38,bw*.14,.55,.5],[.38,bw*.03,1.2,.59],[.8,bw*.02,.9,.33]]){const x=b[0]-80+((t*sp+of)%1)*run-wd/2;const G=g.createLinearGradient(x,0,x+wd,0);G.addColorStop(0,'rgba(214,255,170,0)');G.addColorStop(.7,`rgba(236,255,214,${Math.min(1,al*.75)})`);G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.beginPath();g.moveTo(x+sl/2,b[1]-6);g.lineTo(x+wd+sl/2,b[1]-6);g.lineTo(x+wd-sl/2,b[3]+6);g.lineTo(x-sl/2,b[3]+6);g.fill()}
    /* fine scan rows that light up round the beam */
    const by=b[1]+bh*(Math.sin(t*2.1)+1)/2;for(let y=b[1];y<b[3];y+=4){const a=Math.max(0,1-Math.abs(y-by)/(bh*.24));if(a>.02){g.fillStyle=`rgba(214,255,170,${a*.4})`;g.fillRect(b[0],y,bw,1)}}g.fillStyle='rgba(255,255,255,.85)';g.fillRect(b[0],by,bw,1.4)}
  /* sparks on scales and fins */
  for(const [px,py,m] of o.pts||[]){const a=m*Math.max(0,Math.sin(t*5+px*61+py*37))*.8;if(a>.15){g.fillStyle=`rgba(255,255,255,${a})`;g.fillRect(px*w-.8,py*h-.8,1.7,1.7)}}
  if(o.lock>0){g.fillStyle=`rgba(255,255,255,${o.lock*.5})`;g.fill(body)}g.restore();
  /* the white outline, drawn from the nose round */
  if(Q&&k>0){const n=Math.max(2,Math.floor(Q.length*Math.min(1,k)));const L=new Path2D;for(let i=0;i<n;i++)i?L.lineTo(...Q[i]):L.moveTo(...Q[i]);if(k>=1)L.closePath();g.lineJoin=g.lineCap='round';g.strokeStyle='rgba(190,255,120,.24)';g.lineWidth=15;g.stroke(L);g.strokeStyle='rgba(222,255,180,.4)';g.lineWidth=8;g.stroke(L);g.strokeStyle='#fff';g.lineWidth=2.8;g.stroke(L);
    if(k<1){const p=Q[n-1],R=g.createRadialGradient(...p,0,...p,20);R.addColorStop(0,'rgba(255,255,255,1)');R.addColorStop(.3,'rgba(214,255,150,.7)');R.addColorStop(1,'rgba(180,255,120,0)');g.fillStyle=R;g.beginPath();g.arc(...p,20,0,7);g.fill()}
    else if(!o.still){for(const f of[0,.5]){const c=(t*.22+f)%1,m=26;for(let i=0;i<m;i++){const p=Q[Math.floor((c*Q.length+i)%Q.length)];g.fillStyle=`rgba(255,255,255,${i/m*.9})`;g.beginPath();g.arc(...p,1+i/m*2.6,0,7);g.fill()}}}}
  /* corner brackets */
  const pd=16+(Q?Math.max(0,1-k*2)*26:Math.sin(t*3)*6+6),x0=Math.max(8,b[0]-pd),y0=Math.max(8,b[1]-pd),x1=Math.min(w-8,b[2]+pd),y1=Math.min(h-8,b[3]+pd),c=22;g.strokeStyle=o.lock!=null&&o.lock>=0?'#c9f27a':'#fff';g.lineWidth=3;g.lineCap='round';g.beginPath();for(const [x,y,dx,dy] of[[x0,y0,1,1],[x1,y0,-1,1],[x1,y1,-1,-1],[x0,y1,1,-1]]){g.moveTo(x+dx*c,y);g.lineTo(x,y);g.lineTo(x,y+dy*c)}g.stroke();return[x0,y0,x1,y1]};
}
