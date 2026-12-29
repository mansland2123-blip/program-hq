const {contextBridge,ipcRenderer:i}=require('electron');const o={front:()=>i.send('front')};
for(const n of['start','info','pickDir','pickFile','read','starter','setKey','setModel','setBase','setProvider','models','setFeed','checkUpdate','updateFile','restart','ready','ask','launch','keyPage','transfer','staff','logos','backups','restore'])o[n]=(...a)=>i.invoke(n,...a);
contextBridge.exposeInMainWorld('hq',o);
