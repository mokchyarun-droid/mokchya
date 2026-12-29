import {NextResponse} from "next/server";
import {isMembershipPhone} from "@/lib/membership-validation";
import {database} from "@/lib/supabase";
import {savePaymentScreenshot,removePaymentScreenshot} from "@/lib/payment-screenshots";

export const runtime="nodejs";
export async function POST(req:Request){
 let screenshotPath:string|undefined;
 try{
  if(Number(req.headers.get("content-length")||0)>6*1024*1024)return NextResponse.json({error:"Image must be up to 5 MB."},{status:413});
  const form=await req.formData();
  const body=Object.fromEntries(form);
  const screenshot=form.get("paymentScreenshot");
  const valid=(v:unknown,max:number):v is string=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
  if(typeof body.eventId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.eventId)||!valid(body.name,120)||!isMembershipPhone(body.phone)||!(screenshot instanceof File)||screenshot.size===0||screenshot.size>5*1024*1024||!["Beginner","Recreational","Experienced"].includes(String(body.experience))||body.consent!=="on"||(body.injuries!=null&&(typeof body.injuries!=="string"||body.injuries.length>500)))return NextResponse.json({error:"Enter valid details and attach a payment screenshot up to 5 MB."},{status:400});
  const events=await database<{id:string;fee_npr:number|null;qr_image:string|null}[]>(`run_events?select=id,fee_npr,qr_image&id=eq.${body.eventId}&published=eq.true&registration_status=eq.Open`);
  if(!events[0]?.fee_npr||!events[0]?.qr_image)return NextResponse.json({error:"Registration closed"},{status:400});
  screenshotPath=await savePaymentScreenshot(screenshot);
  const rows=await database<{id:string}[]>("registrations",{write:true,body:{event_id:events[0].id,full_name:body.name.trim(),phone:body.phone.trim(),running_experience:body.experience,injury_notes:typeof body.injuries==="string"?body.injuries.trim()||null:null,payment_screenshot_path:screenshotPath,fee_npr:events[0].fee_npr,consent:true}});
  return NextResponse.json({id:rows[0].id},{status:201});
 }catch{
  if(screenshotPath)await removePaymentScreenshot(screenshotPath).catch(()=>{});
  return NextResponse.json({error:"Unable to save registration. Use a PNG, JPEG or WebP screenshot and try again."},{status:500});
 }
}
