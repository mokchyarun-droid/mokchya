"use client";
import {useState} from "react";
import {membershipPhonePattern} from "@/lib/membership-validation";
import {Page} from "@/components/page";import {DoneModal} from "@/components/done-modal";
export default function Join(){
 const [sent,setSent]=useState(false);const [modal,setModal]=useState(false);const [error,setError]=useState(false);
 return <Page title="BECOME A MEMBER" photo><p className="lead">Tell us a little about yourself.</p><div className="join-layout"><div><h2>Join Mokchya</h2><p>All running experiences are welcome. You can also contribute as a volunteer.</p></div>
 <form onSubmit={async e=>{e.preventDefault();const target=e.currentTarget;const body=Object.fromEntries(new FormData(target));setError(false);try{const res=await fetch("/api/membership",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(!res.ok)throw new Error();target.reset();setSent(true);setModal(true)}catch{setError(true)}}}>
 <label>Full name<input suppressHydrationWarning required name="name" autoComplete="name"/></label>
 <label>Phone number<input suppressHydrationWarning required type="tel" name="phone" autoComplete="tel" inputMode="numeric" pattern={membershipPhonePattern} maxLength={10} title="Enter 10 digits starting with 97 or 98."/></label>
 <label>Email address<input suppressHydrationWarning required type="email" name="email" autoComplete="email"/></label>
 <label>Alternate phone number (optional)<input suppressHydrationWarning type="tel" name="alternatePhone" inputMode="numeric" pattern={membershipPhonePattern} maxLength={10} title="Enter 10 digits starting with 97 or 98."/></label>
 <label>Age<input suppressHydrationWarning required type="number" min="16" max="60" step="1" name="age" title="Members must be between 16 and 60 years old."/></label>
 <label>Address (optional)<input suppressHydrationWarning name="address" autoComplete="street-address" maxLength={300}/></label>
 <label>Running experience<select suppressHydrationWarning required name="experience" defaultValue=""><option value="" disabled>Select experience</option><option>New to running</option><option>Recreational runner</option><option>Regular runner</option><option>Competitive runner</option></select></label>
 <label>Volunteering roles (optional)<select suppressHydrationWarning name="volunteering" defaultValue=""><option value="">No preference</option><option>Event support</option><option>Route guidance</option><option>Photography</option><option>Community outreach</option><option>Other</option></select></label>
 <button suppressHydrationWarning className="cta">Request membership →</button><p className="quiet" aria-live="polite">{sent?"Membership request received.":error?"Unable to send request. Please try again.":""}</p>
 </form></div><DoneModal open={modal} title="Membership request received" message="Your request has been sent to the Mokchya team." onClose={()=>setModal(false)}/></Page>
}


