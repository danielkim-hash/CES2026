import { NextResponse } from "next/server";
import { getApplicants } from "@/lib/sheets";
export async function GET(){ try{ const data=await getApplicants(); return NextResponse.json({ ok:true, data }); } catch(e:any){ return NextResponse.json({ ok:false, error:e.message }, { status:500 }); } }
