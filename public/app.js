let sessionToken = null, selected = null;

const $ = id => document.getElementById(id);
function show(id){$(id).classList.remove("hidden")}
function hide(id){$(id).classList.add("hidden")}

$("startBtn").onclick = async () => {
  $("startError").textContent = "";
  const name=$("name").value.trim(), id=$("cid").value.trim();
  if(!name || !id){ $("startError").textContent="Preencha nome e ID."; return; }
  $("startBtn").disabled=true;
  try{
    const r=await fetch(`/api/start?name=${encodeURIComponent(name)}&id=${encodeURIComponent(id)}`);
    const d=await r.json(); if(!r.ok) throw new Error(d.error);
    sessionToken=d.token;
    sessionStorage.setItem("pm_session", sessionToken);
    $("candidate").textContent=name;
    hide("start"); show("quiz"); loadQuestion();
  }catch(e){$("startError").textContent=e.message;$("startBtn").disabled=false}
};

async function loadQuestion(){
  selected=null; $("confirmBtn").disabled=true; $("answerError").textContent="";
  const r=await fetch("/api/question",{headers:{"x-session-token":sessionToken}});
  const d=await r.json();
  if(!r.ok){$("answerError").textContent=d.error;return}
  $("counter").textContent=`Pergunta ${d.number} de ${d.total}`;
  $("bar").style.width=((d.number-1)/d.total*100)+"%";
  $("qtext").textContent=d.text;
  const box=$("options"); box.innerHTML="";
  d.options.forEach((text,i)=>{
    const b=document.createElement("button"); b.className="option"; b.type="button";
    b.innerHTML=`<span>${String.fromCharCode(65+i)}</span><em>${text}</em>`;
    b.onclick=()=>{document.querySelectorAll(".option").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");selected=i;$("confirmBtn").disabled=false};
    box.appendChild(b);
  });
}
$("confirmBtn").onclick=async()=>{
  if(selected===null)return;
  $("confirmBtn").disabled=true; $("answerError").textContent="";
  const r=await fetch("/api/answer",{method:"POST",headers:{"Content-Type":"application/json","x-session-token":sessionToken},body:JSON.stringify({answer:selected})});
  const d=await r.json();
  if(!r.ok){$("answerError").textContent=d.error;$("confirmBtn").disabled=false;return}
  if(d.finished){hide("quiz");show("done");$("bar").style.width="100%";sessionStorage.removeItem("pm_session")}
  else loadQuestion();
};
window.addEventListener("beforeunload",()=>{});
