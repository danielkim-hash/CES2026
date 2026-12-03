"use client";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { recommendations, RUBRIC, weightedTotal, type Recommendation } from "@/lib/rubric";
import type { Applicant } from "@/lib/sheets";
import Likert from "@/components/Likert";
import ScoreCard from "@/components/ScoreCard";

function irbLink(text: string) {
  try {
    const url = new URL(text.trim());
    return url.protocol === "https:" && url.hostname === "drive.google.com" ? url.href : null;
  } catch { return null; }
}
const profile = ["Department", "Rank", "Pronouns", "Email", "Project Type", "Project Status", "Duration", "IRB Required"] as const;
const narratives = ["Project Description", "Mentorship Philosophy", "Student Recruitment", "Required Qualifications",
  "Preferred Qualifications", "Student Skillsets Gained"] as const;

export default function EvaluationForm({ applicant }: { applicant: Applicant }) {
  const [scores, setScores] = useState<Record<string, number>>({});
  const [reviewer, setReviewer] = useState("");
  const [recommendation, setRecommendation] = useState<Recommendation>("Recommend");
  const [comments, setComments] = useState("");
  const [saving, setSaving] = useState(false);
  const [retryOnly, setRetryOnly] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const requestId = useRef("");
  const sending = useRef(false);
  const doc = applicant["IRB Documentation"];
  const docUrl = irbLink(doc);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || saved || sending.current) return;
    if (!reviewer.trim()) { setMessage("Enter your name or email."); return; }
    if (Object.keys(scores).length !== RUBRIC.length) { setMessage("Score each question before submitting."); return; }
    sending.current = true;
    setSaving(true);
    setMessage("");
    try {
      requestId.current ||= crypto.randomUUID();
      setRetryOnly(true);
      const res = await fetch("/api/submit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicantRow: applicant.row, applicantKey: applicant.applicantKey,
          reviewer: reviewer.trim(), recommendation, comments, scores, submissionId: requestId.current })
      });
      if ([400, 401, 409].includes(res.status)) setRetryOnly(false);
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Could not confirm submission. Please retry.");
      setSaved(true);
      setMessage("Your review was recorded.");
    } catch (err) { setMessage(err instanceof Error ? err.message : "Could not confirm submission. Please retry."); }
    finally { sending.current = false; setSaving(false); }
  }

  return <main>
    <Link className="back" href="/">← All applications</Link>
    <div className="intro"><p className="eyebrow">2027–28 faculty application</p><h1>{applicant["Applicant Name"]}</h1>
      <p>{applicant.Department}</p></div>
    <div className="review-layout"><div>
      <article className="paper dossier">
        <p className="eyebrow">Project title</p><h2>{applicant["Project Title"]}</h2>
        <dl className="facts">{profile.filter(key => applicant[key]).map(key =>
          <div key={key}><dt>{key}</dt><dd>{applicant[key]}</dd></div>)}</dl>
        {doc && <div className="attachment"><b>IRB documentation</b><br/>{docUrl ?
          <a href={docUrl} target="_blank" rel="noopener noreferrer">Open submitted document ↗</a> : <span className="answer">{doc}</span>}</div>}
        <div className="keywords"><b>Keywords</b><p>{applicant.Keywords || "No response provided."}</p></div>
        {narratives.map(field => <section className="narrative" key={field}>
          <h3>{field === "Student Skillsets Gained" ? "Skills acquired" : field}</h3>
          <p className="answer">{applicant[field] || "No response provided."}</p>
        </section>)}
      </article>
      <form id="review-form" className="paper review-form" onSubmit={submit}>
        <h2>Committee evaluation</h2>
        <fieldset className="inputs" disabled={saved || saving || retryOnly}>
          <div className="two-col"><label>Your name or email<input value={reviewer} maxLength={300} required onChange={e => setReviewer(e.target.value)} /></label>
          <label>Recommendation<select value={recommendation} onChange={e => setRecommendation(e.target.value as Recommendation)}>
            {recommendations.map(item => <option key={item}>{item}</option>)}
          </select></label></div>
          <label>Comments / justification<textarea rows={4} maxLength={10000} value={comments} onChange={e => setComments(e.target.value)} /></label>
          <h3>Scoring</h3><p className="quiet">Score all eight questions from 1 (strongly disagree) to 5 (strongly agree).</p>
          {RUBRIC.map(r => <fieldset className="question" key={r.id}>
            <legend><span>{r.id} · {r.weight} points</span>{r.label}</legend>
            <Likert name={r.id} value={scores[r.id]} onChange={v => setScores(prev => ({ ...prev, [r.id]: v }))} />
          </fieldset>)}
        </fieldset>
        {message && <p role="status" className="notice">{message}</p>}
        {saved && <Link className="back" href="/">Return to all applications →</Link>}
      </form>
    </div><div className="side"><ScoreCard total={weightedTotal(scores)} count={Object.keys(scores).length} saving={saving} saved={saved} />
    {message && <p className="side-message" aria-live="polite">{message}</p>}</div></div>
  </main>;
}
