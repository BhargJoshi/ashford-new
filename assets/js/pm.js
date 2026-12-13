/* Ashford — shared pathway popup (used by the Home cards) and the "Why Ashford vs a course" comparison. */
(function(w){"use strict";const A=w.Ashford=w.Ashford||{};
const $=s=>document.querySelector(s);
A.PMV=[
 /* Readers: knowledge sorted into priority */
 {svg:'<svg viewBox="0 0 320 250" focusable="false"><g class="bars">'+[[220,1],[185,.62],[150,.5],[112,.4],[74,.3]].map((b,k)=>`<g class="bar" data-w="${b[0]}"><rect x="48" y="${26+k*44}" width="${b[0]}" height="20" rx="10" fill="currentColor" opacity="${b[1]}"/></g>`).join('')+'</g>'+[0,1,2,3,4].map(k=>`<circle class="dot" cx="26" cy="${36+k*44}" r="${k?3.4:5}" opacity="${k?.5:1}"/>`).join('')+'<path class="ln soft dash" d="M26 36V212"/></svg>',
  play(root){const g=[...root.querySelectorAll(".bar rect")],W=g.map(r=>+r.getAttribute("width")),J=[W[3],W[0],W[4],W[2],W[1]];
   gsap.fromTo(g,{attr:{width:k=>J[k]}},{attr:{width:k=>W[k]},duration:1.2,ease:"power3.inOut",stagger:.08,delay:.5});}},
 /* Operators: analysis walked down a staircase to execution */
 {svg:'<svg viewBox="0 0 320 250" focusable="false"><path class="ln soft dash" d="M16 226H304"/><path class="ln dr" pathLength="1" d="M44 190H110V140H176V90H242V40"/>'+[[44,190],[110,190],[176,140],[242,90]].map((n,k)=>`<g class="nd"><circle class="rg" cx="${n[0]}" cy="${n[1]}" r="13"/><circle class="in dot" cx="${n[0]}" cy="${n[1]}" r="6"/></g>`).join('')+'<g class="tgt"><circle class="rg faint" cx="272" cy="40" r="26"/><circle class="rg" cx="272" cy="40" r="13"/><circle class="dot" cx="272" cy="40" r="4.4"/></g><path class="ln dr2" pathLength="1" d="M242 90V40H260"/></svg>',
  play(root){const dr=root.querySelectorAll(".dr,.dr2"),nd=root.querySelectorAll(".nd .in"),tg=root.querySelector(".tgt");
   const t=gsap.timeline({delay:.4});t.fromTo(dr,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.8,ease:"power2.inOut",stagger:.25});
   t.fromTo(nd,{scale:0,transformOrigin:"50% 50%"},{scale:1,transformOrigin:"50% 50%",duration:.4,stagger:.4,ease:"back.out(2)"},0.1);
   t.fromTo(tg,{scale:.6,opacity:0,transformOrigin:"272px 40px"},{scale:1,opacity:1,duration:.6,ease:"back.out(2)"},1.5);}},
 /* Thinkers: capital allocated across a cycle */
 {svg:'<svg viewBox="0 0 320 250" focusable="false"><g transform="rotate(-90 160 110)">'+[[38,0,1],[26,41,.7],[20,70,.45],[13,93,.25]].map(s=>`<circle class="seg" data-l="${s[0]}" cx="160" cy="110" r="70" fill="none" stroke="currentColor" stroke-width="22" pathLength="100" stroke-dasharray="${s[0]} ${100-s[0]}" stroke-dashoffset="${-s[1]}" opacity="${s[2]}"/>`).join('')+'</g><circle class="rg faint" cx="160" cy="110" r="44"/><circle class="dot cd" cx="160" cy="110" r="6"/><path class="ln soft dash wv" pathLength="1" d="M16 220C56 190 86 244 130 218S202 192 240 220 292 232 304 210"/></svg>',
  play(root){const sg=root.querySelectorAll(".seg"),wv=root.querySelector(".wv"),cd=root.querySelector(".cd");
   const t=gsap.timeline({delay:.4});sg.forEach((e,k)=>{const l=+e.dataset.l;t.fromTo(e,{strokeDasharray:"0 100"},{strokeDasharray:l+" "+(100-l),duration:.8,ease:"power3.out"},k*.35)});
   t.fromTo(wv,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.4,ease:"power2.out"},.3);
   gsap.fromTo(cd,{scale:.4,transformOrigin:"160px 110px"},{scale:1,duration:2.4,ease:"sine.inOut",yoyo:true,repeat:-1,transformOrigin:"160px 110px"});}}
];
A.PMD=[
 {k:"readers",name:"Market Readers",tag:"Learn to read the market on your own.",who:"You know the terms, but they do not join up when you open a chart. We check this with a short set of questions.",problems:["Ideas that do not connect","Too much information","Depending on indicators"],builds:["Knowledge in the right order","Know what matters most","Your own view of the chart"],incl:["Live classes","Guided practice","Simple notes","Checks","Feedback"],ins:"You read charts yourself, without waiting for other people\u2019s opinions."},
 {k:"operators",name:"Market Operators",tag:"Learn to take the trade without freezing.",who:"You understand the market, but your hand stops when real money is at stake. We check this with a short set of questions.",problems:["Freezing and second-guessing","Missed entries","Risk that changes every trade"],builds:["Turn analysis into a decision","Risk fixed before you enter","Calm when you are unsure"],incl:["Daily live trading","Real-time practice","Risk guidance","Trade reviews"],ins:"You follow your plan, with risk fixed before you enter."},
 {k:"thinkers",name:"Capital Thinkers",tag:"Learn to look after your money.",who:"You trade well enough, and now want to manage your whole money, not just single trades. This is our most advanced path. We check it with questions and a chat.",problems:["Trading a lot, lasting little","No view of the whole portfolio","Only looking at the last few trades"],builds:["When money flows in and out","Think about your whole portfolio","Never too much on one idea"],incl:["Group discussions","Market mood reports","Portfolio tools","Money reviews"],ins:"You spread your money with care, so it lasts."}
];
A.VS=[["Where you start","Same lessons for everyone.","A few questions put you on the right pathway."],["How it runs","Recorded videos, watched alone.","Live sessions with guided practice."],["Practice","Theory first. Practice is left to you.","You plan the trade and fix your risk before every entry."],["Feedback","Ends when the video ends.","Every trade reviewed in writing, so you see what to fix."],["What it promises","Tips, screenshots, big results.","No tips and no guarantees. Just a way to decide."]];
A.vsHTML=function(){return '<section class="vsc" aria-label="Why Ashford versus a course"><h3>Why Ashford, not a course</h3><div class="vsc__h" aria-hidden="true"><span></span><span>A typical course</span><span>Ashford</span></div><ul>'+A.VS.map(r=>'<li><b>'+r[0]+'</b><span><i class="vsc__l">A course</i>'+r[1]+'</span><span class="a"><i class="vsc__l">Ashford</i>'+r[2]+'</span></li>').join('')+'</ul></section>'};
const li=a=>a.map(x=>'<li>'+x+'</li>').join('');
let pm,body,vis,from=null;
function build(){if(pm)return;pm=document.createElement("dialog");pm.className="pmx";pm.id="pmx";pm.setAttribute("aria-labelledby","pmx-t");pm.setAttribute("data-lenis-prevent","");
 pm.innerHTML='<button class="pmx__x" type="button" aria-label="Close">×</button><div class="pmx__in" data-lenis-prevent><aside class="pmx__vis" aria-hidden="true"></aside><div class="pmx__body"></div></div>';
 document.body.appendChild(pm);body=pm.querySelector(".pmx__body");vis=pm.querySelector(".pmx__vis");
 pm.querySelector(".pmx__x").addEventListener("click",close);pm.addEventListener("click",e=>{if(e.target===pm)close()});
 pm.addEventListener("close",()=>{document.documentElement.classList.remove("pm-open");if(w.lenis)w.lenis.start();w.gsap&&gsap.killTweensOf(vis.querySelectorAll("*"));if(from)from.focus({preventScroll:true})})}
function close(){if(pm&&pm.open)pm.close()}
A.openPathway=function(i,src){build();const d=A.PMD[i];if(!d||!pm.showModal)return false;from=src||null;
 vis.innerHTML=A.PMV[i].svg+'<p class="ins">'+d.ins+'</p>';
 body.innerHTML='<h2 id="pmx-t">'+d.name+'</h2><p class="pmx__tg">'+d.tag+'</p><p class="pmx__who"><b>Who it is for</b>'+d.who+'</p><div class="pmx__cols"><div><h3>Problems</h3><ul>'+li(d.problems)+'</ul></div><div class="b"><h3>Builds</h3><ul>'+li(d.builds)+'</ul></div></div><div class="pmx__inc"><h3>Included</h3><ul class="pmx__tags">'+li(d.incl)+'</ul></div>'+A.vsHTML()+'<div class="pmx__cta"><a class="btn" href="begin.html?pathway='+d.k+'#assessment">Take a look inside →</a><a class="btn o" href="pathways.html#'+d.k+'">Read the full pathway</a></div>';
 body.scrollTop=0;pm.querySelector(".pmx__in").scrollTop=0;pm.showModal();document.documentElement.classList.add("pm-open");if(w.lenis)w.lenis.stop();
 if(w.gsap&&!matchMedia("(prefers-reduced-motion:reduce)").matches){gsap.from(body.children,{y:24,opacity:0,stagger:.06,duration:.6,delay:.12,ease:"power3.out",clearProps:"transform,opacity"});A.PMV[i].play(vis)}
 return true};
})(window);
