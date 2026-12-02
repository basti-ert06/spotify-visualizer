const $=s=>document.querySelector(s);
const state={token:null,refreshTimer:null,clientId:localStorage.getItem("sv_client_id")||"",redirectUri:localStorage.getItem("sv_redirect_uri")||location.href.split("?")[0].split("#")[0],trackId:null};
const bars=$("#bars");
for(let i=0;i<45;i++){const b=document.createElement("i");b.className="bar";b.style.setProperty("--height",`${20+Math.random()*78}%`);b.style.setProperty("--duration",`${450+Math.random()*950}ms`);b.style.setProperty("--delay",`${-Math.random()*1300}ms`);bars.appendChild(b)}
function setStatus(s){$("#status").textContent=s.toUpperCase()}
function b64url(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
async function sha256(v){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))}
function randomString(n=64){const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,x=>("0"+x.toString(16)).slice(-2)).join("")}
function config(){return {client_id:state.clientId,redirect_uri:state.redirectUri,response_type:"code",code_challenge_method:"S256",code_challenge:sessionStorage.getItem("sv_challenge"),scope:"user-read-currently-playing user-read-playback-state user-modify-playback-state"}}
async function connect(){
 if(!state.clientId){$("#settings").showModal();return}
 const verifier=randomString(64);sessionStorage.setItem("sv_verifier",verifier);
 const challenge=b64url(await sha256(verifier));sessionStorage.setItem("sv_challenge",challenge);
 const p=new URLSearchParams({...config(),code_challenge:challenge,state:randomString(16)});
 location.href="https://accounts.spotify.com/authorize?"+p.toString();
}
async function callback(){
 const q=new URLSearchParams(location.search),code=q.get("code"),err=q.get("error");
 if(err){setStatus("Anmeldung abgebrochen");history.replaceState({}, "",state.redirectUri);return}
 if(!code)return;
 const body=new URLSearchParams({client_id:state.clientId,grant_type:"authorization_code",code,redirect_uri:state.redirectUri,code_verifier:sessionStorage.getItem("sv_verifier")||""});
 try{const r=await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});const d=await r.json();if(!r.ok)throw Error(d.error_description||d.error);state.token=d.access_token;sessionStorage.setItem("sv_token",d.access_token);sessionStorage.setItem("sv_exp",Date.now()+d.expires_in*1000);if(d.refresh_token)localStorage.setItem("sv_refresh",d.refresh_token);history.replaceState({}, "",state.redirectUri);startPolling()}catch(e){setStatus("Spotify-Login fehlgeschlagen");alert("Spotify-Login: "+e.message)}
}
async function refreshToken(){
 const body=new URLSearchParams({client_id:state.clientId,grant_type:"refresh_token",refresh_token:localStorage.getItem("sv_refresh")||""});
 const r=await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});const d=await r.json();if(!r.ok)throw Error(d.error_description||d.error);state.token=d.access_token;sessionStorage.setItem("sv_token",d.access_token);sessionStorage.setItem("sv_exp",Date.now()+d.expires_in*1000);if(d.refresh_token)localStorage.setItem("sv_refresh",d.refresh_token)
}
async function getToken(){if(!state.token)state.token=sessionStorage.getItem("sv_token");if(!state.token)throw Error("Bitte zuerst Spotify verbinden.");if(Date.now()>Number(sessionStorage.getItem("sv_exp")||0)-60000){if(localStorage.getItem("sv_refresh"))await refreshToken();else throw Error("Sitzung abgelaufen. Bitte erneut verbinden.")}return state.token}
async function poll(){
 try{const t=await getToken();const r=await fetch("https://api.spotify.com/v1/me/player/currently-playing",{headers:{Authorization:"Bearer "+t}});if(r.status===204){setStatus("Nichts wird abgespielt");return}if(r.status===401){sessionStorage.removeItem("sv_token");state.token=null;throw Error("Bitte erneut mit Spotify verbinden.")}if(!r.ok)throw Error("Spotify API meldet "+r.status);const d=await r.json();if(!d.item){setStatus("Kein Titel");return}const item=d.item;$("#title").textContent=item.name;$("#artist").textContent=item.artists?.map(a=>a.name).join(", ")||"";$("#album").textContent=item.album?.name||"";if(item.album?.images?.[0]?.url)$("#art").src=item.album.images[0].url;if(item.id!==state.trackId){state.trackId=item.id;const hue=(item.id.split("").reduce((a,c)=>a+c.charCodeAt(0),0)*7)%360;document.documentElement.style.setProperty("--glow",`hsl(${hue} 55% 40%)`);document.documentElement.style.setProperty("--backdrop",`radial-gradient(circle at 50% 40%,hsl(${hue} 45% 28% / .48),transparent 58%)`)}setStatus(d.is_playing?"Spotify verbunden · spielt":"Spotify verbunden · pausiert");$("#welcome").classList.add("hidden")
 }catch(e){setStatus("Verbindung prüfen");console.warn(e)}
}
function startPolling(){if(state.refreshTimer)clearInterval(state.refreshTimer);poll();state.refreshTimer=setInterval(poll,15000);$("#welcome").classList.add("hidden")}
async function playerAction(action){try{const t=await getToken();const r=await fetch("https://api.spotify.com/v1/me/player/"+action,{method:"POST",headers:{Authorization:"Bearer "+t}});if(!r.ok&&r.status!==204)throw Error("Aktion nicht möglich ("+r.status+"). Ist ein Spotify-Gerät aktiv?");setTimeout(poll,1200)}catch(e){alert(e.message)}}
$("#connect").onclick=connect;$("#settingsBtn").onclick=()=>{$("#clientId").value=state.clientId;$("#redirectUri").value=state.redirectUri;$("#settings").showModal()};
$("#save").onclick=e=>{e.preventDefault();state.clientId=$("#clientId").value.trim();state.redirectUri=$("#redirectUri").value.trim();localStorage.setItem("sv_client_id",state.clientId);localStorage.setItem("sv_redirect_uri",state.redirectUri);$("#settings").close();connect()};
$("#disconnect").onclick=()=>{localStorage.removeItem("sv_refresh");sessionStorage.removeItem("sv_token");state.token=null;$("#welcome").classList.remove("hidden");setStatus("Getrennt")};
$("#prev").onclick=()=>playerAction("previous");$("#next").onclick=()=>playerAction("next");$("#play").onclick=()=>window.open("https://open.spotify.com","_blank","noopener");
$("#clock").textContent=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit"}).format(new Date());setInterval(()=>$("#clock").textContent=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit"}).format(new Date()),30000);
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.warn));
callback();if(sessionStorage.getItem("sv_token"))startPolling();
