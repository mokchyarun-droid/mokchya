"use client";
import {useState} from "react";import {DoneModal} from "@/components/done-modal";
import {membershipPhonePattern} from "@/lib/membership-validation";
import Link from "next/link";
import type {EventDetails} from "@/data/event-details";
export function RunRegistration({open,eventId,details}:{open:boolean;eventId:string;details:EventDetails}){
 const [message,setMessage]=useState("Could not submit. Please try again.");
 const [modal,setModal]=useState(false);const [receipt,setReceipt]=useState("");
 const [status,setStatus]=useState<"idle"|"sending"|"done"|"error">("idle");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  const data=new FormData(e.currentTarget);data.set("eventId",eventId);
  setStatus("sending");
  try {
   const res=await fetch("/api/registrations",{method:"POST",body:data});
   if(!res.ok){const error=await res.json();setMessage(error.error||"Could not submit. Please try again.");throw new Error("Registration failed")}
   const result=await res.json();setReceipt(result.id);
   setStatus("done");setModal(true);
  }catch{setStatus("error")}
 }
 if(!open)return <p>Registration is closed.</p>;
 if(details.feeNpr===null || !details.qrImage)return <div className="run-register"><h2>Registration</h2><p>Registration opens when the payment details are available.</p></div>;
 return <form className="run-register" onSubmit={submit}>
 <h2>Register for this run</h2>
 {status==="done"?<p role="status">Registration received. Payment is awaiting verification. Reference: {receipt}</p>:<>
 <label>Full name<input required maxLength={120} autoComplete="name" name="name"/></label>
 <label>Phone number<input required type="tel" maxLength={10} inputMode="numeric" pattern={membershipPhonePattern} title="Enter 10 digits starting with 97 or 98." autoComplete="tel" name="phone" onChange={e=>{e.currentTarget.value=e.currentTarget.value.replace(/[^0-9]/g,"")}}/></label>
 <label>Running experience<select required name="experience" defaultValue=""><option value="" disabled>Select experience</option><option>Beginner</option><option>Recreational</option><option>Experienced</option></select></label>
 <label>Any injuries or concerns? (optional)<textarea name="injuries" maxLength={500} rows={3}/></label>
 <p>Participate at your own risk. Mokchya is not responsible for injuries sustained during the event, to the extent permitted by law.</p>
 <p><strong>Registration fees are non-refundable.</strong></p>
 <div><strong>Payment · NPR {details.feeNpr.toLocaleString()}</strong><img className="payment-qr" src={details.qrImage} alt="Scan to pay the event fee"/></div>
 <label>Payment screenshot<input required type="file" name="paymentScreenshot" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.setCustomValidity(file&&file.size>5*1024*1024?"Choose an image up to 5 MB.":"")}}/><small>Upload a PNG, JPEG or WebP image up to 5 MB.</small></label>
 <label className="consent"><input required type="checkbox" name="consent"/> <span>I have read and agree to the <Link href="/privacy-policy" target="_blank">Privacy Policy and Terms &amp; Conditions</Link>, including the payment and participation terms.</span></label>
 <button disabled={status==="sending"} className="cta">{status==="sending"?"Submitting…":"Submit registration"}</button>
 {status==="error"&&<p role="alert">{message}</p>}</>}
 <DoneModal open={modal} title="Registration received" message={`Payment is awaiting verification. Reference: ${receipt}`} onClose={()=>setModal(false)}/></form>
}



