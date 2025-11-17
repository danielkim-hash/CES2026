"use client";
export default function ScoreCard({ total, max, onSubmit, saving }:{ total:number; max:number; onSubmit:()=>void; saving:boolean; }){
  return (<div className="card sticky top-4">
    <div className="text-sm text-slate-400">Weighted total</div>
    <div className="text-3xl font-semibold">{total.toFixed(2)} / {max}</div>
    <button disabled={saving} onClick={onSubmit} className="btn bg-blue-500 text-white w-full mt-4">{saving?"Saving...":"Submit Review"}</button>
  </div>);
}
