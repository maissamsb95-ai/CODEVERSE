import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const portals = [
  { id:'academy', name:'CODE ACADEMY', sub:'Learn by entering', color:'#57d9ff', code:'01', detail:'A living library of logic, patterns and practical coding paths.' },
  { id:'missions', name:'MISSION ZONE', sub:'Prove what you know', color:'#a78bfa', code:'02', detail:'Short challenges that turn knowledge into skill. Earn XP as you solve.' },
  { id:'ai', name:'AI DIMENSION', sub:'Explore intelligence', color:'#54e6c1', code:'03', detail:'Meet the ideas behind machine learning, prompts and intelligent systems.' },
  { id:'bugs', name:'BUG HUNTER', sub:'Find. Fix. Evolve.', color:'#ff8f9d', code:'04', detail:'Trace strange behavior, inspect clues and repair broken logic.' }
];

function World({ onPortal, onReady }) {
  const mount = useRef(null);
  const callback = useRef(onPortal);
  callback.current = onPortal;
  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070b18');
    scene.fog = new THREE.FogExp2('#070b18', 0.025);
    const camera = new THREE.PerspectiveCamera(72, host.clientWidth / host.clientHeight, 0.1, 180);
    camera.position.set(0, 1.7, 11);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x9acfff, 0x101326, 1.7));
    const key = new THREE.PointLight(0x398cff, 24, 38); key.position.set(0, 7, 3); scene.add(key);
    const violet = new THREE.PointLight(0x7b45ff, 18, 30); violet.position.set(-9, 3, -8); scene.add(violet);

    const floorMat = new THREE.MeshStandardMaterial({color:0x0b1530, metalness:.72, roughness:.34});
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100,100,1,1), floorMat);
    floor.rotation.x = -Math.PI/2; floor.position.y = -0.08; scene.add(floor);
    const grid = new THREE.GridHelper(100, 90, 0x2365a4, 0x152c50); grid.position.y = -0.045; scene.add(grid);

    // A monumental geometric gateway anchors the central plaza.
    const gate = new THREE.Group(); gate.position.set(0,0,-18); scene.add(gate);
    const frameMat = new THREE.MeshStandardMaterial({color:0x172b54, metalness:.8, roughness:.22, emissive:0x102b59, emissiveIntensity:.8});
    const glowMat = new THREE.MeshBasicMaterial({color:0x45cfff});
    const left = new THREE.Mesh(new THREE.BoxGeometry(.42,8,.55), frameMat); left.position.set(-4,4,0); gate.add(left);
    const right = left.clone(); right.position.x=4; gate.add(right);
    const top = new THREE.Mesh(new THREE.BoxGeometry(8.4,.42,.55), frameMat); top.position.set(0,8,0); gate.add(top);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(3.2,.035,8,90), glowMat); inner.position.set(0,4,0); gate.add(inner);
    const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(6.2,6.5), new THREE.MeshBasicMaterial({color:0x123c72,transparent:true,opacity:.2,side:THREE.DoubleSide})); portalPlane.position.set(0,4,-.18); gate.add(portalPlane);

    const mats = [0x48d8ff,0x9474ff,0x42e5c4,0xff839b].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.6,metalness:.3,roughness:.2}));
    const towers=[];
    for(let i=0;i<4;i++){
      const x=(i-1.5)*5.6;
      const group=new THREE.Group(); group.position.set(x,0,-13-(i%2)*2); scene.add(group);
      const frame=new THREE.Mesh(new THREE.BoxGeometry(2.3,5.5,1.1),new THREE.MeshStandardMaterial({color:0x101c38,metalness:.8,roughness:.25,emissive:0x0c1c42}));
      frame.position.y=2.75; group.add(frame);
      const innerFrame=new THREE.Mesh(new THREE.BoxGeometry(1.7,4.9,.15),mats[i]); innerFrame.position.set(0,2.75,.61); group.add(innerFrame);
      const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.45,4.55),new THREE.MeshBasicMaterial({color:[0x123b55,0x2c2058,0x123f3c,0x552536][i],transparent:true,opacity:.78})); panel.position.set(0,2.75,.71); group.add(panel);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.65,.035,8,40),mats[i]); ring.position.set(0,2.8,.82); group.add(ring);
      towers.push(group);
    }

    // Architectural ribs and suspended light rails create depth without a heavy scene.
    const railMat=new THREE.MeshBasicMaterial({color:0x1b4778});
    for(let side of [-1,1]){
      for(let i=0;i<8;i++){
        const beam=new THREE.Mesh(new THREE.BoxGeometry(.08,7,.08),railMat);
        beam.position.set(side*(9+i*.35),3.4,-i*7-3); scene.add(beam);
        const cross=new THREE.Mesh(new THREE.BoxGeometry(5,.045,.045),new THREE.MeshBasicMaterial({color:0x214c85}));
        cross.position.set(side*7,6.5,-i*7-3); scene.add(cross);
      }
    }
    const particlesGeo=new THREE.BufferGeometry();
    const pts=new Float32Array(500*3);
    for(let i=0;i<500;i++){pts[i*3]=(Math.random()-.5)*48;pts[i*3+1]=Math.random()*10;pts[i*3+2]=-Math.random()*70+15;}
    particlesGeo.setAttribute('position',new THREE.BufferAttribute(pts,3));
    const particles=new THREE.Points(particlesGeo,new THREE.PointsMaterial({color:0x69caff,size:.045,transparent:true,opacity:.7}));scene.add(particles);

    const keys={}; let yaw=0,pitch=0,locked=false;
    const onKey=e=>{keys[e.code]=e.type==='keydown'; if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();};
    const onMouse=e=>{if(locked){yaw-=e.movementX*.002;pitch-=e.movementY*.0018;pitch=Math.max(-.65,Math.min(.65,pitch));}};
    const onLock=()=>{locked=document.pointerLockElement===renderer.domElement;};
    const click=()=>{if(!locked)renderer.domElement.requestPointerLock?.();};
    renderer.domElement.addEventListener('click',click);
    window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKey);window.addEventListener('mousemove',onMouse);document.addEventListener('pointerlockchange',onLock);
    const clock=new THREE.Clock(); let raf;
    const animate=()=>{
      raf=requestAnimationFrame(animate);const t=clock.getElapsedTime();const dt=Math.min(clock.getDelta(),.04);
      towers.forEach((g,i)=>{g.position.y=Math.sin(t*.8+i)*.09;g.rotation.y=Math.sin(t*.3+i)*.025;});
      inner.rotation.z=t*.12;portalPlane.material.opacity=.15+Math.sin(t*1.4)*.07;
      if(locked){
        camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
        const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.y=0;dir.normalize();
        const rightVec=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(0,1,0)).normalize();
        const speed=(keys.ShiftLeft?10:5.2)*dt;
        if(keys.KeyW||keys.ArrowUp)camera.position.addScaledVector(dir,speed);
        if(keys.KeyS||keys.ArrowDown)camera.position.addScaledVector(dir,-speed);
        if(keys.KeyA||keys.ArrowLeft)camera.position.addScaledVector(rightVec,speed);
        if(keys.KeyD||keys.ArrowRight)camera.position.addScaledVector(rightVec,-speed);
        camera.position.y=1.7;camera.position.x=Math.max(-19,Math.min(19,camera.position.x));camera.position.z=Math.max(-32,Math.min(13,camera.position.z));
        const near=portals.find((p,i)=>Math.hypot(camera.position.x-(i-1.5)*5.6,camera.position.z+13+(i%2)*2)<2.7);
        if(near)callback.current(near);
      }
      renderer.render(scene,camera);
    };animate();onReady(()=>renderer.domElement.requestPointerLock?.());
    const resize=()=>{camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);};
    window.addEventListener('resize',resize);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',onKey);window.removeEventListener('mousemove',onMouse);document.removeEventListener('pointerlockchange',onLock);renderer.domElement.removeEventListener('click',click);renderer.dispose();host.removeChild(renderer.domElement);};
  },[]);
  return <div className="world" ref={mount}/>;
}

export default function App(){
  const [active,setActive]=useState(null);const [near,setNear]=useState(null);const [started,setStarted]=useState(false);const [xp,setXp]=useState(120);const [level]=useState(1);const [showHelp,setShowHelp]=useState(false);const [openWorld,setOpenWorld]=useState(false);
  const enter=()=>{setStarted(true);document.querySelector('.world canvas')?.requestPointerLock?.();};
  const selected=active||near;
  return <main className="app-shell">
    <World onPortal={setNear} onReady={()=>{}}/>
    <div className="grain"/>
    <header className="topbar"><a className="brand" href="#" aria-label="CODEVERSE home"><span>CODE</span><b>VERSE</b><i>®</i></a><div className="top-meta"><span className="live-dot"/> WORLD ONLINE <span className="meta-divider"/> BUILD 0.1.0</div><button className="icon-button" onClick={()=>setShowHelp(v=>!v)} aria-label="Controls">?</button></header>
    <section className="hero-copy"><div className="eyebrow"><span/> THE NEXT LEVEL OF LEARNING</div><h1>DON'T JUST<br/><em>LEARN</em> CODE.<br/><span>LIVE IT.</span></h1><p>A digital world where every portal opens a new skill,<br/>every mission makes you sharper, and progress is yours.</p><div className="hero-actions"><button className="primary-btn" onClick={enter}>{started?'RESUME EXPLORING':'ENTER THE VERSE'} <span>↗</span></button><button className="text-btn" onClick={()=>setShowHelp(v=>!v)}>HOW TO EXPLORE <span>＋</span></button></div><div className="scroll-note"><span className="scroll-line"/> MOVE THROUGH THE WORLD</div></section>
    <aside className="status-panel"><div className="panel-label">YOUR DEVELOPER ID <span>● ACTIVE</span></div><div className="profile-row"><div className="avatar">M<span>✳</span></div><div><strong>NEW EXPLORER</strong><small>CODEVERSE CITIZEN</small></div></div><div className="stats"><div><small>LEVEL</small><b>{String(level).padStart(2,'0')}</b></div><div><small>EXPERIENCE</small><b>{xp} <sup>XP</sup></b></div><div><small>WORLDS</small><b>04</b></div></div><div className="xp-track"><span style={{width:(xp%250)/2.5+'%'}}/></div><div className="xp-caption"><span>LEVEL PROGRESS</span><span>{xp%250}/250 XP</span></div></aside>
    <nav className="world-nav"><span className="nav-title">AVAILABLE DIMENSIONS</span>{portals.map(p=><button key={p.id} className={selected?.id===p.id?'nav-item selected':'nav-item'} onClick={()=>{setActive(p);setNear(p);setOpenWorld(true);}}><i style={{'--portal':p.color}}>{p.code}</i><span>{p.name}</span><b>↗</b></button>)}</nav>
    {selected&&<section className="portal-card" style={{'--portal':selected.color}}><button className="close-card" onClick={()=>{setActive(null);setNear(null);setOpenWorld(false)}}>×</button><small>DIMENSION DETECTED / {selected.code}</small><h2>{selected.name}</h2><p>{selected.detail}</p><button className="portal-enter" onClick={()=>{setOpenWorld(true);setXp(v=>v+25);}}>OPEN DIMENSION <span>↗</span></button></section>}
    {showHelp&&<div className="help-modal"><div className="help-box"><button className="close-card" onClick={()=>setShowHelp(false)}>×</button><small>QUICK START / FIELD GUIDE</small><h2>TAKE CONTROL.</h2><p>Move through the plaza and approach a glowing gateway to discover its dimension.</p><div className="key-row"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>MOVE</span></div><div className="key-row"><kbd>SHIFT</kbd><span>MOVE FASTER</span></div><div className="key-row"><kbd>MOUSE</kbd><span>LOOK AROUND</span></div><p className="hint">Click the world to capture your mouse. Press ESC to release it.</p></div></div>}
    {openWorld&&selected&&<div className="dimension-overlay"><div className="dimension-box" style={{'--portal':selected.color}}><button className="close-card" onClick={()=>setOpenWorld(false)}>×</button><small>YOU HAVE ENTERED / {selected.code}</small><h2>{selected.name}</h2><p>{selected.detail}</p><div className="mission-preview"><span>FIRST OBJECTIVE</span><strong>{selected.id==='academy'?'Understand the anatomy of a web page':selected.id==='missions'?'Complete your first logic challenge':selected.id==='ai'?'Discover how an AI model learns':'Track down the broken line of code'}</strong><small>+25 XP · BEGINNER</small></div><button className="primary-btn" onClick={()=>{setXp(v=>v+25);setOpenWorld(false);}}>START FIRST MISSION <span>↗</span></button></div></div>}
    <footer><span>© 2026 CODEVERSE / A WORLD BUILT TO BE EXPLORED</span><span>DESIGNED & DEVELOPED BY <b>MAISAM ASHRAF</b></span></footer>
  </main>;
}