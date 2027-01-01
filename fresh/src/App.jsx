import React,{Suspense,useCallback,useEffect,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {KeyboardControls,Float,Text,Sparkles,Html,useKeyboardControls} from '@react-three/drei';
import * as THREE from 'three';
import {ArrowRight,Award,Bot,Bug,Check,Code2,Compass,Eye,Globe2,GraduationCap,LockKeyhole,LogOut,Mail,Menu,Play,RotateCcw,Settings2,Terminal,Trophy,WandSparkles,X,Zap} from 'lucide-react';

const words={
en:{tag:'YOUR NEXT LEVEL STARTS HERE',login:'SIGN IN',register:'CREATE ACCOUNT',name:'Display name',email:'Email address',password:'Password',continue:'CONTINUE',choose:'CHOOSE YOUR AVATAR',enter:'ENTER THE VERSE',world:'THE DIGITAL CITY',xp:'EXPERIENCE',rank:'ROOKIE DEVELOPER',move:'MOVE',run:'RUN',jump:'JUMP',interact:'INTERACT',near:'PRESS E TO ENTER',camera:'CAMERA',third:'THIRD PERSON',first:'FIRST PERSON',academy:'CODE ACADEMY',missions:'MISSION ZONE',ai:'AI DIMENSION',bugs:'BUG HUNTER',start:'START LEARNING',back:'BACK TO CITY',challenge:'CHALLENGE',editor:'CODE EDITOR',runCode:'RUN CODE',reset:'RESET',hint:'SHOW HINT',output:'OUTPUT',completed:'COMPLETED',next:'NEXT CHALLENGE',demo:'DEMO MODE',credits:'Designed & Developed by Maisam Ashraf',logout:'SIGN OUT',settings:'SETTINGS',achievements:'ACHIEVEMENTS',daily:'DAILY QUEST',lang:'العربية',loading:'BUILDING YOUR WORLD…',secure:'Your progress is saved to your account.'},
ar:{tag:'مستواك القادم يبدأ من هنا',login:'تسجيل الدخول',register:'إنشاء حساب',name:'اسم اللاعب',email:'البريد الإلكتروني',password:'كلمة المرور',continue:'متابعة',choose:'اختر شخصيتك',enter:'ادخل إلى العالم',world:'المدينة الرقمية',xp:'نقاط الخبرة',rank:'مطوّر مبتدئ',move:'حركة',run:'ركض',jump:'قفز',interact:'تفاعل',near:'اضغط E للدخول',camera:'الكاميرا',third:'الشخص الثالث',first:'الشخص الأول',academy:'أكاديمية البرمجة',missions:'منطقة المهام',ai:'عالم الذكاء الاصطناعي',bugs:'صائد الأخطاء',start:'ابدأ التعلّم',back:'العودة للمدينة',challenge:'التحدي',editor:'محرر الأكواد',runCode:'تشغيل الكود',reset:'إعادة',hint:'إظهار تلميح',output:'النتيجة',completed:'مكتملة',next:'التحدي التالي',demo:'وضع تجريبي',credits:'تصميم وتطوير: Maisam Ashraf',logout:'تسجيل الخروج',settings:'الإعدادات',achievements:'الإنجازات',daily:'مهمة اليوم',lang:'English',loading:'نبني عالمك…',secure:'يُحفظ تقدمك في حسابك.'}
};
const portals=[
{id:'academy',title:'CODE ACADEMY',ar:'أكاديمية البرمجة',desc:'Learn the language of creation.',arDesc:'تعلّم لغة صناعة الأفكار.',color:'#45d7ff',pos:[-11,-9],icon:GraduationCap},
{id:'missions',title:'MISSION ZONE',ar:'منطقة المهام',desc:'Turn logic into action.',arDesc:'حوّل المنطق إلى إنجازات.',color:'#a78bfa',pos:[11,-9],icon:Trophy},
{id:'ai',title:'AI DIMENSION',ar:'عالم الذكاء الاصطناعي',desc:'Explore the intelligence frontier.',arDesc:'اكتشف آفاق الذكاء الاصطناعي.',color:'#4ce6b1',pos:[-11,10],icon:Bot},
{id:'bugs',title:'BUG HUNTER',ar:'صائد الأخطاء',desc:'Find it. Fix it. Level up.',arDesc:'اكتشف الخطأ وأصلحه وارتقِ.',color:'#ff8a72',pos:[11,10],icon:Bug}
];
const avatars=[
{id:'nova',name:'NOVA',skin:'#d99b78',hair:'#27213e',shirt:'#8b78ff',female:true},
{id:'luna',name:'LUNA',skin:'#f0c4a3',hair:'#32202a',shirt:'#ff79b9',female:true},
{id:'mira',name:'MIRA',skin:'#a96d53',hair:'#171a2b',shirt:'#40c9d9',female:true},
{id:'kai',name:'KAI',skin:'#e2ae89',hair:'#22263a',shirt:'#45d7ff'},
{id:'leo',name:'LEO',skin:'#c78b68',hair:'#3a2521',shirt:'#9a82ff'},
{id:'zayn',name:'ZAYN',skin:'#f0c3a0',hair:'#292b35',shirt:'#4ce6b1'}
];
const tasks=[
{id:'hello',title:'First Signal',ar:'الإشارة الأولى',level:'BEGINNER',xp:100,task:'Print the result of 7 + 5 to the console.',arTask:'اطبع ناتج ٧ + ٥ في وحدة التحكم.',hint:'Use console.log(7 + 5)',expected:'12',starter:'// Your first line of code\nconsole.log(7 + 5);'},
{id:'variable',title:'Memory Core',ar:'نواة الذاكرة',level:'BEGINNER',xp:150,task:'Create a variable called score with the value 42, then print it.',arTask:'أنشئ متغيرًا باسم score قيمته 42 ثم اطبعه.',hint:'Use const score = 42;',expected:'42',starter:'const score = 42;\nconsole.log(score);'},
{id:'loop',title:'Loop Runner',ar:'عدّاء الحلقات',level:'INTERMEDIATE',xp:250,task:'Use a loop to print 1, 2, and 3 on separate lines.',arTask:'استخدم حلقة لطباعة الأرقام ١ و٢ و٣ كل رقم في سطر.',hint:'A for loop can start at 1 and stop at 3.',expected:'1\n2\n3',starter:'for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}'},
{id:'bug',title:'Bug Protocol',ar:'بروتوكول الأخطاء',level:'INTERMEDIATE',xp:300,task:'Fix the code so it prints 10. One character is missing.',arTask:'أصلح الكود ليطبع ١٠. يوجد رمز واحد مفقود.',hint:'Check the opening and closing parentheses.',expected:'10',starter:'console.log(5 + 5;'},
{id:'function',title:'Function Forge',ar:'مصنع الدوال',level:'ADVANCED',xp:450,task:'Write a function named double that returns a number multiplied by 2. Print double(8).',arTask:'اكتب دالة باسم double تعيد الرقم مضروبًا في ٢، ثم اطبع double(8).',hint:'Use function double(n) { return n * 2; }',expected:'16',starter:'function double(n) {\n  return n * 2;\n}\nconsole.log(double(8));'}
];
function Avatar({id,scale=1}){
 const a=avatars.find(v=>v.id===id)||avatars[0];
 return <group scale={scale}>
  <mesh position={[0,1.18,0]} castShadow><capsuleGeometry args={[.32,.58,5,10]}/><meshStandardMaterial color={a.shirt}/></mesh>
  <mesh position={[0,1.94,0]} castShadow><sphereGeometry args={[.34,24,20]}/><meshStandardMaterial color={a.skin}/></mesh>
  <mesh position={[0,2.12,-.035]} castShadow><sphereGeometry args={[.355,24,16,0,Math.PI*2,0,Math.PI*.56]}/><meshStandardMaterial color={a.hair}/></mesh>
  <mesh position={[-.12,1.97,.3]}><sphereGeometry args={[.045,12,12]}/><meshStandardMaterial color="#fff"/></mesh><mesh position={[.12,1.97,.3]}><sphereGeometry args={[.045,12,12]}/><meshStandardMaterial color="#fff"/></mesh>
  <mesh position={[-.12,1.97,.34]}><sphereGeometry args={[.02,10,10]}/><meshStandardMaterial color="#24243a"/></mesh><mesh position={[.12,1.97,.34]}><sphereGeometry args={[.02,10,10]}/><meshStandardMaterial color="#24243a"/></mesh>
  <mesh position={[0,1.86,.32]}><sphereGeometry args={[.03,10,10]}/><meshStandardMaterial color={a.skin}/></mesh>
  <mesh position={[-.19,.7,0]}><capsuleGeometry args={[.105,.55,4,8]}/><meshStandardMaterial color="#273451"/></mesh><mesh position={[.19,.7,0]}><capsuleGeometry args={[.105,.55,4,8]}/><meshStandardMaterial color="#273451"/></mesh>
  <mesh position={[-.37,1.2,0]} rotation={[0,0,-.18]}><capsuleGeometry args={[.08,.48,4,8]}/><meshStandardMaterial color={a.skin}/></mesh><mesh position={[.37,1.2,0]} rotation={[0,0,.18]}><capsuleGeometry args={[.08,.48,4,8]}/><meshStandardMaterial color={a.skin}/></mesh>
  <mesh position={[-.19,.2,.08]}><boxGeometry args={[.23,.18,.4]}/><meshStandardMaterial color="#11182c"/></mesh><mesh position={[.19,.2,.08]}><boxGeometry args={[.23,.18,.4]}/><meshStandardMaterial color="#11182c"/></mesh>
 </group>
}
function Portal({p,onClick,near,lang}){
 const ring=useRef();useFrame((s,d)=>{if(ring.current)ring.current.rotation.z+=d*.32});
 return <group position={[p.pos[0],0,p.pos[1]]} onClick={onClick}>
  <mesh position={[0,2.25,0]}><torusGeometry args={[1.4,.11,14,56]}/><meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={2.3}/></mesh>
  <mesh position={[0,2.25,-.04]}><circleGeometry args={[1.28,48]}/><meshBasicMaterial color={p.color} transparent opacity={.14}/></mesh>
  <mesh ref={ring} position={[0,2.25,0]}><torusGeometry args={[1.58,.025,8,56]}/><meshBasicMaterial color={p.color} transparent opacity={.7}/></mesh>
  <mesh position={[0,.12,0]}><cylinderGeometry args={[1.8,2.1,.22,8]}/><meshStandardMaterial color="#17203c" metalness={.7}/></mesh>
  <mesh position={[0,.25,0]}><cylinderGeometry args={[1.55,1.75,.05,8]}/><meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={1.6}/></mesh>
  <Float speed={1.2} floatIntensity={.12}><Text position={[0,4.05,0]} fontSize={.32} color="white" anchorX="center">{lang==='ar'?p.ar:p.title}</Text></Float>
  {near&&<Html position={[0,4.55,0]} center><div className="world-hint">E · ENTER</div></Html>}
 </group>
}
function Building({x,z,h=4,color='#24568a'}){
 return <group position={[x,0,z]}>
  <mesh position={[0,h/2,0]} castShadow><boxGeometry args={[2.5,h,2.5]}/><meshStandardMaterial color="#111a34" metalness={.7} roughness={.32}/></mesh>
  <mesh position={[0,h+.05,0]}><boxGeometry args={[2.62,.08,2.62]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2}/></mesh>
  {[-.7,0,.7].map(v=><mesh key={v} position={[v,h/2,1.26]}><boxGeometry args={[.2,h*.72,.03]}/><meshBasicMaterial color={color}/></mesh>)}
 </group>
}
function Scene({avatar,cameraMode,onNearby,lang}){
 const player=useRef(),[,getKeys]=useKeyboardControls(),velocity=useRef(0),angle=useRef(0),last=useRef('');
 useEffect(()=>{const fn=e=>{if(e.buttons===1)angle.current+=.025};window.addEventListener('mousemove',fn);return()=>window.removeEventListener('mousemove',fn)},[]);
 useFrame((state,dt)=>{
  if(!player.current)return;const k=getKeys(),p=player.current;
  const f=(k.forward?1:0)-(k.backward?1:0),s=(k.right?1:0)-(k.left?1:0),v=new THREE.Vector3(s,0,-f);
  if(v.lengthSq()){v.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),angle.current);p.position.x+=v.x*(k.run?7.5:4.5)*dt;p.position.z+=v.z*(k.run?7.5:4.5)*dt;p.rotation.y=Math.atan2(v.x,v.z)+Math.PI}
  p.position.x=THREE.MathUtils.clamp(p.position.x,-20,20);p.position.z=THREE.MathUtils.clamp(p.position.z,-20,20);
  if(k.jump&&p.position.y<=.02)velocity.current=6;velocity.current-=17*dt;p.position.y=Math.max(0,p.position.y+velocity.current*dt);if(!p.position.y)velocity.current=0;
  const off=cameraMode==='first'?new THREE.Vector3(0,1.7,.1):new THREE.Vector3(Math.sin(angle.current)*7,4,Math.cos(angle.current)*7+2);
  state.camera.position.lerp(p.position.clone().add(off),1-Math.pow(.001,dt));state.camera.lookAt(p.position.clone().add(new THREE.Vector3(0,1.55,0)));
  let near=null,dist=3.5;portals.forEach(q=>{const d=Math.hypot(p.position.x-q.pos[0],p.position.z-q.pos[1]);if(d<dist){dist=d;near=q}});const id=near?.id||'';if(id!==last.current){last.current=id;onNearby(near)}
 });
 return <>
  <color attach="background" args={['#080d20']}/><fog attach="fog" args={['#080d20',25,65]}/>
  <ambientLight intensity={.65}/><hemisphereLight args={['#a5c7ff','#11172b',1]}/><directionalLight position={[8,18,7]} intensity={1.5} castShadow shadow-mapSize={[1024,1024]}/><pointLight position={[0,8,0]} intensity={1.3} color="#435dff" distance={28}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.13,0]} receiveShadow><planeGeometry args={[90,90]}/><meshStandardMaterial color="#0c142c" metalness={.4}/></mesh><gridHelper args={[90,90,'#1c4d78','#17223e']} position={[0,-.1,0]}/>
  <Sparkles count={80} scale={[42,8,42]} size={1.5} speed={.15} color="#68caff"/>
  {Array.from({length:16},(_,i)=><Building key={i} x={(i%4)*14-21} z={Math.floor(i/4)*17-25} h={3+(i%4)*1.5} color={i%2?'#354e9d':'#236e9a'}/>)}
  {portals.map(p=><Portal key={p.id} p={p} lang={lang} near={false} onClick={()=>onNearby(p)}/>)}
  <group ref={player}><Avatar id={avatar}/><pointLight position={[0,1.3,0]} color="#55cfff" intensity={.4} distance={3}/></group>
 </>
}
function Auth({lang,t,onLang,onLogin,onDemo}){
 const [mode,setMode]=useState('login'),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 const submit=async e=>{e.preventDefault();setBusy(true);setErr('');try{const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,name,email,password})});const d=await r.json();if(!r.ok)throw Error(d.error||'Sign in failed');localStorage.setItem('cv_token',d.token);onLogin(d.profile)}catch(e){setErr(e.message)}finally{setBusy(false)}};
 return <main className="auth-shell"><div className="auth-top"><div className="wordmark">CODE<span>VERSE</span><i>®</i></div><button className="lang-pill" onClick={onLang}>{t.lang}</button></div><div className="auth-content"><div className="auth-copy"><div className="eyebrow"><span className="pulse-dot"/> {t.tag}</div><h1>THE WORLD IS<br/><em>YOUR CODE.</em></h1><p>Enter a living digital city. Learn to build, solve real challenges, and shape your developer journey.</p><div className="auth-stats"><span><b>04</b> WORLDS</span><span><b>∞</b> POSSIBILITIES</span><span><b>01</b> YOU</span></div></div><form className="auth-card" onSubmit={submit}><div className="card-kicker">DEVELOPER ACCESS</div><h2>{mode==='login'?t.login:t.register}</h2><p className="muted">{t.secure}</p>{mode==='register'&&<label>{t.name}<input required value={name} onChange={e=>setName(e.target.value)} maxLength={24} placeholder="Nova"/></label>}<label>{t.email}<div className="input-icon"><Mail size={16}/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div></label><label>{t.password}<div className="input-icon"><LockKeyhole size={16}/><input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></div></label>{err&&<div className="error-note">{err}</div>}<button className="primary-btn" disabled={busy}>{busy?'CONNECTING…':mode==='login'?t.login:t.register}<ArrowRight size={17}/></button><button type="button" className="text-btn" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'New here? Create an account':'Already have an account? Sign in'}</button><button type="button" className="demo-link" onClick={onDemo}>{t.demo} →</button></form></div><div className="auth-bottom"><span>© 2027 CODEVERSE</span><span>EXPLORE · LEARN · BUILD</span></div></main>
}
function CodeModal({portal,lang,t,close,complete,done}){
 const [n,setN]=useState(0),[code,setCode]=useState(tasks[0].starter),[output,setOutput]=useState(''),[hint,setHint]=useState(false),[status,setStatus]=useState('idle'),frame=useRef(null),task=tasks[n],ar=lang==='ar';
 const srcDoc='<html><body><script>window.addEventListener("message",function(e){if(!e.data||e.data.type!=="RUN")return;var out=[];var c={log:function(){out.push(Array.from(arguments).map(String).join(" "))}};try{(new Function("console",e.data.code))(c);parent.postMessage({type:"RESULT",out:out.join("\\n")},"*")}catch(x){parent.postMessage({type:"RESULT",out:x.name+": "+x.message,error:true},"*")}});<\/script></body></html>';
 const run=()=>{setStatus('running');setOutput('Running…');if(frame.current){frame.current.contentWindow.postMessage({type:'RUN',code},'*')}};
 useEffect(()=>{const f=e=>{if(e.data?.type==='RESULT'){setOutput(e.data.out||'(no output)');if(!e.data.error&&e.data.out===task.expected){setStatus('success');if(!done.includes(task.id))complete(task)}else setStatus('error')}};window.addEventListener('message',f);return()=>window.removeEventListener('message',f)},[task,done,complete]);
 const reset=()=>{setCode(task.starter);setOutput('');setStatus('idle');setHint(false)};
 const next=()=>{const j=(n+1)%tasks.length;setN(j);setCode(tasks[j].starter);setOutput('');setStatus('idle');setHint(false)};
 return <div className="modal-backdrop"><section className="code-modal"><header className="modal-head"><div><div className="card-kicker">{portal.title} / {t.challenge}</div><h2>{ar?task.ar:task.title}</h2></div><button className="icon-btn" onClick={close}><X/></button></header><div className="challenge-meta"><span className="level-tag">{task.level}</span><span><Zap size={14}/>{task.xp} XP</span><span>JAVASCRIPT</span></div><p className="challenge-task">{ar?task.arTask:task.task}</p><div className="editor-top"><span><i className="editor-dot"/> main.js</span><span>JS · UTF-8</span></div><textarea className="code-input" spellCheck="false" value={code} onChange={e=>setCode(e.target.value)}/><iframe ref={frame} title="Isolated code runner" sandbox="allow-scripts" srcDoc={srcDoc} className="runner-frame"/><div className="editor-actions"><button className="secondary-btn" onClick={reset}><RotateCcw size={15}/>{t.reset}</button><button className="secondary-btn" onClick={()=>setHint(!hint)}><WandSparkles size={15}/>{t.hint}</button><button className="primary-btn compact" onClick={run}><Play size={15}/>{t.runCode}</button></div>{hint&&<div className="hint-box">{task.hint}</div>}<div className="output-box"><div className="output-title"><Terminal size={14}/>{t.output}<span className={status==='success'?'ok':status==='error'?'bad':''}>{status.toUpperCase()}</span></div><pre>{output||'// Output appears here'}</pre></div>{status==='success'&&<div className="success-row"><Check size={17}/>{ar?'أحسنت! اكتملت المهمة.':'Mission complete!'}<button className="text-btn" onClick={next}>{t.next} →</button></div>}</section></div>
}
function AreaModal({p,lang,t,close,start}){
 const Icon=p.icon;return <div className="modal-backdrop"><section className="area-modal"><button className="icon-btn close-area" onClick={close}><X/></button><div className="area-icon" style={{color:p.color,borderColor:p.color+'55'}}><Icon size={30}/></div><div className="card-kicker">{p.title}</div><h2>{lang==='ar'?p.ar:p.title}</h2><p>{lang==='ar'?p.arDesc:p.desc}</p><div className="area-list">{['Fundamentals & guided lessons','Hands-on interactive challenges','Track your developer progress'].map((x,i)=><div key={x}><span>0{i+1}</span>{lang==='ar'?['دروس تفاعلية موجّهة','تحديات تطبيقية حقيقية','تابع تقدمك كمطوّر'][i]:x}<Check size={15}/></div>)}</div><button className="primary-btn" onClick={start}>{t.start}<ArrowRight size={17}/></button></section></div>
}
export default function App(){
 const [lang,setLang]=useState('en'),[profile,setProfile]=useState(null),[avatar,setAvatar]=useState('nova'),[chosen,setChosen]=useState(false),[near,setNear]=useState(null),[area,setArea]=useState(null),[editor,setEditor]=useState(null),[camera,setCamera]=useState('third'),[menu,setMenu]=useState(false),[xp,setXp]=useState(0),[done,setDone]=useState([]),[demo,setDemo]=useState(false),[loading,setLoading]=useState(true);
 const t=words[lang],ar=lang==='ar';
 const enter=useCallback(p=>{setProfile(p);setAvatar(p.avatar||'nova');setXp(p.xp||0);setDone(p.completed||[]);setChosen(false)},[]);
 useEffect(()=>{const token=localStorage.getItem('cv_token');if(token)fetch('/api/progress',{headers:{Authorization:'Bearer '+token}}).then(r=>r.ok?r.json():null).then(d=>{if(d?.profile){enter(d.profile);setChosen(true)}}).catch(()=>{}).finally(()=>setLoading(false));else setLoading(false)},[enter]);
 const complete=useCallback(m=>{if(done.includes(m.id))return;setDone(v=>[...v,m.id]);setXp(v=>v+m.xp);const token=localStorage.getItem('cv_token');if(token)fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({missionId:m.id})}).then(r=>r.json()).then(d=>{if(d.xp!==undefined)setXp(d.xp)}).catch(()=>{})},[done]);
 useEffect(()=>{const f=e=>{if(e.key.toLowerCase()==='e'&&near&&!area&&!editor)setArea(near)};window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[near,area,editor]);
 const logout=()=>{localStorage.removeItem('cv_token');setProfile(null);setChosen(false);setXp(0);setDone([]);setDemo(false)};
 if(loading)return <div className="loading-screen"><div className="loader-ring"/>{t.loading}</div>;
 if(!profile)return <Auth lang={lang} t={t} onLang={()=>setLang(ar?'en':'ar')} onLogin={p=>{enter(p);setChosen(false)}} onDemo={()=>{setDemo(true);enter({name:'Explorer',xp:0,avatar:'nova',completed:[]});setChosen(false)}}/>;
 if(!chosen)return <main className="avatar-screen"><div className="auth-top"><div className="wordmark">CODE<span>VERSE</span><i>®</i></div><div className="card-kicker">PLAYER IDENTITY / 01</div></div><div className="avatar-intro"><div className="eyebrow">{t.choose}</div><h1>{t.choose}</h1><p>Pick your look. Your journey is waiting.</p></div><div className="avatar-grid">{avatars.map(a=><button key={a.id} className={'avatar-card '+(avatar===a.id?'selected':'')} onClick={()=>setAvatar(a.id)}><div className="avatar-preview"><Canvas camera={{position:[0,1.5,5],fov:32}}><ambientLight intensity={1.2}/><directionalLight position={[3,5,5]} intensity={2}/><Avatar id={a.id}/></Canvas></div><strong>{a.name}</strong><small>{a.female?'EXPLORER':'BUILDER'}</small>{avatar===a.id&&<span className="avatar-check"><Check size={15}/></span>}</button>)}</div><button className="primary-btn avatar-confirm" onClick={()=>setChosen(true)}>{t.enter}<ArrowRight size={17}/></button><div className="auth-bottom"><span>CODEVERSE / AVATAR SELECT</span><span>DESIGNED FOR BUILDERS</span></div></main>;
 return <KeyboardControls map={[{name:'forward',keys:['ArrowUp','KeyW']},{name:'backward',keys:['ArrowDown','KeyS']},{name:'left',keys:['ArrowLeft','KeyA']},{name:'right',keys:['ArrowRight','KeyD']},{name:'run',keys:['ShiftLeft','ShiftRight']},{name:'jump',keys:['Space']}]}>
  <main className="game-shell" dir={ar?'rtl':'ltr'}>
   <Canvas shadows dpr={[1,1.5]} camera={{position:[0,5,8],fov:58}} gl={{antialias:false,powerPreference:'high-performance'}}><Suspense fallback={null}><Scene avatar={avatar} cameraMode={camera} onNearby={setNear} lang={lang}/></Suspense></Canvas>
   <header className="game-top"><div className="wordmark small">CODE<span>VERSE</span><i>®</i></div><div className="top-center"><i className="live-dot"/> {t.world}</div><div className="top-actions"><button className="lang-pill" onClick={()=>setLang(ar?'en':'ar')}>{t.lang}</button><button className="icon-btn" onClick={()=>setCamera(camera==='third'?'first':'third')} title={t.camera}><Eye size={17}/></button><button className="icon-btn" onClick={()=>setMenu(!menu)}><Menu size={18}/></button></div></header>
   <aside className="player-hud"><div className="player-mini"><div className="mini-avatar"><Canvas camera={{position:[0,1.5,5],fov:38}}><ambientLight intensity={1.4}/><directionalLight position={[3,5,4]} intensity={2}/><Avatar id={avatar} scale={.54}/></Canvas></div><div><strong>{profile.name||'Explorer'}</strong><small>{t.rank}</small></div><span className="level-chip">LVL {Math.floor(xp/500)+1}</span></div><div className="xp-head"><span>{t.xp}</span><b>{xp} / {(Math.floor(xp/500)+1)*500}</b></div><div className="xp-track"><i style={{width:(xp%500)/5+'%'}}/></div><div className="hud-shortcuts"><span><Compass size={14}/>{t.world}</span><span><Award size={14}/>{done.length} {t.missions}</span></div></aside>
   <div className="world-bottom"><div className="control-hints"><span><kbd>W A S D</kbd> {t.move}</span><span><kbd>SHIFT</kbd> {t.run}</span><span><kbd>SPACE</kbd> {t.jump}</span><span><kbd>E</kbd> {t.interact}</span></div>{near&&<div className="enter-hint"><b>E</b> {t.near}</div>}</div>
   {menu&&<div className="side-menu"><div className="menu-head"><strong>{profile.name}</strong><button className="icon-btn" onClick={()=>setMenu(false)}><X size={17}/></button></div><p className="menu-id">DEVELOPER ID · CV-{String(profile.id||'2027').padStart(5,'0')}</p><button onClick={()=>{setMenu(false);setEditor(portals[1])}}><Code2 size={16}/>{t.missions}</button><button onClick={()=>setMenu(false)}><Trophy size={16}/>{t.achievements} · {done.length}</button><button onClick={()=>setMenu(false)}><Settings2 size={16}/>{t.settings}</button><button onClick={logout}><LogOut size={16}/>{t.logout}</button></div>}
   {demo&&<div className="demo-banner">{t.demo} — progress is stored on this device only.<button onClick={()=>setDemo(false)}><X size={13}/></button></div>}
   <div className="game-footer">{t.credits}</div>
   {area&&<AreaModal p={area} lang={lang} t={t} close={()=>setArea(null)} start={()=>{const p=area;setArea(null);setEditor(p)}}/>}
   {editor&&<CodeModal portal={editor} lang={lang} t={t} close={()=>setEditor(null)} complete={complete} done={done}/>}
  </main>
 </KeyboardControls>
}