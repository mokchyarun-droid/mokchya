import {randomUUID} from "node:crypto";
import {NextResponse} from "next/server";
import {isAdmin,sameOrigin} from "@/lib/admin-auth";

const types:Record<string,string>={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime"};
export async function POST(req:Request){
 if(!sameOrigin(req)||!await isAdmin())return NextResponse.json({error:"Please sign in again."},{status:403});
 try{
  const {name,size}=await req.json();
  const ext=typeof name==="string"?name.toLowerCase().split(".").pop():undefined;
  if(!ext||!Object.hasOwn(types,ext)||!Number.isInteger(size)||size<1||size>50*1024*1024)
   return NextResponse.json({error:"Choose a PNG, JPEG, WebP, MP4, WebM or MOV file up to 50 MB."},{status:400});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error();
  const path=randomUUID()+"."+ext;
  const signed=await fetch(`${url}/storage/v1/object/upload/sign/mokchya-community-media/${path}`,{
   method:"POST",headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:"{}"
  });
  if(!signed.ok)return NextResponse.json({error:"Storage could not start the upload. Check migration 009 and your Supabase storage settings."},{status:502});
  const result=await signed.json();
  if(typeof result.url!=="string")throw new Error();
  return NextResponse.json({
   uploadUrl:`${url}/storage/v1${result.url}`,
   url:`${url}/storage/v1/object/public/mokchya-community-media/${path}`,
   contentType:types[ext],type:types[ext].startsWith("video/")?"video":"image"
  });
 }catch{return NextResponse.json({error:"Unable to start upload. Check the storage configuration."},{status:500})}
}
