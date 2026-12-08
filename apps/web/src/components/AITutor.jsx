import React, {useState} from 'react';
import {askTutor} from '../lib/api.js';
import {labs} from '../data/labs.js';
import TextSpeaker from './TextSpeaker.jsx';
import RenderedAIResponse from './RenderedAIResponse.jsx';
import VoiceInputButton from './VoiceInputButton.jsx';

const modes=[['socratic','Socratic Tutor'],['experiment','Experiment Designer'],['devil',"Devil's Advocate"],['policy','Policy Critic']];

export default function AITutor(){
  const[mode,setMode]=useState('socratic');
  const[labId,setLabId]=useState('central-bank');
  const[question,setQuestion]=useState('If inflation is above target, should the central bank always raise interest rates?');
  const[context,setContext]=useState('');
  const[result,setResult]=useState(null);
  const[error,setError]=useState('');
  const[voiceError,setVoiceError]=useState('');
  async function ask(){try{setError('');setResult(await askTutor({mode,question,lab_id:labId,context}))}catch(e){setError(e.message)}}
  const spokenResponse=result?[result.reply,...(result.prompts||[])].filter(Boolean).join('. '):'';
  return <section className="page-shell">
    <div className="section-heading"><div><span className="eyebrow">AI-ready pedagogy</span><h2>Economics Tutor</h2><p>A controlled teaching assistant that pushes students toward mechanisms, falsification and alternative explanations rather than simply giving answers.</p></div></div>
    <div className="tutor-layout">
      <div className="panel">
        <label>Tutor role<select value={mode} onChange={e=>setMode(e.target.value)}>{modes.map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label>
        <label>Related lab<select value={labId} onChange={e=>setLabId(e.target.value)}>{labs.map(l=><option value={l.id} key={l.id}>{l.title}</option>)}</select></label>
        <label>Your question<div className="voice-textarea-wrap"><textarea value={question} onChange={e=>{setQuestion(e.target.value);setVoiceError('')}}/><VoiceInputButton className="textarea-mic" value={question} onChange={text=>{setQuestion(text);setVoiceError('')}} onError={setVoiceError}/></div>{voiceError&&<small className="voice-error inline">{voiceError}</small>}</label>
        <label>Experiment context (optional)<textarea value={context} onChange={e=>setContext(e.target.value)} placeholder="Paste your hypothesis, result, or confusing observation..."/></label>
        <button className="primary" onClick={ask}>Ask tutor</button>{error&&<div className="error">{error}</div>}
      </div>
      <div className="panel tutor-response"><div className="panel-head"><div><span className="eyebrow">Response</span><h3>{result?.mode||'Tutor response'}</h3></div>{result&&<TextSpeaker text={spokenResponse} label="Read tutor response"/>}</div>{result?<><RenderedAIResponse content={result.reply}/><div className="prompt-list">{result.prompts?.map((p,i)=><div key={i}><b>{i+1}</b><RenderedAIResponse content={p}/></div>)}</div></>:<p className="muted">Ask a question to begin.</p>}</div>
    </div>
  </section>
}
