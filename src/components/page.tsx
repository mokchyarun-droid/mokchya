import Image from "next/image";
import {Nav,Footer} from "@/components/site";

export function Page({title,children,divine=false,photo=false}:{title:string;children:React.ReactNode;divine?:boolean;photo?:boolean}){
 const classes=["page",divine?"divine-page":"",photo?"photo-page":""].filter(Boolean).join(" ");
 return <><Nav/><main className={classes}>
 {divine&&<div className="divine-page-art" aria-hidden="true"><Image src="/images/Chakras/Sahasrarn chakra.png" alt="" fill sizes="230px"/></div>}
 <div className="eyebrow">Mokchya Run Club · Kathmandu</div><h1>{title}</h1>{children}
 </main><Footer/></>;
}
