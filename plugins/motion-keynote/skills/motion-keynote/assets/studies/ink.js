(() => {
"use strict";
const W=1600,H=900,A=600,B=510, cream="#f0e8d6", ink="#192b2e", muted="#646d65";
const colors=["#f2bd34","#de5371","#238eaa"], names=["Yellow","Rose","Blue"];
const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
function surface(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function fill(c,d){c.fill(new Path2D(d))}
function ellipse(c,x,y,rx,ry,rotation=0){c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);c.fill()}
function line(c,x,y,xx,yy,col,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function text(c,words,x,y,size,col=ink,font="Arial",weight="400",align="left"){c.fillStyle=col;c.font=weight+" "+size+"px "+font;c.textAlign=align;c.fillText(words,x,y);c.textAlign="left"}
function label(c,words,x,y,col=ink,size=17){text(c,words,x,y,size,col,"Consolas, monospace","600")}
const paperTex=surface(180,180),pn=paperTex.getContext("2d"),grain=random(15);
for(let i=0;i<6600;i++){pn.fillStyle=grain()<.57?"rgba(60,44,30,.085)":"rgba(255,255,235,.105)";pn.fillRect(grain()*180,grain()*180,.6+grain()*1.6,.6+grain()*1.2)}
function paper(c,x,y,w,h,color=cream){c.fillStyle=color;c.fillRect(x,y,w,h);c.save();c.translate(x,y);c.fillStyle=c.createPattern(paperTex,"repeat");c.fillRect(0,0,w,h);c.restore()}
function jitter(c,seed){const rand=random(seed);c.save();c.globalCompositeOperation="destination-out";for(let i=0;i<11200;i++){const x=rand()*A,y=rand()*B,r=rand();c.fillStyle="rgba(0,0,0,"+(.28+rand()*.7)+")";c.fillRect(x,y,.15+r*.82,.26+rand()*.79)}c.restore()}
const bird={
 body:"M145 327 Q161 267 201 229 Q233 198 269 182 Q271 138 297 115 Q329 82 372 91 Q408 97 425 123 L444 149 Q445 163 425 172 Q406 178 399 201 Q386 263 343 296 Q301 328 233 337 L178 350 Z",
 wing:"M291 180 Q244 177 208 198 Q167 215 130 259 Q105 293 65 328 L108 323 L86 344 Q155 328 209 306 Q278 276 307 207 Q313 186 291 180 Z",
 head:"M267 183 Q265 139 293 114 Q322 84 361 89 Q394 92 416 115 L439 143 Q419 149 399 150 Q374 145 351 150 Q319 166 292 200 Z",
 mask:"M287 173 Q310 145 337 136 Q367 124 399 129 L428 145 L400 155 Q365 150 346 165 Q326 182 306 206 Z",
 throat:"M337 171 Q358 152 380 153 Q394 156 408 151 Q398 164 395 177 Q381 191 353 207 Q338 211 327 206 Z",
 beak:"M389 140 Q411 136 430 136 L549 144 L435 157 L400 158 Z",
 branch:"M31 400 Q139 391 220 365 Q304 340 384 315 Q447 296 564 277 L573 281 Q475 304 403 329 Q294 369 227 389 Q138 416 27 430 Z",
 tail:"M199 284 Q167 319 129 353 L75 368 L119 324 L72 346 L143 272 Z",
 feet:"M241 325 L247 325 L257 349 L282 348 L289 352 L265 354 L252 362 L246 357 L250 350 Z M278 311 L284 308 L299 337 L323 334 L331 338 L303 343 L289 354 L284 351 L292 339 Z"
};
function water(c,layer){
 const rows=[[59,438,149],[253,425,73],[361,405,143],[412,449,90],[207,471,109],[60,479,68],[435,379,112],[323,455,47],[169,415,80]];
 rows.forEach(([x,y,len],i)=>{if((i+layer)%3!==0 || layer===2){const shift=layer===0?0:layer===1?11:-5, yy=y+layer*2;fill(c,`M${x+shift} ${yy} q${len*.29} -5 ${len} -2 q-${len*.28} 6 -${len} 4 Z`)}});
}
function reeds(c,layer){
 const reed=(x,y,dx,h)=>{fill(c,`M${x} ${y} Q${x+dx*.6} ${y-h*.7} ${x+dx} ${y-h} Q${x+dx*.5} ${y-h*.48} ${x+3} ${y} Z`);};
 const stems=[[504,413,-32,97],[510,411,26,121],[525,408,35,85],[500,413,-2,118],[99,423,-39,77],[101,424,-11,64],[107,422,24,84]];
 stems.forEach(([x,y,dx,h],i)=>{if(layer===0||((i+layer)%3===1)){reed(x,y,dx,h);ellipse(c,x+dx,y-h,2.6,10,dx*.007)}});
}
function plate(k){
 const im=surface(A*2,B*2),c=im.getContext("2d");c.scale(2,2);c.fillStyle=colors[k];
 if(k===0){ellipse(c,437,126,77,77);fill(c,bird.body);fill(c,bird.mask);fill(c,bird.branch);fill(c,bird.feet)}
 if(k===1){fill(c,bird.body);fill(c,bird.beak);fill(c,bird.branch);fill(c,bird.feet)}
 if(k===2){fill(c,bird.tail);fill(c,bird.head);fill(c,bird.wing);fill(c,bird.beak);fill(c,bird.branch);fill(c,bird.feet)}
 if(k!==0)ellipse(c,381,140,8,7);
 water(c,k);reeds(c,k);
 c.save();c.globalCompositeOperation="destination-out";c.fillStyle="#000";
 if(k<2){fill(c,bird.throat);fill(c,"M285 187 Q242 181 198 218 Q223 193 253 187 Q277 181 285 187 Z");}
 if(k===1){fill(c,bird.head);ellipse(c,381,140,9,8); /* the keyline is added after the lift */ }
 if(k===2){fill(c,bird.mask);fill(c,bird.throat);}
 // Hand-cut, tapering contour marks on crown, feathers, throat and the branch.
 const slit=(x,y,dx,dy,w)=>fill(c,`M${x} ${y} q${dx*.40} ${dy*.6-w} ${dx} ${dy} q-${dx*.4} ${-dy*.28+w} -${dx} -${dy}Z`);
 for(let j=0;j<3;j++)for(let i=0;i<8-j;i++){let x=289+i*13+j*4,y=127-j*10-Math.sin((i+.3)/8*Math.PI)*13;slit(x,y,8,-2,2);}
 for(let i=0;i<7;i++){slit(275-i*7,194+i*14,-76+i*4,42-i*3,4.7);slit(232-i*9,203+i*14,-54+i,31,2.4)}
 for(let i=0;i<6;i++)slit(354+i*6,221+i*2,-24+i,30-i,2);
 for(let i=0;i<7;i++)slit(78+i*57,408-i*16,35,-9,1.6);
 slit(422,146,98,-2,1.45);
 c.restore();
 c.fillStyle=colors[k];ellipse(c,381,140,7.5,7);c.save();c.globalCompositeOperation="destination-out";ellipse(c,383,138,2.2,2.1);c.restore();
 jitter(c,370+k*254);
 return im;
}
const plates=[0,1,2].map(plate);
function crosses(c,col,dx=0,dy=0){c.save();c.translate(dx,dy);c.strokeStyle=col;c.lineWidth=1;[[18,17],[582,17],[18,493],[582,493]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,4.2,0,7);c.stroke();line(c,x-9,y,x+9,y,col,1);line(c,x,y-9,x,y+9,col,1)});c.restore()}
function print(c,opt={}){
 const {passes=[1,1,1],offset=0,marks=true}=opt;
 c.save();c.globalCompositeOperation="multiply";
 for(let i=0;i<3;i++){
  const r=clamp(passes[i]||0);if(r===0)continue;
  c.save();c.beginPath();c.rect(0,0,A,B*r);c.clip();let dx=i===2?offset:0,dy=i===2?offset*-.52:0;c.drawImage(plates[i],dx,dy,A,B);if(marks)crosses(c,colors[i],dx,dy);c.restore()
 }c.restore();
}
function sheet(c,x,y,scale,opt={},color="#f6efdb"){c.save();c.translate(x,y);c.scale(scale,scale);paper(c,0,0,A,B,color);print(c,opt);c.restore()}
function header(c,a,b,col){label(c,a,70,60,col,16);text(c,b,1530,60,16,col,"Consolas, monospace","600","right");line(c,70,80,1530,80,col,.9)}
function chip(c,x,y,color){c.fillStyle=color;ellipse(c,x,y,8,8)}
function opening(c,p){
 paper(c,0,0,W,H);header(c,"PRINT ROOM   /   LIVE DEMONSTRATION","COLOUR IMPRESSION",ink);
 // Bleed the engraved head off the right edge, like an enlarged impression on the title page.
 c.save();c.beginPath();c.rect(780,81,820,735);c.clip();c.translate(-427,-428);c.scale(4.30,4.30);
 c.globalAlpha=.13;c.drawImage(plates[0],0,0,A,B);c.globalAlpha=1;c.globalCompositeOperation="multiply";c.drawImage(plates[2],0,0,A,B);c.restore();
 label(c,"A STUDY IN OVERPRINTING",76,207,muted,20);
 text(c,"One bird,",64,390,149,ink,"Georgia","italic");text(c,"three inks.",65,539,142,ink,"Georgia","italic");
 line(c,77,636,623,636,ink,1.2);[0,1,2].forEach((k)=>chip(c,87+30*k,680,colors[k]));text(c,"What makes the other colours?",76,745,34);
 line(c,70,816,1530,816,ink,.9);label(c,"FIELD SUBJECT   /   KINGFISHER",75,853,muted);text(c,"A demonstration in five movements",1525,853,18,muted,"Georgia","italic","right");
}
function separations(c,p,withoutYellow=false){
 paper(c,0,0,W,H,ink);header(c,"I   /   THE SEPARATIONS","PRINT ROOM",cream);
 text(c,"The drawing is divided by ink.",67,184,77,cream,"Georgia","italic");
 const xs=[75,566,1057];for(let k=0;k<3;k++){
  const x=xs[k], rise=(1-smooth((p-.1*k)/.78))*48;
  if(k!==0||!withoutYellow){c.save();c.translate(x,250+rise);c.fillStyle="#101c1e";c.fillRect(7,10,452,384);
  sheet(c,0,0,452/600,{passes:[0,1,2].map(i=>i===k?1:0)});c.restore();}
  chip(c,x+11,691,colors[k]);text(c,names[k],x+34,706,43,cream,"Georgia");label(c,["SUN   /   LIGHT","BREAST   /   WARMTH","WING   /   CONTOUR"][k],x,761,"#d6d4c7",18);
 }
 line(c,71,817,1528,817,"#83908b");label(c,"EACH IMPRESSION SHOWN ON THE SAME PAPER",75,855,"#c9cbbf",16)
}
// A relief block's inked face and its backed reverse. Scan lines project the
// rectangular faces onto a perspective quadrilateral during the turn.
const blockFront=surface(904,768),bf=blockFront.getContext("2d");
bf.scale(904/A,768/B);paper(bf,0,0,A,B,"#f6efdb");print(bf,{passes:[1,0,0]});
const blockBack=surface(904,768),bb=blockBack.getContext("2d"),wood=random(7340);
paper(bb,0,0,904,768,"#967555");
for(let i=0;i<112;i++){const yy=wood()*768;bb.beginPath();bb.moveTo(0,yy);bb.bezierCurveTo(240,yy-9*wood(),650,yy+11*wood(),904,yy-4*wood());bb.strokeStyle=wood()>.45?"#8a694e":"#aa8966";bb.lineWidth=.5+wood()*2;bb.stroke()}
bb.strokeStyle="rgba(48,47,37,.5)";bb.lineWidth=2;bb.strokeRect(58,56,204,54);label(bb,"YELLOW  /  01",73,91,"#4a493b",22);
function block(c,x,y,w,h,slant=0,depth=0,back=false){
 const src=back?blockBack:blockFront, lay=(shift,col)=>{c.beginPath();c.moveTo(x+slant,y+shift);c.lineTo(x+w-slant,y+shift);c.lineTo(x+w,y+h+shift);c.lineTo(x,y+h+shift);c.closePath();c.fillStyle=col;c.fill()};
 if(depth>0){c.save();c.shadowColor="rgba(42,40,31,.29)";c.shadowBlur=8+depth/2;c.shadowOffsetY=depth*.75;lay(depth,"#72654d");c.restore()}
 c.save();c.beginPath();c.moveTo(x+slant,y);c.lineTo(x+w-slant,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.clip();
 const n=64;for(let i=0;i<n;i++){const v=i/n,pad=slant*(1-v);c.drawImage(src,0,v*src.height,src.width,src.height/n+.55,x+pad,y+v*h,w-2*pad,h/n+.85)}c.restore()
}
function pressure(c,x,y,w,vis=1){
 c.save();c.globalAlpha=vis;c.shadowColor="#39382b77";c.shadowOffsetY=8;c.shadowBlur=9;
 const g=c.createLinearGradient(0,y-25,0,y+5);g.addColorStop(0,"#49483e");g.addColorStop(.22,"#75786d");g.addColorStop(.41,"#ece5d1");g.addColorStop(.52,"#c3c2ae");g.addColorStop(.85,"#696c61");g.addColorStop(1,"#3b413c");c.fillStyle=g;c.fillRect(x-11,y-25,w+22,30);c.shadowBlur=0;c.shadowOffsetY=0;
 [x-24,x+w+6].forEach(xx=>{c.fillStyle="#48524d";c.fillRect(xx,y-30,18,39);c.fillStyle="#d6aa61";ellipse(c,xx+9,y-10,4,4)});c.restore()
}
function yellowBlock(c,p){
 const x=72,y=151,w=A*1.22,h=B*1.22;
 if(p<.37){
  // Turn face-down over the stock. The projected face narrows to its edge,
  // presents its backing and settles flat before the pressure stroke.
  const t=smooth(p/.37),flip=t<.4?smooth(t/.4):smooth((t-.4)/.6);
  const hh=t<.4?mix(261,10,flip):mix(10,h,flip),cx=mix(x+w/2-15,x+w/2,t),cy=mix(y+228,y+h/2,t);
  const ww=mix(w*.9,w,t);block(c,cx-ww/2,cy-hh/2,ww,hh,mix(37,0,t),mix(19,7,t),t>=.4);
 }else if(p<.70){
  block(c,x,y,w,h,0,7,true);
  const t=smooth((p-.37)/.33);pressure(c,x,y+16+(h-16)*t,w,Math.min(1,(p-.37)*28,(.70-p)*33))
 }else if(p<1){
  const t=smooth((p-.70)/.30),ww=w*(1-.16*t),hh=(1-t)*h;
  if(hh>1){const yy=y-t*211;block(c,x+(w-ww)/2,yy,ww,hh,30*t,7+15*t,true)}
 }
}
function proof(c,beat,p){
 paper(c,0,0,W,H,"#d9d2bf");header(c,"II   /   THE PROOF","PRESS BED",ink);
 const namesBig=["Yellow","Rose","Blue"];const x=72,y=151,sc=1.22;
 paper(c,x-14,y-15,600*sc+28,510*sc+32,"#b9b49f");sheet(c,x,y,sc,{passes:[0,1,2].map(i=>i<beat?1:i===beat?(beat===0?(p>=.70?1:0):smooth((p-.1)/.73)):0),offset:18});
 if(beat===0)yellowBlock(c,p);const r=smooth((p-.1)/.73), yy=y+sc*B*r; if(beat>0&&p>.04&&p<.91){c.save();c.globalAlpha=smooth((p-.04)/.12)*smooth((.91-p)/.09);const sh=c.createLinearGradient(0,yy-5,0,yy+16);sh.addColorStop(0,"rgba(34,33,21,.25)");sh.addColorStop(1,"rgba(34,33,21,0)");c.fillStyle=sh;c.fillRect(x,yy,A*sc,16);const steel=c.createLinearGradient(0,yy-17,0,yy+4);steel.addColorStop(0,"#55544b");steel.addColorStop(.20,"#7e7d71");steel.addColorStop(.36,"#e5e0c9");steel.addColorStop(.52,"#a7a69a");steel.addColorStop(1,"#424742");c.fillStyle=steel;c.fillRect(x-10,yy-17,A*sc+20,21);[x-21,x+A*sc+7].forEach(xx=>{c.fillStyle="#47524e";c.fillRect(xx,yy-21,14,29);c.fillStyle="#d3aa61";ellipse(c,xx+7,yy-6,3.5,3.5)});c.restore()}
 const tx=899;label(c,"IMPRESSION   "+(beat+1)+" / 3",tx,225,muted,22);
 text(c,namesBig[beat],tx-6,365,117,ink,"Georgia","italic");line(c,tx,423,1492,423,ink,1.1);
 const sentences=[["A sun and a breast","share one yellow."],["Rose over yellow","makes orange."],["Look closely","at the eye."]][beat];
 sentences.forEach((s,i)=>text(c,s,tx,506+i*56,43,ink));
 for(let i=0;i<3;i++){c.save();c.globalAlpha=i<=beat?1:.23;c.fillStyle=colors[i];c.fillRect(tx+i*65,688,51,14);c.restore()}
 line(c,70,817,1530,817,ink,.9);label(c,"PROOF ON UNCOATED STOCK",75,855,muted,16);
}
function magnifier(c,x,y,r,offset){
 c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();c.translate(x,y);c.scale(4.88,4.88);c.translate(-381,-140);paper(c,255,14,253,253,"#f6efdb");print(c,{offset,marks:false});c.restore();
 c.beginPath();c.arc(x,y,r,0,7);c.lineWidth=2;c.strokeStyle="#f5ebd3";c.stroke();
}
function registration(c,beat,p,showLens=true){
 paper(c,0,0,W,H,ink);header(c,"III   /   REGISTRATION","DETAIL OF THE EYE",cream);
 const t=beat===0?0:smooth((p-.15)/.67),off=18*(1-t);
 const x=72,y=151,sc=1.22;sheet(c,x,y,sc,{offset:off});
 const fx=x+381*sc,fy=y+140*sc;c.beginPath();c.arc(fx,fy,36,0,7);c.lineWidth=2;c.strokeStyle=ink;c.stroke();
 line(c,fx+33,fy-15,832,226,ink,1.4);line(c,832,226,1039,226,cream,1.4);
 if(showLens)magnifier(c,1200,353,207,off);
 label(c,"4× EYE DETAIL",1127,605,"#d4d8c9",18);
 text(c,t<.7?"A doubled eye.":"One sharp eye.",879,691,62,cream,"Georgia","italic");
 text(c,t<.7?"The blue plate landed off register.":"The blue plate is back in register.",884,742,28,cream);
 line(c,70,817,1530,817,"#9da69c",.9);label(c,"THE PAPER AND THE OTHER TWO INKS HOLD STILL",75,853,"#c6cec2",16);
}
function final(c,p){
 paper(c,0,0,W,H,"#e5decd");let s=smooth(p),x=72+52*s,y=151-31*s,k=1.22+.038*s;c.save();c.shadowColor="rgba(60,49,31,.25)";c.shadowBlur=32;c.shadowOffsetY=13; c.fillStyle="#f5edd8";c.fillRect(x-26,y-26,600*k+52,510*k+68);c.restore();paper(c,x-26,y-26,600*k+52,510*k+68,"#f6efdb");sheet(c,x,y,k,{marks:false});
 text(c,"1 / 3",x+37,y+B*k+15,22,"#6a665a","Georgia","italic");text(c,"Kingfisher at first light",x+600*k-33,y+B*k+15,22,"#6a665a","Georgia","italic","right");
 c.save();c.globalAlpha=smooth((p-.1)/.7);const tx=994;label(c,"THE FINISHED IMPRESSION",tx,246,muted,19);
 text(c,"Kingfisher",tx-6,373,87,ink,"Georgia","italic");text(c,"at first light",tx-5,455,74,ink,"Georgia","italic");
 line(c,tx,515,1506,515,ink,1);text(c,"Three-colour relief study",tx,573,30);text(c,"Yellow, rose and blue on paper",tx,617,25,muted);
 [0,1,2].forEach((k)=>chip(c,tx+10+30*k,704,colors[k]));c.restore();
}
const scenes=[
 {title:"One bird, three inks",beats:[{duration:1,note:"Ask the audience to count how many inks it might take to print a kingfisher. Give them time to look at the enlarged wing and beak."}]},
 {title:"The separations",beats:[{duration:1.12,note:"Each sheet shows the impression of one plate. Follow the same branch and eye across all three. A plate can carry pieces of several objects."}]},
 {title:"The proof",beats:[{duration:2.7,note:"The yellow separation shows the impression as it will read on paper. Follow it into the press. The block turns, takes pressure and lifts away. The round sun and the breast both start in yellow. The untouched sheet supplies our lightest colour."},{duration:1.8,note:"Watch the breast where rose overlaps yellow. That orange has no plate of its own. This screen uses multiply blending as a simplified model of translucent ink on paper."},{duration:1.8,note:"Bring in the blue. Its wing reveals the bird, and all three inks deepen the branch. Something went wrong around the eye. Leave the proof on screen while the audience looks."}]},
 {title:"Registration",beats:[{duration:.8,note:"The large detail shows two pupils. The blue plate slipped to the right and up. Trace the blue fringe back to the eye on the proof."},{duration:1.55,note:"Slide only the blue impression into register. In a real edition you would adjust the plate or paper guides and pull a fresh proof. Watch the pupils resolve into one."}]},
 {title:"The finished impression",beats:[{duration:1.5,note:"The finished print is called Kingfisher at first light. Ask the audience to find one colour that came from overlap, and one that came from an untouched patch of paper."}]}
];
function draw(c,f){[()=>opening(c,f.p),()=>separations(c,f.p),()=>proof(c,f.beat,f.p),()=>registration(c,f.beat,f.p),()=>final(c,f.p)][f.scene]()}
function transition(c,f,old,next){
 const u=smooth(f.p);
 if(u<=0){old();return}if(u>=1){next();return}
 if(f.from===0&&f.to===1){
  // Follow the very same blue eye out from the title enlargement into the separation sheet.
  next();
  c.save();c.beginPath();c.rect(0,0,W*(1-u),H);c.clip();old();c.restore();
  const ex=1057,ey=298,ek=452/600;
  const left=mix(780,ex,u),top=mix(81,ey,u),right=mix(1600,ex+452,u),bottom=mix(816,ey+384,u);
  c.save();c.beginPath();c.rect(left,top,right-left,bottom-top);c.clip();paper(c,left,top,right-left,bottom-top,cream);
  const sk=mix(4.30,ek,u),ax=mix(-427+381*4.30,ex+381*ek,u),ay=mix(-428+140*4.30,ey+140*ek,u);
  c.translate(ax-381*sk,ay-140*sk);c.scale(sk,sk);c.globalAlpha=.13*(1-u);c.drawImage(plates[0],0,0,A,B);c.globalAlpha=1;c.globalCompositeOperation="multiply";c.drawImage(plates[2],0,0,A,B);if(u>.75){c.globalAlpha=(u-.75)*4;crosses(c,colors[2])}c.restore();return;
 }
 if(f.from===1&&f.to===2){
  // The first separation becomes the block poised above paper. Hide the
  // incoming block underneath the moving one by drawing the empty bed first.
  proof(c,0,0);paper(c,72,151,600*1.22,510*1.22,"#f6efdb");
  c.save();c.beginPath();c.rect(W*u,0,W*(1-u),H);c.clip();separations(c,1,true);c.restore();
  const w=mix(452,A*1.22*.90,u),h=mix(384,261,u),x=mix(75,72+A*1.22/2-15-w/2,u),y=mix(250,151+228-h/2,u);
  block(c,x,y,w,h,37*u,19*u,false);return;
 }
 if(f.from===2&&f.to===3){
  // This is one loupe traveling from the proof to the enlarged eye.
  old();const fx=72+381*1.22,fy=151+140*1.22;
  c.save();c.beginPath();c.rect(0,0,W,H*u);c.clip();registration(c,0,0,false);c.restore();
  const cx=mix(fx,1200,u),cy=mix(fy,353,u),rad=mix(22,207,u);
  c.save();c.beginPath();c.arc(cx,cy,rad,0,7);c.clip();c.translate(cx,cy);const k=mix(1.22,4.88,u);c.scale(k,k);c.translate(-381,-140);paper(c,220,-10,300,305,"#f6efdb");print(c,{offset:18,marks:false});c.restore();c.beginPath();c.arc(cx,cy,rad,0,7);c.lineWidth=2;c.strokeStyle=cream;c.stroke();return
 }
 if(f.from===3&&f.to===4){
  // An expanding paper margin converts the registered proof into the edition.
  old();const x=mix(72,0,u),y=mix(151,0,u),r=mix(72+600*1.22,W,u),b=mix(151+510*1.22,H,u);
  c.save();c.beginPath();c.rect(x,y,r-x,b-y);c.clip();next();c.restore();return;
 }
 if(u<.5)old();else next();
}
MotionKeynote.mount({title:"One bird, three inks",scenes,draw,transition,transitionDuration:1.05});
})();
