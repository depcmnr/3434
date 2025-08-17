
self.onmessage = async (e)=>{
  const {type, payload}=e.data;
  if(type==='parseLines'){
    const {text}=payload;
    const lines=text.split(/\n+/).map(s=>s.trim()).filter(Boolean);
    const ok=[]; const errs=[];
    const re=/^([^|]+)\|([^|]+)\|([^|]+)\|([^|]+)$/;
    for(let i=0;i<lines.length;i++){
      if(re.test(lines[i])) ok.push(lines[i]); else errs.push({idx:i+1, line:lines[i]});
      if(i%1000===0) postMessage({type:'progress', payload:{pct: Math.round((i/lines.length)*100)}});
    }
    postMessage({type:'done', payload:{ok, errs}});
  }
  else if(type==='readFile'){
    // chunk read as text for very large files
    const {file} = payload;
    const chunkSize = 512*1024; // 512KB
    let offset=0, text='';
    while(offset < file.size){
      const slice=file.slice(offset, Math.min(offset+chunkSize, file.size));
      const chunk= await slice.text();
      text += chunk;
      offset += chunkSize;
      postMessage({type:'progress', payload:{pct: Math.min(99, Math.round((offset/file.size)*100))}});
    }
    postMessage({type:'file', payload:{text}});
  }
};
