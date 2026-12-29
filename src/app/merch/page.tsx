import type {Metadata} from "next";
import {Page} from "@/components/page";
import {MerchShop} from "@/components/merch-shop";
import {getMerchProducts} from "@/lib/community-repository";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Merch",description:"Explore Mokchya Run Club merchandise and place an order."};
export default async function Merch(){
 const products=await getMerchProducts();
 return <Page title="MOKCHYA MERCH"><p className="lead">Club merchandise for your running journey.</p><MerchShop products={products}/></Page>;
}
