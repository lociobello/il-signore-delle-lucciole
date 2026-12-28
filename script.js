/* The cover stays put while the page scrolls over it: it darkens and falls out of focus, and is gone once the whole logline is on screen.
   cover-still.jpg is cover.jpg without its fireflies. They are drawn here instead, each starting lit where it was painted, then wandering
   around that spot and glowing on and off in its own time. Out of focus, every light opens into a disc, as through a lens.
   With reduced motion, cover.jpg is shown as it is and only darkens. */
{
  const cover=document.querySelector('.cover'),img=cover.querySelector('img'),cv=document.getElementById('wood'),g=cv.getContext('2d'),IW=1914,IH=1074;
  const lead=document.querySelector('.lead'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const spots=[[563,614],[94,651],[622,663],[1104,676],[325,678],[1350,677],[1358,679],[1346,695],[527,706],[1098,735],[837,738],[1207,762],[1185,786],[878,796],[1912,797],[429,811],[369,829],[421,875],[1055,890],[240,894],[687,655],[1128,687],[1700,748],[1766,815],[1339,800],[1351,605],[1029,795]];
  const eyes=[[950,663],[960,663]];
  const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(1944),ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
  const flies=spots.map(([x,y])=>({x,y,a:rnd()*6.3,b:rnd()*6.3,c:rnd()*6.3,s:.75+rnd()*.5,far:34+rnd()*34,beat:4+rnd()*4,from:rnd()*.35}));
  const dx=(f,t)=>Math.sin(t*.31*f.s+f.a)+.45*Math.sin(t*.83*f.s+f.b)+.12*Math.sin(t*2.3*f.s+f.c);
  const dy=(f,t)=>.6*Math.sin(t*.37*f.s+f.b)+.35*Math.sin(t*.97*f.s+f.c)+.12*Math.sin(t*2.7*f.s+f.a);
  let W,H,D,t=0,last=0,going=false,p=0,soft=0,zoom=1;      // p: 0 at the top, 1 when the logline is all in; soft: blur in px
  const disc=(x,y,r,a)=>{const c=g.createRadialGradient(x,y,0,x,y,r);
    c.addColorStop(0,`rgba(255,196,70,${a*.6})`);c.addColorStop(.8,`rgba(255,200,80,${a*.72})`);c.addColorStop(.92,`rgba(255,214,110,${a})`);c.addColorStop(1,'rgba(255,190,60,0)');
    g.fillStyle=c;g.fillRect(x-r,y-r,2*r,2*r)};
  const paint=()=>{
    const s=Math.max(W/IW,H/IH),ox=(W-IW*s)/2,oy=H-IH*s;   // same crop as the picture: cover, 50% 100%
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    g.translate(W/2,H/2);g.scale(zoom,zoom);g.translate(-W/2,-H/2);
    const open=Math.min(1,soft/5),fade=1-ease((p-.5)/.5),R=1.5*soft;   // sharp dots give way to discs
    g.globalCompositeOperation='lighter';
    if(open)for(const[x,y]of eyes)disc(ox+s*(x+.5),oy+s*(y+.5),2*s+R*.8,open*fade*.5);
    g.globalCompositeOperation='source-over';
    for(const f of flies){
      const x=ox+s*(f.x+.5+f.far*(dx(f,t)-dx(f,0))),y=oy+s*(f.y+.5+f.far*(dy(f,t)-dy(f,0)));
      const k=(f.from+t/f.beat)%1,a=.06+.94*(k<.8?1-ease((k-.4)/.25):ease((k-.9)/.1));   // lit, slow fade, dark, quick flare
      if(open){g.globalCompositeOperation='lighter';disc(x,y,2*s+R*(.7+.3*f.s),a*open*fade*.42);g.globalCompositeOperation='source-over'}
      if(open===1)continue;
      g.globalAlpha=1-open;
      const r=8*s,c=g.createRadialGradient(x,y,0,x,y,r);
      c.addColorStop(0,`rgba(255,190,50,${a*.6})`);c.addColorStop(.4,`rgba(200,130,20,${a*.24})`);c.addColorStop(1,'rgba(160,90,0,0)');
      g.fillStyle=c;g.fillRect(x-r,y-r,2*r,2*r);
      g.fillStyle=`rgba(250,243,200,${a})`;g.beginPath();g.ellipse(x,y,1.4*s,2.2*s,0,0,7);g.fill();g.globalAlpha=1;
    }
  };
  const step=ms=>{if(p>=1){going=false;last=0;return}t+=last?Math.min(.05,(ms-last)/1000):0;last=ms;paint();requestAnimationFrame(step)};
  const scroll=()=>{
    const y=Math.max(0,scrollY),end=y+lead.getBoundingClientRect().bottom-innerHeight;   // where the last line of the logline is in
    p=Math.min(1,y/Math.max(1,end));
    soft=still?0:Math.min(W,H)*.032*Math.pow(p,1.2);zoom=1+4.4*soft/Math.min(W,H);         // the zoom keeps the blurred edges out of sight
    img.style.filter=p?`brightness(${1-.8*p})${soft?` blur(${soft}px)`:''}`:'';
    img.style.transform=soft?`scale(${zoom})`:'';
    img.style.opacity=1-ease((p-.45)/.55);
    img.style.visibility=cv.style.visibility=p<1?'':'hidden';
    if(!still&&!going&&p<1){going=true;requestAnimationFrame(step)}
  };
  const size=()=>{D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;scroll();if(!still)paint()};
  cover.classList.add('pinned');
  size();new ResizeObserver(size).observe(cv);
  addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);
}

/* The story: pictures hold still. Each lights up from black, then fades as its words scroll away, and the next takes its place. */
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const tales=[...document.querySelectorAll('.tale')],ramp=(p,a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)};
  tales.forEach(t=>t.classList.add('live'));
  const scenes=[...document.querySelectorAll('.scene')].map(el=>({el,pic:el.querySelector('figure'),words:el.querySelector('.words')}));
  let queued=false;
  const draw=()=>{
    queued=false;
    const narrow=innerWidth<=820;
    for(const{el,pic,words}of scenes){
      const r=el.getBoundingClientRect(),vh=pic.offsetHeight,at=-r.top/vh,end=r.height/vh-1;       // in screens: 0 when it is in place, end when it lets go
      let o=ramp(at,0,.4)*(1-ramp(at,end-.55,end-.05));
      if(narrow&&words)o*=1-.6*ramp(at,.2,.6);                      // on phones the words cover the picture, so it sinks back
      pic.style.opacity=o;
    }
  };
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);draw();
}

/* The encounter: scrolling puts the fireflies out one by one, until the last two become the figure's eyes. */
{
  const meet=document.getElementById('meet'),cv=document.getElementById('flies'),g=cv.getContext('2d'),
    lord=document.getElementById('lord'),ears=document.getElementById('ears'),lines=[...meet.querySelectorAll('.says p')],stage=meet.querySelector('.stage');
  const EYES=[[703/1440,496/1080],[740/1440,495/1080]];            // eye positions inside lord.jpg
  const ramp=(p,a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)};
  const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(1944);
  const flies=Array.from({length:54},(_,i)=>({x:.03+rnd()*.94,y:.12+rnd()*.62,r:.7+rnd()*.9,a:rnd()*6.3,b:rnd()*6.3,s:.5+rnd()*.8,out:.03+.27*i/54}));
  flies[52].x=.3;flies[52].y=.36;flies[53].x=.71;flies[53].y=.52;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    meet.classList.add('live');
    let W,H,D,seen=false;
    const size=()=>{D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D};
    const draw=ms=>{
      if(!seen)return;
      const t=ms/1000,r=meet.getBoundingClientRect(),vh=r.height/6.5,at=-r.top/vh,p=Math.min(1,Math.max(0,(at-.4)/4.6));   // 6.5 screens tall, see the style
      stage.style.opacity=ramp(at,0,.4)*(1-ramp(at,5,5.5));
      lord.style.opacity=ramp(p,.36,.56)*(1-ramp(p,.76,.84));
      ears.style.opacity=ramp(p,.8,.9);
      const n=p<.3?0:p<.56?1:p<.8?2:3;lines.forEach((l,i)=>l.classList.toggle('on',i===n));
      const s=lord.offsetWidth/1440,ox=lord.offsetLeft,oy=lord.offsetTop,u=Math.max(.8,Math.min(W,H)/700);
      g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
      flies.forEach((f,i)=>{
        const last=i-52,pull=last>=0?ramp(p,.2,.36):0;
        let x=(f.x+Math.sin(t*f.s*.35+f.a)*.018)*W,y=(f.y+Math.cos(t*f.s*.45+f.b)*.022)*H;
        let a=.35+.65*Math.max(0,Math.sin(t*f.s*1.3+f.a*3));
        if(last>=0){const e=EYES[last];x+=(ox+e[0]*1440*s-x)*pull;y+=(oy+e[1]*1080*s-y)*pull;a+=(1-a)*Math.max(pull,.6);a*=1-ramp(p,.5,.6)}
        else a*=1-ramp(p,f.out,f.out+.05);
        if(a<.01)return;
        const R=f.r*u*9,c=g.createRadialGradient(x,y,0,x,y,R);
        c.addColorStop(0,`rgba(255,250,190,${a})`);c.addColorStop(.16,`rgba(255,226,90,${a*.9})`);c.addColorStop(.3,`rgba(255,190,40,${a*.22})`);c.addColorStop(1,'rgba(255,170,20,0)');
        g.fillStyle=c;g.fillRect(x-R,y-R,2*R,2*R);
      });
      requestAnimationFrame(draw);
    };
    new ResizeObserver(size).observe(cv);size();
    new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;if(seen&&!was)requestAnimationFrame(draw)}).observe(meet);
  }
}

/* Animation test: Play loads the YouTube player in place. Where the host blocks embeds (such as a claude.ai preview) it stays a link. */
if(!window.claude){
  const box=document.getElementById('test'),play=box.querySelector('.play'),where=document.getElementById('where');
  const id=new URL(play.href).searchParams.get('v');let blocked=false;
  where.hidden=true;
  play.addEventListener('click',e=>{
    if(blocked||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    const f=document.createElement('iframe');
    f.title='Animation test, Il Signore delle Lucciole';
    f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;
    f.referrerPolicy='strict-origin-when-cross-origin';
    document.addEventListener('securitypolicyviolation',v=>{if(v.blockedURI.includes('youtube')){blocked=true;f.remove();where.hidden=false;play.focus()}},{once:true});
    f.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    box.append(f);f.focus();
  });
}

/* The end: three fireflies scuttle around the contacts: a dart, a dead stop, a quick turn. Now and then one opens its wing cases,
   and only then does its light show. The bodies are the film's renders, cut into parts (img/fireflies.webp, one row each, heads to the
   right: head, two wing cases, abdomen); legs and antennae are drawn, and a planted foot stays put while the body passes over it. */
{
  const cv=document.getElementById('walk'),g=cv.getContext('2d'),text=cv.parentNode.querySelector('p'),pic=new Image();
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,any=(a,b)=>a+Math.random()*(b-a);
  const LEGS=[[22,8,42,25,0],[12,10,14,33,1],[2,10,-20,30,0]];    // hip x,y, resting foot x,y, which half of the gait
  // neck: where the wing cases hinge in the picture; shut, wide: their angle when closed and open
  const bugs=[{x:.5,y:.24,h:1.07,neck:153,mid:51,shut:0,wide:.23},{x:.73,y:.51,h:-2.38,neck:139,mid:48,shut:-.2,wide:.03},{x:.26,y:.71,h:-1.2,neck:153,mid:47,shut:0,wide:.23}]
    .map((b,i)=>({...b,i,gait:i*.3,to:b.h,v:0,top:0,wait:.3+i*.5,run:0,spin:9,t:i*2.1,open:still?1:0,wings:still,flip:1+i*2.2,feel:[0,0],feelTo:[0,0]}));
  let W=0,H=0,D=1,u=1,last=0,seen=false;
  // room around a point: below 0 it is on the contacts, over the edge or on top of another firefly
  const room=(b,x,y)=>{
    const dx=Math.abs(x-text.offsetLeft-text.offsetWidth/2)-text.offsetWidth/2,dy=Math.abs(y-text.offsetTop-text.offsetHeight/2)-text.offsetHeight/2;
    let r=Math.min(Math.max(dx,dy)-48*u,x-45*u,W-45*u-x,y-45*u,H-85-y);
    for(const o of bugs)if(o!==b)r=Math.min(r,Math.hypot(x-o.x,y-o.y)-95*u);
    return r;
  };
  const decide=b=>{                                                // pick a direction and dart, or just twitch round on the spot
    const twitch=Math.random()<.28,bolt=Math.random()<.14,far=(bolt?any(170,330):any(25,130))*u;
    let best=-1e9;
    for(let k=0;k<14;k++){
      const h=b.h+(Math.random()<.5?-1:1)*(k<6?any(.1,1.1):any(.5,Math.PI)),c=Math.cos(h),s=Math.sin(h);
      const r=Math.min(room(b,b.x+c*far*.35,b.y+s*far*.35),room(b,b.x+c*far*.7,b.y+s*far*.7),room(b,b.x+c*far,b.y+s*far));
      if(r>best){best=r;b.to=h}
      if(r>0)break;
    }
    b.run=twitch?0:far;b.top=(b.wings?any(18,40):bolt?any(210,280):any(70,170))*u;b.spin=any(7,15);
    b.wait=Math.random()<.55?any(.04,.3):any(.5,1.9);              // the stop that follows
  };
  const move=(b,dt)=>{
    b.t+=dt;
    if((b.flip-=dt)<0){b.wings=!b.wings;b.flip=b.wings?any(1.1,3.2):any(2.5,8);if(b.wings){b.run=0;b.wait=any(.5,1.4)}}   // it stops to open them
    b.open+=((b.wings?1:0)-b.open)*Math.min(1,dt*(b.wings?16:11));
    const off=Math.atan2(Math.sin(b.to-b.h),Math.cos(b.to-b.h)),w=Math.sign(off)*Math.min(Math.abs(off),b.spin*dt);b.h+=w;
    const going=b.run>0&&Math.abs(off)<.35;
    b.v+=((going?b.top:0)-b.v)*Math.min(1,dt*(going?22:38));
    const nx=b.x+Math.cos(b.h)*b.v*dt,ny=b.y+Math.sin(b.h)*b.v*dt,r=room(b,nx,ny);
    if(r<0&&r<room(b,b.x,b.y)){b.run=0;b.v=0;b.wait=Math.min(b.wait,.25)}   // something in the way: stop short
    else{b.x=nx;b.y=ny}
    if(going){b.run-=b.v*dt;if(Math.random()<dt*5)b.to+=any(-.35,.35)}
    else if(b.run<=0&&Math.abs(off)<.05&&(b.wait-=dt)<0)decide(b);
    b.gait=(b.gait+(b.v*dt/u+Math.abs(w)*14)/32)%1;                // 32 units a cycle: each foot is down for 16
    for(const k of[0,1]){if(Math.random()<dt*3.5)b.feelTo[k]=any(-6,6);b.feel[k]+=(b.feelTo[k]-b.feel[k])*Math.min(1,dt*20)}
  };
  const light=(x,y,r,stops)=>{const c=g.createRadialGradient(x,y,0,x,y,r);stops.forEach(([o,k])=>c.addColorStop(o,k));g.fillStyle=c;g.fillRect(x-r,y-r,2*r,2*r)};
  const glow=b=>b.open*b.open*(.86+.14*Math.sin(b.t*9+b.i));
  const lamp=b=>(b.neck-139-52)/2;                                 // the lit end of the abdomen
  const paint=()=>{
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    g.globalCompositeOperation='lighter';
    for(const b of bugs){const a=glow(b);if(a>.004)light(b.x+Math.cos(b.h)*lamp(b)*u,b.y+Math.sin(b.h)*lamp(b)*u,270*u,
      [[0,`rgba(255,205,80,${a*.7})`],[.1,`rgba(235,165,45,${a*.45})`],[.3,`rgba(170,105,25,${a*.19})`],[.6,`rgba(90,60,20,${a*.06})`],[1,'rgba(60,40,10,0)']])}
    g.globalCompositeOperation='source-over';
    for(const b of bugs){
      const a=glow(b),part=k=>g.drawImage(pic,k*200,(k===3?1:b.i)*100,200,100,0,0,200,100);
      g.save();g.translate(b.x,b.y);g.rotate(b.h);g.scale(u,u);g.lineCap=g.lineJoin='round';
      g.save();g.scale(1,.42);light(0,0,48,[[0,'rgba(0,0,0,.75)'],[.6,'rgba(0,0,0,.5)'],[1,'rgba(0,0,0,0)']]);g.restore();
      for(const side of[-1,1])for(const[hx,hy,fx,fy,half]of LEGS){
        const p=(b.gait+(half^(side>0)?.5:0))%1,down=p<.5,q=down?p*2:(p-.5)*2,x=fx+(down?8-16*q:-8+16*q*q*(3-2*q)),y=fy-(down?0:3*Math.sin(q*Math.PI));
        const kx=hx+(x-hx)*.45+(fx>hx+8?-3:fx<hx-8?4:0),ky=hy+(y-hy)*.62+(down?0:2);
        g.strokeStyle='#5a4231';g.lineWidth=3;g.beginPath();g.moveTo(hx,side*hy);g.lineTo(kx,side*ky);g.stroke();
        g.strokeStyle='#4a3527';g.lineWidth=1.7;g.beginPath();g.moveTo(kx,side*ky);g.lineTo(x,side*y);g.lineTo(x+(fx<0?-3:3),side*(y+2));g.stroke();
      }
      g.strokeStyle='#5a4231';g.lineWidth=1.3;
      const nose=(b.neck-153)/2;
      for(const k of[0,1]){const side=k?1:-1,s=b.feel[k];g.beginPath();g.moveTo(nose+40,side*4);g.quadraticCurveTo(nose+49,side*6,nose+57-s*.4,side*(14+s));g.stroke()}
      g.scale(.5,.5);g.translate(-100,-50);
      // abdomen, drawn in a little while the wing cases are shut, with its light; then the cases over it; then the head
      const n=.8+.2*b.open;
      g.save();g.translate(b.neck,b.mid);g.scale(n,n);g.translate(-139,-48);part(3);
      g.globalCompositeOperation='lighter';light(45,48,46,[[0,`rgba(255,240,150,${a})`],[.4,`rgba(255,200,70,${a*.6})`],[1,'rgba(255,150,20,0)']]);
      g.restore();
      const turn=b.shut+(b.wide-b.shut)*b.open+(b.open>.5?.012*Math.sin(b.t*70):0);
      for(const side of[-1,1]){g.save();g.translate(b.neck-3,b.mid+side*4);g.rotate(-side*turn);g.translate(3-b.neck,-b.mid-side*4);part(side<0?1:2);g.restore()}
      part(0);
      g.globalCompositeOperation='lighter';light(b.neck-94,b.mid,70,[[0,`rgba(255,215,110,${a*.4})`],[1,'rgba(255,150,20,0)']]);
      g.restore();
    }
  };
  const step=ms=>{if(!seen){last=0;return}const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;bugs.forEach(b=>move(b,dt));paint();requestAnimationFrame(step)};
  const size=()=>{const w=cv.clientWidth,h=cv.clientHeight,kx=W?w/W:w,ky=H?h/H:h;W=w;H=h;D=Math.min(devicePixelRatio||1,2);u=Math.max(58,Math.min(112,W*.064))/108;
    for(const b of bugs){b.x*=kx;b.y*=ky}cv.width=W*D;cv.height=H*D;paint()};
  pic.onload=()=>{
    new ResizeObserver(size).observe(cv);size();
    if(!still)new IntersectionObserver(es=>{const was=seen;seen=es[es.length-1].isIntersecting;if(seen&&!was)requestAnimationFrame(step)}).observe(cv);
  };
  pic.src='img/fireflies.webp';
}
