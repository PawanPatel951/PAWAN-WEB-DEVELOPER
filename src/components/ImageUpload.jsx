import {useState,useId} from 'react';
import {FiImage,FiUpload,FiCheckCircle,FiLoader,FiX} from 'react-icons/fi';
import {imageUrl} from '../data/content.js';
import {prepareImage} from '../cms/imageUpload.js';
export default function ImageUpload({label,value,onChange,upload,onBusy=()=>{},allowRemove=false}){
  const id=useId(),[busy,setBusy]=useState(false),[error,setError]=useState(''),[preview,setPreview]=useState(''),[filename,setFilename]=useState('');
  async function choose(e){
    const file=e.target.files?.[0];e.target.value='';if(!file||busy)return;
    setError('');setBusy(true);onBusy(true);
    try{
      const {base64,preview}=await prepareImage(file);setPreview(preview);setFilename(file.name);
      const result=await upload(base64);onChange(result.url);
    }catch(e){setError(e.message);setPreview('');setFilename('');}
    finally{setBusy(false);onBusy(false);}
  }
  const src=preview||imageUrl(value);
  return <div className="admin-field wide image-field"><label htmlFor={id}>{label}</label><div className="asset-upload"><div className="asset-preview">{src?<img src={src} alt={label+' preview'} onError={e=>{e.currentTarget.style.opacity='.35'}} onLoad={e=>{e.currentTarget.style.opacity='1'}}/>:<FiImage size={27}/>}</div><div className="asset-upload-body"><input type="file" id={id} accept="image/*" disabled={busy} onChange={choose} className="file-chooser"/><div className="upload-meta"><small>{busy?'Optimizing and uploading to Google Drive…':filename?filename+' — Image is ready. Save changes to publish.':'Choose a photo from your phone or computer.'}</small>{busy?<FiLoader className="spin-icon"/>:filename?<FiCheckCircle className="upload-done"/>:null}</div>{allowRemove&&value&&<button type="button" className="link-button" disabled={busy} onClick={()=>{setPreview('');setFilename('');onChange('');}}><FiX/> Remove photo</button>}</div></div>{error&&<p className="upload-error" role="alert">{error}</p>}</div>;
}
