import fs from 'node:fs';
const sections=['hero','about','expertise','projects','services','skills','certificates','education','contact','resume'];
const singles=new Set(['hero','about','contact','resume']);
const required={hero:['name','role','heading','accent','description','portrait'],about:['heading','intro','description','location'],projects:['title','image','live','tech'],services:['title','icon'],skills:['title','icon','skills'],certificates:['title','image','issuer','year'],education:['title','institute','year'],contact:['email','phone','whatsapp','location','github','linkedin'],resume:['summary','experienceTitle','experienceCompany','experienceDetails','projectIds','showPhoto'],expertise:['title','icon']};
export function validateContent(data){
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Expected a portfolio object.');
  for(const key of sections){
    const rows=data[key];
    if(!Array.isArray(rows)||rows.length>100||(singles.has(key)&&rows.length!==1))throw new Error('Invalid section: '+key);
    const ids=new Set();
    if(singles.has(key)&&rows[0]?._enabled===false)throw new Error('This section must stay visible: '+key);
    for(const item of rows){
      if(!item||typeof item!=='object'||Array.isArray(item))throw new Error('Invalid record in '+key);
      if(!item.id||!/^[A-Za-z0-9_-]{1,80}$/.test(String(item.id))||ids.has(String(item.id)))throw new Error('Missing or duplicate ID in '+key);
      ids.add(String(item.id));
      for(const field of required[key])if(!(field in item))throw new Error('Missing '+key+'.'+field);
      for(const [field,value] of Object.entries(item)){
        if(field==='_enabled'&&typeof value!=='boolean')throw new Error('Invalid visibility.');
        if(['available','showPhoto'].includes(field)&&typeof value!=='boolean')throw new Error('Invalid '+field);
        if(['heading','accent','description','name','role','title','text','intro','extra','location','button','profileText','internship','issuer','category','type','year','institute','summary','experienceTitle','experienceCompany','experienceDuration','experienceDetails','email','phone','phoneLink','whatsapp','live','github','linkedin','instagram','icon','color','number'].includes(field)&&typeof value!=='string')throw new Error('Invalid '+field);
        if(typeof value==='string'&&value.length>4000)throw new Error('Field too long: '+field);
        if(['title','name','role'].includes(field)&&(typeof value!=='string'||!value.trim()))throw new Error('Invalid '+field);
        if(['live','github','linkedin','instagram'].includes(field)&&value&& !/^https:\/\/[^\s<>]+$/i.test(value))throw new Error('Use HTTPS for '+field);
        if((['image','portrait'].includes(field)||(field==='photo'&&value))&&!(/^(asset:[\w .-]+\.(png|jpe?g|webp|gif)|https:\/\/[^\s<>]+|\/images\/[\w.-]+)$/i.test(value)))throw new Error('Invalid image reference: '+field);
        if(['tech','projectIds','technologies'].includes(field)&&(!Array.isArray(value)||value.some(v=>typeof v!=='string'||v.length>100)))throw new Error('Invalid list: '+field);
        if(field==='skills'&&(!Array.isArray(value)||value.some(v=>!v||typeof v.name!=='string'||!v.name.trim()||typeof v.icon!=='string'||!/^#[0-9a-f]{6}$/i.test(v.color))))throw new Error('Invalid skill entry.');
      }
    }
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact[0].email))throw new Error('Enter a valid email.');
  if(!/^\d{8,15}$/.test(data.contact[0].whatsapp))throw new Error('WhatsApp must contain country code + digits.');
  return data;
}
export function saveContent(data,filename){
  validateContent(data);
  const temp=filename+'.tmp';
  fs.writeFileSync(temp,JSON.stringify(data,null,2)+'\n');
  fs.renameSync(temp,filename);
}
