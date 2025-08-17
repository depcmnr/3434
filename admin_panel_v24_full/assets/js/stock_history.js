
let page=1, per=20, total=0, rows=[];
function filterRows(){
  const s=initState();
  const qP=(document.getElementById('qProduct').value||'').toLowerCase();
  const qS=(document.getElementById('qSeller').value||'').toLowerCase();
  const from=document.getElementById('qFrom').value;
  const to=document.getElementById('qTo').value;
  let list=s.stockHistory.map(h=>({...h, name: productName(h.productId)}));
  if(qP) list=list.filter(x=>x.name.toLowerCase().includes(qP));
  if(qS) list=list.filter(x=> (x.seller||'').toLowerCase().includes(qS));
  if(from) list=list.filter(x=> x.time.slice(0,10)>=from);
  if(to) list=list.filter(x=> x.time.slice(0,10)<=to);
  return list;
}
function render(){
  rows=filterRows(); total=rows.length; const tb=document.getElementById('tb'); tb.innerHTML='';
  const start=(page-1)*per, end=Math.min(start+per, total);
  rows.slice(start,end).forEach(h=>{
    tb.insertAdjacentHTML('beforeend',`<tr>
      <td>${h.time}</td><td>${h.name}</td><td class='center'>${h.qty}</td><td>${h.note||''}</td>
      <td class='right'>${h.cost_total?money(h.cost_total):'-'}</td><td>${h.source.toUpperCase()}</td><td>${h.seller||''}</td>
    </tr>`);
  });
  document.getElementById('pageInfo').textContent = 'Page '+page+' / '+Math.max(1, Math.ceil(total/per));
}
function prevPage(){ if(page>1){ page--; render(); } }
function nextPage(){ if(page<Math.ceil(total/per)){ page++; render(); } }
function exportCsv(){
  const list=filterRows(); const header=['time','product','qty','note','cost_total','source','seller'];
  const lines=[header.join(',')].concat(list.map(h=>[h.time, h.name.replace(/,/g,' '), h.qty, (h.note||'').replace(/,/g,' '), h.cost_total||0, h.source, h.seller||''].join(',')));
  downloadText('stock_history.csv', lines.join('\n'));
}
window.addEventListener('DOMContentLoaded', render);
