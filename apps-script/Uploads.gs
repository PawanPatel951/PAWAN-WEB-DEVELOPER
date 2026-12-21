// Store portfolio photos in the owner Drive. Only an authenticated admin can upload.
// Files (not their containing folder) are shared read-only by link for public portfolio use.
function uploadImage_(body,props){
  const b64=body.image;
  if(typeof b64!=='string'||b64.length<12||b64.length>440000||!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)||b64.length%4!==0)return authFail_(400,'Choose a valid image (optimized maximum 320 KB).');
  let bytes;
  try{bytes=Utilities.base64Decode(b64);}catch(_){return authFail_(400,'Invalid image data.');}
  if(bytes.length>330000||bytes.length<4||(bytes[0]&255)!==255||(bytes[1]&255)!==216||(bytes[2]&255)!==255||(bytes[bytes.length-2]&255)!==255||(bytes[bytes.length-1]&255)!==217)return authFail_(400,'Only optimized JPEG images are accepted.');
  let file=null;
  try{
    const folderId=props.getProperty('PORTFOLIO_IMAGE_FOLDER_V7');
    let folder=null;
    if(folderId){try{folder=DriveApp.getFolderById(folderId);}catch(_){}}
    if(!folder){folder=DriveApp.createFolder('Pawan Portfolio Images');props.setProperty('PORTFOLIO_IMAGE_FOLDER_V7',folder.getId());}
    const name='portfolio-'+Utilities.getUuid()+'.jpg';
    file=folder.createFile(Utilities.newBlob(bytes,'image/jpeg',name));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
    const resourceKey=typeof file.getResourceKey==='function'?file.getResourceKey():'';
    return authOk_({url:'https://drive.google.com/thumbnail?id='+file.getId()+'&sz=w1600'+(resourceKey?'&resourcekey='+encodeURIComponent(resourceKey):''),message:'Image uploaded. Save changes to publish it.'});
  }catch(_){
    if(file){try{file.setTrashed(true);}catch(__){}}
    return authFail_(503,'Image upload unavailable. Authorize Google Drive in Initial setup and check sharing permissions.');
  }
}
