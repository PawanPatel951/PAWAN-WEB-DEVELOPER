import {resumeModel,resumeTemplates} from '../data/content.js';
import './resume-document.css';
const defaults={sans:'Arial, Helvetica, sans-serif',serif:'Georgia, Times New Roman, serif',mono:'Courier New, monospace'};
function Section({title,children}){return <section className="rd-section"><h2>{title}</h2>{children}</section>}
function TextEntries({items,detail,meta}){return items.map((e,i)=><div className="rd-entry" key={i}><div className="rd-entry-head"><h3>{e.title}</h3>{meta(e)&&<small>{meta(e)}</small>}</div>{detail(e)&&<p>{detail(e)}</p>}</div>)}
export function ResumeDocument({data}){
  const m=resumeModel(data),style=m.style,template=resumeTemplates.find(t=>t.id===style.template)||resumeTemplates[2];
  const contact=[m.contact.email,m.contact.phone,m.contact.location,m.contact.github?.replace(/^https?:\/\//,'').replace(/\/$/,''),m.contact.linkedin?.replace(/^https?:\/\//,'').replace(/\/$/,'')].filter(Boolean);
 const photo = m.showPhoto && m.photo ? (
  <img
    className="rd-photo"
    src={m.photo}
    alt={m.name}
    onError={(e) => {
      if (e.currentTarget.getAttribute('src') !== '/images/resume-photo.jpg') {
        e.currentTarget.src = '/images/resume-photo.jpg';
      }
    }}
  />
) : null;
  const identity=<div className="rd-identity"><h1>{m.name}</h1><p>{m.role}</p></div>;
  const contactBlock=<Section title="Contact"><div className="rd-contact">{contact.map((s,i)=><span key={i}>{s}</span>)}</div></Section>;
  const skills=m.skills.length>0&&<Section title="Skills">{m.skills.map((g,i)=><div className="rd-skill" key={i}><b>{g.title}</b><div>{g.names.map((skill,j)=><span key={j}>{skill}</span>)}</div></div>)}</Section>;
  const education=m.education.length>0&&<Section title="Education"><TextEntries items={m.education} detail={e=>e.institute} meta={e=>e.year}/></Section>;
  const main=<><Section title="Professional summary"><p>{m.summary}</p></Section>{m.experiences.length>0&&<Section title="Experience">{m.experiences.map((e,i)=><div className="rd-entry" key={i}><div className="rd-entry-head"><h3>{e.title}</h3><small>{e.duration}</small></div><b className="rd-company">{e.company}</b><p className="rd-multiline">{e.details}</p></div>)}</Section>}{m.projects.length>0&&<Section title="Projects">{m.projects.map(p=><div className="rd-entry" key={p.id}><h3>{p.title}</h3><p>{p.description}</p><div className="rd-tags">{p.tech?.slice(0,6).map(t=><span key={t}>{t}</span>)}</div></div>)}</Section>}</>;
  const end=<>{m.certificates.length>0&&<Section title="Certifications"><TextEntries items={m.certificates} detail={c=>c.issuer} meta={c=>c.year}/></Section>}{m.extras&&<Section title="Additional information"><p className="rd-multiline">{m.extras}</p></Section>}</>;
  return <article className={'resume-document rd-'+template.id+(template.sidebar?' rd-two-column':'')+' rd-'+style.pageSize} style={{'--resume-accent':style.color,'--resume-font':defaults[style.font]||defaults.sans,'--resume-size':style.textSize/100}}>
    {template.sidebar?<><aside className="rd-sidebar">{photo}{template.id==='executive'&&identity}{contactBlock}{skills}{education}</aside><div className="rd-main">{template.id!=='executive'&&identity}{main}{end}</div></>:<div className="rd-single"><header className="rd-header">{identity}{photo}</header>{contactBlock}{main}{skills}{education}{end}</div>}
  </article>
}
