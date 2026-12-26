import * as T from 'three';
import{ROSTER,MOVES,build,pose}from'./fighter.js';
const $=i=>document.getElementById(i),R=Math.random;
const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;document.body.prepend(ren.domElement);
const sc=new T.Scene();sc.background=new T.Color(0x07101f);const cam=new T.PerspectiveCamera(45,1,.1,60);
const size=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=size;size();
sc.add(new T.HemisphereLight(0xcfe0ff,0x201810,1.3));
const sun=new T.DirectionalLight(0xfff0dd,2);sun.position.set(2,7,3);sun.castShadow=true;sc.add(sun);
for(const [c,x] of[[0xff3344,-5],[0x3377ff,5]]){const l=new T.PointLight(c,40);l.position.set(x,3,-3);sc.add(l)}
function tex(s,draw){const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const mat=o=>new T.MeshStandardMaterial(o);
const floor=new T.Mesh(new T.CircleGeometry(4.6,8,Math.PI/8),mat({map:tex(512,g=>{g.fillStyle='#8d939c';g.fillRect(0,0,512,512);g.strokeStyle='#b3202c';g.lineWidth=12;g.beginPath();g.arc(256,256,120,0,7);g.stroke();g.fillStyle='#14243f';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText('KAFES GECESİ',256,270)})}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);
const mesh=tex(64,g=>{g.strokeStyle='#9aa4b5';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke()});mesh.wrapS=mesh.wrapT=1000;mesh.repeat.set(20,8);
for(let i=0;i<8;i++){const a=i*Math.PI/4,n=a+Math.PI/8;
 const post=new T.Mesh(new T.CylinderGeometry(.11,.11,1.7,12),mat({color:i==3?0xb3202c:i==7?0x2357b8:0x111418}));post.position.set(Math.cos(n)*4.6,.85,Math.sin(n)*4.6);sc.add(post);
 const x=Math.cos(a)*4.25,z=Math.sin(a)*4.25,front=Math.sin(a)>.5;
 const fence=new T.Mesh(new T.PlaneGeometry(3.52,1.6),mat({map:mesh,transparent:true,side:2,opacity:front?.12:.8,depthWrite:false}));fence.position.set(x,.8,z);fence.lookAt(0,.8,0);sc.add(fence);
 if(!front){const rail=new T.Mesh(new T.BoxGeometry(3.52,.1,.1),mat({color:0x111418}));rail.position.set(x,1.65,z);rail.lookAt(0,1.65,0);sc.add(rail)}}
let ac;function snd(f,d,v,noise){if(!ac)return;const t=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);g.connect(ac.destination);let s;
 if(noise){const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1;s=ac.createBufferSource();s.buffer=b;const l=ac.createBiquadFilter();l.frequency.value=f;s.connect(l).connect(g)}
 else{s=ac.createOscillator();s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f/2,t+d);s.connect(g)}s.start();s.stop(t+d)}
function audio(){if(ac)return;ac=new AudioContext();const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<a.length;i++)a[i]=l=(l+.02*(R()*2-1))/1.02;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=.25;s.connect(g).connect(ac.destination);s.start()}
const parts=[],drop=new T.SphereGeometry(.018,6,4),ring=new T.Mesh(new T.RingGeometry(.1,.13,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));sc.add(ring);
let shake=0,stop=0,msgT=0,events=[];
function say(t,d=1){$('msg').textContent=t;msgT=d}
function fx(v){const[k,x,y,z,txt]=v;if(txt)say(txt);if(k=='bell'){snd(880,1,.4);return}
 const blk=k=='block';snd(blk?900:1800,.12,.5,true);snd(blk?180:110,.2,.7);shake=blk?.02:.07;stop=blk?.04:.07;
 ring.position.set(x,y,z);ring.scale.setScalar(1);ring.material.opacity=.9;
 if(!blk)for(let i=0;i<12;i++){const m=new T.Mesh(drop,mat({color:i%3?0xcfe8ff:0x8a0f18}));m.position.set(x,y,z);m.v=new T.Vector3(R()-.5,R(),R()-.5).multiplyScalar(2.5);sc.add(m);parts.push(m)}}
const emit=v=>{events.push(v);fx(v)};
let mode='menu',picks=[0,1],rounds=3,diff=1,two=false,fig=[],S=[],timer=60,round=1,hist=[],rp=0,over='',cards=[],conn,peer,guest=false,buffer=null,aiT=0,clockT=0;
const held=[new Set(),new Set()];
function spawn(i,k){if(fig[i])sc.remove(fig[i].root);fig[i]=build(ROSTER[k],i?0x2357b8:0xb3202c);sc.add(fig[i].root)}
const fresh=i=>({x:i?.8:-.8,z:0,a:i?-1.57:1.57,mv:null,t:0,block:false,slip:0,stun:0,down:0,hp:[100,100,100],st:100,hit:false,dealt:0,kd:0});
function corners(){S.forEach((s,i)=>Object.assign(s,{x:i?.8:-.8,z:0,mv:null,stun:0,down:0,dealt:0,kd:0,st:100-(100-s.hp[1])*.4}))}
function start(){audio();picks.forEach((k,i)=>spawn(i,k));S=[fresh(0),fresh(1)];round=1;timer=60;hist=[];over='';cards=[];mode='fight';$('menu').hidden=true;emit(['bell',0,0,0,'RAUNT 1'])}
function act(i,a){const s=S[i];if(!s||mode!='fight'||s.down>0||s.stun>0||s.mv||s.slip>0)return;
 if(a=='slip'){if(s.st>6){s.slip=.4;s.st-=6}return}
 const m=MOVES[a];if(!m||s.st<m.st*.5)return;s.mv=a;s.t=0;s.hit=false;s.block=false;s.st=Math.max(0,s.st-m.st);snd(500,.08,.08,true)}
function strike(i){const s=S[i],o=S[1-i],m=MOVES[s.mv],A=ROSTER[picks[i]],B=ROSTER[picks[1-i]];
 if(o.down>0||Math.hypot(o.x-s.x,o.z-s.z)>m.r*A[4])return;
 if(o.slip>0&&m.z==0){say('SLIP');return}
 const x=o.x+(s.x-o.x)*.15,z=o.z+(s.z-o.z)*.15,y=[1.62,1.25,.5][m.z]*B[4];
 let d=m.dm*A[6]*(.55+s.st/220),txt='';
 if(o.mv&&o.t<MOVES[o.mv].h){d*=1.5;txt='COUNTER';snd(1300,.15,.3)}
 const blocked=o.block&&m.z<2&&o.st>0;
 if(blocked){o.st=Math.max(0,o.st-d*1.2);d*=.15;if(!o.st){o.block=false;o.stun=1;txt='GARD KIRILDI'}}
 else{o.mv=null}
 if(m.z==0)d/=B[9];o.hp[m.z]=Math.max(0,o.hp[m.z]-d);s.dealt+=d;
 const push=blocked?.06:.12,dx=o.x-s.x,dz=o.z-s.z,l=Math.hypot(dx,dz)||1;o.x+=dx/l*push;o.z+=dz/l*push;
 if(!o.hp[m.z]){o.down=99;finish(i,m.z?'TKO':'KO')}
 else if(!blocked&&m.z==0&&d>13&&o.hp[0]<50&&R()<.6){o.down=2.5;s.kd++;txt='KNOCKDOWN'}
 else if(!blocked&&m.z==0&&d>10&&o.hp[0]<65){o.stun=1.2;txt=txt||'SERSEMLEDİ'}
 emit([blocked?'block':'hit',x,y,z,txt])}
function finish(w,how){over=ROSTER[picks[w]][0]+' kazandı ('+how+')';mode='replay';rp=Math.max(0,hist.length-60*4);say(how,2)}
function endRound(){const [a,b]=S,va=a.dealt+a.kd*20,vb=b.dealt+b.kd*20;cards.push([va>=vb?10:9-Math.min(1,b.kd),vb>=va?10:9-Math.min(1,a.kd)]);emit(['bell',0,0,0,'RAUNT SONU'])
 if(round>=rounds){const t=cards.reduce((p,c)=>[p[0]+c[0],p[1]+c[1]],[0,0]);return end((t[0]==t[1]?'Berabere':ROSTER[picks[t[0]>t[1]?0:1]][0]+' kazandı')+'. Puan kartı: '+cards.map(c=>c.join('-')).join(', ')+' (toplam '+t.join('-')+')')}
 mode='rest';setTimeout(()=>{if(mode!='rest')return;round++;timer=60;for(const s of S)s.hp=s.hp.map(v=>Math.min(100,v+12));corners();mode='fight';emit(['bell',0,0,0,'RAUNT '+round])},3000)}
function ai(dt){const s=S[1],o=S[0],d=Math.hypot(o.x-s.x,o.z-s.z),h=held[1];h.clear();
 if(d>1.05)h.add(o.x<s.x?'left':'right'),h.add(o.z<s.z?'up':'down');
 if(o.mv&&R()<[.02,.06,.14][diff])aiT=Math.max(aiT,.25),s.guard=.35;
 s.guard=(s.guard||0)-dt;if(s.guard>0)h.add('block');
 aiT-=dt;if(aiT<0&&d<1.25){aiT=[1.3,.8,.45][diff]*(.5+R());const k=Object.keys(MOVES);act(1,R()<.45?(R()<.5?'jab':'cross'):k[R()*k.length|0])}}
function sim(dt){
 if(two==false&&!conn)ai(dt);
 S.forEach((s,i)=>{const o=S[1-i],h=held[i],c=ROSTER[picks[i]];
  s.a=Math.atan2(o.x-s.x,o.z-s.z);s.slip-=dt;s.stun-=dt;if(s.down>0){s.down-=dt;return}
  s.block=h.has('block')&&!s.mv&&s.stun<=0;
  if(!s.mv&&s.stun<=0){const v=(.6+s.hp[2]/100)*c[7]*(s.block?.5:1)*dt;
   s.x+=((h.has('right')?1:0)-(h.has('left')?1:0))*v;s.z+=((h.has('down')?1:0)-(h.has('up')?1:0))*v}
  const dx=o.x-s.x,dz=o.z-s.z,d=Math.hypot(dx,dz)||1;if(d<.55){s.x-=dx/d*(.55-d)/2;s.z-=dz/d*(.55-d)/2}
  const r=Math.hypot(s.x,s.z);if(r>3.8){s.x*=3.8/r;s.z*=3.8/r}
  s.st=Math.min(100-(100-s.hp[1])*.5,s.st+dt*(s.block?5:11)*c[8]);
  if(s.mv){const m=MOVES[s.mv];s.t+=dt*c[7]*(.65+s.st/280);if(!s.hit&&s.t>=m.h){s.hit=true;strike(i)}if(s.mv&&s.t>=m.d)s.mv=null}});
 if(mode=='fight'){timer-=dt;if(timer<=0)endRound()}
 hist.push(JSON.stringify(S));if(hist.length>360)hist.shift();if(mode=="replay")for(let i=0;i<60;i++)hist.push(hist.at(-1))}
function end(text){mode='end';conn?.open&&!guest&&conn.send({end:text});show(text,[['Ana menü',()=>location.reload()]])}
function hud(){S.forEach((s,i)=>{$('h'+i).innerHTML=`<b>${ROSTER[picks[i]][0]}</b>`+[['Kafa',s.hp[0],'#e0444e'],['Gövde',s.hp[1],'#e89a2e'],['Bacak',s.hp[2],'#c9c23a'],['Stamina',s.st,'#38b56a']].map(b=>`<div class="bar" title="${b[0]}"><i style="width:${+b[1]||0}%;background:${b[2]}"></i></div>`).join('')});
 $('clock').textContent=S.length?`R${round}/${rounds}  ${Math.max(0,Math.ceil(timer))}`:''}
const KEYS={KeyA:[0,'left'],KeyD:[0,'right'],KeyW:[0,'up'],KeyS:[0,'down'],Space:[0,'block'],ShiftLeft:[0,'slip'],ArrowLeft:[1,'left'],ArrowRight:[1,'right'],ArrowUp:[1,'up'],ArrowDown:[1,'down'],Enter:[1,'block'],Digit0:[1,'slip']};
'J:jab K:cross L:hook I:upper U:low O:body P:head N:teep M:knee H:wheel'.split(' ').forEach(p=>{const[k,a]=p.split(':');KEYS['Key'+k]=[0,a]});
Object.keys(MOVES).slice(0,8).forEach((a,i)=>KEYS['Digit'+(i+1)]=[1,a]);
function input(i,a,on){if(guest){if(i==0&&conn?.open)conn.send({a,on});return}if(i==1&&(!two||conn))return;on?(held[i].add(a),act(i,a)):held[i].delete(a)}
for(const on of[true,false])addEventListener(on?'keydown':'keyup',e=>{const k=KEYS[e.code];if(!k||mode=='menu'||mode=='end')return;e.preventDefault();if(!e.repeat)input(k[0],k[1],on)});
for(const [box,list] of[['pm',['left','up','down','right','block','slip']],['pa',Object.keys(MOVES)]])for(const a of list){const b=document.createElement('button');b.textContent={left:'◀',right:'▶',up:'▲',down:'▼',block:'Blok',slip:'Slip',upper:'Aparkat',low:'Calf',body:'Gövde',head:'Kafa',knee:'Diz',wheel:'Döner',hook:'Kroşe',cross:'Direkt'}[a]||a;b.onpointerdown=()=>input(0,a,true);b.onpointerup=b.onpointerleave=b.onpointercancel=()=>input(0,a,false);$(box).append(b)}
$('tg').onclick=()=>$('pad').style.display=$('pad').style.display=='flex'?'none':'flex';
function show(title,btns){const m=$('menu');m.hidden=false;m.textContent='';const h=document.createElement('h2');h.textContent=title;m.append(h);
 for(const[t,f,on]of btns){const b=document.createElement('button');b.textContent=t;if(on)b.className='on';b.onclick=f;m.append(b)}return m}
const home=()=>show('Kafes Gecesi',[['AI: Kolay',()=>choose(0)],['AI: Orta',()=>choose(1)],['AI: Zor',()=>choose(2)],['Aynı klavyede 2 kişi',()=>{two=true;select(0)}],['Oda kur',()=>select(0,host)],['Odaya katıl',()=>select(0,join)]]);
const choose=d=>{diff=d;select(0)};
function select(i,net){spawn(0,picks[i]);const c=ROSTER[picks[i]];
 show(`${i+1}. dövüşçü: ${c[0]}. Güç ${c[6]*100|0}, hız ${c[7]*100|0}, kondisyon ${c[8]*100|0}, çene ${c[9]*100|0}`,[
 ...ROSTER.map((r,k)=>[r[0],()=>{picks[i]=k;select(i,net)},k==picks[i]]),
 [rounds+' raunt',()=>{rounds=8-rounds;select(i,net)}],
 ['Seç',()=>{if(net)net();else if(two&&i==0)select(1);else{if(!two)picks[1]=(picks[0]+1+(R()*5|0))%6;start()}}],['Geri',()=>location.reload()]])}
function lost(t){mode='end';buffer=null;conn=null;peer?.destroy();show(t,[['Yeniden bağlan',()=>guest?join():host()],['Ana menü',()=>location.reload()]])}
function wire(c){conn=c;c.on('close',()=>lost('Bağlantı koptu'));c.on('data',d=>{
 if(d.ping){c.send({pong:d.ping});return}if(d.pong){$('tg').textContent='Pad '+(Date.now()-d.pong|0)+'ms';return}
 if(!guest){if(d.pick!=null){picks[1]=Math.abs(d.pick|0)%6;start();c.send({go:picks,rounds})}else if(d.a){d.on?(held[1].add(d.a),act(1,d.a)):held[1].delete(d.a)}return}
 if(d.go){picks=d.go;rounds=d.rounds;picks.forEach((k,i)=>spawn(i,k));S=[fresh(0),fresh(1)];mode='fight';$('menu').hidden=true;audio()}
 if(d.s){buffer=d;d.ev.forEach(fx)}if(d.end)end(d.end)})}
function host(){guest=false;const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',code=Array.from({length:6},()=>A[R()*A.length|0]).join('');peer=new Peer('kafes-'+code);
 show('Oda kodu: '+code+' — rakip bekleniyor…',[['Kodu kopyala',()=>navigator.clipboard.writeText(code)],['Vazgeç',()=>location.reload()]]);
 peer.on('connection',c=>{if(conn){c.close();return}wire(c)});peer.on('error',e=>lost('Oda açılamadı: '+e.type))}
function join(){guest=true;const m=show('6 karakterli oda kodunu girin',[]),inp=document.createElement('input'),b=document.createElement('button');inp.maxLength=6;b.textContent='Bağlan';m.append(inp,b);
 b.onclick=()=>{const code=inp.value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code)){m.firstChild.textContent='Kod 6 karakter olmalı';return}
  peer?.destroy();peer=new Peer();peer.on('error',e=>lost('Bağlanılamadı: '+(e.type=='peer-unavailable'?'bu kodla oda yok':e.type)));
  peer.on('open',()=>{const c=peer.connect('kafes-'+code,{reliable:true});const to=setTimeout(()=>lost('Bağlantı zaman aşımı'),10000);c.on('open',()=>{clearTimeout(to);wire(c);c.send({pick:picks[0]});m.firstChild.textContent='Bağlandı, maç başlıyor…'})})}}
setInterval(()=>{if(guest&&conn?.open)conn.send({ping:Date.now()})},1000);
let last=performance.now(),net=0;
ren.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;clockT+=dt;
 const frozen=stop>0;stop-=dt;const sdt=frozen?0:dt;
 if(!guest&&(mode=='fight'||mode=='rest'))sim(sdt);
 if(!guest&&mode=='replay'){rp+=sdt*60*.35;const f=hist[rp|0];if(f)S=JSON.parse(f);else end(over);if(rp<hist.length)say('TEKRAR',.1)}
 if(guest&&buffer){const n=buffer;S=n.s.map((s,i)=>({...s,x:S[i].x+(s.x-S[i].x)*.4,z:S[i].z+(s.z-S[i].z)*.4}));timer=n.tm;round=n.r;mode=n.m}
 if(!guest&&conn?.open&&S.length&&now-net>33){net=now;conn.send({s:S,tm:timer,r:round,m:mode,ev:events});events=[]}else if(!conn)events=[];
 if(mode=='menu'){const f=fig[0];if(f){f.root.position.set(0,0,0);f.root.rotation.y=clockT*.5;pose(f,{},clockT,dt)}cam.position.set(0,1.3,4);cam.lookAt(0,.6,0)}
 else if(S.length){S.forEach((s,i)=>{const f=fig[i];f.root.position.set(s.x,0,s.z);f.root.rotation.y=s.a;pose(f,s,clockT+i,sdt)});
  const mx=(S[0].x+S[1].x)/2,mz=(S[0].z+S[1].z)/2,d=(2.6+Math.abs(S[0].x-S[1].x)*.7)*Math.max(1,1.2/cam.aspect),a=mode=='replay'?.9+rp*.006:0;
  cam.position.set(mx+Math.sin(a)*d+(R()-.5)*shake,mode=='replay'?1.1:1.9,mz+Math.cos(a)*d+(R()-.5)*shake);cam.lookAt(mx,1,mz);hud()}
 shake*=.85;msgT-=dt;if(msgT<0)$('msg').textContent='';
 ring.lookAt(cam.position);ring.scale.addScalar(dt*14);ring.material.opacity=Math.max(0,ring.material.opacity-dt*4);
 for(let i=parts.length;i--;){const p=parts[i];p.v.y-=9*sdt;p.position.addScaledVector(p.v,sdt);if(p.position.y<0){sc.remove(p);parts.splice(i,1)}}
 ren.render(sc,cam)});
spawn(0,0);home();
