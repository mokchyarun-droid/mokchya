export async function uploadCommunityFile(file:File):Promise<{url:string;type:"image"|"video"}>{
 const init=await fetch("/api/admin/community-upload",{method:"POST",headers:{"Content-Type":"application/json"},
  body:JSON.stringify({name:file.name,size:file.size})});
 const data=await init.json();
 if(!init.ok)throw new Error(data.error||"Unable to start upload.");
 const res=await fetch(data.uploadUrl,{method:"PUT",headers:{"Content-Type":data.contentType},body:file});
 if(!res.ok)throw new Error("Storage rejected the file. Check the bucket size and file type settings.");
 return {url:data.url,type:data.type};
}
