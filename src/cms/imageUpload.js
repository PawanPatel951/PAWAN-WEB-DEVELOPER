// Decode and optimize uploads on the device. No raw image metadata or SVG is sent.
export async function prepareImage(file){
  if(!file||!/^image\/(jpeg|png|webp|gif|avif|heic|heif)$/i.test(file.type))throw Error('Choose a JPG, PNG, WebP or supported image file.');
  if(file.size>30*1024*1024)throw Error('Choose an image smaller than 30 MB.');
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;
    await img.decode().catch(()=>{throw Error('This image format is not supported by your browser. Choose JPG, PNG or WebP.');});
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    let limit=1800;
    while(limit>=600){
      const ratio=Math.min(1,limit/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      for(const quality of [.84,.72,.6,.48]){
        const data=canvas.toDataURL('image/jpeg',quality);
        if(data.length<435000)return {base64:data.slice(data.indexOf(',')+1),preview:data};
      }
      limit=Math.round(limit*.8);
    }
    throw Error('This image could not be optimized. Try a smaller file.');
  }finally{URL.revokeObjectURL(url);}
}
