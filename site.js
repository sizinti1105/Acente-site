(() => {
  "use strict";
  const $=(selector,root=document)=>root.querySelector(selector);
  const normalize=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");
  const nav=$("#nav"), mobile=$(".mobile-toggle"), search=$("#search-panel"), searchButton=$(".search-toggle"), q=$("#q"), results=$("#search-results");
  function toggleMenu(open){
    nav?.classList.toggle("open",open);
    mobile?.setAttribute("aria-expanded",String(open));
    mobile?.setAttribute("aria-label",open?"Close navigation":"Open navigation");
  }
  function toggleSearch(open){
    if (!search) return;
    search.hidden=!open;
    searchButton?.setAttribute("aria-expanded",String(open));
    if(open){toggleMenu(false);renderSearch();q?.focus();}
  }
  function renderSearch(){
    if(!results||!q)return;
    const tokens=normalize(q.value.trim()).split(/\s+/).filter(Boolean);
    const items=(window.NAVIO_SEARCH||[]).filter(x=>tokens.every(term=>normalize(x.title+" "+x.keywords+" "+x.type).includes(term)));
    results.replaceChildren();
    if(!items.length){let p=document.createElement("p");p.textContent="No results. Try another destination or landmark.";results.appendChild(p);return;}
    for(const item of items){
      const link=document.createElement("a");link.href=item.url;
      const box=document.createElement("span");box.textContent=item.title;
      const small=document.createElement("small");small.textContent=item.type;box.appendChild(small);
      const arrow=document.createElement("span");arrow.textContent="→";arrow.setAttribute("aria-hidden","true");
      link.append(box,arrow);results.appendChild(link);
    }
  }
  mobile?.addEventListener("click",()=>{toggleSearch(false);toggleMenu(mobile.getAttribute("aria-expanded")!=="true");});
  searchButton?.addEventListener("click",()=>toggleSearch(search.hidden));
  q?.addEventListener("input",renderSearch);
  q?.addEventListener("keydown",e=>{if(e.key==="Enter"){const first=$("a",results);if(first){e.preventDefault();window.location.assign(first.href);}}});
  document.addEventListener("click",e=>{if(!e.target.closest(".site-header")){toggleMenu(false);toggleSearch(false);}if(e.target.closest(".nav a,.search-results a")){toggleMenu(false);toggleSearch(false);}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){toggleMenu(false);toggleSearch(false);}});
  const dlg=$("#image-dialog"),pic=$("#dialog-image"),caption=$("#dialog-caption"),title=$("#dialog-title");
  let opener=null;
  function closeImage(){if(dlg&&dlg.open)dlg.close();}
  document.addEventListener("click",e=>{
    const link=e.target.closest("a[data-view-image]");
    if(!link||!dlg||typeof dlg.showModal!=="function"||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();opener=link;
    title.textContent=link.dataset.title||"Photograph";
    pic.src=link.getAttribute("href");pic.alt=link.dataset.title||"Photograph";
    caption.textContent=link.dataset.caption||"";
    dlg.classList.toggle("zoom-map",link.hasAttribute("data-map"));
    dlg.showModal();$(".dialog-image-wrap")?.scrollTo(0,0);
  });
  $(".dialog-close")?.addEventListener("click",closeImage);
  dlg?.addEventListener("close",()=>opener?.focus());
  dlg?.addEventListener("click",e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeImage();}});
  // Preserve the old website’s bookmarkable hash links.
  function legacy(){
    const name=location.hash.slice(1);
    if(name.startsWith("city-")){
      const target=(window.NAVIO_LEGACY||{})[name.slice(5)];
      if(target)location.replace(target);
    }else if(name==="programs"&&$("#journeys"))location.replace("#journeys");
    else if(name==="services"&&$("#private-travel"))location.replace("#private-travel");
  }
  window.addEventListener("hashchange",legacy);
  legacy();
})();
