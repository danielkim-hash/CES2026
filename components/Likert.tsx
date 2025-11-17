"use client";
import React from "react";
type Props={name:string;value:number|undefined;onChange:(v:number)=>void;labels?:[string,string,string,string,string]};
export default function Likert({name,value,onChange,labels}:Props){
  const levels=[1,2,3,4,5]; const labelMap=labels||["Strongly Disagree","Disagree","Neutral","Agree","Strongly Agree"];
  return (<div className="space-y-2">
    <div className="flex items-center gap-2">{levels.map((n,i)=>(
      <label key={n} className="flex flex-col items-center justify-center px-1">
        <input type="radio" name={name} value={n} checked={value===n} onChange={()=>onChange(n)} className="peer sr-only"/>
        <div className="btn w-12 justify-center peer-checked:bg-blue-500 peer-checked:text-white">{n}</div>
        <div className="text-xs text-slate-400 mt-1">{labelMap[i]}</div>
      </label>
    ))}</div>
  </div>);
}
