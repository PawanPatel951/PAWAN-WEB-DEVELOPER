import {useState} from 'react';
import {FiArrowLeft,FiDownload,FiPrinter} from 'react-icons/fi';
import {resumeModel} from '../data/content.js';
import {Brand} from './Portfolio.jsx';
import {ResumeDocument} from './ResumeDocument.jsx';
import './resume.css';
export default function Resume({data,isRemote}){
  const m=resumeModel(data);const [busy,setBusy]=useState(false),[error,setError]=useState('');
  async function download(){setBusy(true);setError('');try{const {downloadResume}=await import('../cms/resumeGenerator.js');await downloadResume(data);}catch{setError('Could not generate the PDF. Try Print / Save as PDF.');}finally{setBusy(false);}}
  return <main className="resume-page"><div className="resume-toolbar"><Brand name={m.name}/><div><a href="/" className="btn btn-outline"><FiArrowLeft/> Portfolio</a><button className="btn btn-outline" onClick={()=>window.print()}><FiPrinter/> Print</button>{!isRemote&&!import.meta.env.DEV?<a className="btn btn-dark" href="/Pawan_Patel_Resume.pdf" download><FiDownload/> Download PDF</a>:<button className="btn btn-dark" onClick={download} disabled={busy}><FiDownload/> {busy?'Preparing…':'Download PDF'}</button>}</div></div>{error&&<p className="resume-error" role="alert">{error}</p>}<ResumeDocument data={data}/><style>{'@media print{@page{size:'+(m.style.pageSize==='letter'?'letter':'A4')+';margin:10mm;}}'}</style></main>;
}
