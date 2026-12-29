"use client";
import {useEffect,useRef,useState} from "react";
import type {AboutMedia} from "@/lib/community-repository";

export function AboutSlider({items}:{items:AboutMedia[]}){
 const [selected,setSelected]=useState<number|null>(null);
 const strip=useRef<HTMLDivElement>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const isOpen=selected!==null;
 const item=selected===null?null:items[selected];
 useEffect(()=>{
  const el=dialog.current;
  if(!el)return;
  if(isOpen&&!el.open)el.showModal();
  if(!isOpen&&el.open)el.close();
 },[isOpen]);
 function move(delta:number){
  setSelected(i=>i===null?null:(i+delta+items.length)%items.length);
 }
 function focusThumbnail(index:number){
  const button=strip.current?.querySelectorAll<HTMLButtonElement>("button")[index];
  button?.focus();
  button?.scrollIntoView({block:"nearest",inline:"nearest"});
 }
 function scrollStrip(direction:number){
  const el=strip.current;
  if(el)el.scrollBy({left:direction*el.clientWidth*.8,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
 }
 if(!items.length)return null;
 return <section className="about-gallery" aria-label="Mokchya community gallery">
  <h2>Our community in motion</h2>
  <div className="gallery-strip" ref={strip} onKeyDown={e=>{
   if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
   const buttons=Array.from(e.currentTarget.querySelectorAll("button"));
   const index=buttons.indexOf(document.activeElement as HTMLButtonElement);
   if(index<0)return;
   e.preventDefault();focusThumbnail((index+(e.key==="ArrowRight"?1:-1)+items.length)%items.length);
  }}>
   {items.map((media,i)=><button className="gallery-thumb" key={media.id} type="button"
    aria-label={`Open ${media.media_type==="video"?"video":"picture"} ${i+1}${media.caption?": "+media.caption:""}`}
    onClick={()=>setSelected(i)}>
    {media.media_type==="video"?<><video src={media.url} preload="metadata" muted playsInline aria-hidden="true"/><span className="gallery-play" aria-hidden="true">▶</span></>:
     <img src={media.url} alt="" loading="lazy"/>}
   </button>)}
  </div>
  {items.length>1&&<div className="gallery-controls">
   <button type="button" onClick={()=>scrollStrip(-1)} aria-label="Scroll gallery left">←</button>
   <button type="button" onClick={()=>scrollStrip(1)} aria-label="Scroll gallery right">→</button>
  </div>}
  <dialog ref={dialog} className="gallery-dialog" aria-label="Expanded community media"
   onClose={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget)setSelected(null)}}
   onKeyDown={e=>{
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowRight"?1:-1)}
   }}>
   {item&&<div className="gallery-viewer">
    <button type="button" className="gallery-close" autoFocus onClick={()=>setSelected(null)} aria-label="Close viewer">×</button>
    <div className="gallery-full-media" key={item.id}>
     {item.media_type==="video"?<video src={item.url} controls autoPlay playsInline/>:<img src={item.url} alt={item.caption||"Mokchya community"}/>}
    </div>
    {item.caption&&<p>{item.caption}</p>}
    {items.length>1&&<div className="gallery-controls">
     <button type="button" onClick={()=>move(-1)} aria-label="Previous media">←</button>
     <span aria-live="polite">{(selected??0)+1} / {items.length}</span>
     <button type="button" onClick={()=>move(1)} aria-label="Next media">→</button>
    </div>}
   </div>}
  </dialog>
 </section>;
}
