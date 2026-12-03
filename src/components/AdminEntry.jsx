import { FiArrowUpRight, FiLock, FiArrowLeft } from 'react-icons/fi';

export default function AdminEntry() {
  const configured = import.meta.env.VITE_ADMIN_URL?.trim() || '';
  const valid = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(configured);
  const dashboard = valid ? `${configured}?admin=1` : '';
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-5 py-12 text-slate-900">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <span className="mb-6 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><FiLock size={24}/></span>
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">Pawan / Private Admin</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Portfolio CMS</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Manage projects, skills, certificates and website content. Sign in with your authorized Google account.</p>
        {valid ? <a href={dashboard} className="mt-7 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold !text-white hover:bg-blue-700">Open secure dashboard <FiArrowUpRight/></a> : <p role="status" className="mt-7 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">Admin URL is not configured. Set VITE_ADMIN_URL and restart or redeploy the website.</p>}
        <a href="/" className="mt-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"><FiArrowLeft/> Back to portfolio</a>
      </section>
    </main>
  );
}
