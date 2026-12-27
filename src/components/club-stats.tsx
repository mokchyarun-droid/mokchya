import {StatCounter} from "./stat-counter";

export function ClubStats({members,distance}:{members:number;distance:number;sample:boolean}){
 return <section className="club-summary" aria-label="Club statistics">
 <div className="club-summary-inner">
 <div className="summary-heading"><span className="eyebrow">Mokchya Run Club</span><h2>Our movement in numbers</h2></div>
 <div className="summary-stats">
 <StatCounter value={members} label="Club members"/>
 <StatCounter value={distance} suffix=" km" label="Total distance run"/>
 </div>
 </div></section>
}
