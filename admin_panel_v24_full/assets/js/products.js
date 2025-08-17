
let W=null; // Web Worker
function getState(){ return loadState(); }
function setState(s){ saveState(s); }
let currentId=null; let logoData='assets/img/placeholder.svg'; let lastErrors=[];

function render(list){
  const s=getState(); const products=list||s.products;
  const tb=document.getElementById('tb'); tb.innerHTML='';
  products.forEach(p=>{
    tb.insertAdjacentHTML('beforeend',`
      <tr>
        <td>#${p.id}</td>
        <td><div class='logo-sm'><img src='${p.logo}'/></div></td>
        <td><b>${p.name}</b><div class='muted' style='font-size:12px;margin-top:4px'>${p.desc||''}</div></td>
        <td>${p.live||''}</td>
        <td>${p.country}</td>
        <td class='right'>${money(p.price)}</td>
        <td class='center'><span class='badge'>${p.stock.toLocaleString('vi-VN')}</span></td>
        <td><div class='switch ${p.status==='on'?'on':''}' onclick='toggleStatus(${p.id},this)'></div></td>
        <td>
          <div style='display:flex;gap:8px;flex-wrap:wrap'>
            <button class='btn gray' onclick='openImport(${p.id})'>Nhập hàng</button>
            <button class='btn warn' onclick='openEdit(${p.id})'>Sửa</button>
            <button class='btn red' onclick='delProduct(${p.id})'>Xoá</button>
          </div>
        </td>
      </tr>`);
  });
  if(products.length){
    const p=products[0];
    document.getElementById('pvLogo').src=p.logo;
    document.getElementById('pvMail').textContent=p.name;
    document.getElementById('pvLive').textContent=p.live||'Live';
    document.getElementById('pvCountry').textContent=p.country;
    document.getElementById('pvPrice').textContent=money(p.price);
    document.getElementById('pvStock').textContent=p.stock.toLocaleString('vi-VN');
  }
}
function applyFilter(){
  const s=getState(); const name=document.getElementById('fName').value.toLowerCase();
  const st=document.getElementById('fStatus').value;
  const filtered=s.products.filter(p=>(!name||p.name.toLowerCase().includes(name))&&(!st||(st==='on'?p.status==='on':p.status==='off')));
  render(filtered);
}
function toggleStatus(id,el){ const s=getState(); const p=s.products.find(x=>x.id===id); if(!p) return; p.status=p.status==='on'?'off':'on'; setState(s); el.classList.toggle('on'); }
function openEdit(id){
  const s=getState(); currentId=id||null;
  const title=document.getElementById('editTitle'); const m=document.getElementById('modalEdit'); m.classList.add('show');
  const p=id?s.products.find(x=>x.id===id):{logo:'assets/img/placeholder.svg',name:'',price:0,country:'VN',live:'Live',category:'',desc:'',status:'on',stock:0};
  logoData=p.logo||'assets/img/placeholder.svg'; document.getElementById('mLogo').src=logoData;
  title.textContent=id?'Sửa sản phẩm':'Tạo sản phẩm mới';
  document.getElementById('mName').value=p.name||'';
  document.getElementById('mPrice').value=p.price||0;
  document.getElementById('mCountry').value=p.country||'VN';
  document.getElementById('mLive').value=p.live||'Live';
  document.getElementById('mCategory').value=p.category||'';
  document.getElementById('mDesc').value=p.desc||'';
  const sw=document.getElementById('mStatus'); sw.classList.toggle('on',p.status!=='off'); sw.onclick=()=>sw.classList.toggle('on');
  // bind logo file compress
  document.getElementById('mLogoFile').onchange=(e)=>compressLogo(e);
}
function closeEdit(){ document.getElementById('modalEdit').classList.remove('show'); }
function compressLogo(e){
  const f=e.target.files[0]; if(!f) return;
  const reader=new FileReader();
  reader.onload=ev=>{
    const img=new Image();
    img.onload=()=>{
      const canvas=document.createElement('canvas'); const size=128; canvas.width=size; canvas.height=size;
      const ctx=canvas.getContext('2d'); const ratio=Math.max(size/img.width,size/img.height);
      const w=img.width*ratio, h=img.height*ratio; const x=(size-w)/2, y=(size-h)/2;
      ctx.drawImage(img,x,y,w,h);
      logoData=canvas.toDataURL('image/png',0.85); document.getElementById('mLogo').src=logoData;
    }; img.src=ev.target.result;
  }; reader.readAsDataURL(f);
}
function saveProduct(){
  const s=getState();
  const data={
    logo:logoData, name:document.getElementById('mName').value.trim(),
    price:Number(document.getElementById('mPrice').value||0),
    country:(document.getElementById('mCountry').value||'VN').toUpperCase(),
    live:document.getElementById('mLive').value.trim()||'Live',
    category:document.getElementById('mCategory').value.trim(),
    desc:document.getElementById('mDesc').value.trim(),
    status:document.getElementById('mStatus').classList.contains('on')?'on':'off'
  };
  if(!data.name || data.price<=0){ alert('Tên/giá không hợp lệ'); return; }
  if(currentId){ Object.assign(s.products.find(x=>x.id===currentId),data); }
  else{ const id=s.products.length?Math.max(...s.products.map(x=>x.id))+1:1; s.products.push({id,stock:0,...data}); }
  setState(s); closeEdit(); render();
}
function delProduct(id){ const s=getState(); if(!confirm('Xoá sản phẩm?')) return; const i=s.products.findIndex(x=>x.id===id); if(i>=0) s.products.splice(i,1); setState(s); render(); }

function switchTab(key){
  const tabs=['manual','file','api'];
  tabs.forEach(t=>{
    document.getElementById('t'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('active',t===key);
    document.getElementById('pane'+t.charAt(0).toUpperCase()+t.slice(1)).style.display=(t===key)?'block':'none';
  });
}
function openImport(id){
  const s=getState(); currentId=id; const p=s.products.find(x=>x.id===id);
  document.getElementById('impName').textContent=p.name;
  document.getElementById('impQty').value=1; document.getElementById('impCost').value=0;
  document.getElementById('impList').value=''; document.getElementById('impNote').value=''; document.getElementById('impSeller').value='admin';
  document.getElementById('impFile').value=''; document.getElementById('apiUrl').value=''; document.getElementById('apiKey').value='';
  document.getElementById('progBar').style.width='0%'; lastErrors=[]; document.getElementById('errorsBox').innerHTML=''; document.getElementById('errorsBoxFile').innerHTML='';
  switchTab('manual'); renderHistory();
  if(!W){ W=new Worker('assets/js/import_worker.js'); W.onmessage=(ev)=>workerMsg(ev); }
  document.getElementById('modalImport').classList.add('show');
}
function closeImport(){ document.getElementById('modalImport').classList.remove('show'); }

function showErrors(targetId, errs){
  lastErrors=errs;
  const box=document.getElementById(targetId);
  if(!errs.length){ box.innerHTML='<span class="badge">Dữ liệu hợp lệ</span>'; return; }
  const preview=errs.slice(0,10).map(e=>`Dòng ${e.idx}: ${e.line}`).join('<br>');
  box.innerHTML=`<div style='color:#fca5a5'>${errs.length} dòng sai định dạng</div><div style='margin-top:4px'>${preview}${errs.length>10?'...':''}</div>`;
}
function downloadErrors(){
  if(!lastErrors.length){ alert('Không có lỗi để tải.'); return; }
  const text=lastErrors.map(e=>`Line ${e.idx}: ${e.line}`).join('\n');
  downloadText('import_errors.txt', text);
}

function workerMsg(ev){
  const {type,payload}=ev.data;
  if(type==='progress'){ document.getElementById('progBar').style.width=payload.pct+'%'; }
  else if(type==='file'){ // after read big file
    W.postMessage({type:'parseLines', payload:{text:payload.text}});
  }
  else if(type==='done'){
    showErrors('errorsBoxFile', payload.errs);
    // store ok lines temporarily in textarea to reuse doImport()
    document.getElementById('impList').value = payload.ok.join('\n');
    document.getElementById('progBar').style.width='100%';
  }
}

async function doImport(){
  const s=getState(); const p=s.products.find(x=>x.id===currentId); if(!p) return;
  let lines=[]; let source='manual';
  if(document.getElementById('paneManual').style.display!=='none'){ // manual
    const text=document.getElementById('impList').value;
    // validate with worker quickly
    if(!W){ W=new Worker('assets/js/import_worker.js'); W.onmessage=(ev)=>workerMsg(ev); }
    const ok = await new Promise(resolve=>{
      const ch=(ev)=>{ if(ev.data.type==='done'){ W.removeEventListener('message', ch); lastErrors=ev.data.payload.errs; showErrors('errorsBox', lastErrors); resolve(ev.data.payload.ok); } };
      W.addEventListener('message', ch); W.postMessage({type:'parseLines', payload:{text}});
    });
    lines=ok;
  } else if(document.getElementById('paneFile').style.display!=='none'){ // file
    const file=document.getElementById('impFile').files[0];
    if(file){
      if(!W){ W=new Worker('assets/js/import_worker.js'); W.onmessage=(ev)=>workerMsg(ev); }
      // read file then parse: already results placed into impList by workerMsg
      await new Promise(resolve=>{
        const ch=(ev)=>{ if(ev.data.type==='done'){ W.removeEventListener('message', ch); resolve(true);} };
        W.addEventListener('message', ch);
        W.postMessage({type:'readFile', payload:{file}});
      });
      lines = document.getElementById('impList').value.split(/\n+/).filter(Boolean);
      source='file';
    }
  } else { // API mock
    const url=document.getElementById('apiUrl').value.trim();
    if(url){
      // demo data (4 ok + 1 lỗi)
      const mock=['a@b.com|x|r1|c1','b@b.com|x|r2|c2','c@b.com|x|r3|c3','d@b.com|x|r4|c4','invalid_line'];
      const re=/^([^|]+)\|([^|]+)\|([^|]+)\|([^|]+)$/; const ok=[]; const errs=[];
      mock.forEach((l,i)=>{ if(re.test(l)) ok.push(l); else errs.push({idx:i+1,line:l}); });
      showErrors('errorsBox', errs); lines=ok; source='api';
    }
  }
  const explicitQty=Number(document.getElementById('impQty').value||0);
  const qty = lines.length>0 ? lines.length : explicitQty;
  const cost_per = Number(document.getElementById('impCost').value||0);
  const cost_total = cost_per * qty;
  const note = document.getElementById('impNote').value||'';
  const seller = document.getElementById('impSeller').value||'';

  p.stock = Math.max(0, p.stock + qty);
  s.stockHistory.unshift({time: nowStr(), productId:p.id, qty, cost_per, cost_total, note, seller, source});
  setState(s); render(); renderHistory(); alert('Đã nhập '+qty+' tài khoản ('+source.toUpperCase()+')');
}

function renderHistory(){
  const s=getState(); const box=document.getElementById('impHistory'); if(!box) return;
  let html=`<div class='rowh' style='font-weight:700'><div>Thời gian</div><div>Sản phẩm</div><div>Số lượng</div><div>Ghi chú</div><div>Giá vốn</div><div>Nguồn</div></div>`;
  s.stockHistory.slice(0,10).forEach(h=>{
    html+=`<div class='rowh'><div>${h.time}</div><div>${productName(h.productId)}</div><div>${h.qty}</div><div>${h.note||''}</div><div>${h.cost_total?money(h.cost_total):'-'}</div><div>${h.source.toUpperCase()}</div></div>`;
  });
  box.innerHTML=html;
}

function openFileTabAndRead(){
  switchTab('file');
  const file=document.getElementById('impFile').files[0];
  if(!file){ alert('Chưa chọn file'); return; }
  if(!W){ W=new Worker('assets/js/import_worker.js'); W.onmessage=(ev)=>workerMsg(ev); }
  W.postMessage({type:'readFile', payload:{file}});
}

function renderInit(){
  initState(); render();
}
window.addEventListener('DOMContentLoaded', renderInit);
