{
const $=i=>document.getElementById(i),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ===== listino: per cambiare trattamenti e prezzi basta modificare queste righe =====
const LISTINO=[
 ['Viso',[['Pulizia del viso','1 h',50],['Vitamina C','50 min',55],['Massaggio viso','30 min',30],['Laminazione ciglia','1 h',45]]],
 ['Mani e piedi',[['Manicure','40 min',20],['Semipermanente','1 h',30],['Pedicure','50 min',35],['Ricostruzione in gel','2 h',55]]],
 ['Epilazione',[['Sopracciglia','15 min',8],['Braccia','30 min',18],['Inguine','30 min',20],['Gambe intere','50 min',30]]],
 ['Corpo',[['Massaggio rilassante','50 min',45],['Scrub sale e limone','40 min',40],['Massaggio drenante','1 h',55],['Schiena e spalle','25 min',28]]]];
const APERTO=[2,3,4,5,6],FESTE=['1-1','6-1','25-4','1-5','2-6','15-8','1-11','8-12','25-12','26-12'];
const scelti=new Map,S={giorno:0,momento:0};
$('mensola').innerHTML=LISTINO.map(([n,v],i)=>`<article aria-label="${n}"><div class="foto" style="background-position-x:${i/3*100}%"></div><div class="lista"><h3>${n}</h3>${v.map(([t,d,p],k)=>`<button type="button" class="voce" aria-pressed="false" data-k="${i}-${k}"><span><b>${t}</b><small>${d}</small></span><span>${p} €</span><i></i></button>`).join('')}</div></article>`).join('');
$('schede').innerHTML=LISTINO.map(([n],i)=>`<button type="button" data-i="${i}" aria-pressed="${!i}">${n.split(' ')[0]}</button>`).join('');
const men=$('mensola'),sch=[...$('schede').children];
$('schede').onclick=e=>{const b=e.target.closest('button');if(b)men.scrollTo({left:men.children[b.dataset.i].offsetLeft,behavior:calmo?'auto':'smooth'})};
men.addEventListener('scroll',()=>{const w=men.children[0].offsetWidth,fine=men.scrollLeft+men.clientWidth>=men.scrollWidth-4,q=Math.round(men.scrollLeft/w),n=Math.round(men.clientWidth/w);sch.forEach((b,i)=>b.setAttribute('aria-pressed',i>=q&&i<q+Math.max(1,n)?(n>1&&i>q&&!fine?'false':n>1&&fine&&i===q?'false':'true'):'false'))},{passive:true});
men.onclick=e=>{const b=e.target.closest('.voce');if(!b)return;const k=b.dataset.k,[i,j]=k.split('-');scelti.has(k)?scelti.delete(k):scelti.set(k,LISTINO[i][1][j]);b.setAttribute('aria-pressed',scelti.has(k));disegna()};
// ===== giorni: i prossimi sei di apertura, senza le feste =====
const oggi=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).map(x=>[x.type,+x.value])),GIORNI=[];
for(let d=new Date(oggi.year,oggi.month-1,oggi.day+1);GIORNI.length<6;d.setDate(d.getDate()+1))if(APERTO.includes(d.getDay())&&!FESTE.includes(d.getDate()+'-'+(d.getMonth()+1)))GIORNI.push(new Date(d));
const MOMENTI=[['Mattina','9 – 13'],['Pomeriggio','13 – 17'],['Tardi','17 – 19']];
$('giorni').innerHTML=GIORNI.map((d,i)=>`<button type="button" data-g="${i}" aria-label="${d.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}"><small>${d.toLocaleDateString('it-IT',{weekday:'short'})}</small>${d.getDate()}<small>${d.toLocaleDateString('it-IT',{month:'short'})}</small></button>`).join('');
$('momenti').innerHTML=MOMENTI.map(([a,b],i)=>`<button type="button" data-m="${i}">${a}<small>${b}</small></button>`).join('');
$('modulo').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g)S.giorno=+b.dataset.g;else S.momento=+b.dataset.m;disegna()};$('modulo').onsubmit=e=>e.preventDefault();$('nome').oninput=()=>disegna();
let vistoPrenota=false;
const disegna=()=>{const V=[...scelti.values()],tot=V.reduce((a,v)=>a+v[2],0),n=V.length,sab=GIORNI[S.giorno].getDay()===6;if(sab&&S.momento===2)S.momento=1;
 for(const b of $('giorni').children)b.setAttribute('aria-pressed',+b.dataset.g===S.giorno);for(const b of $('momenti').children){b.setAttribute('aria-pressed',+b.dataset.m===S.momento);if(b.dataset.m==='2')b.style.visibility=sab?'hidden':'';if(b.dataset.m==='1')b.lastChild.textContent=sab?'13 – 16':'13 – 17'}
 const s=$('scelti');s.textContent='';if(n){const b=document.createElement('b');b.textContent=V.map(v=>v[0]).join(', ')+'. ';s.append(b,`Totale ${tot} €`)}else{s.append('Non hai ancora scelto un trattamento. ');const a=document.createElement('a');a.href='#trattamenti';a.textContent='Guarda il listino';s.append(a,' oppure scrivici e ti consigliamo noi.')}
 $('conto').textContent=n===1?`1 trattamento, ${tot} €`:`${n} trattamenti, ${tot} €`;$('barra').hidden=!n||vistoPrenota;document.body.classList.toggle('conbarra',!$('barra').hidden);
 const q=GIORNI[S.giorno].toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}),nome=$('nome').value.trim(),
  t=`Ciao Limonaia!${nome?` Sono ${nome}.`:''} Vorrei un appuntamento${n?' per:\n'+V.map(v=>'- '+v[0]).join('\n')+`\nTotale ${tot} €`:', mi consigliate voi il trattamento?'}\nQuando: ${q}, ${['di mattina','di pomeriggio','dopo le 17'][S.momento]}`;
 $('wa').href='https://wa.me/?text='+encodeURIComponent(t);$('mail').href='mailto:?subject='+encodeURIComponent('Richiesta di appuntamento')+'&body='+encodeURIComponent(t)};
new IntersectionObserver(e=>{vistoPrenota=e[0].isIntersecting;disegna()},{rootMargin:'0px 0px -35% 0px'}).observe($('prenota'));
// ===== menu =====
const ap=$('apri'),nav=$('menu'),chiudi=v=>{nav.classList.toggle('su',v);ap.setAttribute('aria-expanded',v);ap.lastElementChild.textContent=v?'Chiudi':'Menu'};
ap.onclick=()=>chiudi(!nav.classList.contains('su'));nav.onclick=e=>{if(e.target.closest('a'))chiudi(false)};addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('su')){chiudi(false);ap.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('header'))chiudi(false)});
// ===== maioliche: un'onda quando la fascia entra nello schermo =====
for(const f of document.querySelectorAll('.fascia')){f.innerHTML=Array.from({length:Math.ceil(Math.min(screen.width*1.2,3400)/84)+1},(_,k)=>`<i style="--k:${k}"></i>`).join('');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){f.classList.add('va');o.disconnect()}},{threshold:.9}).observe(f)}
// ===== la luce: due foto vere, al sole e all'ombra, unite dalla sagoma mossa delle foglie =====
const muro=$('muro'),tela=$('luce');let gl=null,spento=false;
const luce=async()=>{if(calmo||!(gl=tela.getContext('webgl',{alpha:false,antialias:false})))return;
 const alto=/nicchia-t/.test(muro.currentSrc),carica=u=>new Promise((k,z)=>{const m=new Image;m.onload=()=>k(m);m.onerror=z;m.src=u}),
  IM=await Promise.all([carica(muro.currentSrc),carica(`img/nicchia${alto?'-t':''}-ombra.webp`),carica('img/foglie.png')]);
 const sh=(t,c)=>{const q=gl.createShader(t);gl.shaderSource(q,c);gl.compileShader(q);gl.attachShader(pr,q)},pr=gl.createProgram();
 sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}');
 sh(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D a,b,f;uniform vec4 c;uniform vec2 d;uniform float t,q,y;
void main(){vec2 u=c.xy+v*c.zw,p=v*d;
vec2 o=vec2(sin(t*.55)+.45*sin(t*1.27+1.),.55*sin(t*.43+2.)+.25*sin(t*1.6))*.017,w=vec2(sin(p.y*9.+t*1.9),sin(p.x*8.+t*1.6))*.0032;
float l=texture2D(f,p+o+w+vec2(0.,y*.10)).r*mix(1.,texture2D(f,p*.8+o*1.7+w+vec2(.37,.2+y*.16)).g,.75);
gl_FragColor=vec4(mix(texture2D(b,u).rgb,texture2D(a,u).rgb,mix(1.,l,q)),1.);}`);
 gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 IM.forEach((m,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);const r=i===2?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const[k,x]of[[gl.TEXTURE_WRAP_S,r],[gl.TEXTURE_WRAP_T,r],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x)});
 const U=n=>gl.getUniformLocation(pr,n),u={c:U('c'),d:U('d'),t:U('t'),q:U('q'),y:U('y')};gl.uniform1i(U('a'),0);gl.uniform1i(U('b'),1);gl.uniform1i(U('f'),2);
 const misura=()=>{const W=muro.clientWidth,H=muro.clientHeight,px=Math.min(devicePixelRatio||1,2,2400/W),iw=IM[0].width,ih=IM[0].height,k=Math.max(W/iw,H/ih),[ox,oy]=getComputedStyle(muro).objectPosition.split(' ').map(parseFloat),z=W/(iw*k),e=H/(ih*k);tela.width=Math.round(W*px);tela.height=Math.round(H*px);gl.viewport(0,0,tela.width,tela.height);gl.uniform4f(u.c,(1-z)*ox/100,(1-e)*oy/100,z,e);const f=W>900?900:640;gl.uniform2f(u.d,W/f,H/f)};
 let vista=true,t0=0,ult=0,perso=false;misura();new ResizeObserver(misura).observe(muro);new IntersectionObserver(e=>{vista=e[0].isIntersecting}).observe(tela);tela.addEventListener('webglcontextlost',()=>{perso=true;tela.style.opacity=0});
 const giro=t=>{if(perso||spento)return;requestAnimationFrame(giro);if(!vista||t-ult<30)return;ult=t;t0||=t;const q=Math.min(1,(t-t0)/2600);gl.uniform1f(u.t,t/1000);gl.uniform1f(u.q,q*q*(3-2*q)*.94);gl.uniform1f(u.y,scrollY/innerHeight);gl.drawArrays(gl.TRIANGLES,0,3);tela.style.opacity=1};requestAnimationFrame(giro)};
matchMedia('(max-aspect-ratio:1/1)').addEventListener('change',()=>{spento=true;tela.style.display='none'});
disegna();if(muro.complete)luce().catch(()=>{});else muro.addEventListener('load',()=>luce().catch(()=>{}),{once:true});
}
