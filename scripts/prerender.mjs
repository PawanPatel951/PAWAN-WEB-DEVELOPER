// Pre-render public pages into HTML so the portfolio is visible before JavaScript loads.
import { createServer } from 'vite';
import fs from 'node:fs/promises';
process.env.NODE_ENV='production';
const server=await createServer({mode:'production',server:{middlewareMode:true},appType:'custom'});
try{
  const {render}=await server.ssrLoadModule('/src/entry-server.jsx');
  const {DEFAULT_CONTENT,resumeModel}=await server.ssrLoadModule('/src/data/content.js');
  const {createResumePdf}=await server.ssrLoadModule('/src/cms/resumeGenerator.js');
  const template=await fs.readFile('dist/index.html','utf8');
  for(const page of ['home','resume','projects']){
    const html=template.replace('<div id="root"></div>',`<div id="root" data-page="${page}">${render(page)}</div>`);
    if(page==='resume'){
      await fs.mkdir('dist/resume',{recursive:true});
      await fs.writeFile('dist/resume/index.html',html.replace(/<title>.*?<\/title>/,'<title>Pawan Patel | Resume</title>'));
    }else if(page==='projects'){await fs.mkdir('dist/projects',{recursive:true});await fs.writeFile('dist/projects/index.html',html.replace(/<title>.*?<\/title>/,'<title>Pawan Patel | All Projects</title>'));}else await fs.writeFile('dist/index.html',html);
  }
  await fs.mkdir('dist/admin',{recursive:true});await fs.writeFile('dist/admin/index.html',template.replace(/<title>.*?<\/title>/,'<title>Portfolio admin</title><meta name="robots" content="noindex, nofollow" />'));
  const model=resumeModel(DEFAULT_CONTENT);
  const photoFile={'/images/portrait.webp':'public/images/resume-photo.jpg','/images/portrait-casual.webp':'public/images/resume-casual.jpg','/images/portrait-full.webp':'public/images/resume-full.jpg'}[model.photo];
  const photo=model.showPhoto&&photoFile?'data:image/jpeg;base64,'+(await fs.readFile(photoFile)).toString('base64'):'';
  const pdf=createResumePdf(DEFAULT_CONTENT,photo);
  await fs.writeFile('dist/Pawan_Patel_Resume.pdf',Buffer.from(pdf.output('arraybuffer')));
  console.log('Pre-rendered portfolio and resume; generated '+pdf.getNumberOfPages()+'-page PDF.');
}finally{await server.close();}
