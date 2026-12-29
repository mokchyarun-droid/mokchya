import "server-only";
import {database,supabaseConfigured} from "@/lib/supabase";

export type AboutMedia={id:string;url:string;media_type:"image"|"video";caption:string};
export type MerchProduct={id:string;name:string;description:string;image_url:string;price_npr:number};
export async function getAboutMedia():Promise<AboutMedia[]>{
 if(!supabaseConfigured)return [];
 try{return await database<AboutMedia[]>("about_media?select=id,url,media_type,caption&order=created_at.asc")}catch{return []}
}
export async function getMerchProducts():Promise<MerchProduct[]>{
 if(!supabaseConfigured)return [];
 try{return await database<MerchProduct[]>("merch_products?select=id,name,description,image_url,price_npr&active=eq.true&order=created_at.desc")}catch{return []}
}
