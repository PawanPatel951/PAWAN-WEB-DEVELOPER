import { useEffect, useState } from "react";
import asset0 from "../assets/digital-marketing.png";
import asset1 from "../assets/first_dashboard.png";
import asset2 from "../assets/gen-AI.png";
import asset3 from "../assets/internships-netgram.png";
import asset4 from "../assets/netgram-1.png";
import asset5 from "../assets/netgram-travels-1.png";
import asset6 from "../assets/pawanp.jpeg";
import asset7 from "../assets/python.png";
import asset8 from "../assets/villa-1.png";
import asset9 from "../assets/vraj1.png";
const assets = { "asset:digital-marketing.png": asset0, "asset:first_dashboard.png": asset1, "asset:gen-AI.png": asset2, "asset:internships-netgram.png": asset3, "asset:netgram-1.png": asset4, "asset:netgram-travels-1.png": asset5, "asset:pawanp.jpeg": asset6, "asset:python.png": asset7, "asset:villa-1.png": asset8, "asset:vraj1.png": asset9 };
const endpoint = import.meta.env.VITE_SHEETS_URL || (import.meta.env.PROD ? "/.netlify/functions/portfolio" : "/api/portfolio");
function resolveAsset(value) { return assets[value] || value; }
function normalize(data) {
  for (const key of ["projects", "certificates"]) if (Array.isArray(data[key])) data[key] = data[key].map(item => ({ ...item, image: resolveAsset(item.image) }));
  if (data.hero?.[0]) data.hero[0].portrait = resolveAsset(data.hero[0].portrait);
  return data;
}
export function usePortfolio() {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!endpoint) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error(`CMS HTTP ${response.status}`);
        const result = await response.json();
        if (!result.success || !result.data) throw new Error("Invalid CMS response");
        setData(normalize(result.data));
      } catch (error) { if (error.name !== "AbortError") console.warn("Portfolio CMS: using last available content", error); }
    }
    load();
    const interval = setInterval(load, 60000);
    return () => { controller.abort(); clearInterval(interval); };
  }, []);
  return data;
}
