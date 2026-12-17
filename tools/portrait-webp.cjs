// A file input avoids intermittent cwebp stdin stalls on macOS. Replace a
// shipped portrait only after the encoder has finished successfully.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
module.exports=function writePortrait(target,bytes,quality){
  const dir=fs.mkdtempSync(path.join(path.dirname(target),'.render-'));
  const input=path.join(dir,'portrait.png'),out=path.join(dir,'portrait.webp');
  try{
    fs.writeFileSync(input,bytes);
    execFileSync('cwebp',['-quiet','-q',String(quality),'-o',out,input],{timeout:15000});
    fs.renameSync(out,target);
  }finally{
    fs.rmSync(dir,{recursive:true,force:true});
  }
};
