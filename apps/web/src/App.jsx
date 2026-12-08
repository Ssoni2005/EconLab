import React,{useEffect,useMemo,useState} from 'react';
import {labs} from './data/labs.js';
import LabCard from './components/LabCard.jsx';
import LabWorkbench from './components/LabWorkbench.jsx';
import Notebook from './components/Notebook.jsx';
import ProfessorControlRoom from './components/ProfessorControlRoom.jsx';
import Classroom from './components/Classroom.jsx';
import ModelComparison from './components/ModelComparison.jsx';
import RealDataHub from './components/RealDataHub.jsx';
import Assignments from './components/Assignments.jsx';
import AITutor from './components/AITutor.jsx';
import ModelBuilder from './components/ModelBuilder.jsx';
import ThemeSwitcher from './components/ThemeSwitcher.jsx';

const tabs=[
  ['labs','Labs'],['classroom','Classroom'],['professor','Professor'],['data','Real Data'],
  ['compare','Compare Models'],['assignments','Assignments'],['builder','SD Model Builder'],
  ['tutor','AI Tutor'],['notebook','Notebook']
];

function initialTheme(){
  try{
    const saved=localStorage.getItem('econlab-theme');
    if(saved==='light'||saved==='dark')return saved;
  }catch{}
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light';
}

export default function App(){
  const[selected,setSelected]=useState(null);
  const[tab,setTab]=useState('labs');
  const[query,setQuery]=useState('');
  const[area,setArea]=useState('All');
  const[theme,setTheme]=useState(initialTheme);
  const[notebook,setNotebook]=useState(()=>{try{return JSON.parse(localStorage.getItem('econlab-notebook')||'[]')}catch{return[]}});

  useEffect(()=>{
    document.documentElement.dataset.theme=theme;
    try{localStorage.setItem('econlab-theme',theme)}catch{}
  },[theme]);
  useEffect(()=>{try{localStorage.setItem('econlab-notebook',JSON.stringify(notebook))}catch{}},[notebook]);

  const areas=['All',...Array.from(new Set(labs.map(l=>l.area)))];
  const filtered=useMemo(()=>labs.filter(l=>(area==='All'||l.area===area)&&(`${l.title} ${l.short} ${l.area}`).toLowerCase().includes(query.toLowerCase())),[query,area]);
  function go(t){setSelected(null);setTab(t)}
  function save(e){setNotebook(n=>[e,...n]);setTab('notebook');setSelected(null)}

  const header=<Header tab={tab} setTab={go} theme={theme} setTheme={setTheme}/>;
  if(selected)return <>{header}<LabWorkbench lab={selected} onBack={()=>setSelected(null)} onSave={save}/></>;

  return <>
    {header}
    {tab==='notebook'?<Notebook entries={notebook} onClear={()=>setNotebook([])}/>
      :tab==='professor'?<ProfessorControlRoom/>
      :tab==='classroom'?<Classroom/>
      :tab==='data'?<RealDataHub/>
      :tab==='compare'?<ModelComparison/>
      :tab==='assignments'?<Assignments/>
      :tab==='tutor'?<AITutor/>
      :tab==='builder'?<ModelBuilder/>
      :<main>
        <section className="hero">
          <div>
            <div className="hero-badge">⚗ Experimental Economics Laboratory</div>
            <h1>Learn economics by <em>running the economy.</em></h1>
            <p>Predict outcomes, manipulate assumptions, run simulations, confront theory with official data and participate in a live classroom economy.</p>
            <div className="hero-stats"><span><b>{labs.length}</b> experiment labs</span><span><b>7</b> live economic roles</span><span><b>{areas.length-1}</b> subject areas</span></div>
          </div>
          <div className="hero-panel">
            <span className="eyebrow">Course workflow</span>
            <div className="flow"><b>Predict</b><i>→</i><b>Experiment</b><i>→</i><b>Compare</b><i>→</i><b>Validate</b><i>→</i><b>Defend</b></div>
            <p>Start with transparent teaching models, challenge their assumptions, then test claims against observed data or a class economy.</p>
            <div className="hero-actions"><button className="primary" onClick={()=>go('classroom')}>Join live economy</button><button className="ghost" onClick={()=>go('professor')}>Professor control room</button></div>
          </div>
        </section>
        <section className="page-shell">
          <div className="section-heading"><div><span className="eyebrow">Tool board</span><h2>Choose a laboratory</h2><p>From introductory markets to policy, growth and causal reasoning.</p></div></div>
          <div className="toolbar">
            <div className="search"><span>⌕</span><input placeholder="Search labs…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
            <div className="filters"><span>☷</span>{areas.map(a=><button className={area===a?'active':''} onClick={()=>setArea(a)} key={a}>{a}</button>)}</div>
          </div>
          <div className="lab-grid">{filtered.map(l=><LabCard key={l.id} lab={l} onOpen={setSelected}/>)}</div>
        </section>
        <section className="pedagogy">
          <div><span className="eyebrow">Beyond the simulator</span><h2>A complete experimental economics classroom.</h2></div>
          <div className="ped-grid">
            <article onClick={()=>go('data')}><span className="big-icon">▥</span><b>Real data</b><p>Validate model claims against official observed series.</p></article>
            <article onClick={()=>go('compare')}><span className="big-icon">⇄</span><b>Competing models</b><p>Run one shock through different theoretical assumptions.</p></article>
            <article onClick={()=>go('assignments')}><span className="big-icon">✓</span><b>Assess evidence</b><p>Turn experiments into graded hypotheses and conclusions.</p></article>
            <article onClick={()=>go('builder')}><span className="big-icon">⌁</span><b>Build models</b><p>Create causal networks, shock them and defend every assumed link.</p></article>
          </div>
        </section>
      </main>}
  </>;
}

function Header({tab,setTab,theme,setTheme}){
  return <header className="topbar">
    <button className="brand" onClick={()=>setTab('labs')}><span>EL</span><div><b>EconLab</b><small>Experimental Economics</small></div></button>
    <nav className="main-nav" aria-label="Primary navigation">{tabs.map(([id,label])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}>{label}</button>)}</nav>
    <div className="header-actions"><ThemeSwitcher theme={theme} onChange={setTheme}/></div>
  </header>;
}
