/* Motion Keynote • offline Canvas 2D presentation player */
(() => {
  "use strict";
  function mount({title, scenes, draw, transition, transitionDuration = 0.85, score}) {
    if (!scenes?.length || scenes.some(s => !s.beats?.length)) throw Error("Each scene needs a beat");
    document.title = title;
    const host = document.createElement("main");
    host.id = "mk-player";
    host.setAttribute("aria-label", title);
    host.innerHTML = `<style>
      html,body{margin:0;height:100%;background:#101114}
      #mk-player{position:fixed;inset:0;background:#101114;color:#faf9f5;font:16px/1.5 system-ui,sans-serif;isolation:isolate}
      #mk-player canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
      #mk-player button{font:inherit;color:inherit;background:#27292c;border:1px solid #515457;padding:.42em .8em;border-radius:.4em;cursor:pointer}
      #mk-player button:focus-visible{outline:2px solid #e4ac62;outline-offset:-3px}
      #mk-player canvas{outline:0}
      #mk-player.mk-black{background:#000}
      #mk-player.mk-black>*:not(style){visibility:hidden}
      #mk-player .mk-tools{position:absolute;bottom:12px;right:12px;opacity:0;display:flex;gap:.35em;transition:opacity .2s}
      #mk-player.mk-awake .mk-tools,#mk-player .mk-tools:focus-within,#mk-player .mk-tools:hover{opacity:1}
      #mk-player .mk-notes{position:absolute;bottom:64px;left:max(12px,5vw);max-width:min(68ch,84vw);padding:.8em 1.15em;background:#101114f2;white-space:pre-line}
      #mk-player dialog{max-width:min(38rem,85vw);max-height:75vh;overflow:auto;color:#fff;background:#191b1d;border:1px solid #72757a;padding:1.4em;font:inherit}
      #mk-player dialog::backdrop{background:#000b} #mk-player dialog h2{margin:0 0 .7em}
      #mk-player dialog ol{padding-left:1.8em} #mk-player dialog li{padding:.16em}
      #mk-player [hidden]{display:none!important}
      #mk-player .mk-sr{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
      @media(prefers-reduced-motion:reduce){#mk-player *{transition:none!important}}
    </style><canvas tabindex="0" role="img" aria-label="Presentation"></canvas>
    <div class="mk-sr" aria-live="polite"></div><aside class="mk-notes" hidden></aside>
    <nav aria-label="Presenter controls" class="mk-tools"><button type="button" data-c="back" aria-label="Previous beat">‹</button><button type="button" data-c="next" aria-label="Next beat">›</button><button type="button" data-c="help" aria-label="Presentation controls">?</button></nav>
    <dialog aria-label="Presenter menu"></dialog>`;
    document.body.append(host);
    const canvas = host.querySelector("canvas"), ctx = canvas.getContext("2d");
    const dialog = host.querySelector("dialog"), notes = host.querySelector("aside");
    const announcer = host.querySelector(".mk-sr");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = n => Math.min(1, Math.max(0,n));
    const steps = scenes.flatMap((s,i) => s.beats.map((_,j) => [i,j]));
    let index = 0, progress = 0, value = 0.5, run = null, runningFrame = 0;
    let handoff = null, scale = 1, ox = 0, oy = 0, pointer = null, idle = 0;
    let automatic = false, holdTimer = 0;
    let sound = null, bus = null, audible = false, voice = null;
    function releaseSound() {
      if (!bus) return;
      const oldBus=bus;
      // Disconnect sources scheduled for the abandoned beat.
      oldBus.disconnect();bus=null;
      voice?.stop?.();voice=null;
    }
    function startSound() {
      releaseSound();
      if (!audible || (!interactive() && reduced.matches)) return;
      const [s,b]=position();
      bus=sound.createGain();bus.connect(sound.destination);
      voice=score(sound,bus,info(s,b,progress,value));
    }
    function adjustValue(next) {
      value=clamp(next);
      if(audible && interactive()) {
        if (!bus) startSound();
        voice?.update?.(info(...position(),progress,value));
      }
      render();
    }
    async function toggleSound() {
      if (!score || !window.AudioContext) return;
      if (audible) { audible=false;releaseSound();return; }
      sound ??= new AudioContext();
      try { await sound.resume();audible=true;if(interactive())startSound(); } catch { audible=false; }
    }
    const position = () => steps[index];
    const spec = (s,b) => scenes[s].beats[b];
    const length = (s,b) => Math.max(0, Number(spec(s,b).duration ?? 1.2));
    const boundaryLength = (from,to) => typeof transitionDuration==="function" ? transitionDuration(from,to) : transitionDuration;
    function info(s,b,p,v) {
      return {scene:s,beat:b,p,time:p*length(s,b),value:v,reduced:reduced.matches};
    }
    function paint(s,b,p,v) {
      ctx.save();
      try { draw(ctx, info(s,b,p,v)); } finally { ctx.restore(); }
    }
    function render() {
      const [s,b] = position();
      ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle = "#101114";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.save();
      try {
        ctx.setTransform(scale,0,0,scale,ox,oy);
        ctx.beginPath();ctx.rect(0,0,1600,900);ctx.clip();
        if (handoff && transition) {
          const h = handoff;
          transition(ctx,{p:h.p,from:h.from,to:s,reduced:reduced.matches},
            () => paint(h.from,h.beat,1,h.value), () => paint(s,b,0,value));
        } else paint(s,b,progress,value);
      } finally { ctx.restore(); }
    }
    function resize() {
      const r = canvas.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1,2);
      canvas.width = Math.max(1,Math.round(r.width*d));
      canvas.height = Math.max(1,Math.round(r.height*d));
      scale = Math.min(canvas.width/1600,canvas.height/900);
      ox = (canvas.width-1600*scale)/2;
      oy = (canvas.height-900*scale)/2;
      render();
    }
    function label() {
      const [s,b] = position();
      const beat = spec(s,b);
      const cue = scenes[s].title + " · " + (b+1) + "/" + scenes[s].beats.length;
      notes.textContent = cue + "\n" + (beat.note || "");
      announcer.textContent = cue + ". " + (beat.alt || beat.note || "");
      canvas.setAttribute("aria-label",beat.alt || scenes[s].title);
    }
    function updateLink() {
      const [s,b]=position();
      try { history.replaceState(null,"","#s"+(s+1)+"b"+(b+1)); } catch {}
    }
    function linkedBeat() {
      const match=/^#s(\d+)b(\d+)$/.exec(location.hash);
      if (!match) return -1;
      return steps.findIndex(([s,b])=>s+1===Number(match[1]) && b+1===Number(match[2]));
    }
    function stop() {
      releaseSound();
      clearTimeout(holdTimer);
      cancelAnimationFrame(runningFrame); run = null; handoff = null;
    }
    function scheduleHold() {
      clearTimeout(holdTimer);
      if (!automatic || run || dialog.open || host.classList.contains("mk-black")) return;
      if (index === steps.length - 1) { automatic = false; return; }
      holdTimer = setTimeout(advance, Math.max(.25, spec(...position()).hold ?? 4) * 1000);
    }
    function toggleAuto() {
      automatic = !automatic;
      scheduleHold();
    }
    function blackout() {
      host.classList.toggle("mk-black");
      if (host.classList.contains("mk-black")) { stop(); progress=1; render(); }
      else scheduleHold();
    }
    function animate(milliseconds, tick, done) {
      const start = performance.now();
      run = true;
      function loop(t) {
        const p = milliseconds > 0 ? clamp((t-start)/milliseconds) : 1;
        tick(p); render();
        if (p < 1) runningFrame = requestAnimationFrame(loop);
        else {run = null;done?.();}
      }
      loop(start);
    }
    function play() {
      const [s,b] = position();
      startSound();
      animate(reduced.matches ? 0 : length(s,b)*1000, p => {progress = p;},scheduleHold);
    }
    function seek(s,b,p=1) {
      const dest = steps.findIndex(pair => pair[0]===s && pair[1]===b);
      if (dest < 0 || !Number.isFinite(p)) throw RangeError("Unknown beat or progress");
      stop();automatic=false;index = dest;progress = clamp(p);value = .5;label();updateLink();render();
    }
    function advance() {
      const [s,b] = position();
      clearTimeout(holdTimer);
      if (run || handoff) {stop();progress=1;render();scheduleHold();return;}
      if (index >= steps.length-1) return;
      const lastValue=value;
      ++index;const [next] = position();
      releaseSound();value=.5;progress=0;label();updateLink();
      const seconds=next===s?0:boundaryLength(s,next);
      if (transition && next!==s && seconds>0 && !reduced.matches) {
        handoff={from:s,beat:b,value:lastValue,p:0};
        animate(seconds*1000,p=>{handoff.p=p;},()=>{handoff=null;play();});
      } else play();
    }
    function sampleTransition(from,to,p) {
      if (!scenes[from] || !scenes[to] || !Number.isFinite(p)) throw RangeError("Unknown scene or progress");
      if (!transition || boundaryLength(from,to)<=0) {
        if (p<=0) seek(from,scenes[from].beats.length-1,1);
        else seek(to,0,0);
        return;
      }
      seek(to,0,0);
      handoff={from,beat:scenes[from].beats.length-1,value:.5,p:clamp(p)};render();
    }
    function back() {const [s,b]=steps[Math.max(index-1,0)];seek(s,b);}
    function replay() {stop();progress=0;value=.5;play();}
    function fullscreen() {
      if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
      else host.requestFullscreen?.().catch(()=>{});
    }
    function btn(label,fn) {
      const el=document.createElement("button");el.type="button";el.textContent=label;
      el.addEventListener("click",fn);return el;
    }
    const toggleNotes=()=>{notes.hidden=!notes.hidden;};
    function menu(kind) {
      clearTimeout(holdTimer);
      dialog.replaceChildren();
      const heading=document.createElement("h2");
      heading.textContent=kind==="overview"?"Scenes":"Presenter controls";dialog.append(heading);
      if(kind==="overview"){
        const list=document.createElement("ol");
        scenes.forEach((s,i)=>{
          const li=document.createElement("li");
          li.append(btn(s.title,()=>{dialog.close();seek(i,0,1);}));list.append(li);
        });dialog.append(list);
      } else {
        const line=document.createElement("p");
        line.textContent="Right / Space advances or finishes a move. Left goes back. R replays. Drag or use [ and ] on interactive beats.";
        dialog.append(line,btn("Notes (N)",()=>{dialog.close();toggleNotes();}),btn("Scenes (O)",()=>menu("overview")),btn("Fullscreen (F)",fullscreen),
          btn(automatic?"Stop autoplay (A)":"Autoplay (A)",()=>{dialog.close();toggleAuto();}),
          btn("Blackout (B)",()=>{dialog.close();blackout();}));
        if(score && window.AudioContext) dialog.append(btn(audible?"Mute (M)":"Enable sound (M)",()=>{dialog.close();toggleSound();}));
      }
      dialog.append(btn("Close",()=>dialog.close()));
      if(!dialog.open) dialog.showModal();
    }
    const actions={back,next:advance,help:()=>menu("help")};
    host.querySelector("nav").addEventListener("click",e=>{
      const c=e.target.closest("button")?.dataset.c;if(c) actions[c]();
    });
    dialog.addEventListener("close",()=>{canvas.focus({preventScroll:true});scheduleHold();});
    host.addEventListener("click",event=>{if(event.target===host && host.classList.contains("mk-black"))blackout();});
    function awake() {
      host.classList.add("mk-awake");clearTimeout(idle);
      idle=setTimeout(()=>host.classList.remove("mk-awake"),1500);
    }
    host.addEventListener("pointermove",awake);
    const interactive=()=>spec(...position()).interactive===true;
    function point(e){
      const r=canvas.getBoundingClientRect();
      adjustValue(((e.clientX-r.left)*canvas.width/r.width-ox)/(1600*scale));
    }
    canvas.addEventListener("pointerdown",e=>{
      if (!e.isPrimary || e.button!==0) return;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
      canvas.setPointerCapture(e.pointerId);if(interactive())point(e);
    });
    canvas.addEventListener("pointermove",e=>{if(pointer?.id===e.pointerId && interactive())point(e);});
    canvas.addEventListener("pointercancel",()=>{pointer=null;});
    canvas.addEventListener("pointerup",e=>{
      if(pointer?.id!==e.pointerId)return;
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
      if(interactive()){point(e);awake();return;}
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)){dx<0?advance():back();}
      else if(Math.hypot(dx,dy)<15)advance();
    });
    window.addEventListener("keydown",e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||dialog.open||e.target.closest?.("input,textarea,select,[contenteditable=true]"))return;
      if(e.target.closest?.("button") && (e.key===" "||e.key==="Enter"))return;
      const k=e.key.toLowerCase();
      if(host.classList.contains("mk-black")){e.preventDefault();if(!e.repeat)blackout();return;}
      if(k==="m" && score){e.preventDefault();if(!e.repeat)toggleSound();return;}
      if(k==="b"||k==="a"){e.preventDefault();if(!e.repeat)(k==="b"?blackout:toggleAuto)();return;}
      const acts={arrowright:advance," ":advance,pagedown:advance,arrowleft:back,pageup:back,r:replay,n:toggleNotes,o:()=>menu("overview"),"?":()=>menu("help"),f:fullscreen,home:()=>seek(0,0),end:()=>seek(...steps.at(-1))};
      if(acts[k]){e.preventDefault();if(!e.repeat)acts[k]();}
      else if(interactive() && (k==="["||k==="]")){e.preventDefault();adjustValue(value+(k==="]"?.05:-.05));}
    });
    reduced.addEventListener("change",()=>{if(reduced.matches){stop();progress=1;scheduleHold();}render();});
    window.addEventListener("resize",resize);
    window.addEventListener("hashchange",()=>{const target=linkedBeat();if(target>=0)seek(...steps[target]);});
    window.motionDeck={seek,sampleTransition,state:()=>({...info(...position(),progress,value),moving:!!run,handoff:handoff?.p??null}),scenes:scenes.map(s=>({title:s.title,beats:s.beats.length}))};
    const target=linkedBeat();if(target>=0)index=target;
    label();resize();canvas.focus({preventScroll:true});
    if(target>=0||new URLSearchParams(location.search).has("still")||reduced.matches){progress=1;render();}else play();
  }
  window.MotionKeynote={mount};
})();
