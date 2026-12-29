"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { Save, LoaderCircle, Megaphone } from "lucide-react";
type Slot = { enabled: boolean; code: string; width: number; height: number };
type Slots = { home: Slot; poster: Slot; popup: Slot };
const defaults: Slots = { home: {enabled:false,code:"",width:728,height:90}, poster:{enabled:false,code:"",width:300,height:100}, popup:{enabled:false,code:"",width:420,height:320} };
const names: {key:keyof Slots;title:string;description:string}[] = [
 {key:"home",title:"Home page banner",description:"Displays below the hero slider and above the movie sections."},
 {key:"poster",title:"Inside movie posters",description:"Displays as a small overlay inside each movie poster card."},
 {key:"popup",title:"Popup / Pop-under",description:"Shows a closable ad popup after a visitor spends 7 seconds on the website. Script pop-under behavior depends on the Adsterra code and browser restrictions."}
];
export function AdsManagerForm({initial}:{initial:Partial<Slots>}) {
 const [slots,setSlots]=useState<Slots>({...defaults,...initial});
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
 function update(key:keyof Slots,field:keyof Slot,value:string|number|boolean){setSlots(old=>({...old,[key]:{...old[key],[field]:value}}));}
 async function save(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");setError("");try{const response=await fetch("/api/admin/ads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slots})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to save ads.");setMessage("Advertisement settings saved successfully.");}catch(err){setError(err instanceof Error?err.message:"Unable to save ads.");}finally{setBusy(false);}}
 return <form className="panel ads-manager-form" onSubmit={save}>
  <div className="ads-manager-note"><Megaphone size={19}/><div><strong>Adsterra Ad Manager</strong><span>Paste the full Adsterra HTML / JavaScript ad code. Set the actual banner width and height for each placement.</span></div></div>
  {names.map(({key,title,description})=><section className="ad-editor-section" key={key}>
   <div className="ad-editor-heading"><div><h2>{title}</h2><p>{description}</p></div><label className="ad-enabled-toggle"><input type="checkbox" checked={slots[key].enabled} onChange={e=>update(key,"enabled",e.target.checked)}/> Enable</label></div>
   <label>Adsterra code<textarea value={slots[key].code} onChange={e=>update(key,"code",e.target.value)} rows={6} placeholder="Paste your Adsterra ad code here..."/></label>
   <div className="ad-size-fields"><label>Width (px)<input type="number" min="100" max="1200" value={slots[key].width} onChange={e=>update(key,"width",Number(e.target.value))}/></label><label>Height (px)<input type="number" min="50" max="1200" value={slots[key].height} onChange={e=>update(key,"height",Number(e.target.value))}/></label></div>
  </section>)}
  {message?<p className="form-success">{message}</p>:null}{error?<p className="form-error">{error}</p>:null}
  <button className="button button-primary" disabled={busy}>{busy?<LoaderCircle className="spin" size={16}/>:<Save size={16}/>} Save advertisement settings</button>
 </form>;
}
