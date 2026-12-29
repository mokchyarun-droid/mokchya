import {NextResponse} from "next/server";
import {adminRest,isAdmin,sameOrigin} from "@/lib/admin-auth";
import {randomUUID} from "node:crypto";
import {isMembershipPhone,isMemberAge,nepalToday} from "@/lib/membership-validation";
const fields:Record<string,string[]>={
 run_events:["slug","title","description","event_date","start_time","meeting_location","distance_meters","accessibility_information","registration_status","published","fee_npr","qr_image","route_map_image","route_file_url","bib_collection","inclusions"],
 runners:["name","slug","public_profile","division"],
 run_results:["runner_id","event_id","distance_meters","finish_time_seconds","result_date","publication_status"],
 registrations:["payment_status"],
 membership_requests:["full_name","email","phone","alternate_phone","age","address","running_experience","volunteering_role"]
};
export async function GET(){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});
 try{
  const names=Object.keys(fields);
  const rows=await Promise.all(names.map(async t=>{const all:unknown[]=[];for(let offset=0;;offset+=1000){const page=await adminRest(t,"GET",undefined,`?order=id.asc&limit=1000&offset=${offset}`) as unknown[];all.push(...page);if(page.length<1000)break}return all}));
  return NextResponse.json(Object.fromEntries(names.map((t,i)=>[t,rows[i]])),{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Unable to load dashboard"},{status:500})}
}
export async function POST(req:Request){
 if(!sameOrigin(req)||!await isAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const {table,action,id,data}=await req.json();
  if(action==="unpublish"){
   if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return NextResponse.json({error:"Invalid registration"},{status:400});
   const rows=await adminRest("registrations","GET",undefined,`?id=eq.${id}&select=runner_id,event_id`);
   if(!rows[0]?.runner_id)return NextResponse.json({error:"No result found"},{status:404});
   const result=await adminRest("run_results","PATCH",{publication_status:"draft"},`?runner_id=eq.${rows[0].runner_id}&event_id=eq.${rows[0].event_id}`);
   return NextResponse.json(result);
  }
  if(action==="assign"){
   if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!Number.isInteger(data?.seconds)||data.seconds<1||data.seconds>604800||data.consent!==true)return NextResponse.json({error:"Invalid timing or consent"},{status:400});
   return NextResponse.json(await adminRest("rpc/assign_run_time","POST",{registration_id:id,seconds:data.seconds,public_consent:true}));
  }
  if(!Object.hasOwn(fields,table)||!["create","update","delete"].includes(action)||(table==="registrations"&&action!=="update")||(action!=="create"&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)))return NextResponse.json({error:"Invalid operation"},{status:400});
  const clean=Object.fromEntries(Object.entries(data||{}).filter(([k])=>fields[table].includes(k)));
  if(table==="runners"&&action!=="delete"){
   if(action==="create"){
    const base=String(clean.name??"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"runner";
    clean.slug=`${base}-${randomUUID().slice(0,8)}`;
   }else delete clean.slug;
  }
  if(table==="run_events"&&action!=="delete"){
   if(clean.event_date!==undefined){
    const date=String(clean.event_date);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return NextResponse.json({error:"Invalid date"},{status:400});
    if(date<nepalToday()){
     const existing=action==="update"?await adminRest("run_events","GET",undefined,`?id=eq.${id}&select=event_date`):[];
     if(existing[0]?.event_date!==date)return NextResponse.json({error:"Past dates are not allowed"},{status:400});
    }
   }
   if(clean.route_file_url==="")clean.route_file_url=null;
   if(clean.fee_npr!=null&&(!Number.isFinite(Number(clean.fee_npr))||Number(clean.fee_npr)<=0))return NextResponse.json({error:"Invalid fee"},{status:400});
   if(action==="create"){
    const base=String(clean.title??"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"run";
    clean.slug=`${base}-${randomUUID().slice(0,8)}`;
   }else delete clean.slug;
  }
  if(table==="membership_requests"&&action!=="delete"&&(!isMembershipPhone(clean.phone)||(clean.alternate_phone!=null&&clean.alternate_phone!==""&&!isMembershipPhone(clean.alternate_phone))||typeof clean.full_name!=="string"||!clean.full_name.trim()||typeof clean.email!=="string"||!/^\S+@\S+\.\S+$/.test(clean.email)||(clean.age!=null&&!isMemberAge(clean.age))||! ["New to running","Recreational runner","Regular runner","Competitive runner"].includes(String(clean.running_experience))))return NextResponse.json({error:"Invalid member details"},{status:400});
  const result=await adminRest(table,action==="create"?"POST":action==="update"?"PATCH":"DELETE",action==="delete"?undefined:clean,action==="create"?"":`?id=eq.${id}`);
  return NextResponse.json(result);
 }catch{return NextResponse.json({error:"Could not save. Check required fields and linked records."},{status:400})}
}



