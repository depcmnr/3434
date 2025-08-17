
function render(){
  const s=initState(); const tb=document.getElementById('tb'); tb.innerHTML='';
  const q=document.getElementById('fOid').value.trim().toLowerCase();
  s.orders.filter(o=>!q || o.id.toLowerCase().includes(q)).forEach(o=>{
    const income=o.price*o.qty, cost=o.cost_per*o.qty, profit=income-cost;
    tb.insertAdjacentHTML('beforeend',`<tr>
      <td>${o.id}</td><td>${productName(o.productId)}</td><td class='center'>${o.qty}</td>
      <td class='right'>${money(income)}</td><td class='right'>${money(cost)}</td><td class='right'>${money(profit)}</td>
      <td>${o.status}</td>
      <td><div class='actions'><button class='btn gray' onclick="refund('${o.id}', true)">Hoàn tiền + hoàn kho</button>
      <button class='btn warn' onclick="refund('${o.id}', false)">Hoàn tiền</button></div></td>
    </tr>`);
  });
}
function refund(id, rollback){
  const s=loadState(); const o=s.orders.find(x=>x.id===id); if(!o) return;
  if(o.status==='Refunded'){ alert('Đơn đã refund rồi'); return; }
  o.status='Refunded';
  if(rollback){
    const p=s.products.find(x=>x.id===o.productId); if(p){ p.stock+=o.qty; }
    s.stockHistory.unshift({time: nowStr(), productId:o.productId, qty:o.qty, cost_per:o.cost_per, cost_total:o.cost_per*o.qty, note:'Rollback từ đơn '+id, seller:'system', source:'rollback'});
  }
  saveState(s); render();
}
window.addEventListener('DOMContentLoaded', render);
