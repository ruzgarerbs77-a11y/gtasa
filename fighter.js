import * as T from 'three';
export const ROSTER=[ // ad, ten, saç, şort, boy, kalıp, güç, hız, kondisyon, çene
['Demir',0xc68a65,0x1b1410,0xb3202c,1,1.05,1.1,1,1,1],
['Volkov',0xe8b89a,0x9a7440,0x202830,1.05,1.15,1.25,.85,.85,1.2],
['Santos',0x8d5a3b,0x0d0a08,0x14864a,.97,.95,.9,1.2,1.15,.9],
['Okafor',0x5a3726,0x080606,0xd9a400,1.08,1,1.1,1.05,.95,1],
['Tanaka',0xd9a77f,0x0a0a0c,0xf0f0f0,.93,.9,.85,1.25,1.25,.85],
['Kruger',0xd8a18a,0x6b2d1a,0x4b2a78,1.02,1.22,1.3,.8,.8,1.25]];
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.6});
function add(p,g,m,x=0,y=0,z=0,s){const o=new T.Mesh(g,m);o.position.set(x,y,z);if(s)o.scale.set(...s);o.castShadow=true;p.add(o);return o}
const ball=r=>new T.SphereGeometry(r,20,14);
const lathe=(len,rs,dir=-1)=>new T.LatheGeometry(rs.map((r,i)=>new T.Vector2(r,dir*len*i/(rs.length-1))),18);
const joint=(p,x,y,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
export function build(c,corner){
 const [,skin,hair,short,h,w]=c,S=mat(skin),H=mat(hair),P=mat(short),G=mat(corner),W=mat(0xe8e8e8);
 const root=new T.Group(),body=joint(root,0,0),hips=joint(body,0,.98),j={sp:joint(hips,0,0)};
 add(hips,ball(.15),P,0,0,0,[w*1.1,.85,.8]);
 const t=add(j.sp,lathe(.58,[.13,.125,.145,.18,.2,.17,.06],1),S,0,0,0,[w,1,.68*w]);
 for(const s of[-1,1]){add(j.sp,ball(.1),S,s*.085*w,.4,.07*w,[1.05,.7,.55]); // göğüs
  add(j.sp,ball(.09),S,s*.1*w,.52,-.01,[1.3,.6,.8]); // trapez
  for(let i=0;i<3;i++)add(j.sp,ball(.038),S,s*.038,.1+i*.07,.092*w,[1,.8,.45])} // karın
 add(j.sp,lathe(.14,[.07,.06,.055],1),S,0,.54);
 j.hd=joint(j.sp,0,.7);
 add(j.hd,ball(.11),S,0,.04,0,[.92,1.12,1]);add(j.hd,ball(.075),S,0,-.035,.03,[1.05,.75,1]);
 add(j.hd,new T.SphereGeometry(.116,20,10,0,7,0,1.25),H,0,.055,-.008,[.94,1.1,1.02]);
 if(w>1.02)add(j.hd,ball(.07),H,0,-.06,.048,[1.1,.65,.75]);
 add(j.hd,ball(.02),S,0,.025,.108,[.8,1.3,1]);
 for(const s of[-1,1]){add(j.hd,ball(.028),S,s*.104,.03,0,[.5,1.2,.9]);add(j.hd,ball(.012),H,s*.038,.05,.098)}
 for(const [k,s] of[['l',1],['r',-1]]){
  const sh=j[k+'s']=joint(j.sp,s*.235*w,.49);add(sh,ball(.092*w),S,0,-.02);
  add(sh,lathe(.32,[.065,.082,.075,.052,.046]),S,0,0,0,[w,1,w]);
  const el=j[k+'e']=joint(sh,0,-.32);add(el,lathe(.29,[.047,.064,.055,.037,.033]),S);
  add(el,new T.CylinderGeometry(.04,.038,.07,14),W,0,-.25);
  add(el,ball(.074),G,0,-.33,.005,[.95,1.15,1.1]);add(el,ball(.033),G,-s*.055,-.3,.035);
  const hp=j[k+'h']=joint(hips,s*.105*w,-.02);add(hp,lathe(.46,[.09,.112,.098,.072,.055]),S,0,0,0,[w,1,w]);
  add(hp,lathe(.25,[.108,.125,.115,.108]),P,0,.03,0,[w,1,w]);
  const kn=j[k+'k']=joint(hp,0,-.46);add(kn,ball(.057),S);
  add(kn,lathe(.45,[.054,.073,.063,.04,.035]),S,0,0,0,[w,1,w]);
  add(kn,new T.CapsuleGeometry(.047,.13,4,10),S,0,-.47,.06).rotation.x=Math.PI/2}
 root.scale.setScalar(h);return{root,body,hips,j}
}
const G={sp:[.12,0,0],hd:[.08,0,0],ls:[-.7,0,.12],le:[-2.05,0,0],rs:[-.6,0,-.12],re:[-2.15,0,0],lh:[-.35,0,.09],lk:[.45,0,0],rh:[.18,0,-.09],rk:[.3,0,0]};
// süre, temas, hasar, stamina, menzil, bölge (0 kafa 1 gövde 2 bacak), poz
const M=(d,h,dm,st,r,z,p,yaw=0)=>({d,h,dm,st,r,z,p,yaw});
export const MOVES={
jab:M(.36,.15,5,5,1.05,0,{ls:[-1.62,0,0],le:[-.05,0,0],sp:[.15,-.3,0]}),
cross:M(.52,.25,9,9,1.1,0,{rs:[-1.62,0,0],re:[-.05,0,0],sp:[.2,.65,0],rk:[.5,0,0]}),
hook:M(.58,.3,11,11,.95,0,{ls:[-1.5,-.7,.2],le:[-1.4,0,0],sp:[.1,-.85,0]}),
upper:M(.62,.32,13,12,.9,0,{rs:[-1.45,0,0],re:[-1.35,0,0],sp:[-.15,.6,0]}),
low:M(.66,.32,9,10,1.15,2,{rh:[-.7,.3,.25],rk:[.25,0,0],sp:[0,.7,.15]}),
body:M(.74,.38,12,14,1.2,1,{rh:[-1.45,.4,-.35],rk:[.15,0,0],sp:[-.15,.8,.3]}),
head:M(.9,.46,21,19,1.25,0,{rh:[-2.35,.3,-.4],rk:[.1,0,0],sp:[-.45,.7,.35],lk:[.15,0,0]}),
teep:M(.68,.34,8,11,1.3,1,{lh:[-1.55,0,0],lk:[.08,0,0],sp:[-.3,0,0]}),
knee:M(.64,.3,14,13,.75,1,{rh:[-1.8,0,0],rk:[2.1,0,0],sp:[-.2,.3,0],ls:[-1.5,0,0],rs:[-1.5,0,0]}),
wheel:M(1.15,.66,25,26,1.3,0,{rh:[-.3,0,-1.9],rk:[.1,0,0],sp:[0,0,.6]},1)};
const e=new T.Euler(),q=new T.Quaternion();
export function pose(f,s,time,dt){
 const m=MOVES[s.mv];let w=0,p={};
 if(m){p=m.p;if(s.t<m.h){const u=s.t/m.h;w=u<.4?-.22*Math.sin(u/.4*1.57):-.22+1.22*((u-.4)/.6)**2}else w=Math.max(0,1-(s.t-m.h)/(m.d-m.h))**1.5}
 if(s.block){p={ls:[-1.15,0,-.1],le:[-2.2,0,0],rs:[-1.15,0,.1],re:[-2.2,0,0],hd:[.3,0,0]};w=1}
 if(s.slip>0){p={sp:[.45,0,.5],lk:[.9,0,0],rk:[.8,0,0]};w=1}
 if(s.stun>0){p={sp:[-.2,0,Math.sin(time*9)*.25],hd:[-.4,0,0],ls:[-.3,0,.3],rs:[-.3,0,-.3],le:[-1,0,0],re:[-1,0,0]};w=1}
 const k=1-Math.exp(-dt*28);
 for(const n in G){const g=G[n],t=p[n]||g;e.set(...g.map((v,i)=>v+(t[i]-v)*w));if(n==='sp')e.x+=Math.sin(time*3)*.02;f.j[n].quaternion.slerp(q.setFromEuler(e),k)}
 f.body.rotation.x+=((s.down>0?-1.5:0)-f.body.rotation.x)*k*.4;
 f.body.position.y+=((s.down>0?.14:0)-f.body.position.y)*k*.4;
 f.body.rotation.y=m&&m.yaw?Math.min(1,s.t/m.h)*Math.PI*2:0;
 f.hips.position.y=.93+Math.sin(time*5)*.012-(s.slip>0?.12:0);
}
