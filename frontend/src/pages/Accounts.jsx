import {useState} from 'react';
import {Panel,Metric,Entry,Field,Claim,LedgerRows,Print,Proof} from '../components/WorkKit';
import {account,chargeFor} from '../domain/operations';
import {rupees as rs} from '../domain/insights';
import {fleetDate} from '../domain/fleet';
import {useFleet} from '../context/contexts';

function Waiting({t}) {
  const [estimate,setEstimate]=useState('');
  function calculate(e){
    const form=e.target.form;if(!form)return;
    const d=Object.fromEntries(new FormData(form));
    try{setEstimate(rs(chargeFor(d.arrival,d.departure,d.free,d.rate)));}catch{setEstimate('');}
  }
  return <Panel title="Detention charges" sub="Enter local times. Waiting is billed pro rata after the free allowance. One approved charge per trip.">
    <div onInput={calculate}><Entry trip={t} action="detention" button="Request charge" after={()=>setEstimate('')} build={d=>({...d,arrival:new Date(d.arrival).toISOString(),departure:new Date(d.departure).toISOString()})}>
      <Field type="datetime-local" name="arrival" label="Arrived"/><Field type="datetime-local" name="departure" label="Released"/>
      <Field name="free" type="number" label="Free hours" min="0" value={2}/><Field name="rate" type="number" min="0" label="Hourly rate (₹)" value={500}/>
      <Field name="note" label="Gate log / agreement"/><p>Proposed charge <strong>{estimate||'—'}</strong></p>
    </Entry></div></Panel>;
}
function Invoice({t,a}) {
  const inv=t.invoice,today=fleetDate(new Date().toISOString());
  if(!inv)return <Panel title="Invoice draft" sub="Requires delivery, evidence and freight terms. Approve waiting charges before issue.">
    <div className="work-row"><strong>{t.customer||'Customer required'}</strong><strong>{rs(a.total)}</strong></div>
    <Entry trip={t} action="invoice" button="Issue invoice" disabled={!t.proofAt||!t.customer||!t.freight||!t.deliveredAt}>
      <Field type="date" label="Payment due" name="due" min={today} value={fleetDate(new Date(Date.parse(today)+14*86400000).toISOString())}/></Entry></Panel>;
  return <Panel title="Invoice & payments" sub="Record an external payment after receipt. No money moves here.">
    <Print title={inv.number}><h3>TransitOPS · Freight invoice</h3><p>{inv.number} · Issued {inv.issued} · Due {inv.due}</p><h2>{inv.customer}</h2><p>{t.source} → {t.destination} · {t.vehicleReg}</p>
      <p>Freight {rs(inv.freight)} · Waiting {rs(inv.waiting)}</p><h3>Total {rs(inv.total)} · Paid {rs(a.paid)}</h3><strong>{!a.due?'Paid in full':(inv.due<today?'Overdue ':'Outstanding ')+rs(a.due)}</strong>
      <p>Commercial statement only. Tax calculations excluded.</p></Print>
    {a.due>0&&<><Entry action="payment" trip={t} button="Record payment"><Field name="amount" label="Received (₹)" type="number" max={a.due} min="0.01"/><Field name="note" label="Payment reference"/></Entry>
    <Entry action="reminder" trip={t} button="Set reminder"><Field label="In-app reminder" name="date" value={t.reminder||inv.due} type="date"/></Entry></>}
  </Panel>;
}
export default function Accounts({trip:t,page}){
  const f=useFleet();const a=account(f,t);
  const closed=['Rejected','Cancelled'].includes(t.status);
  const costRows=a.costs.map(x=><div key={x.id} className="work-row"><span>{x.category} · {x.description}</span><strong>{rs(x.amount)}</strong></div>);
  const invoices=f.trips.filter(x=>x.invoice);
  return <>
    <div className="work-metrics"><Metric name="Freight + waiting" value={rs(a.total)} note={t.invoice?'Issued':t.freight?'Agreed terms':'Provisional'}/><Metric name="Approved costs" value={rs(a.cost)} note="Linked to this trip"/><Metric name="Contribution" value={rs(a.profit)} note={a.margin===null?'Add freight':a.margin+'% · before overheads'}/><Metric name="Driver balance" value={rs(Math.abs(a.balance))} note={a.balance>0?'Driver to return':a.balance<0?'Reimburse driver':'Settled'}/></div>
    {page==='billing'?<>
      <div className="work-grid"><Invoice t={t} a={a}/><Panel title="Delivery receipt"><Proof trip={t} enable={f.demo}/></Panel></div>
      <Panel title="Receivables" sub={'Outstanding across '+invoices.length+(invoices.length===1?' bill':' bills')+' · '+rs(invoices.reduce((s,x)=>s+account(f,x).due,0))}>
        {invoices.map(x=><div key={x.id} className="work-row"><a href={'/operations?tab=billing&trip='+x.id}>{x.invoice.number} · {x.customer}</a><span>Due {x.invoice.due} · {rs(account(f,x).due)}</span></div>)}
      </Panel></>:page==='receipts'?<Panel title="Receipts & expenses" sub="Read a fuel slip on this device or enter a trip expense."><Claim trip={t}/></Panel>:<>
      <div className="work-grid">
        <Panel title="Freight agreement" sub="Agree a rate before billing. Sample terms can be edited until issue.">
          {!t.invoice&&!closed?<Entry action="setTerms" trip={t} button="Save freight" build={d=>({...d,requireProof:!!d.requireProof})}>
            <Field label="Customer" name="customer" value={t.customer||''}/><Field label="Agreed freight (₹)" name="freight" type="number" min="0.01" value={t.freight||''}/>
            <label className="label col-span-full"><input name="requireProof" defaultChecked={t.requireProof} type="checkbox"/> Require proof before driver confirmation</label></Entry>:<p>{t.customer} · {t.invoice?.number||t.status}</p>}
          {costRows.length?costRows:<p>No approved expenses linked. The margin excludes unrecorded costs.</p>}
        </Panel>
        <Panel title="Driver Khata" sub={'Cash advances less approved driver spending and returns, plus reimbursements · '+t.driverName}>
          <Entry trip={t} action="cash" button="Save cash entry"><Field label="Entry" name="kind" options={['Advance','Return','Reimbursement']}/><Field type="number" name="amount" label="Amount (₹)" min="0.01"/><Field name="note" label="Cash reference"/></Entry>
        </Panel>
      </div>
      {t.dispatchedAt&&!t.invoice&&<Waiting t={t}/>}
    </>}
    <Panel title="Trip ledger" sub="Advances and customer payments change balances. Only approved claims add expenses.">{!a.rows.length&&<p>No entries for this trip yet.</p>}<LedgerRows trip={t} account={a}/></Panel>
  </>;
}
