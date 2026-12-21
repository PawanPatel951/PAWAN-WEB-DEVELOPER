// Public GET returns visible content only. Private writes use the authenticated POST bridge in Auth.gs.
const SECTIONS = ['hero','about','expertise','projects','services','skills','certificates','education','contact','resume'];
const SINGLE = ['hero','about','contact','resume'];
const HEADERS = ['ID','Enabled','Sort order','Content JSON','Revision','Updated at'];
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Portfolio CMS').addItem('Initial setup','setup').addItem('Admin settings','showAdminSettings').addItem('Admin instructions','showAdminHelp').addToUi();
}
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Run setup from the bound Google Sheet.');
  const email = Session.getActiveUser().getEmail();
  if (!email) throw new Error('Cannot verify your Google account. Run setup as the owner.');
  const props = PropertiesService.getScriptProperties();
  const previous = props.getProperty('ADMIN_EMAIL');
  const owner=ss.getOwner();
  if(owner&&normalEmail_(owner.getEmail())!==normalEmail_(email))throw new Error('Run setup from the spreadsheet owner account.');
  if (previous && previous.toLowerCase() !== email.toLowerCase()) throw new Error('Not authorized.');
  props.setProperties({SPREADSHEET_ID:ss.getId(),ADMIN_EMAIL:email});
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    SECTIONS.forEach(section => {
      let sheet = ss.getSheetByName(section);
      if (!sheet) sheet = ss.insertSheet(section);
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1,1,1,HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#e2e8f0');
        sheet.setFrozenRows(1);
        sheet.setColumnWidths(1,3,120); sheet.setColumnWidth(4,480); sheet.setColumnWidths(5,2,150);
        const rows = SEED[section].map((item,i) => {
          const id = String(item.id); const data = Object.assign({},item); delete data.id;
          return [id,true,i+1,JSON.stringify(data),Utilities.getUuid(),new Date()];
        });
        if (rows.length) { sheet.getRange(2,1,rows.length,1).setNumberFormat('@'); sheet.getRange(2,1,rows.length,6).setValues(rows); }
      } else if (sheet.getRange(1,1,1,6).getValues()[0].join('|') !== HEADERS.join('|')) throw new Error('Unexpected headers in '+section+'; use a new spreadsheet.');
    });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  console.log('Portfolio CMS ready: '+ss.getName());
  MailApp.getRemainingDailyQuota(); // prompts owner to authorize OTP email scope
  DriveApp.getRootFolder(); // authorize portfolio image upload; does not alter files
}
function db_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Run setup first.');
  return SpreadsheetApp.openById(id);
}
function section_(section) { if (SECTIONS.indexOf(section) < 0) throw new Error('Invalid section'); return section; }
function readRows_(ss,section) {
  const sheet = ss.getSheetByName(section_(section));
  if (!sheet) throw new Error('Missing sheet: '+section);
  const count = sheet.getLastRow()-1;
  if (count < 1) return [];
  return sheet.getRange(2,1,count,6).getValues().map((r,i) => {
    if (!r[0]) return null;
    const id = String(r[0]);
    const data = clean_(section,JSON.parse(r[3]));
    return {id:id,enabled:r[1]===true || String(r[1]).toLowerCase()==='true',order:Number(r[2])||0,data:data,revision:String(r[4]),row:i+2};
  }).filter(Boolean).sort((a,b)=>a.order-b.order || a.row-b.row);
}
function schema_(section) { const item = SEED[section_(section)][0]; const schema = Object.assign({},item); delete schema.id; return schema; }
function safeUrl_(value,asset) {
  if (asset && /^\/images\/[\w.-]+$/.test(value)) return value;
  if (asset && /^asset:[\w .-]+\.(png|jpe?g|webp|gif)$/i.test(value)) {
    const allowed = ['pawan patel.png','pawanp.jpeg','pawan.jpeg','logo.png','vraj1.png','vraj2.png','vraj3.png','first_dashboard.png','second_dashboard.png','third_dashboard.png','villa-1.png','villa-2.png','villa-3.png','netgram-travels-1.png','netgram-travels-2.png','netgram-travels-3.png','netgram-1.png','netgram-2.png','netgram-3.png','internships-netgram.png','gen-AI.png','python.png','digital-marketing.png'].includes(value.slice(6));
    if (allowed) return value;
  }
  if (!/^https:\/\/[^\s<>"']+$/i.test(value)) throw new Error('Use a valid HTTPS URL or an existing asset reference.');
  return value;
}
// Optional V7 resume layout and resume-only overrides. Old rows remain compatible.
function cleanResumeBuilder_(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Invalid resume settings.');
  const text=(v,max=3000)=>{if(typeof v!=='string'||v.length>max)throw new Error('Invalid resume text.');return v;};
  const choice=(v,values)=>{if(!values.includes(v))throw new Error('Invalid resume option.');return v;};
  const list=(v,mapper,max=25)=>{if(!Array.isArray(v)||v.length>max)throw new Error('Too many resume records.');return v.map(mapper);};
  const p=input.personal;
  if(!p||typeof p!=='object')throw new Error('Invalid personal details.');
  const personal={name:text(p.name,160),role:text(p.role,160),email:text(p.email,254),phone:text(p.phone,80),location:text(p.location,250),github:text(p.github,500),linkedin:text(p.linkedin,500),photo:text(p.photo,1000)};
  if(personal.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email))throw new Error('Invalid resume email.');
  ['github','linkedin'].forEach(k=>{if(personal[k])safeUrl_(personal[k],false);});
  if(personal.photo)safeUrl_(personal.photo,true);
  if(!/^#[a-f0-9]{6}$/i.test(input.color)||!Number.isInteger(input.textSize)||input.textSize<85||input.textSize>115)throw new Error('Invalid resume style.');
  return {template:choice(input.template,['modern','professional','minimal','creative','executive']),color:input.color.toLowerCase(),font:choice(input.font,['sans','serif','mono']),pageSize:choice(input.pageSize,['a4','letter']),textSize:input.textSize,personal,
    skills:list(input.skills,row=>({title:text(row.title,100),names:list(row.names,v=>text(v,120),30)})),
    education:list(input.education,row=>({title:text(row.title,200),year:text(row.year,100),institute:text(row.institute,250)})),
    certificates:list(input.certificates,row=>({title:text(row.title,250),issuer:text(row.issuer,250),year:text(row.year,100)})),
    extraExperience:list(input.extraExperience,row=>({title:text(row.title,200),company:text(row.company,250),duration:text(row.duration,120),details:text(row.details,2500)}),12),
    extras:text(input.extras,2500)};
}
function clean_(section,input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid record');
  const schema = schema_(section), out = {};
  Object.keys(schema).forEach(key=>{
    const value = (section==='about' && key==='photo' && !input[key]) ? 'asset:pawan.jpeg' : ((section==='projects' && ['category','type','description'].includes(key) && input[key]===undefined) ? '' : input[key]), sample = schema[key];
    if (Array.isArray(sample)) {
      if (!Array.isArray(value) || value.length > 100) throw new Error('Invalid '+key);
      if (key==='skills') {
        const ids = {};
        out[key] = value.map(skill=>{
          if (!skill || typeof skill.name!=='string' || !skill.name.trim() || skill.name.length>100 || !/^#[0-9a-f]{6}$/i.test(skill.color) || !/^[A-Za-z][A-Za-z0-9]{0,60}$/.test(skill.icon)) throw new Error('Invalid skill name, icon or color');
          const id = String(skill.id || Utilities.getUuid());
          if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || ids[id]) throw new Error('Duplicate or invalid skill ID');
          ids[id]=true;return {id:id,name:skill.name,icon:skill.icon,color:skill.color};
        });
      } else {
        if (value.some(v=>typeof v!=='string' || v.length>100)) throw new Error('Invalid '+key);
        out[key]=value;
      }
    } else if (typeof sample==='boolean') {
      if (typeof value!=='boolean') throw new Error('Invalid '+key);out[key]=value;
    } else {
      if (typeof value!=='string' || value.length>3000) throw new Error('Invalid '+key);
      if (['image','portrait','photo'].indexOf(key)>=0) safeUrl_(value,true);
      if (['live','github','linkedin','instagram'].indexOf(key)>=0 && value) safeUrl_(value,false);
      if (key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error('Invalid email');
      if (key==='whatsapp'&&!/^\d{8,15}$/.test(value)) throw new Error('WhatsApp: country code + digits only');
      if (key==='phoneLink'&&!/^\+?\d{8,15}$/.test(value)) throw new Error('Invalid phoneLink');
      if (key==='icon'&&!/^[A-Za-z][A-Za-z0-9]{0,60}$/.test(value)) throw new Error('Invalid icon');
      if (key==='color'&&!/^[a-z0-9 -]{1,100}$/.test(value)) throw new Error('Invalid style token');
      out[key]=value;
    }
  });
  if(section==='resume'&&input.builder!==undefined)out.builder=cleanResumeBuilder_(input.builder);
  if (JSON.stringify(out).length>45000) throw new Error('Record is too large for one sheet cell.');
  return out;
}
function doGet(e) {
  if (e && e.parameter && e.parameter.admin === '1') return HtmlService.createHtmlOutput('<h2>Portfolio Admin</h2><p>Open /admin on your portfolio website to sign in using either allowed email and OTP or its secret key.</p>');
  const cache=CacheService.getScriptCache();
  const saved=cache.get('portfolio-public-v2');
  if(saved){try{return json_(JSON.parse(saved));}catch{}}
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const ss=db_(), data={};
    SECTIONS.forEach(k=>{data[k]=readRows_(ss,k).filter(r=>r.enabled).map(r=>Object.assign({id:r.id},r.data));});
    const result={success:true,data:data};
    try{cache.put('portfolio-public-v2',JSON.stringify(result),60);}catch{}
    return json_(result);
  } catch (error) { console.error(error); return json_({success:false,error:'CMS data unavailable'}); }
  finally { if(lock.hasLock()) lock.releaseLock(); }
}
function json_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
function showAdminHelp() {
  SpreadsheetApp.getUi().alert('Open /admin on your portfolio website. Use either authorized email with its OTP or your private secret key. Manage both accounts from Portfolio CMS → Admin settings.');
}
