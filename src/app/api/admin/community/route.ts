import {NextResponse} from "next/server";
import {adminRest,isAdmin,sameOrigin} from "@/lib/admin-auth";

const tables=["about_media","merch_products","merch_orders"];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function GET(){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});
 try{
  const rows=await Promise.all(tables.map(t=>adminRest(t,"GET",undefined,"?order=created_at.desc")));
  return NextResponse.json(Object.fromEntries(tables.map((t,i)=>[t,rows[i]])));
 }catch{return NextResponse.json({error:"Unable to load community data. Apply migration 009."},{status:500})}
}
export async function POST(req:Request){
 if(!sameOrigin(req)||!await isAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const {table,action,id,data}=await req.json();
  if(!tables.includes(table)||!["create","update","delete"].includes(action)||(action!=="create"&&!uuid.test(id??"")))
   return NextResponse.json({error:"Invalid operation"},{status:400});
  const clean:Record<string,unknown>={};
  if(action!=="delete"){
   if(table==="about_media"){
    if(action!=="create"||typeof data?.url!=="string"||!["image","video"].includes(data.media_type))throw new Error();
    Object.assign(clean,{url:data.url,media_type:data.media_type,caption:String(data.caption??"").slice(0,200)});
   }else if(table==="merch_products"){
    if(typeof data?.name!=="string"||!data.name.trim()||data.name.length>120||typeof data.image_url!=="string"||!data.image_url||!Number.isFinite(Number(data.price_npr))||Number(data.price_npr)<=0)throw new Error();
    Object.assign(clean,{name:data.name.trim(),description:String(data.description??"").slice(0,2000),image_url:data.image_url,price_npr:Number(data.price_npr),active:data.active!==false});
   }else{
    if(action!=="update"||!["new","contacted","fulfilled","cancelled"].includes(data?.status))throw new Error();
    clean.status=data.status;
   }
  }
  if(table==="merch_orders"&&action!=="update")throw new Error();
  return NextResponse.json(await adminRest(table,action==="create"?"POST":action==="update"?"PATCH":"DELETE",
   action==="delete"?undefined:clean,action==="create"?"":`?id=eq.${id}`));
 }catch{return NextResponse.json({error:"Unable to save. Check the fields and migration."},{status:400})}
}
