import { NextResponse } from "next/server";
import { getApplicantByRow } from "@/lib/sheets";
export async function GET(_:Request,{params}:{params:{row:string}}){ try{ const row=parseInt(params.row,10); const data=await getApplicantByRow(row); if(!data) return NextResponse.json({ ok:false, error:"Not found" }, { status:404 }); return NextResponse.json({ ok:true, data }); } catch(e:any){ return NextResponse.json({ ok:false, error:e.message }, { status:500 }); } }
