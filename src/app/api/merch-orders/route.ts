import {NextResponse} from "next/server";
import {database} from "@/lib/supabase";
import {validOrder} from "@/lib/merch-validation";

export async function POST(req:Request){
 try{
  const body=await req.json();
  if(!validOrder(body))return NextResponse.json({error:"Enter valid order details and a 10-digit phone number starting with 97 or 98."},{status:400});
  const products=await database<{id:string;name:string;price_npr:number}[]>(`merch_products?select=id,name,price_npr&id=eq.${body.productId}&active=eq.true`);
  if(!products[0])return NextResponse.json({error:"This product is unavailable."},{status:400});
  const p=products[0];
  await database("merch_orders",{write:true,body:{product_id:p.id,product_name:p.name,unit_price_npr:p.price_npr,
   quantity:body.quantity,customer_name:body.name.trim(),phone:body.phone,address:body.address.trim()}});
  return NextResponse.json({ok:true},{status:201});
 }catch{return NextResponse.json({error:"Unable to place order. Please try again."},{status:500})}
}
