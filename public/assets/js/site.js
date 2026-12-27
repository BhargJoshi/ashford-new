/* Ashford Capital — shared scroll visuals for the main pages.
   Ashford.chain(list, opts)  rows reveal one by one as you scroll; a curved arrow links each row to the next.
   Ashford.hops(box, items)   a dotted path hops across items (steps, cards), with a sitting and a running figure.
   Both measure the real layout, so they follow any screen size, and both rebuild on resize. */
(function(){
  var NS="http://www.w3.org/2000/svg",RM=matchMedia("(prefers-reduced-motion:reduce)").matches,jobs=[];
  function mk(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
  function rel(r,b){return{x:r.right-b.left,y:r.top+r.height/2-b.top,l:r.left-b.left,t:r.top-b.top,w:r.width,h:r.height}}
  function textBox(el){var r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect()}
  function kill(st){if(st.tl){if(st.tl.scrollTrigger)st.tl.scrollTrigger.kill();st.tl.kill();st.tl=null}}
  function ready(){return window.gsap&&window.ScrollTrigger&&!RM}

  /* ---- chain: rows + curved arrows ------------------------------------------------ */
  function chain(list,o){
    o=o||{};var st={tl:null};
    st.build=function(){
      kill(st);var rows=[].filter.call(list.children,function(c){return c.tagName==="LI"});
      list.style.position="relative";
      var old=list.querySelector(":scope>svg.chn");if(old)old.remove();
      if(window.gsap)gsap.set(rows,{clearProps:"opacity,transform"});
      var svg=mk("svg",{"class":"chn","aria-hidden":"true",focusable:"false"});list.appendChild(svg);
      var b=list.getBoundingClientRect(),W=b.width,H=b.height;svg.setAttribute("viewBox","0 0 "+W+" "+H);
      var pts=rows.map(function(li){var el=li.querySelector(o.end||"h3");return rel(textBox(el),b)});
      var mx=Math.max.apply(null,pts.map(function(p){return p.x})),ps=[],hs=[];
      for(var i=0;i<pts.length-1;i++){
        var a=pts[i],t=pts[i+1],bx=Math.min(W-4,mx+Math.max(30,W*.04));
        var p=mk("path",{d:"M"+(a.x+12)+" "+a.y+" C"+bx+" "+a.y+" "+bx+" "+t.y+" "+(t.x+10)+" "+t.y,pathLength:1});
        p.style.strokeDasharray=1;p.style.strokeDashoffset=ready()?1:0;
        var h=mk("path",{d:"M"+(t.x+17)+" "+(t.y-5)+" L"+(t.x+10)+" "+t.y+" L"+(t.x+17)+" "+(t.y+5)});
        if(ready())h.style.opacity=0;svg.appendChild(p);svg.appendChild(h);ps.push(p);hs.push(h)}
      if(!ready())return;
      st.tl=gsap.timeline({scrollTrigger:{trigger:list,start:"top 80%",end:"bottom 62%",scrub:.6}});
      rows.forEach(function(li,i){
        st.tl.fromTo(li,{opacity:0,y:28},{opacity:1,y:0,duration:1,ease:"power2.out"},i*1.5);
        if(ps[i])st.tl.to(ps[i],{strokeDashoffset:0,duration:1,ease:"none"},i*1.5+.6).to(hs[i],{opacity:.85,duration:.15},i*1.5+1.5)});
    };
    st.sig=function(){return [list.offsetWidth,list.offsetHeight].concat([].map.call(list.querySelectorAll(":scope>li "+(o.end||"h3")),function(el){return Math.round(textBox(el).width)})).join()};
    st.build();st.last=st.sig();jobs.push(st);return st;
  }

  /* ---- figures (flat pictograms, feet on the baseline at x,y) ------------------------- */
  function fig(g,type,x,y,s){
    var w=mk("g",{transform:"translate("+(x-(type==="sit"?30:541)*s)+" "+(y-(type==="sit"?114:112)*s)+") scale("+s+")","class":"fig-"+type});
    if(type==="sit"){w.appendChild(mk("circle",{cx:30,cy:62,r:8,fill:"currentColor"}));
      w.appendChild(mk("path",{d:"M31 74 L28 96 L52 100 M28 96 L22 114 M40 84 L50 90",fill:"none",stroke:"currentColor","stroke-width":7,"stroke-linecap":"round","stroke-linejoin":"round"}))}
    else{w.appendChild(mk("circle",{cx:540,cy:46,r:8,fill:"var(--m)"}));
      w.appendChild(mk("path",{d:"M541 58 L546 82 L560 96 M546 82 L534 100 L526 112 M541 62 L556 70 L566 62 M541 62 L526 70 L522 80",fill:"none",stroke:"var(--m)","stroke-width":7,"stroke-linecap":"round","stroke-linejoin":"round"}))}
    g.appendChild(w);return w}

  /* ---- hops: a dotted path over a row of items, ending in a runner ---------------------- */
  function hops(box,items,o){
    o=o||{};var st={tl:null};
    st.build=function(){
      kill(st);box.style.position="relative";var old=box.querySelector(":scope>svg.hop");if(old)old.remove();
      var list=typeof items==="function"?items():[].slice.call(box.querySelectorAll(items));
      var b=box.getBoundingClientRect(),W=b.width,H=b.height,uid="hp"+Math.random().toString(36).slice(2,7);
      var svg=mk("svg",{"class":"hop","aria-hidden":"true",focusable:"false",viewBox:"0 0 "+W+" "+H});box.appendChild(svg);
      var pts=list.map(function(el){return{x:el.offsetLeft+el.offsetWidth/2,y:el.offsetTop}});
      var lift=o.lift||34,d="M"+(pts[0].x+18)+" "+(pts[0].y-lift*.4);
      for(var i=0;i<pts.length-1;i++){var a=pts[i],c=pts[i+1],mid=(a.x+c.x)/2,top=Math.min(a.y,c.y)-lift-30;
        d+=(i?"":"")+" Q"+mid+" "+top+" "+c.x+" "+(c.y-lift*.4)}
      var last=pts[pts.length-1],sc=Math.max(.32,Math.min(.6,W/1500+.22));
      var defs=mk("defs",{}),mask=mk("mask",{id:uid,maskUnits:"userSpaceOnUse",x:0,y:-60,width:W,height:H+120}),mp=mk("path",{d:d,pathLength:1,fill:"none",stroke:"#fff","stroke-width":10,"stroke-linecap":"round"});
      mp.style.strokeDasharray=1;mp.style.strokeDashoffset=ready()?1:0;mask.appendChild(mp);defs.appendChild(mask);svg.appendChild(defs);
      svg.appendChild(mk("path",{d:d,fill:"none",stroke:"currentColor","stroke-width":1.6,"stroke-linecap":"round","stroke-dasharray":".1 7",mask:"url(#"+uid+")"}));
      if(W<700){if(ready()){st.tl=gsap.timeline({scrollTrigger:{trigger:box,start:"top 80%",end:"bottom 60%",scrub:.6}});st.tl.to(mp,{strokeDashoffset:0,duration:1,ease:"none"})}return}
      var sit=fig(svg,"sit",pts[0].x-Math.min(40,W*.05),pts[0].y-2,sc),run=fig(svg,"run",last.x+Math.min(30,W*.04),last.y-lift*.4+8,sc);
      if(!ready())return;gsap.set(run,{opacity:0});
      st.tl=gsap.timeline({scrollTrigger:{trigger:box,start:"top 75%",end:"bottom 55%",scrub:.6}});
      st.tl.to(mp,{strokeDashoffset:0,duration:1,ease:"none"},0).to(run,{opacity:1,duration:.12},.88);
    };
    st.sig=function(){var l=typeof items==="function"?items():[].slice.call(box.querySelectorAll(items));return [box.offsetWidth,box.offsetHeight].concat(l.map(function(el){return el.offsetLeft+":"+el.offsetTop+":"+el.offsetWidth})).join()};
    st.build();st.last=st.sig();jobs.push(st);return st;
  }

  /* reveal on scroll, but never hide something the visitor can already see (that reads as a flash) */
  function from(target,vars){var s=vars.scrollTrigger,t=s&&s.trigger;if(typeof t==="string")t=document.querySelector(t);
    if(t&&t.getBoundingClientRect().top<innerHeight){if(vars.onComplete)setTimeout(vars.onComplete,0);return null}
    return gsap.from(target,vars)}
  if(window.gsap&&window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true})}

  var t;function all(){jobs.forEach(function(j){var k=j.sig();if(k!==j.last){j.build();j.last=k}});if(window.ScrollTrigger)ScrollTrigger.refresh(true)}
  var lw=innerWidth;addEventListener("resize",function(){if(innerWidth===lw)return;lw=innerWidth;clearTimeout(t);t=setTimeout(all,200)});
  addEventListener("load",all);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(all);
  window.Ashford=window.Ashford||{};window.Ashford.chain=chain;window.Ashford.hops=hops;window.Ashford.from=from;window.Ashford.rebuild=all;
})();

/* 3D logo: on slow or data-saving connections, or when the reader asks for less motion, show a still picture instead */
(function(){
  var f=document.getElementById("logo3d");if(!f||f.tagName!=="IFRAME")return;
  var c=navigator.connection||{};
  if(matchMedia("(prefers-reduced-motion:reduce)").matches||c.saveData||/(^|-)2g$/.test(c.effectiveType||"")){
    var i=new Image();i.src="assets/img/logo-still.png";i.alt="";i.id="logo3d";i.setAttribute("aria-hidden","true");i.decoding="async";f.replaceWith(i)}
})();
