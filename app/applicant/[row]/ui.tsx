"use client";
import React,{useMemo,useState} from "react";
import Likert from "@/components/Likert";
import ScoreCard from "@/components/ScoreCard";
type Applicant=any; type RubricItem={id:string;label:string;weight:number};
export default function EvaluationForm({ applicant, rubric }:{ applicant:Applicant; rubric:RubricItem[]; }){
  const [scores,setScores]=useState<Record<string,number>>({}); const [reviewer,setReviewer]=useState(""); const [recommendation,setRecommendation]=useState<"Recommend"|"Alternate"|"Do Not Recommend">("Recommend"); const [comments,setComments]=useState(""); const [saving,setSaving]=useState(false);
  const total=useMemo(()=> rubric.reduce((acc,r)=> acc + ((scores[r.id]||0)/5)*r.weight, 0), [scores,rubric]);
  function setScore(id:string,v:number){ setScores(prev=>({...prev,[id]:v})); }
  async function handleSubmit(){
    if(!reviewer) { alert("Please enter your name or email."); return; }
    const missing=rubric.filter(r=> scores[r.id]===undefined);
    if(missing.length>0){ alert("Please answer all questions before submitting."); return; }
    try{
      setSaving(true);
      const res=await fetch("/api/submit",{ method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ reviewer, applicantRow: applicant.row, recommendation, comments, scores, total })});
      const json=await res.json(); if(!json.ok) throw new Error(json.error||"Failed");
      alert("Review submitted. Thank you!");
    }catch(e:any){ alert("Error: "+e.message);} finally{ setSaving(false); }
  }
  return (<main className="grid md:grid-cols-3 gap-6">
    <section className="md:col-span-2 space-y-6">
      <div className="card">
        <div className="text-sm text-slate-400">Row {applicant.row}</div>
        <h1 className="text-2xl font-semibold">{applicant["Applicant Name"]||"(No name)"} — {applicant["Department"]}</h1>
        <div className="mt-4"><div className="text-slate-400 text-sm">Project Title</div><div className="text-lg">{applicant["Project Title"]}</div></div>
        <div className="mt-4"><div className="text-slate-400 text-sm">Project Description</div><div className="whitespace-pre-line">{applicant["Project Description"]}</div></div>
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div><div className="text-slate-400 text-sm">Preferred Qualifications</div><div className="whitespace-pre-line">{applicant["Preferred Qualifications"]}</div></div>
          <div><div className="text-slate-400 text-sm">Required Qualifications</div><div className="whitespace-pre-line">{applicant["Required Qualifications"]}</div></div>
        </div>
        <div className="mt-4"><div className="text-slate-400 text-sm">Student Skillsets Gained</div><div className="whitespace-pre-line">{applicant["Student Skillsets Gained"]}</div></div>
      </div>
      <div className="card">
        <h2 className="text-xl font-semibold mb-2">Reviewer</h2>
        <label className="text-sm text-slate-400">Your name or email</label>
        <input className="input" value={reviewer} onChange={e=>setReviewer(e.target.value)} placeholder="e.g., robin@university.edu"/>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <div><label className="text-sm text-slate-400">Recommendation</label>
            <select className="select" value={recommendation} onChange={e=>setRecommendation(e.target.value as any)}>
              <option>Recommend</option><option>Alternate</option><option>Do Not Recommend</option>
            </select>
          </div>
        </div>
        <div className="mt-4"><label className="text-sm text-slate-400">Comments / Justification</label>
          <textarea className="textarea min-h-[120px]" value={comments} onChange={e=>setComments(e.target.value)} placeholder="2–3 sentences supporting your recommendation."/>
        </div>
      </div>
      <div className="card">
        <h2 className="text-xl font-semibold mb-1">Scoring</h2>
        <p className="text-slate-400 text-sm mb-4">Score each question from 1 (Strongly Disagree) to 5 (Strongly Agree). All eight questions are required.</p>
        <div className="space-y-6">
          {rubric.map((r)=>(<div key={r.id} className="border border-slate-700/60 rounded-xl p-4">
            <div className="flex items-center justify-between gap-4">
              <div><div className="font-medium">{r.id}. {r.label}</div><div className="text-slate-400 text-sm">Weight: {r.weight}</div></div>
              <div className="text-slate-400 text-sm">Score: {String(scores[r.id] ?? "-")}</div>
            </div>
            <div className="mt-3"><Likert name={r.id} value={scores[r.id]} onChange={(v)=>setScore(r.id,v)}/></div>
          </div>))}
        </div>
      </div>
    </section>
    <aside className="space-y-6"><ScoreCard total={total} max={100} onSubmit={handleSubmit} saving={saving}/></aside>
  </main>);
}
