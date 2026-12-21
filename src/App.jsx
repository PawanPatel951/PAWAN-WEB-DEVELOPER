import { useEffect } from 'react';
import { usePortfolio } from './cms/usePortfolio.js';
import { Navbar, Hero, Projects, Skills, About, Services, Experience, Certificates, Contact } from './components/Portfolio.jsx';
import Resume from './components/Resume.jsx';

export default function App({page='home'}) {
  const {data,isRemote}=usePortfolio();
  const hero=data.hero[0],contact=data.contact[0],about=data.about[0];
  useEffect(()=>{
    if(page==='resume'||window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let alive=true;
    import('aos').then(({default:AOS})=>{
      if(!alive)return;
      AOS.init({duration:650,offset:70,easing:'ease-out-cubic',once:true,mirror:false,disableMutationObserver:false});
      document.documentElement.classList.add('aos-ready');
      requestAnimationFrame(()=>AOS.refresh());
    }).catch(()=>{});
    return ()=>{alive=false;document.documentElement.classList.remove('aos-ready');};
  },[page]);
  if(page==='resume') return <Resume data={data} isRemote={isRemote}/>;
  if(page==='projects')return <><Navbar name={hero.name} secondary/><main><Projects items={data.projects} all/></main><footer className="footer shell"><a href="/">Back to portfolio</a><p>Designed &amp; built by {hero.name}.</p><a href="#work">Back to top</a></footer></>;
  return <><a className="skip-link" href="#about">Skip to content</a><Navbar name={hero.name}/><main><Hero hero={hero} contact={contact} about={about}/><About data={about} hero={hero} projects={data.projects} groups={data.skills} certificates={data.certificates} expertise={data.expertise}/><Services items={data.services}/><Projects items={data.projects}/><Experience resume={data.resume[0]} education={data.education} hero={hero}/><Skills groups={data.skills}/><Certificates certificates={data.certificates}/><Contact contact={contact} hero={hero}/></main></>;
}
