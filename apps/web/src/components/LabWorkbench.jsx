import React,{useMemo,useState} from 'react';
import {simulate} from '../lib/api.js';
import MetricCard from './MetricCard.jsx';
import SimpleChart from './SimpleChart.jsx';
import Backgrounder from './Backgrounder.jsx';
import ScenarioManager from './ScenarioManager.jsx';

const initialValues=lab=>Object.fromEntries(lab.fields.map(f=>[f.key,f.default]));

export default function LabWorkbench({lab,onBack,onSave}){
  const[values,setValues]=useState(()=>initialValues(lab));
  const[hypothesis,setHypothesis]=useState('');
  const[result,setResult]=useState(null);
  const[conclusion,setConclusion]=useState('');
  const[loading,setLoading]=useState(false);
  const[error,setError]=useState('');
  const[backgrounderOpen,setBackgrounderOpen]=useState(false);
  const[scenarioOpen,setScenarioOpen]=useState(false);
  const[scenarioSource,setScenarioSource]=useState('Baseline');
  const[scenarioGraphSelection,setScenarioGraphSelection]=useState([]);
  const[sweepComparison,setSweepComparison]=useState(null);
  const baseline=useMemo(()=>initialValues(lab),[lab]);

  function reset(){setValues(baseline);setResult(null);setConclusion('');setError('');setScenarioSource('Baseline');setSweepComparison(null)}
  async function run(){setLoading(true);setError('');try{setResult(await simulate(lab.id,values,hypothesis))}catch(e){setError(e.message+' — is the FastAPI server running on port 8000?')}finally{setLoading(false)}}
  function save(){if(!result)return;onSave({id:crypto.randomUUID(),date:new Date().toISOString(),labId:lab.id,labTitle:lab.title,model:lab.model,formula:lab.formula,hypothesis,inputs:values,metrics:result.metrics,conclusion})}
  function restoreScenario(s){setValues({...baseline,...s.inputs});setHypothesis(s.hypothesis||'');setResult(s.result||null);setConclusion(s.conclusion||'');setScenarioSource(s.source||'Saved scenario');setError('')}

  return <section className="workbench">
    <div className="workbench-head">
      <button className="ghost" onClick={onBack}>← All labs</button>
      <div className="workbench-title"><span className="eyebrow">{lab.area}</span><h2>{lab.title}</h2><p>{lab.question}</p></div>
      <div className="workbench-head-actions"><button className="scenario-button" onClick={()=>setScenarioOpen(true)} title="Capture and compare simulation scenarios"><span>▣</span> Scenarios</button></div>
    </div>
    <div className="workflow-strip"><span className="active">1 Predict</span><span>2 Manipulate</span><span>3 Run</span><span>4 Capture</span><span>5 Compare</span><span>6 Explain</span><span>7 Challenge</span></div>
    <div className="theory-strip"><div><span>Model</span><b>{lab.model}</b></div><div className="core-relationship-block"><button className="backgrounder-button relationship-backgrounder" onClick={()=>setBackgrounderOpen(true)} title="Open theory, guidance and contextual AI">◉ Backgrounder</button><span>Core relationship</span><b>{lab.formula}</b></div><div><span>Level</span><b>{lab.level}</b></div></div>
    <div className="work-grid">
      <aside className="control-card">
        <label className="hypothesis-label">Your hypothesis<textarea value={hypothesis} onChange={e=>setHypothesis(e.target.value)} placeholder="Before running the model, write what you expect and why..."/></label>
        <div className="preset-row">{lab.presets.map(p=><button key={p.name} onClick={()=>{setValues(v=>({...v,...p.values}));setScenarioSource(p.name)}}>{p.name}</button>)}</div>
        <div className="controls">{lab.fields.map(f=><label key={f.key}><span>{f.label}<b>{String(values[f.key])}{f.unit||''}</b></span>{f.type==='select'?<select value={String(values[f.key])} onChange={e=>{setValues({...values,[f.key]:e.target.value});setScenarioSource('Custom')}}>{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:<input type={f.type} min={f.min} max={f.max} step={f.step} value={values[f.key]} onChange={e=>{setValues({...values,[f.key]:Number(e.target.value)});setScenarioSource('Custom')}}/>}</label>)}</div>
        <div className="action-row"><button className="primary" onClick={run} disabled={loading}>{loading?'Running…':'▶ Run experiment'}</button><button className="scenario-quick" onClick={()=>setScenarioOpen(true)} disabled={!result} title="Capture this experiment as a scenario">▣ Capture</button><button className="icon-btn" onClick={reset}>↻</button></div>
        {error&&<div className="error">{error}</div>}
      </aside>
      <main className="result-zone">
        {!result?<div className="pre-result"><div className="big-icon">⚗</div><h3>Prediction first</h3><p>Choose a scenario, record your hypothesis, then run the economy.</p><button className="inline-backgrounder" onClick={()=>setBackgrounderOpen(true)}>Need context? Open Backgrounder →</button><div className="baseline"><b>Baseline parameters</b>{Object.entries(baseline).slice(0,5).map(([k,v])=><span key={k}>{k.replaceAll('_',' ')}: {String(v)}</span>)}</div></div>:<>
          <div className="metrics-grid">{Object.entries(result.metrics).map(([k,v])=><MetricCard key={k} label={k} value={v}/>)}</div>
          <SimpleChart result={result} scenarioResults={scenarioGraphSelection} sweepComparison={sweepComparison}/>
          <div className="analysis-grid"><div className="analysis-card"><span className="eyebrow">Mechanism</span>{result.explanation.map((x,i)=><p key={i}>{x}</p>)}</div><div className="analysis-card"><span className="eyebrow">Assumptions</span><ul>{result.assumptions.map(a=><li key={a}>{a}</li>)}</ul></div></div>
          <div className="coach-card"><span>✦</span><div><b>Socratic coach</b><p>{result.coach_question}</p></div></div>
          <div className="challenge-card"><b>Challenge the model</b><p>{result.challenge}</p><button className="inline-backgrounder" onClick={()=>{setBackgrounderOpen(true)}}>Ask Backgrounder AI about this result →</button></div>
          <div className="conclusion-card"><label>What did you conclude?<textarea value={conclusion} onChange={e=>setConclusion(e.target.value)} placeholder="Did the result support your hypothesis? Which assumption matters most?"/></label><button className="primary" onClick={save}>＋ Save to notebook</button></div>
        </>}
      </main>
    </div>
    <ScenarioManager open={scenarioOpen} onClose={()=>setScenarioOpen(false)} lab={lab} values={values} hypothesis={hypothesis} result={result} conclusion={conclusion} source={scenarioSource} onRestore={restoreScenario} onSelectionChange={setScenarioGraphSelection} onSweepChange={setSweepComparison}/>
    <Backgrounder open={backgrounderOpen} onClose={()=>setBackgrounderOpen(false)} lab={lab} values={values} hypothesis={hypothesis} result={result}/>
  </section>
}
