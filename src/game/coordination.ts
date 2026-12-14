// Web Locks detect closed documents. IndexedDB decides every write.
let mine="",observed:unknown
export function permitted(owner:unknown,key:string,expected?:unknown){
return key!==""&&(owner===key||owner===expected)
}
export async function prepare(db:IDBDatabase,take:boolean){
 const id=Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-")
 let expected=take?observed:undefined
 if(!take){
 const current=await new Promise<unknown>((resolve,reject)=>{
 const q=db.transaction("save").objectStore("save").get("controller")
 q.onsuccess=()=>resolve(q.result)
 q.onerror=()=>reject(q.error)
 })
 if(typeof current==="string"&&current.startsWith("web:")&&navigator.locks){
 try{if(await navigator.locks.request(current,{ifAvailable:true},lock=>!!lock))expected=current}catch{/* Offer takeover. */}
 }
 try{if(current===sessionStorage.getItem("seduh.return")&&current)expected=current
 sessionStorage.removeItem("seduh.return")}catch{/* Explicit takeover remains available. */}
 }
 let release=()=>{}
 let key="tab:"+id
 if(navigator.locks){
 try{
 const held=new Promise<void>(r=>{release=r})
 await new Promise<void>((resolve,reject)=>{
 void navigator.locks.request("web:"+id,()=>{key="web:"+id;resolve();return held}).catch(reject)
 })
 }catch{/* WebView can restrict Web Locks. */}
 }
 return {key,expected,release}
}
type Claim=Awaited<ReturnType<typeof prepare>>
export function fence(store:IDBObjectStore,owner:unknown,claim?:Claim){
 if(!claim)return !!mine&&mine===owner
 if(!permitted(owner,claim.key,claim.expected)){observed=owner;return false}
 store.put(claim.key,"controller")
 return true
}
export function announce(claim:Claim){
 mine=claim.key
 window.addEventListener("pagehide",()=>{claim.release();try{sessionStorage.setItem("seduh.return",claim.key)}catch{/* takeover */}},{once:true})
 try{localStorage.setItem("seduh.control",mine)}catch{/* IDB remains authoritative. */}
}
