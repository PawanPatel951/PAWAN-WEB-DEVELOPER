import { useEffect, useState } from 'react';
import { DEFAULT_CONTENT, mergeContent } from '../data/content.js';

// Static content is shown instantly. CMS is optional, and never blocks first paint.
const cmsEnabled = import.meta.env.VITE_CMS_ENABLED === 'true' || !!import.meta.env.VITE_SHEETS_URL;
const endpoint = import.meta.env.VITE_SHEETS_URL || (import.meta.env.DEV ? '/api/portfolio' : '/.netlify/functions/portfolio');
export function usePortfolio() {
  const [data,setData] = useState(DEFAULT_CONTENT);
  const [isRemote,setRemote] = useState(false);
  useEffect(()=>{
    if (!cmsEnabled) return;
    const controller = new AbortController();
    let running = false;
    async function load(){
      if(running || controller.signal.aborted) return;
      running=true;
      try{
        const response=await fetch(endpoint,{signal:controller.signal,headers:{Accept:'application/json'}});
        if(!response.ok) return;
        const result=await response.json();
        if(result.success && result.data && !controller.signal.aborted){setData(mergeContent(result.data));setRemote(true);}
      }catch{/* The local snapshot is the reliable fallback. */}
      finally{running=false;}
    }
    load();
    const timer=setInterval(load,120000);
    return ()=>{controller.abort();clearInterval(timer);};
  },[]);
  return {data,isRemote};
}
