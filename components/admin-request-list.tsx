"use client";
import { useState } from "react";
import { CheckCircle2, Download, LoaderCircle, Trash2, XCircle } from "lucide-react";
type RequestItem={id:string;title:string;media_type:string;tmdb_id:number|null;requester_name:string|null;note:string|null;status:string;created_at:string};
export function AdminRequestList({items}:{items:RequestItem[]}) {
  const [rows,setRows]=useState(items);
  const [busy,setBusy]=useState("");
  const [message,setMessage]=useState("");
  async function update(id:string,status:string) {
    setBusy(id);setMessage("");
    try {
      const res=await fetch(`/api/admin/requests/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});
      const data=await res.json();if(!res.ok)throw new Error(data.error);
      setRows(current=>current.map(r=>r.id===id?{...r,status}:r));
      setMessage(data.imported?`${data.imported.title} imported into the library.`:"Request updated.");
    } catch(e) {setMessage(e instanceof Error?e.message:"Could not update request.");}
    finally {setBusy("");}
  }
  async function remove(id:string,title:string) {
    if(!window.confirm(`Delete the request for "${title}"? This cannot be undone.`))return;
    setBusy(id);setMessage("");
    try {
      const res=await fetch(`/api/admin/requests/${id}`,{method:"DELETE"});
      const data=await res.json();if(!res.ok)throw new Error(data.error);
      setRows(current=>current.filter(r=>r.id!==id));setMessage("Request deleted.");
    } catch(e) {setMessage(e instanceof Error?e.message:"Could not delete request.");}
    finally {setBusy("");}
  }
  return <div className="panel">
    {message?<p className="form-success">{message}</p>:null}
    {rows.length?<div className="request-list">{rows.map(item=><div className="request-row" key={item.id}>
      <div><strong>{item.title}</strong><span>{item.media_type.toUpperCase()} · {item.tmdb_id?`TMDB #${item.tmdb_id}`:"No TMDB ID"} · {item.requester_name||"Guest"}</span>{item.note?<p>{item.note}</p>:null}<small>{new Date(item.created_at).toLocaleString()}</small></div>
      <span className={`status-pill status-${item.status}`}>{item.status}</span>
      <div className="request-actions">
        <button className="icon-button" title="Import title" aria-label="Import title" onClick={()=>update(item.id,"imported")} disabled={busy===item.id||!item.tmdb_id}><Download size={16}/></button>
        <button className="icon-button good" title="Approve" aria-label="Approve" onClick={()=>update(item.id,"approved")} disabled={busy===item.id}><CheckCircle2 size={16}/></button>
        <button className="icon-button danger" title="Reject" aria-label="Reject" onClick={()=>update(item.id,"rejected")} disabled={busy===item.id}><XCircle size={16}/></button>
        <button className="icon-button danger" title="Delete request" aria-label="Delete request" onClick={()=>remove(item.id,item.title)} disabled={busy===item.id}><Trash2 size={16}/></button>
        {busy===item.id?<LoaderCircle size={16} className="spin"/>:null}
      </div>
    </div>)}</div>:<div className="empty-state">No title requests have been received.</div>}
  </div>;
}
