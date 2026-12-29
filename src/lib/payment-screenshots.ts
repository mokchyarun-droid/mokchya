import "server-only";
import {randomUUID} from "node:crypto";

const bucket="mokchya-payment-screenshots";
function storageConfig(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw new Error("Storage is not configured");
 return {url:`${url}/storage/v1/object`,headers:{apikey:key,Authorization:`Bearer ${key}`}};
}

export async function savePaymentScreenshot(file:File){
 if(file.size===0||file.size>5*1024*1024)throw new Error("Invalid image");
 const bytes=Buffer.from(await file.arrayBuffer());
 const ext=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?"png":bytes[0]===255&&bytes[1]===216&&bytes[2]===255?"jpg":bytes.subarray(0,4).toString()==="RIFF"&&bytes.subarray(8,12).toString()==="WEBP"?"webp":null;
 if(!ext)throw new Error("Invalid image");
 const path=`${randomUUID()}.${ext}`;
 const {url,headers}=storageConfig();
 const res=await fetch(`${url}/${bucket}/${path}`,{method:"POST",headers:{...headers,"Content-Type":ext==="jpg"?"image/jpeg":`image/${ext}`},body:bytes});
 if(!res.ok)throw new Error("Upload failed");
 return path;
}

export async function readPaymentScreenshot(path:string){
 const {url,headers}=storageConfig();
 return fetch(`${url}/authenticated/${bucket}/${encodeURIComponent(path)}`,{headers,cache:"no-store"});
}

export async function removePaymentScreenshot(path:string){
 const {url,headers}=storageConfig();
 await fetch(`${url}/${bucket}`,{method:"DELETE",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({prefixes:[path]})});
}
