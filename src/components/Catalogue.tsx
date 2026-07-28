"use client";
import {useMemo,useState} from "react"; import {useSearchParams} from "next/navigation"; import {ProductCard} from "./ProductCard";
export function Catalogue({products,categories}:{products:any[],categories:any[]}){
 const params=useSearchParams(); const [search,setSearch]=useState(params.get("search")||""); const [cat,setCat]=useState(params.get("category")||"all"); const [shown,setShown]=useState(24);
 const results=useMemo(()=>products.filter(p=>(cat==="all"||p.categoryId===cat)&&p.searchableText.includes(search.toLowerCase())),[products,cat,search]);
 return <><div className="filters"><label><span>Search catalogue</span><input value={search} onChange={e=>{setSearch(e.target.value);setShown(24)}} placeholder="Try honey, 500 ml, pump…"/></label><label><span>Product group</span><select value={cat} onChange={e=>{setCat(e.target.value);setShown(24)}}><option value="all">All 12 groups</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label></div><p className="result-count" aria-live="polite">{results.length} product families found</p><div className="product-grid">{results.slice(0,shown).map((p,index)=><ProductCard key={p.id} product={p} index={index}/>)}</div>{shown<results.length&&<button className="button load" onClick={()=>setShown(s=>s+24)}>Load more products</button>}</>
}
