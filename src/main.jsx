import { StrictMode, lazy, Suspense } from 'react';
import { createRoot,hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import 'aos/dist/aos.css';
import './index.css';

const pathname=window.location.pathname;
const admin=/^\/admin(?:\/dashboard)?\/?$/.test(pathname);
const page=/^\/resume\/?$/.test(pathname)?'resume':/^\/projects\/?$/.test(pathname)?'projects':'home';
const Admin=lazy(()=>import('./components/Admin.jsx'));
const root=document.getElementById('root');
const app=<StrictMode>{admin?<Suspense fallback={<p className="admin-loading">Loading editor…</p>}><Admin/></Suspense>:<App page={page}/>}</StrictMode>;
if(root.hasChildNodes()&&!admin&&root.dataset.page===page)hydrateRoot(root,app);
else createRoot(root).render(app);
