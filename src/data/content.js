import snapshot from './portfolio.json';

export const DEFAULT_CONTENT = Object.fromEntries(Object.entries(snapshot).map(([key,rows])=>[key,rows.filter(row=>row._enabled!==false)]));
export const images = {
  'pawan patel.png': 'portrait.webp', 'pawanp.jpeg': 'portrait.webp',
  'pawan.jpeg': 'portrait-casual.webp', 'logo.png': 'logo.webp',
  'vraj1.png': 'vraj-store.webp', 'vraj2.png': 'vraj-categories.webp', 'vraj3.png': 'vraj-products.webp',
  'first_dashboard.png': 'dashboard.webp', 'second_dashboard.png': 'dashboard.webp', 'third_dashboard.png': 'dashboard.webp',
  'villa-1.png': 'villa.webp', 'villa-2.png': 'villa.webp', 'villa-3.png': 'villa.webp',
  'netgram-travels-1.png': 'travel.webp', 'netgram-travels-2.png': 'travel.webp', 'netgram-travels-3.png': 'travel.webp',
  'netgram-1.png': 'netcart.webp', 'netgram-2.png': 'netcart.webp', 'netgram-3.png': 'netcart.webp',
  'internships-netgram.png': 'internship.webp', 'gen-AI.png': 'generative-ai.webp', 'python.png': 'python.webp', 'digital-marketing.png': 'digital-marketing.webp'
};
export function imageUrl(value) {
  if (typeof value !== 'string') return '';

  value = value.trim();

  if (value.startsWith('asset:')) {
    const file = images[value.slice(6)];
    return file ? '/images/' + file : '';
  }

  if (/^\/images\/[\w.-]+$/.test(value)) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== 'https:') return '';

    if (url.hostname === 'drive.google.com') {
      const id =
        url.searchParams.get('id') ||
        url.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/)?.[1];

      const rk = url.searchParams.get('resourcekey');

      if (id && /^[A-Za-z0-9_-]{10,100}$/.test(id)) {
        return '/api/resume-image?id=' +
          encodeURIComponent(id) +
          (rk ? '&resourcekey=' + encodeURIComponent(rk) : '');
      }
    }

    return url.href;
  } catch {
    return '';
  }
}
export function safeLink(value) {
  return typeof value === 'string' && /^https:\/\/[^\s]+$/i.test(value) ? value : undefined;
}
export const projectDetails = {
  'vraj-creation': {category:'Full stack', type:'E-commerce · MERN', description:'A handcrafted home décor storefront with product categories, shopping cart, checkout and order management.', gallery:['asset:vraj2.png','asset:vraj3.png']},
  'vraj-creation-dashboard': {category:'Full stack', type:'Business dashboard · MERN', description:'An admin interface for inventory, product management, billing and business operations.'},
  'villa-website': {category:'Frontend', type:'Real estate · Website', description:'A responsive real estate landing and property showcase.'},
  'netgram-travels': {category:'Frontend', type:'Travel · Website', description:'A visual travel website with destination and package information.'},
  'ecommerce-website': {category:'Frontend', type:'E-commerce · UI', description:'An online shopping interface with product browsing and cart functionality.'}
};
export function projectInfo(project) {
  const details={category:project.tech?.some(t=>/node|mongo|express/i.test(t))?'Full stack':'Frontend',type:'Web application',description:'',...projectDetails[project.id]};
  return {...details,...project,category:project.category||details.category,type:project.type||details.type,description:project.description||details.description};
}
export function mergeContent(remote) {
  if (!remote || typeof remote !== 'object') return DEFAULT_CONTENT;
  const next = {...DEFAULT_CONTENT};
  for (const key of Object.keys(DEFAULT_CONTENT)) {
    const entries = remote[key];
    if (!Array.isArray(entries)) continue;
    if (['hero','about','contact','resume'].includes(key)) {
      if(entries[0] && typeof entries[0] === 'object') next[key] = [{...DEFAULT_CONTENT[key][0], ...entries[0]}];
    } else if (entries.every(item=>item && typeof item === 'object' && !Array.isArray(item))) next[key] = entries;
  }
  return next;
}
export const resumeTemplates=[
  {id:'modern',name:'Modern',color:'#51368b',sidebar:true},
  {id:'professional',name:'Professional',color:'#174867',sidebar:true},
  {id:'minimal',name:'Minimal',color:'#416a45',sidebar:false},
  {id:'creative',name:'Creative',color:'#b95d24',sidebar:false},
  {id:'executive',name:'Executive',color:'#176c67',sidebar:true}
];
const defaultSkills=data=>data.skills.filter(g=>g._enabled!==false&&['frontend','backend','database','tools'].includes(g.id)).map(g=>({title:g.title.replace(' Development','').replace(' Management',''),names:[...(g.id==='frontend'&&!g.skills.some(s=>/javascript/i.test(s.name))?['JavaScript']:[]),...g.skills.map(s=>s.name)].slice(0,8)}));
export function builderDefaults(data,modern=false){
  const hero=data.hero[0],c=data.contact[0];
  return {template:modern?'modern':'minimal',color:modern?'#51368b':'#416a45',font:'sans',pageSize:'a4',textSize:100,
    personal:{name:hero.name||'',role:hero.role||'',email:c.email||'',phone:c.phone||'',location:c.location||'',github:c.github||'',linkedin:c.linkedin||'',photo:hero.portrait||''},
    skills:defaultSkills(data),education:data.education.filter(e=>e._enabled!==false).map(({title,year,institute})=>({title,year,institute})),
    certificates:data.certificates.filter(c=>c._enabled!==false).map(({title,issuer,year})=>({title,issuer,year})),
    extraExperience:[],extras:''};
}
export function resumeModel(data){
  const hero=data.hero[0],resume=data.resume[0],base=builderDefaults(data),builder=resume.builder||base;
  const style={...base,...builder,personal:{...base.personal,...builder.personal}};
  const personal=style.personal,selected=new Set((resume.projectIds||[]).map(String));
  const first={title:resume.experienceTitle,company:resume.experienceCompany,duration:resume.experienceDuration,details:resume.experienceDetails};
  const experiences=[first,...(style.extraExperience||[])].filter(e=>e.title||e.company||e.details);
  return {name:personal.name||hero.name,role:personal.role||hero.role,
    contact:{...data.contact[0],email:personal.email,phone:personal.phone,location:personal.location,github:personal.github,linkedin:personal.linkedin},
    summary:resume.summary,experience:first,experiences,skills:style.skills||[],projects:data.projects.filter(p=>p._enabled!==false&&selected.has(String(p.id))).map(projectInfo),
    education:style.education||[],certificates:style.certificates||[],extras:style.extras||'',showPhoto:resume.showPhoto,photo:imageUrl(personal.photo),
    style:{template:style.template,color:style.color,font:style.font,pageSize:style.pageSize,textSize:style.textSize}};
}
