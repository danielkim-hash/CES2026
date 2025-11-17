import Link from "next/link";
async function fetchApplicants(){ const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/applicants`, { cache: "no-store" }); const json = await res.json(); if(!json.ok) throw new Error(json.error || "Failed"); return json.data as any[]; }
export default async function Page(){
  const data = await fetchApplicants();
  return (<main className="space-y-4">
    <div className="card"><h1 className="text-xl font-semibold mb-1">Applicants</h1><p className="text-slate-400 text-sm">Click to evaluate.</p></div>
    <div className="grid md:grid-cols-3 gap-4">{data.map((x:any)=>(
      <Link key={x.row} href={`/applicant/${x.row}`} className="card hover:border-slate-400">
        <div className="text-sm text-slate-400">Row {x.row}</div>
        <div className="text-lg font-semibold">{x["Applicant Name"]||"(No name)"}</div>
        <div className="text-slate-300">{x["Department"]}</div>
        <div className="text-slate-400 line-clamp-2 mt-2">{x["Project Title"]}</div>
      </Link>
    ))}</div>
  </main>);
}
