// Selectable-text PDF. Layout, theme, size and typography follow the saved/draft template.
// Each column flows onto additional pages instead of clipping long content.
import {jsPDF} from 'jspdf';
import {resumeModel,resumeTemplates} from '../data/content.js';
const ascii=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[^\x20-\x7E\n]/g,' ').trim();
export function createResumePdf(data,photoBase64=''){
  const m=resumeModel(data),s=m.style,template=resumeTemplates.find(t=>t.id===s.template)||resumeTemplates[2],two=template.sidebar;
  const doc=new jsPDF({unit:'mm',format:s.pageSize==='letter'?'letter':'a4',compress:true});
  const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),sideW=two?W*.30:0,accent=s.color||'#416a45',font={sans:'helvetica',serif:'times',mono:'courier'}[s.font]||'helvetica',scale=(s.textSize||100)/100;
  const sidebarColor=template.id==='professional'?'#142d41':accent,ink='#202633',muted='#647182';
  function decorate(page){doc.setPage(page);if(two){doc.setFillColor(sidebarColor);doc.rect(0,0,sideW,H,'F');if(template.id==='professional'){doc.setFillColor(accent);doc.rect(sideW-1.3,0,1.3,H,'F');}}else if(template.id==='creative'){doc.setFillColor(accent);doc.rect(0,0,W,3,'F');}if(template.id==='executive'){doc.setFillColor(accent);doc.rect(sideW,0,W-sideW,2,'F');}}
  decorate(1);
  function ensurePage(page){while(doc.getNumberOfPages()<page){doc.addPage();decorate(doc.getNumberOfPages());}doc.setPage(page);}
  function column(x,width,start,side=false){
    let page=1,y=start;
    const fg=side?'#ffffff':ink,heading=side?'#ffffff':accent;
    function space(h){if(y+h>H-12){page++;ensurePage(page);y=15;}else ensurePage(page);}
    function text(value,{size=10,bold=false,color=fg,after=1,maxWidth=width}={}){
      const valueText=ascii(value);if(!valueText)return;
      const pt=size*scale;doc.setFont(font,bold?'bold':'normal');doc.setFontSize(pt);doc.setTextColor(color);
      const lineHeight=pt*.43;
      for(const line of doc.splitTextToSize(valueText,maxWidth)){
        space(lineHeight);doc.setFont(font,bold?'bold':'normal');doc.setFontSize(pt);doc.setTextColor(color);doc.text(line,x,y);y+=lineHeight;
      }
      y+=after;
    }
    function section(name){space(13);y+=2.2;text(name,{size:10.8,bold:true,color:heading,after:.5});doc.setDrawColor(side?'#ffffff':accent);doc.setLineWidth(.17);doc.line(x,y,x+width,y);y+=4;}
    function photo(){if(!m.showPhoto||!photoBase64)return;space(30);try{doc.addImage(photoBase64,'JPEG',x+(width-25)/2,y-2,25,28);y+=30;}catch{}}
    function identity(){space(23);const inlinePhoto=!two&&m.showPhoto&&photoBase64;const startY=y;const maxWidth=inlinePhoto?width-31:width;text(m.name,{size:side?19:25,bold:true,color:heading,after:0,maxWidth});text(m.role,{size:12,bold:true,color:fg,after:2,maxWidth});if(inlinePhoto){try{doc.addImage(photoBase64,'JPEG',x+width-25,startY-5,25,28);y=Math.max(y,startY+24);}catch{}}}
    function contact(){section('Contact');const items=[m.contact.email,m.contact.phone,m.contact.location,m.contact.github,m.contact.linkedin].filter(Boolean).map(item=>item.replace(/^https?:\/\//,'').replace(/\/$/,''));if(side){for(const item of items)text(item,{size:9,color:fg,after:.5});}else text(items.join(' | '),{size:8.8,color:muted,after:.5});}
    function skills(){if(!m.skills.length)return;section('Skills');for(const item of m.skills){if(side){text(item.title,{size:9.5,bold:true,after:.15});text(item.names.join(', '),{size:9,after:1.1});}else text(item.title+': '+item.names.join(', '),{size:9,after:.7});}}
    function education(){if(!m.education.length)return;section('Education');for(const e of m.education){space(11);text(e.title,{size:9.7,bold:true,after:.2});text([e.year,e.institute].filter(Boolean).join(' | '),{size:9.1,after:1.4});}}
    function summary(){section('Professional summary');text(m.summary,{size:9.9});}
    function experiences(){if(!m.experiences.length)return;section('Experience');for(const e of m.experiences){space(12);text(e.title,{size:10,bold:true,after:.2});text([e.company,e.duration].filter(Boolean).join(' | '),{size:9,color:side?fg:muted,after:.7});text(e.details,{size:9.6,after:1.4});}}
    function projects(){if(!m.projects.length)return;section('Projects');for(const p of m.projects){space(12);text(p.title,{size:10,bold:true,after:.2});text(p.description,{size:9.6,after:.4});text((p.tech||[]).slice(0,6).join(' | '),{size:8.7,color:side?fg:accent,after:1.2});}}
    function certificates(){if(!m.certificates.length)return;section('Certifications');for(const c of m.certificates){text(c.title,{size:9.7,bold:true,after:.2});text([c.issuer,c.year].filter(Boolean).join(' | '),{size:9,color:side?fg:muted,after:.8});}}
    function extras(){if(m.extras){section('Additional information');text(m.extras,{size:9.6});}}
    return {identity,contact,skills,education,photo,summary,experiences,projects,certificates,extras};
  }
  if(two){const side=column(7,sideW-14,16,true);side.photo();if(template.id==='executive')side.identity();side.contact();side.skills();side.education();
    const main=column(sideW+9,W-sideW-18,16);if(template.id!=='executive')main.identity();main.summary();main.experiences();main.projects();main.certificates();main.extras();
  }else{const c=column(16,W-32,17);c.identity();c.contact();c.summary();c.experiences();c.projects();c.skills();c.education();c.certificates();c.extras();}
  doc.setProperties({title:m.name+' - Resume',author:m.name,subject:m.role});return doc;
}
export async function downloadResume(data){
  let photo='';const model=resumeModel(data);
  if(model.showPhoto&&model.photo){
    try{
      let source=model.photo;
      if(source==='/images/portrait.webp')source='/images/resume-photo.jpg';
      if(/^https:\/\/drive\.google\.com\/thumbnail\?/.test(source)){const params=new URL(source).searchParams,id=params.get('id'),rk=params.get('resourcekey');if(id)source='/api/resume-image?id='+encodeURIComponent(id)+(rk?'&resourcekey='+encodeURIComponent(rk):'');}
     let response;

try {
  response = await fetch(source);
} catch {}

if (
  !response?.ok ||
  !response.headers.get('content-type')?.startsWith('image/')
) {
  response = await fetch('/images/resume-photo.jpg');
}
      if(response.ok){const blob=await response.blob();const bitmap=await createImageBitmap(blob);const canvas=document.createElement('canvas');canvas.width=280;canvas.height=314;const ctx=canvas.getContext('2d');const ratio=Math.max(canvas.width/bitmap.width,canvas.height/bitmap.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,(canvas.width-bitmap.width*ratio)/2,(canvas.height-bitmap.height*ratio)/2,bitmap.width*ratio,bitmap.height*ratio);photo=canvas.toDataURL('image/jpeg',.85);bitmap.close();}
    }catch{/* PDF remains usable without an unreachable remote image. */}
  }
  createResumePdf(data,photo).save((model.name||'Resume').replace(/[^a-z0-9 _-]/gi,'').replace(/\s+/g,'_')+'_Resume.pdf');
}
