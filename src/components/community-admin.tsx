"use client";
import {useEffect,useState} from "react";
import {uploadCommunityFile} from "@/lib/community-upload";

type Media={id:string;url:string;media_type:"image"|"video";caption:string};
type Product={id:string;name:string;description:string;image_url:string;price_npr:number;active:boolean};
type Order={id:string;product_name:string;unit_price_npr:number;quantity:number;customer_name:string;phone:string;address:string;status:string;created_at:string};
type Content={about_media:Media[];merch_products:Product[];merch_orders:Order[]};

export function CommunityAdmin(){
 const [content,setContent]=useState<Content|null>(null);
 const [tab,setTab]=useState("About media");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [queue,setQueue]=useState<{id:number;file:File;caption:string}[]>([]);
 const [nextId,setNextId]=useState(0);
 const [product,setProduct]=useState({id:"",name:"",description:"",image_url:"",price_npr:"",active:true});
 async function load(){
  const res=await fetch("/api/admin/community",{cache:"no-store"});
  if(!res.ok)throw new Error("Apply migration 009 to load community content.");
  setContent(await res.json());
 }
 useEffect(()=>{load().catch(e=>setMessage(e.message))},[]);
 async function mutate(table:string,action:string,id:string,data:unknown){
  setBusy(true);setMessage("");
  try{
   const res=await fetch("/api/admin/community",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({table,action,id,data})});
   if(!res.ok)throw new Error();
   await load();setMessage("Saved.");
   if(table==="merch_products")setProduct({id:"",name:"",description:"",image_url:"",price_npr:"",active:true});
  }catch{setMessage("Unable to save. Check the fields and database migration.")}finally{setBusy(false)}
 }
 async function upload(file:File){
  setBusy(true);setMessage("Uploading…");
  try{
   const result=await uploadCommunityFile(file);
   if(result.type==="image")setProduct(p=>({...p,image_url:result.url}));
   else throw new Error();
   setMessage("Upload ready. Save to publish.");
  }catch(e){setMessage(e instanceof Error?e.message:"Upload failed.")}finally{setBusy(false)}
 }
 async function publishMedia(){
  setBusy(true);
  let published=0;
  try{
   for(const entry of queue){
    setMessage(`Publishing ${published+1} of ${queue.length}…`);
    const result=await uploadCommunityFile(entry.file);
    const save=await fetch("/api/admin/community",{method:"POST",headers:{"Content-Type":"application/json"},
     body:JSON.stringify({table:"about_media",action:"create",data:{url:result.url,media_type:result.type,caption:entry.caption}})});
    if(!save.ok)throw new Error();
    published++;
    setQueue(old=>old.filter(x=>x.id!==entry.id));
   }
   setMessage(`Published ${published} files to About.`);
  }catch(e){setMessage(`Published ${published} files. Remaining files are ready to retry. ${e instanceof Error?e.message:"Upload failed."}`)}
  finally{await load().catch(()=>{});setBusy(false)}
 }
 return <section className="community-admin">
  <h2>Community content &amp; merchandise</h2>
  <div className="board-tabs">{["About media","Products","Orders"].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);setMessage("")}}>{t}</button>)}</div>
  <p role="status">{message}</p>
  {tab==="About media"&&<>
   <form className="run-register" onSubmit={e=>{e.preventDefault();if(queue.length)void publishMedia()}}>
    <label>Pictures and videos<input type="file" multiple disabled={busy} accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime,.mov" onChange={e=>{
     const files=Array.from(e.target.files??[]);
     setQueue(old=>[...old,...files.map((file,i)=>({id:nextId+i,file,caption:""}))]);
     setNextId(nextId+files.length);e.target.value="";
    }}/></label>
    <small>Select photos and videos together. MP4, WebM and MOV are supported up to 50 MB per file. MP4 is recommended for playback.</small>
    {queue.map(entry=><div key={entry.id}>
     <p>{entry.file.name} · {entry.file.type.startsWith("video/")?"Video":"Picture"}</p>
     <label>Caption (optional)<input maxLength={200} value={entry.caption} disabled={busy} onChange={e=>setQueue(old=>old.map(x=>x.id===entry.id?{...x,caption:e.target.value}:x))}/></label>
     <button type="button" disabled={busy} onClick={()=>setQueue(old=>old.filter(x=>x.id!==entry.id))}>Remove from selection</button>
    </div>)}
    <button className="cta" disabled={busy||!queue.length}>Publish selected media to About</button>
   </form>
   {content?.about_media.map(m=><div className="admin-row" key={m.id}><span>{m.caption||m.media_type}</span><button disabled={busy} onClick={()=>void mutate("about_media","delete",m.id,{})}>Remove</button></div>)}
  </>}
  {tab==="Products"&&<>
   <form className="run-register" onSubmit={e=>{e.preventDefault();void mutate("merch_products",product.id?"update":"create",product.id,product)}}>
    <h3>{product.id?"Edit product":"Add product"}</h3>
    <label>Product picture<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f)}}/></label>
    {product.image_url&&<img className="admin-product-preview" src={product.image_url} alt="Product preview"/>}
    <label>Name<input required maxLength={120} value={product.name} onChange={e=>setProduct({...product,name:e.target.value})}/></label>
    <label>Description<textarea required maxLength={2000} value={product.description} onChange={e=>setProduct({...product,description:e.target.value})}/></label>
    <label>Price (NPR)<input required type="number" min="0.01" step="0.01" value={product.price_npr} onChange={e=>setProduct({...product,price_npr:e.target.value})}/></label>
    <label className="consent"><input type="checkbox" checked={product.active} onChange={e=>setProduct({...product,active:e.target.checked})}/> Visible in merch shop</label>
    <button className="cta" disabled={busy||!product.image_url}>Save product</button>
    {product.id&&<button type="button" onClick={()=>setProduct({id:"",name:"",description:"",image_url:"",price_npr:"",active:true})}>Cancel edit</button>}
   </form>
   {content?.merch_products.map(p=><div className="admin-row" key={p.id}><span>{p.name} · NPR {p.price_npr} · {p.active?"Visible":"Hidden"}</span><button onClick={()=>setProduct({...p,price_npr:String(p.price_npr)})}>Edit</button></div>)}
  </>}
  {tab==="Orders"&&<>
   {!content?.merch_orders.length&&<p>No orders yet.</p>}
   {content?.merch_orders.map(o=><article className="admin-row" key={o.id}><div><strong>{o.product_name} × {o.quantity}</strong><p>{o.customer_name} · {o.phone}</p><p>{o.address}</p><p>NPR {(Number(o.unit_price_npr)*o.quantity).toLocaleString()}</p></div>
    <label>Status<select value={o.status} disabled={busy} onChange={e=>void mutate("merch_orders","update",o.id,{status:e.target.value})}>{["new","contacted","fulfilled","cancelled"].map(s=><option key={s}>{s}</option>)}</select></label></article>)}
  </>}
 </section>;
}
