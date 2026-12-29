"use client";
import {useState} from "react";
import {membershipPhonePattern} from "@/lib/membership-validation";
import type {MerchProduct} from "@/lib/community-repository";

function ProductCard({product}:{product:MerchProduct}){
 const [open,setOpen]=useState(false);
 const [status,setStatus]=useState<"idle"|"sending"|"done"|"error">("idle");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();const form=e.currentTarget;const values=Object.fromEntries(new FormData(form));
  setStatus("sending");
  try{
   const res=await fetch("/api/merch-orders",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({...values,productId:product.id,quantity:Number(values.quantity)})});
   if(!res.ok)throw new Error();
   form.reset();setStatus("done");setOpen(false);
  }catch{setStatus("error")}
 }
 return <article className="merch-card">
  <img src={product.image_url} alt={product.name}/>
  <div className="merch-card-body"><h2>{product.name}</h2><p>{product.description}</p>
   <strong>NPR {Number(product.price_npr).toLocaleString("en-NP")}</strong>
   {status==="done"&&<p role="status">Order received. Our team will reach you at your phone number.</p>}
   {!open&&<button className="cta" onClick={()=>{setOpen(true);setStatus("idle")}}>Order this item</button>}
   {open&&<form className="run-register" onSubmit={submit}>
    <h3>Order {product.name}</h3>
    <label>Quantity<input required type="number" name="quantity" min="1" max="99" step="1" defaultValue="1"/></label>
    <label>Full name<input required name="name" maxLength={120} autoComplete="name"/></label>
    <label>Phone number<input required type="tel" name="phone" inputMode="numeric" pattern={membershipPhonePattern} maxLength={10} title="Enter 10 digits starting with 97 or 98." autoComplete="tel" onChange={e=>{e.currentTarget.value=e.currentTarget.value.replace(/[^0-9]/g,"")}}/></label>
    <label>Delivery address<textarea required name="address" maxLength={500} autoComplete="street-address"/></label>
    <button className="cta" disabled={status==="sending"}>{status==="sending"?"Sending…":"Place order"}</button>
    <button type="button" onClick={()=>setOpen(false)}>Cancel</button>
    {status==="error"&&<p role="alert">Unable to place your order. Please check your details and try again.</p>}
   </form>}
  </div>
 </article>;
}
export function MerchShop({products}:{products:MerchProduct[]}){
 return products.length?<div className="merch-grid">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<p>Merchandise will be available here soon.</p>;
}
