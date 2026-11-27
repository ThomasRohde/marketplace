(() => {
"use strict";
const PI=Math.PI, TAU=2*PI, cos=Math.cos, sin=Math.sin, clamp=(x)=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const W=1600,H=900, ink="#1e302e", red="#9d3d2d", parchment="#ebe3ca";
const ground=0.021;
// Each curve is the shoreline displaced inward towards a common summit.
// One horizontal world unit is 100 m. One vertical world unit is 100 m.
function point(a,t) {
  const q=1-t, cr=cos(a), sr=sin(a);
  const r=1+.11*sin(3*a+.1)+.075*cos(5*a-.7)+.035*sin(9*a+.8)+.032*cos(13*a)+.014*sin(23*a)+.012*cos(32*a);
  const landX=4.05*cr*r,landZ=2.64*sr*r-.16*landX;
  const ridge=Math.pow(.5+.5*cos(3*a-.82),3),spur=.5+.5*cos(5*a+.49);
  const exponent=.57+.44*(1-ridge)+.29*(1-spur);
  const shelf=.23+.35*ridge+.08*sin(7*a);
  const profile=(.83-.17*spur)*Math.pow(q,exponent)+(.17+.17*spur)*(1-smooth(shelf-.17,shelf+.21,t));
  const summitX=1.34,summitZ=-.56;
  return [lerp(summitX,landX,profile),t*3.2,lerp(summitZ,landZ,profile)];
}
function basis(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function norm(v){let n=Math.hypot(...v)||1;return v.map(e=>e/n)}
function sub(a,b){return a.map((e,i)=>e-b[i])}
function dot(a,b){return a.reduce((s,e,i)=>s+e*b[i],0)}
const glCanvas=document.createElement("canvas");
glCanvas.width=1440;glCanvas.height=810;
const gl=glCanvas.getContext("webgl",{alpha:false,antialias:true,preserveDrawingBuffer:true});
if(!gl)throw Error("This presentation requires WebGL.");
gl.getExtension("OES_standard_derivatives");
const vs=`
attribute vec3 pos;attribute vec2 data;
uniform vec3 eye,rt,up,fw;uniform vec2 offset;uniform vec4 shape;
varying vec3 world;varying vec2 d;
float ss(float a,float b,float x){return smoothstep(a,b,x);}
void main(){
 d=data;world=pos;
 if(d.x<1.5 && d.x>0.5) world.y=.018+pos.y*shape.x;
 if(d.x<2.5 && d.x>1.5){
   float clear=sin(3.14159*ss(.02,.96,shape.z));
   float wave=.82+.18*cos(pos.x*.73+pos.z*.8-shape.z*6.);
   world.y=.027+pos.y*shape.y+clear*wave*(.21+.5*d.y);
 }
 vec3 v=world-eye;
 float dep=dot(v,fw);
 vec2 pr=vec2(dot(v,rt)*1.735,dot(v,up)*3.085);
 gl_Position=vec4(pr+offset*dep,dep*1.002-.18,dep);
}`;
const fs=`
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 world;varying vec2 d;
uniform sampler2D chart;uniform vec4 shape;uniform vec3 eye;uniform vec3 shadowEye,shadowRt,shadowUp;
uniform sampler2D shadows;uniform float pass,subdue;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return .55*noise(p)+.27*noise(p*2.13)+.13*noise(p*4.41)+.05*noise(p*9.1);}
vec3 paper=vec3(.923,.89,.797),darkink=vec3(.145,.234,.205);
void main(){
 float id=d.x;vec2 p=world.xz;
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 if(dot(n,eye-world)<0.)n=-n;
 vec3 light=normalize(vec3(-.76,.93,-.62));
 float depth=dot(world,light);
 if(pass>.5){gl_FragColor=vec4(vec3(clamp(.5+depth/30.,0.,1.)),1.);return;}
 vec2 suv=vec2(dot(world,shadowRt),dot(world,shadowUp))/20.+.5;
 float visibility=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   float ref=(texture2D(shadows,suv+vec2(float(i),float(j))*.00125).r-.5)*30.;
   visibility+=smoothstep(-.11,.025,depth-ref+.041)/9.;
 }
 float direct=max(0.,dot(n,light));
 float grain=noise(p*vec2(320.,295.))-.5;
 float broad=fb(p*1.3);
 float sun=.88+.14*smoothstep(-6.,7.,-p.x-p.y*.25);
 vec3 res=paper;
 if(id<.5){
   vec2 uv=p/vec2(12.,8.)+.5;
   vec3 tex=texture2D(chart,uv).rgb;
   vec3 model=mix(vec3(.16,.285,.267),vec3(.305,.445,.387),tex.g);
   model-=clamp((.78-tex.g)*.45,0.,.22);
   model*=.86+.22*broad+.06*grain;
   res=mix(tex,model,shape.w);
 }else if(id<1.5){
   float crag=fb(p*vec2(6.,5.))+grain*.1;
   float fleck=fb(p*31.);
   vec3 chalk=mix(vec3(.50,.47,.355),vec3(.955,.87,.68),.43+.50*crag);
   chalk+=.14*(fleck-.45)+vec3(.085,.036,-.021)*sin(world.y*11.+broad*4.)*.45;
   float steep=1.-abs(n.y);
   chalk=mix(chalk,vec3(.48,.453,.322),steep*.26);
   vec3 land=vec3(.89,.85,.714)+.022*(broad-.5)+.018*grain;
   float row=d.y*8.;
   float spacing=abs(row-floor(row+.5));
   float width=max(fwidth(row)*1.1,.021);
   float engraved=(1.-smoothstep(width*.50,width*1.50,spacing))*smoothstep(.84,.99,shape.z);
   if(d.y>.944)engraved=0.;
   vec3 inlay=mix(vec3(.132,.173,.139),vec3(.56,.114,.043),1.-smoothstep(.18,.45,abs(row-1.)));
   res=mix(land,chalk,shape.w);
   res=mix(res,inlay,engraved*.99);
 }else if(id<2.5){
   vec3 print=mix(darkink,vec3(.53,.203,.135),smoothstep(.11,.13,d.y)*(1.-smoothstep(.13,.14,d.y))*.86);
   vec3 bronze=mix(vec3(.145,.207,.175),vec3(.62,.136,.066),1.-smoothstep(.01,.08,abs(d.y-.125)));
   res=mix(print,bronze,shape.w);
 }else if(id<3.5){
   float veins=fb(vec2(p.x*.6,p.y*9.));
   vec3 wood=mix(vec3(.126,.077,.05),vec3(.41,.242,.125),.2+.58*veins+.20*noise(p*vec2(3.,88.)));
   res=mix(paper,wood,shape.w);
 }else if(id<4.5){
   res=mix(paper,vec3(.60,.416,.178)*(.78+.42*fb(p*24.)),shape.w);
 }else if(id<5.5){
   float timber=fb(vec2(p.x*.31,p.y*2.9)+.7*fb(p*1.2));
   vec3 desk=mix(vec3(.074,.076,.064),vec3(.38,.265,.146),timber*.86+.12*noise(p*vec2(1.,83.)));
   float seam=1.-smoothstep(.009,.035,abs(fract(p.y/2.5)-.5)*2.5);
   desk*=1.-.36*seam;
   res=mix(paper+grain*.014,desk,shape.w);
 }else if(id<6.5){
   res=mix(paper,vec3(.137,.19,.163),shape.w);
 }else{
   float laid=noise(p*vec2(92.,5.));
   res=mix(paper,vec3(.75,.686,.512)+.04*(laid-.5),shape.w);
 }
 vec3 ambient=vec3(.39,.47,.49)+.11*max(n.y,0.);
 vec3 key=vec3(.77,.67,.50)*direct*mix(.23,1.,visibility);
 vec3 lit=res*(ambient+key)*sun;
 if(id>4.5&&id<5.5)lit*=.75+.44*smoothstep(-.9,1.7,sin(p.x*.38+p.y*.27+1.));
 float spec=pow(max(0.,dot(normalize(normalize(eye-world)+light),n)),id>3.5&&id<4.5?29.:12.);
 if(id>1.5&&id<2.5||id>3.5&&id<4.5)lit+=vec3(.30,.21,.105)*spec*visibility;
 float dist=length(eye-world);
 lit=mix(lit,vec3(.185,.205,.175),smoothstep(17.,44.,dist)*.52);
 gl_FragColor=vec4(mix(res,lit,shape.w),1.);
}`;
function shader(kind,source){let o=gl.createShader(kind);gl.shaderSource(o,source);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
function program(vertex,frag){let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
const prog=program(vs,fs);
const shadowVS=vs.replace("gl_Position=vec4(pr+offset*dep,dep*1.002-.18,dep);","gl_Position=vec4(dot(world,rt)/10.,dot(world,up)/10.,-dot(world,-fw)/15.,1.);");
const shadowProg=program(shadowVS,`precision highp float; varying vec3 world;void main(){gl_FragColor=vec4(vec3(.5+dot(world,normalize(vec3(-.76,.93,-.62)))/30.),1.);}`);
let vertex=[],idx=[];
function vert(x,y,z,k,t=0){vertex.push(x,y,z,k,t);return vertex.length/5-1}
function quad(a,b,c,d){idx.push(a,b,c,a,c,d)}
function panel(corners,k){let a=corners.map(v=>vert(...v,k));quad(...a)}
function box(x0,x1,y0,y1,z0,z1,k){let v=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]].map(p=>vert(...p,k));[[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].forEach(s=>quad(...s.map(i=>v[i])))}
function surveyRoll(x,z,len,r,turn){
 const ring=(along,rad,a)=>[x+along*cos(turn)-rad*cos(a)*sin(turn),-.66+r+rad*sin(a),z+along*sin(turn)+rad*cos(a)*cos(turn)];
 for(let i=0;i<72;i++){
  let a=TAU*i/72,b=TAU*(i+1)/72;
  panel([ring(0,r,a),ring(len,r,a),ring(len,r,b),ring(0,r,b)],7);
  for(let end of [0,len])for(let j=0;j<8;j++){
   let inner=r*(.16+j*.105),outer=inner+.104*r,dx=end===0?-.004:.004;
   panel([ring(end+dx,inner,a),ring(end+dx,outer,a),ring(end+dx,outer,b),ring(end+dx,inner,b)],j%2===0?7:3);
  }
  for(let at of [len*.24,len*.76])panel([ring(at,r+.004,a),ring(at+.045,r+.004,a),ring(at+.045,r+.004,b),ring(at,r+.004,b)],4);
 }
}
panel([[-55,-.66,-55],[55,-.66,-55],[55,-.66,55],[-55,-.66,55]],5);
panel([[-52,-.68,-24],[52,-.68,-24],[52,27,-24],[-52,27,-24]],6);
surveyRoll(-7.8,-6.7,3.7,.28,-.28);
surveyRoll(-7.87,-7.42,4.1,.32,-.21);
box(-6.11,6.11,-.57,-.045,-4.11,4.11,3);
box(-6.085,6.085,-.14,-.108,-4.085,4.085,4);
box(-6.04,6.04,-.054,.002,-4.04,4.04,4);
panel([[-6,.008,-4],[6,.008,-4],[6,.008,4],[-6,.008,4]],0);
const A=252,L=80;
for(let j=0;j<=L;j++)for(let i=0;i<=A;i++){
 let q=point(TAU*i/A,j/L),a=vert(...q,1,j/L);
 if(j&&i)quad(a-A-2,a-A-1,a,a-1);
}
for(let j=0;j<8;j++){
 let t=j/8;
 for(let i=0;i<=A;i++){
  let a=TAU*i/A,p=point(a,t),v=point(a+.001,t),norm2=norm([v[2]-p[2],0,p[0]-v[0]]);
  let w=j===0?.014:j===1?.021:.014;
  let k=vert(p[0]+w*norm2[0],p[1],p[2]+w*norm2[2],2,t);
  vert(p[0]-w*norm2[0],p[1],p[2]-w*norm2[2],2,t);
  if(i)quad(k-2,k-1,k+1,k);
 }
}
const ixcount=idx.length;
const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertex),gl.STATIC_DRAW);
const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);vertex=idx=null;
function config(program){
 gl.useProgram(program);
 let a=gl.getAttribLocation(program,"pos"),b=gl.getAttribLocation(program,"data");gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(b);gl.vertexAttribPointer(a,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(b,2,gl.FLOAT,false,20,12);
 const uniform=n=>gl.getUniformLocation(program,n);
 return {u3:(n,v)=>gl.uniform3fv(uniform(n),v),u2:(n,v)=>gl.uniform2fv(uniform(n),v),u4:(n,v)=>gl.uniform4fv(uniform(n),v),u1:(n,v)=>gl.uniform1f(uniform(n),v),tex:(n,i)=>gl.uniform1i(uniform(n),i)};
}
function texture(unit,w,h,source=null){
 let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
 if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source);
 else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(let d of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,d,gl.CLAMP_TO_EDGE);
 return t;
}
// The map is registered directly to the model coordinates.
let chart=document.createElement("canvas");chart.width=1800;chart.height=1200;
let c=chart.getContext("2d");c.fillStyle=parchment;c.fillRect(0,0,1800,1200);c.save();c.translate(900,600);c.scale(150,150);
c.lineWidth=.004;c.strokeStyle="#c4c2a8";for(let a=-6;a<=6;a++){c.beginPath();c.moveTo(a,-4);c.lineTo(a,4);c.stroke()}
for(let a=-4;a<=4;a++){c.beginPath();c.moveTo(-6,a);c.lineTo(6,a);c.stroke()}
for(let j=1;j<=7;j++){c.lineWidth=.006;c.strokeStyle=j<3?"#abb4a1":"#c4c6b0";c.beginPath();for(let i=0;i<=360;i++){let a=i*TAU/360,p=point(a,0),r=j*.10+.011*j*sin(a*7+j*.4);let x=p[0]+cos(a)*r,z=p[2]+sin(a)*r;i?c.lineTo(x,z):c.moveTo(x,z)}c.closePath();c.stroke()}
c.restore();
c.strokeStyle="#758578";c.lineWidth=2;c.strokeRect(24,24,1752,1152);
for(let i=0;i<=34;i++){let x=24+i*1752/34;c.beginPath();c.moveTo(x,24);c.lineTo(x,24+(i%2?7:13));c.moveTo(x,1176);c.lineTo(x,1176-(i%2?7:13));c.stroke()}
c.fillStyle="#495c4f";c.font="25px Georgia";c.textAlign="center";c.fillText("N",1510,99);c.beginPath();c.moveTo(1510,112);c.lineTo(1498,168);c.lineTo(1510,155);c.fill();c.beginPath();c.moveTo(1510,112);c.lineTo(1522,168);c.lineTo(1510,155);c.closePath();c.stroke();
c.textAlign="left";c.font="23px Georgia";c.fillText("0",1130,1119);c.fillText("200 m",1380,1119);c.fillRect(1130,1136,150,5);c.strokeRect(1280,1136,150,5);
texture(0,0,0,chart);
const shade=texture(1,1024,1024);
let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shade,0);
let rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const light=norm([-.76,.93,-.62]),shadowRt=norm(basis([0,1,0],light)),shadowUp=norm(basis(light,shadowRt));
let oldShadow="";
gl.enable(gl.DEPTH_TEST);
function camera(tilt,spin,dist,target,shift){
 let dir=[cos(tilt)*sin(spin),sin(tilt),cos(tilt)*cos(spin)],eye=dir.map((e,i)=>target[i]+e*dist);
 let rt=[cos(spin),0,-sin(spin)],up=basis(dir,rt);
 return {eye,rt,up,fw:dir.map(v=>-v),shift};
}
function project(p,cam){
 let v=sub(p,cam.eye),z=dot(v,cam.fw);
 return [(1+1.735*dot(v,cam.rt)/z+cam.shift[0])*800,(1-3.085*dot(v,cam.up)/z-cam.shift[1])*450];
}
function renderWorld(cam,shape){
 let sk=shape.slice(0,3).map(x=>x.toFixed(3)).join(",");
 if(sk!==oldShadow&&shape[3]>.001){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,1024,1024);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   let u=config(shadowProg);u.u3("rt",shadowRt);u.u3("up",shadowUp);u.u3("fw",light.map(x=>-x));u.u4("shape",shape);
   gl.drawElements(gl.TRIANGLES,ixcount,gl.UNSIGNED_SHORT,0);oldShadow=sk;
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,glCanvas.width,glCanvas.height);
 let v=shape[3];gl.clearColor(lerp(.923,.121,v),lerp(.89,.171,v),lerp(.797,.157,v),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let u=config(prog);["rt","up","fw","eye"].forEach(n=>u.u3(n,cam[n]));u.u3("shadowRt",shadowRt);u.u3("shadowUp",shadowUp);u.u2("offset",cam.shift);u.u4("shape",shape);u.tex("chart",0);u.tex("shadows",1);gl.drawElements(gl.TRIANGLES,ixcount,gl.UNSIGNED_SHORT,0);
}
const scenes=[
 {title:"The mountain in the map",beats:[
  {duration:.8,note:"Give the audience a moment with the plate. Ask where they would begin a walk to the summit. Alder Island is an invented landscape."},
  {duration:1.8,note:"Trace the highlighted ring with your eye. Every point along it is 40 metres above the sea. Moving one ring inward adds another 40 metres."}]},
 {title:"The paper rises",beats:[
  {duration:5.5,note:"Follow the lifted ink as the camera comes down to table height. Pause at the model. Each line returns to precisely the elevation it represents. Horizontal and vertical model scales agree."},
  {duration:1.5,note:"The red markers pick out 80 and 160 metres. Between them the hill gains 80 metres in elevation. Ask how the same climb could feel different from the other side."}]},
 {title:"One climb, two approaches",beats:[
  {duration:1.45,note:"Follow each marked traverse from 80 to 160 metres. Both cross the same two contour intervals. Distances are plan distances rounded to the nearest metre, measured along the illustrated traverses."},
  {duration:1.15,note:"Compare the shorter eastern traverse against the western traverse. With the same gain in less horizontal distance, the east side has the steeper average slope."}]},
 {title:"Read the island",beats:[
  {duration:.95,note:"Return to the original map. Which side would you choose for a gentler climb between the marked elevations? Give the audience time to answer."},
  {duration:1.25,note:"The western approach has wider spacing and the gentler average slope. Invite the audience to read a second patch of the map using the same rule."}]}
];
function txt(ctx,text,x,y,size,opts={}){
 ctx.save();ctx.fillStyle=opts.color||ink;ctx.font=(opts.style||"")+" "+size+"px "+(opts.face||"Georgia");ctx.textAlign=opts.align||"left";if(opts.tracking)ctx.letterSpacing=opts.tracking+"px";ctx.fillText(text,x,y);ctx.restore();
}
function label(c,s,x,y,color=ink,sz=19){txt(c,s,x,y,sz,{face:"Arial",tracking:2.2,color})}
function seg(c,a,b,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
function circular(c,p,r,fill,stroke,w=2){c.beginPath();c.arc(...p,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function faded(c,a,cb){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);cb();c.restore()}
const east=PI/12,west=PI;
function route(a){let len=0,arr=[];for(let i=0;i<=70;i++){let t=.25+i/70*.25,v=point(a,t);if(i){let p=arr[i-1];len+=Math.hypot(v[0]-p[0],v[2]-p[2])*100}arr.push(v)}return {arr,len:Math.round(len)}}
const WEST=route(west),EAST=route(east);
function styleCamera(x=0){
 return camera(lerp(PI/2-.0001,.352,x),lerp(0,-.38,x),lerp(13.05,12.9,x),[lerp(0,.05,x),lerp(0,.85,x),lerp(0,.03,x)],[lerp(.327,.06,x),lerp(-.007,-.075,x)]);
}
function grade(c,amount){
 faded(c,amount,()=>{
  let g=c.createLinearGradient(0,0,0,315);g.addColorStop(0,"rgba(10,24,22,.82)");g.addColorStop(.50,"rgba(10,24,22,.42)");g.addColorStop(1,"rgba(10,24,22,0)");c.fillStyle=g;c.fillRect(0,0,W,315);
  let v=c.createRadialGradient(860,425,320,800,450,945);v.addColorStop(0,"rgba(21,17,12,0)");v.addColorStop(1,"rgba(18,18,15,.43)");c.fillStyle=v;c.fillRect(0,0,W,H);
 });
}
function paperMount(c,alpha){
 faded(c,alpha,()=>{
  let bg=c.createLinearGradient(0,0,740,0);bg.addColorStop(0,"#ebe3ca");bg.addColorStop(.71,"#ebe3ca");bg.addColorStop(1,"rgba(235,227,202,0)");c.fillStyle=bg;c.fillRect(0,0,740,H);
  seg(c,[67,96],[391,96],"#93927d",1.25);
 });
}
function header(c,t,hero=false){label(c,t,70,81,hero?"#f1e9cf":"#56685b",17)}
function topTitle(c){header(c,"STUDIES IN RELIEF   /   I");txt(c,"The Mountain",64,340,86);txt(c,"in the Map",67,432,95,{style:"italic",color:red});txt(c,"Where would you start",71,573,31);txt(c,"a walk to the summit?",71,615,31);}
function margin(c){txt(c,"ALDER ISLAND",70,809,19,{face:"Arial",tracking:2.9});txt(c,"An invented topography",70,844,23,{style:"italic",color:"#637367"})}
function ring(c,cam,t,raised,alpha,color=red,width=4){
 faded(c,alpha,()=>{c.strokeStyle=color;c.lineWidth=width;c.lineJoin="round";c.beginPath();for(let i=0;i<=300;i++){let v=point(i*TAU/300,t);v[1]=.03+v[1]*raised;let s=project(v,cam);i?c.lineTo(...s):c.moveTo(...s)}c.closePath();c.stroke()})
}
function flatLeader(c,cam,t,a,txtv,xoff,yoff){
 let p=point(a,t);p[1]=.04;let q=project(p,cam),end=[q[0]+xoff,q[1]+yoff],end2=[end[0]+(xoff>0?40:-40),end[1]];
 seg(c,q,end,red,2);seg(c,end,end2,red,2);circular(c,q,4,red);txt(c,txtv,end2[0]+(xoff>0?8:-8),end2[1]+7,25,{color:red,align:xoff>0?"left":"right"});
}
function learn(c,cam){header(c,"STUDIES IN RELIEF   /   I");txt(c,"One line,",66,325,84);txt(c,"one height.",69,412,81,{style:"italic",color:red});txt(c,"Contour interval",72,562,29);txt(c,"40 m",68,642,75);}
function reliefCaption(c,b,p){
 header(c,"STUDIES IN RELIEF   /   II",true);
 if(b===0){txt(c,"The paper rises.",65,174,76,{style:"italic",color:"#fbefd2"});}
 else {faded(c,1-smooth(0,.48,p),()=>txt(c,"The paper rises.",65,174,76,{style:"italic",color:"#fbefd2"}));faded(c,smooth(.21,.8,p),()=>txt(c,"Two intervals up.",65,174,76,{style:"italic",color:"#fbefd2"}))}
}
function routeLine(c,cam,route,p,col){
 if(p<=0)return;
 let pts=route.arr.map(v=>project([v[0],.04,v[2]],cam));
 c.lineJoin="round";c.lineCap="round";let count=Math.max(2,Math.floor((pts.length-1)*p)+1);
 for(let [w,st] of [[15,parchment],[8,col]]){c.beginPath();pts.slice(0,count).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.lineWidth=w;c.strokeStyle=st;c.stroke()}
 for(let q of [pts[0],pts[count-1]])circular(c,q,7,parchment,col,3);
}
function marker(c,cam,v,txtv,offset,color){
 let p=project(v,cam),a=[p[0]+offset[0],p[1]+offset[1]];seg(c,p,a,color,1.5);circular(c,p,4,color);txt(c,txtv,a[0],a[1]-8,27,{color,align:"center"});
}
function compareCamera(k=1){return camera(PI/2-.0001,0,lerp(13.05,18.,k),[0,0,0],[lerp(.327,.35,k),lerp(-.007,.321,k)])}
function profile(c,route,x,col,p){
 if(p<=0)return;
 const base=796,scale=2.33;
 let len=0,pts=[[x,base]],steps=Math.round((route.arr.length-1)*p);
 for(let i=1;i<=steps;i++){let a=route.arr[i-1],v=route.arr[i];len+=Math.hypot(v[0]-a[0],v[2]-a[2])*100;pts.push([x+len*scale,base-(v[1]*100-80)*scale]);}
 if(pts.length<2)return;
 let end=pts.at(-1);
 c.save();c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.lineTo(end[0],base);c.closePath();c.clip();
 c.fillStyle=col==red?"#d8b09a":"#a9b7a2";c.fillRect(x,550,len*scale,250);
 for(let i=-220;i<len*scale+220;i+=11)seg(c,[x+i,base],[x+i+90,base-208],col,1);
 c.restore();c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=col;c.lineWidth=5;c.stroke();circular(c,end,5,col);
 faded(c,smooth(.62,1,p),()=>txt(c,route.len+" m run",x+len*scale*.5,844,30,{align:"center",color:col}));
}
function pair(c,cam,p,b){
 header(c,"STUDIES IN RELIEF   /   III");
 txt(c,"One climb,",67,242,79);txt(c,"two approaches.",70,329,70,{style:"italic",color:red});
 txt(c,"Both gain 80 m.",72,417,32);
 routeLine(c,cam,WEST,b?1:p,"#345f56");routeLine(c,cam,EAST,b?p:0,red);
 const tag=(route,what,dx,dy,col)=>{let v=route.arr[0];marker(c,cam,[v[0],.04,v[2]],what,[dx,dy],col)};
 faded(c,b?1:p,()=>tag(WEST,"West",-30,74,"#345f56"));faded(c,b?p:0,()=>tag(EAST,"East",65,-65,red));
 c.fillStyle=parchment;c.fillRect(0,530,1600,370);seg(c,[66,530],[1530,530],"#73816c",1.5);
 label(c,"WESTERN APPROACH",151,579,"#345f56",19);faded(c,b?p:0,()=>label(c,"EASTERN APPROACH",903,579,red,19));
 for(let h of [80,120,160]){
   let y=796-(h-80)*2.33;txt(c,h+" m",124,y+6,21,{align:"right",color:"#676e5e"});
   c.save();if(h>80)c.setLineDash([5,7]);seg(c,[151,y],[720,y],"#939982",1);
   faded(c,b?p:0,()=>seg(c,[903,y],[1472,y],"#939982",1));c.restore();
 }
 profile(c,WEST,151,"#345f56",b?1:p);profile(c,EAST,903,red,b?p:0);
}
function ending(c,cam,p,b){
 header(c,"STUDIES IN RELIEF   /   IV");
 if(!b){txt(c,"Read the",67,319,83);txt(c,"island.",68,408,93,{style:"italic",color:red});txt(c,"Which side gives you",70,555,30);txt(c,"the gentler climb?",70,598,30)}
 else{faded(c,1-smooth(0,.35,p),()=>ending(c,cam,0,false));faded(c,smooth(.15,.76,p),()=>{txt(c,"Take the",66,319,83);txt(c,"west slope.",69,408,87,{style:"italic",color:"#345f56"});txt(c,"Wider spacing.",71,553,32);txt(c,"A gentler climb.",71,599,32)});routeLine(c,cam,WEST,p,"#345f56");}
 margin(c);
}
function web(c,cam,shape){renderWorld(cam,shape);c.drawImage(glCanvas,0,0,W,H);grade(c,shape[3]);}
function frame(c,{scene:s,beat:b,p}){
 const plan=styleCamera(),model=styleCamera(1);
 if(s===0){
  web(c,plan,[0,0,0,0]);paperMount(c,1);
  if(!b){topTitle(c);margin(c)}
  else{faded(c,1-smooth(0,.43,p),()=>topTitle(c));faded(c,smooth(.22,.83,p),()=>learn(c,plan));margin(c);ring(c,plan,.125,0,smooth(.13,.82,p));faded(c,smooth(.56,1,p),()=>flatLeader(c,plan,.125,4.6,"40 m",-60,-77))}
 }else if(s===1){
  if(!b){
   let x=smooth(.05,.91,p),cam=styleCamera(x);
   let rise=smooth(.32,.93,p),marks=smooth(.16,.81,p),mat=smooth(.08,.87,p);
   web(c,cam,[rise,marks,p,mat]);
   faded(c,1-smooth(0,.24,p),()=>{paperMount(c,1);learn(c,cam);margin(c);ring(c,cam,.125,0,1);flatLeader(c,cam,.125,4.6,"40 m",-60,-77)});
   faded(c,smooth(.73,1,p),()=>reliefCaption(c,b,p))
  }else{
   web(c,model,[1,1,1,1]);reliefCaption(c,b,p);
   faded(c,smooth(.15,.9,p),()=>{for(let [t,a,lab,off] of [[.25,2.25,"80 m",[-68,48]],[.5,1.6,"160 m",[38,65]]]){let v=point(a,t);v[1]+=.031;marker(c,model,v,lab,off,"#fef1cf")}})
  }
 }else if(s===2){let cmp=compareCamera();web(c,cmp,[0,0,0,0]);paperMount(c,1);pair(c,cmp,b?smooth(.03,.95,p):smooth(0,.92,p),b)}
 else{web(c,plan,[0,0,0,0]);paperMount(c,1);ending(c,plan,p,b)}
}
function transition(c,{from,to,p},out,inc){
 if(from===0){out();return;}
 if(from===1&&to===2){
  let x=1-smooth(.02,.80,p),cam=x>0?styleCamera(x):compareCamera(smooth(.80,1,p));
  web(c,cam,[x,x,x,x]);faded(c,1-smooth(0,.25,p),()=>{reliefCaption(c,1,1);for(let [t,a,lab,off] of [[.25,2.25,"80 m",[-68,48]],[.5,1.6,"160 m",[38,65]]]){let v=point(a,t);v[1]+=.031;marker(c,cam,v,lab,off,"#fef1cf")}});
  faded(c,smooth(.62,1,p),()=>{paperMount(c,1);pair(c,cam,0,0)});
 }else{
  let cam=compareCamera(1-smooth(.14,.86,p));web(c,cam,[0,0,0,0]);paperMount(c,1);
  faded(c,1-smooth(0,.41,p),()=>pair(c,cam,1,1));
  faded(c,smooth(.55,1,p),()=>ending(c,cam,0,0));
 }
}
MotionKeynote.mount({title:"The Mountain in the Map",scenes,draw:frame,transition,transitionDuration:(from)=>from===0?.08:from===1?2.3:1.15});
})();

