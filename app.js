// ===== ADD YOUR DETAILS HERE =====
const ME={email:'',phone:'',linkedin:'',github:'https://github.com/CodeVansh-22',cv:''}; // cv:'resume.pdf'
const ANALYTICS=[1,2,3,4].map(n=>({title:'Analytics Project '+n,desc:'[Add: problem, dataset aur result]',tools:'[Add: tools]'}));

const $=s=>document.querySelector(s), root=document.documentElement;
$('#agrid').innerHTML=ANALYTICS.map((p,i)=>`<article class="card"><p class="tag">0${i+1}</p><h4>${p.title}</h4><p class="mute">${p.desc}</p><p class="tag">${p.tools}</p></article>`).join('');
const links=[['GitHub',ME.github,ME.github],['LinkedIn',ME.linkedin,ME.linkedin],['Email',ME.email,'mailto:'+ME.email],['Phone',ME.phone,'tel:'+ME.phone.replace(/\s/g,'')]];
$('#links').innerHTML=links.map(([n,v,h])=>v?`<a class="btn" href="${h}" target="_blank" rel="noopener">${n==='Email'||n==='Phone'?v:n+' ↗'}</a>`:`<span class="btn">[Add ${n}]</span>`).join('');
$('#social').innerHTML=links.filter(l=>l[1]).map(([n,v,h])=>`<a href="${h}" target="_blank" rel="noopener">${n}</a>`).join('');
if(ME.cv){$('#cv').href=ME.cv;$('#cv').hidden=false}

const sun='<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>';
const moon='<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
const icon=()=>$('#theme').innerHTML=root.dataset.theme==='dark'?sun:moon;
$('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('theme',root.dataset.theme)}catch(e){}icon()};icon();
$('#menu').onclick=()=>$('#nav').classList.toggle('open');
$('#nav').onclick=()=>$('#nav').classList.remove('open');
addEventListener('scroll',()=>$('header').classList.toggle('scrolled',scrollY>40),{passive:true});
const tick=()=>$('#clock').textContent=new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'});tick();setInterval(tick,15000);
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.05});
document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50%'});
document.querySelectorAll('section').forEach(s=>spy.observe(s));

// ===== WebGL glass discs =====
(()=>{
const c=$('#gl'),gl=c.getContext('webgl',{premultipliedAlpha:true,antialias:true});
if(!gl)return;
const VS=`attribute vec3 p,n;uniform mat4 M,P;varying vec3 N,W,L;
void main(){vec4 w=M*vec4(p,1.);W=w.xyz;N=mat3(M)*n;L=p;gl_Position=P*w;}`;
const FS=`precision mediump float;varying vec3 N,W,L;uniform float dark,t,id;
vec3 env(vec3 r){
 vec3 base=mix(mix(vec3(.55,.5,.75),vec3(1.),r.y*.5+.5),mix(vec3(.03,.02,.08),vec3(.2,.14,.4),r.y*.5+.5),dark);
 base+=vec3(.9,.35,.85)*pow(max(dot(r,normalize(vec3(-.8,.2,.5))),0.),5.);
 base+=vec3(.2,.6,1.)*pow(max(dot(r,normalize(vec3(.8,-.3,.4))),0.),5.);
 base+=vec3(1.)*pow(max(sin(r.x*7.+r.y*4.+id),0.),24.)*.7;
 return base;}
void main(){
 vec3 n=normalize(N),v=normalize(vec3(0.,0.,9.)-W);
 if(dot(n,v)<0.)n=-n;
 float f=pow(1.-max(dot(n,v),0.),2.);
 vec3 film=.5+.5*cos(6.283*(f*1.3+length(L.xy)*.45+id*.13+t*.03)+vec3(0.,2.1,4.2));
 vec3 col=mix(vec3(.32,.16,.62),env(reflect(-v,n)),.35+.65*f);
 col=mix(col,film,.3);
 float ring=smoothstep(.04,0.,abs(length(L.xy)-.86));
 col+=ring*.35+pow(max(dot(n,normalize(v+vec3(-.4,.7,.6))),0.),60.);
 float a=clamp(.52+f*.45+ring*.2,0.,.95);
 gl_FragColor=vec4(col*a,a);}`;
const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
// disc = rotated profile (rounded edge)
const prof=[[0,.14,0,1],[.9,.14,0,1]];
for(let i=0;i<=10;i++){const a=Math.PI/2-i*Math.PI/10;prof.push([.9+.1*Math.cos(a),.14*Math.sin(a),Math.cos(a),Math.sin(a)])}
prof.push([.9,-.14,0,-1],[0,-.14,0,-1]);
const d=[],S=72;
const vert=(k,s)=>{const a=s/S*6.2832,[r,z,nr,nz]=prof[k];d.push(r*Math.cos(a),r*Math.sin(a),z,nr*Math.cos(a),nr*Math.sin(a),nz)};
for(let k=0;k<prof.length-1;k++)for(let s=0;s<S;s++){vert(k,s);vert(k+1,s);vert(k+1,s+1);vert(k,s);vert(k+1,s+1);vert(k,s+1)}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
['p','n'].forEach((name,i)=>{const l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,i*12)});
const U=n=>gl.getUniformLocation(pr,n),uM=U('M'),uP=U('P'),uD=U('dark'),uT=U('t'),uI=U('id');
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.CULL_FACE);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mx=0,visible=true;addEventListener('pointermove',e=>mx=e.clientX/innerWidth-.5);
new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(c);
function draw(ms){
 requestAnimationFrame(draw);if(!visible)return;
 const t=still?0:ms/1000,dpr=Math.min(devicePixelRatio,2),w=c.clientWidth*dpr|0,h=c.clientHeight*dpr|0;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
 const asp=w/h,F=1/Math.tan(.35);
 gl.uniformMatrix4fv(uP,false,[F/asp,0,0,0, 0,F,0,0, 0,0,-1.02,-1, 0,0,-.2,0]);
 gl.uniform1f(uD,root.dataset.theme==='dark'?1:0);gl.uniform1f(uT,t);
 const half=Math.max(asp,.75)*3.3,list=[];
 for(let i=0;i<11;i++){
  const u=((i/11+t*.015)%1)*2-1;
  list.push({i,x:u*half*1.25,y:-1.7+u*u*2.1+Math.sin(t*.8+i)*.07,z:u*u*1.6-1,ry:(1-Math.abs(u))*1.25*(u<0?1:1)+.25+mx*.4,rz:-u*.45,s:.82+u*u*.3});
 }
 list.sort((a,b)=>a.z-b.z);
 for(const o of list){
  const a=Math.cos(o.ry),b=Math.sin(o.ry),C=Math.cos(o.rz),Sn=Math.sin(o.rz),s=o.s;
  gl.uniformMatrix4fv(uM,false,[C*a*s,Sn*a*s,-b*s,0, -Sn*s,C*s,0,0, C*b*s,Sn*b*s,a*s,0, o.x,o.y,o.z-0,1]);
  gl.uniform1f(uI,o.i);
  // view: translate z by -9
  gl.uniformMatrix4fv(uP,false,[F/asp,0,0,0, 0,F,0,0, 0,0,-1.02,-1, 0,0,9*1.02-.2,9]);
  gl.cullFace(gl.FRONT);gl.drawArrays(gl.TRIANGLES,0,d.length/6);
  gl.cullFace(gl.BACK);gl.drawArrays(gl.TRIANGLES,0,d.length/6);
 }
}
requestAnimationFrame(draw);
})();
