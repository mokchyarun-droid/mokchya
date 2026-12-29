import Link from "next/link";
import Image from "next/image";
import {Page} from "@/components/page";
import {AboutSlider} from "@/components/about-slider";
import {getAboutMedia} from "@/lib/community-repository";

export const dynamic="force-dynamic";
export default async function About(){
 const media=await getAboutMedia();
 return <Page title="ABOUT MOKCHYA" photo>
 <div className="about-story">
 <section className="about-hero" aria-labelledby="our-story">
  <div className="about-hero-art" aria-hidden="true"><Image src="/images/Chakras/Sahasrarn chakra.png" alt="" fill sizes="(max-width: 700px) 80vw, 480px"/></div>
  <div className="about-hero-copy">
   <p className="lead">Every person. Every pace. One community.</p>
   <div className="about-intro"><h2 id="our-story">Our story</h2><p>At Mokchya, running connects body, mind and spirit. Through chakra runs and yogic movement, we welcome every pace to find freedom, confidence and inner peace. Together, we aim to support spiritual communities.</p></div>
  </div>
 </section>
 <AboutSlider items={media}/>
 <div className="about-values"><article><h2>Movement for everyone</h2><p>First run or familiar route, there is room for you. Walk, jog or run at a pace that feels right.</p></article><article><h2>Community first</h2><p>We value showing up for one another, sharing the route and making new runners feel welcome.</p></article><article><h2>Rooted in Nepal</h2><p>Our runs connect us to the neighborhoods, landscapes and people around us.</p></article></div>
 <div className="about-next"><h2>Come run with us</h2><p>Explore a community run or become a member to introduce yourself.</p><div><Link className="cta" href="/runs">Explore events →</Link><Link className="text-link" href="/join">Become a member →</Link></div></div>
 </div></Page>
}
