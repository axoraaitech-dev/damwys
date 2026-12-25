/* Runs the outline network. Used as a background worker so that the scan keeps moving, or in the page if workers are blocked. */
{
let ready;
const script=s=>self.importScripts?(importScripts(s),0):new Promise((r,j)=>{const e=document.createElement('script');e.src=s;e.onload=r;e.onerror=j;document.head.append(e)});
const half=h=>{const e=h>>10&31,m=h&1023;return(h>>15?-1:1)*(e?2**(e-15)*(1+m/1024):2**-24*m)};
const bytes=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
/* the CPU engine first: no warm-up and the same result on every phone. Graphics chip if that fails. */
async function engine(){try{await Promise.all([script('tf-wasm.min.js'),script('tf-simd.js')]);const u=bytes(TFSIMD);TFSIMD='';tf.env().platform.fetch=async()=>new Response(u,{headers:{'Content-Type':'application/wasm'}});tf.wasm.setWasmPaths('./',true);if(await tf.setBackend('wasm'))return}catch{}await tf.setBackend('webgl');await tf.ready()}
async function net(){return ready??=(async()=>{await Promise.all([script('tf.min.js'),script('net.js')]);const u=bytes(UNET.w);UNET.w='';await engine();let p=0;const b=u.buffer;
  return UNET.n.map(n=>{if(n[0]!='c')return n;const [t,i,sh,d,pad]=n,o=sh[3],f=k=>{const h=new Uint16Array(b.slice(p,p+k*2)),a=new Float32Array(k);p+=k*2;for(let j=0;j<k;j++)a[j]=half(h[j]);return a},bi=f(o),w=f(sh[0]*sh[1]*sh[2]*o);return[t,i,tf.tensor4d(w,sh),tf.tensor1d(bi),d,pad]})})().catch(e=>{ready=null;throw e})}

self.runNet=async a=>{const N=await net(),S=320;const o=tf.tidy(()=>{const v=[tf.tensor4d(a,[1,S,S,3])],last={};N.forEach((n,i)=>[].concat(n[1]).forEach(j=>last[j]=i));N.forEach((n,i)=>{const X=v[n[1]];let r;switch(n[0]){case'c':r=tf.add(tf.conv2d(X,n[2],1,n[5]?'same':'valid','NHWC',n[4]),n[3]);break;case'r':r=tf.relu(X);break;case'p':r=tf.maxPool(X,2,2,'same');break;case'z':r=tf.image.resizeBilinear(X,n[2],false,true);break;case'k':r=tf.concat(n[1].map(j=>v[j]),3);break;case'a':r=tf.add(v[n[1][0]],v[n[1][1]]);break;default:r=tf.sigmoid(X)}v.push(r);[].concat(n[1]).forEach(j=>{if(last[j]==i&&v[j]){v[j].dispose();v[j]=null}})});return v[v.length-1]});
  const r=await o.data();o.dispose();return r};
/* fish check: a = pictures of 224 x 224, gives for each a fish score and a fingerprint */
let fn;async function fnet(){await net();return fn??=(async()=>{await script('fishnet.js');const F=self.FNET,b=bytes(F.w).buffer;F.w='';let p=0;const f=k=>{const a=new Float32Array(b,p,k);p+=k*4;return a};
  const N=F.n.map(n=>{if(n[0]=='a')return n;const [t,sh,s,act]=n,o=t=='d'?sh[2]:sh[3],sc=f(o),bi=f(o),k=sh[0]*sh[1]*sh[2]*sh[3],q=new Int8Array(b,p,k),w=new Float32Array(k);p+=Math.ceil(k/4)*4;for(let i=0;i<k;i++)w[i]=q[i]*sc[i%o];return[t,tf.tensor4d(w,sh),tf.tensor1d(bi),s,act]});
  const w=f(1280).slice(),c=f(1)[0],V=new Int8Array(bytes(F.v).buffer);F.v='';return{N,w,c,V,ids:F.ids}})().catch(e=>{fn=null;throw e})}
self.runFish=async a=>{const {N,w,c,V,ids}=await fnet(),D=1280,n=a.length/150528|0,out=tf.tidy(()=>{let x=tf.tensor4d(a,[n,224,224,3]);const H=[x];for(const l of N){if(l[0]=='a')x=tf.add(x,H[H.length-1-l[1]]);else{const [t,k,b,s,act]=l;x=tf.add(t=='d'?tf.depthwiseConv2d(x,k,s,'same'):tf.conv2d(x,k,s,'same'),b);if(act)x=tf.relu6(x)}H.push(x)}return tf.mean(x,[1,2])});const d=await out.data();out.dispose();
  const S=[],Q=new Float32Array(D);for(let i=0;i<n;i++){let s=c;for(let j=0;j<D;j++){s+=d[i*D+j]*w[j];Q[j]+=d[i*D+j]}S.push(s)}
  let qn=0;for(const v of Q)qn+=v*v;const like={};ids.forEach((id,k)=>{let m=-1;for(let r=k*2;r<k*2+2;r++){let s=0,z=0;for(let j=0;j<D;j++){const v=V[r*D+j];s+=v*Q[j];z+=v*v}m=Math.max(m,s/Math.sqrt(z*qn))}like[id]=m});return{s:S,like}};
if(self.importScripts)onmessage=async e=>{try{postMessage({id:e.data.id,m:await(e.data.k=='fish'?runFish:runNet)(e.data.a)})}catch(x){postMessage({id:e.data.id,x:String(x)})}};
}
