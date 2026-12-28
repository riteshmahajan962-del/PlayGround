import * as THREE from 'three';

const canvas=document.querySelector('#world');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x101d2b);
scene.fog=new THREE.FogExp2(0x101d2b,.0024);
const camera=new THREE.PerspectiveCamera(64,innerWidth/innerHeight,.1,1400);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
scene.add(new THREE.HemisphereLight(0x91b6d2,0x101923,1.35));
const moon=new THREE.DirectionalLight(0x9ec8ff,2.1);moon.position.set(-80,120,40);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);moon.shadow.camera.left=-160;moon.shadow.camera.right=160;moon.shadow.camera.top=160;moon.shadow.camera.bottom=-160;scene.add(moon);
const cityLight=new THREE.PointLight(0xff563d,80,170,2);cityLight.position.set(0,30,0);scene.add(cityLight);
const mat=(color,rough=.72,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const groundMat=mat(0x131d26,.95),roadMat=mat(0x111820,.9),sideMat=mat(0x29333b,.9),blueGlass=mat(0x263e50,.26,.38),darkGlass=mat(0x1b2c3b,.3,.34);
const windowMat=new THREE.MeshBasicMaterial({color:0xffcb82}),coolWindow=new THREE.MeshBasicMaterial({color:0x84b9dd}),offWindow=new THREE.MeshBasicMaterial({color:0x314453});
const boxGeo=new THREE.BoxGeometry(1,1,1);
function box(parent,geometry,material,x,y,z,sx,sy,sz){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
// Manhattan-sized playable district: streets, avenues, parks and a deliberately varied skyline.
box(scene,boxGeo,groundMat,0,-.8,0,820,1,820);
const cityGroup=new THREE.Group();scene.add(cityGroup);
const roadLines=[];
for(let axis=-360;axis<=360;axis+=60){
  box(cityGroup,boxGeo,roadMat,axis,-.27,0,axis%120===0?18:13,.18,780);
  box(cityGroup,boxGeo,roadMat,0,-.27,axis,780,.18,axis%120===0?18:13);
  // pale curb strips flanking each avenue
  for(const s of [-1,1]){box(cityGroup,boxGeo,sideMat,axis+s*(axis%120===0?10:7.5),-.11,0,1.1,.24,780);box(cityGroup,boxGeo,sideMat,0,-.11,axis+s*(axis%120===0?10:7.5),780,.24,1.1)}
  roadLines.push(axis);
}
// Dash marks and crosswalks are instanced for a dense but inexpensive street surface.
const dashMat=new THREE.MeshBasicMaterial({color:0x9aabb4});
for(let road=-360;road<=360;road+=60){for(let p=-370;p<370;p+=19){box(cityGroup,boxGeo,dashMat,road,-.155,p,.24,.025,7);box(cityGroup,boxGeo,dashMat,p,-.155,road,7,.025,.24)}}
// Central Bryant-inspired park with glowing trees and walkways.
const park=new THREE.Group();park.position.set(0,.1,0);scene.add(park);
box(park,boxGeo,mat(0x183a38,.94),0,-.08,0,49,.24,43);
for(let i=0;i<34;i++){const x=(Math.random()-.5)*43,z=(Math.random()-.5)*37;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28,.42,3.8,7),mat(0x493a33));trunk.position.set(x,1.8,z);park.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7+Math.random(),1),mat(i%3?0x1e5149:0x2d6557));crown.position.set(x,4.1,z);crown.castShadow=true;park.add(crown);if(i%4===0){const lamp=new THREE.PointLight(0xffd18c,2,9);lamp.position.set(x,2.7,z);park.add(lamp)}}
// A small central fountain catches the city light.
const fountain=new THREE.Mesh(new THREE.CylinderGeometry(4,4.4,.65,20),mat(0x4c6066,.28,.45));fountain.position.set(0,.35,0);park.add(fountain);
const water=new THREE.Mesh(new THREE.CylinderGeometry(3.55,3.55,.18,20),new THREE.MeshStandardMaterial({color:0x3e9ab4,metalness:.65,roughness:.18,emissive:0x073241}));water.position.set(0,.77,0);park.add(water);
const buildings=[],buildingRects=[];
const facadeColors=[0x243849,0x2c3b49,0x384653,0x26313c,0x41515d,0x273b4d,0x4b4d4a];
const windowGeo=new THREE.BoxGeometry(1,1,1);
for(let gx=-330;gx<=330;gx+=60){for(let gz=-330;gz<=330;gz+=60){if(Math.abs(gx)<36&&Math.abs(gz)<34)continue;
 const bw=42+Math.random()*7,bd=42+Math.random()*7;let h=26+Math.random()*85;
 const distance=Math.hypot(gx,gz);h+=Math.max(0,1-distance/490)*95;
 if(Math.abs(gx)<120&&Math.abs(gz)<120)h+=25+Math.random()*45;
 const g=new THREE.Group();g.position.set(gx,0,gz);cityGroup.add(g);
 const color=facadeColors[Math.floor(Math.random()*facadeColors.length)],baseMat=mat(color,.3,.32);
 box(g,boxGeo,baseMat,0,h/2,0,bw,h,bd);
 // stepped rooftop crowns, antennae and mechanical penthouses
 box(g,boxGeo,mat(color+0x101010,.42,.3),0,h+1.1,0,bw*.76,2.2,bd*.78);
 if(h>90){box(g,boxGeo,baseMat,0,h+7,0,bw*.36,11,bd*.35);const mast=new THREE.Mesh(new THREE.CylinderGeometry(.12,.22,10,6),mat(0x87939a,.3,.7));mast.position.set(3,h+17,2);g.add(mast)}
 // dense glowing windows, framed as softly lit vertical strips
 const rows=Math.floor(h/5.6),cols=Math.floor(bw/4.2);
 const warm=new THREE.InstancedMesh(windowGeo,windowMat,Math.max(1,rows*cols*2));const cool=new THREE.InstancedMesh(windowGeo,coolWindow,Math.max(1,rows*cols));const off=new THREE.InstancedMesh(windowGeo,offWindow,Math.max(1,rows*cols));
 let wi=0,ci=0,oi=0;const tmp=new THREE.Object3D();
 for(let yy=3.7;yy<h-2;yy+=5.6){for(let xx=-bw/2+2.2;xx<bw/2-1;xx+=4.2){if(Math.random()<.42)continue;const width=1.65,height=2.8;const which=Math.random();const target=which>.75?warm:which>.42?cool:off;let id=which>.75?wi++:which>.42?ci++:oi++;
  tmp.position.set(xx,yy,bd/2+.055);tmp.scale.set(width,height,.08);tmp.updateMatrix();target.setMatrixAt(id,tmp.matrix);
  tmp.position.set(bw/2+.055,yy,xx/(bw/bd));tmp.scale.set(.08,height,width);tmp.updateMatrix();target.setMatrixAt(id,tmp.matrix);
 }}
 warm.count=Math.max(1,wi);cool.count=Math.max(1,ci);off.count=Math.max(1,oi);warm.instanceMatrix.needsUpdate=true;cool.instanceMatrix.needsUpdate=true;off.instanceMatrix.needsUpdate=true;g.add(warm,cool,off);
 // ledge trim and a few rooftop signs
 if(Math.random()<.24){const sign=box(g,boxGeo,mat(0x172b3b,.3,.55),0,h*.72,bd/2+.18,bw*.65,5,.3);const glow=new THREE.PointLight(0x39a5d6,12,35);glow.position.set(0,h*.72+1,bd/2+4);g.add(glow)}
 buildings.push({x:gx,z:gz,w:bw,d:bd,h,mesh:g});buildingRects.push({x:gx,z:gz,w:bw,d:bd,h});
}}
// distant silhouette around the playable core
for(let i=0;i<85;i++){const angle=Math.random()*Math.PI*2,r=390+Math.random()*100,h=50+Math.random()*155;const b=box(scene,boxGeo,mat(0x182b3c,.38,.35),Math.cos(angle)*r,h/2,Math.sin(angle)*r,24+Math.random()*20,h,25+Math.random()*20);b.castShadow=false;}

// Hero silhouette, hand-finished from procedural forms so the game runs without large downloads.
const hero=new THREE.Group();scene.add(hero);
const suitRed=new THREE.MeshStandardMaterial({color:0xc9263b,roughness:.48,metalness:.08});
const suitBlue=new THREE.MeshStandardMaterial({color:0x142d59,roughness:.55,metalness:.12});
const suitDark=new THREE.MeshStandardMaterial({color:0x0b1725,roughness:.62});
const eyeMat=new THREE.MeshStandardMaterial({color:0xf2f5f4,roughness:.22,metalness:.1,emissive:0x8199ab,emissiveIntensity:.3});
const webMat=new THREE.MeshBasicMaterial({color:0x172b3a});
const sphereGeo=new THREE.SphereGeometry(1,16,12),limbGeo=new THREE.CylinderGeometry(.13,.18,1,10),headGeo=new THREE.SphereGeometry(.38,20,16);
function ball(parent,material,pos,scale,geo=sphereGeo){const o=new THREE.Mesh(geo,material);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
ball(hero,suitBlue,[0,1.28,0],[.32,.48,.2]);ball(hero,suitRed,[0,1.59,0],[.35,.2,.22]);ball(hero,suitRed,[0,.94,0],[.28,.19,.18]);
ball(hero,suitRed,[0,1.99,0],[.29,.37,.27],headGeo);
ball(hero,eyeMat,[-.13,2.03,-.236],[.09,.12,.028]);ball(hero,eyeMat,[.13,2.03,-.236],[.09,.12,.028]);
function limb(name,material,length=.56){const pivot=new THREE.Group();pivot.name=name;hero.add(pivot);const mesh=new THREE.Mesh(limbGeo,material);mesh.position.y=-length/2;mesh.scale.set(1,length,1);mesh.castShadow=true;pivot.add(mesh);return pivot}
const arms=[limb('left-arm',suitRed,.58),limb('right-arm',suitRed,.58)],legs=[limb('left-leg',suitBlue,.63),limb('right-leg',suitBlue,.63)];
arms[0].position.set(-.37,1.67,0);arms[1].position.set(.37,1.67,0);legs[0].position.set(-.16,.83,0);legs[1].position.set(.16,.83,0);
for(const side of [-1,1]){ball(hero,suitBlue,[side*.17,.25,-.035],[.15,.28,.22]);ball(hero,suitRed,[side*.17,.06,-.07],[.16,.11,.29]);}
for(let r=0;r<3;r++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.09+r*.055,.006,4,24),webMat);ring.position.set(0,1.56,-.207);hero.add(ring)}
for(let a=0;a<8;a++){const angle=a*Math.PI/4;const line=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.43,4),webMat);line.position.set(Math.sin(angle)*.14,1.56,-.208);line.rotation.z=-angle;hero.add(line)}

// Articulated city traffic follows the avenue grid, with headlamps and tail lamps.
const cars=[],carColors=[0x263e50,0x4b5359,0x9b343b,0xb7b6ac,0x192a38];
for(let i=0;i<40;i++){const horizontal=Math.random()>.5,road=roadLines[Math.floor(Math.random()*roadLines.length)];const g=new THREE.Group();scene.add(g);const color=carColors[i%carColors.length];
 box(g,boxGeo,mat(color,.35,.3),0,.72,0,2.4,.85,4.2);box(g,boxGeo,mat(0x223747,.22,.35),0,1.22,-.1,1.85,.58,2.1);
 for(const x of [-.76,.76]){box(g,boxGeo,new THREE.MeshBasicMaterial({color:0xffe6bc}),x,.68,-2.12,.3,.16,.08);box(g,boxGeo,new THREE.MeshBasicMaterial({color:0xff394b}),x,.66,2.12,.3,.15,.08)}
 const lane=(Math.random()>.5?1:-1)*3.2;g.position.set(horizontal?road+lane:(Math.random()-.5)*760,.05,horizontal?(Math.random()-.5)*760:road+lane);g.rotation.y=horizontal?(lane>0?0:Math.PI):(lane>0?Math.PI/2:-Math.PI/2);cars.push({g,horizontal,road,lane,speed:8+Math.random()*13,dir:Math.random()>.5?1:-1});}

// Pedestrians are warm silhouettes walking the avenues and park perimeter.
const pedestrians=[],personMats=[mat(0x384a5a),mat(0x674242),mat(0x655b46),mat(0x344c50),mat(0x7d7a70)];
for(let i=0;i<64;i++){const p=new THREE.Group(),coat=personMats[i%personMats.length];ball(p,coat,[0,.72,0],[.22,.39,.14]);ball(p,mat(0xb58d77),[0,1.18,0],[.15,.17,.15]);for(const x of [-.1,.1]){const l=new THREE.Mesh(limbGeo,mat(0x172433));l.scale.set(.65,.48,.65);l.position.set(x,.26,0);p.add(l)}p.position.set((Math.random()-.5)*650,.02,(Math.random()-.5)*650);p.userData={angle:Math.random()*6.28,phase:Math.random()*6.28,speed:1+Math.random()*2};scene.add(p);pedestrians.push(p)}

// Rain streaks are a subtle volumetric veil, with moving highlights at street level.
const rainCount=1100,rainPos=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPos[i*3]=(Math.random()-.5)*210;rainPos[i*3+1]=Math.random()*100;rainPos[i*3+2]=(Math.random()-.5)*210}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0x9ebbd2,size:.12,transparent:true,opacity:.43,depthWrite:false}));scene.add(rain);

const player={pos:new THREE.Vector3(0,0,0),vel:new THREE.Vector3(0,0,0),grounded:true,health:100,energy:100,swingLength:0};
hero.position.copy(player.pos);
const anchorMarker=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),new THREE.MeshBasicMaterial({color:0x9fe5ff,wireframe:true}));anchorMarker.visible=false;scene.add(anchorMarker);
const webLineGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const webLine=new THREE.Line(webLineGeo,new THREE.LineBasicMaterial({color:0xd9f4ff,transparent:true,opacity:.9}));webLine.visible=false;scene.add(webLine);
const beacon=new THREE.Group();scene.add(beacon);const beaconGlow=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,7,8),new THREE.MeshBasicMaterial({color:0xf04461,transparent:true,opacity:.28}));beacon.add(beaconGlow);const beaconTop=new THREE.Mesh(new THREE.OctahedronGeometry(1.7),new THREE.MeshBasicMaterial({color:0xff435b,wireframe:true}));beaconTop.position.y=8;beacon.add(beaconTop);
let crimePos=new THREE.Vector3(90,0,-28);beacon.position.copy(crimePos);let crimeActive=true,crimeCount=0,enemies=[];
function makeEnemy(x,z){const g=new THREE.Group();scene.add(g);const body=ball(g,mat(0x282f37),[0,1.05,0],[.4,.55,.3]);ball(g,mat(0x7d3434),[0,1.68,0],[.28,.25,.25]);for(const sx of [-.3,.3]){const limbMesh=new THREE.Mesh(limbGeo,mat(0x343d47));limbMesh.scale.set(1,.7,1);limbMesh.position.set(sx,.84,0);g.add(limbMesh)}g.position.set(x,0,z);return{g,hp:2,stun:0,phase:Math.random()*8}}
function spawnCrime(){crimeActive=true;const options=[[-150,-75],[90,-150],[170,75],[-70,180],[240,-50]];const o=options[crimeCount%options.length];crimePos.set(o[0],0,o[1]);beacon.position.copy(crimePos);beacon.visible=true;enemies=[];for(let i=0;i<3;i++){const a=i*Math.PI*2/3;enemies.push(makeEnemy(crimePos.x+Math.cos(a)*7,crimePos.z+Math.sin(a)*7))}document.querySelector('#objective-text').textContent='Stop the robbery · reach the red signal';document.querySelector('#mission-title').innerHTML='A CITY IN THE<br><em>SHADOWS</em>';document.querySelector('#mission-copy').textContent='A robbery in progress. Get there before someone gets hurt.';document.querySelector('#map-crime').style.display='block';}
// Give the opening exploration a distant signal so the objective is actionable immediately.
spawnCrime();
const keys=new Set(),clock=new THREE.Clock(),cameraTarget=new THREE.Vector3();
let yaw=0,cameraPitch=.12,cameraDistance=10,paused=false,swinging=false,grapple=null,attackCooldown=0,webCooldown=0,toastTimer=0,respawnTimer=0,quality='high',rainOn=true,mouseDown=false,lastPointer={x:0,y:0};
const $=s=>document.querySelector(s);
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');toastTimer=2.3}
function notice(text){const el=$('#center-notice');el.textContent=text;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
function nearestBuilding(max=90){let best=null,bestDist=max;const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));for(const b of buildings){const v=new THREE.Vector3(b.x-player.pos.x,b.h-player.pos.y-1,b.z-player.pos.z);const d=v.length();if(d<bestDist&&v.dot(forward)>-35){bestDist=d;best=new THREE.Vector3(b.x+(Math.random()-.5)*b.w*.55,b.h+2,b.z+(Math.random()-.5)*b.d*.55)}}return best}
function startSwing(){if(player.pos.y<2.8){if(player.grounded){player.vel.y=10;player.grounded=false}else return}const p=nearestBuilding(110);if(!p){toast('NO BUILDING IN WEB RANGE');return}grapple=p;player.swingLength=Math.max(9,p.distanceTo(player.pos)-1.5);swinging=true;anchorMarker.position.copy(p);anchorMarker.visible=true;webLine.visible=true;toast('WEB LINE ATTACHED')}
function stopSwing(){swinging=false;grapple=null;anchorMarker.visible=false;webLine.visible=false}
function zip(){if(!grapple){const p=nearestBuilding(125);if(p){grapple=p;anchorMarker.position.copy(p);anchorMarker.visible=true}}if(grapple){const d=new THREE.Vector3().subVectors(grapple,player.pos);const len=d.length();d.normalize();player.vel.addScaledVector(d,Math.min(27,len*.24));player.pos.addScaledVector(d,Math.min(4,len*.15));player.grounded=false;toast('WEB ZIP');}}
function jump(){if(player.grounded){player.vel.y=12.5;player.grounded=false;stopSwing()}else if(swinging){player.vel.y+=5;player.vel.multiplyScalar(1.08);stopSwing();toast('WEB RELEASE')}}
function doWeb(){if(webCooldown>0)return;webCooldown=.65;const target=enemies.filter(e=>e.hp>0).sort((a,b)=>a.g.position.distanceTo(hero.position)-b.g.position.distanceTo(hero.position))[0];if(target&&target.g.position.distanceTo(hero.position)<27){target.stun=2.7;target.hp--;const lineGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,1.6,0).add(hero.position),target.g.position.clone().add(new THREE.Vector3(0,1.2,0))]);const shot=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0xe9f9ff}));scene.add(shot);setTimeout(()=>{scene.remove(shot);lineGeo.dispose()},180);toast('WEBBED! CLOSE IN FOR A STRIKE')}else{zip()}}
function doAttack(){if(attackCooldown>0)return;attackCooldown=.48;const target=enemies.filter(e=>e.hp>0&&e.g.position.distanceTo(hero.position)<5.2).sort((a,b)=>a.g.position.distanceTo(hero.position)-b.g.position.distanceTo(hero.position))[0];if(target){target.hp--;target.stun=.85;const dir=new THREE.Vector3().subVectors(target.g.position,player.pos).normalize();target.g.position.addScaledVector(dir,3.8);player.vel.addScaledVector(dir,4);notice(target.hp<=0?'TAKEDOWN':'WEB STRIKE');if(target.hp<=0){target.g.visible=false;crimeCount++;if(enemies.every(e=>e.hp<=0)){crimeActive=false;beacon.visible=false;document.querySelector('#map-crime').style.display='none';document.querySelector('#objective-text').textContent='Crime stopped · keep patrolling';document.querySelector('#mission-title').innerHTML='NEIGHBORHOOD<br><em>WATCH</em>';document.querySelector('#mission-copy').textContent='That’s one less bad night for New York. The city is yours.';player.health=Math.min(100,player.health+15);toast('CRIME STOPPED  ·  +15 VITALS');setTimeout(spawnCrime,9500)}}}else{hero.rotation.y+=.55;notice('WEB STRIKE')}}

let moveInput={x:0,y:0};
function getMove(){let x=0,y=0;if(keys.has('KeyA')||keys.has('ArrowLeft'))x-=1;if(keys.has('KeyD')||keys.has('ArrowRight'))x+=1;if(keys.has('KeyW')||keys.has('ArrowUp'))y+=1;if(keys.has('KeyS')||keys.has('ArrowDown'))y-=1;x+=moveInput.x;y+=moveInput.y;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}return{x,y}}
function obstaclePush(){
 for(const b of buildingRects){const dx=player.pos.x-b.x,dz=player.pos.z-b.z;const px=b.w/2+.75-Math.abs(dx),pz=b.d/2+.75-Math.abs(dz);if(px>0&&pz>0&&player.pos.y<b.h-1){if(player.pos.y>1.8&&!player.grounded&&player.vel.y<2){player.vel.y=7;player.pos.y+=.12;continue}if(px<pz){player.pos.x+=Math.sign(dx||1)*px;player.vel.x=0}else{player.pos.z+=Math.sign(dz||1)*pz;player.vel.z=0}}}
}
function updateHero(dt,t){const input=getMove(),forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const wish=forward.multiplyScalar(input.y).add(right.multiplyScalar(input.x));if(wish.lengthSq()>0)wish.normalize();
 const speed=keys.has('ShiftLeft')?19:12;const accel=player.grounded?38:14;player.vel.x+=wish.x*accel*speed/12*dt;player.vel.z+=wish.z*accel*speed/12*dt;
 const drag=player.grounded?Math.exp(-5.3*dt):Math.exp(-.32*dt);player.vel.x*=drag;player.vel.z*=drag;
 if(swinging&&grapple){const to=new THREE.Vector3().subVectors(grapple,player.pos);const dist=to.length(),dir=to.normalize();player.vel.y-=19*dt;player.vel.addScaledVector(wish,13*dt);const ropeLength=Math.max(9,grapple.distanceTo(new THREE.Vector3(0,0,0))*.0+player.swingLength);if(dist>ropeLength){player.pos.addScaledVector(dir,dist-ropeLength);const radial=player.vel.dot(dir);if(radial<0)player.vel.addScaledVector(dir,-radial);player.vel.addScaledVector(dir,-4*dt)} }
 else if(!player.grounded)player.vel.y-=22*dt;
 player.pos.addScaledVector(player.vel,dt);
 if(player.pos.y<=0){player.pos.y=0;player.vel.y=0;player.grounded=true;if(swinging)stopSwing()}else player.grounded=false;
 // Stay in the walkable district. Roads and sidewalks remain continuous, with soft boundary recovery.
 player.pos.x=THREE.MathUtils.clamp(player.pos.x,-375,375);player.pos.z=THREE.MathUtils.clamp(player.pos.z,-375,375);obstaclePush();
 if(wish.lengthSq()>.02){const face=Math.atan2(wish.x,-wish.z);hero.rotation.y=THREE.MathUtils.euclideanModulo(face+Math.PI,Math.PI*2)-Math.PI}
 hero.position.copy(player.pos);const run=wish.lengthSq()>.02;const airborne=!player.grounded;const swingPose=swinging;
 arms[0].rotation.x=arms[1].rotation.x=swingPose?-2.25:airborne?-.8:run?Math.sin(t*11)*.72:-.12;
 arms[0].rotation.z=swingPose?.4:run?-.12:0;arms[1].rotation.z=swingPose?-.4:run?.12:0;
 legs[0].rotation.x=legs[1].rotation.x=airborne?-.5:run?Math.sin(t*11+Math.PI)*.72:0;
 hero.position.y+=run&&!airborne?Math.abs(Math.sin(t*11))*.06:0;
 if(swinging&&grapple){webLine.geometry.setFromPoints([hero.position.clone().add(new THREE.Vector3(0,1.8,0)),grapple]);anchorMarker.rotation.y=t*.8;$('#swing-readout').classList.add('active');$('#speed-value').textContent=Math.round(Math.hypot(player.vel.x,player.vel.z,player.vel.y)*3.6)}else $('#swing-readout').classList.remove('active');
 const target=new THREE.Vector3(player.pos.x,player.pos.y+1.5,player.pos.z);cameraTarget.lerp(target,1-Math.exp(-7*dt));const back=new THREE.Vector3(Math.sin(yaw)*cameraDistance,3.6+cameraPitch*5,Math.cos(yaw)*cameraDistance);const desired=cameraTarget.clone().add(back);camera.position.lerp(desired,1-Math.exp(-5.5*dt));camera.lookAt(cameraTarget);
}
function updateWorld(dt,t){
 for(const c of cars){const p=c.g.position;if(c.horizontal){p.z+=c.speed*c.dir*dt;if(p.z>390)p.z=-390;if(p.z<-390)p.z=390}else{p.x+=c.speed*c.dir*dt;if(p.x>390)p.x=-390;if(p.x<-390)p.x=390}}
 for(const p of pedestrians){const u=p.userData;u.angle+=dt*u.speed*.12;p.position.x+=Math.cos(u.angle)*u.speed*dt;p.position.z+=Math.sin(u.angle)*u.speed*dt;if(Math.abs(p.position.x)>370||Math.abs(p.position.z)>370){u.angle+=Math.PI;p.position.x=THREE.MathUtils.clamp(p.position.x,-365,365);p.position.z=THREE.MathUtils.clamp(p.position.z,-365,365)}p.rotation.y=-u.angle;}
 if(rainOn){const a=rainGeo.attributes.position;for(let i=0;i<rainCount;i++){a.array[i*3]+=player.vel.x*dt*.22;a.array[i*3+1]-=42*dt;a.array[i*3+2]+=player.vel.z*dt*.22;if(a.array[i*3+1]<0){a.array[i*3+1]=85+Math.random()*18;a.array[i*3]=player.pos.x+(Math.random()-.5)*180;a.array[i*3+2]=player.pos.z+(Math.random()-.5)*180}}a.needsUpdate=true;rain.position.set(0,0,0)}
 beaconTop.rotation.y=t*.55;beaconGlow.scale.y=1+.08*Math.sin(t*4);
 for(const e of enemies){if(e.hp<=0)continue;e.stun=Math.max(0,e.stun-dt);if(e.stun<=0&&e.g.position.distanceTo(player.pos)<24){const d=new THREE.Vector3().subVectors(player.pos,e.g.position);d.y=0;if(d.length()>2.4){d.normalize();e.g.position.addScaledVector(d,dt*1.6);e.g.rotation.y=Math.atan2(d.x,-d.z)}else if(Math.random()<dt*.12){player.health=Math.max(0,player.health-4);$('#health-fill').style.width=player.health+'%';$('#health-value').textContent=player.health;if(player.health===0){player.health=100;player.pos.set(0,0,68);player.vel.set(0,0,0);$('#health-fill').style.width='100%';$('#health-value').textContent='100';notice('BACK IN THE FIGHT')}}}}
 attackCooldown=Math.max(0,attackCooldown-dt);webCooldown=Math.max(0,webCooldown-dt);if(toastTimer>0&&(toastTimer-=dt)<=0)$('#toast').classList.remove('show');
 const m=$('#map-player');m.style.transform=`translate(calc(-50% + ${player.pos.x/6}px),calc(-50% + ${player.pos.z/6}px))`;
}

function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035),t=clock.elapsedTime;if(!paused){updateHero(dt,t);updateWorld(dt,t)}renderer.render(scene,camera)}
function pause(){paused=true;$('#pause-overlay').classList.add('open');stopSwing()}
function resume(){paused=false;$('#pause-overlay').classList.remove('open');clock.getDelta()}
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;keys.add(e.code);if(e.code==='Space')jump();if(e.code==='KeyE')startSwing();if(e.code==='KeyQ')doWeb();if(e.code==='KeyF')doAttack();if(e.code==='KeyR')zip();if(e.code==='Escape'){paused?resume():pause()}});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyE')stopSwing()});
canvas.addEventListener('pointerdown',e=>{mouseDown=true;lastPointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!mouseDown)return;const dx=e.clientX-lastPointer.x,dy=e.clientY-lastPointer.y;lastPointer={x:e.clientX,y:e.clientY};yaw-=dx*.004;cameraPitch=THREE.MathUtils.clamp(cameraPitch-dy*.0015,-.35,.8)});
canvas.addEventListener('pointerup',()=>mouseDown=false);canvas.addEventListener('pointercancel',()=>mouseDown=false);
$('#pause-open').addEventListener('click',pause);$('#resume-button').addEventListener('click',resume);
$('#quality-select').addEventListener('change',e=>{quality=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='high'?1.7:1.15));renderer.shadowMap.enabled=quality==='high';toast(quality==='high'?'CINEMATIC QUALITY':'BALANCED QUALITY')});
$('#weather-toggle').addEventListener('click',e=>{rainOn=!rainOn;rain.visible=rainOn;e.currentTarget.classList.toggle('on',rainOn);e.currentTarget.textContent=rainOn?'ON':'OFF';$('.city-time span').textContent=rainOn?'LIGHT RAIN':'CLEAR SKIES'});
const joystick=$('#joystick'),knob=$('#stick-knob');let joyPointer=null;
joystick.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joystick.setPointerCapture(e.pointerId);updateStick(e)});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)updateStick(e)});
joystick.addEventListener('pointerup',e=>{if(e.pointerId===joyPointer){joyPointer=null;moveInput={x:0,y:0};knob.style.transform='translate(0,0)'}});
joystick.addEventListener('pointercancel',()=>{joyPointer=null;moveInput={x:0,y:0};knob.style.transform='translate(0,0)'});
function updateStick(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d}moveInput={x:dx/max,y:-dy/max};knob.style.transform=`translate(${dx}px,${dy}px)`}
for(const btn of document.querySelectorAll('.touch-button')){const action=btn.dataset.action;btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);btn.classList.add('pressed');if(action==='swing')startSwing();if(action==='jump')jump();if(action==='web')doWeb();if(action==='attack')doAttack()});const up=()=>{btn.classList.remove('pressed');if(action==='swing')stopSwing()};btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up)}
window.addEventListener('blur',()=>{keys.clear();if(mouseDown)mouseDown=false});window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
// Position beacon map marker relative to the player for a useful navigation cue.
setInterval(()=>{if(!crimeActive)return;const dx=crimePos.x-player.pos.x,dz=crimePos.z-player.pos.z;$('#map-crime').style.left=`${THREE.MathUtils.clamp(50+dx/8,12,88)}%`;$('#map-crime').style.top=`${THREE.MathUtils.clamp(48+dz/8,12,88)}%`},300);
animate();setTimeout(()=>$('#loading').classList.add('done'),900);



