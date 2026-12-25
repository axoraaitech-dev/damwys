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
if(self.importScripts)onmessage=async e=>{try{postMessage({id:e.data.id,m:await runNet(e.data.a)})}catch(x){postMessage({id:e.data.id,x:String(x)})}};
}
