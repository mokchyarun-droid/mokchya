import {randomUUID} from "node:crypto";
import {NextResponse} from "next/server";
import {isAdmin,sameOrigin} from "@/lib/admin-auth";

export async function POST(req:Request){
 if(!sameOrigin(req)||!await isAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  if(Number(req.headers.get("content-length")||0)>6*1024*1024)return NextResponse.json({error:"File too large"},{status:413});
  const file=(await req.formData()).get("file");
  if(!(file instanceof File)||file.size===0||file.size>5*1024*1024)return NextResponse.json({error:"Choose a file up to 5 MB"},{status:400});
  const bytes=Buffer.from(await file.arrayBuffer());
  const ext=file.name.toLowerCase().split(".").pop();
  const types:Record<string,string>={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",pdf:"application/pdf",gpx:"application/gpx+xml"};
  if(!ext||!Object.hasOwn(types,ext))return NextResponse.json({error:"Unsupported file type"},{status:400});
  const matches=ext==="png"?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):
   ext==="jpg"||ext==="jpeg"?bytes[0]===0xff&&bytes[1]===0xd8:
   ext==="webp"?bytes.subarray(0,4).toString()==="RIFF"&&bytes.subarray(8,12).toString()==="WEBP":
   ext==="pdf"?bytes.subarray(0,5).toString()==="%PDF-":/<[a-zA-Z0-9_:.-]*gpx(?:\s|>)/i.test(bytes.toString("utf8"));
  if(!matches)return NextResponse.json({error:"File does not match its type"},{status:400});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error();
  const path="routes/"+randomUUID()+"."+ext;
  const res=await fetch(`${url}/storage/v1/object/mokchya-run-routes/${path}`,{method:"POST",headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":types[ext]},body:bytes});
  if(!res.ok)throw new Error();
  return NextResponse.json({url:`${url}/storage/v1/object/public/mokchya-run-routes/${path}`});
 }catch{return NextResponse.json({error:"Upload failed. Check the route storage migration."},{status:500})}
}
