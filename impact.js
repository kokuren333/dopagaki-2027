/* Short, independently timed cut-in layers. No work is scheduled between cues. */
(() => {
  'use strict';
  const layer = document.createElement('canvas');
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;display:none';
  const ctx = layer.getContext('2d');
  const TAU = 2*Math.PI, {sin,cos,min,max,random} = Math;
  const clamp = x => min(1,max(0,x));
  const ease = x => 1-(1-clamp(x))**3;
  const fade = t => clamp(5*(1-t));
  const jobs = [];
  let w,h,r,unit,ratio;
  function resize(){
    w = window.innerWidth; h = window.innerHeight;
    ratio = min(2,devicePixelRatio,Math.sqrt(2400000/(w*h)));
    layer.width = w*ratio; layer.height = h*ratio;
    r = Math.hypot(w,h)/2; unit = min(1.5,max(.72,min(w,h)/570));
    ctx.setTransform(ratio,0,0,ratio,layer.width/2,layer.height/2);
    ctx.lineJoin=ctx.lineCap='round';
  }
  function gradient(c,x,y,X,Y,colors){
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function glow(x,y,size,color,alpha=1){
    if(size<=0)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    ctx.save();ctx.globalAlpha*=clamp(alpha);
    ctx.fillStyle=g;ctx.fillRect(x-size,y-size,size*2,size*2);
    ctx.restore();
  }
  function glint(x,y,s,a=0){
    if(s<=0)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    glow(0,0,s,'#ffcf65',.7);
    ctx.beginPath();
    for(let i=0;i<4;i++){
      ctx.lineTo(s,0);ctx.quadraticCurveTo(s*.04,s*.04,0,s);
      ctx.rotate(Math.PI/2);
    }
    ctx.fillStyle='white';ctx.fill();ctx.restore();
  }
  function stroke(path,col,width){
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke(path);
  }

  // Bake the embossed stamp once. Flipping the die reveals a ribbed side wall.
  function stamp(){
    const face=document.createElement('canvas');
    face.width=192;face.height=256;
    const c=face.getContext('2d');
    c.translate(96,128);
    const bright=['#793105','#ffc227','#ffffb9','#ffc824','#ed7800','#fff988','#995004'];
    const gold=gradient(c,-65,-95,85,95,bright);
    const band=gradient(c,-82,0,82,0,bright.slice().reverse());
    function oval(x,y,fill){
      c.beginPath();c.ellipse(0,0,x,y,0,0,TAU);c.fillStyle=fill;c.fill();
    }
    oval(94,126,'#672100');oval(91,123,gold);oval(82,114,'#9a4302');oval(79,111,band);
    oval(74,106,gold);
    for(let i=-9;i<=9;i++){
      const x=68*Math.sqrt(1-(i/10)**2);
      c.fillStyle='#994103';c.fillRect(-x,i*10,x*2,3);
      c.fillStyle='#fff9a1';c.fillRect(-x,i*10+3,x*2,2);
    }
    oval(64,63,'#aa5000');oval(61,60,band);oval(55,54,'#a64500');oval(52,51,gold);
    c.font='900 81px "Yu Mincho","Hiragino Mincho ProN",serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffffca';c.fillText('福',1,9);c.fillStyle='#862800';c.fillText('福',0,6);
    return face;
  }
  let coin;
  function coins(p,pts){
    coin ||= stamp();
    return t=>{
      for(const [a,b,c,d,e] of pts){
        const f=(t-d*.16)/.84;
        if(f<=0 || f>=1)continue;
        const z=(.44+1.3*c)/(1-.34*f);
        const x=(a-.5)*w*1.64*f*(1+.36*c);
        const y=h*((1.18+b*1.1)*f*f-(.53+b*1.54)*f+.06);
        const size=unit*(10+12*p)*z*ease(f*7);
        const twist=cos(f*(7+6*b)+TAU*e);
        const half=size*(.045+.74*Math.abs(twist));
        const side=size*.21*Math.sqrt(1-twist*twist);
        ctx.save();ctx.translate(x,y);ctx.rotate((a-.5)*(f*8+1.4));
        ctx.globalAlpha=fade(f);
        ctx.fillStyle=gradient(ctx,0,-size,0,size,['#6a2300','#ffd125','#9b3f05','#ffeb76','#662700']);
        ctx.beginPath();ctx.ellipse(-side*.5,0,half,size,0,0,TAU);ctx.fill();
        ctx.fillRect(-side*.5,-size,side,size*2);
        if(side>1){
          ctx.beginPath();
          for(let i=-10;i<=10;i++){
            const dx=-Math.sqrt(1-(i/11)**2)*half;
            ctx.moveTo(dx-side/2,size*i/11);ctx.lineTo(dx+side/2,size*i/11);
          }
          ctx.strokeStyle='#7d2c0280';ctx.lineWidth=1;ctx.stroke();
        }
        ctx.drawImage(coin,-half+side/2,-size,half*2,size*2);
        glint(-half*.56,-size*.8,size*max(0,Math.abs(twist)-.7)*3,.2);
        ctx.restore();
      }
    };
  }

  function bolt(p,pts){
    const forks=[];
    function fracture(x,y,X,Y,level){
      const path=new Path2D();path.moveTo(x,y);
      const n=level?24:10;
      for(let i=1;i<=n;i++){
        const f=i/n, jitter=(random()-.5)*sin(f*Math.PI)*.17;
        const u=x+(X-x)*f+(Y-y)*jitter;
        const v=y+(Y-y)*f-(X-x)*jitter;
        path.lineTo(u,v);
        if(level && random()<.24)fracture(u,v,u+(random()-.5)*w*.42,v+(Y-y)*.27,0);
      }
      forks.push([path,level?1:.32]);
    }
    pts.forEach(([a,b],i)=>fracture((i%2?1:-1)*(.1+.42*a)*w,(i<3?-.52:.52)*h,(b-.5)*w*.12,0,1));
    return t=>{
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-t)**1.5;
      const k=unit*(.65+p*.65)*(1-.75*t);
      for(const [path,width] of forks){
        for(const [line,col] of [[33,'#ff62001f'],[14,'#ff990049'],[6,'#ffb300'],[2.8,'#fffde6']])
          stroke(path,col,line*k*width);
      }
      glint(0,0,unit*120*(1-t));
    };
  }

  // Adjacent fragments share vertices until the central impact sends them apart.
  function glass(p,pts){
    const n=19, shards=[];
    let last=Array.from({length:n},()=>[0,0]);
    for(const radius of [.1,.26,.53,.82,1.45]){
      const next=last.map((_,i)=>{
        const a=TAU*(i+.5*random())/n, s=r*radius*(.85+random()*.28);
        return [cos(a)*s,sin(a)*s];
      });
      for(let i=0;i<n;i++){
        const j=(i+1)%n, nodes=[last[i],last[j],next[j],next[i]];
        const x=nodes.reduce((s,m)=>s+m[0]/4,0), y=nodes.reduce((s,m)=>s+m[1]/4,0);
        const path=new Path2D();nodes.forEach(([u,v])=>path.lineTo(u-x,v-y));path.closePath();
        shards.push({x,y,path,seed:pts[shards.length]});
      }
      last=next;
    }
    return t=>{
      for(const {x,y,path,seed:[a,b,c,d]} of shards){
        const f=clamp((t-.085-b*.09)*1.25);
        const s=1+f*(1.2+a*4)*(.6+.4*p);
        const flip=cos(f*8*c);
        ctx.save();ctx.globalAlpha=(1-t)**1.1;
        ctx.translate(x*s,y*s+h*f*f*.98);
        ctx.rotate(f*7*(d-.5));ctx.scale(flip,1);
        ctx.fillStyle=gradient(ctx,-r*.1,-r*.08,r*.1,r*.07,
          ['#76eeff05','#9cf5ff20',flip<.75?'#faffffaa':'#c6fbff44','#bceeff08','#45bbff25']);
        ctx.fill(path);
        stroke(path,'#75d7ff77',3*unit);stroke(path,'#ffffffda',1*unit);
        if(a<.24)glint(0,0,unit*18*(1-t));
        ctx.restore();
      }
    };
  }

  function sakura(p,pts){
    const petal=new Path2D('M0 1 C-1 .15 -1 -1 -.18 -1 L0 -.68 L.19 -1 C1 -1 1 .15 0 1Z');
    return t=>{
      for(const [a,b,c,d,e] of pts){
        const x=w*(t*1.75-.45-a*.96)+sin(t*9+d*6)*35;
        const y=h*(b*1.3-.88+t*(.5+d*.28))+cos(t*8+c*6)*43;
        const s=unit*(5+14*c*c)*(p+.5);
        ctx.save();ctx.globalAlpha=fade(t);
        ctx.translate(x,y);ctx.rotate(t*(2+6*c)+a*TAU);
        ctx.scale(s*(.06+.94*Math.abs(cos(e*TAU+t*9))),s);
        ctx.fillStyle=gradient(ctx,-.4,-.8,.52,.84,['#fffafa','#ffbed9','#ff72ae','#ed387d']);
        ctx.fill(petal);stroke(petal,'#ffedf5',.048);ctx.restore();
      }
    };
  }
  function beam(p,pts){
    return t=>{
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=fade(t);
      for(const [a,b,c,d] of pts){
        const f=clamp((t-.38*d)*1.85);
        if(!f || f>=1)continue;
        const x=r*(1-f*f), len=r*(.25+.78*b);
        const size=(3+c*c*18)*unit*(.5+p);
        ctx.save();ctx.rotate(TAU*a+.16*t);
        ctx.fillStyle=gradient(ctx,x,0,x+len,0,['white',a<.48?'#ffd345c4':'#80ebffe0','transparent']);
        ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+len,-size);ctx.lineTo(x+len,size);ctx.fill();
        glint(x,0,size*.84);ctx.restore();
      }
      glint(0,0,r*.57*t*t,.06);
    };
  }
  function ring(p){
    return t=>{
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<3;i++){
        const f=clamp(t-i*.096);
        if(!f)continue;
        const s=r*(1-(1-f)**2)*1.3;
        ctx.globalAlpha=(1-f)**1.8;
        const g=ctx.createRadialGradient(0,0,0,0,0,s);
        const kind=i===1?'#ff91f0':'#ffc044';
        for(const [k,v] of [[0,'transparent'],[.75,kind+'00'],[.91,kind+'88'],[.935,'#ffffff'],[.95,kind],[1,kind+'00']])g.addColorStop(k,v);
        ctx.fillStyle=g;ctx.fillRect(-s,-s,s*2,s*2);
      }
      ctx.globalAlpha=fade(t);
      ctx.scale(1,.056);glow(0,0,r,'#fff8c0',(1-t)*p);
    };
  }
  function rainbow(p,pts){
    const colors=['#ff3362','#ff911a','#fff93a','#38ff8b','#23f6ff','#6277ff','#df4fff'];
    return t=>{
      const f=ease(t*3)*fade(t);
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=f*(.43+p*.38);
      const span=w*(.09+.13*ease(t*2.8));
      for(const sign of [-1,1]){
        ctx.save();ctx.scale(sign,1);ctx.transform(1,0,.09,1,0,0);
        const mid=w*(.03+.33*ease(t*2.8));
        ctx.fillStyle=gradient(ctx,mid-span,0,mid+span,0,['transparent',...colors,'transparent']);
        ctx.fillRect(mid-span,-h/2,span*2,h);
        for(const [a,b,c] of pts){
          const x=mid+span*(a-.5)*1.55;
          const y=h*(1.3-(t*2.3+b)%2.1);
          const len=h*(.25+c);
          ctx.fillStyle=gradient(ctx,0,y,0,y+len,['#fff9','transparent']);
          ctx.fillRect(x,y,unit*(1+5*c**3),len);
          glint(x,y,unit*14*c);
        }
        ctx.restore();
      }
    };
  }
  function comet(p,pts){
    return t=>{
      ctx.globalCompositeOperation='lighter';
      for(const [a,b,c,d] of pts){
        const f=(t-.45*a)*2;
        if(f<0 || f>1.1)continue;
        const x=w*(b*1.8+.12-1.46*f);
        const y=h*(f*1.45-.34-d*.22);
        const len=r*(.2+.6*c);
        const s=unit*(3+13*c*c)*(.65+p*.55);
        ctx.save();ctx.globalAlpha=fade(t);ctx.translate(x,y);ctx.rotate(Math.atan2(-h,w));
        ctx.fillStyle=gradient(ctx,0,0,len,0,['white',d>.6?'#89eeffb0':'#ffa312bd','transparent']);
        ctx.beginPath();ctx.moveTo(0,-s*.32);ctx.lineTo(len,0);ctx.lineTo(0,s*.32);ctx.fill();
        glint(0,0,s*2,.74);ctx.restore();
      }
    };
  }
  function flame(p,pts){
    return t=>{
      const envelope=ease(t*4)*clamp((1-t)*3.4);
      ctx.globalCompositeOperation='lighter';
      for(const sign of [-1,1]){
        ctx.save();ctx.scale(sign,1);ctx.translate(-w/2,h/2);
        ctx.globalAlpha=envelope;
        glow(0,-h*.15,min(h*.7,w*.5),'#ff4800',.74);
        for(let i=0;i<7;i++){
          const phase=i*2.4+t*12;
          const height=h*envelope*(.24+.24*(1-i/7)+.1*sin(phase));
          const width=w*envelope*.042;
          const x=width*(.36+i*.6), tip=x+width*sin(phase+2);
          ctx.beginPath();ctx.moveTo(x-width,0);
          ctx.bezierCurveTo(x-width*2,-height*.45,tip+width,-height*.61,tip,-height);
          ctx.bezierCurveTo(tip+width*2,-height*.58,x,-height*.49,x+width,0);
          ctx.fillStyle=gradient(ctx,0,-height,0,0,['#ff22002b','#ff43009d','#ffb020c7','#fff9d2']);
          ctx.fill();
        }
        for(const [a,b,c,d] of pts){
          const f=(a+t*(1.7+d))%1;
          const x=w*(.032+.18*b)*envelope;
          const y=h*(.14-f*(.88+.42*c));
          const size=unit*(9+28*b)*(1-f)*envelope*(.6+p*.58);
          ctx.save();ctx.translate(x+sin(f*9+c*9)*size*.7,y);
          if(d<.52){
            ctx.globalAlpha=(1-f)*envelope;
            ctx.rotate(.1+c*.5);ctx.fillStyle='#ffe477';ctx.fillRect(0,0,size*.18,size*.9);
          }else{
            ctx.globalAlpha=(1-f)*envelope*.85;
            ctx.scale(size,size);ctx.rotate(.2+sin(9*f)*.2);
            const curl=sin(f*10+c*5)*1.6;
            ctx.beginPath();ctx.moveTo(0,2);
            ctx.bezierCurveTo(-2,1,-.3,-1,curl,-4.8);
            ctx.bezierCurveTo(curl*.3,-2,2,.6,0,2);
            ctx.fillStyle=gradient(ctx,0,-4.8,0,2,['#f9000040','#ff2200','#ff9c00','#fffdab']);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
      }
    };
  }

  const presets={
    bolt:[bolt,560,5],coins:[coins,1380,40],glass:[glass,870,95],
    sakura:[sakura,1500,135],beam:[beam,790,55],ring:[ring,620,0],
    rainbow:[rainbow,1150,36],comet:[comet,1250,65],flame:[flame,1120,94]
  };
  const calm=()=>document.body?.classList.contains('calm');
  function frame(ms){
    ctx.clearRect(-w/2,-h/2,w,h);
    if(calm()||document.body.classList.contains('stopped'))jobs.length=0;
    for(let i=0;i<jobs.length;){
      const job=jobs[i],t=max(0,(ms-job.start)/job.length);
      if(t>=1){jobs.splice(i,1);continue;}
      ctx.save();job.draw(t);ctx.restore();i++;
    }
    if(jobs.length)requestAnimationFrame(frame);
    else{
      layer.style.display='none';
      window.removeEventListener('resize',resize);
    }
  }
  window.impact=(name,power=.7)=>{
    if(!Object.hasOwn(presets,name) || calm() || !document.body || !ctx)return;
    if(!jobs.length){
      if(!layer.isConnected)document.body.appendChild(layer);
      layer.style.display='block';
      resize();
      window.addEventListener('resize',resize);
      requestAnimationFrame(frame);
    }
    const [make,length,n]=presets[name];
    const points=Array.from({length:n},()=>[random(),random(),random(),random(),random()]);
    jobs.push({start:performance.now(),length,draw:make(clamp(power),points)});
  };
})();
