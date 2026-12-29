const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d');
const FORMATS={'TikTok':[1080,1920],'Instagram Reels':[1080,1920],'Instagram Square':[1080,1080],'Instagram Portrait':[1080,1350],'YouTube Thumbnail':[1280,720],'Facebook Post':[1200,630],'Facebook Stories':[1080,1920]};
const PAL={'Void violet':['#02030a','#2b1760','#1c5a8a','#d8b46a'],'Abyssal teal':['#010807','#06403f','#2a7a5c','#bfe8c8'],'Dying ember':['#0a0202','#5a1020','#b0461c','#ffd28a'],'Midnight gold':['#02040c','#0d2050','#6b4a18','#ffe3a0'],'Pale signal':['#030305','#262a3a','#59627a','#e8f0ff']};
// name: [subject, palette, nebula, stars, fog]
const PRE={'Cosmic Horror':['eye','Abyssal teal',70,35,60],'Deep Galactic':['galaxy','Void violet',60,80,25],'Supernova':['nova','Dying ember',75,55,30],'Black Hole':['hole','Midnight gold',40,65,20],'Celestial Awakening':['nova','Midnight gold',55,60,45],'Existential Void':['void','Pale signal',20,20,35],'Ancient Universe':['ruins','Midnight gold',50,50,55],'Interstellar Dreamscape':['planet','Void violet',65,60,40],'Apocalyptic Nebula':['planet','Dying ember',90,40,55],'Dark Matter':['web','Pale signal',45,45,30]};
const SL={light:['Lighting intensity',60],fog:['Atmospheric density',40],stars:['Star density',50],neb:['Nebula intensity',60],contrast:['Contrast',55],dof:['Depth of field',40],cine:['Cinematic lighting',60],parts:['Particle effects',30],grav:['Gravitational distortion',35]};
let variation=0,db,openKey;

for(const[id,o]of[['preset',PRE],['palette',PAL],['format',FORMATS]])for(const k in o)$(id).add(new Option(id=='format'?`${k} (${o[k].join(' × ')})`:k,k));
for(const k in SL)$('sliders').insertAdjacentHTML('beforeend',`<label>${SL[k][0]}<input type="range" id="${k}" min="0" max="100" value="${SL[k][1]}"></label>`);

function rng(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const rgba=(h,a)=>`rgba(${rgb(h)},${a})`;
function noise(r){const g=Array.from({length:65536},r),at=(x,y)=>g[(y&255)<<8|x&255];
 const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),a=at(i,j),c=at(i,j+1);return a+(at(i+1,j)-a)*s+((c+(at(i+1,j+1)-c)*s)-(a+(at(i+1,j)-a)*s))*t};
 return(x,y)=>{let s=0,a=.5;for(let o=0;o<5;o++){s+=a*n(x,y);x*=2.03;y*=2.03;a*=.5}return s}}
function glow(x,y,rad,color,a){const g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,rgba(color,a));g.addColorStop(1,rgba(color,0));ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)}
function disc(x,y,rad,fill){ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.fillStyle=fill;ctx.fill()}
function line(pts,color,w){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}

function render(){
 const [bw,bh]=FORMATS[$('format').value],k=+$('res').value,W=cv.width=bw*k,H=cv.height=bh*k,U=Math.min(W,H);
 const v=Object.fromEntries(Object.keys(SL).map(n=>[n,$(n).value/100]));
 const r=rng($('text').value+'|'+$('preset').value+'|'+variation),type=PRE[$('preset').value][0],P=PAL[$('palette').value];
 const cx=W*(.5+(r()-.5)*.12),cy=H*(.4+(r()-.5)*.08),R=U*(.15+r()*.07);
 const warp=(x,y)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)/R,a=v.grav*1.8/(1+d*d),c=Math.cos(a),s=Math.sin(a);return[cx+dx*c-dy*s,cy+dx*s+dy*c]};

 // nebula, drawn small then scaled up
 const sw=Math.round(bw/4),sh=Math.round(bh/4),small=document.createElement('canvas');small.width=sw;small.height=sh;
 const sx=small.getContext('2d'),img=sx.createImageData(sw,sh),f=noise(r),C=P.map(rgb);
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
  const [px,py]=warp(x*W/sw,y*H/sh),nx=px/U*3,ny=py/U*3,q=f(nx+5,ny+9)*2,
  a=Math.max(0,f(nx+q,ny+q)-.38)*2.6*v.neb,b=Math.max(0,f(nx*1.7-q+20,ny*1.7)-.48)*2.8*v.neb,dust=Math.max(.15,1-Math.max(0,f(nx*2+40,ny*2)-.5)*3),i=(y*sw+x)*4;
  for(let c=0;c<3;c++)img.data[i+c]=(C[0][c]+C[1][c]*a+C[2][c]*b+C[3][c]*a*b*.5)*dust;
  img.data[i+3]=255}
 sx.putImageData(img,0,0);ctx.drawImage(small,0,0,W,H);

 ctx.globalCompositeOperation='screen';
 for(let i=0,n=v.stars*3500;i<n;i++){const [x,y]=warp(r()*W,r()*H),z=r(),s=U/1080*(.4+z**8*3);
  if(z<v.dof*.15)glow(x,y,s*9,P[3],.18);else disc(x,y,s,`rgba(225,232,255,${.25+r()*.7})`);
  if(z>.996)glow(x,y,s*12,P[3],.6)}

 const L=.3+v.light*.7;
 glow(cx,cy,R*3.5,type=='void'?P[2]:P[3],L*.3);
 ctx.globalCompositeOperation='source-over';
 if(type=='nova'){ctx.globalCompositeOperation='screen';
  for(let i=0;i<260;i++){const a=r()*7,l=R*(.6+r()**2*2);line([[cx,cy],[cx+Math.cos(a)*l,cy+Math.sin(a)*l]],rgba(P[r()<.5?3:2],.22*L),U/700)}
  for(let i=0;i<90;i++){const a=r()*7,d=R*(1+r()*.3);glow(cx+Math.cos(a)*d,cy+Math.sin(a)*d,R*.22,P[2],.25)}
  glow(cx,cy,R*.9,P[3],1);glow(cx,cy,R*.35,'#ffffff',L)}
 if(type=='hole'){const tilt=(r()-.5)*.5,ring=(from,to)=>{ctx.globalCompositeOperation='screen';for(let i=0;i<90;i++){const q=R*(1.3+i/55);ctx.beginPath();ctx.ellipse(cx,cy,q,q*.22,tilt,from,to);ctx.strokeStyle=rgba(i<30?'#fff1d0':P[3],(1-i/90)*.3*L);ctx.lineWidth=U/400;ctx.stroke()}ctx.globalCompositeOperation='source-over'};
  ring(Math.PI,Math.PI*2);glow(cx,cy,R*1.7,P[3],L*.8);disc(cx,cy,R,'#000');line(Array.from({length:65},(_,i)=>[cx+Math.cos(i/10)*R*1.04,cy+Math.sin(i/10)*R*1.04]),rgba('#fff1d0',L),U/250);ring(0,Math.PI)}
 if(type=='planet'){glow(cx,cy,R*1.6,P[3],L*.6);const g=ctx.createRadialGradient(cx-R*.7,cy-R*.7,R*.1,cx,cy,R*1.3);g.addColorStop(0,P[2]);g.addColorStop(.6,P[1]);g.addColorStop(1,'#000');disc(cx,cy,R,g);
  ctx.save();ctx.clip();for(let i=0;i<140;i++)glow(cx+(r()-.5)*R*2,cy+(r()-.5)*R*2,R*(.05+r()*.2),'#000000',.35);ctx.restore()}
 if(type=='eye'){for(let t=0;t<16;t++){let a=t/16*7+r(),x=cx,y=cy;for(let i=0,w=R*.22;i<60;i++){a+=(r()-.5)*.5;const nx=x+Math.cos(a)*R*.05,ny=y+Math.sin(a)*R*.05;ctx.lineCap='round';line([[x,y],[nx,ny]],'#010304',w);x=nx;y=ny;w*=.95}}
  glow(cx,cy,R*1.2,'#000000',1);ctx.beginPath();ctx.moveTo(cx-R,cy);ctx.quadraticCurveTo(cx,cy-R*.8,cx+R,cy);ctx.quadraticCurveTo(cx,cy+R*.8,cx-R,cy);ctx.fillStyle='#000';ctx.fill();
  ctx.save();ctx.clip();glow(cx,cy,R*.6,P[3],L);disc(cx,cy,R*.3,rgba(P[2],.8));ctx.beginPath();ctx.ellipse(cx,cy,R*.07,R*.38,0,0,7);ctx.fillStyle='#000';ctx.fill();ctx.restore()}
 if(type=='galaxy'){ctx.globalCompositeOperation='screen';const t=r()*3;for(let i=0;i<5000;i++){const d=r()**1.6,a=d*7+(i%3)*2.09+t+(r()-.5)*.8,x=Math.cos(a)*d*R*2.3,y=Math.sin(a)*d*R*1.1;disc(cx+x,cy+y,U/1100*(.5+r()),rgba(d<.3?'#fff4dc':P[3],.55*L))}glow(cx,cy,R*.8,'#fff4dc',L)}
 if(type=='web'){const pts=Array.from({length:70},()=>[r()*W,r()*H]);ctx.globalCompositeOperation='screen';for(const a of pts){for(const b of pts)if(Math.hypot(a[0]-b[0],a[1]-b[1])<U*.24)line([warp(...a),warp(...b)],rgba(P[2],.3*L),U/800);glow(...warp(...a),U*.015,P[3],L)}}
 if(type=='ruins'){glow(cx,cy,R*1.4,P[3],L);disc(cx,cy,R*.75,'#02030a');
  for(let i=0;i<13;i++){const x=W*(i+r()*.6)/13,h=H*(.08+r()*.25),w=U*(.015+r()*.035),base=H*.9;ctx.fillStyle='#010206';ctx.beginPath();ctx.moveTo(x-w,H);ctx.lineTo(x-w*.6,base-h);ctx.lineTo(x,base-h-w*(1+r()*2));ctx.lineTo(x+w*.6,base-h);ctx.lineTo(x+w,H);ctx.fill()}
  ctx.fillRect(0,H*.9,W,H*.1)}
 if(type=='void'){glow(cx,cy,R*1.3,P[2],L*.5);disc(cx,cy,R*.55,'#000');ctx.fillStyle='#000';const y=H*.76;disc(W/2,y,U*.012,'#000');ctx.fillRect(W/2-U*.008,y,U*.016,U*.055)}

 ctx.globalCompositeOperation='screen';
 for(let i=0;i<v.fog*45;i++)glow(r()*W,H*(.5+r()*.55),U*(.15+r()*.3),P[1],.12*v.fog);
 for(let i=0;i<v.parts*350;i++)glow(r()*W,r()*H,U*(.001+r()**4*(.008+v.dof*.03)),P[3],.3+r()*.5);
 glow(cx-W*.35,cy,W*.7,P[3],v.cine*.12);
 if(v.cine>.3)glow(cx,cy,U*.03,'#ffffff',v.cine*.2);
 // contrast
 ctx.globalCompositeOperation=v.contrast>.5?'soft-light':'source-over';
 ctx.globalAlpha=Math.abs(v.contrast-.5)*(v.contrast>.5?2:.7);
 if(v.contrast>.5)ctx.drawImage(cv,0,0);else{ctx.fillStyle='#555a66';ctx.fillRect(0,0,W,H)}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 const vg=ctx.createRadialGradient(W/2,H/2,U*.3,W/2,H/2,Math.hypot(W,H)*.6);vg.addColorStop(0,'transparent');vg.addColorStop(1,`rgba(0,0,0,${.3+v.cine*.6})`);ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if($('overlay').checked)words(W,H,U);
}

// draws only the user's own text, shrinking it until it fits
function words(W,H,U){const text=$('text').value.trim();if(!text)return;let size=U*.052,lines;
 do{ctx.font=`${size}px Georgia,serif`;lines=[];for(const para of text.split('\n')){let l='';for(const ch of para.split(/(\s+)/)){for(const c of ctx.measureText(ch).width>W*.82?[...ch]:[ch]){if(l&&ctx.measureText(l+c).width>W*.82){lines.push(l.trim());l=''}l+=c}}lines.push(l.trim())}size*=.92}while(lines.length*size*1.55>H*.32&&size>U*.008);
 ctx.textAlign='center';ctx.fillStyle='#f4f1ff';ctx.shadowColor='#000';ctx.shadowBlur=U*.02;
 const lh=size*1.5;lines.forEach((l,i)=>ctx.fillText(l,W/2,H*.93-(lines.length-1-i)*lh));ctx.shadowBlur=0}

const say=m=>$('status').textContent=m;
function run(){say('Generating…');setTimeout(()=>{try{render();say('Image ready')}catch(e){say('Could not generate. Choose a smaller resolution.')}},30)}
const blob=(type='image/png')=>new Promise(ok=>cv.toBlob(ok,type,.93));
async function download(type,ext){const b=await blob(type);if(!b)return say('Export failed. Choose a smaller resolution.');const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`cosmic-${Date.now()}.${ext}`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
function show(b,key){openKey=key;URL.revokeObjectURL($('big').src);$('big').src=URL.createObjectURL(b);$('del').hidden=key===undefined;$('dlg').showModal()}
const store=mode=>db.transaction('art',mode).objectStore('art');
function gallery(){const g=$('gallery');g.textContent='';store().openCursor(null,'prev').onsuccess=e=>{const c=e.target.result;if(!c){if(!g.children.length)g.textContent='Saved images appear here.';return}const i=new Image(),key=c.key,b=c.value;i.src=URL.createObjectURL(b);i.alt='Saved artwork';i.onclick=()=>show(b,key);g.append(i);c.continue()}}
try{const q=indexedDB.open('void',1);q.onupgradeneeded=()=>q.result.createObjectStore('art',{autoIncrement:true});q.onsuccess=()=>{db=q.result;gallery()}}catch(e){}

$('gen').onclick=run;
$('vary').onclick=()=>{variation=Date.now();run()};
$('preset').onchange=()=>{const [,pal,neb,stars,fog]=PRE[$('preset').value];$('palette').value=pal;Object.assign($('neb'),{value:neb});$('stars').value=stars;$('fog').value=fog;run()};
for(const id of['palette','format','res','overlay',...Object.keys(SL)])$(id).onchange=run;
$('png').onclick=()=>download('image/png','png');
$('jpg').onclick=()=>download('image/jpeg','jpg');
$('full').onclick=cv.onclick=async()=>show(await blob());
$('save').onclick=async()=>{if(!db)return say('This browser cannot store images. Download instead.');const q=store('readwrite').add(await blob());q.onsuccess=()=>{say('Saved to gallery');gallery()};q.onerror=()=>say('Storage is full. Delete some images.')};
$('del').onclick=()=>{store('readwrite').delete(openKey).onsuccess=gallery;$('dlg').close()};
$('close').onclick=()=>$('dlg').close();
$('preset').onchange();
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
