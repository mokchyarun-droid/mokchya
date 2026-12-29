import {NextResponse} from "next/server";
import {adminRest,isAdmin} from "@/lib/admin-auth";
import {readPaymentScreenshot} from "@/lib/payment-screenshots";

export async function GET(req:Request){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});
 const id=new URL(req.url).searchParams.get("id");
 if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return NextResponse.json({error:"Invalid registration"},{status:400});
 try{
  const rows=await adminRest("registrations","GET",undefined,`?id=eq.${id}&select=payment_screenshot_path`) as {payment_screenshot_path:string|null}[];
  if(!rows[0]?.payment_screenshot_path)return NextResponse.json({error:"Screenshot not found"},{status:404});
  const image=await readPaymentScreenshot(rows[0].payment_screenshot_path);
  if(!image.ok)return NextResponse.json({error:"Screenshot not found"},{status:404});
  return new Response(image.body,{headers:{"Content-Type":image.headers.get("content-type")||"application/octet-stream","Cache-Control":"private, no-store"}});
 }catch{return NextResponse.json({error:"Unable to load screenshot"},{status:500})}
}
