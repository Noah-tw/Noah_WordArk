
/* Noah's WordArk • standalone character animation library • flat edition 2 */
(function (global) {
'use strict';
const PI=Math.PI, sin=Math.sin, cos=Math.cos, TAU=2*PI, min=Math.min, max=Math.max;
const sat=a=>min(1,max(0,a)), ease=a=>(a=sat(a),a*a*(3-2*a));
const ramp=(t,a,b)=>ease((t-a)/(b-a));
const pulse=(t,a,b,c)=>ramp(t,a,b)-ramp(t,b,c);
const hold=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
const arc=(t,a,b)=>{const u=sat((t-a)/(b-a)); return 4*u*(1-u)};
const curve=(t,...k)=>{for(let n=2;n<k.length;n+=2) if(t<=k[n])return k[n-1]+(k[n+1]-k[n-1])*ramp(t,k[n-2],k[n]);return k[k.length-1]};
const blink=(t,a)=>pulse(t,a-.055,a,a+.095);
const paint=c=>c==='none'?c:'#'+(c[0]==='@'?flatInk[c.slice(1)]:c);
const G=(id,s,attr='')=>`<g id="${id}" ${attr}>${s}</g>`;
const at=(x,y,s,xs=1,ys=xs,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${xs} ${ys})">${s}</g>`;
const P=(d,c,op=1)=>`<path d="${d}" fill="${paint(c)}" opacity="${op}"/>`;
const rimPath=(d,fill,stroke,w)=>`<path d="${d}" fill="${paint(fill)}" stroke="${paint(stroke)}" stroke-linejoin="round" stroke-width="${w}"/>`;
const L=(d,w,c,op=1)=>`<path d="${d}" stroke="${paint(c)}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${w}" fill="none" opacity="${op}"/>`;
const E=(x,y,rx,ry,c,op=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint(c)}" opacity="${op}"/>`;
const C=(x,y,r,c,op)=>E(x,y,r,r,c,op);
const R=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${paint(c)}"/>`;
const outline='26202a', ink='211d21', gold='ffb525';
const star=(x,y,w,c='ffb51a')=>at(x,y,P('M0 -1C.13 -.29 .28 -.18 .96 0Q.18 .16 0 1Q-.17 .19 -.96 0Q-.16 -.21 0 -1',c),w);
const spray=(name,x,y,n=7)=>Array.from({length:n},(_,i)=>at(x,y,G(name+i,(i%2?C(0,0,3,i===3?'f67850':'ffb22a'):star(0,0,10,i%3?'ffac19':'ffd344'))))).join('');
function burst(h,name,t,a,d,r=68,n=7){
 for(let j=0;j<n;j++){let q=sat((t-a-j%3*.042)/d),ph=PI*(1.09+.82*j/(n-1)),k=1-(1-q)*(1-q),z=r*k*(j%2?.8:1);
 h.move(name+j,z*cos(ph),z*sin(ph)+q*q*17,j*30+q*120,0,0,sin(PI*q)**.65)}
}
const shadow=(r=70)=>G('ground',E(160,259,r,5.7,'504943',.15));
const ground=(h,lift,x=0)=>{h.move('ground',x,0,0,160,258,1-.0027*lift,1-.003*lift);h.show('ground',1-lift*.007)};
const boot=(c='382722',s='211b21')=>P('M-8 -19L7 -19L7 -5Q7 1 1 1L-10 1C-17 1 -16 -8 -9 -9Z',c)+L('M-12 -1L5 -1',3.3,s);
const leaf=(c='35934a',b='21773b')=>P('M0 0Q-1 -28 35 -22Q32 5 0 0',c)+L('M0 0L18 -12',1.4,b);
function parseArt(str,tr){return `<g transform="${tr}">`+str.slice(str.indexOf('>')+1,str.lastIndexOf('</svg>'))+'</g>'}
const cards=[];
const register=(id,lang,name,tone,labels,build,draw)=>cards.push({id,lang,name,tone,labels:[...labels,clipNames[id],...(id==='mime'?['Muscle mix-up']:[])],build,draw});
const modes=['idle','hello','cheer','signature','encore','reaction','flex'];
let serial=0;
function create(host,id) {
 const item=cards.find(a=>a.id===id); if(!item) throw Error('No character named '+id);
 const pref='wa'+(++serial)+'-';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 320 284');svg.setAttribute('role','img');svg.setAttribute('aria-label',item.name);
 svg.style.cssText='width:100%;height:100%;overflow:visible;display:block';
 svg.innerHTML=item.build().replace(/url\(#([^)]+)\)/g,'url(#'+pref+'$1)');
 // Stable per-instance fragment ids. Part names stay local to each rig.
 const nodes={};svg.querySelectorAll('[id]').forEach(n=>{nodes[n.id]=n; if(['linearGradient','radialGradient','clipPath','mask','filter','pattern'].includes(n.localName))n.id=pref+n.id;});
 host.appendChild(svg);
 const h={svg,nodes,move(id,x=0,y=0,r=0,cx=0,cy=0,sx=1,sy=sx){
   nodes[id].setAttribute('transform',`translate(${x+cx} ${y+cy}) rotate(${r}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`)
 },show(id,v){nodes[id].setAttribute('opacity',sat(v))},path(id,d){nodes[id].firstElementChild.setAttribute('d',d)}};
 if(id==='mime'){initMime(h);mountFlex(h)}
 function seek(m,time){
  const i=typeof m==='string'?modes.indexOf(m):m;
  if(!Number.isInteger(i)||i<0||i>(id==='mime'?6:5)||!Number.isFinite(time))throw Error('Invalid clip or time');
  item.draw(h,i,min(3.2,max(0,time)));
 }
 seek(0,0);
 return {svg,seek,destroy(){svg.remove()}};
}

// Flat shapes, hand-set poses. Turns use separate foreshortening of the two eyes,
// features projected at different depths, and articulated brows, ears and jaw.
const abs=Math.abs;
const mix=(a,b,v)=>a+(b-a)*v;
function pairEyes(iris='252625',lid='252625'){
 return [0,1].map(i=>G('socket'+i,
 G('eye'+i,G('sclera'+i,P('M0 0','fff'))+G('iris'+i,P('M0 0',iris)))+
 G('happy'+i,L('M-7 1Q0 -6 7 1',3.6,lid))+
 G('brow'+i,L('M0 0',3.8,lid)))).join('');
}
function glance(h,q){
 const {x,y,gap,w,r,yaw=0,aim=0,up=0,blink=0,wink=0,raise=0,lid=0,brow=0,surprise=0,smile=0,down=0}=q;
 for(let i=0;i<2;i++){
  const dir=i?1:-1,far=max(0,yaw*dir),near=max(0,-yaw*dir),shut=max(blink,i?wink:0),op=max(.06,1-shut);
  const wide=w*(1+.045*near-.33*far), height=r*(1+.13*surprise);
  const cx=x+dir*.5*gap*(1-.26*yaw*yaw);
  const s=sat(lid*(1-surprise)), top=-height*(1-.74*s);
  const def=`M${-wide} 0 C${-wide} ${top*(1.39-.4*s)} ${wide} ${top*(1.39-.4*s)} ${wide} 0 C${wide} ${1.33*height} ${-wide} ${1.33*height} ${-wide} 0Z`;
  const rx=wide*.445, ry=height*(.675-.25*s);
  const px=wide*.395*aim, py=mix(.03,.19,s)*height-height*up*(.224-.155*s);
  h.path('sclera'+i,def);
  h.path('iris'+i,`M${px-rx} ${py} c0 ${-ry*1.35} ${rx*2} ${-ry*1.35} ${rx*2} 0 c0 ${ry*1.35} ${-rx*2} ${ry*1.35} ${-rx*2} 0Z`);
  h.move('socket'+i,cx,y+.6*dir*yaw);
  h.show('eye'+i,shut<.79?1:0);h.move('eye'+i,0,0,0,0,0,1,op);
  h.show('happy'+i,shut<.79?0:1);
  h.path('happy'+i,`M${-wide*.74} 1 Q0 ${-r*(.49+smile*.48)} ${wide*.74} 1`);
  const low=top-(.41+.09*s)*height-raise*(i===0?1:.62)+dir*down;
  h.show('brow'+i,brow);
  h.path('brow'+i,`M${-wide*.7} ${low+dir*(.18*s-1.15*surprise)} q${wide*.72} ${-4.6*(1-s)-3.1*surprise} ${wide*1.4} ${-dir*(.31*s-1.94*surprise)}`);
 }
}
function mouthArt(red='45212b'){
 return G('lip',G('grin',L('M-8 0Q0 8 8 -2',3.2,red))+
 G('laugh',P('M-12 -3Q-13 -6 -8 -5Q0 -3 10 -6Q14 -7 12 -3C10 13 -10 13 -12 -3',red)+P('M-7 6Q-1 0 7 5Q1 12 -7 6','f7786d'))+
 G('oh',E(0,0,5.3,6.9,red)));
}
function smileAt(h,x,y,z,joy,oh,angle=0){
 h.move('lip',x,y,angle,0,0,z,z);
 h.show('oh',oh>.56?1:0);h.show('grin',oh<=.56&&joy<=.43?1:0);h.show('laugh',joy>.43&&oh<=.56?1:0);
 h.move('laugh',0,0,0,0,0,.92+.14*joy,.55+.55*joy);
}
// Each reaction has its own target, timing, hold and return.
const clipNames={mime:'Ta-da!',fox:'Knew it',dog:'You called?',chilli:'Olé!',moss:'Double take',camel:'A knowing nod',chef:'Pinched fingers',tanuki:'Peekaboo'};
function cue(t,side=1) {
 const watch=hold(t,.13,.27,1.03,1.24), turn=curve(t,.23,0,.55,1,.72,.86,1.05,.86,1.39,-.11,1.68,0);
 const joy=hold(t,1.16,1.46,2.13,2.52),beat=pulse(t,1.1,1.34,1.65)+.56*pulse(t,1.76,1.93,2.22);
 return {watch,turn:side*turn,aim:side*watch,joy,beat};
}
function observe(t,rest,first,second,back=2.25){
 return curve(t,.29,rest,.69,first,1.14,first,1.66,second,back,second,2.89,rest);
}
const flatInk={
 fur:'2a292c',tan:'c77532',collar:'ed483a',ballShade:'a6ce37',
 rock:'99948c',cap:'72a340',chestnut:'ae632c',mask:'4e271d',rice:'ffd494',
 pepper:'e93425',stalk:'428844',pepBoot:'e57726',skin:'ffbf81',hair:'272623',
 sand:'eca64b',honey:'ffc56d'
};

/* Original WordArk V41 Fox and Mime vector art.
 * The Mime limb, face & shadow interpolation below comes from V41.
 * Animation-only excerpt, with a seekable time parameter for playback.
 * No engine, game initialization, DOM hooks or persistence.
 */
const foxArt = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 99 225\" width=\"99\" height=\"225\" id=\"fox\" class=\"mascot-svg\">\n  <defs>\n    <clipPath id=\"sleeve-cloth-left-clip\" clipPathUnits=\"userSpaceOnUse\">\n      <path d=\"M38.8 129.0\n               C31.7 129.7 25.2 135.1 21.9 143.1\n               C19.6 148.8 20.4 154.3 24.7 157.2\n               C28.6 159.7 33.7 157.0 35.5 152.0\n               L42.0 137.0 Z\"/>\n      <path d=\"M37.3 131.1\n               C31.6 132.0 26.2 136.7 23.3 143.4\n               C21.2 148.1 21.7 152.4 24.8 154.3\n               C28.1 156.3 31.7 154.3 33.2 150.6\n               C34.2 147.4 33.2 144.3 31.5 142.1\n               C33.3 139.7 36.4 137.7 39.5 137.0 Z\"/>\n      <ellipse cx=\"25.5\" cy=\"150.4\" rx=\"5.9\" ry=\"5.4\"\n               transform=\"rotate(-9 25.5 150.4)\"/>\n    </clipPath>\n    <clipPath id=\"sleeve-cloth-right-clip\" clipPathUnits=\"userSpaceOnUse\">\n      <path d=\"M68.2 129.0\n               C75.3 129.7 81.8 135.1 85.1 143.1\n               C87.4 148.8 86.6 154.3 82.3 157.2\n               C78.4 159.7 73.3 157.0 71.5 152.0\n               L65.0 137.0 Z\"/>\n      <path d=\"M69.7 131.1\n               C75.4 132.0 80.8 136.7 83.7 143.4\n               C85.8 148.1 85.3 152.4 82.2 154.3\n               C78.9 156.3 75.3 154.3 73.8 150.6\n               C72.8 147.4 73.8 144.3 75.5 142.1\n               C73.7 139.7 70.6 137.7 67.5 137.0 Z\"/>\n      <ellipse cx=\"81.5\" cy=\"150.4\" rx=\"5.9\" ry=\"5.4\"\n               transform=\"rotate(9 81.5 150.4)\"/>\n    </clipPath>\n  </defs>\n\n  <g id=\"ground-shadow\">\n    <ellipse cx=\"53.5\" cy=\"201.5\" rx=\"44.5\" ry=\"4.6\" fill=\"#D9D4CD\" opacity=\"0.82\"/>\n    <ellipse cx=\"53.5\" cy=\"200.7\" rx=\"31.5\" ry=\"2.6\" fill=\"#A9A6A2\" opacity=\"0.28\"/>\n  </g>\n\n  <g id=\"fox-full-character-rig-v24\">\n    <g id=\"body-complete\">\n    <g id=\"lower-body\">\n      <g id=\"pants-underlap\" fill=\"#323235\">\n        <path d=\"M32.7 168.8\n                 C42.2 167.8 64.2 167.8 74.4 168.8\n                 L74.5 181.8\n                 C69.0 184.0 61.8 184.1 54.1 181.1\n                 C47.1 184.2 39.0 184.0 32.8 181.5 Z\"/>\n      </g>\n      <g id=\"leg-left\" fill=\"#323235\">\n        <path d=\"M33.0 174.0\n                 C38.0 172.8 46.2 172.8 52.8 174.1\n                 L52.2 191.9\n                 C47.5 193.4 39.2 193.4 33.4 191.5 Z\"/>\n        <path d=\"M34.0 175.0 L38.0 175.0 L37.7 190.2\n                 C36.6 191.0 35.6 191.0 34.4 190.4 Z\"\n              fill=\"#4A4A4D\" opacity=\"0.48\"/>\n      </g>\n      <g id=\"leg-right\" fill=\"#323235\">\n        <path d=\"M54.7 174.0\n                 C61.2 172.8 69.1 172.8 74.1 174.0\n                 L73.8 191.4\n                 C68.4 193.4 60.2 193.4 55.2 191.8 Z\"/>\n        <path d=\"M70.8 175.0 L73.8 175.0 L73.5 190.2\n                 C72.5 191.1 71.6 191.1 70.7 190.4 Z\"\n              fill=\"#171719\" opacity=\"0.46\"/>\n      </g>\n      <g id=\"boot-left\" fill=\"#232325\">\n        <path d=\"M33.4 186.5\n                 C37.8 185.3 45.4 185.3 49.5 187.0\n                 C50.7 189.0 52.8 190.3 54.2 192.3\n                 C56.1 195.0 55.4 198.8 52.4 200.4\n                 C47.7 202.6 34.2 202.8 28.9 201.1\n                 C25.6 200.0 25.3 196.0 27.2 193.1\n                 C28.8 190.6 31.1 188.5 33.4 186.5 Z\"/>\n        <path d=\"M28.6 198.0 C34.6 199.5 47.5 199.4 53.0 197.8\n                 C52.2 200.4 48.2 201.3 41.3 201.5\n                 C34.2 201.5 29.4 200.8 28.6 198.0 Z\"\n              fill=\"#09090A\" opacity=\"0.46\"/>\n      </g>\n      <g id=\"boot-right\" fill=\"#232325\">\n        <path d=\"M58.8 186.7\n                 C63.2 185.3 70.7 185.3 74.6 187.0\n                 C76.0 189.0 78.8 190.2 80.4 192.4\n                 C82.5 195.1 82.1 199.0 79.0 200.6\n                 C74.3 202.7 61.1 202.8 56.7 201.1\n                 C53.7 199.8 53.1 196.1 54.8 193.0\n                 C55.9 190.7 57.4 188.6 58.8 186.7 Z\"/>\n        <path d=\"M56.2 198.0 C62.5 199.5 75.3 199.4 80.1 197.9\n                 C79.5 200.4 75.4 201.4 68.5 201.5\n                 C61.7 201.5 57.1 200.8 56.2 198.0 Z\"\n              fill=\"#09090A\" opacity=\"0.46\"/>\n      </g>\n    </g>\n\n    <g id=\"upper-body\">\n    <g id=\"torso-and-arms\">\n      <!-- V24: the brown opening is a fixed part of the orange sleeve, not an\n           independent animated shade. It moves with the sleeve and is revealed\n           only by the sleeve clip and the paw/forearm overlap in front of it. -->\n      <g id=\"arm-left\">\n        <path id=\"arm-left-shoulder-underlap\" fill=\"#f27920\"\n              d=\"M38.8 129.0\n                 C31.7 129.7 25.2 135.1 21.9 143.1\n                 C19.6 148.8 20.4 154.3 24.7 157.2\n                 C28.6 159.7 33.7 157.0 35.5 152.0\n                 L42.0 137.0 Z\"/>\n        <g id=\"upper-arm-left\">\n          <path id=\"upper-arm-left-shape\" fill=\"#f27920\"\n                d=\"M37.3 131.1\n                   C31.6 132.0 26.2 136.7 23.3 143.4\n                   C21.2 148.1 21.7 152.4 24.8 154.3\n                   C28.1 156.3 31.7 154.3 33.2 150.6\n                   C34.2 147.4 33.2 144.3 31.5 142.1\n                   C33.3 139.7 36.4 137.7 39.5 137.0 Z\"/>\n          <ellipse cx=\"25.5\" cy=\"150.4\" rx=\"5.9\" ry=\"5.4\"\n                   fill=\"#E96512\" opacity=\"0.96\"\n                   transform=\"rotate(-9 25.5 150.4)\"/>\n          <g id=\"sleeve-opening-left-clip\"\n             clip-path=\"url(#sleeve-cloth-left-clip)\">\n            <g id=\"sleeve-opening-left\"\n               transform=\"translate(25.5 145.3) scale(1.55 3.2) translate(-25.5 -145.3)\">\n              <ellipse id=\"sleeve-opening-left-rim\"\n                       cx=\"25.5\" cy=\"149.2\" rx=\"6.6\" ry=\"3.9\"\n                       fill=\"#B7460D\" opacity=\"1\"\n                       transform=\"rotate(-9 25.5 149.2)\"/>\n              <ellipse id=\"sleeve-opening-left-shadow\"\n                       cx=\"25.5\" cy=\"149.1\" rx=\"5.7\" ry=\"3.0\"\n                       fill=\"#6F2609\" opacity=\"0.98\"\n                       transform=\"rotate(-9 25.5 149.1)\"/>\n            </g>\n          </g>\n        </g>\n        <g id=\"forearm-left\">\n          <ellipse id=\"forearm-left-underlap\"\n                   cx=\"25.8\" cy=\"153.0\" rx=\"4.3\" ry=\"7.2\"\n                   fill=\"#F7A65E\"/>\n          <g id=\"hand-left\">\n            <path id=\"hand-left-shape\" fill=\"#ffae66\"\n                  d=\"M23.7 146.8\n                     C21.0 149.8 20.0 154.7 20.7 159.4\n                     C21.5 164.3 23.4 168.3 26.2 169.7\n                     C28.6 170.9 31.1 169.5 31.8 166.7\n                     C32.4 163.6 31.7 159.4 30.6 155.8\n                     C29.5 152.0 28.1 148.7 26.4 146.9\n                     C25.5 146.4 24.5 146.4 23.7 146.8 Z\"/>\n          </g>\n        </g>\n      </g>\n\n      <g id=\"arm-right\">\n        <path id=\"arm-right-shoulder-underlap\" fill=\"#f27920\"\n              d=\"M68.2 129.0\n                 C75.3 129.7 81.8 135.1 85.1 143.1\n                 C87.4 148.8 86.6 154.3 82.3 157.2\n                 C78.4 159.7 73.3 157.0 71.5 152.0\n                 L65.0 137.0 Z\"/>\n        <g id=\"upper-arm-right\">\n          <path id=\"upper-arm-right-shape\" fill=\"#f27920\"\n                d=\"M69.7 131.1\n                   C75.4 132.0 80.8 136.7 83.7 143.4\n                   C85.8 148.1 85.3 152.4 82.2 154.3\n                   C78.9 156.3 75.3 154.3 73.8 150.6\n                   C72.8 147.4 73.8 144.3 75.5 142.1\n                   C73.7 139.7 70.6 137.7 67.5 137.0 Z\"/>\n          <ellipse cx=\"81.5\" cy=\"150.4\" rx=\"5.9\" ry=\"5.4\"\n                   fill=\"#D95D10\" opacity=\"0.96\"\n                   transform=\"rotate(9 81.5 150.4)\"/>\n          <g id=\"sleeve-opening-right-clip\"\n             clip-path=\"url(#sleeve-cloth-right-clip)\">\n            <g id=\"sleeve-opening-right\"\n               transform=\"translate(81.5 145.3) scale(1.55 3.2) translate(-81.5 -145.3)\">\n              <ellipse id=\"sleeve-opening-right-rim\"\n                       cx=\"81.5\" cy=\"149.2\" rx=\"6.6\" ry=\"3.9\"\n                       fill=\"#A93E0C\" opacity=\"1\"\n                       transform=\"rotate(9 81.5 149.2)\"/>\n              <ellipse id=\"sleeve-opening-right-shadow\"\n                       cx=\"81.5\" cy=\"149.1\" rx=\"5.7\" ry=\"3.0\"\n                       fill=\"#642207\" opacity=\"0.98\"\n                       transform=\"rotate(9 81.5 149.1)\"/>\n            </g>\n          </g>\n        </g>\n        <g id=\"forearm-right\">\n          <ellipse id=\"forearm-right-underlap\"\n                   cx=\"81.2\" cy=\"153.0\" rx=\"4.3\" ry=\"7.2\"\n                   fill=\"#F7A65E\"/>\n          <g id=\"hand-right\">\n            <path id=\"hand-right-shape\" fill=\"#ffae66\"\n                  d=\"M83.3 146.8\n                     C86.0 149.8 87.0 154.7 86.3 159.4\n                     C85.5 164.3 83.6 168.3 80.8 169.7\n                     C78.4 170.9 75.9 169.5 75.2 166.7\n                     C74.6 163.6 75.3 159.4 76.4 155.8\n                     C77.5 152.0 78.9 148.7 80.6 146.9\n                     C81.5 146.4 82.5 146.4 83.3 146.8 Z\"/>\n          </g>\n        </g>\n      </g>\n\n      <g id=\"shirt-body\" fill=\"#f27920\">\n        <path id=\"shirt-underlap\"\n              d=\"M34.0 126.8\n                 C43.3 123.8 63.3 123.8 72.8 127.0\n                 C77.4 137.4 78.0 153.6 76.0 171.7\n                 C66.2 174.0 42.1 174.1 31.2 171.5\n                 C29.6 153.4 30.0 137.5 34.0 126.8 Z\"/>\n        <path fill=\"#FF8A22\" opacity=\"0.25\"\n              d=\"M35.5 132.0 C38.8 128.7 43.0 127.0 47.0 127.0\n                 L46.0 170.0 C42.2 171.2 38.0 171.2 34.4 170.0\n                 C32.6 154.7 32.9 141.6 35.5 132.0 Z\"/>\n        <path fill=\"#BC4E0D\" opacity=\"0.46\"\n              d=\"M72.0 129.0 C75.7 139.1 76.3 154.5 74.8 170.5\n                 C72.1 171.2 69.7 171.5 67.4 171.3 L68.2 132.0 Z\"/>\n      </g>\n\n      <g id=\"scarf\">\n        <path id=\"scarf-safety-underlap\" fill=\"#126B22\"\n              d=\"M25.0 118.6\n                 C37.1 114.8 67.6 114.5 81.0 118.7\n                 C87.3 121.8 91.4 128.1 93.1 134.6\n                 C90.5 138.2 86.8 140.9 82.3 141.3\n                 L78.4 137.1\n                 C76.0 147.6 73.2 156.1 69.3 163.0\n                 C54.3 154.2 41.0 145.6 28.8 137.5\n                 L24.5 141.5\n                 C19.7 140.2 15.7 138.0 13.0 135.2\n                 C16.0 128.6 19.8 122.9 25.0 118.6 Z\"/>\n        <path id=\"scarf-main\" fill=\"#23823d\"\n              d=\"M26.0 119.6\n                 C36.1 118.0 45.2 121.5 54.8 123.2\n                 C65.0 125.2 74.0 122.8 80.5 119.4\n                 C86.0 122.4 90.1 128.1 92.1 134.0\n                 C89.1 137.7 85.9 139.6 81.4 140.0\n                 L77.8 135.8\n                 C76.3 146.3 73.4 155.2 69.0 161.7\n                 C54.7 153.5 41.3 145.4 29.3 137.0\n                 L24.5 140.3\n                 C20.1 139.5 16.6 137.5 14.1 134.8\n                 C16.8 128.5 20.9 123.2 26.0 119.6 Z\"/>\n        \n        \n      </g>\n    </g>\n    </g>\n    </g>\n\n  <g id=\"head-complete\">\n  <g id=\"fox-head-rig-ready-v11\">\n    <g id=\"ear-left\">\n      <path id=\"ear-left-base\" fill=\"#f27920\" d=\"M20 7.9\n               C21.4 8.0 31.8 17.5 38.7 28.5\n               C45.5 39.3 49.6 50.3 50.8 61.8\n               C44.8 60.0 38.0 60.8 32.0 64.4\n               C27.0 67.5 24.1 70.8 23.0 73.2\n               C19.2 67.7 17.1 58.8 15.8 48.0\n               C14.1 35.1 14.5 20.8 16.1 13.0\n               C17.2 10.0 19.1 8.0 20 7.9 Z\"/>\n      <path id=\"ear-left-tip\" fill=\"#43210F\"\n            d=\"M20 7.9\n               C21.4 8.0 31.8 17.5 38.7 28.5\n               C35.0 29.2 31.8 31.1 29.1 34.1\n               C26.4 25.4 22.3 17.1 16.3 12.5\n               C17.4 9.8 19.2 8.0 20 7.9 Z\"/>\n      \n      <path id=\"ear-left-inner\" fill=\"#fa8665\"\n            d=\"M22.0 22.0\n               C25.8 29.4 29.3 39.1 32.5 50.7\n               C31.5 57.2 28.8 63.5 24.4 68.3\n               C20.8 63.6 18.8 56.0 18.2 47.0\n               C17.7 37.3 18.8 28.1 22.0 22.0 Z\"/>\n      \n    </g>\n    <!-- V24: image-right ear rebuilt as the true reflected mate of the\n         image-left ear. The child transforms preserve the mirror while the\n         parent group remains free for ear animation. -->\n    <g id=\"ear-right\">\n      <path id=\"ear-right-base\" fill=\"#f27920\"\n            transform=\"translate(110 0) scale(-1 1)\"\n            d=\"M20 7.9\n               C21.4 8.0 31.8 17.5 38.7 28.5\n               C45.5 39.3 49.6 50.3 50.8 61.8\n               C44.8 60.0 38.0 60.8 32.0 64.4\n               C27.0 67.5 24.1 70.8 23.0 73.2\n               C19.2 67.7 17.1 58.8 15.8 48.0\n               C14.1 35.1 14.5 20.8 16.1 13.0\n               C17.2 10.0 19.1 8.0 20 7.9 Z\"/>\n      <path id=\"ear-right-tip\" fill=\"#43210F\"\n            transform=\"translate(110 0) scale(-1 1)\"\n            d=\"M20 7.9\n               C21.4 8.0 31.8 17.5 38.7 28.5\n               C35.0 29.2 31.8 31.1 29.1 34.1\n               C26.4 25.4 22.3 17.1 16.3 12.5\n               C17.4 9.8 19.2 8.0 20 7.9 Z\"/>\n      \n      <path id=\"ear-right-inner\" fill=\"#fa8665\"\n            transform=\"translate(110 0) scale(-1 1)\"\n            d=\"M22.0 22.0\n               C25.8 29.4 29.3 39.1 32.5 50.7\n               C31.5 57.2 28.8 63.5 24.4 68.3\n               C20.8 63.6 18.8 56.0 18.2 47.0\n               C17.7 37.3 18.8 28.1 22.0 22.0 Z\"/>\n      \n    </g>\n\n    <!-- A continuous pale silhouette sits behind the orange head and visible muzzle.\n         It closes every raster-reference hole and remains hidden in the neutral pose. -->\n    <g id=\"fur-safety-underlay\" fill=\"#ffe0b4\">\n      <path d=\"M8.0 102.5\n               C15.5 100.7 22.8 100.4 30.5 101.6\n               C39.0 102.2 47.1 103.3 54.3 103.0\n               C61.4 100.0 67.0 98.9 74.6 101.2\n               C84.0 101.1 93.8 100.5 99.1 103.0\n               C102.2 104.4 102.3 107.1 99.1 109.0\n               C102.0 110.3 101.8 112.2 98.0 114.0\n               C94.6 118.4 87.4 121.1 80.0 122.5\n               C71.1 124.5 63.4 126.0 55.2 126.2\n               C46.0 126.0 37.0 124.4 29.2 122.0\n               C23.0 121.4 17.0 118.7 12.5 115.8\n               C8.6 113.4 7.2 111.3 10.7 109.5\n               C6.0 107.8 5.5 105.0 8.0 102.5 Z\"/>\n    </g>\n\n    <g id=\"head-base\" fill=\"#f27920\">\n      <path id=\"head-core\"\n            d=\"M37.0 51.8\n               C45.4 48.0 60.4 47.8 69.5 52.0\n               C81.1 57.0 87.7 66.1 88.2 76.0\n               C89.2 82.1 90.6 86.3 90.9 90.1\n               C91.7 94.0 95.2 95.8 98.4 97.3\n               C101.7 98.8 102.6 101.6 100.3 104.1\n               C98.2 106.4 95.2 107.8 92.5 109.0\n               C92.8 112.0 90.2 114.5 86.0 116.5\n               C77.8 120.0 67.0 122.1 55.1 122.5\n               C43.0 122.3 35.0 120.3 31.5 117.0\n               C30.5 112.0 28.5 106.5 26.5 103.5\n               C20.5 97.6 19.0 93.6 19.5 89.2\n               C20.0 84.2 21.1 80.3 22.0 76.3\n               C22.9 72.7 22.5 70.2 23.3 67.2\n               C25.0 60.3 29.5 55.0 37.0 51.8 Z\"/>\n      <path id=\"cheek-left-flare\"\n            d=\"M21.0 91.0\n               C19.2 94.8 16.2 97.1 12.3 99.0\n               C8.9 100.8 7.2 102.8 8.2 105.0\n               C9.1 107.1 11.8 108.8 14.4 109.4\n               C16.0 110.0 17.6 109.4 17.5 108.4\n               C16.0 107.5 14.8 107.1 14.2 106.7\n               C14.0 106.2 15.2 105.6 18.3 105.0\n               C19.2 104.1 22.0 103.8 24.0 103.6\n               C26.7 103.2 25.5 95.0 21.0 91.0 Z\"/>\n      <path id=\"cheek-right-flare\"\n            d=\"M89.2 91.2\n               C91.4 94.0 96.5 95.8 99.0 97.4\n               C101.7 98.8 102.7 101.4 100.5 104.0\n               C100.3 106.6 98.7 107.7 96.0 108.5\n               C96.2 109.1 99.4 109.8 100.5 111.0\n               C98.3 112.3 95.3 112.8 92.3 112.9\n               C91.5 105.1 90.3 97.8 89.2 91.2 Z\"/>\n      \n    </g>\n    <g id=\"mouth-fur\" fill=\"#ffe0b4\">\n      <path id=\"muzzle-main\"\n            d=\"M25.5 102.8\n               C35.0 102.6 45.7 102.6 54.1 102.8\n               C58.2 102.8 60.6 101.2 63.4 100.4\n               C66.7 99.6 71.1 100.4 74.5 101.8\n               C81.0 102.5 88.5 101.7 94.7 102.4\n               C98.2 102.8 100.6 104.3 100.7 105.6\n               C99.3 106.8 96.4 107.6 93.8 108.3\n               C96.2 109.1 99.4 109.7 100.6 110.9\n               C99.0 112.3 97.0 113.0 95.5 113.2\n               C93.5 116.0 88.5 118.6 81.5 120.5\n               C70.6 122.6 63.2 124.6 55.7 124.9\n               C48.0 124.7 42.0 123.1 35.4 122.0\n               C31.8 121.4 29.0 119.2 31.0 117.0\n               C26.5 115.4 24.8 114.3 24.8 113.5\n               C23.8 112.8 21.8 111.3 21.5 109.5\n               C20.5 107.5 20.8 105.8 23.0 105.0\n               C22.0 104.2 23.5 103.3 25.5 102.8 Z\"/>\n      <path id=\"muzzle-lower-left-tuft\"\n            d=\"M11.0 111.5\n               C13.8 111.3 16.5 112.6 19.2 114.0\n               C21.5 115.4 24.5 116.0 26.0 116.2\n               C27.5 116.5 29.3 116.7 30.5 116.9\n               C29.0 118.7 27.0 120.0 25.0 120.2\n               C21.0 119.2 18.0 117.9 15.5 116.3\n               C12.5 114.5 10.8 112.7 11.0 111.5 Z\"/>\n    </g>\n  </g>\n\n  <g id=\"face-features\"></g></g></g>\n</svg>\n";
const mimeArt = "<svg data-action-isolation-revision=\"idle-pull-dance-wall-locked-to-v21\" data-release=\"base-actions-only-20260814\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 549\" class=\"mascot-svg mascot-rig mascot-svg--fr-b-mime\" data-mascot=\"fr-b-mime\" role=\"img\" aria-hidden=\"true\" focusable=\"false\" preserveAspectRatio=\"xMidYMax meet\">\n<metadata>Base Mime only. Preserved actions: idle, pull-rope play, dance, and invisible wall.</metadata>\n<defs><clipPath id=\"fr-b-mime-face-clip\"><rect x=\"108\" y=\"95\" width=\"104\" height=\"105\" rx=\"31\" /></clipPath></defs>\n<style>.rig-face-play,.rig-mouth-play,.rig-mouth-wall{display:none}.mascot-action-play .rig-mouth-idle{display:none}.mascot-action-play .rig-mouth-play,.mascot-action-wall .rig-mouth-wall{display:inline}.rig-hand-silhouette{fill:#eee9e2;stroke:#c5bdb5;stroke-width:1.1;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}</style>\n<g id=\"fr-b-mime-shadow\" class=\"rig-shadow\" data-center-x=\"160\" data-center-y=\"452\" data-idle-x=\"0.00\" data-idle-y=\"0.00\" data-idle-scale-x=\"1.000\" data-idle-scale-y=\"1.000\" data-idle-opacity=\"0.620\" data-pull-x=\"3.00\" data-pull-y=\"0.00\" data-pull-scale-x=\"1.040\" data-pull-scale-y=\"1.000\" data-pull-opacity=\"0.620\" data-tug-x=\"-8.00\" data-tug-y=\"0.00\" data-tug-scale-x=\"1.100\" data-tug-scale-y=\"1.000\" data-tug-opacity=\"0.660\" data-tugdeep-x=\"-14.00\" data-tugdeep-y=\"0.00\" data-tugdeep-scale-x=\"1.150\" data-tugdeep-scale-y=\"1.000\" data-tugdeep-opacity=\"0.680\" data-danceleft-x=\"-8.00\" data-danceleft-y=\"0.00\" data-danceleft-scale-x=\"0.960\" data-danceleft-scale-y=\"1.000\" data-danceleft-opacity=\"0.600\" data-danceright-x=\"8.00\" data-danceright-y=\"0.00\" data-danceright-scale-x=\"0.960\" data-danceright-scale-y=\"1.000\" data-danceright-opacity=\"0.600\" data-danceopen-x=\"0.00\" data-danceopen-y=\"0.00\" data-danceopen-scale-x=\"1.060\" data-danceopen-scale-y=\"1.000\" data-danceopen-opacity=\"0.580\" data-dancejump-x=\"0.00\" data-dancejump-y=\"1.00\" data-dancejump-scale-x=\"0.720\" data-dancejump-scale-y=\"0.780\" data-dancejump-opacity=\"0.400\" data-wallcontact-x=\"0.00\" data-wallcontact-y=\"0.00\" data-wallcontact-scale-x=\"1.080\" data-wallcontact-scale-y=\"1.000\" data-wallcontact-opacity=\"0.620\" data-wallleanleft-x=\"-18.00\" data-wallleanleft-y=\"0.00\" data-wallleanleft-scale-x=\"1.100\" data-wallleanleft-scale-y=\"1.000\" data-wallleanleft-opacity=\"0.640\" data-walltravelright-x=\"18.00\" data-walltravelright-y=\"0.00\" data-walltravelright-scale-x=\"1.100\" data-walltravelright-scale-y=\"1.000\" data-walltravelright-opacity=\"0.640\" data-walllowleft-x=\"-19.00\" data-walllowleft-y=\"0.00\" data-walllowleft-scale-x=\"1.130\" data-walllowleft-scale-y=\"1.000\" data-walllowleft-opacity=\"0.660\" data-walllowright-x=\"19.00\" data-walllowright-y=\"0.00\" data-walllowright-scale-x=\"1.130\" data-walllowright-scale-y=\"1.000\" data-walllowright-opacity=\"0.660\" transform=\"translate(160 452) scale(1 1) translate(-160 -452)\" opacity=\".620\"><ellipse cx=\"160\" cy=\"452\" rx=\"54\" ry=\"6\" fill=\"#bdbdc1\" /></g>\n<g id=\"fr-b-mime-character-motion\" class=\"rig-character-motion\" data-pivot-x=\"160\" data-pivot-y=\"314\" data-idle-x=\"0.00\" data-idle-y=\"28.00\" data-idle-rotation=\"0.00\" data-pull-x=\"2.00\" data-pull-y=\"28.00\" data-pull-rotation=\"2.50\" data-tug-x=\"-8.00\" data-tug-y=\"31.00\" data-tug-rotation=\"-9.00\" data-tugdeep-x=\"-14.00\" data-tugdeep-y=\"34.00\" data-tugdeep-rotation=\"-13.00\" data-danceleft-x=\"-8.00\" data-danceleft-y=\"26.00\" data-danceleft-rotation=\"-4.00\" data-danceright-x=\"8.00\" data-danceright-y=\"26.00\" data-danceright-rotation=\"4.00\" data-danceopen-x=\"0.00\" data-danceopen-y=\"23.00\" data-danceopen-rotation=\"0.00\" data-dancejump-x=\"0.00\" data-dancejump-y=\"12.00\" data-dancejump-rotation=\"0.00\" data-wallcontact-x=\"0.00\" data-wallcontact-y=\"28.00\" data-wallcontact-rotation=\"0.00\" data-wallleanleft-x=\"-18.00\" data-wallleanleft-y=\"28.00\" data-wallleanleft-rotation=\"-9.50\" data-walltravelright-x=\"18.00\" data-walltravelright-y=\"29.00\" data-walltravelright-rotation=\"7.50\" data-walllowleft-x=\"-8.00\" data-walllowleft-y=\"46.00\" data-walllowleft-rotation=\"-7.50\" data-walllowright-x=\"12.00\" data-walllowright-y=\"47.00\" data-walllowright-rotation=\"6.50\" transform=\"translate(0 28) rotate(0 160 314)\">\n\n<g id=\"fr-b-mime-torso-motion\" class=\"rig-torso-motion\">\n<g id=\"fr-b-mime-leg-left\" class=\"rig-leg rig-leg-left rig-variable-leg rig-articulated-leg\" transform=\"translate(139.00 307.00)\" data-rig=\"variable-width-leg\" data-motion=\"continuous-hip-knee-ankle-interpolation\" data-leg-length=\"103.00\" data-hip-radius=\"9.92\" data-knee-radius=\"8.32\" data-ankle-radius=\"6.08\" data-idle-knee-x=\"0.00\" data-idle-knee-y=\"57.68\" data-idle-ankle-x=\"0.00\" data-idle-ankle-y=\"103.00\" data-idle-foot-rotation=\"0.00\" data-idle-rotation=\"0.00\" data-pull-knee-x=\"-10.36\" data-pull-knee-y=\"57.34\" data-pull-ankle-x=\"-4.78\" data-pull-ankle-y=\"104.22\" data-pull-foot-rotation=\"-2.50\" data-pull-rotation=\"2.63\" data-tug-knee-x=\"-29.73\" data-tug-knee-y=\"51.13\" data-tug-ankle-x=\"-29.11\" data-tug-ankle-y=\"93.22\" data-tug-foot-rotation=\"9.00\" data-tug-rotation=\"17.34\" data-tugdeep-knee-x=\"-41.44\" data-tugdeep-knee-y=\"46.77\" data-tugdeep-ankle-x=\"-39.19\" data-tugdeep-ankle-y=\"85.47\" data-tugdeep-foot-rotation=\"13.00\" data-tugdeep-rotation=\"24.64\" data-danceleft-knee-x=\"-11.99\" data-danceleft-knee-y=\"56.42\" data-danceleft-ankle-x=\"-21.41\" data-danceleft-ankle-y=\"100.75\" data-danceleft-foot-rotation=\"0.00\" data-danceleft-rotation=\"12.00\" data-danceright-knee-x=\"0.00\" data-danceright-knee-y=\"57.68\" data-danceright-ankle-x=\"0.00\" data-danceright-ankle-y=\"103.00\" data-danceright-foot-rotation=\"0.00\" data-danceright-rotation=\"0.00\" data-danceopen-knee-x=\"-7.03\" data-danceopen-knee-y=\"57.25\" data-danceopen-ankle-x=\"-12.55\" data-danceopen-ankle-y=\"102.23\" data-danceopen-foot-rotation=\"0.00\" data-danceopen-rotation=\"7.00\" data-dancejump-knee-x=\"-4.02\" data-dancejump-knee-y=\"57.54\" data-dancejump-ankle-x=\"-7.18\" data-dancejump-ankle-y=\"102.75\" data-dancejump-foot-rotation=\"0.00\" data-dancejump-rotation=\"4.00\" data-wallcontact-knee-x=\"-12.76\" data-wallcontact-knee-y=\"55.66\" data-wallcontact-ankle-x=\"-13.00\" data-wallcontact-ankle-y=\"103.00\" data-wallcontact-foot-rotation=\"0.00\" data-wallcontact-rotation=\"7.19\" data-wallleanleft-knee-x=\"-27.16\" data-wallleanleft-knee-y=\"49.66\" data-wallleanleft-ankle-x=\"-42.19\" data-wallleanleft-ankle-y=\"93.76\" data-wallleanleft-foot-rotation=\"9.50\" data-wallleanleft-rotation=\"24.22\" data-walltravelright-knee-x=\"-20.79\" data-walltravelright-knee-y=\"61.88\" data-walltravelright-ankle-x=\"-18.16\" data-walltravelright-ankle-y=\"107.97\" data-walltravelright-foot-rotation=\"-7.50\" data-walltravelright-rotation=\"9.54\" data-walllowleft-knee-x=\"-41.89\" data-walllowleft-knee-y=\"42.54\" data-walllowleft-ankle-x=\"-52.63\" data-walllowleft-ankle-y=\"75.98\" data-walllowleft-foot-rotation=\"7.50\" data-walllowleft-rotation=\"34.71\" data-walllowright-knee-x=\"-25.48\" data-walllowright-knee-y=\"54.43\" data-walllowright-ankle-x=\"-15.99\" data-walllowright-ankle-y=\"88.71\" data-walllowright-foot-rotation=\"-6.50\" data-walllowright-rotation=\"10.22\"><g id=\"fr-b-mime-leg-motion-left\" class=\"rig-leg-motion\" style=\"--mime-leg-idle:0.00deg;--mime-leg-pull:2.63deg;--mime-leg-tug:17.34deg;--mime-leg-tugdeep:24.64deg;--mime-leg-danceleft:12.00deg;--mime-leg-danceright:0.00deg;--mime-leg-danceopen:7.00deg;--mime-leg-dancejump:4.00deg;--mime-leg-wallcontact:7.19deg;--mime-leg-wallleanleft:24.22deg;--mime-leg-walltravelright:9.54deg;--mime-leg-walllowleft:34.71deg;--mime-leg-walllowright:10.22deg\" data-idle-rotation=\"0.00\" data-pull-rotation=\"2.63\" data-tug-rotation=\"17.34\" data-tugdeep-rotation=\"24.64\" data-danceleft-rotation=\"12.00\" data-danceright-rotation=\"0.00\" data-danceopen-rotation=\"7.00\" data-dancejump-rotation=\"4.00\" data-wallcontact-rotation=\"7.19\" data-wallleanleft-rotation=\"24.22\" data-walltravelright-rotation=\"9.54\" data-walllowleft-rotation=\"34.71\" data-walllowright-rotation=\"10.22\" transform=\"rotate(0)\"><g id=\"fr-b-mime-leg-bone-left\" class=\"rig-leg-bone\"><path id=\"fr-b-mime-leg-path-left\" data-geometry=\"joint-landmark-catmull-sampled-variable-width-outline\" data-control-policy=\"no-manual-bezier-handles\" d=\"M-9.92 0.00 L-9.91 2.83 L-9.86 6.42 L-9.78 10.65 L-9.64 15.41 L-9.45 20.57 L-9.24 26.01 L-9.01 31.60 L-8.78 37.23 L-8.59 42.78 L-8.44 48.11 L-8.35 53.12 L-8.26 62.03 L-8.10 66.47 L-7.86 70.94 L-7.56 75.38 L-7.24 79.73 L-6.93 83.94 L-6.66 87.96 L-6.43 91.71 L-6.26 95.15 L-6.15 98.21 L-6.09 100.85 L-6.08 103.00 L6.08 103.00 L6.09 100.85 L6.15 98.21 L6.26 95.15 L6.43 91.71 L6.66 87.96 L6.93 83.94 L7.24 79.73 L7.56 75.38 L7.86 70.94 L8.10 66.47 L8.26 62.03 L8.35 53.12 L8.44 48.11 L8.59 42.78 L8.78 37.23 L9.01 31.60 L9.24 26.01 L9.45 20.57 L9.64 15.41 L9.78 10.65 L9.86 6.42 L9.91 2.83 L9.92 0.00 Z\" fill=\"#252625\" /></g><g id=\"fr-b-mime-ankle-left\" class=\"rig-ankle-anchor\" transform=\"translate(0.00 103.00)\"><g id=\"fr-b-mime-foot-motion-left\" class=\"rig-foot-motion\" style=\"--mime-foot-idle:0.00deg;--mime-foot-pull:-2.50deg;--mime-foot-tug:9.00deg;--mime-foot-tugdeep:13.00deg;--mime-foot-danceleft:0.00deg;--mime-foot-danceright:0.00deg;--mime-foot-danceopen:0.00deg;--mime-foot-dancejump:0.00deg;--mime-foot-wallcontact:0.00deg;--mime-foot-wallleanleft:9.50deg;--mime-foot-walltravelright:-7.50deg;--mime-foot-walllowleft:7.50deg;--mime-foot-walllowright:-6.50deg\" data-idle-rotation=\"0.00\" data-pull-rotation=\"-2.50\" data-tug-rotation=\"9.00\" data-tugdeep-rotation=\"13.00\" data-danceleft-rotation=\"0.00\" data-danceright-rotation=\"0.00\" data-danceopen-rotation=\"0.00\" data-dancejump-rotation=\"0.00\" data-wallcontact-rotation=\"0.00\" data-wallleanleft-rotation=\"9.50\" data-walltravelright-rotation=\"-7.50\" data-walllowleft-rotation=\"7.50\" data-walllowright-rotation=\"-6.50\" transform=\"rotate(0.00)\"><g id=\"fr-b-mime-foot-left\" class=\"rig-foot\"><rect x=\"-16.5\" y=\"-8.5\" width=\"33\" height=\"17\" rx=\"8.5\" fill=\"#252625\" /></g></g></g></g></g>\n<g id=\"fr-b-mime-leg-right\" class=\"rig-leg rig-leg-right rig-variable-leg rig-articulated-leg\" transform=\"translate(181.00 307.00)\" data-rig=\"variable-width-leg\" data-motion=\"continuous-hip-knee-ankle-interpolation\" data-leg-length=\"103.00\" data-hip-radius=\"9.92\" data-knee-radius=\"8.32\" data-ankle-radius=\"6.08\" data-idle-knee-x=\"0.00\" data-idle-knee-y=\"57.68\" data-idle-ankle-x=\"0.00\" data-idle-ankle-y=\"103.00\" data-idle-foot-rotation=\"0.00\" data-idle-rotation=\"0.00\" data-pull-knee-x=\"27.90\" data-pull-knee-y=\"55.42\" data-pull-ankle-x=\"34.14\" data-pull-ankle-y=\"100.68\" data-pull-foot-rotation=\"-2.50\" data-pull-rotation=\"-18.73\" data-tug-knee-x=\"32.21\" data-tug-knee-y=\"65.81\" data-tug-ankle-x=\"29.64\" data-tug-ankle-y=\"109.18\" data-tug-foot-rotation=\"9.00\" data-tug-rotation=\"-15.19\" data-tugdeep-knee-x=\"39.88\" data-tugdeep-knee-y=\"70.58\" data-tugdeep-ankle-x=\"34.76\" data-tugdeep-ankle-y=\"112.24\" data-tugdeep-foot-rotation=\"13.00\" data-tugdeep-rotation=\"-17.21\" data-danceleft-knee-x=\"0.00\" data-danceleft-knee-y=\"57.68\" data-danceleft-ankle-x=\"0.00\" data-danceleft-ankle-y=\"103.00\" data-danceleft-foot-rotation=\"0.00\" data-danceleft-rotation=\"0.00\" data-danceright-knee-x=\"11.99\" data-danceright-knee-y=\"56.42\" data-danceright-ankle-x=\"21.41\" data-danceright-ankle-y=\"100.75\" data-danceright-foot-rotation=\"0.00\" data-danceright-rotation=\"-12.00\" data-danceopen-knee-x=\"7.03\" data-danceopen-knee-y=\"57.25\" data-danceopen-ankle-x=\"12.55\" data-danceopen-ankle-y=\"102.23\" data-danceopen-foot-rotation=\"0.00\" data-danceopen-rotation=\"-7.00\" data-dancejump-knee-x=\"4.02\" data-dancejump-knee-y=\"57.54\" data-dancejump-ankle-x=\"7.18\" data-dancejump-ankle-y=\"102.75\" data-dancejump-foot-rotation=\"0.00\" data-dancejump-rotation=\"-4.00\" data-wallcontact-knee-x=\"12.76\" data-wallcontact-knee-y=\"55.66\" data-wallcontact-ankle-x=\"13.00\" data-wallcontact-ankle-y=\"103.00\" data-wallcontact-foot-rotation=\"0.00\" data-wallcontact-rotation=\"-7.19\" data-wallleanleft-knee-x=\"18.65\" data-wallleanleft-knee-y=\"63.46\" data-wallleanleft-ankle-x=\"14.44\" data-wallleanleft-ankle-y=\"110.27\" data-wallleanleft-foot-rotation=\"9.50\" data-wallleanleft-rotation=\"-7.46\" data-walltravelright-knee-x=\"25.46\" data-walltravelright-knee-y=\"50.44\" data-walltravelright-ankle-x=\"38.99\" data-walltravelright-ankle-y=\"94.92\" data-walltravelright-foot-rotation=\"-7.50\" data-walltravelright-rotation=\"-22.33\" data-walllowleft-knee-x=\"22.46\" data-walllowleft-knee-y=\"55.30\" data-walllowleft-ankle-x=\"10.46\" data-walllowleft-ankle-y=\"89.81\" data-walllowleft-foot-rotation=\"7.50\" data-walllowleft-rotation=\"-6.64\" data-walllowright-knee-x=\"39.08\" data-walllowright-knee-y=\"43.17\" data-walllowright-ankle-x=\"47.33\" data-walllowright-ankle-y=\"76.71\" data-walllowright-foot-rotation=\"-6.50\" data-walllowright-rotation=\"-31.67\"><g id=\"fr-b-mime-leg-motion-right\" class=\"rig-leg-motion\" style=\"--mime-leg-idle:0.00deg;--mime-leg-pull:-18.73deg;--mime-leg-tug:-15.19deg;--mime-leg-tugdeep:-17.21deg;--mime-leg-danceleft:0.00deg;--mime-leg-danceright:-12.00deg;--mime-leg-danceopen:-7.00deg;--mime-leg-dancejump:-4.00deg;--mime-leg-wallcontact:-7.19deg;--mime-leg-wallleanleft:-7.46deg;--mime-leg-walltravelright:-22.33deg;--mime-leg-walllowleft:-6.64deg;--mime-leg-walllowright:-31.67deg\" data-idle-rotation=\"0.00\" data-pull-rotation=\"-18.73\" data-tug-rotation=\"-15.19\" data-tugdeep-rotation=\"-17.21\" data-danceleft-rotation=\"0.00\" data-danceright-rotation=\"-12.00\" data-danceopen-rotation=\"-7.00\" data-dancejump-rotation=\"-4.00\" data-wallcontact-rotation=\"-7.19\" data-wallleanleft-rotation=\"-7.46\" data-walltravelright-rotation=\"-22.33\" data-walllowleft-rotation=\"-6.64\" data-walllowright-rotation=\"-31.67\" transform=\"rotate(0)\"><g id=\"fr-b-mime-leg-bone-right\" class=\"rig-leg-bone\"><path id=\"fr-b-mime-leg-path-right\" data-geometry=\"joint-landmark-catmull-sampled-variable-width-outline\" data-control-policy=\"no-manual-bezier-handles\" d=\"M-9.92 0.00 L-9.91 2.83 L-9.86 6.42 L-9.78 10.65 L-9.64 15.41 L-9.45 20.57 L-9.24 26.01 L-9.01 31.60 L-8.78 37.23 L-8.59 42.78 L-8.44 48.11 L-8.35 53.12 L-8.26 62.03 L-8.10 66.47 L-7.86 70.94 L-7.56 75.38 L-7.24 79.73 L-6.93 83.94 L-6.66 87.96 L-6.43 91.71 L-6.26 95.15 L-6.15 98.21 L-6.09 100.85 L-6.08 103.00 L6.08 103.00 L6.09 100.85 L6.15 98.21 L6.26 95.15 L6.43 91.71 L6.66 87.96 L6.93 83.94 L7.24 79.73 L7.56 75.38 L7.86 70.94 L8.10 66.47 L8.26 62.03 L8.35 53.12 L8.44 48.11 L8.59 42.78 L8.78 37.23 L9.01 31.60 L9.24 26.01 L9.45 20.57 L9.64 15.41 L9.78 10.65 L9.86 6.42 L9.91 2.83 L9.92 0.00 Z\" fill=\"#252625\" /></g><g id=\"fr-b-mime-ankle-right\" class=\"rig-ankle-anchor\" transform=\"translate(0.00 103.00)\"><g id=\"fr-b-mime-foot-motion-right\" class=\"rig-foot-motion\" style=\"--mime-foot-idle:0.00deg;--mime-foot-pull:-2.50deg;--mime-foot-tug:9.00deg;--mime-foot-tugdeep:13.00deg;--mime-foot-danceleft:0.00deg;--mime-foot-danceright:0.00deg;--mime-foot-danceopen:0.00deg;--mime-foot-dancejump:0.00deg;--mime-foot-wallcontact:0.00deg;--mime-foot-wallleanleft:9.50deg;--mime-foot-walltravelright:-7.50deg;--mime-foot-walllowleft:7.50deg;--mime-foot-walllowright:-6.50deg\" data-idle-rotation=\"0.00\" data-pull-rotation=\"-2.50\" data-tug-rotation=\"9.00\" data-tugdeep-rotation=\"13.00\" data-danceleft-rotation=\"0.00\" data-danceright-rotation=\"0.00\" data-danceopen-rotation=\"0.00\" data-dancejump-rotation=\"0.00\" data-wallcontact-rotation=\"0.00\" data-wallleanleft-rotation=\"9.50\" data-walltravelright-rotation=\"-7.50\" data-walllowleft-rotation=\"7.50\" data-walllowright-rotation=\"-6.50\" transform=\"rotate(0.00)\"><g id=\"fr-b-mime-foot-right\" class=\"rig-foot\"><rect x=\"-16.5\" y=\"-8.5\" width=\"33\" height=\"17\" rx=\"8.5\" fill=\"#252625\" /></g></g></g></g></g>\n<g id=\"fr-b-mime-body\" class=\"rig-body\" data-layer-role=\"tall-thin-avatar-torso-base\"><path id=\"fr-b-mime-torso-silhouette\" data-shape-system=\"duolingo-tall-thin-avatar-block\" data-construction=\"high-narrow-rounded-rectangle\" data-center-x=\"160\" data-shoulder-half-width=\"45\" data-hip-half-width=\"45\" data-top-y=\"182\" data-bottom-y=\"314\" data-head-overlap=\"18\" data-height-width-ratio=\"1.47\" d=\"M133.90 182.00 H186.10 A18.90 18.90 0 0 1 205.00 200.90 L205.00 295.10 A18.90 18.90 0 0 1 186.10 314.00 H133.90 A18.90 18.90 0 0 1 115.00 295.10 L115.00 200.90 A18.90 18.90 0 0 1 133.90 182.00 Z\" fill=\"#252625\" /><g id=\"fr-b-mime-shirt-stripes\" class=\"rig-shirt-stripes\"><path id=\"fr-b-mime-stripe-top\" d=\"M115 235 H205 V251 H115 Z\" fill=\"#fdf3d6\" /><path id=\"fr-b-mime-stripe-bottom\" d=\"M115 274 H205 V290 H115 Z\" fill=\"#fdf3d6\" /></g></g>\n<g id=\"fr-b-mime-arm-right\" data-wall-forearm-policy=\"wrist-contact-preserved-minimum-forearm-length\" data-wall-forearm-min-length=\"34.00\" data-dancejump-hand-art=\"lucy-raised\" data-danceopen-hand-art=\"lin-right\" data-danceright-hand-art=\"lin-right\" data-danceleft-hand-art=\"lucy-low\" class=\"rig-arm rig-arm-right rig-articulated-arm\" data-rig=\"landmark-derived-variable-width\" data-motion=\"continuous-shoulder-elbow-wrist-interpolation\" data-layer-role=\"independent-foreground-limb\" data-shoulder-x=\"197.00\" data-shoulder-y=\"204.00\" data-shoulder-radius=\"9.60\" data-elbow-radius=\"8.64\" data-wrist-radius=\"6.72\" data-band-length=\"17.00\" data-band-overlap=\"0.00\" data-idle-elbow-x=\"209.00\" data-idle-elbow-y=\"260.00\" data-idle-wrist-x=\"213.00\" data-idle-wrist-y=\"319.00\" data-idle-hand-pose=\"0.00\" data-idle-hand-scale=\"1.000\" data-idle-hand-rotation-offset=\"0.00\" data-pull-elbow-x=\"225.00\" data-pull-elbow-y=\"236.00\" data-pull-wrist-x=\"286.00\" data-pull-wrist-y=\"204.00\" data-pull-hand-pose=\"1.00\" data-pull-hand-scale=\"1.000\" data-pull-hand-rotation-offset=\"0.00\" data-tug-elbow-x=\"210.00\" data-tug-elbow-y=\"244.00\" data-tug-wrist-x=\"242.00\" data-tug-wrist-y=\"233.00\" data-tug-hand-pose=\"1.00\" data-tug-hand-scale=\"1.000\" data-tug-hand-rotation-offset=\"0.00\" data-tugdeep-elbow-x=\"199.00\" data-tugdeep-elbow-y=\"249.00\" data-tugdeep-wrist-x=\"228.00\" data-tugdeep-wrist-y=\"242.00\" data-tugdeep-hand-pose=\"1.00\" data-tugdeep-hand-scale=\"1.000\" data-tugdeep-hand-rotation-offset=\"0.00\" data-danceleft-elbow-x=\"224.00\" data-danceleft-elbow-y=\"246.00\" data-danceleft-wrist-x=\"248.00\" data-danceleft-wrist-y=\"288.00\" data-danceleft-hand-pose=\"0.00\" data-danceleft-hand-scale=\"1.000\" data-danceleft-hand-rotation-offset=\"0.00\" data-danceright-elbow-x=\"229.00\" data-danceright-elbow-y=\"242.00\" data-danceright-wrist-x=\"259.00\" data-danceright-wrist-y=\"214.00\" data-danceright-hand-pose=\"0.00\" data-danceright-hand-scale=\"1.000\" data-danceright-hand-rotation-offset=\"0.00\" data-danceopen-elbow-x=\"231.00\" data-danceopen-elbow-y=\"234.00\" data-danceopen-wrist-x=\"266.00\" data-danceopen-wrist-y=\"220.00\" data-danceopen-hand-pose=\"0.00\" data-danceopen-hand-scale=\"1.000\" data-danceopen-hand-rotation-offset=\"0.00\" data-dancejump-elbow-x=\"229.00\" data-dancejump-elbow-y=\"175.00\" data-dancejump-wrist-x=\"245.00\" data-dancejump-wrist-y=\"132.00\" data-dancejump-hand-pose=\"0.00\" data-dancejump-hand-scale=\"1.000\" data-dancejump-hand-rotation-offset=\"0.00\" data-wallcontact-elbow-x=\"234.36\" data-wallcontact-elbow-y=\"198.45\" data-wallcontact-wrist-x=\"266.00\" data-wallcontact-wrist-y=\"186.00\" data-wallcontact-hand-pose=\"0.52\" data-wallcontact-hand-scale=\"1.450\" data-wallcontact-hand-rotation-offset=\"21.47\" data-wallleanleft-elbow-x=\"259.08\" data-wallleanleft-elbow-y=\"209.35\" data-wallleanleft-wrist-x=\"303.43\" data-wallleanleft-wrist-y=\"208.22\" data-wallleanleft-hand-pose=\"0.52\" data-wallleanleft-hand-scale=\"1.450\" data-wallleanleft-hand-rotation-offset=\"10.96\" data-walltravelright-elbow-x=\"224.27\" data-walltravelright-elbow-y=\"193.95\" data-walltravelright-wrist-x=\"250.24\" data-walltravelright-wrist-y=\"172.01\" data-walltravelright-hand-pose=\"0.52\" data-walltravelright-hand-scale=\"1.450\" data-walltravelright-hand-rotation-offset=\"32.71\" data-walllowleft-elbow-x=\"223.33\" data-walllowleft-elbow-y=\"226.50\" data-walllowleft-wrist-x=\"240.26\" data-walllowleft-wrist-y=\"255.98\" data-walllowleft-hand-pose=\"0.52\" data-walllowleft-hand-scale=\"1.500\" data-walllowleft-hand-rotation-offset=\"-52.62\" data-walllowright-elbow-x=\"219.65\" data-walllowright-elbow-y=\"210.90\" data-walllowright-wrist-x=\"243.60\" data-walllowright-wrist-y=\"235.03\" data-walllowright-hand-pose=\"0.52\" data-walllowright-hand-scale=\"1.500\" data-walllowright-hand-rotation-offset=\"-51.72\"><path id=\"fr-b-mime-arm-sleeve-right\" class=\"rig-arm-sleeve\" data-geometry=\"joint-landmark-catmull-sampled-variable-width-outline\" data-control-policy=\"no-manual-bezier-handles\" d=\"M187.63 206.10 L188.26 208.85 L189.09 212.28 L190.09 216.22 L191.23 220.61 L192.47 225.36 L193.78 230.39 L195.10 235.60 L196.41 240.91 L197.64 246.22 L198.75 251.44 L199.68 256.35 L201.09 266.08 L201.73 271.14 L202.39 276.58 L203.04 282.18 L203.67 287.82 L204.25 293.40 L204.78 298.80 L205.22 303.91 L205.59 308.63 L205.88 312.86 L206.11 316.50 L206.29 319.39 L219.71 318.61 L219.56 315.78 L219.43 312.23 L219.35 308.02 L219.30 303.27 L219.27 298.10 L219.25 292.60 L219.20 286.90 L219.11 281.08 L218.92 275.26 L218.62 269.55 L218.16 263.92 L216.80 253.75 L215.90 248.25 L214.93 242.74 L213.89 237.17 L212.82 231.64 L211.72 226.24 L210.64 221.06 L209.59 216.21 L208.60 211.77 L207.71 207.84 L206.95 204.54 L206.37 201.90 Z\" fill=\"#252625\" /><path id=\"fr-b-mime-sleeve-band-right\" class=\"rig-sleeve-band\" data-geometry=\"forearm-derived-tapered-cuff\" d=\"M204.00 302.57 L205.70 319.50 L220.30 318.50 L219.70 301.51 Z\" fill=\"#fdf3d6\" /><g id=\"fr-b-mime-elbow-right\" class=\"rig-elbow-anchor\" transform=\"translate(209.00 260.00)\" /><g id=\"fr-b-mime-hand-right\" class=\"rig-hand rig-hand-right\" data-orientation=\"forearm-derived\" transform=\"translate(213.00 319.00) rotate(86.12)\"><g id=\"fr-b-mime-hand-right-shape\" data-dance-art-selection=\"one-visible-silhouette-per-keyframe\" class=\"rig-hand-shape rig-hand-continuous\" data-hand-design=\"official-duolingo-source-contour-plus-pose-specific-dance-fists\" data-hand-role=\"lead-grip\" data-hand-pose=\"0.00\" data-deformation=\"vector-pose-crossfade\"><g id=\"fr-b-mime-hand-right-pose-idle\" class=\"rig-hand-pose-art rig-hand-pose-idle\" data-pose=\"idle\" data-source=\"official-duolingo-lucy-compact-hand-contour\" opacity=\"1.000\"><g transform=\"rotate(22) scale(.286) translate(-50 -130)\"><path id=\"fr-b-mime-hand-right-idle-silhouette\" class=\"rig-hand-silhouette\" d=\"M110.321 83.634c9.401 6.52 13.84 14.34 16.68 25.366 1.548 4.945 3.364 7.801 7.596 10.86 2.672 2.172 3.696 4.398 4.215 7.765.486 4.887-.505 9.048-2.812 13.375-2.98 3.337-6.183 5.88-10.73 6.181q-1.76.045-3.52.075l-1.943.044c-5.92.126-11.843.195-17.764.248-3.976.036-7.949.09-11.924.186-3.848.093-7.693.141-11.542.16q-2.193.02-4.384.088c-11.997.357-11.997.357-15.852-2.929-2.098-2.148-3.759-4.5-5.34-7.053l-1.136-1.815C50.441 133.62 50 131.965 50 129l-3 1c-.359-16.026.46-29.488 11.778-41.944C62.368 84.366 66.325 82.06 71 80l2.043-.965c12.468-5.076 26.276-2.543 37.278 4.6\" fill=\"#faf9f9\" data-geometry=\"official-duolingo-automatic-vector-trace\" data-control-policy=\"automatic-trace-not-manual-handles\" /></g></g><g id=\"fr-b-mime-hand-right-pose-reach\" class=\"rig-hand-pose-art rig-hand-pose-reach\" data-pose=\"reach\" data-source=\"official-duolingo-eddy-open-hand-contour\" opacity=\"0.000\"><g transform=\"scale(.195) translate(-101 -153)\"><path id=\"fr-b-mime-hand-right-reach-silhouette\" class=\"rig-hand-silhouette\" d=\"M138.813 80.188c3.828 3.171 6.752 6.362 7.393 11.438l.11 1.73.127 1.885c.04.641.078 1.284.12 1.947l.13 1.981q.158 2.415.307 4.83l1.41-.496c5.607-1.919 9.9-1.754 15.278.746 4.06 3.075 6.363 5.496 7.129 10.68.572 6.078-1.281 11.38-3.13 17.07a972 972 0 0 0-1.456 4.677 485 485 0 0 1-1.346 4.241c-2.087 7.018-3.163 13.602-3.123 20.922a2746 2746 0 0 1-.049 4.971 858 858 0 0 0-.018 7.694c.013 12.284-.444 20.927-9.07 30.371-7.514 6.927-14.494 8.18-24.438 8.688l-2.389.13q-2.898.157-5.797.306c.328-1.319.659-2.638 1-4-.75-.105-1.499-.21-2.27-.32-8.322-2.07-15.226-12.441-20.73-18.68-.317-.35-.317-.35-1.912-2.131A430 430 0 0 1 91 183l-2.172-2.398c-3.954-4.484-6.924-8.328-7.067-14.566.534-4.553 2.304-7.442 5.802-10.349 3.365-2.329 5.02-2.808 9.061-2.75.819.01 1.636.018 2.478.027L101 153l-.303-1.315q-1.562-6.764-3.114-13.529-.582-2.526-1.166-5.052-.837-3.626-1.666-7.253c-.089-.377-.089-.377-.532-2.288l-.484-2.123-.431-1.87C93 118 93 118 93 116l-2-1c.936-11.823.936-11.823 5.436-15.688 3.782-2.767 7.005-3.642 11.645-3.612 3.41.534 6.104 2.383 8.919 4.3-.048-.725-.094-1.448-.142-2.195-.353-9.486-.353-9.486 3.063-13.66L121 83c.514-.599 1.03-1.197 1.561-1.813 4.064-3.356 11.709-3.504 16.25-1\" fill=\"#faf9f9\" data-geometry=\"official-duolingo-automatic-vector-trace\" data-control-policy=\"automatic-trace-not-manual-handles\" /></g></g><g id=\"fr-b-mime-hand-right-pose-grip\" class=\"rig-hand-pose-art rig-hand-pose-grip\" data-pose=\"grip\" data-source=\"official-duolingo-oscar-curled-finger-contour\" opacity=\"0.000\"><g transform=\"rotate(14) scale(.0975) translate(-70 -170)\"><path id=\"fr-b-mime-hand-right-grip-silhouette\" class=\"rig-hand-silhouette\" d=\"M192 70c1.787 1.439 2.511 2.006 4.824 1.977l1.864-.352 1.886-.336L202 71l-1.02 1.207c-1.305 2.388-1.017 3.8-.668 6.481l.329 2.695q.324 2.367.656 4.734c2.403 17.603-2.083 33.548-12.735 47.758-3.085 3.743-6.457 7.148-9.96 10.496-2.235 2.273-2.578 3.348-2.852 6.567.05 2.258.216 3.006 1.438 5C179 157 179 157 181.371 156.758c9.438-2.721 16.846-14.219 21.817-22.196l.972-1.555c9.511-15.754 13.306-34.683 9.008-52.679a203 203 0 0 0-.98-3.516l-.463-1.603c-1.224-3.72-2.856-5.689-5.725-8.209 8.204-3.023 15.663-4.267 24.375-3.812l2.091.091c4.105.286 6.382.888 9.534 3.721a88 88 0 0 0 5 2v2l1.625.625c2.314 1.34 3.49 2.536 5.25 4.5 2.628 2.762 2.628 2.762 4.844 3.266 1.656-.016 1.656-.016 4.281-.391l-1.493 1.075c-2.226 2.843-1.794 5.226-1.624 8.726l.097 4.154q.101 3.241.232 6.482c.756 19.738-6.663 33.721-19.212 48.563l-1.621 1.75c-2.274 2.473-3.671 4.05-3.754 7.5C236 160 236 160 237 162c3.375.664 5.962.619 8.965-1.172 14.372-11.953 24.661-31.573 26.723-49.945 1.007-11.028.973-22.096-1.688-32.883h-5l1-2q4.562-.112 9.125-.165 1.55-.022 3.098-.061c10.393-.256 10.393-.256 14.777 3.226l2.312.812C302.776 82.668 307.579 86.878 311 93l1.024 1.62c3.542 6.099 3.685 11.914 3.601 18.755l-.005 1.725c-.103 15.516-4.887 30.243-13.995 42.9l-.91 1.267q-.915 1.269-1.839 2.532a322 322 0 0 0-2.415 3.369c-4.421 6.112-9.283 11.739-15.742 15.742-1.797 1.139-3.519 2.365-5.246 3.607-7.371 5.278-14.851 9.59-23.473 12.483q-1.555.593-3.109 1.188c-10.039 3.644-19.996 4.858-30.574 5.736-6.673.58-11.721 1.319-17.192 5.514-6.173 4.539-13.398 6.87-20.647 9.096-1.329.419-2.643.881-3.955 1.349-14.956 4.89-32.225 3.781-47.523 1.117l-1.926-.331C111.923 217.856 97.631 209.952 86 200l-2.176-1.527C76.722 193.456 71.988 187.036 67 180l-.941-1.29c-4.158-5.726-4.158-5.726-3.817-9.116C64.146 163.077 67.464 157.036 72 152l1.383-1.758c9.429-11.616 23.868-21.269 38.722-23.859 4.647-.939 9.229-3.378 11.895-7.383 4.248-8.513 6.314-17.862 7.875-27.188 1.013-5.259 3.309-9.31 6.125-13.812l.828-1.648c3.342-6.193 11.276-10.694 17.86-12.727A78 78 0 0 1 160 63l1.676-.398C172.66 60.485 183.477 62.936 192 70\" fill=\"#faf9f9\" data-geometry=\"official-duolingo-automatic-vector-trace\" data-control-policy=\"automatic-trace-not-manual-handles\" /><g class=\"rig-hand-grip-detail\" fill=\"#d7d4d2\"><path class=\"rig-hand-knuckle-mark rig-hand-knuckle-mark-1\" d=\"M207.602 69.191c2.854 1.65 3.473 4.8 4.398 7.81 4.616 19.004 2.143 38.601-8.043 55.405-3.855 6.216-7.77 12.392-12.957 17.594l-1.453 1.488c-3.154 2.947-5.75 4.134-10.031 4.664C178 156 178 156 176 154c-.77-4.886-.77-4.886.927-7.342 1.324-1.356 2.705-2.603 4.136-3.846C188.936 135.47 194.19 127.106 198 117l.552-1.38c2.67-6.804 3.807-13.112 3.823-20.433l.005-2.1c-.092-4.309-.757-8.21-1.906-12.363-.684-2.49-1.025-4.172-.474-6.724 4.433-5.188 4.433-5.188 7.602-4.809\" /><path class=\"rig-hand-knuckle-mark rig-hand-knuckle-mark-2\" d=\"M271 78c4.117 10.275 2.414 24.575 1.188 35.312l-.213 1.994c-.589 4.651-1.986 8.47-3.975 12.694a351 351 0 0 0-1.375 3.375c-1.874 4.383-4.213 8.518-6.625 12.625l-1.027 1.766L258 147h-2l-.707 2.168c-1.339 3.327-3.49 5.616-5.981 8.144l-1.24 1.377c-1.908 1.95-3.214 3.179-5.965 3.602A41 41 0 0 1 237 162c-1.353-2.707-1.63-5.07-1-8 1.76-2.819 4.041-5.081 6.43-7.371 8.688-9.012 15.506-21.22 17.57-33.629l.332-1.84c1.375-8.964.859-18.031-.309-26.98L260 82c1.881-1.881 2.548-2.359 4.938-3.125l1.527-.508C268 78 268 78 271 78\" /></g></g></g><g id=\"fr-b-mime-hand-right-dance-lucy-raised\" opacity=\"0\" data-control-policy=\"automatic-trace-not-manual-handles\" data-geometry=\"flat-fill-connected-component-automatic-spline-vector-trace\" data-source=\"official-duolingo-lucy-oscar-lin-dancing-2\" data-art=\"lucy-raised\" class=\"rig-hand-dance-art rig-hand-dance-lucy-raised\"><g transform=\"rotate(97.646) scale(0.404925) translate(-67.5 -95.514)\"><path id=\"fr-b-mime-hand-right-dance-lucy-raised-silhouette\" fill=\"#eee9e2\" d=\"M83.688 26.688C91.18 31.83 97.554 39.117 100 48a99 99 0 0 1 .623 3.937c.843 5.851.843 5.851 2.947 7.63 1.21.86 2.473 1.617 3.746 2.378 2.93 1.836 4.107 3.806 4.958 7.122 1.229 5.6 1.125 10.257-1.993 15.175-2.258 3.198-4.551 6.13-8.514 7.042-3.239.49-6.498.606-9.767.716-4.357.206-7.282.98-10.875 3.375-9.232 6.1-19.96 7.322-30.794 5.316-10.334-2.588-19.29-9.753-24.972-18.7-1.124-1.943-2.066-3.94-2.937-6.009-.414-.963-.866-1.9-1.328-2.841-4.184-9.018-2.592-18.996.625-28.07C23.318 40.997 25.623 35.93 29 33h2l.258-1.316c2.19-4.97 9.999-8.126 14.805-10.059 12.663-4.573 26.482-1.985 37.625 5.063\" class=\"rig-hand-silhouette rig-hand-dance-silhouette\" /></g></g><g id=\"fr-b-mime-hand-right-dance-lucy-low\" opacity=\"0\" data-control-policy=\"automatic-trace-not-manual-handles\" data-geometry=\"flat-fill-connected-component-automatic-spline-vector-trace\" data-source=\"official-duolingo-lucy-oscar-lin-dancing-2\" data-art=\"lucy-low\" class=\"rig-hand-dance-art rig-hand-dance-lucy-low\"><g transform=\"rotate(177.636) scale(0.421674) translate(-98.453 -60)\"><path id=\"fr-b-mime-hand-right-dance-lucy-low-silhouette\" fill=\"#eee9e2\" d=\"M82.111 24.633c2.52 1.55 4.727 3.355 6.889 5.367l1.035.957c8.268 7.875 12.733 17.717 13.031 29.168-.091 11.889-5.205 22.194-13.472 30.61-7.248 6.741-18.088 10.687-27.962 10.564-11.748-.574-22.532-5.31-30.507-14.049-5.634-6.626-9.378-15.539-9.152-24.242l.037-2.887q.036-2.244.086-4.489c.206-9.83.206-9.83-1.658-14.437-1.08-2.948-.352-6.264.562-9.195 2.119-4.573 5.702-8.575 10.383-10.598 2.014-.5 3.863-.55 5.93-.527l1.208.002c2.283.026 4.369.242 6.604.748 2.35.474 3.842.187 6.102-.578 10.292-3.102 21.6-1.704 30.884 3.586\" class=\"rig-hand-silhouette rig-hand-dance-silhouette\" /></g></g><g id=\"fr-b-mime-hand-right-dance-lin-right\" opacity=\"0\" data-control-policy=\"automatic-trace-not-manual-handles\" data-geometry=\"flat-fill-connected-component-automatic-spline-vector-trace\" data-source=\"official-duolingo-lucy-oscar-lin-dancing-2\" data-art=\"lin-right\" class=\"rig-hand-dance-art rig-hand-dance-lin-right\"><g transform=\"rotate(69.032) scale(0.420215) translate(-43.563 -97.656)\"><path id=\"fr-b-mime-hand-right-dance-lin-right-silhouette\" fill=\"#eee9e2\" d=\"M70.002 20.562C72.274 22.242 74.055 24.315 75 27c.166 1.853.03 3.65-.125 5.5-.382 4.709-.382 4.709.787 6.532 1.567 1.618 3.367 2.894 5.17 4.234C86.744 47.72 90.807 55.768 92 63c1.166 9.616.008 18.89-5.988 26.73-3.273 3.962-6.875 7.533-11.2 10.333l-.897.581c-7.018 4.045-19.165 3.623-26.763 1.778-8.986-2.819-16.448-10.156-20.796-18.327-2.537-5.169-2.616-10.378-2.757-16.026-.12-4.444-.692-7.843-2.918-11.8-1.455-2.71-1.373-5.336-.681-8.269 1.615-3.136 3.507-5.29 6.715-6.816 4.284-1.341 4.284-1.341 6.413-1.007 1.454.193 2.445.196 3.872-.177 1.925-1.523 3.472-3.284 5.05-5.158 1.282-1.52 2.611-3 3.934-4.487.26-.292.518-.585.785-.887a73.5 73.5 0 0 1 6.794-6.718l.938-.832c4.239-3.602 10.564-4.124 15.501-1.356\" class=\"rig-hand-silhouette rig-hand-dance-silhouette\" /></g></g></g></g></g>\n<g id=\"fr-b-mime-arm-left\" data-wall-forearm-policy=\"wrist-contact-preserved-minimum-forearm-length\" data-wall-forearm-min-length=\"34.00\" data-dancejump-hand-art=\"lucy-raised\" data-danceopen-hand-art=\"lin-right\" data-danceright-hand-art=\"lucy-low\" data-danceleft-hand-art=\"lin-right\" class=\"rig-arm rig-arm-left rig-articulated-arm\" data-rig=\"landmark-derived-variable-width\" data-motion=\"continuous-shoulder-elbow-wrist-interpolation\" data-layer-role=\"independent-foreground-limb\" data-shoulder-x=\"123.00\" data-shoulder-y=\"204.00\" data-shoulder-radius=\"9.60\" data-elbow-radius=\"8.64\" data-wrist-radius=\"6.72\" data-band-length=\"17.00\" data-band-overlap=\"0.00\" data-idle-elbow-x=\"111.00\" data-idle-elbow-y=\"260.00\" data-idle-wrist-x=\"107.00\" data-idle-wrist-y=\"319.00\" data-idle-hand-pose=\"0.00\" data-idle-hand-scale=\"1.000\" data-idle-hand-rotation-offset=\"0.00\" data-pull-elbow-x=\"169.00\" data-pull-elbow-y=\"232.00\" data-pull-wrist-x=\"237.00\" data-pull-wrist-y=\"216.00\" data-pull-hand-pose=\"1.00\" data-pull-hand-scale=\"1.000\" data-pull-hand-rotation-offset=\"0.00\" data-tug-elbow-x=\"146.00\" data-tug-elbow-y=\"242.00\" data-tug-wrist-x=\"198.00\" data-tug-wrist-y=\"249.00\" data-tug-hand-pose=\"1.00\" data-tug-hand-scale=\"1.000\" data-tug-hand-rotation-offset=\"0.00\" data-tugdeep-elbow-x=\"140.00\" data-tugdeep-elbow-y=\"250.00\" data-tugdeep-wrist-x=\"186.00\" data-tugdeep-wrist-y=\"260.00\" data-tugdeep-hand-pose=\"1.00\" data-tugdeep-hand-scale=\"1.000\" data-tugdeep-hand-rotation-offset=\"0.00\" data-danceleft-elbow-x=\"91.00\" data-danceleft-elbow-y=\"242.00\" data-danceleft-wrist-x=\"61.00\" data-danceleft-wrist-y=\"214.00\" data-danceleft-hand-pose=\"0.00\" data-danceleft-hand-scale=\"1.000\" data-danceleft-hand-rotation-offset=\"0.00\" data-danceright-elbow-x=\"96.00\" data-danceright-elbow-y=\"246.00\" data-danceright-wrist-x=\"72.00\" data-danceright-wrist-y=\"288.00\" data-danceright-hand-pose=\"0.00\" data-danceright-hand-scale=\"1.000\" data-danceright-hand-rotation-offset=\"0.00\" data-danceopen-elbow-x=\"89.00\" data-danceopen-elbow-y=\"234.00\" data-danceopen-wrist-x=\"54.00\" data-danceopen-wrist-y=\"220.00\" data-danceopen-hand-pose=\"0.00\" data-danceopen-hand-scale=\"1.000\" data-danceopen-hand-rotation-offset=\"0.00\" data-dancejump-elbow-x=\"91.00\" data-dancejump-elbow-y=\"175.00\" data-dancejump-wrist-x=\"75.00\" data-dancejump-wrist-y=\"132.00\" data-dancejump-hand-pose=\"0.00\" data-dancejump-hand-scale=\"1.000\" data-dancejump-hand-rotation-offset=\"0.00\" data-wallcontact-elbow-x=\"85.64\" data-wallcontact-elbow-y=\"198.45\" data-wallcontact-wrist-x=\"54.00\" data-wallcontact-wrist-y=\"186.00\" data-wallcontact-hand-pose=\"0.52\" data-wallcontact-hand-scale=\"1.450\" data-wallcontact-hand-rotation-offset=\"-21.47\" data-wallleanleft-elbow-x=\"110.34\" data-wallleanleft-elbow-y=\"203.22\" data-wallleanleft-wrist-x=\"94.33\" data-wallleanleft-wrist-y=\"173.23\" data-wallleanleft-hand-pose=\"0.52\" data-wallleanleft-hand-scale=\"1.450\" data-wallleanleft-hand-rotation-offset=\"-52.40\" data-walltravelright-elbow-x=\"73.73\" data-walltravelright-elbow-y=\"204.58\" data-walltravelright-wrist-x=\"40.05\" data-walltravelright-wrist-y=\"199.68\" data-walltravelright-hand-pose=\"0.52\" data-walltravelright-hand-scale=\"1.450\" data-walltravelright-hand-rotation-offset=\"-15.78\" data-walllowleft-elbow-x=\"98.74\" data-walllowleft-elbow-y=\"211.05\" data-walllowleft-wrist-x=\"73.70\" data-walllowleft-wrist-y=\"234.05\" data-walllowleft-hand-pose=\"0.52\" data-walllowleft-hand-scale=\"1.500\" data-walllowleft-hand-rotation-offset=\"-309.93\" data-walllowright-elbow-x=\"95.20\" data-walllowright-elbow-y=\"225.54\" data-walllowright-wrist-x=\"76.68\" data-walllowright-wrist-y=\"254.05\" data-walllowright-hand-pose=\"0.52\" data-walllowright-hand-scale=\"1.500\" data-walllowright-hand-rotation-offset=\"-309.52\"><path id=\"fr-b-mime-arm-sleeve-left\" class=\"rig-arm-sleeve\" data-geometry=\"joint-landmark-catmull-sampled-variable-width-outline\" data-control-policy=\"no-manual-bezier-handles\" d=\"M113.63 201.90 L113.05 204.54 L112.29 207.84 L111.40 211.77 L110.41 216.21 L109.36 221.06 L108.28 226.24 L107.18 231.64 L106.11 237.17 L105.07 242.74 L104.10 248.25 L103.20 253.75 L101.84 263.92 L101.38 269.55 L101.08 275.26 L100.89 281.08 L100.80 286.90 L100.75 292.60 L100.73 298.10 L100.70 303.27 L100.65 308.02 L100.57 312.23 L100.44 315.78 L100.29 318.61 L113.71 319.39 L113.89 316.50 L114.12 312.86 L114.41 308.63 L114.78 303.91 L115.22 298.80 L115.75 293.40 L116.33 287.82 L116.96 282.18 L117.61 276.58 L118.27 271.14 L118.91 266.08 L120.32 256.35 L121.25 251.44 L122.36 246.22 L123.59 240.91 L124.90 235.60 L126.22 230.39 L127.53 225.36 L128.77 220.61 L129.91 216.22 L130.91 212.28 L131.74 208.85 L132.37 206.10 Z\" fill=\"#252625\" /><path id=\"fr-b-mime-sleeve-band-left\" class=\"rig-sleeve-band\" data-geometry=\"forearm-derived-tapered-cuff\" d=\"M100.30 301.51 L99.70 318.50 L114.30 319.50 L116.00 302.57 Z\" fill=\"#fdf3d6\" /><g id=\"fr-b-mime-elbow-left\" class=\"rig-elbow-anchor\" transform=\"translate(111.00 260.00)\" /><g id=\"fr-b-mime-hand-left\" class=\"rig-hand rig-hand-left\" data-orientation=\"forearm-derived\" transform=\"translate(107.00 319.00) rotate(93.88)\"><g id=\"fr-b-mime-hand-left-shape\" data-dance-art-selection=\"one-visible-silhouette-per-keyframe\" class=\"rig-hand-shape rig-hand-continuous\" data-hand-design=\"official-duolingo-source-contour-plus-pose-specific-dance-fists\" data-hand-role=\"anchor-grip\" data-hand-pose=\"0.00\" data-deformation=\"vector-pose-crossfade\" transform=\"scale(1 -1)\"><g id=\"fr-b-mime-hand-left-pose-idle\" class=\"rig-hand-pose-art rig-hand-pose-idle\" data-pose=\"idle\" data-source=\"official-duolingo-lucy-compact-hand-contour\" opacity=\"1.000\"><g transform=\"rotate(22) scale(.286) translate(-50 -130)\"><path id=\"fr-b-mime-hand-left-idle-silhouette\" class=\"rig-hand-silhouette\" d=\"M110.321 83.634c9.401 6.52 13.84 14.34 16.68 25.366 1.548 4.945 3.364 7.801 7.596 10.86 2.672 2.172 3.696 4.398 4.215 7.765.486 4.887-.505 9.048-2.812 13.375-2.98 3.337-6.183 5.88-10.73 6.181q-1.76.045-3.52.075l-1.943.044c-5.92.126-11.843.195-17.764.248-3.976.036-7.949.09-11.924.186-3.848.093-7.693.141-11.542.16q-2.193.02-4.384.088c-11.997.357-11.997.357-15.852-2.929-2.098-2.148-3.759-4.5-5.34-7.053l-1.136-1.815C50.441 133.62 50 131.965 50 129l-3 1c-.359-16.026.46-29.488 11.778-41.944C62.368 84.366 66.325 82.06 71 80l2.043-.965c12.468-5.076 26.276-2.543 37.278 4.6\" fill=\"#faf9f9\" data-geometry=\"official-duolingo-automatic-vector-trace\" data-control-policy=\"automatic-trace-not-manual-handles\" /></g></g><g id=\"fr-b-mime-hand-left-pose-reach\" class=\"rig-hand-pose-art rig-hand-pose-reach\" data-pose=\"reach\" data-source=\"official-duolingo-eddy-open-hand-contour\" opacity=\"0.000\"><g transform=\"scale(.195) translate(-101 -153)\"><path id=\"fr-b-mime-hand-left-reach-silhouette\" class=\"rig-hand-silhouette\" d=\"M138.813 80.188c3.828 3.171 6.752 6.362 7.393 11.438l.11 1.73.127 1.885c.04.641.078 1.284.12 1.947l.13 1.981q.158 2.415.307 4.83l1.41-.496c5.607-1.919 9.9-1.754 15.278.746 4.06 3.075 6.363 5.496 7.129 10.68.572 6.078-1.281 11.38-3.13 17.07a972 972 0 0 0-1.456 4.677 485 485 0 0 1-1.346 4.241c-2.087 7.018-3.163 13.602-3.123 20.922a2746 2746 0 0 1-.049 4.971 858 858 0 0 0-.018 7.694c.013 12.284-.444 20.927-9.07 30.371-7.514 6.927-14.494 8.18-24.438 8.688l-2.389.13q-2.898.157-5.797.306c.328-1.319.659-2.638 1-4-.75-.105-1.499-.21-2.27-.32-8.322-2.07-15.226-12.441-20.73-18.68-.317-.35-.317-.35-1.912-2.131A430 430 0 0 1 91 183l-2.172-2.398c-3.954-4.484-6.924-8.328-7.067-14.566.534-4.553 2.304-7.442 5.802-10.349 3.365-2.329 5.02-2.808 9.061-2.75.819.01 1.636.018 2.478.027L101 153l-.303-1.315q-1.562-6.764-3.114-13.529-.582-2.526-1.166-5.052-.837-3.626-1.666-7.253c-.089-.377-.089-.377-.532-2.288l-.484-2.123-.431-1.87C93 118 93 118 93 116l-2-1c.936-11.823.936-11.823 5.436-15.688 3.782-2.767 7.005-3.642 11.645-3.612 3.41.534 6.104 2.383 8.919 4.3-.048-.725-.094-1.448-.142-2.195-.353-9.486-.353-9.486 3.063-13.66L121 83c.514-.599 1.03-1.197 1.561-1.813 4.064-3.356 11.709-3.504 16.25-1\" fill=\"#faf9f9\" data-geometry=\"official-duolingo-automatic-vector-trace\" data-control-policy=\"automatic-trace-not-manual-handles\" /></g></g><g id=\"fr-b-mime-hand-left-pose-grip\" class=\"rig-hand-pose-art rig-hand-pose-grip\" data-pose=\"grip\" data-source=\"official-duolingo-oscar-curled-finger-contour\" opacity=\"0.000\"><g transform=\"rotate(14) scale(.0975) translate(-70 -170)\"><path id=\"fr-b-mime-hand-left-grip-silhouette\" class=\"rig-hand-silhouette\" d=\"M192 70c1.787 1.439 2.511 2.006 4.824 1.977l1.864-.352 1.886-.336L202 71l-1.02 1.207c-1.305 2.388-1.017 3.8-.668 6.481l.329 2.695q.324 2.367.656 4.734c2.403 17.603-2.083 33.548-12.735 47.758-3.085 3.743-6.457 7.148-9.96 10.496-2.235 2.273-2.578 3.348-2.852 6.567.05 2.258.216 3.006 1.438 5C179 157 179 157 181.371 156.758c9.438-2.721 16.846-14.219 21.817-22.196l.972-1.555c9.511-15.754 13.306-34.683 9.008-52.679a203 203 0 0 0-.98-3.516l-.463-1.603c-1.224-3.72-2.856-5.689-5.725-8.209 8.204-3.023 15.663-4.267 24.375-3.812l2.091.091c4.105.286 6.382.888 9.534 3.721a88 88 0 0 0 5 2v2l1.625.625c2.314 1.34 3.49 2.536 5.25 4.5 2.628 2.762 2.628 2.762 4.844 3.266 1.656-.016 1.656-.016 4.281-.391l-1.493 1.075c-2.226 2.843-1.794 5.226-1.624 8.726l.097 4.154q.101 3.241.232 6.482c.756 19.738-6.663 33.721-19.212 48.563l-1.621 1.75c-2.274 2.473-3.671 4.05-3.754 7.5C236 160 236 160 237 162c3.375.664 5.962.619 8.965-1.172 14.372-11.953 24.661-31.573 26.723-49.945 1.007-11.028.973-22.096-1.688-32.883h-5l1-2q4.562-.112 9.125-.165 1.55-.022 3.098-.061c10.393-.256 10.393-.256 14.777 3.226l2.312.812C302.776 82.668 307.579 86.878 311 93l1.024 1.62c3.542 6.099 3.685 11.914 3.601 18.755l-.005 1.725c-.103 15.516-4.887 30.243-13.995 42.9l-.91 1.267q-.915 1.269-1.839 2.532a322 322 0 0 0-2.415 3.369c-4.421 6.112-9.283 11.739-15.742 15.742-1.797 1.139-3.519 2.365-5.246 3.607-7.371 5.278-14.851 9.59-23.473 12.483q-1.555.593-3.109 1.188c-10.039 3.644-19.996 4.858-30.574 5.736-6.673.58-11.721 1.319-17.192 5.514-6.173 4.539-13.398 6.87-20.647 9.096-1.329.419-2.643.881-3.955 1.349-14.956 4.89-32.225 3.781-47.523 1.117l-1.926-.331C111.923 217.856 97.631 209.952 86 200l-2.176-1.527C76.722 193.456 71.988 187.036 67 180l-.941-1.29c-4.158-5.726-4.158-5.726-3.817-9.116C64.146 163.077 67.464 157.036 72 152l1.383-1.758c9.429-11.616 23.868-21.269 38.722-23.859 4.647-.939 9.229-3.378 11.895-7.383 4.248-8.513 6.314-17.862 7.875-27.188 1.013-5.259 3.309-9.31 6.125-13.812l.828-1.648c3.342-6.193 11.276-10.694 17.86-12.727A78 78 0 0 1 160 63l1.676-.398C172.66 60.485 183.477 62.936 192 70\" fill=\"#faf9f9\" data-geometry=\"official-duolingo-automatic-vector-trace\" data-control-policy=\"automatic-trace-not-manual-handles\" /><g class=\"rig-hand-grip-detail\" fill=\"#d7d4d2\"><path class=\"rig-hand-knuckle-mark rig-hand-knuckle-mark-1\" d=\"M207.602 69.191c2.854 1.65 3.473 4.8 4.398 7.81 4.616 19.004 2.143 38.601-8.043 55.405-3.855 6.216-7.77 12.392-12.957 17.594l-1.453 1.488c-3.154 2.947-5.75 4.134-10.031 4.664C178 156 178 156 176 154c-.77-4.886-.77-4.886.927-7.342 1.324-1.356 2.705-2.603 4.136-3.846C188.936 135.47 194.19 127.106 198 117l.552-1.38c2.67-6.804 3.807-13.112 3.823-20.433l.005-2.1c-.092-4.309-.757-8.21-1.906-12.363-.684-2.49-1.025-4.172-.474-6.724 4.433-5.188 4.433-5.188 7.602-4.809\" /><path class=\"rig-hand-knuckle-mark rig-hand-knuckle-mark-2\" d=\"M271 78c4.117 10.275 2.414 24.575 1.188 35.312l-.213 1.994c-.589 4.651-1.986 8.47-3.975 12.694a351 351 0 0 0-1.375 3.375c-1.874 4.383-4.213 8.518-6.625 12.625l-1.027 1.766L258 147h-2l-.707 2.168c-1.339 3.327-3.49 5.616-5.981 8.144l-1.24 1.377c-1.908 1.95-3.214 3.179-5.965 3.602A41 41 0 0 1 237 162c-1.353-2.707-1.63-5.07-1-8 1.76-2.819 4.041-5.081 6.43-7.371 8.688-9.012 15.506-21.22 17.57-33.629l.332-1.84c1.375-8.964.859-18.031-.309-26.98L260 82c1.881-1.881 2.548-2.359 4.938-3.125l1.527-.508C268 78 268 78 271 78\" /></g></g></g><g id=\"fr-b-mime-hand-left-dance-lucy-raised\" opacity=\"0\" data-control-policy=\"automatic-trace-not-manual-handles\" data-geometry=\"flat-fill-connected-component-automatic-spline-vector-trace\" data-source=\"official-duolingo-lucy-oscar-lin-dancing-2\" data-art=\"lucy-raised\" class=\"rig-hand-dance-art rig-hand-dance-lucy-raised\"><g transform=\"rotate(97.646) scale(0.404925) translate(-67.5 -95.514)\"><path id=\"fr-b-mime-hand-left-dance-lucy-raised-silhouette\" fill=\"#eee9e2\" d=\"M83.688 26.688C91.18 31.83 97.554 39.117 100 48a99 99 0 0 1 .623 3.937c.843 5.851.843 5.851 2.947 7.63 1.21.86 2.473 1.617 3.746 2.378 2.93 1.836 4.107 3.806 4.958 7.122 1.229 5.6 1.125 10.257-1.993 15.175-2.258 3.198-4.551 6.13-8.514 7.042-3.239.49-6.498.606-9.767.716-4.357.206-7.282.98-10.875 3.375-9.232 6.1-19.96 7.322-30.794 5.316-10.334-2.588-19.29-9.753-24.972-18.7-1.124-1.943-2.066-3.94-2.937-6.009-.414-.963-.866-1.9-1.328-2.841-4.184-9.018-2.592-18.996.625-28.07C23.318 40.997 25.623 35.93 29 33h2l.258-1.316c2.19-4.97 9.999-8.126 14.805-10.059 12.663-4.573 26.482-1.985 37.625 5.063\" class=\"rig-hand-silhouette rig-hand-dance-silhouette\" /></g></g><g id=\"fr-b-mime-hand-left-dance-lucy-low\" opacity=\"0\" data-control-policy=\"automatic-trace-not-manual-handles\" data-geometry=\"flat-fill-connected-component-automatic-spline-vector-trace\" data-source=\"official-duolingo-lucy-oscar-lin-dancing-2\" data-art=\"lucy-low\" class=\"rig-hand-dance-art rig-hand-dance-lucy-low\"><g transform=\"rotate(177.636) scale(0.421674) translate(-98.453 -60)\"><path id=\"fr-b-mime-hand-left-dance-lucy-low-silhouette\" fill=\"#eee9e2\" d=\"M82.111 24.633c2.52 1.55 4.727 3.355 6.889 5.367l1.035.957c8.268 7.875 12.733 17.717 13.031 29.168-.091 11.889-5.205 22.194-13.472 30.61-7.248 6.741-18.088 10.687-27.962 10.564-11.748-.574-22.532-5.31-30.507-14.049-5.634-6.626-9.378-15.539-9.152-24.242l.037-2.887q.036-2.244.086-4.489c.206-9.83.206-9.83-1.658-14.437-1.08-2.948-.352-6.264.562-9.195 2.119-4.573 5.702-8.575 10.383-10.598 2.014-.5 3.863-.55 5.93-.527l1.208.002c2.283.026 4.369.242 6.604.748 2.35.474 3.842.187 6.102-.578 10.292-3.102 21.6-1.704 30.884 3.586\" class=\"rig-hand-silhouette rig-hand-dance-silhouette\" /></g></g><g id=\"fr-b-mime-hand-left-dance-lin-right\" opacity=\"0\" data-control-policy=\"automatic-trace-not-manual-handles\" data-geometry=\"flat-fill-connected-component-automatic-spline-vector-trace\" data-source=\"official-duolingo-lucy-oscar-lin-dancing-2\" data-art=\"lin-right\" class=\"rig-hand-dance-art rig-hand-dance-lin-right\"><g transform=\"rotate(69.032) scale(0.420215) translate(-43.563 -97.656)\"><path id=\"fr-b-mime-hand-left-dance-lin-right-silhouette\" fill=\"#eee9e2\" d=\"M70.002 20.562C72.274 22.242 74.055 24.315 75 27c.166 1.853.03 3.65-.125 5.5-.382 4.709-.382 4.709.787 6.532 1.567 1.618 3.367 2.894 5.17 4.234C86.744 47.72 90.807 55.768 92 63c1.166 9.616.008 18.89-5.988 26.73-3.273 3.962-6.875 7.533-11.2 10.333l-.897.581c-7.018 4.045-19.165 3.623-26.763 1.778-8.986-2.819-16.448-10.156-20.796-18.327-2.537-5.169-2.616-10.378-2.757-16.026-.12-4.444-.692-7.843-2.918-11.8-1.455-2.71-1.373-5.336-.681-8.269 1.615-3.136 3.507-5.29 6.715-6.816 4.284-1.341 4.284-1.341 6.413-1.007 1.454.193 2.445.196 3.872-.177 1.925-1.523 3.472-3.284 5.05-5.158 1.282-1.52 2.611-3 3.934-4.487.26-.292.518-.585.785-.887a73.5 73.5 0 0 1 6.794-6.718l.938-.832c4.239-3.602 10.564-4.124 15.501-1.356\" class=\"rig-hand-silhouette rig-hand-dance-silhouette\" /></g></g></g></g></g>\n</g>\n<g id=\"fr-b-mime-head\" class=\"rig-head\"><g id=\"mime-head-base\" class=\"rig-head-base\" data-shape-system=\"duolingo-rounded-rectangle-head\" data-construction=\"one-rounded-rectangle-plus-two-ear-circles\"><ellipse id=\"fr-b-mime-ear-left\" cx=\"105\" cy=\"151\" rx=\"10\" ry=\"13\" fill=\"#fabd9d\" /><ellipse id=\"fr-b-mime-ear-right\" cx=\"215\" cy=\"151\" rx=\"10\" ry=\"13\" fill=\"#fabd9d\" /><rect id=\"fr-b-mime-head-primary\" x=\"108\" y=\"95\" width=\"104\" height=\"105\" rx=\"31\" fill=\"#fabd9d\" /></g><g id=\"fr-b-mime-face\" class=\"rig-face\" clip-path=\"url(#fr-b-mime-face-clip)\" data-idle-head-x=\"0.00\" data-idle-head-y=\"0.00\" data-idle-head-rotation=\"0.00\" data-idle-gaze-x=\"0.00\" data-idle-gaze-y=\"0.00\" data-idle-left-eye-open=\"1.000\" data-idle-right-eye-open=\"1.000\" data-idle-focus-mouth=\"0.000\" data-idle-mouth-width=\"14.00\" data-idle-mouth-height=\"12.00\" data-idle-mouth-y=\"181.00\" data-idle-mouth-rotation=\"0.00\" data-pull-head-x=\"2.00\" data-pull-head-y=\"0.00\" data-pull-head-rotation=\"2.00\" data-pull-gaze-x=\"3.00\" data-pull-gaze-y=\"0.00\" data-pull-left-eye-open=\"0.920\" data-pull-right-eye-open=\"0.840\" data-pull-focus-mouth=\"0.000\" data-pull-mouth-width=\"14.00\" data-pull-mouth-height=\"9.00\" data-pull-mouth-y=\"181.00\" data-pull-mouth-rotation=\"2.00\" data-tug-head-x=\"-2.00\" data-tug-head-y=\"2.00\" data-tug-head-rotation=\"-3.00\" data-tug-gaze-x=\"2.00\" data-tug-gaze-y=\"1.00\" data-tug-left-eye-open=\"0.720\" data-tug-right-eye-open=\"0.820\" data-tug-focus-mouth=\"0.000\" data-tug-mouth-width=\"18.00\" data-tug-mouth-height=\"16.00\" data-tug-mouth-y=\"182.00\" data-tug-mouth-rotation=\"-2.00\" data-tugdeep-head-x=\"-3.00\" data-tugdeep-head-y=\"3.00\" data-tugdeep-head-rotation=\"-5.00\" data-tugdeep-gaze-x=\"1.00\" data-tugdeep-gaze-y=\"1.50\" data-tugdeep-left-eye-open=\"0.580\" data-tugdeep-right-eye-open=\"0.700\" data-tugdeep-focus-mouth=\"0.000\" data-tugdeep-mouth-width=\"22.00\" data-tugdeep-mouth-height=\"13.00\" data-tugdeep-mouth-y=\"183.00\" data-tugdeep-mouth-rotation=\"-4.00\" data-wallcontact-head-x=\"0.00\" data-wallcontact-head-y=\"0.00\" data-wallcontact-head-rotation=\"0.00\" data-wallcontact-gaze-x=\"0.00\" data-wallcontact-gaze-y=\"-1.00\" data-wallcontact-left-eye-open=\"1.080\" data-wallcontact-right-eye-open=\"1.080\" data-wallcontact-focus-mouth=\"1.000\" data-wallcontact-mouth-width=\"12.00\" data-wallcontact-mouth-height=\"18.00\" data-wallcontact-mouth-y=\"181.00\" data-wallcontact-mouth-rotation=\"0.00\" data-wallleanleft-head-x=\"1.00\" data-wallleanleft-head-y=\"0.00\" data-wallleanleft-head-rotation=\"3.00\" data-wallleanleft-gaze-x=\"3.00\" data-wallleanleft-gaze-y=\"-0.50\" data-wallleanleft-left-eye-open=\"0.700\" data-wallleanleft-right-eye-open=\"0.880\" data-wallleanleft-focus-mouth=\"1.000\" data-wallleanleft-mouth-width=\"23.00\" data-wallleanleft-mouth-height=\"7.00\" data-wallleanleft-mouth-y=\"182.00\" data-wallleanleft-mouth-rotation=\"4.00\" data-walltravelright-head-x=\"1.00\" data-walltravelright-head-y=\"0.00\" data-walltravelright-head-rotation=\"-3.00\" data-walltravelright-gaze-x=\"3.00\" data-walltravelright-gaze-y=\"0.00\" data-walltravelright-left-eye-open=\"0.930\" data-walltravelright-right-eye-open=\"1.030\" data-walltravelright-focus-mouth=\"1.000\" data-walltravelright-mouth-width=\"14.00\" data-walltravelright-mouth-height=\"15.00\" data-walltravelright-mouth-y=\"181.00\" data-walltravelright-mouth-rotation=\"0.00\" data-walllowleft-head-x=\"-1.00\" data-walllowleft-head-y=\"2.00\" data-walllowleft-head-rotation=\"3.00\" data-walllowleft-gaze-x=\"-3.00\" data-walllowleft-gaze-y=\"3.00\" data-walllowleft-left-eye-open=\"0.980\" data-walllowleft-right-eye-open=\"0.760\" data-walllowleft-focus-mouth=\"1.000\" data-walllowleft-mouth-width=\"20.00\" data-walllowleft-mouth-height=\"8.00\" data-walllowleft-mouth-y=\"182.00\" data-walllowleft-mouth-rotation=\"-5.00\" data-walllowright-head-x=\"1.00\" data-walllowright-head-y=\"2.00\" data-walllowright-head-rotation=\"-3.00\" data-walllowright-gaze-x=\"3.00\" data-walllowright-gaze-y=\"3.00\" data-walllowright-left-eye-open=\"0.760\" data-walllowright-right-eye-open=\"0.980\" data-walllowright-focus-mouth=\"1.000\" data-walllowright-mouth-width=\"20.00\" data-walllowright-mouth-height=\"8.00\" data-walllowright-mouth-y=\"182.00\" data-walllowright-mouth-rotation=\"5.00\"><rect id=\"fr-b-mime-face-paint\" x=\"114\" y=\"104\" width=\"92\" height=\"96\" rx=\"30\" fill=\"#f2eee7\" /><ellipse id=\"fr-b-mime-cheek-makeup-left\" cx=\"124\" cy=\"174\" rx=\"7\" ry=\"4.5\" fill=\"#e88982\" opacity=\".68\" /><ellipse id=\"fr-b-mime-cheek-makeup-right\" cx=\"190\" cy=\"174\" rx=\"7\" ry=\"4.5\" fill=\"#e88982\" opacity=\".68\" /><g id=\"fr-b-mime-eye-system-left\" class=\"rig-eye-system rig-eye-system-left\"><rect id=\"fr-b-mime-eye-makeup-left\" x=\"124.5\" y=\"128.5\" width=\"28\" height=\"40\" rx=\"14\" fill=\"#343434\" /><g id=\"fr-b-mime-eye-left\" class=\"rig-eye rig-eye-left\"><rect id=\"fr-b-mime-eye-left-white\" x=\"127\" y=\"131\" width=\"23\" height=\"35\" rx=\"11.5\" fill=\"#fffefe\" /><g id=\"fr-b-mime-pupil-left\" class=\"rig-pupil rig-pupil-left\"><rect id=\"fr-b-mime-pupil-left-core\" x=\"135\" y=\"140\" width=\"8\" height=\"19\" rx=\"4\" fill=\"#252625\" /></g></g></g><g id=\"fr-b-mime-eye-system-right\" class=\"rig-eye-system rig-eye-system-right\"><rect id=\"fr-b-mime-eye-makeup-right\" x=\"161.5\" y=\"128.5\" width=\"28\" height=\"40\" rx=\"14\" fill=\"#343434\" /><g id=\"fr-b-mime-eye-right\" class=\"rig-eye rig-eye-right\"><rect id=\"fr-b-mime-eye-right-white\" x=\"164\" y=\"131\" width=\"23\" height=\"35\" rx=\"11.5\" fill=\"#fffefe\" /><g id=\"fr-b-mime-pupil-right\" class=\"rig-pupil rig-pupil-right\"><rect id=\"fr-b-mime-pupil-right-core\" x=\"172\" y=\"140\" width=\"8\" height=\"19\" rx=\"4\" fill=\"#252625\" /></g></g></g><ellipse id=\"fr-b-mime-nose\" cx=\"157\" cy=\"167\" rx=\"8\" ry=\"9\" fill=\"#dd896e\" /><path id=\"fr-b-mime-mouth-smile\" class=\"rig-mouth rig-mouth-idle\" d=\"M157 181 A17 13 0 0 0 178 176\" fill=\"none\" stroke=\"#a43e43\" stroke-width=\"5.5\" stroke-linecap=\"round\" /><g id=\"fr-b-mime-mouth-o\" class=\"rig-mouth rig-mouth-play\" transform=\"rotate(0 157 181)\"><rect id=\"fr-b-mime-mouth-pull-shape\" x=\"150\" y=\"175\" width=\"14\" height=\"12\" rx=\"6\" fill=\"#71383b\" /><ellipse id=\"fr-b-mime-mouth-pull-highlight\" cx=\"157\" cy=\"186\" rx=\"3.2\" ry=\"1.7\" fill=\"#e24b4f\" opacity=\".25\" /></g><g id=\"fr-b-mime-mouth-wall-focus\" class=\"rig-mouth rig-mouth-wall\" opacity=\"0\" transform=\"rotate(0 157 181)\"><rect id=\"fr-b-mime-mouth-wall-shape\" x=\"150\" y=\"175\" width=\"14\" height=\"12\" rx=\"6\" fill=\"#71383b\" /><ellipse id=\"fr-b-mime-mouth-wall-highlight\" cx=\"157\" cy=\"186\" rx=\"3.2\" ry=\"1.7\" fill=\"#e24b4f\" opacity=\"0\" /></g></g><g id=\"fr-b-mime-hat\" class=\"rig-hat\"><ellipse cx=\"158\" cy=\"96\" rx=\"58\" ry=\"28\" transform=\"rotate(6 158 96)\" fill=\"#252625\" /><rect x=\"153\" y=\"63\" width=\"14\" height=\"21\" rx=\"7\" transform=\"rotate(-12 160 74)\" fill=\"#252625\" /></g></g>\n\n\n</g>\n</svg>\n";
  function shortestAngleDelta(from,to){
    let delta=to-from;
    while(delta>180) delta-=360;
    while(delta<=-180) delta+=360;
    return delta;
  }

  function smoothPoseMix(value){
    const t=Math.min(1,Math.max(0,value));
    return t*t*(3-2*t);
  }

  function jointRotation(part,pose){
    const value=Number(part.getAttribute(`data-${pose}-rotation`));
    return Number.isFinite(value)?value:0;
  }

  function applyJointSegment(svg,fromPose,toPose,mix){
    svg.querySelectorAll('.rig-leg-motion,.rig-foot-motion').forEach(part=>{
      if(part.closest('.rig-articulated-leg')) return;
      const from=jointRotation(part,fromPose);
      const to=jointRotation(part,toPose);
      const angle=from+shortestAngleDelta(from,to)*mix;
      part.setAttribute('transform',`rotate(${angle.toFixed(2)})`);
    });
  }

  function legPosePoint(leg,pose,part){
    const x=Number(leg.getAttribute(`data-${pose}-${part}-x`));
    const y=Number(leg.getAttribute(`data-${pose}-${part}-y`));
    const idleX=Number(leg.getAttribute(`data-idle-${part}-x`));
    const idleY=Number(leg.getAttribute(`data-idle-${part}-y`));
    return {
      x:Number.isFinite(x)?x:(Number.isFinite(idleX)?idleX:0),
      y:Number.isFinite(y)?y:(Number.isFinite(idleY)?idleY:0)
    };
  }

  function legPoseFootRotation(leg,pose){
    const value=Number(leg.getAttribute(`data-${pose}-foot-rotation`));
    const idle=Number(leg.getAttribute('data-idle-foot-rotation'));
    return Number.isFinite(value)?value:(Number.isFinite(idle)?idle:0);
  }

  function applyArticulatedLegSegment(svg,fromPose,toPose,mix){
    svg.querySelectorAll('.rig-articulated-leg').forEach(leg=>{
      const side=leg.id.endsWith('-left')?'left':'right';
      const radii={
        shoulder:Number(leg.getAttribute('data-hip-radius'))||0,
        elbow:Number(leg.getAttribute('data-knee-radius'))||0,
        wrist:Number(leg.getAttribute('data-ankle-radius'))||0
      };
      const fromKnee=legPosePoint(leg,fromPose,'knee');
      const toKnee=legPosePoint(leg,toPose,'knee');
      const fromAnkle=legPosePoint(leg,fromPose,'ankle');
      const toAnkle=legPosePoint(leg,toPose,'ankle');
      const knee={x:mixNumber(fromKnee.x,toKnee.x,mix),y:mixNumber(fromKnee.y,toKnee.y,mix)};
      const ankle={x:mixNumber(fromAnkle.x,toAnkle.x,mix),y:mixNumber(fromAnkle.y,toAnkle.y,mix)};
      const fromFoot=legPoseFootRotation(leg,fromPose);
      const toFoot=legPoseFootRotation(leg,toPose);
      const footRotation=fromFoot+shortestAngleDelta(fromFoot,toFoot)*mix;
      const path=svg.querySelector(`#fr-b-mime-leg-path-${side}`);
      const ankleAnchor=svg.querySelector(`#fr-b-mime-ankle-${side}`);
      const foot=svg.querySelector(`#fr-b-mime-foot-motion-${side}`);
      if(path) path.setAttribute('d',variableWidthLimbPathData({x:0,y:0},knee,ankle,radii));
      if(ankleAnchor) ankleAnchor.setAttribute('transform',`translate(${ankle.x.toFixed(2)} ${ankle.y.toFixed(2)})`);
      if(foot) foot.setAttribute('transform',`rotate(${footRotation.toFixed(2)})`);
    });
  }

  function armPosePoint(arm,pose,part){
    const x=Number(arm.getAttribute(`data-${pose}-${part}-x`));
    const y=Number(arm.getAttribute(`data-${pose}-${part}-y`));
    return {x:Number.isFinite(x)?x:0,y:Number.isFinite(y)?y:0};
  }

  function mixNumber(from,to,mix){
    return from+(to-from)*mix;
  }

  function armCenterlineSamples(shoulder,elbow,wrist){
    const landmarks=[shoulder,elbow,wrist];
    const samples=[];
    const stepsPerSegment=12;
    for(let segment=0;segment<landmarks.length-1;segment++){
      const p0=landmarks[Math.max(0,segment-1)];
      const p1=landmarks[segment];
      const p2=landmarks[segment+1];
      const p3=landmarks[Math.min(landmarks.length-1,segment+2)];
      for(let index=0;index<stepsPerSegment;index++){
        if(segment>0&&index===0) continue;
        const t=index/stepsPerSegment;
        const t2=t*t;
        const t3=t2*t;
        samples.push({
          x:.5*(2*p1.x+(-p0.x+p2.x)*t+(2*p0.x-5*p1.x+4*p2.x-p3.x)*t2+(-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
          y:.5*(2*p1.y+(-p0.y+p2.y)*t+(2*p0.y-5*p1.y+4*p2.y-p3.y)*t2+(-p0.y+3*p1.y-3*p2.y+p3.y)*t3)
        });
      }
    }
    samples.push({x:wrist.x,y:wrist.y});
    return samples;
  }
  function variableWidthLimbPathData(shoulder,elbow,wrist,radii){
    const samples=armCenterlineSamples(shoulder,elbow,wrist);
    const lengths=[0];
    for(let index=1;index<samples.length;index++){
      lengths.push(lengths[lengths.length-1]+Math.hypot(samples[index].x-samples[index-1].x,samples[index].y-samples[index-1].y));
    }
    const totalLength=Math.max(.001,lengths[lengths.length-1]);
    const incoming=Math.hypot(elbow.x-shoulder.x,elbow.y-shoulder.y);
    const outgoing=Math.hypot(wrist.x-elbow.x,wrist.y-elbow.y);
    const elbowFraction=incoming/Math.max(.001,incoming+outgoing);
    const left=[];
    const right=[];
    samples.forEach((point,index)=>{
      const previous=samples[Math.max(0,index-1)];
      const next=samples[Math.min(samples.length-1,index+1)];
      const tangentLength=Math.max(.001,Math.hypot(next.x-previous.x,next.y-previous.y));
      const normal={x:-(next.y-previous.y)/tangentLength,y:(next.x-previous.x)/tangentLength};
      const progress=lengths[index]/totalLength;
      const radius=progress<=elbowFraction
        ? mixNumber(radii.shoulder,radii.elbow,smoothPoseMix(progress/Math.max(.001,elbowFraction)))
        : mixNumber(radii.elbow,radii.wrist,smoothPoseMix((progress-elbowFraction)/Math.max(.001,1-elbowFraction)));
      left.push({x:point.x+normal.x*radius,y:point.y+normal.y*radius});
      right.push({x:point.x-normal.x*radius,y:point.y-normal.y*radius});
    });
    return `M${left[0].x.toFixed(2)} ${left[0].y.toFixed(2)} ${left.slice(1).map(point=>`L${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ')} ${right.reverse().map(point=>`L${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ')} Z`;
  }

  function taperedSegmentPathData(start,end,startRadius,endRadius){
    const length=Math.max(.001,Math.hypot(end.x-start.x,end.y-start.y));
    const normal={x:-(end.y-start.y)/length,y:(end.x-start.x)/length};
    const points=[
      {x:start.x+normal.x*startRadius,y:start.y+normal.y*startRadius},
      {x:end.x+normal.x*endRadius,y:end.y+normal.y*endRadius},
      {x:end.x-normal.x*endRadius,y:end.y-normal.y*endRadius},
      {x:start.x-normal.x*startRadius,y:start.y-normal.y*startRadius}
    ];
    return `M${points.map(point=>`${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' L')} Z`;
  }

  function forearmBandPathData(elbow,wrist,radii,length,overlap){
    const forearmLength=Math.max(.001,Math.hypot(wrist.x-elbow.x,wrist.y-elbow.y));
    const unit={x:(wrist.x-elbow.x)/forearmLength,y:(wrist.y-elbow.y)/forearmLength};
    const endDistance=Math.max(0,forearmLength-overlap);
    const startDistance=Math.max(0,endDistance-length);
    const start={x:elbow.x+unit.x*startDistance,y:elbow.y+unit.y*startDistance};
    const end={x:elbow.x+unit.x*endDistance,y:elbow.y+unit.y*endDistance};
    const startRadius=mixNumber(radii.elbow,radii.wrist,startDistance/forearmLength)+.6;
    const endRadius=mixNumber(radii.elbow,radii.wrist,endDistance/forearmLength)+.6;
    return taperedSegmentPathData(start,end,startRadius,endRadius);
  }

  function armPoseHand(arm,pose){
    const value=Number(arm.getAttribute(`data-${pose}-hand-pose`));
    return Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
  }

  const MIME_DANCE_HAND_ARTS=['lucy-raised','lucy-low','lin-right'];

  function armPoseHandArt(arm,pose){
    const value=arm.getAttribute(`data-${pose}-hand-art`)||'base';
    return MIME_DANCE_HAND_ARTS.includes(value)?value:'base';
  }

  function armPoseHandRotationOffset(arm,pose){
    const value=Number(arm.getAttribute(`data-${pose}-hand-rotation-offset`));
    return Number.isFinite(value)?value:0;
  }

  function armPoseHandScale(arm,pose){
    const value=Number(arm.getAttribute(`data-${pose}-hand-scale`));
    return Number.isFinite(value)&&value>0?value:1;
  }

  function mimeHandWeights(handPose){
    const value=Math.max(0,Math.min(1,handPose));
    if(value<=.52){
      const reach=smoothPoseMix(value/.52);
      return {idle:1-reach,reach,grip:0};
    }
    const grip=smoothPoseMix((value-.52)/.48);
    return {idle:0,reach:1-grip,grip};
  }

  function applyMimeHandPose(hand,handPose,fromArt='base',toArt='base',artMix=1){
    if(!hand) return;
    const value=Math.max(0,Math.min(1,handPose));
    const weights=mimeHandWeights(value);
    const primary=weights.reach>=.5?'reach':weights.grip>.5?'grip':'idle';
    const normalizeArt=art=>MIME_DANCE_HAND_ARTS.includes(art)?art:'base';
    const sourceArt=normalizeArt(fromArt);
    const targetArt=normalizeArt(toArt);
    // Never cross-fade two differently shaped hand silhouettes. Partial
    // opacity exposes the dark sleeve/background along their non-overlapping
    // edges and reads as a bite or hole in the hand during dance transitions.
    // Keep exactly one complete silhouette visible while the wrist and arm
    // geometry continue to interpolate smoothly.
    const blend=sourceArt===targetArt?1:smoothPoseMix(artMix);
    const selectedArt=sourceArt===targetArt
      ? sourceArt
      : (blend<.5?sourceArt:targetArt);
    const artWeights=Object.fromEntries(MIME_DANCE_HAND_ARTS.map(art=>[art,0]));
    const baseOpacity=selectedArt==='base'?1:0;
    if(selectedArt!=='base') artWeights[selectedArt]=1;
    const shape=hand.querySelector('.rig-hand-continuous');
    if(shape){
      shape.setAttribute('data-hand-pose',value.toFixed(3));
      shape.setAttribute('data-hand-art',selectedArt);
    }
    for(const pose of ['idle','reach','grip']){
      const art=hand.querySelector(`.rig-hand-pose-${pose}`);
      if(art) art.setAttribute('opacity',pose===primary?String(baseOpacity):'0');
    }
    for(const artName of MIME_DANCE_HAND_ARTS){
      const art=hand.querySelector(`.rig-hand-dance-${artName}`);
      if(art) art.setAttribute('opacity',artWeights[artName].toFixed(3));
    }
  }

  function applyArticulatedArmSegment(svg,fromPose,toPose,mix){
    svg.querySelectorAll('.rig-articulated-arm').forEach(arm=>{
      const side=arm.id.endsWith('-left')?'left':'right';
      const shoulderX=Number(arm.getAttribute('data-shoulder-x'))||0;
      const shoulderY=Number(arm.getAttribute('data-shoulder-y'))||0;
      const radii={
        shoulder:Number(arm.getAttribute('data-shoulder-radius'))||0,
        elbow:Number(arm.getAttribute('data-elbow-radius'))||0,
        wrist:Number(arm.getAttribute('data-wrist-radius'))||0
      };
      const bandLength=Number(arm.getAttribute('data-band-length'))||0;
      const bandOverlap=Number(arm.getAttribute('data-band-overlap'))||0;
      const fromElbow=armPosePoint(arm,fromPose,'elbow');
      const toElbow=armPosePoint(arm,toPose,'elbow');
      const fromWrist=armPosePoint(arm,fromPose,'wrist');
      const toWrist=armPosePoint(arm,toPose,'wrist');
      const fromHandPose=armPoseHand(arm,fromPose);
      const toHandPose=armPoseHand(arm,toPose);
      const fromHandArt=armPoseHandArt(arm,fromPose);
      const toHandArt=armPoseHandArt(arm,toPose);
      const fromHandRotationOffset=armPoseHandRotationOffset(arm,fromPose);
      const toHandRotationOffset=armPoseHandRotationOffset(arm,toPose);
      const fromHandScale=armPoseHandScale(arm,fromPose);
      const toHandScale=armPoseHandScale(arm,toPose);
      const fromWall=fromPose.startsWith('wall');
      const toWall=toPose.startsWith('wall');

      const wall=fromWall||toWall;
      const hauling=p=>p==='pull'||p==='tug'||p==='tugdeep';
      const braced=hauling(fromPose)&&hauling(toPose);
      const delta=(a,b)=>({x:a.x-b.x,y:a.y-b.y});
      const polar=(a,b)=>{
        const angle=v=>Math.atan2(v.y,v.x)*180/Math.PI;
        const rad=(angle(a)+shortestAngleDelta(angle(a),angle(b))*mix)*Math.PI/180;
        const length=mixNumber(Math.hypot(a.x,a.y),Math.hypot(b.x,b.y),mix);
        return {x:length*Math.cos(rad),y:length*Math.sin(rad)};
      };
      const lerp=(a,b)=>({x:mixNumber(a.x,b.x,mix),y:mixNumber(a.y,b.y,mix)});
      const shoulder={x:shoulderX,y:shoulderY};
      const upper=(wall||braced?lerp:polar)(delta(fromElbow,shoulder),delta(toElbow,shoulder));
      let elbowX=shoulderX+upper.x, elbowY=shoulderY+upper.y;
      const fore=(braced?lerp:polar)(delta(fromWrist,fromElbow),delta(toWrist,toElbow));
      const wristX=elbowX+fore.x,wristY=elbowY+fore.y;
      if(wall){
        const missing=Math.max(0,28-Math.hypot(upper.x,upper.y));
        elbowX+=(side==='left'?-1:1)*.78*missing;
        elbowY+=.47*missing;
      }
      let handMix=mix;
      if(!fromWall&&toWall) handMix=smoothPoseMix(Math.min(1,mix/.45));
      else if(fromWall&&!toWall) handMix=smoothPoseMix(Math.max(0,(mix-.78)/.22));
      const handPose=mixNumber(fromHandPose,toHandPose,handMix);
      const handRotationOffset=fromHandRotationOffset+shortestAngleDelta(fromHandRotationOffset,toHandRotationOffset)*mix;
      const handScale=mixNumber(fromHandScale,toHandScale,mix);
      const forearmAbsolute=Math.atan2(fore.y,fore.x)*180/Math.PI;
      const handRotation=forearmAbsolute+handRotationOffset;
      const sleeve=svg.querySelector(`#fr-b-mime-arm-sleeve-${side}`);
      const elbow=svg.querySelector(`#fr-b-mime-elbow-${side}`);
      const band=svg.querySelector(`#fr-b-mime-sleeve-band-${side}`);
      const hand=svg.querySelector(`#fr-b-mime-hand-${side}`);
      const forearmLength=Math.max(.001,Math.hypot(wristX-elbowX,wristY-elbowY));
      const forearmUnit={x:(wristX-elbowX)/forearmLength,y:(wristY-elbowY)/forearmLength};
      const sleeveWrist={x:wristX,y:wristY};
      const sleevePath=variableWidthLimbPathData(
        {x:shoulderX,y:shoulderY},
        {x:elbowX,y:elbowY},
        sleeveWrist,
        radii
      );
      if(sleeve) sleeve.setAttribute('d',sleevePath);
      if(elbow){
        elbow.setAttribute('transform',`translate(${elbowX.toFixed(2)} ${elbowY.toFixed(2)})`);
      }
      if(band){
        band.setAttribute('d',forearmBandPathData(
            {x:elbowX,y:elbowY},
            {x:wristX,y:wristY},
            radii,
            bandLength,
            bandOverlap
          ));
      }
      if(hand){
        hand.setAttribute('transform',`translate(${wristX.toFixed(2)} ${wristY.toFixed(2)}) rotate(${handRotation.toFixed(2)}) scale(${handScale.toFixed(3)})`);
        applyMimeHandPose(hand,handPose,fromHandArt,toHandArt,mix);
      }
    });
  }

  function rootPoseNumber(root,pose,axis){
    const value=Number(root.getAttribute(`data-${pose}-${axis}`));
    return Number.isFinite(value)?value:0;
  }

  function applyMimeRootSegment(svg,fromPose,toPose,mix){
    const root=svg.querySelector('#fr-b-mime-character-motion');
    if(!root) return;
    const fromX=rootPoseNumber(root,fromPose,'x');
    const toX=rootPoseNumber(root,toPose,'x');
    const fromY=rootPoseNumber(root,fromPose,'y');
    const toY=rootPoseNumber(root,toPose,'y');
    const fromRotation=rootPoseNumber(root,fromPose,'rotation');
    const toRotation=rootPoseNumber(root,toPose,'rotation');
    const x=fromX+(toX-fromX)*mix;
    const y=fromY+(toY-fromY)*mix;
    const rotation=fromRotation+shortestAngleDelta(fromRotation,toRotation)*mix;
    const pivotX=Number(root.getAttribute('data-pivot-x'))||164;
    const pivotY=Number(root.getAttribute('data-pivot-y'))||388;
    root.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotation.toFixed(2)} ${pivotX.toFixed(2)} ${pivotY.toFixed(2)})`);
  }

  function shadowPoseNumber(shadow,pose,axis,fallback){
    const value=Number(shadow.getAttribute(`data-${pose}-${axis}`));
    return Number.isFinite(value)?value:fallback;
  }

  function applyMimeShadowSegment(svg,fromPose,toPose,mix){
    const shadow=svg.querySelector('#fr-b-mime-shadow');
    if(!shadow) return;
    const centerX=Number(shadow.getAttribute('data-center-x'))||160;
    const centerY=Number(shadow.getAttribute('data-center-y'))||452;
    const x=mixNumber(shadowPoseNumber(shadow,fromPose,'x',0),shadowPoseNumber(shadow,toPose,'x',0),mix);
    const y=mixNumber(shadowPoseNumber(shadow,fromPose,'y',0),shadowPoseNumber(shadow,toPose,'y',0),mix);
    const scaleX=mixNumber(shadowPoseNumber(shadow,fromPose,'scale-x',1),shadowPoseNumber(shadow,toPose,'scale-x',1),mix);
    const scaleY=mixNumber(shadowPoseNumber(shadow,fromPose,'scale-y',1),shadowPoseNumber(shadow,toPose,'scale-y',1),mix);
    const opacity=mixNumber(shadowPoseNumber(shadow,fromPose,'opacity',.62),shadowPoseNumber(shadow,toPose,'opacity',.62),mix);
    shadow.setAttribute('transform',`translate(${(centerX+x).toFixed(2)} ${(centerY+y).toFixed(2)}) scale(${scaleX.toFixed(3)} ${scaleY.toFixed(3)}) translate(${-centerX} ${-centerY})`);
    shadow.setAttribute('opacity',opacity.toFixed(3));
  }

  function facePoseNumber(face,pose,axis,fallback){
    const raw=face.getAttribute(`data-${pose}-${axis}`);
    if(raw!==null&&raw!==''){
      const value=Number(raw);
      if(Number.isFinite(value)) return value;
    }
    const idleRaw=face.getAttribute(`data-idle-${axis}`);
    if(idleRaw!==null&&idleRaw!==''){
      const idle=Number(idleRaw);
      if(Number.isFinite(idle)) return idle;
    }
    return fallback;
  }

  function applyMimeEyeGeometry(svg,side,openness){
    const eyeCenterY=148.5;
    const pupilCenterY=149.5;
    const eye=svg.querySelector(`#fr-b-mime-eye-${side}`);
    const makeup=svg.querySelector(`#fr-b-mime-eye-makeup-${side}`);
    const white=svg.querySelector(`#fr-b-mime-eye-${side}-white`);
    const pupil=svg.querySelector(`#fr-b-mime-pupil-${side}-core`);
    const open=Math.max(.48,Math.min(1.12,openness));
    const eyeHeight=35*open;
    const makeupHeight=eyeHeight+5;
    const pupilHeight=19*Math.min(1,open);
    if(eye) eye.removeAttribute('transform');
    if(makeup){
      makeup.setAttribute('y',(eyeCenterY-makeupHeight/2).toFixed(2));
      makeup.setAttribute('height',makeupHeight.toFixed(2));
      makeup.setAttribute('rx',Math.min(14,makeupHeight/2).toFixed(2));
    }
    if(white){
      white.setAttribute('y',(eyeCenterY-eyeHeight/2).toFixed(2));
      white.setAttribute('height',eyeHeight.toFixed(2));
      white.setAttribute('rx',Math.min(11.5,eyeHeight/2).toFixed(2));
    }
    if(pupil){
      pupil.setAttribute('y',(pupilCenterY-pupilHeight/2).toFixed(2));
      pupil.setAttribute('height',pupilHeight.toFixed(2));
      pupil.setAttribute('rx',Math.min(4,pupilHeight/2).toFixed(2));
    }
  }

  function applyMimeMouthGeometry(svg,selectors,width,height,y,rotation,opacity){
    const group=svg.querySelector(selectors.group);
    const shape=svg.querySelector(selectors.shape);
    const highlight=svg.querySelector(selectors.highlight);
    if(!group) return;
    const centerX=157;
    const safeWidth=Math.max(7,width);
    const safeHeight=Math.max(4,height);
    group.setAttribute('opacity',opacity.toFixed(3));
    group.setAttribute('transform',`rotate(${rotation.toFixed(2)} ${centerX} ${y.toFixed(2)})`);
    if(shape){
      shape.setAttribute('x',(centerX-safeWidth/2).toFixed(2));
      shape.setAttribute('y',(y-safeHeight/2).toFixed(2));
      shape.setAttribute('width',safeWidth.toFixed(2));
      shape.setAttribute('height',safeHeight.toFixed(2));
      shape.setAttribute('rx',Math.min(safeWidth/2,safeHeight/2).toFixed(2));
    }
    if(highlight){
      const openAmount=Math.max(0,Math.min(1,(safeHeight-10)/7));
      highlight.setAttribute('cx',centerX.toFixed(2));
      highlight.setAttribute('cy',(y+safeHeight*.25).toFixed(2));
      highlight.setAttribute('rx',Math.min(3.2,safeWidth*.24).toFixed(2));
      highlight.setAttribute('ry',Math.min(1.7,safeHeight*.11).toFixed(2));
      highlight.setAttribute('opacity',(openAmount*opacity).toFixed(3));
    }
  }

  function applyMimeWallMouthGeometry(svg,width,height,y,rotation,opacity){
    applyMimeMouthGeometry(svg,{
      group:'#fr-b-mime-mouth-wall-focus',
      shape:'#fr-b-mime-mouth-wall-shape',
      highlight:'#fr-b-mime-mouth-wall-highlight'
    },width,height,y,rotation,opacity);
  }

  function applyMimePlayMouthGeometry(svg,width,height,y,rotation){
    applyMimeMouthGeometry(svg,{
      group:'#fr-b-mime-mouth-o',
      shape:'#fr-b-mime-mouth-pull-shape',
      highlight:'#fr-b-mime-mouth-pull-highlight'
    },width,height,y,rotation,1);
  }

  function applyMimeFaceSegment(svg,fromPose,toPose,mix){
    const face=svg.querySelector('#fr-b-mime-face');
    const head=svg.querySelector('#fr-b-mime-head');
    if(!face||!head) return;
    const value=(axis,fallback)=>mixNumber(
      facePoseNumber(face,fromPose,axis,fallback),
      facePoseNumber(face,toPose,axis,fallback),
      mix
    );
    const headX=value('head-x',0);
    const headY=value('head-y',0);
    const headRotation=value('head-rotation',0);
    const gazeX=value('gaze-x',0);
    const gazeY=value('gaze-y',0);
    const leftEyeOpen=value('left-eye-open',1);
    const rightEyeOpen=value('right-eye-open',1);
    const focusMouth=Math.max(0,Math.min(1,value('focus-mouth',0)));
    const mouthWidth=value('mouth-width',14);
    const mouthHeight=value('mouth-height',12);
    const mouthY=value('mouth-y',181);
    const mouthRotation=value('mouth-rotation',0);
    head.setAttribute('transform',`translate(${headX.toFixed(2)} ${headY.toFixed(2)}) rotate(${headRotation.toFixed(2)} 160 200)`);
    applyMimeEyeGeometry(svg,'left',leftEyeOpen);
    applyMimeEyeGeometry(svg,'right',rightEyeOpen);
    for(const side of ['left','right']){
      const pupil=svg.querySelector(`#fr-b-mime-pupil-${side}`);
      if(pupil) pupil.setAttribute('transform',`translate(${gazeX.toFixed(2)} ${gazeY.toFixed(2)})`);
    }
    const smile=svg.querySelector('#fr-b-mime-mouth-smile');
    const fromWall=fromPose.startsWith('wall');
    const toWall=toPose.startsWith('wall');
    let smileOpacity=1-focusMouth;
    let focusOpacity=focusMouth;
    if(!fromWall&&toWall){
      const useWallMouth=mix>=.18;
      smileOpacity=useWallMouth?0:1;
      focusOpacity=useWallMouth?1:0;
    }else if(fromWall&&!toWall){
      const useIdleMouth=mix>=.82;
      smileOpacity=useIdleMouth?1:0;
      focusOpacity=useIdleMouth?0:1;
    }
    if(smile) smile.setAttribute('opacity',smileOpacity.toFixed(3));
    applyMimePlayMouthGeometry(svg,mouthWidth,mouthHeight,mouthY,mouthRotation);
    applyMimeWallMouthGeometry(svg,mouthWidth,mouthHeight,mouthY,mouthRotation,focusOpacity);
  }

function mimeFrame(svg,state,progress){
    const timeline=state==='play'
      ? {duration:2600,frames:[[0,'idle'],[.12,'pull'],[.24,'tug'],[.36,'pull'],[.48,'tugdeep'],[.60,'pull'],[.72,'tugdeep'],[.84,'tug'],[1,'idle']]}
        : state==='dance'
          ? {duration:2200,frames:[[0,'idle'],[.12,'danceleft'],[.26,'danceright'],[.40,'danceleft'],[.54,'danceright'],[.68,'danceopen'],[.80,'dancejump'],[.88,'danceopen'],[1,'idle']]}
          : state==='wall'
          ? {duration:2800,frames:[[0,'idle'],[.12,'wallcontact'],[.30,'wallleanleft'],[.47,'walltravelright'],[.66,'walllowleft'],[.84,'walllowright'],[1,'idle']]}
            : {duration:1100,frames:[[0,'idle'],[1,'idle']]};
      let index=0;
      while(index+1<timeline.frames.length && progress>timeline.frames[index+1][0]) index++;
      const current=timeline.frames[index];
      const next=timeline.frames[Math.min(index+1,timeline.frames.length-1)];
      const span=Math.max(.0001,next[0]-current[0]);
      const mix=smoothPoseMix((progress-current[0])/span);
      applyJointSegment(svg,current[1],next[1],mix);
      applyArticulatedLegSegment(svg,current[1],next[1],mix);
      applyArticulatedArmSegment(svg,current[1],next[1],mix);
      applyMimeRootSegment(svg,current[1],next[1],mix);
      applyMimeShadowSegment(svg,current[1],next[1],mix);
      applyMimeFaceSegment(svg,current[1],next[1],mix);
}
// Special Mime performance. Keep the original rig and timeline intact.
function mountFlex(h){
 const f='fr-b-mime-';
 const put=(node,id,art,first=false)=>{
   let g=document.createElementNS(h.svg.namespaceURI,'g');
   g.id=id;g.innerHTML=art;g.setAttribute('display','none');h.nodes[id]=g;
   node.insertBefore(g,first?node.firstChild:null);
 };
 for(let i=0;i<2;i++){
  const side=i?'right':'left',arm=h.nodes[f+'arm-'+side];
  put(arm,'elbowFlex'+i,C(0,0,8.8,'252625'),true);
  put(arm,'biceps'+i,P('M0 0','252625'),true);
  put(arm,'flexGlove'+i,
   rimPath('M-7 2C-12 0 -16 -7 -15 -14C-15 -18 -13 -20 -10 -20C-9 -24 -4 -25 0 -23C4 -25 10 -23 11 -19C16 -17 16 -10 12 -5L7 2Z','eee9e2','b8afa6',1.85)+
   P('M-13 -6C-17 -13 -15 -18 -10 -18Q-6 -18 -3 -15C1 -12 -2 -9 -6 -10Q-10 -11 -10 -6Z','cfc4b9'));
  put(arm,'flexFlash'+i,star(0,0,12,'ffae13')+star(15,14,6,'ffce37'));
 }
 put(h.nodes[f+'face'],'flexOh',E(160,180,6,7,'89383b')+E(160,184,3.6,2.5,'ee6f64'));
 put(h.nodes[f+'face'],'flexBeam',P('M146 177Q161 181 175 174C176 192 151 196 146 177','87343b')+P('M151 185Q159 180 171 185Q161 194 151 185','ed6a67'));
}
function mimePower(h,t){
 const f='fr-b-mime-',nf=h.nodes;
 const set=(id,ok)=>nf[id].setAttribute('display',ok?'inline':'none');
 const prep=pulse(t,.035,.27,.51), stance=hold(t,.13,.51,2.64,3.06);
 const left=hold(t,.54,.76,1.13,1.33);
 const right=hold(t,1.19,1.39,1.77,1.96);
 const both=hold(t,1.96,2.13,2.60,2.84);
 const clutch=pulse(t,1.72,1.934,2.11),settle=pulse(t,2.73,2.94,3.19);
 const look=curve(t,.03,0,.24,-.08,.57,-.9,1,-.9,1.14,.8,1.51,.89,1.69,-.51,1.91,0,2.09,.06,2.56,.06,2.84,0);
 const lean=curve(t,.1,0,.52,-.18,.88,.82,1.11,.8,1.5,-.89,1.63,-.82,1.91,0,2.25,0,2.49,.26,2.93,0);
 const sink=13*prep+16*clutch+5*settle+3.8*stance-6*pulse(t,2.01,2.14,2.34);
 const heave=6*lean;
 h.move(f+'character-motion',heave,28+sink);
 h.move(f+'head',look*3,prep*7+7*clutch-6*both+4*settle,look*11-5*both+2*prep,160,193);
 const surprise=hold(t,.77,.91,1.66,1.84);
 const blinkFirm=max(prep,clutch,blink(t,1.19),blink(t,2.885));
 set('flexOh',max(surprise,clutch,prep)>.41);
 set('flexBeam',both>.44);
 h.show(f+'mouth-smile',max(surprise,clutch,prep)>.41||both>.44?0:1);
 for(let i=0;i<2;i++){
  const side=i?'right':'left',d=i?1:-1;
  const wink=max(blinkFirm,(1-i)*hold(t,2.19,2.29,2.53,2.66));
  h.show(f+'eye-system-'+side,wink>.72?0:1);h.show('closed'+i,wink>.72?1:0);
  h.move(f+'eye-system-'+side,0,0,0,141+37*i,148.5,1,1-.95*wink);
  h.move(f+'pupil-'+side,1+5.2*look,3.8*abs(look)-1.5*both);
  const ankle={x:d*stance*18-heave,y:103-sink-5*(pulse(t,.12+.09*i,.25+.09*i,.42+.09*i)+pulse(t,2.6+.08*i,2.81+.08*i,3.01+.08*i))};
  const knee={x:ankle.x*.52+d*(3*stance+19*prep+21*clutch+9*settle),y:57.68-sink*.52};
  const radii={shoulder:9.92,elbow:8.32,wrist:6.08};
  nf[f+'leg-path-'+side].setAttribute('d',variableWidthLimbPathData({x:0,y:0},knee,ankle,radii));
  h.move(f+'ankle-'+side,ankle.x,ankle.y);
  const first=i?1.18:.53;
  const pump=i?right:left,echo=pulse(t,first,first+.18,first+.32)+pulse(t,1.985,2.13,2.33);
  const tension=pump+both+.195*echo;
  const phase=t-i*.052;
  const reach=hold(phase,.198,.62,2.55,3.07);
  const wind=curve(phase,.02,12.095,.235,29,.455,61,.63,86,.83,79,1.66,79,1.89,61,2.08,89,2.22,82,2.60,82,2.82,42,3.11,12.095)+6*pump+3*both;
  const curl=curve(phase,.04,3.88,.19,-16,.412,98,.63,195,.74,187,1.76,187,1.91,187,2.078,185,2.28,190,2.59,190,2.83,110,3.08,3.88)+6*pump;
  const al=wind*PI/180,be=curl*PI/180;
  const S={x:160+d*37,y:204},len=57.27+11*reach,fore=59.136-7*reach-9*clutch;
  const U={x:S.x+d*len*sin(al),y:S.y+len*cos(al)};
  const H={x:U.x+d*fore*sin(be),y:U.y+fore*cos(be)};
  const q={shoulder:9.6,elbow:8.64,wrist:6.72};
  nf[f+'arm-sleeve-'+side].setAttribute('d',variableWidthLimbPathData(S,U,H,q));
  nf[f+'sleeve-band-'+side].setAttribute('d',forearmBandPathData(U,H,q,17,0));
  h.move(f+'elbow-'+side,U.x,U.y);
  set('elbowFlex'+i,reach>.2);h.move('elbowFlex'+i,U.x,U.y);
  const clench=hold(phase,.13,.3,2.77,3.03);
  h.move(f+'hand-'+side,H.x,H.y,90-d*curl,0,0,1-clench*.51,1-clench*.51);
  h.show(f+'hand-'+side,clench<.64?1:0);
  set('flexGlove'+i,clench>=.64);
  h.move('flexGlove'+i,H.x,H.y,d*(180-curl-8*reach),0,0,d*(.48+.59*clench),.48+.59*clench);
  const bulge=22*tension;
  set('biceps'+i,tension>.001);
  h.move('biceps'+i,S.x,S.y,d*(90-wind),0,0,d,1);
  h.path('biceps'+i,`M1 3 Q4 -9 14 -9 C22 -9 19 ${-9-bulge} 37 ${-9-bulge} C56 ${-9-bulge} 52 -8 60 -8 L63 3 Q35 ${10+5*tension} 1 3Z`);
  const sparkle=pulse(t,first+.09,first+.21,first+.46)+hold(t,2.057,2.2,2.37,2.66);
  set('flexFlash'+i,sparkle>.001);
  h.move('flexFlash'+i,160+d*(136+5*sparkle),168-8*sparkle,15*d*(1-sparkle),0,0,d*sparkle,sparkle);
 }
}
function playMime(h,m,t){
 const power=m===6;
 if(!power){
  for(let id of ['elbowFlex0','elbowFlex1','biceps0','biceps1','flexGlove0','flexGlove1','flexFlash0','flexFlash1','flexOh','flexBeam'])h.nodes[id].setAttribute('display','none');
  for(let side of ['left','right'])h.show('fr-b-mime-hand-'+side,1);
 }
 drawMime(h,power?0:m,t);
 if(power)mimePower(h,t);
}


// The two in-game drawings retain their source coordinates, colours and parts.
function initMime(h){
 const s=h.svg;
 for(let i=0;i<2;i++){
   const path=document.createElementNS(s.namespaceURI,'path');
   const x=141+37*i;
   path.setAttribute('d','M'+(x-10)+' 150 q10 -11 20 0');
   path.setAttribute('stroke','#252625');path.setAttribute('fill','none');
   path.setAttribute('stroke-width','4');path.setAttribute('stroke-linecap','round');
   h.nodes['fr-b-mime-face'].appendChild(path);h.nodes['closed'+i]=path;
 }
 // Additional key poses are confined to the detached preview instance.
 const poses={
   reach:[247,230,296,202, .30,-2],
   up:[254,190,245,134,.55,0],
   wave:[247,178,273,128,.52,7],
   show:[256,208,304,169,.53,5],
   open:[255,193,303,149,.54,-7]};
 for(const [key,values] of Object.entries(poses)){
  for(const part of s.querySelectorAll('.rig-articulated-arm,.rig-articulated-leg')){
   for(const a of [...part.attributes])if(a.name.startsWith('data-idle-'))part.setAttribute(a.name.replace('idle',key),a.value);
  }
  const arm=h.nodes['fr-b-mime-arm-right'];
  ['elbow-x','elbow-y','wrist-x','wrist-y','hand-pose','hand-rotation-offset'].forEach((axis,i)=>arm.setAttribute('data-'+key+'-'+axis,values[i]));
 }
}
function drawMime(h,m,t){
 const s=h.svg, f='fr-b-mime-',head=h.nodes[f+'head'],hat=h.nodes[f+'hat'];
 const state=['idle','idle','dance','play','wall','idle'][m],active=m>1&&m<5;
 s.setAttribute('class','mascot-svg mascot-svg--fr-b-mime mascot-action-'+state);
 const dur=[3.2,3.2,2.2,2.6,2.8,3.2][m],start=(3.2-dur)/2;
 const u=sat((t-start)/dur);
 mimeFrame(s,state,u);
 const wait=active?0:1, w=sin(t*TAU/3.2),b=blink(t,.46)*(m===0?1:0)+blink(t,2.96);
 const gesture=m===1||m===5,show=m===5?1:0;
 const gaze=gesture*hold(t,.18,.44,1.05,1.36);
 const tip=show*hold(t,.47,.95,1.86,2.38);
 if(gesture){
  const keys=show?[[0,'idle'],[.28,'idle'],[.52,'reach'],[.81,'open'],[.98,'show'],[1.47,'open'],[2.06,'open'],[2.35,'show'],[2.48,'reach'],[2.88,'idle'],[3.2,'idle']]:
   [[0,'idle'],[.19,'idle'],[.45,'reach'],[.70,'wave'],[.93,'up'],[1.20,'wave'],[1.44,'up'],[1.72,'wave'],[1.98,'up'],[2.22,'wave'],[2.48,'reach'],[2.82,'idle'],[3.2,'idle']];
  let i=0;while(i<keys.length-2&&keys[i+1][0]<t)i++;
  applyArticulatedArmSegment(s,keys[i][1],keys[i+1][1],ramp(t,keys[i][0],keys[i+1][0]));
 }
 const nod=gesture*(pulse(t,1.67,1.89,2.23)*7-pulse(t,1.94,2.19,2.39)*2);
 head.setAttribute('transform',head.getAttribute('transform')+` translate(0 ${wait*w*2+nod}) rotate(${wait*w*2+tip*5-6*gaze} 160 192)`);
 // The beret remains part of the head in every frame.
 hat.removeAttribute('transform');
 h.move('fanfare',0,-5*tip,0,244,70,show*hold(t,.66,.91,1.88,2.24));
 for(let i=0;i<2;i++){
  const side=i?'right':'left';
  const v=max(b,(1-i)*gesture*hold(t,1.18,1.34,1.69,1.81));
  h.move(f+'eye-system-'+side,0,0,0,141+37*i,148.5,1,1-.93*v);
  h.show(f+'eye-system-'+side,v>.72?0:1); h.show('closed'+i,v>.72?1:0);
  if(!active) h.move(f+'pupil-'+side,4.2*gaze+(!gesture?3.4*hold(t,.6,.78,1.6,1.82):0),-2.8*tip);
 }
 h.show('glints',show);burst(h,'gem',t,.7,1.1,46,5);
}
register('mime','FR','Mime','e3e5fb',['A quiet look','A wink & a wave','Victory dance','Tug of war','Invisible wall'],
 ()=>parseArt(mimeArt,'translate(66 -7.5) scale(.5875)')+G('glints',spray('gem',244,86,5))+G('fanfare',star(244,70,23)+star(270,48,9)+star(222,45,6)),playMime);
function drawFox(h,m,t){
 const react=m===5?1:0,{watch,turn,joy,beat}=cue(t,-1);
 const phase=t*TAU/3.2, b=sin(phase), idle=cos(phase)-1;
 const wave=m===1?hold(t,.25,.59,2.03,2.51):0, wink=m===1?hold(t,.68,.77,1.23,1.36):0;
 const spring=m===2?arc(t,.57,1.26)+.63*arc(t,1.49,2.05):0;
 const land=m===2?pulse(t,.28,.57,.77)+pulse(t,1.09,1.29,1.52)+.63*pulse(t,1.91,2.08,2.38):0;
 const s=m===3?1:0, r=m===4?1:0;
 const listen=s*curve(t,.25,0,.52,-1,1.09,-.95,1.49,1,1.95,.95,2.3,-.25,2.65,0);
 const flick=s*hold(t,.4,.74,2.02,2.51);
 const nose=r*hold(t,.34,.82,1.92,2.41), pop=r*pulse(t,1.27,1.53,1.87);
 const leap=r*arc(t,1.51,2.22);
 const rise=33*spring+25*leap+react*13*arc(t,1.19,1.59);
 const press=.056*land+.02*pop-.007*idle;
 const nod=(sin(phase)*1.6-10*wave+5*listen-8*nose+react*(6*turn-9*joy)+6*pop+3*spring);
 h.move('ground-shadow',0,0,0,53,201,1-rise*.007,1-rise*.008);
 h.show('ground-shadow',1-rise*.014);
 h.move('fox-full-character-rig-v24',4*listen,-rise,spring*6-leap*7-wave*2,53,200,1+.4*press,1-press);
 h.move('head-complete',4*listen+2*nose+5*react*turn,1.3*b+land*2+pop*3,nod,54,121);
 h.move('scarf',0,b*.8,3*b-10*spring+5*wave,52,125);
 const tw=sin(phase*4+.15)*flick;
 for(let i=0;i<2;i++){
  const side=i?'right':'left',dir=i?1:-1;
  const twitch=pulse(t,.9+i*.1,1.03+i*.1,1.18+i*.1)+.55*pulse(t,1.15+i*.1,1.25+i*.1,1.39+i*.1);
  h.move('ear-'+side,0,0,dir*(1.7*b+14*twitch+11*land+9*leap+12*spring+12*flick-dir*tw*16)-7*listen,32+i*41,64);
  const a=(i?react*68*joy:0)+(i?wave*(45+3*sin(phase*6)):0)+60*spring+32*leap+flick*(i?30:16);
  h.move('arm-'+side,i?4.2*wave:0,i?2.3*wave:0,-dir*(a+2*b),36+i*35,133);
  h.move('forearm-'+side,0,0,-dir*(i?wave*(87+24*sin(phase*6-.54)):0)-dir*13*spring,25.5+i*56,150.4);
  for (const p of ['leg-','boot-']) h.move(p+side,0,-spring*(i?6:2),-dir*(spring*23+leap*18),42+i*23,172);
 }
 const yaw=[observe(t,.5,-.62,.23),observe(t,.5,-.73,-.08),observe(t,.5,-.4,.66),curve(t,.19,.5,.54,-.96,1.07,-.9,1.47,.93,1.92,.97,2.4,-.46,2.82,.5),.5+.41*nose,.5+.5*turn-.52*joy][m];
 const aim=[observe(t+.22,.3,-1,0),observe(t+.18,.3,-.96,0),observe(t+.14,.3,-.6,.5),curve(t,.09,.3,.31,-1,.99,-1,1.23,1,1.85,1,2.14,-.72,2.56,.3),.3+.64*nose,.3-1.3*watch-.36*joy][m];
 const focus=s*hold(t,.24,.58,1.82,2.52)+nose+react*watch;
 const cx=53+16.9*yaw,cy=90-3*nose-1.6*react*watch;
 const grin=max(spring,leap,react*joy);
 glance(h,{x:cx,y:cy,gap:27,w:9.2,r:10.5,yaw,aim,up:nose,blink:max(blink(t,.16),blink(t,2.69),land,leap,spring),wink:max(wink,react*joy),lid:.89,surprise:focus,brow:.96*focus,raise:1.4*focus,down:2*wave,smile:grin});
 const muzzle=53+21.3*yaw;
 h.move('snout',muzzle,102.2-nose*2.5,3*yaw);
 smileAt(h,53+18.1*yaw,111.4-nose*2.5,.72,max(.59,grin+.5*wave),focus*.94,-6*yaw);
 // The near ear opens out while the far ear recedes.
 for(let i=0;i<2;i++){
   const id='ear-'+(i?'right':'left'), x=i?74:32;
   const old=h.nodes[id].getAttribute('transform'),k=yaw*(i?1:-1),sc=1-.28*max(k,0)+.06*max(-k,0);
   h.nodes[id].setAttribute('transform',`translate(${x+6.7*yaw} ${3*k}) scale(${sc} 1) translate(${-x} 0) `+old);
 }
 h.move('scarf',-3*yaw,b*.8,3*b-10*spring+5*wave+4*yaw,52,125);
 h.move('upper-body',2.6*yaw,0,2*yaw,53,178);

 h.show('foxFx',r+ +(m===2)+ +(m===1));
 const q=sat((t-.28)/1.09), exit=sat((t-1.53)/.74);
 h.move('lucky',232-36*q+75*exit,22+115*q*q-89*(2*exit-exit*exit)+11*pop,350*q+130*exit,0,0,hold(t,.21,.46,1.57,2.2)*r);
 burst(h,'flash',t,r?1.53:m===1?.65:.53,.81,56);
 h.move('foxFx',r?89:-93,23,0,160,112,.58);
}
register('fox','EN','Fox','ffecd5',['Ear twitch','A wink & a wave','Double jump','What was that?','Lucky star'],
 ()=>parseArt(foxArt.replace('<g id="face-features"></g>',G('face-features',pairEyes('252625','32211b')+G('snout',P('M-6 -2C-5 -5 5 -5 6 -2Q6 3 0 4Q-6 3 -6 -2','252625'))+mouthArt('402016'))),'translate(101.15 36.35) scale(1.1)')+
 G('foxFx',spray('flash',160,112))+G('lucky',star(0,0,13)),drawFox);
// Short legs, long back. Each foot tracks the floor or tucks during flight.
function dogArt(){
 const b='@fur',tan='@tan';

 const paws=i=>G('paw'+i,P('M0 0',b)+G('sleeveDog'+i,P('M0 0',b))+
   G('copper'+i,P('M0 0','82401e'))+G('sock'+i,P('M0 0',tan))+
   G('toes'+i,P('M0 0','82401e')+G('pads'+i,P('M0 0',tan))));
 const head=G('dogHead',
  G('farEar',P('M86 114C77 92 52 116 47 148Q40 188 58 189C75 189 79 161 86 114','1b1a1f'))+
  G('cap',P('M61 154C56 112 69 88 100 88C131 87 146 110 144 146L141 171Q134 191 103 190Q63 192 61 154',b))+
  G('ear',P('M118 112C125 96 142 109 152 138C163 172 160 190 146 190Q124 192 118 112','19191c'))+
  G('dogEyes',pairEyes('252625','bf7231'))+
  G('jaw',P('M-29 -3C-37 31 32 31 29 -3Z',tan)+P('M-24 -3C-25 24 24 24 24 -3Z','442329')+
   G('tongue',P('M-10 6Q0 -1 10 6V17Q10 29 0 29Q-10 29 -10 17Z','f97978')+L('M0 5V15',2,'d54b55')))+
  G('muzzle',P('M0 0',tan))+
  G('smiling',L('M0 0',3.1,'48291d'))+
  G('snout',P('M-13 -3C-12 -11 12 -11 13 -3C14 1 7 11 0 11Q-14 9 -13 -3','201f23'))+
  G('dots',C(-6,1,1.6,'83411c')+C(1,-2,1.5,'83411c')+C(5,3.5,1.5,'83411c')));

 return shadow(100)+G('dog',G('tail',P('M0 0',b))+
 paws(2)+paws(3)+G('barrel',P('M0 0',b))+G('apron',P('M0 0','92501e'))+
 paws(0)+paws(1)+G('neck',P('M0 0',b)+G('collar',P('M0 0','@collar'))+
 G('tag',C(0,0,7,'ffbd3d'))+head))+
 G('ball',C(0,0,16,'@ballShade')+L('M-7 -13Q-1 -4 -14 6M12 -9Q-3 2 6 14',3.1,'ffffff'))+
 G('dogFX',spray('dp',68,56,5))+
 G('hearts',at(39,88,P('M0 11C-4 7 -20 -3 -12 -11Q-6 -17 0 -8Q7 -17 13 -10C20 -1 5 8 0 11','ef5053')));
}
// Build a filled, tapered silhouette along a quadratic centre line.
function taperFur(x,y,bx,by,ex,ey,r0,r1){
 const side=[],other=[];
 for(let i=0;i<=16;i++){
  const u=i/16,v=1-u,r=mix(r0,r1,u);
  const xx=v*v*x+2*u*v*bx+u*u*ex, yy=v*v*y+2*u*v*by+u*u*ey;
  const dx=(bx-x)*v+(ex-bx)*u,dy=(by-y)*v+(ey-by)*u,mag=Math.hypot(dx,dy)||1;
  const xN=r*dy/mag,yN=-r*dx/mag;
  side.push(`${(xx+xN).toFixed(2)} ${(yy+yN).toFixed(2)}`);
  other.push(`${(xx-xN).toFixed(2)} ${(yy-yN).toFixed(2)}`);
 }
 return 'M'+side.join('L')+`A${r1} ${r1} 0 0 1 `+other.reverse().join('L')+`A${r0} ${r0} 0 0 1 `+side[0]+'Z';
}

// Feet are separate from the spine. During a turn one diagonal pair
// takes a step while the other bears the dog's weight.
const dogCourse=[
 [.49,1.34,1.99,2.93,.10],
 [.19,.67,1.93,2.74,-.37],
 [.61,1.22,1.71,2.29,-.94],
 [1.11,1.85,2.26,3.03,-.88],
 [.20,.77,2.04,2.84,.05],
 [.25,.88,1.88,2.71,-.97]
];
function dogBearing(m,t){
 const [a,b,c,d,f]=dogCourse[m];
 return mix(.94,f,hold(t,a,b,c,d));
}
function dogFeet(h,m,t,hop,bow,give,pulseY){
 const [a,b,c,d,f]=dogCourse[m];
 for(let i=0;i<4;i++){
  const s=i%2?1:-1,fore=i<2,stride=fore?s:-s,lead=fore?.032:-.029;
  const k=t+lead,p=dogBearing(m,k),v=k<c?sat((k-a)/(b-a)):sat((k-c)/(d-c));
  const step=2.7*v-(stride>0?.04:.52);
  const rise=(1-f)*4.6*(arc(step,0,1)+arc(step,1.09,2.09));
  const prog=(ramp(step,0,1)+ramp(step,1.09,2.09))/2;
  const plant=m===2?p:(k<c?mix(.94,f,prog):mix(f,.94,prog));
  const xFrom=q=>160+(fore?34:-61)*q+s*((fore?19.2:15.9)-5.45*q*q);
  const x=xFrom(p),y=(fore?211:218)+pulseY+(fore?bow*13:-bow*4);
  const active=+(i===0)*give;
  const amt=fore?.49+.51*s*p:sat(.16+.77*s*p);
  const foot=xFrom(plant)+p*(fore?1:-1)*hop*(23+stride*12)-active*33-2*s*bow;
  const up=(fore?0:5*(1-p*p))+rise+hop*(9+stride*4)+active*28;
  const fy=257-up,ankle=fy-9,mid=mix(x,foot,.51)-(fore?1:-1)*p*(2+bow*6)+9*active;

  const my=mix(y,ankle,.56)+active*6.5;
  const bx=mid*2-.5*(x+foot),by=my*2-.5*(y+ankle);
  const copy=taperFur(x,y,bx,by,foot,ankle,11.2,8.5);
  const shin=taperFur(mid,my,mix(bx,foot,.5),mix(by,ankle,.5),foot,ankle,8.75,8.5);
  const toe=4.5*p-5*active;
  const pad=`M-8.4 0 Q-8 -8 0 -8 Q6 -8 8.4 -2
  C${toe+12} -1 ${toe+13} 2 ${toe+13} 5 Q${toe+13} 9 ${toe+8} 9
  H${toe-8} Q${toe-13} 9 ${toe-13} 5 Q${toe-13} -1 -8.4 0Z`;
  for(const name of ['paw','sleeveDog']) h.path(name+i,copy);
  for(const name of ['copper','sock'])h.path(name+i,shin);
  for(const name of ['toes','pads'])h.path(name+i,pad);
  for(const name of ['pads','sleeveDog','sock']) h.show(name+i,amt);
  h.move('toes'+i,foot,ankle,-8*active+18*hop*(fore?-p:p));
 }
}
function dogMove(h,m,t){
 const c=t*TAU/3.2,a=sin(c),g=+(m===1),j=+(m===2),f=+(m===3),r=+(m===4),yes=+(m===5);
 const p=dogBearing(m,t),q=p*p,turn=dogBearing(m,t+.13)-dogBearing(m,t-.035);
 const paw=g*hold(t,.61,.92,1.71,1.99);
 const ask=yes*hold(t,.12,.34,1.1,1.41),settle=yes*hold(t,1.36,1.67,2.05,2.3);
 const shake=r*hold(t,.42,.78,1.92,2.36),sh=shake*sin((t-.51)*24);
 const pounce=j*arc(t,.55,1.32),kick=j*arc(t,1.63,2.37);
 const bow=j*(pulse(t,.14,.49,.74)+.75*pulse(t,1.16,1.37,1.65)+.54*pulse(t,2.19,2.4,2.67))+
 f*(pulse(t,.26,.52,.75)+.74*pulse(t,1.15,1.35,1.56))+r*.55*hold(t,.2,.45,2.23,2.58);
 const flight=f*arc(t,.61,1.325),hop=pounce+kick*.76+flight;
 const spring=yes*(pulse(t,.17,.3,.44)+.78*pulse(t,.66,.85,1.04));
 const lift=hop*49+yes*17*arc(t,.32,.79),x=160+9*j*(pounce-kick)+2*sh+6*f*flight;
 const nod=g*pulse(t,.77,1.05,1.45)+.67*settle;
 const bob=1.2*a+4*spring+3*nod-2*abs(turn);
 const yaw=[
  curve(t,.14,.72,.66,-.52,1.25,-.74,1.91,.19,2.14,.24,2.73,.72),
  curve(t,.04,.72,.54,-.44,1.23,.23,1.89,.22,2.42,.69,2.84,.72),
  .72-1.65*hold(t,.34,.97,1.5,2.1),
  .72+.19*hold(t,.08,.38,1,1.25)-1.6*hold(t,1.05,1.53,2.1,2.84),
  .72-.69*shake+.77*sh,
  curve(t,.08,.72,.5,-.95,.78,-.92,1.08,-.24,1.3,-.22,1.59,.04,1.86,.04,2.27,.93,2.56,.91,2.88,.72)
 ][m];
 const aim=[observe(t+.25,.31,-.96,.61),observe(t+.2,.31,-.59,.19),.31-1.18*hold(t,.12,.36,1.28,1.59),.31+.51*hold(t,.08,.36,.92,1.09)-1.18*hold(t,.97,1.4,2,2.4),.31-.31*shake,curve(t,.02,.31,.18,-1,.68,-.86,.96,.01,1.85,.04,2.08,1,2.5,.94,2.79,.31)][m];
 const sniff=f*hold(t,.29,.81,1.04,1.44);
 const roll=2*a-16*paw+11*nod+10*sh-23*sniff-10*hop*p-yes*15*hold(t,.77,1.07,1.21,1.51)+settle*12;
 const wag=sin(c*(m===0?4:7))*(m?1:.62);
 ground(h,lift,x-160);
 h.move('ground',x-160,0,0,160,258,(.48+.56*q)*(1-.003*lift),1-.005*lift);
 h.move('dog',x-160,-lift);
 const hip=160-60*p,shoulder=160+36*p,headX=160+54*p+9*yaw+turn*8;
 const headY=bob+21*bow-7*ask-5*hop+4*nod+4*sh;
 const top=183+bob,frontY=top+14*bow,backY=top-4*bow;
 const l=min(shoulder-35,hip-33),rr=max(shoulder+35,hip+33);
 const ly=p>0?backY:frontY,ry=p>0?frontY:backY;
 h.path('barrel',`M${l} ${ly+32}C${l} ${ly-14} 135 ${top+6} 160 ${top+2} C185 ${top+6} ${rr} ${ry-14} ${rr} ${ry+32} Q${rr} ${ry+65} 160 ${top+54+3*bow} Q${l} ${ly+65} ${l} ${ly+32}Z`);
 h.path('apron',`M133 ${top+51+3*bow}Q160 ${top+47+3*bow} 188 ${top+51+3*bow}Q160 ${top+58+3*bow} 133 ${top+51+3*bow}Z`);
 h.show('apron',ramp(abs(p),.45,.96));

 const tx=hip-16*p,ty=backY+21,dx=-59*p+31*wag*(1-q),dy=-43+22*wag+11*hop;
 h.path('tail',taperFur(tx,ty,tx+dx*1.02+10*wag,ty+12+10*wag,tx+dx+6*wag,ty+dy,9,3.9));
 dogFeet(h,m,t,hop,bow,paw+.72*settle,bob);
 const baseY=188+headY,topY=148+headY;
 h.path('neck',`M${headX-29} ${topY}Q${headX-37} ${baseY+5} ${shoulder-24} ${frontY+40}Q${shoulder} ${frontY+56} ${shoulder+24} ${frontY+40}Q${headX+36} ${baseY+5} ${headX+29} ${topY}Z`);
 const neck=mix(shoulder,headX,.82);
 h.path('collar',`M${neck-33} ${baseY-11-6*p} Q${neck} ${baseY+6} ${neck+33} ${baseY-11+6*p} L${neck+31} ${baseY+3+6*p} Q${neck} ${baseY+20} ${neck-31} ${baseY+3-6*p}Z`);
 h.move('tag',neck+9*p+5*sh,baseY+14-3*hop);
 h.move('dogHead',headX-102,headY,roll,102,165);


 const sx=102,dist=abs(yaw), sn=sx+46*yaw, base=sx+28*yaw;
 const oy=157-5*dist+1.6*a*(1-sniff);
 const flap=j*(arc(t,.65,1.4)+arc(t,1.73,2.47))+f*arc(t,.72,1.48);
 const flick=yes*(hold(t,.19,.31,1.04,1.47)+.65*pulse(t,1.61,1.73,1.92));
 h.move('cap',0,0,0,102,140,1+.04*(1-dist),1);
 h.move('ear',-4*yaw+4*max(0,yaw),-2*yaw,-52*flap*(1-f*.97)-8*paw+(18*sin(t*24-1.1)-29)*shake-3*a-35*ask,128,117,1-.15*yaw,1-.12*max(0,yaw));
 h.move('farEar',-7*yaw,2*yaw,55*flap+13*paw+(21*sin(t*24-.7)+26)*shake+49*flick+9*settle,77,118,1+.19*yaw,1+.13*min(0,yaw));
 const face=sx+16*yaw,ginger=26+8*(1-dist);
 glance(h,{x:face,y:130-1.5*sniff,gap:34,w:10.2,r:13.3,yaw,aim,up:sniff*.96+ask*.62,blink:max(blink(t,.155),blink(t,2.78),shake,nod*1.25,settle),surprise:ask,brow:1,raise:ask*3,smile:paw+settle,down:4*ask});
 const left=base-ginger-4*max(0,-yaw),right=base+ginger+4*max(0,yaw);
 h.path('muzzle',`M${left} 160 Q${left} 140 ${sn} ${oy-5} Q${right} 134 ${right} 158 C${right+1} 181 ${left} 181 ${left} 160Z`);
 const grin=paw+hop+settle;
 h.move('jaw',base,164+1.4*a,4*yaw,0,0,.96,.79+.32*grin-.47*ask);
 h.move('tongue',0,0,9*sh+4*sin(3*c),0,1,1,.53+.21*(1+sin(4*c))+.24*grin+.23*shake);
 h.path('smiling',`M${base-22} 165Q${base-16} 177 ${base} 171Q${base+16} 177 ${base+22} 165`);
 h.move('snout',sn,oy,6*yaw);
 h.move('dots',base-9*yaw,158,0,0,0,dist);
 // The nose reaches the ball at the apex. The ball then exits to the left.
 const u=sat((t-.14)/.82),v=sat((t-.96)/1.14);
 const bx=301-37*u-248*v*(.50+.5*v),by=176-120*u-4*46*u*(1-u)+121*v-4*73*v*(1-v);
 h.move('ball',bx,by,-375*u-633*v,0,0,f*hold(t,.10,.32,1.88,2.09));
 h.show('dogFX',f);h.move('dogFX',208,0,0,68,56,.74,.74);burst(h,'dp',t,.945,.53,42,5);
 h.move('hearts',190,-17-22*sat((t-.63)/1.27),7*sin(c*3),39,88,g*hold(t,.6,.89,1.26,1.86));
}

register('dog','DE','Dog','d6effc',['Tail wag','Give a paw','Play bow & leap','Ball trick','Shake it off'],dogArt,dogMove);


// Finland. The stone is heavy. Its sprout follows a beat later.
function mossArt(){
 const flower=Array.from({length:6},(_,i)=>at(0,0,E(0,-11,7.5,11.5,'ffc4d9'),1,1,i*60)).join('')+C(0,0,9,'ffb12c');
 const butterfly=G('flutter',G('wing0',P('M0 0Q-21 -22 -20 -6Q-21 2 -12 2Q-14 15 -4 9Z','ff9652')+C(-13,-5,3,'ffdf67'))+
 G('wing1',P('M0 0Q21 -22 20 -6Q21 2 12 2Q14 15 4 9Z','ff9652')+C(13,-5,3,'ffdf67'))+L('M0 -6L0 6',4,'754237')+L('M0 -3L-4 -10M0 -3L4 -10',1.3,'754237'));
 const cap=P('M97 145C90 129 104 116 117 116C118 101 131 92 148 101C160 87 183 92 188 106C204 99 220 113 217 128C233 137 232 154 223 156C208 162 207 145 195 151C180 171 164 149 151 151C134 171 124 145 115 148Q101 154 97 145','@cap')+
 E(147,133,4.8,3,'54852a')+E(155,127,2.4,2,'54852a');
 return shadow(85)+
 G('stone',P('M86 211C84 174 98 122 128 119L193 126C218 133 236 174 234 206C256 231 243 258 225 258L100 258C74 258 70 228 86 211','@rock')+
 G('chips',L('M90 210L97 219L102 222L98 231M229 171L219 180L218 188',2.7,'746e66')+
 C(198,232,3.7,'7c766f')+C(189,237,2.1,'7c766f'))+
 G('stoneFace',pairEyes('252625','403c37')+mouthArt('45362d')+G('rosy',E(116,213,9,5,'ffac8d',.87)+E(204,213,9,5,'ffac8d',.87)))+
 G('cap',cap+G('sapling',L('M160 110Q165 85 158 77',4.8,'487527')+at(160,93,G('leafA',leaf('81b537','63992b')),.91,.92,9)+
 at(161,87,G('leafB',leaf('73a836','4d8527')),-.84,.89,21)+G('stem',L('M160 88Q158 64 164 49',4.4,'66982b'))+G('flower',at(164,45,flower)))))+
 G('petals',spray('pet',160,78))+butterfly;
}
function mossMove(h,m,t){
 const c=t*TAU/3.2,w=sin(c),a=m===1?1:0,j=m===2?1:0,b=m===3?1:0,r=m===4?1:0;
 const peak=a*hold(t,.35,.71,1.92,2.31),sway=peak*sin(4*c);
 const run=j*arc(t,.77,1.48),bounce=j*arc(t,1.56,1.95),shock=j*(pulse(t,.42,.77,.98)+pulse(t,1.33,1.5,1.74)+.48*pulse(t,1.85,2,2.28));
 const nod=a*pulse(t,1.08,1.26,1.56);
 const sprout=b*curve(t,.29,0,.64,-.11,1.02,1.14,1.28,1,2.17,1,2.58,0);
 const visit=r*hold(t,.4,1,2,2.64),lean=r*hold(t,.22,.96,2.08,2.72);
 const lift=53*run+19*bounce;ground(h,lift);
 h.move('stone',0,-lift,-5*run+3*bounce+2*peak-4*lean,160,258,1+shock*.043,1-.08*shock-.03*nod);
 h.move('cap',0,1.3*w+5*shock-3*sprout,3*peak,160,143);
 h.move('sapling',0,0,6*w+21*sway-8*run+18*shock+9*visit,160,107,1,1+.05*w);
 h.move('leafA',0,0,-5*w+12*shock+16*sprout+7*sway);
 h.move('leafB',0,0,3*w+12*sprout-15*sway);
 h.move('stem',0,0,0,160,88,max(.001,sprout),max(.001,sprout));h.show('stem',max(0,sprout)*5);
 h.move('flower',-4*(1-sprout),43*(1-sprout),sprout*111+7*w,164,45,max(0,sprout));
 const puzzled=m===5?1:0, oo=puzzled*hold(t,.54,.85,1.65,2.07);
 const visitYaw=curve(t,.10,0,.42,-.92,.90,-.32,1.31,-.07,2.03,-.07,2.58,.96,2.99,0);
 const yaw=[observe(t,0,.58,-.31),observe(t,0,-.8,.14),observe(t,0,.66,-.42),observe(t,0,-.33,.4),visitYaw,curve(t,.32,0,.64,.86,.85,.67,1.15,-.9,1.49,-.83,1.72,.81,2.01,.7,2.36,-.12,2.73,0)][m];
 const aim=[observe(t+.24,0,1,-.68),observe(t+.17,0,-1,.1),observe(t+.17,0,.8,-.54),observe(t+.13,0,-.38,.54),curve(t,.04,0,.26,-1,.9,0,2,-.09,2.27,1,2.79,0),curve(t,.11,0,.23,1,.7,1,.91,-1,1.37,-1,1.53,1,1.87,1,2.12,0)][m];
 const pleased=hold(t,2.04,2.26,2.56,2.86)*puzzled;
 const smile=max(blink(t,.14),blink(t,2.94),shock,sprout,pleased);
 const up=max(lean,sprout);
 const cx=160+22*yaw, cy=194-7*up-2*peak-3*run+3*nod;
 h.move('stoneFace',0,0);
 h.move('cap',6*yaw,1.3*w+5*shock-3*sprout,3*peak+3.8*yaw,160,143,1-.04*yaw*yaw,1);
 h.move('chips',-1*yaw,0,0,160,193,1-.12*abs(yaw),1);
 h.move('rosy',21*yaw,0,0,160,215,1-.23*yaw*yaw,1);
 h.show('rosy',max(pleased,sprout,peak));
 glance(h,{x:cx,y:cy,gap:44,w:15.5,r:16,yaw,aim,up,blink:smile,lid:.98,brow:1,raise:2*peak,down:yaw*4,surprise:.87*oo+.82*lean,smile:pleased});
 smileAt(h,160+28*yaw,cy+26,.89,max(pleased,peak,sprout),max(oo,.79*lean));

 const bx=curve(t,.08,30,.53,99,1,149,2,149,2.46,223,3,276);
 h.move('flutter',bx,curve(t,.12,132,.64,31,1.04,50,2,50,2.32,28,3,108)+2*sin(6*c),-6+12*w,0,0,r*hold(t,.04,.36,2.52,2.94));
 for(let i=0;i<2;i++)h.move('wing'+i,0,0,0,0,0,.7+.3*cos(51*t),1);
 h.show('petals',j+b);burst(h,'pet',t,.86,.83,64);
}
register('moss','FI','Moss Rock','e1f2db',['Sprout sway','Leaf wave','A little bounce','In bloom','Small visitor'],mossArt,mossMove);

// Japan. A leaf, striped tail and warm mask, with a little transformation trick.
function tanukiArt(){
 const b='@chestnut',m='@mask',cream='@rice';
 // Two layers keep one continuous cloud edge while the puffs overlap.
 const cloud=Array.from({length:10},(_,i)=>G('rim'+i,C(0,0,34.9,'aea2e9'))).join('')+
   Array.from({length:10},(_,i)=>G('puff'+i,C(0,0,33,'d9d4fa'))).join('')+
   [6,7,8].map(i=>G('glint'+i,E(-3,-18,11,4.5,'f3f0ff'))).join('');
 const ear=i=>at(i?204:116,94,G('tea'+i,C(0,0,21,b)+C(1,1,13,'683721')+E(2,4,8,9,'a55033')));

 // A single pair of paws throughout the six actions.
 const upper=i=>G('shoulder'+i,P('M0 0','a55c29'));
 const lower=i=>G('overCheek'+i,P('M0 0','a55c29'))+G('cuff'+i,P('M0 0','a55c29'))+
  G('toeGroup'+i,P('M-9 8C-15 2 -15 -10 -10 -13Q-7 -16 -4 -14C-2 -18 4 -18 6 -14C14 -15 16 -5 13 3C10 14 -1 16 -9 8Z','71361d')+
    G('pads'+i,E(0,3.2,6.8,5,'b36844')+C(-6.6,-5,2.6,'bc7350')+C(.5,-8,2.75,'bc7350')+C(7,-4.6,2.45,'bc7350')));
 return shadow(73)+
 G('raccoon',G('tail',P('M201 234C232 256 291 232 273 184C261 149 233 162 231 188Q229 210 203 196Z',b)+
 P('M230 193Q232 154 260 169Q269 174 273 185Q259 179 230 193',m)+P('M221 199Q242 201 269 218Q261 231 248 236Q240 219 218 215Z',m))+
 [0,1].map(i=>at(131+58*i,257,G('leg'+i,P('M-12 -34L12 -34L12 -3L-11 -2Z',b)+E(-2+4*i,-6,15,7,m)))).join('')+
 G('tb',P('M104 221C103 182 122 149 160 149C201 149 216 185 217 220Q217 247 160 246Q105 247 104 221',b)+
 G('patch',E(160,207,34,36,cream)+G('belly',E(160,214,3,2,'d28e4f'))))+
 [0,1].map(i=>upper(i)).join('')+
 G('th',ear(0)+ear(1)+P('M94 134C97 103 119 81 160 81Q221 81 226 141C230 184 194 183 160 184C111 184 88 174 94 134',b)+
 G('mask',P('M109 132C113 108 131 102 146 111Q160 120 174 111C194 100 208 117 212 136C219 164 191 168 176 155Q160 145 144 155C120 172 96 155 109 132',m))+
 G('buttonNose',E(160,156,19,15,'e1a062')+E(160,149,9,6,'251619')+L('M160 154V158Q154 167 149 159M160 158Q165 167 171 159',2.6,'421e18'))+pairEyes('252625','ffd494')+
 G('tanLeaf',at(145,87,leaf('359647','176832'),1.13,.94,12)+L('M145 87Q141 78 136 78',3.7,'285c26')))+
 lower(0)+lower(1))+
 G('magic',at(160,164,at(-30,16,leaf('4aa04b','257436'),1.85)))+G('mist',cloud)+G('tanfx',spray('ts',160,88))+
 [0,1].map(i=>G('beat'+i,L('M-9 2V-16L7 -21V-3',3.2,'b35124')+E(-13,3,6,4.6,'b35124')+E(3,-2,6,4.6,'b35124'))).join('');
}
// A tapered contour from shoulder to paw. Use the same tangent on both
// sides of the elbow, then roll around it when the paw folds over the arm.
function tanukiFur(h,i,sx,sy,ex,ey,wx,wy,front){
 const ux=(ex-sx)/31.5,uy=(ey-sy)/31.5;
 const vx=(wx-ex)/32.5,vy=(wy-ey)/32.5;
 const bend=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);
 // Fade out the bisector before a fully folded arm can reverse it.
 const tilt=.5*bend*ramp(Math.hypot(ux+vx,uy+vy),.22,1.27);
 const a=cos(tilt),b=sin(tilt),r=13.95;
 const space=(x,y,u,v)=>(along,across)=>
  (x+u*along+v*across).toFixed(2)+' '+(y+v*along-u*across).toFixed(2);
 const U=space(sx,sy,ux,uy),V=space(wx,wy,vx,vy);
 const E=space(ex,ey,ux*a-uy*b,uy*a+ux*b);
 const F=space(ex,ey,vx*a+vy*b,vy*a-vx*b);
 const cap=(radius,pt)=>'A'+radius+' '+radius+' 0 0 1 '+pt;
 function outline(p,end,r0,r1,fromElbow){
  const side=s=>{
   const w=b*s;
   const start=fromElbow?11.7+6.4*w:12+4.4*w;
   const finish=fromElbow?12.3+4.4*w:11.6+6.4*w;
   const width=fromElbow?r0:17.3;
   const taper=fromElbow?12.4:r1;
   return [p(0,s*r0),p(start,s*width),end(-finish,s*taper),end(0,s*r1)];
  };
  const [u,c,d,v]=side(1),[x,f,g,y]=side(-1);
  return 'M'+u+'C'+c+' '+d+' '+v+cap(r1,y)+'C'+g+' '+f+' '+x+cap(r0,u)+'Z';
 }
 const arm=outline(U,E,16.8,r,false);
 h.path('shoulder'+i,arm);
 // Bring the same contour over the cheek as the paw comes up to the eye.
 if(front)h.path('overCheek'+i,arm);
 h.show('overCheek'+i,front);
 h.path('cuff'+i,outline(F,V,r,9.8,true));
}
function tanukiMove(h,m,t){
 const c=TAU*t/3.2,w=sin(c),wave=+(m===1),j=+(m===2),dr=+(m===3),r=+(m===4),peek=+(m===5);
 const salute=wave*hold(t,.19,.55,1.99,2.49),wag=salute*sin((t-.64)*13.2);
 const drums=dr*hold(t,.18,.52,2.44,2.8);
 const beats=[.61,.988,1.355,1.61,1.87,2.28];
 const tap=[0,0];
 for(let k=0;k<beats.length;k++){
  const ti=beats[k];tap[k%2]+=dr*pulse(t,ti-.144,ti,ti+.207);
 }
 const knock=tap[0]-tap[1],bounce=max(...tap);
 const jump1=j*arc(t,.41,1.13),jump2=j*arc(t,1.35,2.11),fly=jump1+jump2;
 const low=j*(pulse(t,.14,.4,.61)+pulse(t,1,1.2,1.47)+pulse(t,1.92,2.12,2.4));
 const flip=r*hold(t,.68,.86,2.16,2.34),ready=r*pulse(t,.32,.6,.79);
 const height=51*fly+16*arc(t,.55,.9)*r;
 const hide=peek*hold(t,.22,.65,1.94,2.39),open=peek*hold(t,.966,1.24,1.81,2.025);
 const shy=peek*hold(t,2.05,2.24,2.55,2.84);
 const yaw=[observe(t,0,.54,-.67),observe(t,0,-.46,.18),curve(t,.13,0,.51,-.87,1.15,-.65,1.45,.88,1.97,.89,2.57,0),observe(t,0,.45,-.5),observe(t,0,.68,-.56),curve(t,.06,0,.28,-.39,.63,.03,.97,.04,1.29,.59,1.79,.58,2.05,-.04,2.55,0)][m];
 const aim=[observe(t+.2,0,1,-.92),observe(t+.19,0,-.71,.3),observe(t+.18,0,-1,1),observe(t+.2,0,.79,-.89),observe(t+.13,0,.99,-.76),.92*open-peek*pulse(t,.015,.16,.51)][m];
 const faceX=9*yaw-8*salute+6*open;
 const faceY=2*w+3.6*bounce+6*ready+8*hide+3*shy-4*open+6*low-4*salute;
 const headTwist=-7*salute-2*wag-4*knock-4*hide+17*open-7*shy;
 const bodyY=4*low+1.4*w+2*bounce+3*hide+3*ready,dx=3*yaw-4*salute+3*open;
 ground(h,height+70*flip,15*(jump2-jump1));
 h.move('raccoon',16*(jump2-jump1),-height+5*ready,9*(jump2-jump1),160,182,(1-flip)*(1+low*.05),(1-flip)*(1-low*.03));
 const tuck=max(salute,fly,.79*open);
 h.move('tail',-7*tuck,-4*tuck,mix(-14*w-4*wag+13*knock,33-6*w,tuck),209,219,1-.10*tuck,1-.06*tuck);
 h.move('tb',dx,bodyY,2*knock-2*salute,160,237,1,1-.038*low);
 h.move('th',faceX,faceY,headTwist,160,168);
 h.move('tanLeaf',6*yaw,-9*fly+2*w+3*shy,7*w-9*fly+12*knock-18*yaw+4*wag,160,85);
 h.move('mask',19*yaw,0,0,160,135,1-.18*yaw*yaw,1);
 h.move('buttonNose',27*yaw,1.7*knock,0,160,156,1-.12*yaw*yaw,1);
 h.move('patch',7*yaw,2*bounce,0,160,213,1-.08*yaw*yaw+.09*bounce,1-.10*bounce);
 h.move('belly',3*knock,0,0,160,210,1+.12*bounce);
 for(let i=0;i<2;i++){
  const side=i?1:-1;
  h.move('leg'+i,0,-(i?jump1:jump2)*6,side*fly*-20,0,-27);
  h.move('tea'+i,8*yaw,-3*fly+3*side*yaw,side*(7*w+11*salute),0,0,1-.28*max(0,side*yaw),1-.08*side*yaw);
  const roll=headTwist*PI/180;
  const cover=peek*hold(t,.17+i*.078,.62+i*.063,1.98-i*.063,2.37+i*.057);
  const part=i?open:0;
  // The paws lock to the moving eye centres even when the head tilts.
  const ex=20*yaw+side*23.5*(1-.26*yaw*yaw),ey=133+1.3*knock+.6*side*yaw-168;
  const eyeX=160+faceX+cos(roll)*ex-sin(roll)*ey;
  const eyeY=168+faceY+sin(roll)*ex+cos(roll)*ey;
  // Local rotations measured outwards from the downward vertical. A small
  // amount of shoulder travel lets the elbow stay below the cheek at rest.
  const upper=31.5,reach=32.5,ox=160+dx;
  const hit=tap[i],phase=t-i*.067;
  const breath=sin(c-.42*side);
  const rest=[
   25+2.3*breath-2.5*side*yaw,
   -25+3.8*sin(c-.83-.42*side)-side*yaw*2,
   -25+4.1*sin(c-1.12-.42*side)
  ];
  let shoulder=36-.95*side*yaw,level=164+.8*breath;
  let pose=rest,expose=0,front=0;
  if(wave&&i){
   const up=hold(t,.09,.53,1.920,2.515);
   const lag=hold(t,.18,.635,1.985,2.578);
   const palm=hold(t,.21,.666,2.03,2.642);
   const sw=hold(t,.39,.68,1.87,2.25),ph=12.55*(t-.63);
   const dip=pulse(t,.03,.16,.34);
   shoulder+=3.1*up;level+=4.8*up+1.6*dip;
   pose=[
    mix(rest[0],73,up)-6*dip+sw*5.3*sin(ph+.72),
    mix(rest[1],149,lag)-6*dip+sw*22*sin(ph),
    mix(rest[2],164,palm)-5*dip+sw*31*sin(ph-.58)
   ];
   expose=hold(t,.27,.57,2.06,2.34);
  }else if(wave){
   const counter=hold(t,.13,.66,1.98,2.72);
   pose=limbMix(rest,[33,-34,-43],counter);
  }else if(j){
   const step=t+.024*side*(1-2*ramp(t,1.215,1.49));
   const lift=max(hold(step,.21,.65,.817,1.21),hold(step,1.226,1.67,1.807,2.253));
   const fore=max(hold(step,.286,.74,.9,1.311),hold(step,1.312,1.752,1.88,2.336));
   const paw=max(hold(step,.34,.791,.944,1.364),hold(step,1.368,1.817,1.943,2.39));
   const lean=side*(jump1-jump2);
   pose=[mix(rest[0],86+6*lean,lift)-4*low,mix(rest[1],130+6*lean,fore)-7.5*low,mix(rest[2],136+8*lean,paw)-12*low];
   expose=fore;level+=1.8*low-3.2*fly;
  }else if(dr){
   const prepare=hold(t,.14,.5,2.39,2.94);
   const beat=drums*(.5+.5*sin(16*phase));
   level+=prepare*(13-5*hit);
   shoulder-=prepare*(2+2*hit);
   pose=limbMix(rest,[33+2*beat,-111-6*beat,-101-7*beat],prepare);
   pose=limbMix(pose,[11,-62,-66],hit);
  }else if(r){
   pose=limbMix(rest,[46,24,12],ready);
  }else if(peek){
   const lift=hold(phase,.104,.657,1.94,2.52);
   const opener=hold(t,.959,1.295,1.775,2.04)*i;
   const cheek=hold(phase,2.025,2.341,2.495,2.97);
   level+=lift*(15-10*opener);shoulder-=lift*(3-5*opener);
   const vx=side*(eyeX-ox)-shoulder,vy=eyeY-bodyY-level,n=Math.hypot(vx,vy);
   const back=(upper*upper+n*n-reach*reach)/(2*n);
   const alt=Math.sqrt(max(0,upper*upper-back*back));
   const tx=(vx*back-vy*alt)/n,ty=(vy*back+vx*alt)/n;
   const angle=Math.atan2(vx-tx,ty-vy)/rad5;
   const target=[Math.atan2(tx,ty)/rad5,-180-angle,-180-angle*.45];
   const prep=limbMix(rest,[44,-79,-85],cheek);
   pose=limbMix(prep,target,lift);
   pose=limbMix(pose,[64,-213,-205],opener);
   expose=opener;
   front=ramp(lift,.32,.86)*(1-ramp(opener,.24,.89));
  }
  const [swing,ang,hand]=pose;
  const startX=ox+side*shoulder,sy=level+bodyY;
  const elbowX=startX+side*upper*sin(swing*rad5),elbowY=sy+upper*cos(swing*rad5);
  const px=elbowX+side*reach*sin(ang*rad5),py=elbowY+reach*cos(ang*rad5);
  const size=1+.30*cover*(1-part)+.095*expose+.08*hit;
  const rot=side*(180-hand);
  tanukiFur(h,i,startX,sy,elbowX,elbowY,px,py,front);
  h.move('toeGroup'+i,px,py,rot,0,0,size,1.04*size);
  const palmFace=ramp(expose,.12,.88);
  h.move('pads'+i,side*4*(1-palmFace),0,0,0,0,.48+.52*palmFace,1);
  h.show('pads'+i,palmFace);


  const moment=t-(i?(t<1.46?beats[1]:t<2.08?beats[3]:beats[5]):(t<1.25?beats[0]:t<1.77?beats[2]:beats[4]));
  const q=sat(moment/.665);
  h.move('beat'+i,160+side*(88+16*q),171-83*q,-side*17*sin(5*q),0,0,dr*sin(PI*q)**.72);
 }
 const squint=max(blink(t,.11),blink(t,2.9),.94*bounce,.97*fly,shy,hide-open);
 glance(h,{x:160+20*yaw,y:133+1.3*knock,gap:47,w:13,r:15,yaw,aim,up:ready,blink:squint,wink:salute,smile:max(fly,shy),surprise:open*.85});
 h.move('magic',9*w,-15*cos(c*2),65*sin(c*2),160,164,flip);
 h.show('tanfx',j);burst(h,'ts',t,.185,.87,99);
 h.move('tanfx',101,-7,0,160,88,.55,.85);
 const u=sat((t-(t>1.6?2.04:.56))/.63);
 h.show('mist',r*(1-ramp(u,.53,.93)));
 for(let i=0;i<10;i++){
  const ang=i*TAU/10,rad=106*u;
  if(i>=6&&i<=8)h.move('glint'+i,160+rad*cos(ang),168+.85*rad*sin(ang)-23*u,i*36+90,0,0,1.36*sin(PI*u));
  for(const key of ['rim','puff']){
   h.move(key+i,160+rad*cos(ang),168+.85*rad*sin(ang)-23*u,0,0,0,1.42*Math.pow(sin(PI*u),.65));
  }
 }
}

register('tanuki','JP','Tanuki','ffe3e9',['Tail swish','Paw wave','Side hops','Belly drum','Leaf disguise'],tanukiArt,tanukiMove);



// Chilli has planted feet for the dance, tiny heels, sweeping arms and a flexible stalk.
function pepperArt(){
 const red='@pepper';
 let embers='';
 for(let j=0;j<8;j++)embers+=G('ember'+j,
 P('M0 5C-10 6 -16 -3 -10 -14Q-9 -11 -5 -10C-6 -15 -1 -17 -3 -25C5 -22 10 -13 9 -8Q11 -9 12 -12C15 -4 10 5 0 5','fa6725')+
 P('M0 5C-6 5 -7 1 -4 -3Q-1 -7 -1 -12Q3 -10 3 -5Q6 -3 6 0Q6 5 0 5','ffce3c'));

 const arm=i=>G('arm'+i,L('M0 0',13.5,'c91d15')+G('wrist'+i,E(0,0,9,10,red)));
 const shoe=i=>G('shin'+i,L('M0 0',10,'c34818'))+
 at(i?173:146,226,G('leg'+i,P('M-6 19Q-20 22 -16 31L4 31Q8 25 5 18Z','@pepBoot')+L('M-14 31H4',3,'7c311b')),i?-1:1,1);
 return shadow(59)+
 G('fire',embers)+G('p',shoe(0)+shoe(1)+G('pod',arm(0)+arm(1)+
 G('pepBody',P('M121 114C124 80 137 72 161 72C195 72 203 95 199 135C194 184 177 212 204 228C227 241 206 252 178 243C131 229 113 181 121 114',red))+
 G('greens',G('stem',P('M152 82C155 58 163 24 182 29Q192 33 187 40C171 40 171 69 166 82Z','@stalk') )+
 P('M124 96C129 80 139 72 152 71C176 65 196 83 196 98Q190 94 180 97Q173 100 165 92Q154 109 145 94Q132 100 124 96','@stalk') )+pairEyes('252625','731717')+mouthArt('591b20')))+
 G('pepFX',spray('pop',160,95,7));
}
function pepperMove(h,m,t){
 const c=TAU*t/3.2,w=sin(c),a=m===1?1:0,j=m===2?1:0,d=m===3?1:0,hot=m===4?1:0;
 const greet=hold(t,.13,.59,1.61,2.2)*a;
 const pulseDance=(d+j)*hold(t,.2,.56,2.38,2.72);
 const dance=sin(4*c)*pulseDance,tilt=sin(2*c)*pulseDance;
 const stamping=d*max(0,cos(8*c))*pulseDance;
 const burn=hot*hold(t,.53,1.06,2.15,2.65);
 const land=hot*pulse(t,.21,.69,.95)+hot*pulse(t,1.89,2.2,2.41);
 const jump=j*(arc(t,.37,.89)+.74*arc(t,1.12,1.65)+arc(t,1.88,2.41));
 const up=jump*31+burn*(20+5*sin(4*c));
 ground(h,up,tilt*8);h.move('p',tilt*8,-up,5*tilt-4*jump,160,258,.945);
 const ole=m===5?1:0;
 const ready=ole*hold(t,.23,.55,.74,1.09);
 const wave=ole*hold(t,1.05,1.47,2.3,2.68);
 const heel=ole*(pulse(t,.7,.94,1.12)+pulse(t,1.11,1.33,1.59));
 const yaw=[observe(t,.16,.82,-.78),observe(t,.16,-.82,.32),observe(t,.16,.96,-.93),.16+.75*tilt,.16+.71*burn*sin(c*2),curve(t,.14,.16,.42,-.81,.8,-.86,1.19,.86,1.86,.64,2.29,-.16,2.89,.16)][m];
 const aim=[observe(t+.17,0,1,-1),observe(t+.19,0,-1,.3),observe(t+.23,0,.87,-.89),d*.95*pulseDance*sin(2*c+.8),.94*burn*sin(c*2+.7),curve(t,.05,0,.2,-1,.68,-1,1,1,1.45,1,1.74,0,3.2,0)][m];
 const px=2*w+2*yaw,py=1.3*w+6*land+3*stamping+5*ready;
 const roll=2.3*w+greet*10+5*tilt+4*dance+4*burn*sin(2*c)+14*ready-12*wave;
 h.move('pod',px,py,roll,160,223);
 h.move('greens',2*yaw,0,-3*tilt+3*stamping+3*yaw,160,81);
 h.move('stem',3*yaw,0,6*w-11*tilt+16*jump+15*dance-13*greet-22*yaw,160,81);
 const tip=3.2+8*jump+5*burn+26*max(0,dance)+25*heel+8*ready;
 h.path('pepBody',`M121 114C124 80 137 72 161 72C195 72 203 95 199 135C194 184 177 ${212-tip*.55} 204 ${228-tip}C227 ${241-tip} 206 ${252-tip} 178 ${243-tip*.8}C131 ${229-tip*.37} 113 181 121 114`);
 h.move('pepBody',0,0,0,160,133,1-.075*yaw*yaw,1);
 const cx=160+14.7*yaw,cy=127+stamping*2-3*jump+3.7*ready;
 for(let i=0;i<2;i++){
  const sign=i?1:-1,kick=max(0,dance*sign)+(i?heel:0);
  const raise=(i?9:14)*kick+3*jump+2*burn, heelAngle=21*jump+16*burn+(i?32:30)*kick;
  const shimmy=kick*(i?12:2)+5*jump;
  h.move('leg'+i,-shimmy,-raise,heelAngle);
  // A hip follows the turning body. The other end always meets the shoe.
  const u=12*sign+2,v=-20,r=roll*rad5;
  const hx=160+px+u*cos(r)-v*sin(r),hy=223+py+u*sin(r)+v*cos(r);
  const ax=(i?173:146)+sign*(shimmy+22*sin(heelAngle*rad5));
  const ay=226-raise+22*cos(heelAngle*rad5);
  h.path('shin'+i,`M${hx} ${hy} Q${ax-5*sign*kick} ${(hy+ay)/2} ${ax} ${ay}`);
  const arm=(-(sign))*tilt*46+(d*51+j*32)*pulseDance+18*jump+(76+7*sin(5*c))*burn+(!i?greet*(90+14*sin(c*5)):0)+(i?112*wave:23*wave+43*ready);
  const k=sat(arm/104),sx=160+sign*25,sy=154;
  // The arm can turn with the body without growing during the wave.
  const lift=Math.atan2(16-25*k,30+4*k-3*sign*yaw);
  const ex=sx+sign*34*cos(lift),ey=sy+34*sin(lift);
  const phi=214-(1.71+.26*greet)*arm;
  const [rx,wy]=toPalm(0,ey,phi,23);
  const wx=ex+sign*rx,ac=.42;
  const nearX=mix(sx,ex,.64),nearY=mix(sy,ey,.14);
  const a1=mix(ex,nearX,.73),b1=mix(ey,nearY,.73);
  const a2=mix(ex,wx,ac),b2=mix(ey,wy,ac);
  h.path('arm'+i,`M${sx} ${sy} Q${nearX} ${nearY} ${a1} ${b1} Q${ex} ${ey} ${a2} ${b2} L${wx} ${wy}`);
  h.move('wrist'+i,wx,wy,sign*(phi-180));
 }
 glance(h,{x:cx,y:cy,gap:29,w:12,r:13,yaw,aim,blink:max(blink(t,.22),blink(t,2.8),jump,hold(t,1,1.31,1.9,2.16)*hot),wink:max(greet,wave),smile:jump,lid:.95,brow:1,down:1.9*yaw,surprise:ready+.5*burn});
 smileAt(h,159+15*yaw,cy+21,1,max(.56,wave,burn,greet,jump,d),ready,-9*yaw);
 h.show('fire',burn>.01?1:0);h.show('pepFX',j+d);burst(h,'pop',t,j?.37:1.16,.84,69);h.move('pepFX',j?-87:83,1,0,160,95,.66);
 for(let i=0;i<8;i++){
  const sign=i%2?-1:1, u=(t*1.16+i*.148)%1;
  h.move('ember'+i,160+sign*(68+40*u+10*sin(c*3+i)),256-179*u,sign*(15-22*u),0,0,burn*(1.03+sin(i)*.27)*sin(PI*u));
 }
}

register('chilli','ES','Chilli','ffe2d7',['Stem sway','Cheeky wink','Jump for joy','Heel taps','Heat wave'],pepperArt,pepperMove);

// Chef. All of the joints and hands are local to this character.
const cookInk={skin:'ffbf81', thumb:'ffad6c', sleeve:'eff6ff', cuff:'a1bedb', coal:'302829'};
function chefArt(){
 const warm='@skin',hair='@hair',white='ffffff';
  const pizza=G('pizza',E(0,0,43,36,'e68835')+E(0,-2,38,32,'ce3d21')+E(0,-2,35,28,'ffce50')+
 [[-20,-10],[20,-14],[0,1],[19,12],[-14,15]].map(([x,y])=>C(x,y,7,'d74025')+C(x+2,y-2,2,'f86544')).join('')+
 at(-7,-19,leaf(),.32)+at(10,1,leaf(),.37,.37,66)+at(-26,4,leaf(),.36,.36,102)+'');

 // As in the original Chef, the upper sleeves sit under the jacket.
 // Paint the outer edge first, then cover all internal seams with the
 // flat fills. This keeps white visible without rings around the joints.
 const jacket='M131 157Q144 151 158 151C183 151 191 157 194 178Q201 204 199 220Q199 225 194 226Q159 232 126 226Q121 225 121 219Q119 199 126 178Q128 162 131 157Z';
 const edge=path=>rimPath(path,'8aa8c5','8aa8c5',3.6);
 const outline=i=>G('upperEdge'+i,edge('M0 0'))+G('lowerEdge'+i,edge('M0 0'));
 const upper=i=>G('shoulder'+i,P('M0 0',white));
 const arm=i=>G('fore'+i,
   G('sleeve'+i,P('M0 0',cookInk.sleeve))+
   G('wrist'+i,P('M0 0',warm))+
   G('heel'+i,C(0,0,6.65,warm))+
   G('roll'+i,P('M0 0',cookInk.cuff))+
   G('hand'+i,G('palm'+i,P('M0 0',warm))+G('thumb'+i,P('M0 0',cookInk.thumb))));
 const necktie=G('necker',
  P('M126 149Q157 160 193 148L190 160Q176 169 157 169Q139 169 128 162Z','c93125')+
  P('M146 164Q133 167 134 185Q146 183 151 171C154 178 157 182 164 182Q165 170 155 165Z','d83227')+
  E(151,166,8,6,'ef4832'));
 return shadow(60)+G('chef',
   at(145,257,G('leg0',boot('402c27')))+at(177,257,G('leg1',boot('402c27')),-1,1)+
   P('M130 215H190L185 243H168L160 230L153 243H135Z',cookInk.coal)+
   G('torso',
    G('jacketEdge',edge(jacket)+outline(0)+outline(1))+
    upper(0)+upper(1)+
    G('coat',P(jacket,white)+
     G('buttons',[186,202,217].map(y=>C(146,y,2.9,'6688ac')+C(174,y,2.9,'6688ac')).join('')))+
    necktie)+
     G('ch',G('chefScalp',E(161,119,46,44,hair))+G('chefEar0',C(117,127,11,warm))+G('chefEar1',C(204,129,11,warm))+
 P('M121 91Q151 67 197 94C203 144 190 160 159 161Q111 162 121 91',warm)+
 pairEyes()+mouthArt()+G('chefFeatures',G('mustache',P('M151 136C134 120 120 155 104 134C103 158 132 161 151 145C168 166 200 152 196 133C179 156 171 121 151 136',hair))+
 G('chefNose',E(151,132,12,9,'f39656')))+
 G('hat',rimPath('M119 95L114 68C87 66 87 28 116 32C120 8 156 4 165 24C186 10 208 22 206 41C235 42 227 79 206 76L198 99Q165 84 119 95Z',white,'829fbe',2.5)+
 L('M127 83L122 65M139 81L136 57M158 80L158 66M185 84L190 62',3.3,'b5cde3')+
 P('M117 78Q163 64 202 84L197 98Q157 84 120 94Z','e2eef9')+L('M117 78Q160 68 202 84',2.1,'97b2cc')))+

    G('front',arm(1)+arm(0)))+pizza+
    G('kiss',P('M0 10C-8 5 -18 -3 -11 -10C-8 -13 -4 -12 0 -7C6 -16 16 -10 13 -4Q11 3 0 10','f14d43'))+
    G('chefFx',spray('cf',235,135,5));
}
// Homologous control points for the hand silhouettes.
// All detail is in the contour or the overlap of the thumb. There are no finger strokes.
const chefHands=[
 // relaxed fingers, slightly folded toward the hip
 ['M-6 3 C-6 -3 -11 -5 -10 -11 C-10 -15 -9 -17 -7 -18 C-6 -20 -4 -21 -1 -21 C2 -22 4 -21 6 -19 C9 -18 10 -14 10 -11 C10 -4 6 -4 6 3 Z',
  'M-7 0 C-10 -2 -13 -7 -12 -11 C-11 -15 -7 -15 -6 -11 C-6 -9 -4 -6 -3 -5 Q-3 -1 -7 0Z'],
 // fingertips meeting thumb in a three-quarter view
 ['M-6 2 C-8 -6 -8 -6 -5 -15 C-4 -20 -12 -26 -8 -30 C-5 -33 -2 -31 2 -27 C5 -29 9 -25 9 -22 C14 -21 15 -13 11 -8 C9 -5 7 -3 6 2 Z',
  'M-6 -2 C-13 -5 -14 -13 -13 -20 C-12 -26 -12 -30 -8 -30 C-5 -29 -10 -19 -6 -15 Q1 -6 -6 -2Z'],
 // open fingers, a loose fan in the plane of the hand
 ['M-6.5 3 C-6 -5 -10 -10 -10 -17 C-10 -25 -13 -33 -8 -33 C-4 -34 -4 -27 -3 -25 C-3 -35 3 -36 4 -28 C9 -34 12 -26 12 -16 C14 -6 6 -3 6.5 3Z',
  'M-7 0 C-11 -2 -17 -12 -18 -16 C-18 -21 -14 -21 -11 -17 C-9 -14 -7 -12 -5 -12 Q2 -2 -7 0Z'],
 // straight, cupped hands edge-on
 ['M-6 3 C-6 -6 -8 -9 -8 -18 C-8 -24 -8 -29 -6 -30 C-4 -32 -1 -32 0 -30 C3 -32 7 -31 7 -27 C10 -25 10 -19 10 -14 C10 -5 6 -4 6 3Z',
  'M-5 0 C-8 -4 -8 -12 -7 -19 C-7 -22 -3 -22 -2 -18 C-2 -15 -1 -11 1 -9 Q2 -4 -5 0Z'],
 // the open palm supporting the pizza
 ['M-6 3 C-5 -4 -5 -10 -4 -15 C-3 -23 -6 -30 -2 -31 C0 -32 1 -31 2 -29 C6 -31 7 -28 7 -24 C10 -23 10 -15 10 -13 C10 -7 6 -5 6 3Z',
  'M-4 -1 C-11 -4 -13 -7 -13 -12 C-12 -15 -8 -14 -7 -12 C-5 -10 -3 -10 -1 -9 Q4 -4 -4 -1Z'],
 // A side view for applause. The inside faces meet along a flat edge.
 ['M-6 3 C-7 -3 -8 -6 -8 -12 C-8 -18 -8 -23 -8 -25 C-8 -29 -5 -31 -2 -29 C1 -30 5 -28 5 -25 C9 -23 10 -16 10 -12 C10 -6 6 -3 6 3 Z',
  'M-5 1 C-8 -1 -8 -6 -7 -9 C-7 -13 -4 -19 -1 -17 C2 -16 0 -12 2 -9 Q3 -3 -5 1Z']
];
const chefPattern=/-?(?:\d*\.)?\d+/g;
const chefOffsets=chefHands.map(parts=>parts.map(str=>str.match(chefPattern).map(Number)));
function chefShape(part,k,which){
 const p=which?0:Math.floor(k),q=which||Math.min(chefHands.length-1,p+1),v=which?sat(k/which):k-p;
 const a=chefOffsets[p][part],b=chefOffsets[q][part];
 let j=-1;
 return chefHands[0][part].replace(chefPattern,()=>{j++;return mix(a[j],b[j],v).toFixed(2)});
}
// Angles are continuous across pose boundaries. The wrist follows the
// forearm's arc. Monotone cubic timing preserves each distinct hold.
const rad5=PI/180;
function limbKeys(t,keys){
 let j=0;
 while(j+2<keys.length && t>keys[j+1][0])j++;
 const [a,A]=keys[j],[b,B]=keys[j+1],dt=b-a,u=sat((t-a)/dt),v=1-u;
 return A.map((val,k)=>{
  const slope=i=>(keys[i+1][1][k]-keys[i][1][k])/(keys[i+1][0]-keys[i][0]);
  const tangent=i=>{
   if(i<=0||i>=keys.length-1)return 0;
   const l=slope(i-1),r=slope(i);
   return l*r>0?2*l*r/(l+r):0;
  };
  return mix(val,B[k],ease(u))+dt*u*v*(v*tangent(j)-u*tangent(j+1));
 });
}
function limbMix(a,b,k){return a.map((v,i)=>mix(v,b[i],k))}
function toPalm(x,y,ang,len){return [x+len*sin(ang*rad5),y-len*cos(ang*rad5)]}
// Local elbow swing from vertical, forearm angle from up, wrist bend,
// silhouette and hand scale. No keyframe sets the length of either bone.
const cookUpper=30.5,cookFore=26;
function cookJoints([swing,angle,bend,shape,size]){
 return [27+cookUpper*sin(swing*rad5),170+cookUpper*cos(swing*rad5),
         angle,cookFore,bend,shape,size];
}
function sewnSleeve(h,i,pose,which){
 const [x,y,angle,length,bend,shape,size]=cookJoints(pose);
 const d=i?1:-1,ex=160+d*x,ey=y;
 const [u,wy]=toPalm(x,y,angle,length),wx=160+d*u;
 const root=160+27*d;
 // Use V5's tapered shoulder with the fixed pivot and elbow of this pose.
 const ax=ex-root,ay=ey-170;
 const upper=taperFur(root,170,root+ax*.71+3*d,170+ay*.29,ex,ey,12.9,11.8);
 h.path('upperEdge'+i,upper);
 h.path('shoulder'+i,upper);
 const len=length,edge=-(len-6.4);
 for(const group of ['lowerEdge','wrist','sleeve','roll'])h.move(group+i,ex,ey,d*angle);
 h.path('wrist'+i,`M-6.62 ${-len}L-7.4 ${edge+3}H7.4L6.62 ${-len}Z`);
 h.move('heel'+i,wx,wy);
 const lower=`M-11.8 0A11.8 11.8 0 0 0 11.8 0Q11.6 ${edge*.5} 10 ${edge+1.5}H-10Q-11.6 ${edge*.5} -11.8 0Z`;
 h.path('lowerEdge'+i,lower);
 h.path('sleeve'+i,lower);
 h.path('roll'+i,`M-11.2 ${edge+3}Q-11.2 ${edge} -8.4 ${edge}H8.4Q11.2 ${edge} 11.2 ${edge+3}V${edge+5.2}Q11.2 ${edge+8.1} 8.4 ${edge+8.1}H-8.4Q-11.2 ${edge+8.1} -11.2 ${edge+5.2}Z`);
 h.move('hand'+i,wx,wy,d*(angle+bend),0,0,d*size,size);
 h.path('palm'+i,chefShape(0,shape,which));
 h.path('thumb'+i,chefShape(1,shape,which));
}

function chefMove(h,m,t){
 const c=t*TAU/3.2,a=sin(c),g=m===1?1:0,j=m===2?1:0,s=m===3?1:0,r=m===4?1:0;
 const ask=m===5?1:0;
 const present=ask*hold(t,.19,.63,2.15,2.72);
 const thought=ask*hold(t,.18,.42,1.63,2.06);
 const breath=1.25*a;
 const kiss=g*hold(t,.16,.59,1,1.34),flick=g*hold(t,1.02,1.44,1.67,2.25);
 const clap=j*hold(t,.14,.47,2.16,2.65);
 // Leave a few frames of contact at each beat, then release.
 const tap=j*(hold(t,.45,.63,.69,.90)+hold(t,.91,1.07,1.13,1.36)
            +hold(t,1.4,1.56,1.62,1.82)+hold(t,1.88,2.03,2.09,2.31));
 const ready=s*hold(t,.12,.5,2.47,2.96);
 const u=sat((t-.81)/1.13),fly=s*4*u*(1-u),recoil=s*(pulse(t,.32,.58,.76)+pulse(t,1.86,2.14,2.51));
 const hat=r*hold(t,.2,.6,2.07,2.56),bow=r*hold(t,.63,1.16,1.68,2.25);
 const beat=ask*(pulse(t,.46,.73,1.02)+.83*pulse(t,1.14,1.4,1.69));
 const nod=ask*(pulse(t,.76,.97,1.33)+.82*pulse(t,1.51,1.76,2.04));
 const smile=ask*hold(t,1.93,2.12,2.42,2.67);
 const yaw=[observe(t,-.26,.58,-.59),observe(t,-.26,-.51,.26),observe(t,-.26,.32,-.31),-.26+1.19*ready,observe(t,-.26,.36,-.08),curve(t,.12,-.26,.53,-.68,.86,-.57,1.32,.38,1.61,.49,2.02,-.08,2.5,0,3,-.26)][m];
 const aim=[observe(t+.19,-.15,.97,-.94),observe(t+.18,-.15,-.9,.24),observe(t+.16,-.15,.89,-.65),-.15+1.13*hold(t,.08,.38,2.05,2.62),observe(t+.24,-.15,.5,0),curve(t,.02,-.15,.25,-.9,.66,-.73,1.12,.78,1.4,.66,1.69,.06,2.59,.06,2.91,-.15)][m];
 const up=fly*.86-.44*ready*(1-fly)-.29*thought;
 const shrug=1.5*present+2*beat;
 const bodyY=breath*.58+4*recoil+2.6*tap+8*bow-shrug;
 const bodyRot=1*a+3*yaw+present*2.8*yaw+4*bow;
 const bodyX=3.6*yaw+2*bow;
 for(const part of ['torso','front']) h.move(part,bodyX,bodyY,bodyRot,160,220);
 h.move('buttons',7*yaw,0,0,160,195,1-.18*yaw*yaw,1);
 h.move('necker',2.7*yaw,0,2*a+4*tap+4*flick-7*bow,158,154);
 const bob=breath+6*recoil+4*tap+17*bow+5*nod-1.8*beat+2*present;
 h.move('ch',-7*bow+7*yaw,bob,2*a+8*flick+6*fly-4.4*clap+11*bow+present*(-9*yaw+1.8)+1.7*nod,160,156);
 h.move('mustache',0,-3*kiss-2*tap-3*smile,3*a+8*flick,151,138);
 h.move('hat',-4*yaw,1-2*recoil+nod*2+5*fly+1.3*clap,2*a-3*tap+2.3*fly+1.6*yaw,157,85);
 const cx=159+17.4*yaw,cy=119-up*3.2+bow*1.6;
 h.move('chefFeatures',cx-151+4*yaw,cy-119-2*thought,0,151,134,1-.19*yaw*yaw,1);
 h.move('chefNose',4.7*yaw,0);
 h.move('chefScalp',-3*yaw,0,0,160,119,1-.04*yaw*yaw,1);
 for(let i=0;i<2;i++)h.move('chefEar'+i,-4.2*yaw,(i?1:-1)*2*yaw,0,117+87*i,127,1-.48*max(0,(i?1:-1)*yaw),1);
 glance(h,{x:cx,y:cy,gap:34,w:8.7,r:11,yaw,aim,up,brow:1,raise:thought*1.4,down:3.6*present*yaw,lid:.09+.27*nod,surprise:thought+.52*fly,blink:max(blink(t,.16),blink(t,2.78),kiss,clap*max(0,sin(t*5)),bow,smile),smile});
 smileAt(h,cx+3*yaw,cy+30,.65,smile+.76*clap,thought);
 let pizzaX=217,pizzaY=161;
 // Each hand travels on two arcs. Keyframes on opposite sides of
 // vertical use the equivalent rest angle, keeping the return continuous.
 for(let i=0;i<2;i++){
  const side=i?1:-1,out=ask||(i&&(s||r));
  const rest=[49-2*i,-157+4*i+1.4*a+(out?360:0),17+4*i,0,.9];
  let pose=rest;
  if(ask){
   const delay=i?.165:0;
   const base=[31,70,-16,1,.98];
   const high=[41,31,-25,1,1.01];
   const raise=k=>limbMix(base,high,k);
   pose=limbKeys(t,[[0,rest],[.07+delay,rest],
    [.27+delay,[40,145,-3,.44,.95]],
    [.513+delay,base],[.742+delay,raise(i?.8:1)],
    [1.083+delay*.61,base],[1.418+delay*.69,raise(i?1:.87)],
    [1.732+delay*.49,raise(.14)],[1.952+delay*.3,raise(i?.33:.58)],
    [2.249-delay*.28,[39,106,-13,.74,.95]],
    [2.476-delay*.34,[43,164,3,.2,.91]],
    [2.76-delay*.48,rest],[3.2,rest]]);
  }
  if(g&&!i){
   const finish=rest.slice();finish[1]+=360;
   pose=limbKeys(t,[[0,rest],[.067,rest],[.33,[44,-92,7,.56,.92]],
    [.614,[30,-36,-1,1,.88]],[.946,[30,-36,-1,1,.88]],
    [1.166,[34,15,-3,1,.94]],
    [1.47,[55,58,6,2,.96]],[1.681,[55,65,8,2,.94]],
    [2.003,[41,121,0,1.35,.92]],[2.231,[31,173,4,.42,.91]],
    [2.547,finish],[3.2,finish]]);
  }
  if(j){
   // Shift both wrists together, not through one another. Solve the
   // forearm at contact from the two palm edges and their shared tilt.
   const swing=8+side*(3.6*yaw+1.1);
   const tilt=side*(-6+4*yaw);
   const half=8*.86/cos(tilt*rad5);
   const offset=27+cookUpper*sin(swing*rad5)-half-side*(1.9*yaw+.55);
   const contact=-Math.asin(offset/cookFore)/rad5;
   const touch=[swing,contact,tilt-contact,5,.86];
   const apart=[43+side*2,-71,81+side*4,5,.86];
   const hi=hold(t,.048,.44,2.315,2.81);
   pose=limbMix(rest,limbMix(apart,touch,tap),hi);
  }
  if(s&&i){
   const toss=hold(t,.59,.81,1.95,2.14);
   const angle=90-Math.atan2(9+9*toss-5*recoil,21+2*toss)/rad5;
   const swing=[42+20*toss,angle,79-7*toss-angle,4,.91];
   pose=limbMix(rest,swing,hold(t,.076,.49,2.49,3.035));
   const [sx,sy]=toPalm(...cookJoints(pose));
   const tipX=160+sx+12,tipY=sy-5-2*toss;
   const ca=cos(bodyRot*rad5),sa=sin(bodyRot*rad5);
   pizzaX=160+bodyX+ca*(tipX-160)-sa*(tipY-220);
   pizzaY=220+bodyY+sa*(tipX-160)+ca*(tipY-220);
  }
  if(r){
   const go=hold(t,.119+i*.061,.652+i*.067,2.065-i*.058,2.642-i*.046);
   const target=i?[39+5*bow,91+14*bow,-13+2*bow,2,.92]:
     [24,-65-3*bow,3+3*bow,3,.81];
   pose=limbMix(rest,target,go);
  }
  sewnSleeve(h,i,pose,j?5:s?4:r?(i?2:3):0);
 }

 const size=s*hold(t,.415,.58,2.36,2.53);
 h.move('pizza',pizzaX+3+3*fly,pizzaY-8.7*size-88*fly,2+u*360,0,0,size,size*(.26+.55*fly));
 h.move('kiss',96-46*sat((t-1.01)/1.15),139-76*sat((t-1.01)/1.15),-17,0,0,g*hold(t,1.08,1.27,1.69,2.09));
 h.show('chefFx',s+j);burst(h,'cf',t,s?1.94:.41,.78,55,5);h.move('chefFx',23,-9,0,235,135,.8);
}


register('chef','IT','Chef','fff0ce',['Moustache twitch','Chef’s kiss','Applause','Pizza toss','A little bow'],chefArt,chefMove);


// A single-humped camel. The neck bends along a curve, and the tassels trail the saddle.
// A cloth over a rounded hump. u runs from the neck towards the tail
// along each side. Project an elliptical rim into screen space and keep
// only its near arc. A centred camel still has two visible shoulders.
function camelRug(){
 const panel=(id,colour)=>G(id,P('M0 0',colour));
 return panel('carpetTrim','294881')+panel('carpetTop','df5630')+
   panel('carpetFold','c54229')+panel('carpetBand','ac3028')+
   panel('carpetPiping','ffab43')+G('carpetZig',L('M0 0',2.3,'ffbd63'))+
   Array.from({length:8},(_,i)=>G('tassel'+i,L('M0 -2V8',2.9,'20395d')+
     P('M-2 5H2L5 14Q0 18 -5 14Z','324478')+C(0,4,3,'f3a439'))).join('');
}
function moveRug(h,p,face,bounce,step,sway,trot,c){
 const a=44,b=40,f=Math.sqrt(max(0,1-p*p)),cx=160-23*p;
 const radius=Math.hypot(a*p,b*f), az=Math.atan2(a*p,b*f);
 const edge=PI/2, tilt=1.45*sway-1.8*step;
 h.move('saddle',cx,0.8-1.8*bounce,tilt,0,151);
 // theta measures screen longitude from the nearest point.
 // The front and back of the cloth sit higher than its hanging sides.
 const depth=theta=>a*f*cos(theta-az)-b*p*sin(theta-az);
 const drape=theta=>.135*depth(theta)-8*cos(theta-az)**4;
 const hem=(theta,y,margin)=>[(radius-margin)*sin(theta),y+drape(theta)];
 function arcPoints(a0,a1,y,margin,n=24) {
   let d='';
   for(let i=0;i<=n;i++){const [x,v]=hem(mix(a0,a1,i/n),y,margin);d+=(i?'L':'M')+x+' '+v}
   return d;
 }
 function cap(y,margin,top){
   const r=radius-margin;
   return arcPoints(-edge,edge,y,margin)+
    `C${r} 127 ${r*.71} ${top} 0 ${top} C${-r*.71} ${top} ${-r} 127 ${-r} ${y+drape(-edge)}Z`;
 }
 const strip=(lo,hi,y1,y2,m)=>arcPoints(lo,hi,y1,m)+arcPoints(hi,lo,y2,m).replace('M','L')+'Z';
 h.path('carpetTrim',cap(176,0,98.4));
 h.path('carpetTop',cap(170,3.3,101.2));
 h.path('carpetBand',strip(-edge,edge,151,165,3.25));
 h.path('carpetPiping',strip(-edge,edge,167,170.5,3.1));
 // Flat turned hem on the receding edges, widening on the far side.
 const r=radius-3.3;
 let fold='';
 for(const side of [-1,1]){
   const x=side*r,y=151+drape(side*edge),inset=5.6+3.8*side*p;
   fold+=`M0 101.2 C${x*.71} 101.2 ${x} 127 ${x} ${y+18} L${x} ${y} L${x-side*inset} ${y} Q${x-side*inset} 105 0 101.2Z`;
 }
 h.path('carpetFold',fold);
 // The woven zigzag travels around the dome. Foreshortening changes
 // the stitch spacing at the silhouette without stretching its height.
 let zig='';
 for(let i=0;i<=56;i++){
   const th=mix(-edge,edge,i/56);
   const z=1-2*abs(((th-az)/PI*6+8)%1-.5);
   const [x,y]=hem(th,155+6.3*z,4.5);
   zig+=(i?'L':'M')+x+' '+y;
 }
 h.path('carpetZig',zig);
 for(let i=0;i<8;i++){
   const side=i<4?1:-1, u=side*(.71+.59*(i%4)), theta=u+az;
   const [x,y]=hem(theta,175.3,.9);
   const front=cos(theta), lag=(face-p);
   const swing=6*sin(c*2+u)+trot*sin(c*4-.74+u*.12)*25+11*sway-23*lag;
   h.move('tassel'+i,x,y,swing,0,0,.83+.17*max(0,front),.92+.07*front);
   h.show('tassel'+i,ramp(front,-.05,.25));
 }
}


function camelArt(){
 const b='@sand',m='@honey',shadeCol='b66a27';
 const leg=i=>G('leg'+i,P('M0 0','c77a2e'))+G('sunLeg'+i,P('M0 0',b))+G('hoof'+i,P('M0 0','85471e'));
 const rug=camelRug();
 const head=G('head',
 at(63,55,G('camEar0',E(0,0,12,10,'d5862d')+E(0,0,6,5,'a65b23')),1,1,35)+
 at(125,55,G('camEar1',E(0,0,12,10,'d5862d')+E(0,0,6,5,'a65b23')),1,1,-35)+
 P('M53 88Q53 39 94 39Q136 39 136 85C136 108 117 119 95 119C68 119 53 110 53 88',b)+
 pairEyes('252625','985324')+
 G('muzzle',G('chin',E(0,9,21,10,'bf7329'))+
 G('snout',P('M-27 3C-31 -13 -13 -16 0 -16C14 -16 29 -11 28 3Q27 19 0 19Q-25 20 -27 3',m))+
 G('nostrils',at(-9,-7,E(0,0,4.8,2.6,'985524'),1,1,24)+at(9,-7,E(0,0,4.8,2.6,'985524'),1,1,-24))+
 G('mouthCavity',P('M0 0','69311d')+G('insideLip',P('M0 0','c56346')))+
 G('stick',L('M0 0',3,'598038')+
    G('grassA',leaf('7dad3e','518530'))+G('grassB',leaf('398f49','276837')))+
 G('lips',L('M-12 4Q0 16 12 4',3.1,'793d1f'))));
 return shadow(90)+G('camel',leg(2)+leg(3)+leg(0)+leg(1)+
 G('camBody',G('ctail',L('M0 0',7,'c8842b'))+G('tuft',P('M0 -7C13 0 7 19 3 21C-14 16 -11 -1 0 -7','79451f'))+
 G('flank',P('M0 0',b))+G('saddle',rug)+G('chest',E(0,0,34,40,b))+G('neck',P('M0 0',b))+head))+
 G('camSpark',spray('camelDot',160,84,5))+G('camelHeart',P('M0 13Q-20 1 -14 -9Q-6 -17 0 -8Q10 -18 15 -8Q19 1 0 13','ed6054'));
}
// A pivot is a sequence of steps, with projected shoulders, hips and feet.
// The head can look round before the chest catches up.
function camFacing(m,t){
 return [
  [-.83,-.34,.30,.82,1.14,1.89,2.43,2.97],
  [-.83,.21,.24,.79,1.91,1.98,2.4,2.88],
  [-.83,.96,.16,.93,1.95,2.02,2.24,2.89],
  [-.83,.90,.14,.8,2.04,2.14,2.24,2.95],
  [-.83,.59,.37,.95,1.48,1.61,1.98,2.74],
  [-.83,.94,.30,.93,1.69,2.04,2.14,2.86]
 ][m];
}
function camStage(m,t,offset=0){
 const [from,to,start,end,,back,,home]=camFacing(m,t);
 return mix(from,to,hold(t-offset,start,end,back,home));
}
function camFeet(h,m,t,step,hop,lift,breath){
 for(let i=0;i<4;i++){
  const side=i%2? -1:1, front=i<2, a=front?1:-1;
  const skew=side*(front?1:-1);
  const spread=front?20.2:17.5,reach=front?39:-53;
  const st=camStage(m,t,front?-.035:.055);
  const [from,to,start,end,,back,,home]=camFacing(m,t);
  const timing=t-(front?-.035:.055);
  const [startAt,endAt]=timing<back?[start,end]:[back,home];
  const progress=sat((timing-startAt)/(endAt-startAt)),stride=3*progress;
  const window=.70;
  let walk=0,knee=0;
  for(let n=0;n<3;n++){
   const offset=(n+(.5+.5*skew)*(1-window))/3;
   const v=sat((progress-offset)*3/window);
   walk+=ease(v)/3;knee+=sin(PI*v);
  }
  const p=timing<back?mix(from,to,walk):mix(to,from,walk);
  const power=abs(to-from)*.5;
  const x=160+reach*st+side*(spread-7*st*st);
  const toe=160+reach*p+side*(spread-7*p*p+4.5*(1-st*st))+22*skew*step;
  const depth=front?.5+.5*side*st:sat(.02+.93*side*st);
  const rise=power*10*knee+(front?0:7*(1-st*st))+13*max(0,skew*step);
  const y=184+breath,fy=259-rise;
  const kneeX=mix(x,toe,.46)-a*(2.4*st+5*knee*power*st),ky=mix(y,fy,.52);
  const limb=`M${x-13} ${y-4}Q${x-15} ${y+1} ${kneeX-11} ${ky} L${toe-8.1} ${fy-5} Q${toe} ${fy+4} ${toe+8.1} ${fy-5} L${kneeX+11} ${ky} Q${x+15} ${y+3} ${x+12} ${y-4} Z`;
  h.path('leg'+i,limb);
  h.path('sunLeg'+i,limb);
  h.show('sunLeg'+i,depth);
  const hoof=toe+4.2*st;
  h.path('hoof'+i,`M${toe-8.1} ${fy-8}Q${hoof-13} ${fy-8} ${hoof-12} ${fy-3} Q${hoof-12} ${fy} ${hoof-9} ${fy}H${hoof+9}Q${hoof+12} ${fy} ${hoof+12} ${fy-3}Q${hoof+13} ${fy-8} ${toe+8.1} ${fy-8}Z`);
 }
}
function camelMove(h,m,t){
 const c=TAU*t/3.2,w=sin(c),a=+(m===1),j=+(m===2),s=+(m===3),e=+(m===4),id=+(m===5);
 const hello=a*(pulse(t,.63,.92,1.24)+.72*pulse(t,1.29,1.55,1.94));
 const trot=j*hold(t,.12,.44,2.49,2.93),step=trot*sin(4*c),bounce=abs(step);
 const snack=s*hold(t,.44,.74,2.08,2.54);
 const bite=s*hold(t,.38,.69,2.20,2.51);
 const gulp=s*pulse(t,1.94,2.14,2.32);
 const chew=s*(pulse(t,.48,.73,.93)+.82*pulse(t,.97,1.1,1.24)+
   .68*pulse(t,1.28,1.415,1.56)+.56*pulse(t,1.6,1.72,1.86)+.34*pulse(t,1.9,2.01,2.12));
 const dance=e*hold(t,.16,.57,2.18,2.69),sway=dance*sin(2*c);
 const wait=id*hold(t,.13,.30,.82,1.23),accept=id*hold(t,.99,1.28,2.08,2.45);
 const nod=id*(pulse(t,.95,1.21,1.5)+.53*pulse(t,1.59,1.76,2.03));
 const p=camStage(m,t),face=camStage(m,t,-.155),q=p*p;
 const turnKnee=abs(camStage(m,t,.1)-camStage(m,t,-.1));
 const yaw=[
  observe(t,-.47,.74,-.92),
  curve(t,.11,-.47,.52,.48,.71,.12,1.89,.12,2.25,-.29,2.71,-.47),
  -.47+1.31*hold(t,.06,.62,1.92,2.53)-.26*pulse(t,.79,1.26,1.67),
  -.47+1.34*hold(t,.05,.54,2.21,2.8),
  -.47+.55*dance+.83*dance*sin(2*c-.57),
  curve(t,.1,-.47,.57,.95,.92,.86,1.19,.4,1.82,.33,2.25,-.73,2.77,-.47)
 ][m];
 const aim=[observe(t+.19,-.18,1,-.95),observe(t+.2,-.18,.72,.03),observe(t+.20,-.18,.86,-.64),
  -.18+1.1*hold(t,.04,.27,2.11,2.63),-.18+.2*dance+dance*sin(2*c+.21),curve(t,.03,-.18,.22,1,.83,.86,1.11,.02,1.88,.02,2.06,-.95,2.74,-.18)][m];
 const bob=1.3*w+3*hello+2.25*turnKnee-3*bounce;
 const lift=13*bounce,tilt=-3.7*step*p;
 const dx=66+49*p+13*face+3*w+10*sway+4*step+7*snack;
 const dy=2*w+21*hello+20*snack+2*chew-7*gulp+11*sway+3*step+21*nod-7*wait-5*(1-q);
 const turn=2*w-8*hello+4*step+9*snack+13*sway+9*wait-8*nod;
 ground(h,lift);h.move('ground',0,0,0,160,259,(.57+.42*q)*(1-lift*.006),1-.009*lift);
 h.move('camel',0,-lift);
 camFeet(h,m,t,step,bounce,lift,bob);
 h.move('camBody',0,bob,tilt,160,195);
 const front=160+41*p,back=160-51*p;
 const x0=min(front,back)-39-6*(1-q),x1=max(front,back)+39+6*(1-q),ky=157;
 h.path('flank',`M${x0} 173 Q${x0} 125 ${160-12*p} 119 Q${x1} 125 ${x1} 173 Q${x1} 218 ${160-4*p} 218 Q${x0} 218 ${x0} 173Z`);
 const hip=back-29*p,fly=sin(c*2-.55)-.64*step-.65*sway;
 const xTip=hip-41*p-12*fly,yTip=191-5*fly*fly;
 h.path('ctail',`M${hip+11*p} 151Q${xTip+6*fly-4*p} 132 ${xTip} ${yTip}`);
 h.move('tuft',xTip,yTip,13*fly+11*p);
 moveRug(h,p,face,bounce,step,sway,trot,c);
 const hx=94+dx,hy=91+dy;
 // Neck and face share the front layer. The rug always sits behind them.
 const chin=mix(front,hx,.34)+3*sway;
 h.move('chest',front,171,0,0,0,1-.17*q,1);
 h.path('neck',`M${front-30} 187C${front-33} 157 ${chin-20} ${hy+55} ${hx-23} ${hy}Q${hx} ${hy-16} ${hx+23} ${hy}C${chin+20} ${hy+55} ${front+33} 157 ${front+30} 187Q${front} 216 ${front-30} 187Z`);
 h.move('head',dx,dy,turn,94,96);
 for(let i=0;i<2;i++){
   const side=i?1:-1;
   h.move('camEar'+i,3*yaw,side*2*yaw,side*(29*pulse(t,1.74+i*.18,1.85+i*.18,1.98+i*.18)+13*hello+16*chew-9*w+24*nod),0,0,1-.31*max(0,side*yaw),1);
 }
 const nose=94+36*yaw,dyN=.7*chew;
 h.move('muzzle',nose,98+dyN,4*yaw-3*chew);
 h.move('snout',6*yaw,-1.6*chew,4*yaw,0,-2,1-.18*yaw*yaw,1);
 h.move('chin',5*yaw+1.5*chew,1.4+6.5*chew+1.8*gulp,0,0,1,1,1);
 // The mouth closes on each bite. Stalk, jaw and lips share one local origin.
 const shift=1.5*snack*sin((t-.81)*10),mx=3*yaw+shift;
 const mw=12-3.6*bite+2*chew-3*gulp,ey=4+3.6*bite;
 const arch=12*(1-bite)-.8*bite-1.7*chew;
 h.move('lips',mx,0,5*yaw,0,0,1.05+.27*accept,1);
 h.path('lips',`M${-mw} ${ey} Q0 ${ey+arch} ${mw} ${ey}`);
 h.move('mouthCavity',mx,0,5*yaw,0,0,1.05,1);
 h.path('mouthCavity',`M${-mw} ${ey}Q0 ${ey+arch} ${mw} ${ey}C${mw-.4} ${ey+13*chew} ${1-mw} ${ey+13*chew} ${-mw} ${ey}Z`);
 h.path('insideLip',`M-5 ${ey+6.7*chew}Q0 ${ey+4*chew} 5 ${ey+6.7*chew}Q0 ${ey+10.2*chew} -5 ${ey+6.7*chew}Z`);
 h.show('mouthCavity',ramp(chew,0,.13));
 h.move('nostrils',9.8*yaw,-1.8*chew,0,0,-7,1-.52*yaw*yaw,1);
 glance(h,{x:94+16*yaw,y:74-2*wait,gap:33,w:11.8,r:13.2,yaw,aim,brow:1,up:wait-.56*snack,blink:max(blink(t,2.94),blink(t,.088),ease(hello*1.48),.96*snack*hold(t,1.15,1.3,1.67,1.83),.96*ease(1.32*bounce),ease(nod*1.55)),wink:dance,lid:.82,surprise:wait+.21*turnKnee,raise:wait*.5,smile:accept});
 const consumed=s*(13*ramp(t,.78,.932)+12*ramp(t,1.112,1.24)+11*ramp(t,1.435,1.56)+13*ramp(t,1.736,1.86));
 const length=max(0,49-consumed),enter=s*ramp(t,.44,.706);
 h.show('stick',enter*ramp(length,0,3));
 h.move('stick',mx+2+16*(1-enter),ey+2.8*chew+12*(1-enter),21+11*(1-enter)+4*shift-5*chew,0,0,enter);
 h.path('stick',`M0 0 Q${length*.56} 0 ${length} ${length*length*.0036}`);
 for (let k=0;k<2;k++){
   const at=max(0,(k?39:22)-consumed),q=(k?.42:.54)*ease(at/11);
   h.move(k?'grassB':'grassA',at,at*at*.0036,k?29:5,0,0,q,k?-q:q);
 }
 h.show('camSpark',j+e);h.move('camSpark',-95,5,0,160,84,.82,.9);burst(h,'camelDot',t,.79,.92,53,5);
 h.move('camelHeart',239,93-sat((t-.81)/1.19)*62,9*w,0,0,a*hold(t,.79,1.1,1.65,2.11));
}

register('camel','HE','Camel','ffeaca',['Ear flick','Double nod','Happy trot','Midday snack','Neck dance'],camelArt,camelMove);


global.WordArkCast=Object.freeze({create,modes,seconds:3.2,cast:cards.map(({id,name,lang,tone,labels})=>({id,name,lang,tone,labels}))});
})(window);

