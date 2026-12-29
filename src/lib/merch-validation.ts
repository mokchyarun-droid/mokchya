import {isMembershipPhone} from "@/lib/membership-validation";

export function validOrder(data:Record<string,unknown>):boolean {
 return typeof data.productId==="string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.productId)
  && Number.isInteger(data.quantity) && Number(data.quantity)>=1 && Number(data.quantity)<=99
  && typeof data.name==="string" && data.name.trim().length>0 && data.name.trim().length<=120
  && isMembershipPhone(data.phone) && typeof data.address==="string" && data.address.trim().length>0 && data.address.trim().length<=500;
}
