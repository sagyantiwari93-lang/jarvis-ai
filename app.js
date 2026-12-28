const promptBox=document.querySelector("#prompt"),messages=document.querySelector("#messages");
let lastReply="";let saved=JSON.parse(localStorage.getItem("jarvisHistory")||"[]");
function bubble(who,text,isUser=false){let d=document.createElement("div");d.className="bubble"+(isUser?" user":"");let label=document.createElement("div");label.className="who";label.textContent=who;let body=document.createElement("div");body.textContent=text;d.append(label,body);messages.append(d);messages.scrollTop=messages.scrollHeight;return d}
async function send(){
  let text=promptBox.value.trim();
  if(!text)return;
  promptBox.value="";
  bubble("BOSS",text,true);

  let reply="Connecting to JARVIS...";

  try {
    const response=await fetch("https://jarvis-backend.sagyantiwari93.workers.dev",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message:text})
    });
    const data=await response.json();
    reply=data.reply || "No response received.";
  } catch(error) {
    reply="Connection error. Please try again.";
  }

  lastReply=reply;
  bubble("J.A.R.V.I.S.",reply);
  saved.push({q:text,a:reply,time:Date.now()});
  localStorage.setItem("jarvisHistory",JSON.stringify(saved));
}
document.querySelector("#send").onclick=send;promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
document.querySelectorAll(".suggest").forEach(b=>b.onclick=()=>{promptBox.value=b.textContent.replace(/^.+? /,"");promptBox.focus()});
document.querySelector("#newChat").onclick=()=>{messages.innerHTML="";promptBox.value="";lastReply=""};
document.querySelector("#historyBtn").onclick=()=>{messages.innerHTML="";if(!saved.length){bubble("J.A.R.V.I.S.","No saved conversations yet.");return}saved.slice(-20).forEach(x=>{bubble("BOSS",x.q,true);bubble("J.A.R.V.I.S.",x.a)})};
document.querySelectorAll(".tool").forEach(b=>b.onclick=()=>{promptBox.value=`Help me with ${b.dataset.tool.toLowerCase()}: `;promptBox.focus()});
let recognition;const mic=document.querySelector("#mic"),state=document.querySelector("#voiceState");
if("webkitSpeechRecognition"in window||"SpeechRecognition"in window){let SR=window.SpeechRecognition||window.webkitSpeechRecognition;recognition=new SR();recognition.lang="en-GB";recognition.interimResults=false;recognition.onstart=()=>state.textContent="LISTENING…";recognition.onresult=e=>{promptBox.value=e.results[0][0].transcript;state.textContent="VOICE READY"};recognition.onerror=()=>state.textContent="MIC ERROR / PERMISSION";recognition.onend=()=>state.textContent="VOICE READY";mic.onclick=()=>recognition.start()}else{mic.onclick=()=>{state.textContent="VOICE INPUT NOT SUPPORTED IN THIS BROWSER";bubble("J.A.R.V.I.S.","Your browser does not support speech recognition. Try a supported browser or type your message.")}}
document.querySelector("#speak").onclick=()=>{if(!lastReply){state.textContent="NO REPLY TO SPEAK";return}if(!("speechSynthesis"in window)){state.textContent="SPEECH NOT SUPPORTED";return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(lastReply);u.lang="en-GB";let voices=speechSynthesis.getVoices();let v=voices.find(x=>/en-GB/i.test(x.lang)&&/male|daniel|george/i.test(x.name))||voices.find(x=>/en-GB/i.test(x.lang));if(v)u.voice=v;u.onstart=()=>state.textContent="SPEAKING…";u.onend=()=>state.textContent="VOICE READY";speechSynthesis.speak(u)};
document.querySelector("#stop").onclick=()=>{speechSynthesis.cancel();state.textContent="SPEECH STOPPED"};
