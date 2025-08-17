
const LS_KEY='admin_v24_state';
function loadState(){
  try{ return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }catch(e){ return {}; }
}
function saveState(s){ localStorage.setItem(LS_KEY, JSON.stringify(s)); }
function initState(){
  const s=loadState();
  if(!s.products){
    s.products=[
      {id:1,logo:'assets/img/placeholder.svg',name:'HotMail NEW',live:'Live',country:'VN',price:50000,stock:120,status:'on',category:'Hotmail VN',desc:'Tokenid Oauth2'},
      {id:2,logo:'assets/img/placeholder.svg',name:'OutLook NEW',live:'Live',country:'VN',price:50000,stock:95,status:'on',category:'Outlook VN',desc:'Tokenid Oauth2'}
    ];
  }
  if(!s.orders){
    s.orders=[
      {id:'ORD001',productId:1,qty:1,price:50000,cost_per:30000,status:'Paid',time:'2025-08-14 10:10:00'},
      {id:'ORD002',productId:2,qty:2,price:50000,cost_per:28000,status:'Paid',time:'2025-08-15 08:20:00'}
    ];
  }
  if(!s.stockHistory){ s.stockHistory=[]; }
  saveState(s); return s;
}
function productName(id){ const s=loadState(); const p=s.products.find(x=>x.id===id); return p? p.name : '#'+id; }
function nowStr(){ return new Date().toISOString().slice(0,19).replace('T',' '); }
function downloadText(filename, text){
  const blob=new Blob([text], {type:'text/plain'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download=filename; document.body.appendChild(a); a.click(); URL.revokeObjectURL(url); a.remove();
}
