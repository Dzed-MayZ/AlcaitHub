/* ===== v0.47: offline + status koneksi ===== */
const OFF=(function(){
  const DB="alcait_offline",ST="q";let dbp=null;
  function open(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e);}});dbp.catch(()=>{dbp=null;});return dbp;}
  async function put(k,v){try{const d=await open();d.transaction(ST,"readwrite").objectStore(ST).put({v,t:Date.now()},k);}catch(e){}}
  async function get(k){try{const d=await open();return await new Promise(res=>{const r=d.transaction(ST).objectStore(ST).get(k);r.onsuccess=()=>res(r.result?r.result.v:undefined);r.onerror=()=>res(undefined);});}catch(e){return undefined;}}
  async function clear(){try{const d=await open();d.transaction(ST,"readwrite").objectStore(ST).clear();}catch(e){}}
  function isNetErr(e){return navigator.onLine===false||/failed to fetch|networkerror|network request|load failed|fetch/i.test(String((e&&e.message)||e||""));}
  return{put,get,clear,isNetErr};
})();
function offlineStoredUser(){
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){const j=JSON.parse(localStorage.getItem(k));if(j&&j.user&&j.user.id)return j.user;}}}catch(e){}
  return null;
}
document.addEventListener("DOMContentLoaded",()=>{
  const pill=document.getElementById("netPill"),banner=document.getElementById("netBanner");
  function upd(first){
    const on=navigator.onLine!==false;
    document.body.classList.toggle("is-offline",!on);
    if(pill){pill.classList.toggle("off",!on);pill.querySelector("b").textContent=on?"Online":"Offline";pill.title=on?"Terhubung ke internet":"Tidak ada internet. Data tersimpan tetap bisa dibuka.";}
    if(banner)banner.hidden=on;
    if(!first&&typeof showToast==="function")showToast(on?"Kembali online.":"Anda sedang offline. Data yang tersimpan tetap bisa dibuka.");
    if(on&&!first&&window.alcaitOnBackOnline)window.alcaitOnBackOnline();
  }
  upd(true);
  window.addEventListener("online",()=>upd(false));
  window.addEventListener("offline",()=>upd(false));
  const btn=document.getElementById("offlineBtn");
  if(btn)btn.addEventListener("click",async()=>{
    if(!("caches" in window)){showToast("Browser ini belum mendukung penyimpanan offline.");return;}
    if(navigator.onLine===false){showToast("Perlu internet untuk menyimpan data.");return;}
    if(btn.disabled)return;btn.disabled=true;const label=btn.textContent;
    const mc=["blocks","items","recipes","entities","biomes","enchants","effects","foods"],be=["blocks","items","recipes","entities","biomes","enchants","effects"];
    const urls=["Assets/mc/icons.png"].concat(mc.map(x=>"Assets/mc/"+x+".json"),be.map(x=>"Assets/mc/be/"+x+".json"));
    let done=0,bytes=0,fail=0;
    try{
      try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}
      const c=await caches.open("alcaithub-data-v2");
      for(const u of urls){
        btn.textContent="⬇ Menyimpan "+(done+1)+"/"+urls.length+"…";
        try{const r=await fetch(u,{cache:"reload"});if(!r.ok)throw 0;const b=await r.clone().blob();bytes+=b.size;await c.put(u,r);}catch(e){fail++;}
        done++;
      }
      try{localStorage.setItem("alcait_offline_saved",String(Date.now()));}catch(e){}
      showToast(fail?"Tersimpan sebagian ("+(urls.length-fail)+"/"+urls.length+" file). Coba lagi saat koneksi stabil.":"Tersimpan untuk offline ("+(bytes/1048576).toFixed(1)+" MB): data & ikon Minecraft.");
    }catch(e){showToast("Gagal menyimpan: "+(e&&e.message||e));}
    btn.textContent=label;btn.disabled=false;
  });
});
(function(){
  const KEY="alcait_theme",NAMES={auto:"Otomatis",light:"Terang",dark:"Gelap"},ORDER=["auto","light","dark"];
  function get(){try{const v=localStorage.getItem(KEY);return NAMES[v]?v:"auto";}catch(e){return "auto";}}
  function apply(m){const r=document.documentElement;if(m==="auto")r.removeAttribute("data-theme");else r.setAttribute("data-theme",m);
    const mc=document.querySelector('meta[name="theme-color"]');
    const dark=m==="dark"||(m==="auto"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);
    if(mc)mc.setAttribute("content",dark?"#1d1124":"#35213f");
    const b=document.getElementById("themeBtn");if(b)b.textContent="◐ Tema: "+NAMES[m];}
  apply(get());
  document.addEventListener("DOMContentLoaded",()=>{apply(get());const b=document.getElementById("themeBtn");
    if(b)b.addEventListener("click",e=>{e.stopPropagation();const n=ORDER[(ORDER.indexOf(get())+1)%3];try{localStorage.setItem(KEY,n);}catch(x){}apply(n);});});
  if(window.matchMedia)try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>apply(get()));}catch(e){}
})();
(function(){
  const el=document.getElementById("splash"),v=document.getElementById("splashVid");
  if(!el||!v)return;
  let done=false;
  function close(){if(done)return;done=true;el.classList.add("hide");setTimeout(()=>el.remove(),450);try{sessionStorage.setItem("alcait_splash","1");}catch(e){}}
  let seen=false;try{seen=sessionStorage.getItem("alcait_splash")==="1";}catch(e){}
  const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(seen||reduce){el.remove();return;}
  el.addEventListener("click",close);
  v.addEventListener("ended",()=>setTimeout(close,250));
  v.addEventListener("error",close);
  setTimeout(close,5000);
  const p=v.play();if(p&&p.catch)p.catch(close);
})();
/* Alcait - app.js (v0.38) */
const SUPABASE_URL = "https://prcsvohwaqtqskueakhj.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_4Jqyd3j7AUAMDpXAxDrezw_i9cRFhEl";
    let supabaseClient = null;
    let supabaseReadyPromise = null;

    // Load Supabase JS on demand, with a CDN fallback. This prevents a blocked
    // CDN from stopping the rest of the page's buttons and navigation.
    function ensureSupabaseClient(){
      if(supabaseClient) return Promise.resolve(supabaseClient);
      if(supabaseReadyPromise) return supabaseReadyPromise;
      supabaseReadyPromise = new Promise((resolve,reject)=>{
        const sources = [
          "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4",
          "https://unpkg.com/@supabase/supabase-js@2.45.4"
        ];
        let index = 0;
        const loadNext = () => {
          if(window.supabase?.createClient){
            try{
              supabaseClient = window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
              resolve(supabaseClient);
            }catch(error){reject(error);}
            return;
          }
          if(index >= sources.length){
            supabaseReadyPromise = null;
            reject(new Error("Library Supabase tidak dapat dimuat. Periksa koneksi internet atau buka file melalui browser."));
            return;
          }
          const script = document.createElement("script");
          script.src = sources[index++];
          script.async = true;
          script.onload = loadNext;
          script.onerror = loadNext;
          document.head.appendChild(script);
        };
        loadNext();
      });
      return supabaseReadyPromise;
    }
    let currentUser = null;
    let authMode = "login";
    const pages = ["home","login","profile","edit","about","global-chat","party","guide","developer","game","mh","mc"];
    let authState = {loggedIn:false,role:"guest"};
    let activeGame=null;
    const drawer = document.getElementById("drawer");
    const backdrop = document.getElementById("backdrop");
    const toast = document.getElementById("toast");
    let toastTimer;
    let profile = {username:"",ign:"",job:"",level:"",server:"",hours:"",avatar:""};
    let communities = [];
    let activeRoom = "global";
    let activeCommunityId = null;
    let lastMessageAt = 0;
    let pendingAvatar = "";
    let currentPage = "home";
    let unreadNotificationChannel = null;
    let unreadNotificationUserId = null;
    let unreadPartyIds = new Set();
    let globalChatUnread = false;
    let chatUnreadFrom = null;
    let partyChatUnread = false;

    function unreadStorageKey(type){return "alcait_"+type+"_read_"+(currentUser?.id||"guest");}
    function getReadTimestamp(type){
      const key=unreadStorageKey(type),saved=localStorage.getItem(key);
      if(saved)return saved;
      const now=new Date().toISOString();localStorage.setItem(key,now);return now;
    }
    function setUnreadDot(type,value){
      if(type==="global")globalChatUnread=!!value;else partyChatUnread=!!value;
      const el=document.getElementById(type==="global"?"globalChatUnreadDot":"partyUnreadDot");
      if(el)el.hidden=!value;
    }
    function markChatRead(type){
      if(!currentUser)return;
      localStorage.setItem(unreadStorageKey(type),new Date().toISOString());
      setUnreadDot(type,false);
    }
    function partyChatIsOpen(){return currentPage==="party"&&partyTab==="mine"&&!!myParty();}
    async function refreshPartyUnread(){
      if(!supabaseClient||!currentUser)return;
      const {data,error}=await supabaseClient.from("party_members").select("party_id").eq("player_id",currentUser.id);
      if(error)throw error;
      unreadPartyIds=new Set((data||[]).map(row=>row.party_id));
      if(!unreadPartyIds.size){setUnreadDot("party",false);return;}
      const {count,error:countError}=await supabaseClient.from("party_messages").select("id",{count:"exact",head:true})
        .in("party_id",[...unreadPartyIds]).gt("created_at",getReadTimestamp("party")).neq("sender_id",currentUser.id);
      if(countError)throw countError;
      setUnreadDot("party",(count||0)>0);
    }
    async function startUnreadNotifications(){
      if(!currentUser)return;
      const client=await ensureSupabaseClient();
      if(unreadNotificationChannel&&unreadNotificationUserId===currentUser.id)return;
      if(unreadNotificationChannel){client.removeChannel(unreadNotificationChannel);unreadNotificationChannel=null;}
      unreadNotificationUserId=currentUser.id;
      getReadTimestamp("global");getReadTimestamp("party");
      unreadNotificationChannel=client.channel("alcait-unread-"+currentUser.id)
        .on("postgres_changes",{event:"INSERT",schema:"public",table:"global_chat_messages"},payload=>{
          if(payload.new?.sender_id===currentUser?.id)return;
          if(currentPage==="global-chat"&&activeRoom==="global")markChatRead("global");else setUnreadDot("global",true);
        })
        .on("postgres_changes",{event:"INSERT",schema:"public",table:"party_messages"},payload=>{
          if(payload.new?.sender_id===currentUser?.id||!unreadPartyIds.has(payload.new?.party_id))return;
          if(partyChatIsOpen())markChatRead("party");else setUnreadDot("party",true);
        })
        .on("postgres_changes",{event:"*",schema:"public",table:"party_members",filter:"player_id=eq."+currentUser.id},()=>refreshPartyUnread().catch(()=>{}))
        .on("postgres_changes",{event:"INSERT",schema:"public",table:"notifications",filter:"user_id=eq."+currentUser.id},payload=>onNewNotif(payload.new).catch(()=>{}))
        .subscribe();
      loadNotifications().catch(()=>{});
      try{
        const {count,error}=await client.from("global_chat_messages").select("id",{count:"exact",head:true})
          .gt("expires_at",new Date().toISOString()).gt("created_at",getReadTimestamp("global")).neq("sender_id",currentUser.id);
        if(error)throw error;
        setUnreadDot("global",(count||0)>0);
        await refreshPartyUnread();
      }catch(error){console.warn("Unread chat status unavailable:",error.message||error);}
    }
    function stopUnreadNotifications(){
      if(unreadNotificationChannel&&supabaseClient)supabaseClient.removeChannel(unreadNotificationChannel);
      unreadNotificationChannel=null;unreadNotificationUserId=null;unreadPartyIds.clear();
      setUnreadDot("global",false);setUnreadDot("party",false);
      notifs=[];renderNotifBadge();renderNotifPanel();
      const nb=document.getElementById("notifBtn"),np=document.getElementById("notifPanel");if(nb)nb.hidden=true;if(np)np.hidden=true;
    }

    /* ---- Notifikasi (tag, reply, panggilan party) ---- */
    let notifs=[];
    const NOTIF_SELECT="id,type,actor_id,ref_id,body,created_at,read_at,actor:profiles!notifications_actor_id_fkey(ingame_name)";
    function notifUnreadCount(){return notifs.filter(n=>!n.read_at).length;}
    function renderNotifBadge(){
      const c=document.getElementById("notifCount");if(!c)return;
      const n=notifUnreadCount();c.hidden=!n;c.textContent=n>9?"9+":String(n);
    }
    function notifParts(n){
      const who=(n.actor&&n.actor.ingame_name)||"Seseorang";
      if(n.type==="tag")return [who,"menandai kamu di Global Chat"];
      if(n.type==="reply")return [who,"membalas pesanmu di Global Chat"];
      return [who,"memanggil kamu ke party/run"];
    }
    function timeAgo(v){
      const s=Math.max(0,Math.round((Date.now()-new Date(v).getTime())/1000));
      if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" mnt lalu";
      if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu";
    }
    function renderNotifPanel(){
      const list=document.getElementById("notifList");if(!list)return;
      list.replaceChildren();
      renderNotifBadge();
      if(!notifs.length){list.appendChild(mk("div","party-note","Belum ada notifikasi."));return;}
      notifs.forEach(n=>{
        const [who,what]=notifParts(n);
        const row=document.createElement("button");row.type="button";row.className="notif-item"+(n.read_at?"":" unread");
        const top=mk("div","notif-top");top.append(mk("b","",who),document.createTextNode(" "+what));
        row.appendChild(top);
        if(n.body)row.appendChild(mk("div","notif-body",n.type==="party_ping"?"Party: "+n.body:n.body));
        row.appendChild(mk("small","",timeAgo(n.created_at)));
        row.addEventListener("click",()=>openNotif(n));
        list.appendChild(row);
      });
    }
    async function loadNotifications(){
      if(!currentUser||!supabaseClient)return;
      const {data,error}=await supabaseClient.from("notifications").select(NOTIF_SELECT).order("created_at",{ascending:false}).limit(40);
      if(error)throw error;
      notifs=data||[];
      const nb=document.getElementById("notifBtn");if(nb)nb.hidden=false;
      renderNotifPanel();
      refreshPushButton();
    }
    async function markNotifsRead(ids){
      const now=new Date().toISOString();
      notifs.forEach(n=>{if(ids.includes(n.id))n.read_at=now;});renderNotifPanel();
      const {error}=await supabaseClient.from("notifications").update({read_at:now}).in("id",ids).is("read_at",null);
      if(error)console.warn("Gagal menandai notifikasi:",error.message);
    }
    function openNotif(n){
      if(!n.read_at)markNotifsRead([n.id]);
      document.getElementById("notifPanel").hidden=true;
      if(n.type==="party_ping"){partyTab="mine";navigate("party");}else navigate("global-chat");
    }
    async function onNewNotif(row){
      if(!row||notifs.some(n=>n.id===row.id))return;
      const {data}=await supabaseClient.from("notifications").select(NOTIF_SELECT).eq("id",row.id).maybeSingle();
      const n=data||row;notifs.unshift(n);renderNotifPanel();
      const [who,what]=notifParts(n);
      showToast("🔔 "+who+" "+what);
      if("Notification" in window&&Notification.permission==="granted"&&document.hidden){
        try{const reg=await navigator.serviceWorker.ready;reg.showNotification("AlcaitHub",{body:who+" "+what,icon:"Assets/alcaithub-mark-192.png",tag:"alcait-"+n.type,data:{type:n.type}});}catch(e){}
      }
    }
    /* ---- Web Push: notifikasi saat aplikasi tertutup ---- */
    const pushSupported=()=>("serviceWorker" in navigator)&&("PushManager" in window)&&("Notification" in window);
    function b64ToBytes(b64){
      const pad="=".repeat((4-b64.length%4)%4),raw=atob((b64+pad).replace(/-/g,"+").replace(/_/g,"/"));
      return Uint8Array.from(raw,c=>c.charCodeAt(0));
    }
    async function pushSubscribeThisDevice(){
      const reg=await navigator.serviceWorker.ready;
      let sub=await reg.pushManager.getSubscription();
      if(!sub){
        const res=await fetch(SUPABASE_URL+"/functions/v1/alcait-push");
        const {publicKey}=await res.json();
        if(!publicKey)throw new Error("Kunci push tidak tersedia");
        sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToBytes(publicKey)});
      }
      const j=sub.toJSON();
      const {error}=await supabaseClient.rpc("push_subscribe",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});
      if(error)throw error;
      return true;
    }
    async function pushUnsubscribeThisDevice(){
      try{
        if(!pushSupported())return;
        const reg=await navigator.serviceWorker.getRegistration();
        const sub=reg&&await reg.pushManager.getSubscription();
        if(sub)await supabaseClient.rpc("push_unsubscribe",{p_endpoint:sub.endpoint});
      }catch(e){}
    }
    async function refreshPushButton(){
      const dv=document.getElementById("notifDevice");if(!dv)return;
      if(!pushSupported()){dv.hidden=true;return;}
      if(Notification.permission==="granted"){
        try{await pushSubscribeThisDevice();dv.hidden=true;}catch(e){dv.hidden=false;}
      }else dv.hidden=Notification.permission==="denied";
    }
    (function setupNotifUi(){
      const btn=document.getElementById("notifBtn"),panel=document.getElementById("notifPanel");
      if(!btn||!panel)return;
      btn.addEventListener("click",e=>{e.stopPropagation();panel.hidden=!panel.hidden;if(!panel.hidden)loadNotifications().catch(()=>{});});
      document.addEventListener("click",e=>{if(!panel.hidden&&!panel.contains(e.target)&&e.target!==btn)panel.hidden=true;});
      document.addEventListener("keydown",e=>{if(e.key==="Escape")panel.hidden=true;});
      document.getElementById("notifReadAll").addEventListener("click",()=>{const ids=notifs.filter(n=>!n.read_at).map(n=>n.id);if(ids.length)markNotifsRead(ids);});
      document.getElementById("notifDevice").addEventListener("click",async()=>{
        try{
          const r=await Notification.requestPermission();
          if(r!=="granted"){showToast("Izin notifikasi ditolak. Aktifkan lewat pengaturan situs di browser.");refreshPushButton();return;}
          await pushSubscribeThisDevice();
          showToast("Notifikasi aktif. Tetap masuk walau aplikasi ditutup.");
        }catch(e){showToast("Gagal mengaktifkan notifikasi: "+(e.message||e));}
        refreshPushButton();
      });
    })();

    function showToast(message){
      toast.textContent = message;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(()=>toast.classList.remove("show"),2400);
    }
    function closeDrawer(){
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
    }
    /* v0.40: konteks game (navbar & tema per game) */
    const GAME_SUB={alchemia:"ALCHEMIA STORY",mh:"MONSTER HUNTER",minecraft:"MINECRAFT",roblox:"ROBLOX"};
    const CTX_PAGES={guide:"alchemia",party:"alchemia","global-chat":"alchemia",mh:"mh",mc:"minecraft"};
    function applyGameContext(){
      const b=document.body,g=authState.loggedIn?activeGame:null;
      ["alchemia","mh","simple"].forEach(k=>b.classList.remove("ctx-"+k));
      if(g==="alchemia")b.classList.add("ctx-alchemia");
      else if(g==="mh")b.classList.add("ctx-mh");
      else if(g)b.classList.add("ctx-simple");
      b.classList.toggle("theme-mh",g==="mh"&&currentPage==="mh");
      const sub=document.getElementById("brandSub");if(sub)sub.textContent=g?"COMMUNITY HUB · "+(GAME_SUB[g]||""):"COMMUNITY HUB";
    }
    function navigate(page){
      if(!pages.includes(page)) return;
      const guestAllowed=["home","login"];
      if(!authState.loggedIn && !guestAllowed.includes(page)){
        page="login";
        showToast("Silakan login untuk mengakses fitur komunitas.");
      }
      if(page==="developer" && authState.role!=="developer"){
        page=authState.loggedIn?"home":"login";
        showToast("Developer access required.");
      }
      currentPage=page;
      if(page==="home"||page==="login")activeGame=null;
      else if(CTX_PAGES[page])activeGame=CTX_PAGES[page];
      applyGameContext();
      document.body.classList.toggle("home-reference",page==="home");
      document.body.classList.toggle("chat-page-active",page==="global-chat");
      document.querySelectorAll(".page").forEach(el=>el.classList.toggle("active",el.id==="page-"+page));
      document.querySelectorAll("[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
      document.querySelectorAll("[data-nav]").forEach(el=>el.classList.toggle("active",el.dataset.nav===page));
      closeDrawer();
      window.scrollTo({top:0,behavior:"instant"});
      if(page==="developer") refreshDeveloperDashboard();
      if(page==="global-chat"){if(activeRoom==="global"){chatUnreadFrom=getReadTimestamp("global");markChatRead("global");}loadChatData();}
      else stopChatRealtime();
      if(page==="party")loadParty();else stopPartyRealtime();
      if(page==="guide")loadGuide();
      if(page==="mh")loadMh();
      if(page==="mc")loadMc();
      saveNav();
    }
    /* v0.33: ingat halaman terakhir agar tidak balik ke Home */
    const NAV_KEY="alcait_nav_v1";let navRestored=false,navGame="";
    function saveNav(y){
      try{
        const s={page:currentPage,game:navGame,gt:typeof guideTab!=="undefined"?guideTab:"boss",gb:typeof guideBoss!=="undefined"?guideBoss:null,gc:typeof guideCat!=="undefined"?guideCat:"",y:typeof y==="number"?y:(currentPage===lastNavPage?window.scrollY:0),t:Date.now()};
        lastNavPage=currentPage;localStorage.setItem(NAV_KEY,JSON.stringify(s));
      }catch(e){}
    }
    let lastNavPage="";
    function readNav(){
      try{const s=JSON.parse(localStorage.getItem(NAV_KEY)||"null");if(s&&s.page&&Date.now()-s.t<12*3600*1000)return s;}catch(e){}
      return null;
    }
    function restoreNav(loggedIn){
      if(navRestored)return false;navRestored=true;
      const s=readNav();if(!s)return false;
      let pg=s.page;if(pg==="edit")pg="profile";
      const guestOk=["home"];
      if(pg==="login"||pg==="developer"||!pages.includes(pg)||(!loggedIn&&!guestOk.includes(pg)))return false;
      if(pg==="guide"){guideTab=s.gt==="items"?"items":"boss";guideBoss=s.gb||null;guideCat=s.gc||"";}
      if(pg==="game"){navGame=s.game||"alchemia";openGame(navGame);}else navigate(pg);
      if(s.y>0)[500,1200,2200].forEach(ms=>setTimeout(()=>{if(Math.abs(window.scrollY)<5)window.scrollTo({top:s.y,behavior:"instant"});},ms));
      return true;
    }
    {let tm=null;
      window.addEventListener("scroll",()=>{clearTimeout(tm);tm=setTimeout(()=>saveNav(window.scrollY),300);},{passive:true});
      document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")saveNav(window.scrollY);});
      window.addEventListener("pagehide",()=>saveNav(window.scrollY));}
    document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>navigate(el.dataset.page)));
    const profileMenu=document.getElementById("profileMenu");
    document.getElementById("profileMenuBtn").addEventListener("click",()=>profileMenu.classList.toggle("open"));
    document.addEventListener("click",e=>{if(!e.target.closest(".profile-wrap"))profileMenu.classList.remove("open");});
    document.getElementById("accountLoginBtn").addEventListener("click",()=>{profileMenu.classList.remove("open");navigate("login");});
    document.getElementById("accountProfileBtn").addEventListener("click",()=>{profileMenu.classList.remove("open");if(!authState.loggedIn){navigate("login");showToast("Login diperlukan untuk membuka profil.");}else navigate("profile");});
    document.getElementById("accountDeveloperBtn").addEventListener("click",()=>{profileMenu.classList.remove("open");navigate("developer");});
    async function callUsernameService(payload){
      const response = await fetch(SUPABASE_URL + "/functions/v1/alcait-username-login", {
        method:"POST",
        headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY},
        body:JSON.stringify(payload)
      });
      const result = await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(result.error || "Permintaan akun gagal.");
      return result;
    }
    const SAVED_EMAILS_KEY="alcait_saved_login_emails_v1";
    function getSavedLoginEmails(){
      try{return [...new Set((JSON.parse(localStorage.getItem(SAVED_EMAILS_KEY)||"[]")||[]).filter(v=>typeof v==="string"&&v.includes("@")).map(v=>v.toLowerCase()))].slice(0,6);}catch(_){return [];}
    }
    function rememberLoginEmail(email){
      if(typeof email!=="string"||!email.includes("@")||email.endsWith(".accounts.alcait.invalid"))return;
      const list=[email.toLowerCase(),...getSavedLoginEmails().filter(v=>v!==email.toLowerCase())].slice(0,6);
      localStorage.setItem(SAVED_EMAILS_KEY,JSON.stringify(list));
      renderLoginEmailSuggestions();
    }
    function renderLoginEmailSuggestions(){
      const wrap=document.getElementById("accountSuggestions");
      if(!wrap)return;
      const emails=getSavedLoginEmails();
      wrap.replaceChildren();
      if(!emails.length){wrap.hidden=true;return;}
      emails.forEach(email=>{
        const button=document.createElement("button");button.type="button";button.className="account-suggestion";button.textContent=email;
        button.addEventListener("click",()=>{document.getElementById("loginIdentifier").value=email;wrap.hidden=true;document.getElementById("loginPassword").focus();});
        wrap.appendChild(button);
      });
      wrap.hidden=false;
    }
    const loginIdentifierInput=document.getElementById("loginIdentifier");
    loginIdentifierInput.addEventListener("focus",()=>{if(authMode==="login"&&!loginIdentifierInput.value.includes("@"))renderLoginEmailSuggestions();});
    loginIdentifierInput.addEventListener("input",()=>{const wrap=document.getElementById("accountSuggestions");if(wrap&&!wrap.hidden){const q=loginIdentifierInput.value.toLowerCase();wrap.querySelectorAll("button").forEach(btn=>btn.hidden=!btn.textContent.toLowerCase().includes(q));}});
    document.addEventListener("click",e=>{if(!e.target.closest("#loginIdentifier")&&!e.target.closest("#accountSuggestions")){const wrap=document.getElementById("accountSuggestions");if(wrap)wrap.hidden=true;}});

    document.getElementById("loginForm").addEventListener("submit", async e=>{
      e.preventDefault();
      const identifier=document.getElementById("loginIdentifier").value.trim();
      const username=identifier;
      const password=document.getElementById("loginPassword").value;
      const submit=e.currentTarget.querySelector('button[type="submit"]');
      submit.disabled=true;
      try{
        const client = await ensureSupabaseClient();
        if(authMode==="register"){
          const email=document.getElementById("registerEmail").value.trim().toLowerCase();
          if(!/^[A-Za-z0-9_]{3,20}$/.test(username)) throw new Error("Nickname harus 3-20 karakter, hanya huruf, angka, dan underscore.");
          if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Masukkan alamat email yang valid.");
          if(password.length<8) throw new Error("Password minimal 8 karakter.");
          const availability=await callUsernameService({action:"check-username",username});
          if(!availability.available) throw new Error("Nickname sudah dipakai atau tidak boleh digunakan.");
          const {data,error}=await client.auth.signUp({email,password,options:{data:{username},emailRedirectTo:window.location.origin+window.location.pathname}});
          if(error) throw error;
          if(data.user&&Array.isArray(data.user.identities)&&data.user.identities.length===0) throw new Error("already registered");
          if(data.session){
            rememberLoginEmail(email);
            await applySession(data.session);
            showToast("Akun berhasil dibuat dan email sudah terverifikasi.");
          }else{
            setAuthMode("login");
            document.getElementById("loginIdentifier").value=email;
            rememberLoginEmail(email);
            document.getElementById("loginPassword").value="";
            showAuthNotice("signup",email);
          }
        }else{
          if(identifier.includes("@")){
            const {data,error}=await client.auth.signInWithPassword({email:identifier,password});
            if(error) throw error;
            rememberLoginEmail(identifier);
            await applySession(data.session);
          }else{
            const tokens=await callUsernameService({action:"login",username:identifier,password});
            const {data,error}=await client.auth.setSession({access_token:tokens.access_token,refresh_token:tokens.refresh_token});
            if(error) throw error;
            await applySession(data.session);
          }
          showToast("Berhasil login ke Alcait.");
        }
      }catch(error){
        const msg=authMsg(error);showToast(msg);
        if(/belum dikonfirmasi/.test(msg)&&identifier.includes("@"))showAuthNotice("signup",identifier.toLowerCase());
      }
      finally{submit.disabled=false;}
    });
    document.getElementById("registerInfoBtn").addEventListener("click",()=>setAuthMode("register"));
    document.getElementById("forgotBtn").addEventListener("click",openForgotPassword);
    document.getElementById("registerBackBtn").addEventListener("click",function(event){event.preventDefault();window.alcaitHandleAuthBack();});
    document.getElementById("accountLogoutBtn").addEventListener("click",async()=>{
      await pushUnsubscribeThisDevice();
      const {error}=await supabaseClient.auth.signOut();
      if(error){showToast(error.message);return;}
      OFF.clear();stopChatRealtime();stopUnreadNotifications();resetPartyState();document.body.classList.remove("chat-page-active");
      currentUser=null;authState={loggedIn:false,role:"guest"};profile={username:"",ign:"",job:"",level:"",server:"",hours:"",avatar:""};chatAvatars.clear();
      renderProfile();profileMenu.classList.remove("open");navigate("home");showToast("Berhasil keluar.");
    });
    document.getElementById("menuBtn").addEventListener("click",()=>{drawer.classList.add("open");backdrop.classList.add("open")});
    document.getElementById("closeMenu").addEventListener("click",closeDrawer);
    backdrop.addEventListener("click",closeDrawer);

    /* ===== v0.46: alur email (cek email, kirim ulang, lupa password) ===== */
    const AUTH_HASH=(function(){const h=location.hash||"";return{recovery:/type=recovery/.test(h),signup:/type=signup|type=email_change|type=magiclink/.test(h),expired:/error_code=otp_expired|error=access_denied/.test(h)};})();
    function authMsg(err){
      const raw=String((err&&err.message)||err||"");const m=raw.toLowerCase();const code=String((err&&err.code)||"").toLowerCase();
      if(navigator.onLine===false||/failed to fetch|networkerror|load failed|library supabase/.test(m))return "Tidak ada koneksi internet. Sambungkan dulu lalu coba lagi.";
      if(/invalid login credentials|invalid_credentials/.test(m+code))return "Nickname/email atau password salah.";
      if(/email not confirmed|email_not_confirmed/.test(m+code))return "Email belum dikonfirmasi. Buka email Anda atau kirim ulang link konfirmasi.";
      if(/already registered|already been registered|user_already_exists|email_exists/.test(m+code))return "Email ini sudah terdaftar. Silakan login atau gunakan Lupa password.";
      if(/rate limit|over_email_send_rate_limit|too many|security purposes/.test(m+code))return "Terlalu banyak permintaan. Tunggu 1–2 menit lalu coba lagi.";
      if(/weak_password|password should be|at least/.test(m+code))return "Password terlalu lemah. Gunakan minimal 8 karakter dengan campuran huruf dan angka.";
      if(/same password|same_password/.test(m+code))return "Password baru tidak boleh sama dengan password lama.";
      if(/expired|otp_expired|invalid.*token|token.*invalid/.test(m+code))return "Link sudah kedaluwarsa atau tidak valid. Minta link baru.";
      if(/failed to fetch|network|load failed/.test(m))return "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.";
      return raw||"Terjadi kesalahan. Coba lagi.";
    }
    function authMailLink(email){
      const d=(email.split("@")[1]||"").toLowerCase();
      if(/^(gmail|googlemail)\./.test(d))return ["Buka Gmail","https://mail.google.com/"];
      if(/^(outlook|hotmail|live|msn)\./.test(d))return ["Buka Outlook","https://outlook.live.com/mail/"];
      if(/^yahoo\./.test(d))return ["Buka Yahoo Mail","https://mail.yahoo.com/"];
      return null;
    }
    function closeAuthNotice(){const n=document.getElementById("authNotice");if(n){n.hidden=true;n.replaceChildren();}document.body.classList.remove("notice-open");}
    function showAuthNotice(kind,email){
      const root=document.getElementById("authNotice");if(!root)return;
      try{sessionStorage.setItem("alcait_pending_"+kind,email);}catch(e){}
      const recovery=kind==="recovery";
      const card=mk("div","an-card");
      const band=mk("div","an-band");band.append(mk("div","an-ico","✉"),mk("h2","",recovery?"Cek email untuk reset password":"Cek email Anda"));
      const body=mk("div","an-body");
      body.appendChild(mk("p","an-lead",recovery?"Kami mengirim link reset password ke:":"Kami mengirim link konfirmasi ke:"));
      body.appendChild(mk("p","an-mail",email));
      const steps=mk("ol","an-steps");
      (recovery?["Buka email dari AlcaitHub","Ketuk link di dalamnya","Buat password baru, lalu login"]:["Buka email dari AlcaitHub","Ketuk tombol konfirmasi di email","Kembali ke sini dan login"]).forEach(s=>steps.appendChild(mk("li","",s)));
      body.appendChild(steps);
      body.appendChild(mk("p","an-hint","Belum masuk? Periksa folder Spam atau Promosi. Email bisa tiba dalam beberapa menit."));
      const acts=mk("div","an-actions");
      const ml=authMailLink(email);
      if(ml){const a=mk("a","btn btn-primary",ml[0]);a.href=ml[1];a.target="_blank";a.rel="noopener noreferrer";acts.appendChild(a);}
      const resend=mkBtn("Kirim ulang email","btn btn-outline",async()=>{
        resend.disabled=true;
        try{
          const client=await ensureSupabaseClient();
          const redirect=window.location.origin+window.location.pathname;
          const r=recovery?await client.auth.resetPasswordForEmail(email,{redirectTo:redirect}):await client.auth.resend({type:"signup",email,options:{emailRedirectTo:redirect}});
          if(r.error)throw r.error;
          showToast("Email dikirim ulang ke "+email+".");
        }catch(e){showToast(authMsg(e));}
        let s=60;resend.textContent="Kirim ulang ("+s+")";
        const t=setInterval(()=>{s--;if(s<=0){clearInterval(t);resend.disabled=false;resend.textContent="Kirim ulang email";}else resend.textContent="Kirim ulang ("+s+")";},1000);
      });
      acts.appendChild(resend);
      acts.appendChild(mkBtn(recovery?"Kembali ke login":"Sudah konfirmasi, masuk","btn "+(ml?"btn-outline":"btn-primary"),()=>{closeAuthNotice();setAuthMode("login");document.getElementById("loginIdentifier").value=email;navigate("login");}));
      if(!recovery)acts.appendChild(mkBtn("Salah email? Daftar ulang","an-link",()=>{closeAuthNotice();setAuthMode("register");navigate("login");}));
      body.appendChild(acts);
      card.append(band,body);root.replaceChildren(card);root.hidden=false;document.body.classList.add("notice-open");
    }
    function openForgotPassword(){
      const wrap=mk("div");
      wrap.appendChild(mk("p","guide-note","Masukkan email akun Anda. Kami kirim link untuk membuat password baru."));
      const inp=mk("input");inp.type="email";inp.maxLength=254;inp.placeholder="email@contoh.com";inp.autocomplete="email";inp.setAttribute("aria-label","Email");
      const cur=document.getElementById("loginIdentifier").value.trim();if(cur.includes("@"))inp.value=cur;
      wrap.appendChild(inp);
      openModal("Lupa password",wrap,"Kirim link",async()=>{
        const email=inp.value.trim().toLowerCase();
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast("Masukkan alamat email yang valid.");return false;}
        try{
          const client=await ensureSupabaseClient();
          const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
          if(error)throw error;
          showAuthNotice("recovery",email);
        }catch(e){showToast(authMsg(e));return false;}
      });
    }
    function openNewPassword(){
      const wrap=mk("div");
      wrap.appendChild(mk("p","guide-note","Buat password baru untuk akun Anda (minimal 8 karakter)."));
      const a=mk("input"),b=mk("input");
      [a,b].forEach((i,n)=>{i.type="password";i.minLength=8;i.maxLength=72;i.autocomplete="new-password";i.placeholder=n?"Ulangi password baru":"Password baru";i.setAttribute("aria-label",i.placeholder);i.style.marginBottom="8px";wrap.appendChild(i);});
      openModal("Password baru",wrap,"Simpan password",async()=>{
        if(a.value.length<8){showToast("Password minimal 8 karakter.");return false;}
        if(a.value!==b.value){showToast("Kedua password tidak sama.");return false;}
        try{
          const client=await ensureSupabaseClient();
          const {error}=await client.auth.updateUser({password:a.value});
          if(error)throw error;
          showToast("Password berhasil diganti.");
          history.replaceState(null,"",location.pathname+location.search);
        }catch(e){showToast(authMsg(e));return false;}
      });
    }

    function setAuthMode(mode){
      authMode=mode;
      const registering=mode==="register";
      document.getElementById("authFormTitle").textContent=registering?"Buat akun":"Login";
      document.querySelector('#loginForm button[type="submit"]').textContent=registering?"Daftar":"Masuk";
      document.getElementById("registerInfoBtn").hidden=registering;
      const fg=document.getElementById("forgotBtn");if(fg)fg.hidden=registering;
      document.getElementById("registerBackBtn").hidden=false;
      document.getElementById("registerBackBtn").textContent=registering?"← Kembali ke Login":"← Kembali ke Home";
      document.getElementById("loginIdentifier").required=true;
      document.getElementById("identifierLabel").textContent=registering?"Nickname":"Nickname / Email";
      document.getElementById("loginIdentifier").setAttribute("maxlength",registering?"20":"254");
      document.getElementById("loginIdentifier").setAttribute("autocomplete",registering?"username":"username");
      document.getElementById("registerEmailField").hidden=!registering;
      document.getElementById("registerEmail").required=registering;
      document.getElementById("loginPassword").setAttribute("autocomplete",registering?"new-password":"current-password");
      document.getElementById("authHelp").innerHTML=registering
        ?"Buat nickname, masukkan email aktif, lalu verifikasi email untuk mengaktifkan login email."
        :"Masuk menggunakan nickname lama atau email yang sudah terhubung.";
      document.getElementById("loginIdentifier").placeholder=registering?"Buat nickname (3–20 karakter)":"Masukkan nickname atau email";
      document.getElementById("accountSuggestions").hidden=true;
    }
    window.alcaitBackToLogin = function(){ setAuthMode("login"); };
    window.alcaitHandleAuthBack = function(){
      if(authMode==="register"){setAuthMode("login");return;}
      navigate("home");
    };
    async function applySession(session){
      if(!session?.user)return;
      currentUser=session.user;
      const role=currentUser.app_metadata?.role||"member";
      authState={loggedIn:true,role};
      try{
        await loadProfileFromSupabase();
        try{const p={...profile};delete p.avatar;localStorage.setItem("alcait_prof_"+currentUser.id,JSON.stringify(p));}catch(e){}
      }catch(err){
        if(!OFF.isNetErr(err))throw err;
        authOffline=true;
        try{const p=JSON.parse(localStorage.getItem("alcait_prof_"+currentUser.id)||"null");if(p)profile={...profile,...p};}catch(e){}
        if(!profile.username)profile.username=currentUser.user_metadata?.username||"";
      }
      startUnreadNotifications().catch(()=>{});
      renderProfile();
      if(currentPage==="login"){navigate("home");navRestored=true;}
      else if(!restoreNav(true)&&!navRestored){navRestored=true;navigate("home");}
    }
    async function loadProfileFromSupabase(){
      if(!currentUser)return;
      const client = await ensureSupabaseClient();
      const {data,error}=await client.from("profiles").select("id,username,ingame_name,class,level,server,play_hours,avatar").eq("id",currentUser.id).maybeSingle();
      if(error)throw error;
      if(data){
        profile={...profile,username:data.username||currentUser.user_metadata?.username||"",ign:data.ingame_name||"",job:data.class||"",level:data.level??"",server:data.server||"",hours:data.play_hours||"",avatar:data.avatar||profile.avatar||""};
        if(!data.username && currentUser.user_metadata?.username){
          const {error:updateError}=await client.from("profiles").update({username:currentUser.user_metadata.username}).eq("id",currentUser.id);
          if(updateError) throw updateError;
        }
      }else{
        const initialUsername=currentUser.user_metadata?.username||null;
        const {error:insertError}=await client.from("profiles").insert({id:currentUser.id,username:initialUsername,ingame_name:"Player_"+currentUser.id.slice(0,8)});
        if(insertError)throw insertError;
        profile={...profile,username:initialUsername||"",ign:"",job:"",level:"",server:"",hours:""};
      }
    }
    async function saveProfileToSupabase(){
      if(!currentUser){showToast("Login diperlukan.");return;}
      const client = await ensureSupabaseClient();
      const payload={id:currentUser.id,ingame_name:profile.ign,class:profile.job||null,level:profile.level?Number(profile.level):null,avatar:(profile.avatar&&AVATAR_RE.test(profile.avatar))?profile.avatar:null,updated_at:new Date().toISOString()};
      const {error}=await client.from("profiles").upsert(payload,{onConflict:"id"});
      if(error){showToast("Gagal menyimpan profil: "+friendlyDbError(error));return;}
      renderProfile();navigate("profile");showToast("Profil berhasil disimpan.");
    }
    let authOffline=false;
    window.alcaitOnBackOnline=()=>{if(authOffline){authOffline=false;restoreAuthSession();}};
    async function restoreAuthSession(){
      try{
        const client = await ensureSupabaseClient();
        const {data,error}=await client.auth.getSession();
        if(error)throw error;
        if(data.session){
          const savedAvatar=localStorage.getItem("alcait_avatar_"+data.session.user.id)||"";
          profile.avatar=savedAvatar;
          await applySession(data.session);
        }else restoreNav(false);
        if(AUTH_HASH.expired&&!data.session){showToast("Link sudah kedaluwarsa atau tidak valid. Minta link baru lewat Daftar atau Lupa password.");history.replaceState(null,"",location.pathname+location.search);}
        else if(AUTH_HASH.recovery&&data.session){openNewPassword();}
        else if(AUTH_HASH.signup&&data.session){showToast("Email berhasil dikonfirmasi. Selamat datang di Alcait!");history.replaceState(null,"",location.pathname+location.search);}
        client.auth.onAuthStateChange((event,session)=>{
          if(event==="PASSWORD_RECOVERY"){openNewPassword();return;}
          if(event==="SIGNED_OUT"){
            OFF.clear();stopUnreadNotifications();currentUser=null;authState={loggedIn:false,role:"guest"};profile={username:"",ign:"",job:"",level:"",server:"",hours:"",avatar:""};renderProfile();
          }else if(session&&["SIGNED_IN","TOKEN_REFRESHED","USER_UPDATED"].includes(event)){
            Promise.resolve().then(()=>applySession(session)).catch(error=>showToast("Gagal memuat akun: "+error.message));
          }
        });
      }catch(error){
        const u=OFF.isNetErr(error)?offlineStoredUser():null;
        if(u){authOffline=true;try{const sv=localStorage.getItem("alcait_avatar_"+u.id)||"";profile.avatar=sv;await applySession({user:u});}catch(e2){showToast("Mode offline: "+e2.message);}}
        else showToast(OFF.isNetErr(error)?"Tidak ada koneksi internet.":"Supabase belum tersambung: "+error.message);
      }
    }

    const AVATAR_RE=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
    function setAvatar(el,src,alt,fallback){
      el.replaceChildren();
      if(src&&AVATAR_RE.test(src)){const img=document.createElement("img");img.src=src;img.alt=alt;el.appendChild(img);}
      else el.textContent=fallback;
    }
    function friendlyDbError(error){
      if(error&&error.code==="23505")return "Nama in-game sudah dipakai pemain lain. Pilih nama lain.";
      if(error&&(error.code==="23514"||error.code==="42501"))return error.message;
      return error&&error.message?error.message:"Terjadi kesalahan.";
    }
    function renderAccountEmailMigration(){
      const card=document.getElementById("accountMigrationCard");
      if(!card)return;
      const email=currentUser?.email||"";
      const legacy=email.endsWith("@accounts.alcait.invalid");
      const pending=currentUser?.new_email||"";
      const verified=!!currentUser?.email_confirmed_at&&!legacy;
      document.getElementById("accountCurrentEmail").textContent=legacy?"Email login: belum dihubungkan":`Email akun: ${email||"Belum tersedia"}`;
      document.getElementById("accountMigrationStatus").textContent=pending?"Menunggu verifikasi":verified?"Email terhubung":"Perlu migrasi";
      document.getElementById("accountMigrationDescription").textContent=legacy
        ?"Akun ini masih memakai login nickname. Tambahkan email aktif dan verifikasi untuk mengaktifkan login email. Nickname lama tetap bisa dipakai sementara."
        :pending?`Tautan verifikasi sedang menunggu konfirmasi di ${pending}.`:"Email sudah terhubung. Login dengan email atau nickname lama tetap bisa digunakan selama masa transisi.";
      document.getElementById("accountEmailForm").hidden=!legacy&&!pending;
      document.getElementById("accountEmailSubmit").textContent=pending?"Kirim ulang / ganti email":"Kirim verifikasi email";
      if(!legacy&&email)rememberLoginEmail(email);
    }
    document.getElementById("accountEmailForm").addEventListener("submit",async e=>{
      e.preventDefault();
      if(!currentUser){showToast("Silakan login terlebih dahulu.");return;}
      const email=document.getElementById("accountNewEmail").value.trim().toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast("Masukkan email yang valid.");return;}
      const button=document.getElementById("accountEmailSubmit");button.disabled=true;
      try{
        const client=await ensureSupabaseClient();
        const {data,error}=await client.auth.updateUser({email});
        if(error)throw error;
        currentUser=data.user||currentUser;
        rememberLoginEmail(email);
        renderAccountEmailMigration();
        document.getElementById("accountMigrationNotice").textContent="Permintaan perubahan email berhasil dikirim. Buka email dan selesaikan verifikasi sebelum memakai email baru untuk login.";
        showToast("Tautan verifikasi email sudah diminta.");
      }catch(error){showToast(error.message||"Gagal menghubungkan email.");}
      finally{button.disabled=false;}
    });

    function renderProfile(){
      document.body.classList.toggle("guest-state",!authState.loggedIn);
      if(!authState.loggedIn)activeGame=null;
      applyGameContext();
      document.body.classList.toggle("developer-state",authState.loggedIn&&authState.role==="developer");
      document.getElementById("accountDeveloperBtn").hidden=!(authState.loggedIn&&authState.role==="developer");
      const name = profile.ign || profile.username || "Pemain Baru";
      document.getElementById("displayName").textContent=name;
      document.getElementById("displayIGN").textContent=profile.ign||"Belum diatur";
      document.getElementById("displayClass").textContent=profile.job||"Belum diatur";
      document.getElementById("displayLevel").textContent=profile.level||"Belum diatur";
      const rankMeta=JOB_META[profile.job];document.getElementById("displayJobRank").textContent=rankMeta?rankMeta.label:"Belum dipilih";
      document.getElementById("topName").textContent=authState.loggedIn?(profile.username||profile.ign||"Profil Saya"):"Guest";
      const roleBadge=document.getElementById("topRoleBadge");
      const privilegedRoles={developer:"DEVELOPER",guide_editor:"GUIDE EDITOR"};
      const roleLabel=authState.loggedIn?privilegedRoles[authState.role]:null;
      roleBadge.textContent=roleLabel||"";
      roleBadge.hidden=!roleLabel;
      roleBadge.classList.toggle("developer",authState.role==="developer");
      roleBadge.classList.toggle("guide-editor",authState.role==="guide_editor");
      document.getElementById("authStateLabel").textContent=authState.loggedIn?(roleLabel?"Login · "+roleLabel:"Sudah login"):"Belum login · Guest";
      document.getElementById("accountLoginBtn").hidden=authState.loggedIn;
      document.getElementById("accountLogoutBtn").hidden=!authState.loggedIn;
      document.getElementById("accountProfileBtn").hidden=!authState.loggedIn;
      const initial=(profile.username||profile.ign||"P").trim().charAt(0).toUpperCase();
      [document.getElementById("topAvatar"),document.getElementById("profileAvatar"),document.getElementById("editAvatarPreview")].forEach(el=>setAvatar(el,profile.avatar,"Foto profil",initial));
      renderAccountEmailMigration();
    }
    const JOB_GROUPS={
      rank1:{label:"Rank 1",max:50,jobs:["Archer","Astrologer","Blade Dancer","Conjurer","Crafter","Duelist","Fighter","Knight","Lancer","Magic Swordsman","Monk","Pyromancer","Warrior"]},
      rank2:{label:"Rank 2",max:70,jobs:["Hunter","Planetary Mage","Assasin","Mage","Engineer","Hero","Highfighter","Paladin","Lancer Cavalry","Moonlight Fencer","Priest","Wizard","Berserker"]},
      rank3:{label:"Rank 3",max:90,jobs:["Mergen","Zodiac","Death Bringer","Shaman","Initiator","Legend","Kaiser","Divine Knight","Nirvana","Chaos Xcalibur","Saint","Sorcerer","Destroyer"]},
      extra:{label:"Extra Job",max:null,jobs:["Bard","Sword Master","Receptor"]}
    };
    const JOB_META={};
    Object.entries(JOB_GROUPS).forEach(([key,group])=>group.jobs.forEach(job=>JOB_META[job]={key,label:key==="extra"?(job==="Bard"?"Rank 2 · Extra Job":"Rank 3 · Extra Job"):group.label,max:key==="extra"?(job==="Bard"?70:90):group.max}));
    let activeJobTab="rank1";
    let selectedJobValue="";
    function renderJobChoices(){
      const grid=document.getElementById("jobChoiceGrid");if(!grid)return;
      grid.innerHTML="";
      JOB_GROUPS[activeJobTab].jobs.forEach(job=>{
        const button=document.createElement("button");
        button.type="button";
        button.className="job-choice"+(selectedJobValue===job?" selected":"");
        button.textContent=job;
        button.dataset.jobChoice=job;
        button.setAttribute("aria-pressed",String(selectedJobValue===job));
        button.onclick=function(event){event.preventDefault();event.stopPropagation();selectJob(job);};
        grid.appendChild(button);
      });
      document.querySelectorAll("[data-job-tab]").forEach(tab=>{const active=tab.dataset.jobTab===activeJobTab;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));});
    }
    function selectJob(job){
      const meta=JOB_META[job];if(!meta)return;
      selectedJobValue=job;
      const classField=document.getElementById("class");
      classField.value=job;
      classField.dispatchEvent(new Event("change",{bubbles:true}));
      const level=document.getElementById("level");level.disabled=false;level.max=String(meta.max);level.placeholder="1–"+meta.max;level.value=level.value?String(Math.min(Number(level.value),meta.max)):"";
      document.getElementById("levelLimitLabel").textContent="Maks. "+meta.max;
      document.getElementById("jobSelectionNote").textContent=job+" · "+meta.label+" · Level maksimal "+meta.max;
  
    renderJobChoices();
    }
    // Each rank tab receives its own click handler; generated job buttons are
    // bound directly in renderJobChoices() for reliable touch interaction.
    document.querySelectorAll("[data-job-tab]").forEach(tab=>{
      tab.addEventListener("click",function(event){
        event.preventDefault();
        activeJobTab=tab.dataset.jobTab;
        renderJobChoices();
      });
    });
    document.getElementById("class").addEventListener("change",event=>{
      if(JOB_META[event.target.value]) selectedJobValue=event.target.value;
    });
    document.getElementById("level").addEventListener("input",event=>{
      const max=Number(event.target.max||90);if(Number(event.target.value)>max)event.target.value=String(max);
      if(Number(event.target.value)<1&&event.target.value!=="")event.target.value="1";
    });
    function fillForm(){
      document.getElementById("ign").value=profile.ign;
      selectedJobValue=profile.job||"";
      document.getElementById("class").value=selectedJobValue;
      document.getElementById("level").value=profile.level;
      const meta=JOB_META[profile.job];
      if(meta){activeJobTab=meta.key;selectJob(profile.job);}else{activeJobTab="rank1";document.getElementById("level").disabled=true;document.getElementById("level").value="";document.getElementById("levelLimitLabel").textContent="Pilih job";document.getElementById("jobSelectionNote").textContent="Pilih job untuk menentukan batas level.";renderJobChoices();}
      setAvatar(document.getElementById("editAvatarPreview"),profile.avatar,"Foto profil",(profile.ign||"P").trim().charAt(0).toUpperCase());
      pendingAvatar=profile.avatar||"";
    }
    document.querySelectorAll('[data-page="edit"]').forEach(el=>el.addEventListener("click",fillForm));
    document.getElementById("profileForm").addEventListener("submit",event=>{
      event.preventDefault();
      const selectedJob=selectedJobValue||document.getElementById("class").value;
      const selectedLevel=document.getElementById("level").value;
      const selectedMeta=JOB_META[selectedJob];
      if(!selectedJob){showToast("Pilih job class terlebih dahulu.");return;}
      if(!selectedLevel||Number(selectedLevel)<1||Number(selectedLevel)>selectedMeta.max){showToast("Level harus antara 1 sampai "+selectedMeta.max+" untuk job ini.");return;}
      profile={
        username:profile.username,
        ign:document.getElementById("ign").value.trim(),
        job:selectedJob,
        level:selectedLevel,
        server:profile.server,
        hours:profile.hours,
        avatar:pendingAvatar
      };
      saveProfileToSupabase();
    });


    function devSetText(id,value){
      const el=document.getElementById(id);
      if(el) el.textContent=value==null?"--":String(value);
    }
    function devBytes(value){
      const n=Number(value||0);
      if(!n)return "0 B";
      const units=["B","KB","MB","GB","TB"];
      const i=Math.min(Math.floor(Math.log(n)/Math.log(1024)),units.length-1);
      return (n/Math.pow(1024,i)).toFixed(i===0?0:1)+" "+units[i];
    }
    function devCell(row,value){
      const td=document.createElement("td");
      if(value instanceof Node) td.appendChild(value);
      else td.textContent=value==null?"--":String(value);
      row.appendChild(td);
      return td;
    }

    function renderDevTableDetails(item){
      const panel=document.getElementById("devTableDetails");
      panel.replaceChildren();
      const heading=document.createElement("b");
      heading.textContent=`public.${item.name} · ${item.columns} columns`;
      panel.appendChild(heading);
      const table=document.createElement("table");
      table.className="dev-table";
      const thead=document.createElement("thead"),hr=document.createElement("tr");
      ["Column","Type","Nullable","Default"].forEach(label=>{
        const th=document.createElement("th");th.textContent=label;hr.appendChild(th);
      });
      thead.appendChild(hr);table.appendChild(thead);
      const tbody=document.createElement("tbody");
      (item.column_details||[]).forEach(column=>{
        const tr=document.createElement("tr");
        [column.name,column.type,column.nullable,column.default||"—"].forEach(value=>{
          const td=document.createElement("td");td.textContent=value==null?"—":String(value);tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);panel.appendChild(table);
    }
    async function refreshDeveloperDashboard(){
      if(!authState.loggedIn||authState.role!=="developer")return;
      const status=document.getElementById("devConnectionStatus");
      if(status)status.textContent="● CONNECTING";
      try{
        const client=await ensureSupabaseClient();
        const {data,error}=await client.rpc("developer_dashboard_stats");
        if(error)throw error;
        devSetText("devDatabaseSize",data.database_size_pretty);
        devSetText("devDatabaseName",data.database_name);
        devSetText("devTableCount",data.public_table_count);
        devSetText("devUserCount",data.auth_user_count);
        devSetText("devPostgresVersion",data.postgres_version);
        devSetText("devStorageUsed",devBytes(data.storage_bytes_used));
        devSetText("devStorageFiles",`${data.storage_object_count||0} object files`);
        devSetText("devBucketCount",data.storage_bucket_count);
        devSetText("devActiveConnections",`${data.active_connections||0} / ${data.max_connections||"--"}`);
        devSetText("devDatabaseStatus","CONNECTED");
        if(status)status.textContent="● DATABASE CONNECTED";

        const tableBody=document.getElementById("devTablesBody");
        tableBody.replaceChildren();
        (data.tables||[]).forEach(item=>{
          const tr=document.createElement("tr");
          tr.style.cursor="pointer";
          const tableButton=document.createElement("button");
          tableButton.type="button";tableButton.className="mini-btn";tableButton.textContent=item.name;
          tableButton.addEventListener("click",()=>renderDevTableDetails(item));
          devCell(tr,tableButton);
          devCell(tr,Number(item.estimated_rows||0).toLocaleString("id-ID"));
          devCell(tr,item.columns);
          devCell(tr,item.size_pretty);
          const badge=document.createElement("span");
          badge.className="dev-badge"+(item.rls_enabled?"":" off");
          badge.textContent=item.rls_enabled?"ENABLED":"OFF";
          devCell(tr,badge);
          tr.addEventListener("click",event=>{if(event.target!==tableButton)renderDevTableDetails(item);});
          tableBody.appendChild(tr);
        });
        if(!(data.tables||[]).length){
          const tr=document.createElement("tr");devCell(tr,"No public tables");tr.firstChild.colSpan=5;tableBody.appendChild(tr);
        }

        const bucketList=document.getElementById("devBucketsList");
        bucketList.replaceChildren();
        (data.storage_buckets||[]).forEach(bucket=>{
          const item=document.createElement("div");
          item.className="dev-recent-item";
          const left=document.createElement("span");
          const name=document.createElement("b");name.textContent=bucket.name||bucket.id;
          const meta=document.createElement("small");meta.className="dev-muted";meta.textContent=`${bucket.id} · ${bucket.file_size_limit?("Max "+devBytes(bucket.file_size_limit)):"No file limit reported"}`;
          left.append(name,document.createElement("br"),meta);
          const state=document.createElement("span");state.className="dev-badge"+(bucket.public?"":" off");state.textContent=bucket.public?"PUBLIC":"PRIVATE";
          item.append(left,state);bucketList.appendChild(item);
        });
        if(!(data.storage_buckets||[]).length){
          const empty=document.createElement("div");empty.className="dev-muted";empty.textContent="Belum ada Storage bucket.";bucketList.appendChild(empty);
        }

        const recent=document.getElementById("devRecentActivity");
        recent.replaceChildren();
        (data.recent_activity||[]).forEach(activity=>{
          const item=document.createElement("div");item.className="dev-recent-item";
          const left=document.createElement("span");
          const op=document.createElement("b");op.textContent=activity.operation||"QUERY";
          const time=document.createElement("small");time.className="dev-muted";
          time.textContent=activity.created_at?new Date(activity.created_at).toLocaleString("id-ID"):"";
          left.append(op,document.createElement("br"),time);
          const right=document.createElement("span");right.className=activity.succeeded?"dev-badge":"dev-badge off";
          right.textContent=activity.succeeded?`${activity.row_count} rows · ${activity.duration_ms} ms`:"FAILED";
          item.append(left,right);recent.appendChild(item);
        });
        if(!(data.recent_activity||[]).length){
          const empty=document.createElement("div");empty.className="dev-muted";empty.textContent="Belum ada aktivitas SQL.";recent.appendChild(empty);
        }
      }catch(error){
        if(status)status.textContent="● CONNECTION ERROR";
        devSetText("devDatabaseStatus","ERROR");
        showToast("Gagal memuat Developer Console: "+(error.message||"RPC error"));
      }
    }

    function renderDeveloperQueryResult(result){
      const output=document.getElementById("devSqlOutput");
      output.replaceChildren();
      const meta=document.getElementById("devQueryMeta");
      if(!result||!result.ok){
        const pre=document.createElement("pre");
        pre.className="dev-error";
        pre.textContent=(result?.code?result.code+" · ":"")+(result?.error||"Query gagal dijalankan.");
        output.appendChild(pre);
        meta.textContent="Execution failed";
        return;
      }
      meta.textContent=`${result.command} · ${result.row_count} rows · ${result.duration_ms} ms`;
      const rows=Array.isArray(result.rows)?result.rows:[];
      if(rows.length){
        const keys=[...new Set(rows.flatMap(row=>Object.keys(row||{})))];
        const table=document.createElement("table");
        const thead=document.createElement("thead"),headRow=document.createElement("tr");
        keys.forEach(key=>{const th=document.createElement("th");th.textContent=key;headRow.appendChild(th);});
        thead.appendChild(headRow);table.appendChild(thead);
        const tbody=document.createElement("tbody");
        rows.forEach(row=>{
          const tr=document.createElement("tr");
          keys.forEach(key=>{
            const td=document.createElement("td");
            const value=row?.[key];
            td.textContent=value==null?"NULL":(typeof value==="object"?JSON.stringify(value):String(value));
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);output.appendChild(table);
        if(result.limited){
          const note=document.createElement("p");note.className="dev-muted";note.textContent="Hasil ditampilkan maksimal 200 baris.";output.appendChild(note);
        }
      }else{
        const pre=document.createElement("pre");
        pre.textContent=`Query berhasil dijalankan.\nCommand: ${result.command}\nAffected / returned rows: ${result.row_count}`;
        output.appendChild(pre);
      }
    }
    document.getElementById("devRunSql").addEventListener("click",async()=>{
      if(authState.role!=="developer"){showToast("Developer access required.");return;}
      const query=document.getElementById("devSqlInput").value.trim();
      if(!query){showToast("Masukkan SQL query terlebih dahulu.");return;}
      const bulk=/\b(update|delete|merge|drop|alter)\b/i.test(query)||(/\bon\s+conflict\b/i.test(query)&&/\bdo\s+update\b/i.test(query));
      let confirmBulk=false;
      if(bulk){
        confirmBulk=window.confirm("Query ini dapat mengubah atau menghapus data/schema. Pastikan target dan dampaknya benar sebelum melanjutkan.");
        if(!confirmBulk)return;
      }
      const button=document.getElementById("devRunSql");
      button.disabled=true;button.textContent="Running...";
      try{
        const client=await ensureSupabaseClient();
        const {data,error}=await client.rpc("developer_sql_execute",{p_sql:query,p_confirm_bulk:confirmBulk});
        if(error)throw error;
        renderDeveloperQueryResult(data);
        if(data?.ok){
          try{
            const key="alcait_dev_sql_history";
            const history=JSON.parse(localStorage.getItem(key)||"[]");
            history.unshift({query,at:new Date().toISOString()});
            localStorage.setItem(key,JSON.stringify(history.slice(0,15)));
          }catch(_){}
          showToast("SQL query berhasil dijalankan.");
          refreshDeveloperDashboard();
        }else{
          showToast(data?.error||"Query gagal dijalankan.");
        }
      }catch(error){
        renderDeveloperQueryResult({ok:false,error:error.message||"RPC request failed"});
        showToast("SQL error: "+(error.message||"Permintaan gagal."));
      }finally{
        button.disabled=false;button.textContent="▶ Run Query";
      }
    });
    document.getElementById("devClearSql").addEventListener("click",()=>{
      document.getElementById("devSqlInput").value="";
      document.getElementById("devSqlOutput").innerHTML="<pre>Hasil query akan muncul di sini.</pre>";
      document.getElementById("devQueryMeta").textContent="Belum ada query";
    });
    document.getElementById("devRefresh").addEventListener("click",refreshDeveloperDashboard);

    const chatMessagesEl=document.getElementById("chatMessages");
    const chatForm=document.getElementById("chatForm");
    const chatInput=document.getElementById("chatInput");
    let globalMessages=[];
    let communityMessages={};
    let communityMemberships=new Set();
    let chatRealtimeChannel=null;
    let chatLoading=false;
    function dayLabel(v){
      const d=new Date(v),t=new Date(),y=new Date();y.setDate(t.getDate()-1);
      const same=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
      if(same(d,t))return "Hari ini";if(same(d,y))return "Kemarin";
      return d.toLocaleDateString("id-ID",{day:"numeric",month:"short"});
    }
    function chatTime(value){return new Date(value).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});}
    function escapeText(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
    function currentMessages(){return activeRoom==="global"?globalMessages:(communityMessages[activeCommunityId]||[]);}
    function stopChatRealtime(){
      if(chatRealtimeChannel&&supabaseClient){supabaseClient.removeChannel(chatRealtimeChannel);chatRealtimeChannel=null;}
    }
    const MSG_SELECT={
      global_chat_messages:"id,body,created_at,sender_id,reply_to,attachment_path,attachment_name,attachment_type,attachment_size,profiles!global_chat_messages_sender_id_fkey(ingame_name,class,level)",
      community_messages:"id,community_id,body,created_at,sender_id,profiles!community_messages_sender_id_fkey(ingame_name,class,level)"
    };
    function mapMessage(row){return {id:row.id,text:row.body,created_at:row.created_at,sender_id:row.sender_id,community_id:row.community_id,profile:row.profiles||{},reply_to:row.reply_to||null,att:row.attachment_path?{path:row.attachment_path,name:row.attachment_name||"file",type:row.attachment_type||"",size:row.attachment_size||0}:null};}
    function addMessage(list,msg){if(!list.some(x=>x.id===msg.id)){list.push(msg);list.sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));}}
    async function fetchOneMessage(table,id){
      const {data,error}=await supabaseClient.from(table).select(MSG_SELECT[table]).eq("id",id).maybeSingle();
      if(error||!data)return null;return mapMessage(data);
    }
    async function onLiveMessage(table,payload){
      const isGlobal=table==="global_chat_messages";
      if(payload.eventType==="DELETE"){
        const id=payload.old&&payload.old.id;if(!id)return;
        globalMessages=globalMessages.filter(m=>m.id!==id);
        Object.keys(communityMessages).forEach(k=>{communityMessages[k]=communityMessages[k].filter(m=>m.id!==id);});
        renderChat();return;
      }
      if(payload.eventType==="INSERT"){
        const id=payload.new&&payload.new.id;if(!id)return;
        if(!isGlobal&&!communityMemberships.has(payload.new.community_id))return;
        const known=isGlobal?globalMessages:(communityMessages[payload.new.community_id]||[]);
        if(known.some(x=>x.id===id))return;
        const msg=await fetchOneMessage(table,id);if(!msg)return;
        if(isGlobal)addMessage(globalMessages,msg);
        else{communityMessages[payload.new.community_id]=communityMessages[payload.new.community_id]||[];addMessage(communityMessages[payload.new.community_id],msg);}
        renderChat();
      }
    }
    let chatSubscribedOnce=false;
    function subscribeChatRealtime(){
      if(!supabaseClient||chatRealtimeChannel)return;
      chatRealtimeChannel=supabaseClient.channel("alcait-community-chat-live")
        .on("postgres_changes",{event:"*",schema:"public",table:"global_chat_messages"},p=>onLiveMessage("global_chat_messages",p))
        .on("postgres_changes",{event:"*",schema:"public",table:"community_messages"},p=>onLiveMessage("community_messages",p))
        .on("postgres_changes",{event:"*",schema:"public",table:"communities"},()=>loadChatData(false))
        .on("postgres_changes",{event:"*",schema:"public",table:"community_members"},()=>loadChatData(false))
        .subscribe(status=>{
          if(status==="SUBSCRIBED"){if(chatSubscribedOnce)loadChatData(false);chatSubscribedOnce=true;}
        });
    }
    function isStaff(){return authState.role==="developer"||authState.role==="moderator";}
    function askText(title,placeholder){
      return new Promise(resolve=>{
        const back=document.createElement("div");back.className="modal-back";
        const box=document.createElement("div");box.className="modal-box";
        const h=document.createElement("h3");h.textContent=title;
        const ta=document.createElement("textarea");ta.placeholder=placeholder;ta.maxLength=1000;
        const acts=document.createElement("div");acts.className="modal-actions";
        const no=document.createElement("button");no.type="button";no.className="mini-btn";no.textContent="Batal";
        const ok=document.createElement("button");ok.type="button";ok.className="mini-btn";ok.textContent="Kirim laporan";
        const done=v=>{back.remove();resolve(v);};
        no.onclick=()=>done(null);ok.onclick=()=>done(ta.value.trim());
        back.addEventListener("click",e=>{if(e.target===back)done(null);});
        acts.append(no,ok);box.append(h,ta,acts);back.appendChild(box);document.body.appendChild(back);ta.focus();
      });
    }
    async function deleteMessage(m){
      if(!confirm("Hapus pesan ini?"))return;
      const table=activeRoom==="global"?"global_chat_messages":"community_messages";
      const {data,error}=await supabaseClient.from(table).delete().eq("id",m.id).select("id");
      if(error){showToast("Gagal menghapus: "+error.message);return;}
      if(!data||!data.length){showToast("Pesan ini tidak bisa kamu hapus.");return;}
      if(m.att&&m.sender_id===currentUser?.id){try{await supabaseClient.storage.from("chat-files").remove([m.att.path]);}catch(e){}}
      globalMessages=globalMessages.filter(x=>x.id!==m.id);
      Object.keys(communityMessages).forEach(k=>{communityMessages[k]=communityMessages[k].filter(x=>x.id!==m.id);});
      renderChat();showToast("Pesan dihapus.");
    }
    async function reportMessage(m){
      const reason=await askText("Laporkan pesan ini","Jelaskan masalahnya (minimal 5 karakter)");
      if(reason===null)return;
      if(reason.length<5){showToast("Alasan minimal 5 karakter.");return;}
      const {error}=await supabaseClient.from("reports").insert({reporter_id:currentUser.id,target_type:"message",target_id:m.id,reason});
      if(error){showToast(error.code==="23505"?"Pesan ini sudah kamu laporkan.":"Gagal mengirim laporan: "+error.message);return;}
      showToast("Laporan terkirim. Terima kasih.");
    }
    async function loadChatData(showLoading=true){
      if(!authState.loggedIn||chatLoading)return;
      chatLoading=true;
      if(showLoading)chatMessagesEl.innerHTML='<div class="skel-wrap" aria-label="Memuat percakapan"><div class="skeleton" style="width:62%"></div><div class="skeleton" style="width:48%;align-self:flex-end"></div><div class="skeleton" style="width:70%"></div><div class="skeleton" style="width:40%;align-self:flex-end"></div></div>';
      try{
        const client=await ensureSupabaseClient();
        const [globalResult,communityResult,membershipResult]=await Promise.all([
          client.from("global_chat_messages").select(MSG_SELECT.global_chat_messages).gt("expires_at",new Date().toISOString()).order("created_at",{ascending:true}).limit(250),
          client.from("communities").select("id,name,description,created_by,created_at").order("created_at",{ascending:false}),
          client.from("community_members").select("community_id,user_id")
        ]);
        if(globalResult.error)throw globalResult.error;
        if(communityResult.error)throw communityResult.error;
        if(membershipResult.error)throw membershipResult.error;
        globalMessages=(globalResult.data||[]).map(mapMessage);
        communities=communityResult.data||[];
        communityMemberships=new Set((membershipResult.data||[]).filter(x=>x.user_id===currentUser.id).map(x=>x.community_id));
        if(activeCommunityId&&!communities.some(c=>c.id===activeCommunityId))activeCommunityId=null;
        if(activeRoom==="community"&&activeCommunityId&&communityMemberships.has(activeCommunityId))await loadCommunityMessages(activeCommunityId);
        else if(activeRoom==="community"&&activeCommunityId&&!communityMemberships.has(activeCommunityId))activeCommunityId=null;
        subscribeChatRealtime();
        renderChat();
      }catch(error){
        chatMessagesEl.innerHTML='<div class="empty" style="margin:auto;border:0"><b>Chat gagal dimuat</b><p>'+escapeText(error.message||"Periksa koneksi dan izin database.")+'</p></div>';
        showToast("Gagal memuat chat: "+(error.message||"Kesalahan database"));
      }finally{chatLoading=false;}
    }
    async function loadCommunityMessages(communityId){
      const {data,error}=await supabaseClient.from("community_messages").select("id,community_id,body,created_at,sender_id,profiles!community_messages_sender_id_fkey(ingame_name,class,level)").eq("community_id",communityId).order("created_at",{ascending:true}).limit(300);
      if(error)throw error;
      communityMessages[communityId]=(data||[]).map(mapMessage);
    }
    function renderCommunities(){
      const list=document.getElementById("communityRoomList");
      list.innerHTML="";
      if(!communities.length){const small=document.createElement("div");small.className="community-entry-meta";small.textContent="Belum ada komunitas. Buat komunitas pertama.";list.appendChild(small);return;}
      communities.forEach(c=>{
        const entry=document.createElement("div");entry.className="community-entry";
        const title=document.createElement("div");title.className="community-entry-title";title.textContent=c.name;
        const meta=document.createElement("div");meta.className="community-entry-meta";meta.textContent=(c.description||"Komunitas pemain Alcait")+(c.created_by===currentUser.id?" · Pembuat":"");
        const actions=document.createElement("div");actions.className="community-entry-actions";
        const joined=communityMemberships.has(c.id);
        if(joined){
          const open=document.createElement("button");open.className="mini-btn";open.textContent="Buka chat";open.addEventListener("click",async()=>{activeRoom="community";activeCommunityId=c.id;await loadCommunityMessages(c.id);renderChat();});actions.appendChild(open);
          if(c.created_by!==currentUser.id){const leave=document.createElement("button");leave.className="mini-btn";leave.textContent="Keluar";leave.addEventListener("click",()=>leaveCommunity(c.id));actions.appendChild(leave);}
        }else{
          const join=document.createElement("button");join.className="mini-btn";join.textContent="Gabung";join.addEventListener("click",()=>joinCommunity(c.id));actions.appendChild(join);
        }
        if(c.created_by===currentUser.id){const del=document.createElement("button");del.className="mini-btn";del.style.color="#b42318";del.textContent="Hapus";del.addEventListener("click",()=>deleteCommunity(c.id,c.name));actions.appendChild(del);}
        entry.append(title,meta,actions);list.appendChild(entry);
      });
    }
    async function joinCommunity(id){
      try{
        const {error}=await supabaseClient.from("community_members").insert({community_id:id,user_id:currentUser.id});
        if(error&&error.code!=="23505")throw error;
        communityMemberships.add(id);activeRoom="community";activeCommunityId=id;await loadCommunityMessages(id);renderChat();showToast("Berhasil bergabung ke komunitas.");
      }catch(error){showToast("Gagal bergabung: "+error.message);}
    }
    async function leaveCommunity(id){
      const c=communities.find(x=>x.id===id);
      if(c?.created_by===currentUser.id){showToast("Pembuat komunitas tidak dapat keluar. Hapus komunitas jika ingin menutupnya.");return;}
      try{
        const {error}=await supabaseClient.from("community_members").delete().eq("community_id",id).eq("user_id",currentUser.id);
        if(error)throw error;
        communityMemberships.delete(id);delete communityMessages[id];
        if(activeCommunityId===id){activeCommunityId=null;activeRoom="community";}
        renderChat();showToast("Berhasil keluar dari komunitas.");
      }catch(error){showToast("Gagal keluar: "+error.message);}
    }
    async function deleteCommunity(id,name){
      if(!confirm('Hapus komunitas "'+name+'" beserta seluruh pesan dan anggotanya? Tindakan ini tidak dapat dibatalkan.'))return;
      try{
        const {error}=await supabaseClient.from("communities").delete().eq("id",id);
        if(error)throw error;
        communities=communities.filter(c=>c.id!==id);delete communityMessages[id];communityMemberships.delete(id);
        if(activeCommunityId===id)activeCommunityId=null;
        renderChat();showToast("Komunitas berhasil dihapus.");
      }catch(error){showToast("Hanya pembuat komunitas yang dapat menghapusnya: "+error.message);}
    }
    /* ---- Foto profil di chat: diambil sekali per pengirim, lalu disimpan di memori ---- */
    const chatAvatars=new Map(),chatAvatarPending=new Set();
    function chatInitial(name){return (name||"P").trim().charAt(0).toUpperCase()||"P";}
    function paintChatAvatars(){
      document.querySelectorAll(".msg-av[data-sender]").forEach(el=>{
        const id=el.dataset.sender,src=id===currentUser?.id?profile.avatar:chatAvatars.get(id);
        if(src&&AVATAR_RE.test(src)&&!el.querySelector("img"))setAvatar(el,src,"Foto "+(el.dataset.name||"pemain"),"");
      });
    }
    async function ensureChatAvatars(messages){
      if(!supabaseClient)return;
      const ids=[...new Set(messages.map(m=>m.sender_id))].filter(id=>id&&id!==currentUser?.id&&!chatAvatars.has(id)&&!chatAvatarPending.has(id));
      if(!ids.length){paintChatAvatars();return;}
      ids.forEach(id=>chatAvatarPending.add(id));
      try{
        const {data,error}=await supabaseClient.from("profiles").select("id,avatar").in("id",ids);
        if(!error)(data||[]).forEach(r=>chatAvatars.set(r.id,(r.avatar&&AVATAR_RE.test(r.avatar))?r.avatar:""));
        ids.forEach(id=>{if(!chatAvatars.has(id)&&!error)chatAvatars.set(id,"");});
      }catch(e){}
      ids.forEach(id=>chatAvatarPending.delete(id));
      paintChatAvatars();
    }
    /* ---- Reply, tag, lampiran (global chat) ---- */
    let replyTarget=null,pendingFile=null;
    const ATT_TYPES={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",pdf:"application/pdf",txt:"text/plain",zip:"application/zip"};
    const ATT_MAX=5*1024*1024;
    const attCache=new Map();
    function attKind(file){
      const ext=(file.name.split(".").pop()||"").toLowerCase();
      const type=ATT_TYPES[ext];
      return type||"";
    }
    function fmtSize(n){return n<1024?n+" B":n<1048576?(n/1024).toFixed(0)+" KB":(n/1048576).toFixed(1)+" MB";}
    function startReply(m){replyTarget=m;updateComposeBars();chatInput.focus();}
    function tagUser(name){
      const cur=chatInput.value;chatInput.value=(cur&&!/\s$/.test(cur)?cur+" ":cur)+"@"+name+" ";chatInput.focus();
    }
    function clearAttachment(){pendingFile=null;const f=document.getElementById("chatFile");if(f)f.value="";}
    function updateComposeBars(){
      const rb=document.getElementById("chatReplyBar"),ab=document.getElementById("chatAttachChip");
      rb.hidden=!replyTarget;rb.textContent="";
      if(replyTarget){
        const t=replyTarget.text?replyTarget.text.slice(0,60):(replyTarget.att?"📎 "+replyTarget.att.name:"");
        const lab=mk("span","",""),b=mk("b","","Membalas "+(replyTarget.profile?.ingame_name||"Pemain"));lab.append(b,document.createTextNode(" · "+t));
        rb.append(lab,mkBtn("✕","chat-bar-x",()=>{replyTarget=null;updateComposeBars();}));
        rb.querySelector(".chat-bar-x").setAttribute("aria-label","Batal membalas");
      }
      ab.hidden=!pendingFile;ab.textContent="";
      if(pendingFile){
        ab.append(mk("span","","📎 "+pendingFile.name+" · "+fmtSize(pendingFile.size)+" · hilang otomatis setelah 24 jam"),mkBtn("✕","chat-bar-x",()=>{clearAttachment();updateComposeBars();}));
        ab.querySelector(".chat-bar-x").setAttribute("aria-label","Batalkan lampiran");
      }
    }
    function fillMessageText(el,text){
      const names=[...new Set(globalMessages.map(x=>x.profile?.ingame_name).filter(Boolean))].sort((a,b)=>b.length-a.length);
      if(!names.length||text.indexOf("@")<0){el.textContent=text;return;}
      const re=new RegExp("@("+names.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")","gi");
      let last=0,mt;
      while((mt=re.exec(text))){
        if(mt.index>last)el.appendChild(document.createTextNode(text.slice(last,mt.index)));
        const own=mt[1].toLowerCase()===(profile.ign||"").toLowerCase();
        el.appendChild(mk("span","msg-mention"+(own?" me":""),mt[0]));
        last=mt.index+mt[0].length;
      }
      if(last<text.length)el.appendChild(document.createTextNode(text.slice(last)));
    }
    async function fetchAttachment(path){
      if(attCache.has(path))return attCache.get(path);
      const p=(async()=>{
        const {data,error}=await supabaseClient.storage.from("chat-files").download(path);
        if(error||!data)return null;return data;
      })();
      attCache.set(path,p);
      const r=await p;if(!r)attCache.set(path,Promise.resolve(null));return r;
    }
    function renderAttachment(att){
      const box=mk("div","msg-att");
      const isImg=/^image\//.test(att.type);
      const gone=()=>{box.textContent="";box.className="msg-att gone";box.appendChild(mk("span","","📎 "+att.name+" · file sudah kedaluwarsa"));};
      if(isImg){
        box.classList.add("img");box.appendChild(mk("span","msg-att-load","Memuat gambar..."));
        fetchAttachment(att.path).then(blob=>{
          if(!blob){gone();return;}
          const img=document.createElement("img");img.alt=att.name;img.loading="lazy";
          img.src=URL.createObjectURL(new Blob([blob],{type:att.type}));
          img.addEventListener("click",()=>{const a=document.createElement("a");a.href=img.src;a.target="_blank";a.rel="noopener";a.click();});
          box.textContent="";box.appendChild(img);
        });
      }else{
        const b=mkBtn("📎 "+att.name+" · "+fmtSize(att.size),"msg-att-file",async()=>{
          const blob=await fetchAttachment(att.path);if(!blob){gone();return;}
          const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([blob],{type:att.type}));a.download=att.name;document.body.appendChild(a);a.click();a.remove();
        });
        box.appendChild(b);
      }
      return box;
    }
    document.getElementById("chatAttachBtn").addEventListener("click",()=>document.getElementById("chatFile").click());
    document.getElementById("chatFile").addEventListener("change",e=>{
      const f=e.target.files?.[0];if(!f)return;
      const type=attKind(f);
      if(!type){showToast("Format tidak didukung. Boleh: PNG, JPG, WEBP, GIF, PDF, TXT, ZIP.");e.target.value="";return;}
      if(f.size>ATT_MAX){showToast("Ukuran file maksimal 5 MB.");e.target.value="";return;}
      if(f.size<1){showToast("File kosong.");e.target.value="";return;}
      pendingFile=f;updateComposeBars();chatInput.focus();
    });
    function renderChat(){
      document.querySelectorAll("[data-room]").forEach(b=>b.classList.toggle("active",b.dataset.room===activeRoom));
      document.getElementById("communityRoomArea").hidden=activeRoom!=="community";
      const community=communities.find(c=>c.id===activeCommunityId);
      document.getElementById("chatRoomTitle").textContent=activeRoom==="global"?"🌐 Global Chat":("♧ "+(community?.name||"Komunitas"));
      const sub=document.getElementById("chatRoomSubtitle");sub.textContent=activeRoom==="global"?"":(community?"":"Gabung komunitas untuk mulai mengobrol");sub.hidden=!sub.textContent;
      const actions=document.getElementById("chatRoomActions");actions.innerHTML="";
      chatMessagesEl.innerHTML="";
      const messages=currentMessages();
      if(!messages.length){const empty=document.createElement("div");empty.className="empty";empty.style.cssText="margin:auto;border:0";empty.innerHTML="<b>Belum ada pesan</b><p>Jadilah yang pertama memulai percakapan.</p>";chatMessagesEl.appendChild(empty);}
      let lastDay="",markerDone=false;
      messages.forEach(m=>{
        const day=dayLabel(m.created_at);
        if(day!==lastDay){chatMessagesEl.appendChild(mk("div","chat-sep",day));lastDay=day;}
        const author=m.profile?.ingame_name||"Pemain";
        const mine=m.sender_id===currentUser?.id;
        const isGlobal=activeRoom==="global";
        if(!markerDone&&isGlobal&&chatUnreadFrom&&!mine&&m.created_at>chatUnreadFrom){chatMessagesEl.appendChild(mk("div","chat-sep new","Pesan baru"));markerDone=true;}
        const row=document.createElement("div");row.className="msg-row"+(mine?" mine":"");row.dataset.mid=m.id;
        const av=document.createElement("div");av.className="avatar msg-av";av.dataset.sender=m.sender_id||"";av.dataset.name=author;av.textContent=chatInitial(author);
        const item=document.createElement("div");item.className="message"+(mine?" mine":"");
        const meta=document.createElement("div");meta.className="message-meta";
        const job=m.profile?.class||"Job ?";const level=m.profile?.level?"Lv. "+m.profile.level:"Lv. ?";
        const nameEl=mk("span","msg-name",author);nameEl.title=author;
        meta.append(nameEl,mk("span","msg-sub",job+" · "+level+" · "+chatTime(m.created_at)));
        item.appendChild(meta);
        if(isGlobal&&m.reply_to){
          const orig=globalMessages.find(x=>x.id===m.reply_to);
          const q=mk("button","msg-quote");q.type="button";
          if(orig){
            q.append(mk("b","",orig.profile?.ingame_name||"Pemain"),mk("span","",orig.text?orig.text.slice(0,80):(orig.att?"📎 "+orig.att.name:"")));
            q.addEventListener("click",()=>{const t=chatMessagesEl.querySelector('[data-mid="'+orig.id+'"]');if(t){t.scrollIntoView({block:"center",behavior:"smooth"});t.classList.add("msg-flash");setTimeout(()=>t.classList.remove("msg-flash"),1200);}});
          }else{q.classList.add("gone");q.append(mk("span","","Pesan asli sudah dihapus"));}
          item.appendChild(q);
        }
        if(m.text){const body=document.createElement("div");body.className="message-text";fillMessageText(body,m.text);item.appendChild(body);}
        if(m.att)item.appendChild(renderAttachment(m.att));
        const acts=document.createElement("div");acts.className="message-actions";
        const isOwnerOfRoom=activeRoom==="community"&&community&&community.created_by===currentUser?.id;
        if(isGlobal){
          acts.appendChild(mkBtn("Reply","msg-act",()=>startReply(m)));
          if(!mine)acts.appendChild(mkBtn("Tag","msg-act",()=>tagUser(author)));
        }
        if(!mine){const rep=document.createElement("button");rep.type="button";rep.className="msg-act";rep.textContent="Lapor";rep.addEventListener("click",()=>reportMessage(m));acts.appendChild(rep);}
        if(mine||isStaff()||isOwnerOfRoom){const del=document.createElement("button");del.type="button";del.className="msg-act danger";del.textContent="Hapus";del.addEventListener("click",()=>deleteMessage(m));acts.appendChild(del);}
        if(acts.childNodes.length)item.appendChild(acts);
        row.append(av,item);chatMessagesEl.appendChild(row);
      });
      chatMessagesEl.scrollTop=chatMessagesEl.scrollHeight;
      paintChatAvatars();ensureChatAvatars(messages);
      renderCommunities();
      const canSend=activeRoom==="global"||(community&&communityMemberships.has(activeCommunityId));
      chatInput.disabled=!canSend;document.getElementById("sendChatBtn").disabled=!canSend;
      document.getElementById("chatAttachBtn").disabled=!(canSend&&activeRoom==="global");
      if(activeRoom!=="global"){replyTarget=null;clearAttachment();}
      updateComposeBars();
      chatInput.placeholder=canSend?"Tulis pesan...":"Gabung komunitas untuk mengirim pesan";
    }
    document.querySelectorAll("[data-room]").forEach(b=>b.addEventListener("click",async()=>{
      activeRoom=b.dataset.room;
      if(activeRoom==="global")markChatRead("global");
      if(activeRoom==="community"&&!activeCommunityId){const first=communities.find(c=>communityMemberships.has(c.id));activeCommunityId=first?.id||null;}
      if(activeRoom==="community"&&activeCommunityId&&communityMemberships.has(activeCommunityId)){
        try{await loadCommunityMessages(activeCommunityId);}catch(error){showToast("Gagal memuat chat komunitas: "+error.message);}
      }
      renderChat();
    }));
    document.getElementById("showCreateCommunity").addEventListener("click",()=>{
      const f=document.getElementById("communityCreateForm");f.hidden=!f.hidden;
      if(!f.hidden)document.getElementById("communityName").focus();
    });
    document.getElementById("communityCreateForm").addEventListener("submit",async e=>{
      e.preventDefault();const name=document.getElementById("communityName").value.trim();
      const description=document.getElementById("communityDescription").value.trim();
      if(name.length<2){showToast("Nama komunitas minimal 2 karakter.");return;}
      try{
        const {data,error}=await supabaseClient.from("communities").insert({name,description,created_by:currentUser.id}).select("id,name,description,created_by,created_at").single();
        if(error)throw error;
        const {error:joinError}=await supabaseClient.from("community_members").insert({community_id:data.id,user_id:currentUser.id});
        if(joinError)throw joinError;
        communities.unshift(data);communityMemberships.add(data.id);communityMessages[data.id]=[];activeRoom="community";activeCommunityId=data.id;
        document.getElementById("communityName").value="";document.getElementById("communityDescription").value="";document.getElementById("communityCreateForm").hidden=true;
        renderChat();showToast("Komunitas berhasil dibuat.");
      }catch(error){showToast("Gagal membuat komunitas: "+error.message);}
    });
    chatForm.addEventListener("submit",async e=>{
      e.preventDefault();const value=chatInput.value.trim();
      const isGlobal=activeRoom==="global";
      const file=isGlobal?pendingFile:null;
      if(!value&&!file)return;
      const now=Date.now(),remaining=5000-(now-lastMessageAt);
      if(remaining>0){showToast("Tunggu "+Math.ceil(remaining/1000)+" detik sebelum mengirim lagi.");return;}
      const button=document.getElementById("sendChatBtn");button.disabled=true;
      let uploadedPath=null;
      try{
        const table=isGlobal?"global_chat_messages":"community_messages";
        const payload=isGlobal?{sender_id:currentUser.id,body:value}:{community_id:activeCommunityId,sender_id:currentUser.id,body:value};
        if(isGlobal&&replyTarget)payload.reply_to=replyTarget.id;
        if(file){
          const type=attKind(file),ext=(file.name.split(".").pop()||"").toLowerCase();
          const rnd=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));
          uploadedPath=currentUser.id+"/"+rnd+"."+ext;
          const up=await supabaseClient.storage.from("chat-files").upload(uploadedPath,file,{contentType:type,upsert:false});
          if(up.error){uploadedPath=null;throw up.error;}
          payload.attachment_path=uploadedPath;payload.attachment_name=file.name.slice(0,120);payload.attachment_type=type;payload.attachment_size=file.size;
        }
        const {data:inserted,error}=await supabaseClient.from(table).insert(payload).select(MSG_SELECT[table]).single();
        if(error)throw error;
        uploadedPath=null;
        lastMessageAt=Date.now();chatInput.value="";replyTarget=null;clearAttachment();
        const msg=mapMessage(inserted);
        if(isGlobal)addMessage(globalMessages,msg);
        else{communityMessages[activeCommunityId]=communityMessages[activeCommunityId]||[];addMessage(communityMessages[activeCommunityId],msg);}
        renderChat();
      }catch(error){
        if(uploadedPath){try{await supabaseClient.storage.from("chat-files").remove([uploadedPath]);}catch(x){}}
        showToast("Pesan gagal dikirim: "+error.message);
      }
      finally{button.disabled=false;}
    });
    document.getElementById("avatarFile").addEventListener("change",e=>{
      const file=e.target.files?.[0];if(!file)return;
      if(!/^image\/(png|jpeg|webp)$/.test(file.type)){showToast("Format gambar tidak didukung.");e.target.value="";return;}
      if(file.size>5*1024*1024){showToast("Ukuran foto maksimal 5 MB.");e.target.value="";return;}
      const reader=new FileReader();
      reader.onload=()=>{
        const img=new Image();
        img.onload=()=>{
          const canvas=document.createElement("canvas"),max=256,scale=Math.min(1,max/Math.max(img.width,img.height));
          canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
          canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
          pendingAvatar=canvas.toDataURL("image/jpeg",0.78);
          setAvatar(document.getElementById("editAvatarPreview"),pendingAvatar,"Pratinjau foto profil","P");
        };
        img.src=reader.result;
      };
      reader.readAsDataURL(file);
    });

    /* ===== Party finder ===== */
    let partyTab="find",partyList=[],partyRequests=[],partyMessages=[],partyLoading=false,partyQueued=false,partyChannel=null,partySubscribedOnce=false,partyReloadTimer=null,partyMsgTimer=null,lastPartyMsgAt=0,prevMyPartyId=null,partyDraft="",partyFilter={q:"",job:""};
    const partyBody=document.getElementById("partyBody"),partyTabsEl=document.getElementById("partyTabs");
    const ALL_JOBS=Object.values(JOB_GROUPS).flatMap(g=>g.jobs);
    function mk(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
    function mkBtn(label,cls,fn){const b=mk("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;}
    const PARTY_STATUS={open:["Terbuka",""],full:["Penuh","full"],running:["Sedang run","running"]};
    function partyMembers(p){return p.party_members||[];}
    function memberName(m){return (m.profiles&&m.profiles.ingame_name)||"Pemain";}
    function hostOf(p){return partyMembers(p).find(m=>m.role==="host")||{profiles:null};}
    function myParty(){return partyList.find(p=>partyMembers(p).some(m=>m.player_id===currentUser?.id))||null;}
    function partyRunText(p){
      if(p.status==="running")return "Sedang berjalan";
      if(!p.starts_at)return "Jam fleksibel";
      return new Date(p.starts_at).toLocaleString("id-ID",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
    }
    function skeletonBlock(n){const w=mk("div","skel-wrap");w.setAttribute("aria-label","Memuat");for(let i=0;i<n;i++){const s=mk("div","skeleton tall");s.style.width=(100-i*7)+"%";w.appendChild(s);}return w;}
    function slotDots(used,total){const d=mk("span","slot-dots");d.title=used+" dari "+total+" slot terisi";d.append(mk("span","on","●".repeat(Math.min(used,total))),mk("span","off","○".repeat(Math.max(0,total-used))),mk("small","",used+"/"+total));return d;}
    function slotFact(p){const d=mk("div");d.append(mk("b","","Slot"),slotDots(partyMembers(p).length,p.slots));return d;}
    function fact(label,value){const d=mk("div");d.append(mk("b","",label),mk("span","",value));return d;}
    function chipRow(list){const w=mk("div","party-chips");list.forEach(t=>w.appendChild(mk("span","party-chip",t)));return w;}

    /* pemilih job + level (dipakai buat party dan minta gabung; sengaja kosong tiap kali) */
    function makeJobPicker(){
      const state={job:"",tab:"rank1"};
      const root=mk("div","party-jobpick"),picker=mk("div","job-picker"),tabs=mk("div","job-rank-tabs"),grid=mk("div","job-choice-grid"),note=mk("div","job-selection-note","Pilih job untuk menentukan batas level.");
      const field=mk("div","field"),label=mk("label","","Level "),tag=mk("span","level-limit-label","Pilih job dulu"),lvl=mk("input");
      label.appendChild(tag);lvl.type="number";lvl.min="1";lvl.inputMode="numeric";lvl.placeholder="Pilih job dulu";lvl.disabled=true;
      field.append(label,lvl);picker.append(tabs,grid,note);root.append(picker,field);
      function paint(){
        tabs.replaceChildren();grid.replaceChildren();
        Object.entries(JOB_GROUPS).forEach(([key,g])=>{const b=mkBtn(g.label,"job-rank-tab"+(state.tab===key?" active":""),()=>{state.tab=key;paint();});tabs.appendChild(b);});
        JOB_GROUPS[state.tab].jobs.forEach(j=>grid.appendChild(mkBtn(j,"job-choice"+(state.job===j?" selected":""),()=>{
          state.job=j;const max=JOB_META[j].max;lvl.disabled=false;lvl.max=String(max);lvl.placeholder="1–"+max;tag.textContent="Maks. "+max;
          if(lvl.value&&Number(lvl.value)>max)lvl.value=String(max);note.textContent=j+" · "+JOB_META[j].label;paint();})));
      }
      paint();
      return {el:root,get job(){return state.job;},get level(){return Number(lvl.value);},
        validate(){if(!state.job)return "Pilih job dulu.";const max=JOB_META[state.job].max,v=lvl.value===""?NaN:Number(lvl.value);if(!Number.isInteger(v)||v<1||v>max)return "Level untuk "+state.job+" harus 1–"+max+".";return "";}};
    }
    /* pemilih banyak job (job yang dicari), maksimal 6 */
    function makeJobMulti(max){
      const sel=[];let tab="rank1";
      const root=mk("div","party-jobpick party-wanted"),chips=mk("div","party-chips"),picker=mk("div","job-picker"),tabs=mk("div","job-rank-tabs"),grid=mk("div","job-choice-grid");
      picker.append(tabs,grid);root.append(chips,picker);
      function paint(){
        chips.replaceChildren();
        if(!sel.length)chips.appendChild(mk("small","","Belum ada job dipilih (opsional)."));
        sel.forEach(j=>{const c=mk("span","party-chip",j);const x=mkBtn("×","",()=>{sel.splice(sel.indexOf(j),1);paint();});x.setAttribute("aria-label","Hapus "+j);c.appendChild(x);chips.appendChild(c);});
        tabs.replaceChildren();grid.replaceChildren();
        Object.entries(JOB_GROUPS).forEach(([key,g])=>tabs.appendChild(mkBtn(g.label,"job-rank-tab"+(tab===key?" active":""),()=>{tab=key;paint();})));
        JOB_GROUPS[tab].jobs.forEach(j=>grid.appendChild(mkBtn(j,"job-choice"+(sel.includes(j)?" selected":""),()=>{
          const i=sel.indexOf(j);if(i>=0)sel.splice(i,1);else if(sel.length<max)sel.push(j);else showToast("Maksimal "+max+" job.");paint();})));
      }
      paint();
      return {el:root,get jobs(){return sel.slice();}};
    }
    function openModal(title,content,okLabel,onOk){
      const back=mk("div","modal-back"),box=mk("div","modal-box");
      const acts=mk("div","modal-actions"),body=mk("div","modal-body");
      const close=()=>back.remove();
      const ok=mkBtn(okLabel,"mini-btn",async()=>{ok.disabled=true;try{const keep=await onOk();if(keep!==false)close();}finally{ok.disabled=false;}});
      acts.append(mkBtn("Batal","mini-btn",close),ok);
      body.appendChild(content);box.append(mk("h3","",title),body,acts);back.appendChild(box);
      back.addEventListener("click",e=>{if(e.target===back)close();});document.body.appendChild(back);
    }
    async function partyRpc(name,args,okMsg){
      const {error}=await supabaseClient.rpc(name,args);
      if(error){showToast(error.message||"Terjadi kesalahan.");return false;}
      if(okMsg)showToast(okMsg);return true;
    }

    async function loadParty(showLoading=true){
      if(!authState.loggedIn)return;
      if(partyLoading){partyQueued=true;return;}
      partyLoading=true;
      if(showLoading&&!partyList.length)partyBody.replaceChildren(skeletonBlock(3));
      try{
        await ensureSupabaseClient();
        const [pr,rq]=await Promise.all([
          supabaseClient.from("parties").select("id,host_id,title,goal,min_stats,wanted_jobs,notes,slots,status,starts_at,created_at,last_activity_at,party_members(player_id,role,job,level,profiles!party_members_player_id_fkey(ingame_name))").order("created_at",{ascending:false}).limit(100),
          supabaseClient.from("party_join_requests").select("id,party_id,player_id,job,level,note,status,created_at,profiles!party_join_requests_player_id_fkey(ingame_name)").order("created_at",{ascending:true})]);
        if(pr.error)throw pr.error;if(rq.error)throw rq.error;
        partyList=pr.data||[];partyRequests=rq.data||[];
        const mine=myParty();
        if(mine)await loadPartyMessages(mine.id,false);else partyMessages=[];
        if(prevMyPartyId&&!mine)showToast("Kamu tidak lagi ada di party itu (selesai, ditutup, atau kedaluwarsa).");
        if(mine&&!prevMyPartyId&&partyTab==="create")partyTab="mine";
        prevMyPartyId=mine?mine.id:null;
        subscribePartyRealtime();
        renderParty();
      }catch(error){
        const box=mk("div","empty");box.append(mk("b","","Party gagal dimuat"),mk("p","",error.message||"Periksa koneksi dan izin database."));partyBody.replaceChildren(box);
      }finally{
        partyLoading=false;if(partyQueued){partyQueued=false;loadParty(false);}
      }
    }
    async function loadPartyMessages(partyId,render=true){
      const {data,error}=await supabaseClient.from("party_messages").select("id,body,created_at,sender_id").eq("party_id",partyId).order("created_at",{ascending:true}).limit(200);
      if(error)throw error;
      partyMessages=data||[];
      if(render)renderPartyChatList();
    }
    function schedulePartyReload(){clearTimeout(partyReloadTimer);partyReloadTimer=setTimeout(()=>loadParty(false),350);}
    function subscribePartyRealtime(){
      if(!supabaseClient||partyChannel)return;
      partyChannel=supabaseClient.channel("alcait-party-live")
        .on("postgres_changes",{event:"*",schema:"public",table:"parties"},schedulePartyReload)
        .on("postgres_changes",{event:"*",schema:"public",table:"party_members"},schedulePartyReload)
        .on("postgres_changes",{event:"*",schema:"public",table:"party_join_requests"},schedulePartyReload)
        .on("postgres_changes",{event:"*",schema:"public",table:"party_messages"},()=>{
          const mine=myParty();if(!mine)return;clearTimeout(partyMsgTimer);
          partyMsgTimer=setTimeout(()=>loadPartyMessages(mine.id).catch(()=>{}),250);})
        .subscribe(status=>{if(status==="SUBSCRIBED"){if(partySubscribedOnce)loadParty(false);partySubscribedOnce=true;}});
    }
    function stopPartyRealtime(){
      clearTimeout(partyReloadTimer);clearTimeout(partyMsgTimer);
      if(partyChannel&&supabaseClient){supabaseClient.removeChannel(partyChannel);partyChannel=null;}
      partySubscribedOnce=false;
    }
    function resetPartyState(){guideData=null;stopPartyRealtime();partyList=[];partyRequests=[];partyMessages=[];prevMyPartyId=null;partyTab="find";partyDraft="";}

    function renderParty(){
      renderPartyTabs();
      if(partyTab==="create"){if(!partyBody.querySelector(".party-form"))renderPartyCreate();return;}
      if(partyTab==="mine"){renderPartyMine();if(myParty())markChatRead("party");}else renderPartyFind();
    }
    function renderPartyTabs(){
      partyTabsEl.replaceChildren();
      const mine=myParty(),pending=mine&&mine.host_id===currentUser?.id?partyRequests.filter(r=>r.party_id===mine.id&&r.status==="pending").length:0;
      [["find","Cari Party"],["mine","Party Saya"],["create","Buat Party"]].forEach(([key,label])=>{
        const b=mkBtn(label,"party-tab"+(partyTab===key?" active":""),()=>{partyTab=key;partyBody.replaceChildren();renderParty();});
        if(key==="mine"&&pending)b.appendChild(mk("span","dot",String(pending)));
        partyTabsEl.appendChild(b);
      });
    }

    /* --- Cari Party --- */
    function renderPartyFind(){
      const wrap=mk("div","party-wrap");
      const mine=myParty();
      if(mine){const ban=mk("div","party-banner");ban.append(mk("span","","Kamu sudah ada di party “"+mine.title+"”."),mkBtn("Buka Party Saya","btn btn-outline",()=>{partyTab="mine";renderParty();}));wrap.appendChild(ban);}
      const f=mk("div","party-filter"),q=mk("input"),js=mk("select");
      q.type="search";q.placeholder="Cari judul, tujuan, atau nama ketua";q.value=partyFilter.q;q.maxLength=60;
      js.appendChild(new Option("Semua job dicari",""));ALL_JOBS.forEach(j=>js.appendChild(new Option(j,j)));js.value=partyFilter.job;
      const list=mk("div","party-list");
      const draw=()=>{
        list.replaceChildren();
        const term=partyFilter.q.trim().toLowerCase();
        const rows=partyList.filter(p=>(!partyFilter.job||(p.wanted_jobs||[]).includes(partyFilter.job))&&(!term||[p.title,p.goal,p.min_stats,memberName(hostOf(p))].some(t=>(t||"").toLowerCase().includes(term))))
          .sort((a,b)=>(a.status==="open"?0:1)-(b.status==="open"?0:1));
        if(!rows.length){const e=mk("div","empty");e.append(mk("b","",partyList.length?"Tidak ada party yang cocok":"Belum ada party"),mk("p","",partyList.length?"Coba ubah pencarian atau filter job.":"Jadilah yang pertama membuat party."));list.appendChild(e);return;}
        rows.forEach(p=>list.appendChild(partyCard(p,mine)));
      };
      q.addEventListener("input",()=>{partyFilter.q=q.value;draw();});js.addEventListener("change",()=>{partyFilter.job=js.value;draw();});
      f.append(q,js);wrap.append(f,list);partyBody.replaceChildren(wrap);draw();
    }
    function partyCard(p,mine){
      const c=mk("div","party-card"+(p.status!=="open"?" dim":""));
      const top=mk("div","party-card-top"),left=mk("div");
      left.appendChild(mk("h3","",p.title));if(p.goal)left.appendChild(mk("div","party-goal",p.goal));
      const st=PARTY_STATUS[p.status]||[p.status,""];top.append(left,mk("span","party-pill "+st[1],st[0]));c.appendChild(top);
      const facts=mk("div","party-facts");
      facts.appendChild(fact("Ketua",memberName(hostOf(p))));
      facts.appendChild(slotFact(p));
      facts.appendChild(fact("Jam run",partyRunText(p)));
      if(p.min_stats)facts.appendChild(fact("Statistik min.",p.min_stats));
      c.appendChild(facts);
      if((p.wanted_jobs||[]).length){const w=mk("div");w.appendChild(mk("small","","Mencari: "));w.appendChild(chipRow(p.wanted_jobs));c.appendChild(w);}
      if(p.notes)c.appendChild(mk("div","party-goal",p.notes));
      const acts=mk("div","party-actions");
      const req=partyRequests.find(r=>r.party_id===p.id&&r.player_id===currentUser?.id);
      const isMine=mine&&mine.id===p.id;
      if(p.host_id!==currentUser?.id)acts.appendChild(mkBtn("Lapor","party-link",()=>reportParty(p)));
      if(isMine)acts.appendChild(mkBtn("Party kamu","btn btn-outline",()=>{partyTab="mine";renderParty();}));
      else if(mine){const b=mkBtn("Kamu sudah di party","btn btn-outline",()=>{});b.disabled=true;acts.appendChild(b);}
      else if(p.status==="running"){const b=mkBtn("Sedang berjalan","btn btn-outline",()=>{});b.disabled=true;acts.appendChild(b);}
      else if(p.status==="full"){const b=mkBtn("Slot penuh","btn btn-outline",()=>{});b.disabled=true;acts.appendChild(b);}
      else if(req&&req.status==="rejected"){const b=mkBtn("Ditolak","btn btn-outline",()=>{});b.disabled=true;acts.appendChild(b);}
      else if(req){acts.appendChild(mkBtn("Batalkan permintaan","btn btn-outline",()=>cancelRequest(req)));}
      else acts.appendChild(mkBtn("Minta gabung","btn btn-primary",()=>openJoin(p)));
      c.appendChild(acts);return c;
    }
    function openJoin(p){
      const picker=makeJobPicker(),box=mk("div","party-form"),note=mk("input");
      note.maxLength=120;note.placeholder="Catatan untuk ketua (opsional)";
      const hint=mk("small","","Pilih job dan level yang akan kamu pakai di run ini.");
      const nf=mk("div","field");nf.appendChild(note);box.append(hint,picker.el,nf);
      openModal("Minta gabung: "+p.title,box,"Kirim permintaan",async()=>{
        const err=picker.validate();if(err){showToast(err);return false;}
        const ok=await partyRpc("party_request_join",{p_party_id:p.id,p_job:picker.job,p_level:picker.level,p_note:note.value.trim()||null},"Permintaan terkirim. Tunggu jawaban ketua.");
        if(!ok){loadParty(false);return false;}
        await loadParty(false);
      });
    }
    async function cancelRequest(req){
      const {data,error}=await supabaseClient.from("party_join_requests").delete().eq("id",req.id).select("id");
      if(error){showToast(error.message);return;}
      if(!data||!data.length){showToast("Permintaan sudah tidak ada.");}
      else showToast("Permintaan dibatalkan.");
      loadParty(false);
    }
    async function reportParty(p){
      const reason=await askText("Laporkan party ini","Jelaskan masalahnya (minimal 5 karakter)");
      if(reason===null)return;
      if(reason.length<5){showToast("Alasan minimal 5 karakter.");return;}
      const {error}=await supabaseClient.from("reports").insert({reporter_id:currentUser.id,target_type:"party",target_id:p.id,reason});
      if(error){showToast(error.code==="23505"?"Party ini sudah kamu laporkan.":"Gagal mengirim laporan: "+error.message);return;}
      showToast("Laporan terkirim. Terima kasih.");
    }

    /* --- Party Saya --- */
    function renderPartyMine(){
      const wrap=mk("div","party-wrap"),mine=myParty();
      if(!mine){
        const e=mk("div","empty");e.append(mk("b","","Kamu belum ada di party"),mk("p","","Cari party yang cocok atau buat party sendiri."));
        const row=mk("div","party-actions");row.style.justifyContent="center";
        row.append(mkBtn("Cari Party","btn btn-outline",()=>{partyTab="find";renderParty();}),mkBtn("Buat Party","btn btn-primary",()=>{partyTab="create";partyBody.replaceChildren();renderParty();}));
        e.appendChild(row);wrap.appendChild(e);
        const my=partyRequests.filter(r=>r.player_id===currentUser?.id);
        if(my.length){
          const sec=mk("div","party-section");sec.appendChild(mk("h4","","Permintaan gabung kamu"));
          my.forEach(r=>{
            const p=partyList.find(x=>x.id===r.party_id),row2=mk("div","party-member"),info=mk("div");
            info.append(mk("b","",p?p.title:"Party"),mk("small","",r.job+" · Lv. "+r.level+" · "+(r.status==="rejected"?"Ditolak":"Menunggu ketua")));
            const btns=mk("div","btns");btns.appendChild(mkBtn(r.status==="rejected"?"Hapus":"Batalkan","mini-btn",()=>cancelRequest(r)));
            row2.append(info,btns);sec.appendChild(row2);
          });
          wrap.appendChild(sec);
        }
        partyBody.replaceChildren(wrap);return;
      }
      const isHost=mine.host_id===currentUser?.id;
      const card=mk("div","party-card"),top=mk("div","party-card-top"),left=mk("div");
      left.appendChild(mk("h3","",mine.title));if(mine.goal)left.appendChild(mk("div","party-goal",mine.goal));
      const st=PARTY_STATUS[mine.status]||[mine.status,""];
      const right=mk("div","party-top-right");
      if(partyMembers(mine).length>1){
        const bell=mkBtn("🔔","icon-bell",()=>pingParty(mine,bell));
        bell.title="Panggil anggota party";bell.setAttribute("aria-label","Panggil anggota party");right.appendChild(bell);
      }
      right.appendChild(mk("span","party-pill "+st[1],st[0]));top.append(left,right);card.appendChild(top);
      const facts=mk("div","party-facts");
      facts.appendChild(slotFact(mine));
      facts.appendChild(fact("Jam run",partyRunText(mine)));
      if(mine.min_stats)facts.appendChild(fact("Statistik min.",mine.min_stats));
      card.appendChild(facts);
      if((mine.wanted_jobs||[]).length){const w=mk("div");w.appendChild(mk("small","","Mencari: "));w.appendChild(chipRow(mine.wanted_jobs));card.appendChild(w);}
      if(mine.notes)card.appendChild(mk("div","party-goal",mine.notes));
      const acts=mk("div","party-actions");
      if(isHost){
        if(mine.status!=="running")acts.appendChild(mkBtn("Mulai run","btn btn-outline",()=>startRun(mine)));
        acts.appendChild(mkBtn(mine.status==="running"?"Run selesai":"Tutup party","btn btn-primary",()=>finishParty(mine)));
      }else acts.appendChild(mkBtn("Keluar party","btn btn-outline",()=>leaveParty(mine)));
      card.appendChild(acts);wrap.appendChild(card);

      const ms=mk("div","party-section");ms.appendChild(mk("h4","","Anggota"));
      partyMembers(mine).slice().sort((a,b)=>(b.role==="host")-(a.role==="host")).forEach(m=>{
        const row=mk("div","party-member"),info=mk("div");
        info.append(mk("b","",memberName(m)+(m.role==="host"?" · Ketua":"")),mk("small","",(m.job||"Job belum diatur")+(m.level?" · Lv. "+m.level:"")));
        row.appendChild(info);
        if(isHost&&m.player_id!==currentUser.id){const btns=mk("div","btns");btns.appendChild(mkBtn("Keluarkan","mini-btn",()=>kickMember(mine,m)));row.appendChild(btns);}
        ms.appendChild(row);
      });
      wrap.appendChild(ms);

      if(isHost){
        const reqs=partyRequests.filter(r=>r.party_id===mine.id&&r.status==="pending");
        const rs=mk("div","party-section");rs.appendChild(mk("h4","","Permintaan gabung ("+reqs.length+")"));
        if(!reqs.length)rs.appendChild(mk("div","party-note",mine.status==="running"?"Party sudah berjalan, tidak menerima anggota baru.":"Belum ada permintaan."));
        reqs.forEach(r=>{
          const row=mk("div","party-member"),info=mk("div");
          info.append(mk("b","",(r.profiles&&r.profiles.ingame_name)||"Pemain"),mk("small","",r.job+" · Lv. "+r.level+(r.note?" · “"+r.note+"”":"")));
          const btns=mk("div","btns");
          btns.append(mkBtn("Tolak","mini-btn",()=>respondRequest(r,false)),mkBtn("Terima","mini-btn",()=>respondRequest(r,true)));
          row.append(info,btns);rs.appendChild(row);
        });
        wrap.appendChild(rs);
      }

      const cs=mk("div","party-section");cs.appendChild(mk("h4","","Chat party"));
      const chat=mk("div","party-chat"),list=mk("div","party-chat-list");list.id="partyChatList";
      const form=mk("form","chat-compose"),inp=mk("input");inp.id="partyChatInput";inp.maxLength=500;inp.placeholder="Tulis pesan...";inp.autocomplete="off";inp.value=partyDraft;
      inp.addEventListener("input",()=>{partyDraft=inp.value;});
      const send=mk("button","btn btn-primary","Kirim");send.type="submit";form.append(inp,send);
      form.addEventListener("submit",async e=>{e.preventDefault();await sendPartyMessage(mine,send);});
      chat.append(list,form);cs.appendChild(chat);wrap.appendChild(cs);
      partyBody.replaceChildren(wrap);renderPartyChatList();
    }
    function renderPartyChatList(){
      const list=document.getElementById("partyChatList");if(!list)return;
      const mine=myParty();if(!mine)return;
      list.replaceChildren();
      if(!partyMessages.length)list.appendChild(mk("div","party-note","Belum ada pesan. Sapa anggota party."));
      partyMessages.forEach(m=>{
        const mem=partyMembers(mine).find(x=>x.player_id===m.sender_id),mineMsg=m.sender_id===currentUser?.id;
        const item=mk("div","message"+(mineMsg?" mine":""));
        item.append(mk("div","message-meta",(mem?memberName(mem):"Pemain")+(mem&&mem.job?" · "+mem.job+(mem.level?" · Lv. "+mem.level:""):"")+" · "+chatTime(m.created_at)),mk("div","message-text",m.body));
        const acts=mk("div","message-actions");
        if(!mineMsg)acts.appendChild(mkBtn("Lapor","msg-act",()=>reportMessage({id:m.id})));
        if(mineMsg||mine.host_id===currentUser?.id||isStaff())acts.appendChild(mkBtn("Hapus","msg-act danger",()=>deletePartyMessage(m)));
        if(acts.childNodes.length)item.appendChild(acts);
        list.appendChild(item);
      });
      list.scrollTop=list.scrollHeight;
    }
    async function sendPartyMessage(mine,btn){
      const inp=document.getElementById("partyChatInput"),value=inp.value.trim();if(!value)return;
      const wait=3000-(Date.now()-lastPartyMsgAt);if(wait>0){showToast("Tunggu "+Math.ceil(wait/1000)+" detik sebelum mengirim lagi.");return;}
      btn.disabled=true;
      try{
        const {data,error}=await supabaseClient.from("party_messages").insert({party_id:mine.id,sender_id:currentUser.id,body:value}).select("id,body,created_at,sender_id").single();
        if(error)throw error;
        lastPartyMsgAt=Date.now();inp.value="";partyDraft="";
        if(!partyMessages.some(x=>x.id===data.id))partyMessages.push(data);
        renderPartyChatList();
      }catch(error){showToast("Pesan gagal dikirim: "+error.message);}
      finally{btn.disabled=false;}
    }
    async function deletePartyMessage(m){
      if(!confirm("Hapus pesan ini?"))return;
      const {data,error}=await supabaseClient.from("party_messages").delete().eq("id",m.id).select("id");
      if(error){showToast("Gagal menghapus: "+error.message);return;}
      if(!data||!data.length){showToast("Pesan ini tidak bisa kamu hapus.");return;}
      partyMessages=partyMessages.filter(x=>x.id!==m.id);renderPartyChatList();showToast("Pesan dihapus.");
    }
    async function pingParty(p,btn){
      btn.disabled=true;
      try{
        const {data,error}=await supabaseClient.rpc("party_ping",{p_party_id:p.id});
        if(error)showToast(error.message||"Gagal mengirim notifikasi.");
        else showToast("Notifikasi dikirim ke "+(data||0)+" anggota.");
      }catch(e){showToast("Gagal mengirim notifikasi.");}
      setTimeout(()=>{btn.disabled=false;},3000);
    }
    async function respondRequest(r,accept){
      const ok=await partyRpc("party_respond",{p_request_id:r.id,p_accept:accept},accept?"Pemain diterima.":"Permintaan ditolak.");
      loadParty(false);return ok;
    }
    async function startRun(p){
      if(!confirm("Mulai run? Setelah ini party tidak menerima anggota baru."))return;
      await partyRpc("party_start",{p_party_id:p.id},"Run dimulai.");loadParty(false);
    }
    async function finishParty(p){
      const msg=p.status==="running"?"Run selesai? Party dan chatnya akan dihapus untuk semua anggota.":"Tutup party? Party dan chatnya akan dihapus untuk semua anggota.";
      if(!confirm(msg))return;
      if(await partyRpc("party_finish",{p_party_id:p.id},p.status==="running"?"Run selesai. Party dihapus.":"Party ditutup.")){prevMyPartyId=null;partyTab="find";}
      loadParty(false);
    }
    async function leaveParty(p){
      if(!confirm("Keluar dari party ini?"))return;
      const {data,error}=await supabaseClient.from("party_members").delete().eq("party_id",p.id).eq("player_id",currentUser.id).select("player_id");
      if(error){showToast(error.message);return;}
      if(!data||!data.length){showToast("Tidak bisa keluar dari party ini.");return;}
      prevMyPartyId=null;partyTab="find";showToast("Kamu keluar dari party.");loadParty(false);
    }
    async function kickMember(p,m){
      if(!confirm("Keluarkan "+memberName(m)+" dari party?"))return;
      const {data,error}=await supabaseClient.from("party_members").delete().eq("party_id",p.id).eq("player_id",m.player_id).select("player_id");
      if(error){showToast(error.message);return;}
      if(!data||!data.length){showToast("Anggota tidak bisa dikeluarkan.");return;}
      showToast("Anggota dikeluarkan.");loadParty(false);
    }

    /* --- Buat Party --- */
    function renderPartyCreate(){
      if(myParty()){
        const e=mk("div","empty");e.append(mk("b","","Kamu sudah ada di party"),mk("p","","Keluar atau tutup party kamu dulu sebelum membuat yang baru."));
        e.appendChild(mkBtn("Buka Party Saya","btn btn-primary",()=>{partyTab="mine";renderParty();}));
        partyBody.replaceChildren(e);return;
      }
      const form=mk("form","party-form party-wrap");
      const fld=(label,el,hint)=>{const d=mk("div","field");const l=mk("label","",label);d.append(l,el);if(hint)d.appendChild(mk("small","",hint));return d;};
      const title=mk("input");title.maxLength=50;title.required=true;title.placeholder="Contoh: Run cepat malam";
      const goal=mk("input");goal.maxLength=60;goal.placeholder="Contoh: Dungeon X / farming / event";
      const stats=mk("textarea");stats.maxLength=120;stats.placeholder="Tulis sendiri, contoh: ATK 1500+, HP 20k+, DEF 800+";
      const when=mk("input");when.type="datetime-local";
      const slots=mk("select");for(let i=2;i<=6;i++)slots.appendChild(new Option(i+" pemain (termasuk kamu)",String(i)));slots.value="4";
      const wanted=makeJobMulti(6),mine=makeJobPicker();
      const notes=mk("textarea");notes.maxLength=200;notes.placeholder="Aturan, bawa item apa, voice chat, dll. (opsional)";
      const row=mk("div","row2");row.append(fld("Jam run (opsional)",when,"Kosongkan kalau jamnya fleksibel."),fld("Jumlah slot",slots));
      const mineBox=mk("div","field");mineBox.append(mk("label","","Job dan level kamu di run ini"),mine.el);
      const wantBox=mk("div","field");wantBox.append(mk("label","","Job yang dicari (maks. 6)"),wanted.el);
      const submit=mk("button","btn btn-primary","Buat party");submit.type="submit";
      const acts=mk("div","party-actions");acts.appendChild(submit);
      form.append(fld("Judul party",title),fld("Tujuan",goal),fld("Statistik minimum",stats,"Isi bebas sesuai kebutuhan party kamu."),row,wantBox,mineBox,fld("Catatan",notes),acts);
      form.addEventListener("submit",async e=>{
        e.preventDefault();
        const err=mine.validate();if(err){showToast(err);return;}
        let startsAt=null;if(when.value){const d=new Date(when.value);if(isNaN(d)){showToast("Jam run tidak valid.");return;}startsAt=d.toISOString();}
        submit.disabled=true;
        const ok=await partyRpc("party_create",{p_title:title.value.trim(),p_goal:goal.value.trim()||null,p_min_stats:stats.value.trim()||null,p_wanted_jobs:wanted.jobs,p_slots:Number(slots.value),p_starts_at:startsAt,p_notes:notes.value.trim()||null,p_job:mine.job,p_level:mine.level},"Party dibuat.");
        submit.disabled=false;
        if(ok){partyTab="mine";partyBody.replaceChildren();await loadParty(false);}
      });
      partyBody.replaceChildren(form);
    }


    /* ===== Guide ===== */
    let guideData=null,guideTab="boss",guideBoss=null,guideRole=null,guideQuery="",guideOpenItem=null,guideItemQuery="",guideCat="";
    const guideBodyEl=document.getElementById("guideBody"),guideTabsEl=document.getElementById("guideTabs");
    async function loadGuide(){
      if(guideData){renderGuide();return;}
      guideBodyEl.replaceChildren(skeletonBlock(4));
      try{
        const client=await ensureSupabaseClient();
        const [b,r,i,st,dr]=await Promise.all([
          client.from("guide_bosses").select("key,name,source,sort,cat").order("sort"),
          client.from("guide_rows").select("id,boss_key,sort,t,s,p,r,h,d,updated_by_name,updated_at").order("boss_key").order("sort").limit(5000),
          client.from("guide_items").select("id,title,intro,blocks,sort").order("sort"),
          client.from("guide_settings").select("key,value"),
          client.from("guide_drops").select("id,boss_name,boss_key,grp,tier,item_en,item_jp,category,rate,qty,note,sort").order("sort").limit(3000)
        ]);
        const err=b.error||r.error||i.error||st.error;
        if(err)throw err;
        const byBoss={};
        (r.data||[]).forEach(x=>{(byBoss[x.boss_key]=byBoss[x.boss_key]||[]).push({id:x.id,sort:x.sort,by:x.updated_by_name,at:x.updated_at,t:x.t,s:x.s,p:x.p,r:x.r,h:x.h,d:x.d});});
        const set={};(st.data||[]).forEach(x=>{set[x.key]=x.value;});
        guideData={
          drops:(dr&&dr.data)||[],
          bosses:(b.data||[]).map(x=>({key:x.key,name:x.name,source:x.source,sort:x.sort,cat:x.cat||"",rows:byBoss[x.key]||[]})),
          items:{note:set.items_note||"",sources:set.items_sources||[],bossLinks:set.boss_links||{},
            sections:(i.data||[]).map(x=>({id:x.id,title:x.title,intro:x.intro,sort:x.sort,blocks:x.blocks||[]}))}
        };
        renderGuide();
      }catch(error){
        const box=mk("div","empty");box.append(mk("b","","Guide gagal dimuat"),mk("p","","Periksa koneksi lalu coba lagi."));
        box.appendChild(mkBtn("Coba lagi","btn btn-outline",loadGuide));guideBodyEl.replaceChildren(box);
      }
    }
    function renderGuide(){
      guideTabsEl.replaceChildren();
      [["boss","Guide Boss"],["items","Item & Drop"]].forEach(([k,l])=>guideTabsEl.appendChild(mkBtn(l,"guide-tab"+(guideTab===k?" active":""),()=>{guideTab=k;guideBoss=null;guideQuery="";renderGuide();})));
      if(guideTab==="items")renderGuideItems();
      else if(guideBoss)renderBossDetail();
      else renderBossList();
    }
    const GUIDE_CATS=[["rune","Boss Rune"],["highspirit","High Spirit"],["elemental","Elemental"],["area","Boss Area"],["other","Lainnya"]];
    const GUIDE_ORDER=["Archelon","Sylpha","Vulkan","Buccanner","Phoenix","Baal","Tezcatlipoca","Titania & Oberon","SATAN","Fire Spirit Battle","Earth Spirit Battle","Wind Spirit Battle","Water Spirit Battle","Oculpete","Dulock","Caliente","Dilterio","Draugr","Fafnir","Darsha","Enraged Darsha","Gelgrampa","Konogranma","Iberico","Tebakizoku"];
    const GUIDE_NAMECAT={Archelon:"rune",Sylpha:"rune",Vulkan:"rune",Buccanner:"rune",Phoenix:"highspirit",Baal:"highspirit",Tezcatlipoca:"highspirit","Titania & Oberon":"highspirit",SATAN:"highspirit"};
    function guideEntries(){
      const real=guideData.bosses.map(b=>Object.assign({},b,{cat:b.cat||GUIDE_NAMECAT[b.name]||GUIDE_NAMECAT[b.key]||"other"}));
      const have=new Set();real.forEach(b=>{have.add(b.key.toLowerCase());have.add(b.name.toLowerCase());});
      const seen=new Set(),virt=[];
      guideData.drops.forEach(d=>{
        const n=d.boss_name,k=n.toLowerCase();if(have.has(k)||seen.has(k))return;
        let cat=null;
        if(d.grp==="area")cat="area";else if(d.grp==="spirit-battle"&&/Spirit Battle$/.test(n))cat="elemental";else if(d.grp==="boss")cat=GUIDE_NAMECAT[n]||"other";
        if(!cat)return;seen.add(k);
        virt.push({key:"v:"+n,name:n,source:null,sort:9999,cat,rows:[],virtual:true,dropCount:guideData.drops.filter(x=>x.boss_name===n).length});
      });
      const rank=b=>{const i=GUIDE_ORDER.indexOf(b.name);return i<0?1000+(b.sort||0):i;};
      return real.concat(virt).sort((x,y)=>rank(x)-rank(y)||x.name.localeCompare(y.name));
    }
    function renderBossList(){
      const all=guideEntries(),wrap=mk("div","guide-wrap");
      const cats=GUIDE_CATS.filter(([k])=>all.some(b=>b.cat===k));
      if(!cats.some(([k])=>k===guideCat))guideCat=cats.length?cats[0][0]:"";
      const chips=mk("div","guide-roles guide-cats");
      cats.forEach(([k,l])=>chips.appendChild(mkBtn(l+" ("+all.filter(b=>b.cat===k).length+")","guide-role"+(k===guideCat?" active":""),()=>{guideCat=k;saveNav();renderBossList();})));
      wrap.appendChild(chips);
      const grid=mk("div","guide-boss-grid");
      all.filter(b=>b.cat===guideCat).forEach(b=>{
        const p=guidePartition(b.rows),roles=guideRoleKeys(b.rows).length;
        const card=mkBtn("","guide-boss",()=>{guideBoss=b.key;guideRole=null;guideQuery="";renderGuide();window.scrollTo({top:0});});
        const info=b.virtual?[b.dropCount+" drop","guide belum diisi"]:[p.mech.length?p.mech.length+" mekanik":"",roles?roles+" role":"",p.stats.length?"stat minimum":"",p.party.length?"komposisi party":""];
        {const im=bossImgEl(b.name,true,"guide-boss-img");if(im)card.appendChild(im);}
        card.append(mk("b","",b.name),mk("small","",info.filter(Boolean).join(" · ")));
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
      if(guideCanEdit()){const dv=mk("div","guide-dev");dv.appendChild(mkBtn("+ Tambah boss","btn btn-outline",guideAddBoss));wrap.appendChild(dv);}
      guideBodyEl.replaceChildren(wrap);
    }
    /* bagi baris CSV ke bagian tampilan; tiap baris masuk tepat satu bagian */
    function guideRoleKeys(rows){
      const keys=[];rows.forEach(r=>{if((r.t==="role"||r.t==="deck")&&r.r&&!keys.includes(r.r))keys.push(r.r);});return keys;
    }
    function guidePartition(rows){
      const roleKeys=guideRoleKeys(rows),out={party:[],stats:[],equip:[],mech:[],role:[],notes:[],gloss:[]};
      rows.forEach(r=>{
        if(r.t==="party"||(r.t==="note"&&r.s==="Persiapan"))out.party.push(r);
        else if(r.t==="stats")out.stats.push(r);
        else if(r.t==="equipment")out.equip.push(r);
        else if(r.t==="mechanic")out.mech.push(r);
        else if(r.t==="glossary")out.gloss.push(r);
        else if(r.t==="role"||r.t==="deck"||(r.t==="note"&&roleKeys.includes(r.r)))out.role.push(r);
        else out.notes.push(r);
      });
      return out;
    }
    function guideMatch(r){
      const q=guideQuery.trim().toLowerCase();if(!q)return true;
      return (r.h+" "+r.d+" "+r.r+" "+r.s+" "+r.p).toLowerCase().includes(q);
    }
    function guideRow(r,withRole){
      const row=mk("div","guide-row"),top=mk("div","guide-row-top");
      top.appendChild(mk("b","",r.h||r.s));
      if(withRole&&r.r)top.appendChild(mk("span","guide-tag",r.r));
      if(r.p)top.appendChild(mk("span","guide-tag",r.p));
      row.append(top,mk("p","",r.d));
      if(r.by&&r.at){const dt=new Date(r.at);row.appendChild(mk("small","guide-by","Diperbarui oleh "+r.by+(isNaN(dt)?"":", "+dt.toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}))));}
      if(guideCanEdit()&&r.id){
        const tools=mk("div","guide-row-tools");
        tools.append(mkBtn("Edit","mini-btn",()=>guideEditRow(r.id)),mkBtn("Hapus","mini-btn danger",()=>guideDeleteRow(r.id)));
        row.appendChild(tools);
      }
      return row;
    }
    /* ---- Developer: kelola isi guide (RLS hanya mengizinkan role developer) ---- */
    const GUIDE_TYPES=[["stats","Stat minimum"],["equipment","Equipment"],["party","Party dan komposisi"],["role","Tugas role"],["deck","Skill deck role"],["mechanic","Mekanik boss"],["note","Catatan"],["glossary","Istilah"]];
    function guideIsDev(){return authState.loggedIn&&authState.role==="developer";}
    function guideCanEdit(){return authState.loggedIn&&(authState.role==="developer"||authState.role==="guide_editor");}
    async function guideReload(){guideData=null;await loadGuide();}
    function guideField(label,el){const f=mk("div","field");f.append(mk("label","",label),el);return f;}
    function guideInput(val,max,ph){const i=mk("input");i.type="text";i.maxLength=max;i.value=val||"";if(ph)i.placeholder=ph;return i;}
    function guideRowForm(b,row){
      const typ=mk("select");GUIDE_TYPES.forEach(([k,l])=>{const o=mk("option","",l);o.value=k;typ.appendChild(o);});typ.value=row?row.t:"mechanic";
      const h=guideInput(row&&row.h,120,"Judul singkat, mis. Minimum stats"),s=guideInput(row&&row.s,80,"Subjudul, mis. Tank"),
        p=guideInput(row&&row.p,80,"Fase/wave, mis. Phase 1"),r=guideInput(row&&row.r,80,"Role, mis. Saint (wajib untuk tipe role/deck)");
      const d=mk("textarea");d.maxLength=2000;d.rows=6;d.value=row?row.d:"";d.placeholder="Isi guide";
      const box=mk("div","guide-form");
      box.append(guideField("Tipe",typ),guideField("Judul",h),guideField("Subjudul",s),guideField("Fase / wave",p),guideField("Role",r),guideField("Detail",d),
        mk("small","","Tugas per role butuh tipe role atau deck dan kolom Role terisi."));
      const read=()=>({t:typ.value,h:h.value.trim(),s:s.value.trim(),p:p.value.trim(),r:r.value.trim(),d:d.value.trim()});
      return {el:box,read};
    }
    async function guideSaveRow(b,row,v){
      if(!v.d){showToast("Detail wajib diisi.");return false;}
      if((v.t==="role"||v.t==="deck")&&!v.r){showToast("Isi kolom Role untuk tipe ini.");return false;}
      const client=await ensureSupabaseClient();
      const res=row
        ?await client.from("guide_rows").update(v).eq("id",row.id)
        :await client.from("guide_rows").insert(Object.assign({boss_key:b.key,sort:b.rows.reduce((m,x)=>Math.max(m,x.sort||0),-1)+1},v));
      if(res.error){showToast("Gagal menyimpan: "+(res.error.message||"coba lagi"));return false;}
      showToast(row?"Entri diperbarui.":"Entri ditambahkan.");await guideReload();
    }
    function guideAddRow(){
      const b=guideData&&guideData.bosses.find(x=>x.key===guideBoss);if(!b||!guideCanEdit())return;
      const f=guideRowForm(b,null);
      openModal("Tambah entri: "+b.name,f.el,"Simpan",()=>guideSaveRow(b,null,f.read()));
    }
    function guideEditRow(id){
      const b=guideData&&guideData.bosses.find(x=>x.key===guideBoss);const row=b&&b.rows.find(x=>x.id===id);if(!row||!guideCanEdit())return;
      const f=guideRowForm(b,row);
      openModal("Edit entri",f.el,"Simpan",()=>guideSaveRow(b,row,f.read()));
    }
    function guideDeleteRow(id){
      const b=guideData&&guideData.bosses.find(x=>x.key===guideBoss);const row=b&&b.rows.find(x=>x.id===id);if(!row||!guideCanEdit())return;
      openModal("Hapus entri?",mk("p","","\""+(row.h||row.s||"Entri")+"\" akan dihapus permanen."),"Hapus",async()=>{
        const client=await ensureSupabaseClient();const res=await client.from("guide_rows").delete().eq("id",id);
        if(res.error){showToast("Gagal menghapus: "+(res.error.message||"coba lagi"));return false;}
        showToast("Entri dihapus.");await guideReload();
      });
    }
    async function guideActivateBoss(b){
      if(!guideCanEdit())return;
      const client=await ensureSupabaseClient();
      const res=await client.from("guide_bosses").insert({key:b.name,name:b.name,cat:b.cat,sort:guideData.bosses.reduce((m,x)=>Math.max(m,x.sort||0),-1)+1});
      if(res.error){showToast("Gagal: "+(res.error.message||"coba lagi"));return;}
      showToast("Guide boss dibuat.");guideBoss=b.name;await guideReload();
    }
    function guideAddBoss(){
      if(!guideCanEdit())return;
      const name=guideInput("",60,"Nama boss, mis. Satan"),src=guideInput("",120,"Sumber (opsional)");
      const cat=mk("select");GUIDE_CATS.forEach(([k,l])=>{const o=mk("option","",l);o.value=k;cat.appendChild(o);});cat.value=guideCat||"other";
      const box=mk("div","guide-form");box.append(guideField("Nama boss",name),guideField("Kategori",cat),guideField("Sumber",src));
      openModal("Tambah boss",box,"Simpan",async()=>{
        const n=name.value.trim();if(!n){showToast("Nama boss wajib diisi.");return false;}
        if(guideData.bosses.some(x=>x.key.toLowerCase()===n.toLowerCase())){showToast("Boss itu sudah ada.");return false;}
        const client=await ensureSupabaseClient();
        const res=await client.from("guide_bosses").insert({key:n,name:n,cat:cat.value,source:src.value.trim()||null,sort:guideData.bosses.reduce((m,x)=>Math.max(m,x.sort||0),-1)+1});
        if(res.error){showToast("Gagal menyimpan: "+(res.error.message||"coba lagi"));return false;}
        showToast("Boss ditambahkan.");await guideReload();
      });
    }
    function guideDeleteBoss(){
      const b=guideData&&guideData.bosses.find(x=>x.key===guideBoss);if(!b||!guideIsDev())return;
      openModal("Hapus boss?",mk("p","","Boss \""+b.name+"\" dan "+b.rows.length+" entri guide-nya akan dihapus permanen."),"Hapus",async()=>{
        const client=await ensureSupabaseClient();const res=await client.from("guide_bosses").delete().eq("key",b.key);
        if(res.error){showToast("Gagal menghapus: "+(res.error.message||"coba lagi"));return false;}
        showToast("Boss dihapus.");guideBoss=null;await guideReload();
      });
    }
    function guideSection(title,count,open){
      const d=mk("details","guide-sec");if(open)d.open=true;
      const s=mk("summary","",title);s.appendChild(mk("span","",String(count)));d.appendChild(s);
      const body=mk("div","guide-body");d.appendChild(body);return {el:d,body};
    }
    function renderBossDetail(){
      const b=guideEntries().find(x=>x.key===guideBoss);if(!b){guideBoss=null;renderGuide();return;}
      const wrap=mk("div","guide-wrap"),head=mk("div","guide-head");
      head.append(mkBtn("← Semua boss","btn btn-outline",()=>{guideBoss=null;guideQuery="";renderGuide();}),mk("h2","",b.name));
      wrap.appendChild(head);
      {const im=bossImgEl(b.name,false,"guide-banner");if(im)wrap.appendChild(im);}
      if(b.source)wrap.appendChild(mk("p","guide-src","Sumber: "+b.source));
      const link=guideData.items.bossLinks[b.key];
      if(link)wrap.appendChild(mkBtn("Lihat drop dan item terkait","btn btn-outline",()=>{guideTab="items";guideBoss=null;guideOpenItem=link;renderGuide();}));
      if(guideCanEdit()&&b.virtual){const dv=mk("div","guide-dev");dv.appendChild(mkBtn("Mulai isi guide boss ini","btn btn-outline",()=>guideActivateBoss(b)));wrap.appendChild(dv);}
      else if(guideCanEdit()){const dv=mk("div","guide-dev");dv.appendChild(mkBtn("+ Tambah entri","btn btn-outline",guideAddRow));if(guideIsDev())dv.appendChild(mkBtn("Hapus boss","btn btn-outline",guideDeleteBoss));wrap.appendChild(dv);}
      if(b.virtual)wrap.appendChild(mk("p","guide-note","Guide boss ini belum diisi. Drop item sudah tersedia di bawah."));
      const search=mk("input","guide-search");search.type="search";search.placeholder="Cari di guide "+b.name+" (skill, serangan, role)";search.value=guideQuery;search.maxLength=60;search.style.marginTop="12px";
      const secs=mk("div");
      const draw=(keepOpen)=>{
        const prev=new Set(keepOpen?[...secs.querySelectorAll("details[open]")].map(d=>d.dataset.t):[]);
        secs.replaceChildren();
        const p=guidePartition(b.rows),searching=guideQuery.trim()!=="";let shown=0;
        const sec=(title,count,defOpen)=>{const s=guideSection(title,count,searching||(keepOpen?prev.has(title):defOpen));s.el.dataset.t=title;return s;};
        const addPlain=(title,rows,defOpen)=>{
          const f=rows.filter(guideMatch);if(!f.length)return;shown+=f.length;
          const s=sec(title,f.length,defOpen);f.forEach(r=>s.body.appendChild(guideRow(r,true)));secs.appendChild(s.el);
        };
        guideDropSection(b,sec,searching,secs,()=>{shown++;});
        addPlain("Party dan persiapan",p.party,true);
        addPlain("Stat minimum",p.stats,true);
        addPlain("Equipment",p.equip,false);
        const mech=p.mech.filter(guideMatch);
        if(mech.length){
          shown+=mech.length;const s=sec("Mekanik boss",mech.length,false);let last=null;
          mech.forEach(r=>{const ph=r.p||"Umum";if(ph!==last){s.body.appendChild(mk("div","guide-phase",ph));last=ph;}
            s.body.appendChild(guideRow(Object.assign({},r,{p:""}),true));});
          secs.appendChild(s.el);
        }
        const roleKeys=guideRoleKeys(b.rows);
        if(roleKeys.length){
          if(!guideRole||!roleKeys.includes(guideRole))guideRole=roleKeys[0];
          const pool=p.role.filter(r=>searching?guideMatch(r):r.r===guideRole);
          if(pool.length||!searching){
            const s=sec("Tugas per role",pool.length,false);
            if(!searching){
              const chips=mk("div","guide-roles");
              roleKeys.forEach(k=>chips.appendChild(mkBtn(k,"guide-role"+(k===guideRole?" active":""),()=>{guideRole=k;draw(true);})));
              s.body.appendChild(chips);
            }
            const decks=pool.filter(r=>r.t==="deck"||/deck$/i.test(r.s)),rest=pool.filter(r=>!decks.includes(r));
            [...decks,...rest].forEach(r=>s.body.appendChild(guideRow(r,searching)));
            shown+=pool.length;secs.appendChild(s.el);
          }
        }
        addPlain("Catatan",p.notes,false);
        addPlain("Istilah",p.gloss,false);
        if(!shown)secs.appendChild(mk("div","empty","Tidak ada hasil untuk pencarian ini."));
      };
      search.addEventListener("input",()=>{guideQuery=search.value;draw(false);});
      wrap.append(search,secs);guideBodyEl.replaceChildren(wrap);draw(false);
    }
    function renderGuideItems(){
      const it=guideData.items,top=mk("div","guide-wrap");let wrap=top;
      wrap.appendChild(mk("div","guide-note",it.note));
      const sbox=mk("input","guide-search");sbox.type="search";sbox.placeholder="Cari item (Inggris atau Jepang), mis. Magic Coin, Earrings, 魄片";sbox.maxLength=60;sbox.value=guideItemQuery;
      const sres=mk("div","guide-sres"),rest=mk("div");
      const sdraw=()=>{guideItemQuery=sbox.value;const q=guideItemQuery.trim();sres.replaceChildren();rest.hidden=q!=="";if(q)sres.appendChild(guideItemResults(q));};
      sbox.addEventListener("input",sdraw);top.append(sbox,sres,rest);
      wrap=rest;
      wrap.appendChild(guideAllDrops());
      if(guideCanEdit()){const sd=mk("div","guide-dev");sd.appendChild(mkBtn("+ Tambah section teks","btn btn-outline",()=>sectionEdit(null)));wrap.appendChild(sd);}
      it.sections.forEach(sec=>{
        const s=guideSection(sec.title,"",guideOpenItem===sec.id);s.el.id="guide-item-"+sec.id;
        if(guideCanEdit()){const tl=mk("div","guide-row-tools");tl.appendChild(mkBtn("Edit section","mini-btn",()=>sectionEdit(sec)));s.body.appendChild(tl);}
        if(sec.intro)s.body.appendChild(mk("p","guide-note",sec.intro));
        sec.blocks.forEach(bl=>{
          if(bl.type==="text")s.body.appendChild(mk("p","guide-row",bl.text));
          else if(bl.type==="heading")s.body.appendChild(mk("div","guide-h",bl.text));
          else if(bl.type==="list"){const ul=mk("ul","guide-list");bl.items.forEach(t=>ul.appendChild(mk("li","",t)));s.body.appendChild(ul);}
          else if(bl.type==="table"){
            const w=mk("div","guide-table-wrap"),t=mk("table"),thead=mk("thead"),tr=mk("tr");
            bl.cols.forEach(c=>tr.appendChild(mk("th","",c)));thead.appendChild(tr);t.appendChild(thead);
            const tb=mk("tbody");bl.rows.forEach(r=>{const x=mk("tr");r.forEach(c=>x.appendChild(mk("td","",c)));tb.appendChild(x);});
            t.appendChild(tb);w.appendChild(t);s.body.appendChild(w);
          }
        });
        wrap.appendChild(s.el);
      });
      const src=mk("div","guide-links");src.appendChild(mk("span","","Sumber:"));
      it.sources.forEach(x=>{const a=mk("a","",x.title);a.href=x.url;a.target="_blank";a.rel="noopener noreferrer";src.appendChild(a);});
      wrap.appendChild(src);guideBodyEl.replaceChildren(top);sdraw();
      if(guideOpenItem){const el=document.getElementById("guide-item-"+guideOpenItem);guideOpenItem=null;if(el)setTimeout(()=>el.scrollIntoView({block:"start"}),30);}
    }

    /* ===== v0.31: drop item ===== */
    const DROP_RATE={fixed:["Tetap",0],high:["Tinggi",1],medium:["Sedang",2],low:["Rendah",3],rare:["Langka",4]};
    const DROP_CAT={coin:"Koin",material:"Bahan",piercing:"Piercing",weapon:"Senjata",spirit:"Pecahan roh",crystal:"Kristal",box:"Box",rune:"Rune"};
    const DROP_TIERS=["Beginner","Intermediate","Advanced","Super"];
    function dropsOf(b){return guideData.drops.filter(d=>d.boss_key?d.boss_key===b.key:d.boss_name===b.name);}
    function dropRow(d,showBoss){
      const row=mk("div","drop-row"),main=mk("div","drop-main");
      main.appendChild(mk("b","",d.item_en));
      if(d.item_jp)main.appendChild(mk("small","",d.item_jp));
      const meta=mk("div","drop-meta");
      const rt=DROP_RATE[d.rate]||[d.rate,9];
      meta.appendChild(mk("span","drop-rate r-"+d.rate,rt[0]));
      if(d.qty)meta.appendChild(mk("span","guide-tag",d.qty));
      if(DROP_CAT[d.category])meta.appendChild(mk("span","guide-tag",DROP_CAT[d.category]));
      if(showBoss)meta.appendChild(mk("span","guide-tag",d.boss_name+(d.tier?" · "+d.tier:"")));
      else if(d.tier)meta.appendChild(mk("span","guide-tag",d.tier));
      row.append(main,meta);
      if(d.note)row.appendChild(mk("small","drop-note",d.note));
      if(guideCanEdit()){const t=mk("div","guide-row-tools");t.append(mkBtn("Edit","mini-btn",()=>dropEdit(d)),mkBtn("Hapus","mini-btn",()=>dropDelete(d)));row.appendChild(t);}
      return row;
    }
    function dropBlock(list,showBoss){
      const box=mk("div","drop-list");
      const sorted=list.slice().sort((x,y)=>{const ti=DROP_TIERS.indexOf(x.tier),tj=DROP_TIERS.indexOf(y.tier);return (ti-tj)||((DROP_RATE[x.rate]||[0,9])[1]-(DROP_RATE[y.rate]||[0,9])[1])||(x.sort-y.sort);});
      let last=null;
      sorted.forEach(d=>{if(!showBoss&&d.tier!==last){if(d.tier)box.appendChild(mk("div","guide-phase",d.tier));last=d.tier;}box.appendChild(dropRow(d,showBoss));});
      return box;
    }
    function guideDropSection(b,sec,searching,secs,count){
      const all=dropsOf(b);if(!all.length&&!(guideCanEdit()&&guideQuery.trim()===""))return;
      const q=guideQuery.trim().toLowerCase();
      const list=q?all.filter(d=>(d.item_en+" "+d.item_jp+" "+d.note+" "+d.tier).toLowerCase().includes(q)):all;
      if(!list.length&&!(guideCanEdit()&&!q))return;count();
      const s=sec("Drop item",list.length,true);
      if(guideCanEdit())s.body.appendChild(mkBtn("+ Tambah item","btn btn-outline",()=>dropAdd(b.name)));
      s.body.appendChild(mk("p","guide-note","Nama item = terjemahan tidak resmi. Peluang: Tetap > Tinggi > Sedang > Rendah > Langka."));
      s.body.appendChild(dropBlock(list,false));secs.appendChild(s.el);
    }
    function guideItemResults(q){
      const box=mk("div"),ql=q.toLowerCase();
      const hits=guideData.drops.filter(d=>(d.item_en+" "+d.item_jp+" "+d.boss_name+" "+d.category+" "+(DROP_CAT[d.category]||"")).toLowerCase().includes(ql));
      if(!hits.length){box.appendChild(mk("div","empty","Item tidak ditemukan. Coba nama Inggris atau Jepang."));return box;}
      const byItem={};hits.forEach(d=>{(byItem[d.item_en]=byItem[d.item_en]||[]).push(d);});
      box.appendChild(mk("p","guide-note",hits.length+" drop dari "+Object.keys(byItem).length+" item"));
      Object.keys(byItem).sort().slice(0,40).forEach(name=>{
        const g=byItem[name],card=mk("div","drop-item");
        card.appendChild(mk("b","",name));if(g[0].item_jp)card.appendChild(mk("small","",g[0].item_jp));
        const ul=mk("div","drop-from");
        g.forEach(d=>{const r=mk("div","drop-line");if(guideCanEdit())r.appendChild(mkBtn("Edit","mini-btn",()=>dropEdit(d)));r.append(mk("span","",d.boss_name+(d.tier?" · "+d.tier:"")),mk("span","drop-rate r-"+d.rate,((DROP_RATE[d.rate]||[d.rate])[0])+(d.qty?" "+d.qty:"")));ul.appendChild(r);});
        card.appendChild(ul);box.appendChild(card);
      });
      return box;
    }
    function guideAllDrops(){
      const names=[];guideData.drops.forEach(d=>{if(!names.includes(d.boss_name))names.push(d.boss_name);});
      const wrap=mk("div"),hd=mk("div","guide-dev");wrap.appendChild(mk("div","guide-h","Drop per boss"));
      if(guideCanEdit()){hd.appendChild(mkBtn("+ Tambah item","btn btn-outline",()=>dropAdd("")));wrap.appendChild(hd);}
      const GL={boss:"Boss besar",area:"Boss area",raid:"Raid lapangan","spirit-battle":"Spirit battle dan team battle",chronicle:"Boss chronicle"};
      Object.keys(GL).concat([...new Set(guideData.drops.map(d=>d.grp))].filter(g=>!GL[g])).forEach(g=>{
        const ns=names.filter(n=>guideData.drops.some(d=>d.boss_name===n&&d.grp===g));if(!ns.length)return;
        wrap.appendChild(mk("div","guide-phase",GL[g]||g));
        ns.forEach(n=>{const list=guideData.drops.filter(d=>d.boss_name===n&&d.grp===g);const s=guideSection(n,list.length,false);s.body.appendChild(dropBlock(list,false));wrap.appendChild(s.el);});
      });
      return wrap;
    }

    /* ===== v0.32: editor drop item ===== */
    const DROP_GRP=[["boss","Boss besar"],["area","Boss area"],["raid","Raid lapangan"],["spirit-battle","Spirit battle / team battle"],["chronicle","Boss chronicle"]];
    function dropEdit(d){
      if(!guideCanEdit())return;
      const sel=(opts,val)=>{const s=mk("select");opts.forEach(([k,l])=>{const o=mk("option","",l);o.value=k;s.appendChild(o);});s.value=val;return s;};
      const names=[...new Set(guideData.drops.map(x=>x.boss_name))].sort();
      const dl=mk("datalist");dl.id="dropBossNames";names.forEach(n=>{const o=mk("option");o.value=n;dl.appendChild(o);});
      const boss=guideInput(d&&d.boss_name,60,"Nama boss, mis. Fafnir");boss.setAttribute("list","dropBossNames");
      const grp=sel(DROP_GRP,d?d.grp:"area"),tier=sel([["","Semua tier"]].concat(DROP_TIERS.map(t=>[t,t])),d?d.tier:"");
      const en=guideInput(d&&d.item_en,80,"Nama item (Inggris)"),jp=guideInput(d&&d.item_jp,80,"Nama Jepang (opsional)");
      const cat=sel(Object.keys(DROP_CAT).map(k=>[k,DROP_CAT[k]]),d?d.category:"material");
      const rate=sel(Object.keys(DROP_RATE).map(k=>[k,DROP_RATE[k][0]]),d?d.rate:"fixed");
      const qty=guideInput(d&&d.qty,20,"Jumlah, mis. x50"),note=guideInput(d&&d.note,300,"Catatan (opsional)");
      const box=mk("div","guide-form");
      const two=(x,y)=>{const r=mk("div","form-2");r.append(x,y);return r;};
      box.append(dl,guideField("Nama item (Inggris)",en),guideField("Nama Jepang",jp),two(guideField("Peluang",rate),guideField("Jumlah",qty)),two(guideField("Jenis",cat),guideField("Tier",tier)),guideField("Boss",boss),guideField("Kelompok",grp),guideField("Catatan",note));
      openModal(d?"Edit drop":"Tambah drop",box,"Simpan",async()=>{
        const v={boss_name:boss.value.trim(),grp:grp.value,tier:tier.value,item_en:en.value.trim(),item_jp:jp.value.trim(),category:cat.value,rate:rate.value,qty:qty.value.trim(),note:note.value.trim(),updated_at:new Date().toISOString()};
        if(!v.boss_name||!v.item_en){showToast("Nama boss dan nama item wajib diisi.");return false;}
        const gb=guideData.bosses.find(x=>x.name.toLowerCase()===v.boss_name.toLowerCase());v.boss_key=gb?gb.key:null;
        const client=await ensureSupabaseClient();
        const res=d?await client.from("guide_drops").update(v).eq("id",d.id)
          :await client.from("guide_drops").insert(Object.assign({sort:guideData.drops.reduce((m,x)=>Math.max(m,x.sort||0),0)+1},v));
        if(res.error){showToast("Gagal menyimpan: "+(res.error.message||"coba lagi"));return false;}
        showToast(d?"Drop diperbarui.":"Drop ditambahkan.");await guideReload();
      });
    }
    function dropDelete(d){
      if(!guideCanEdit())return;
      openModal("Hapus drop?",mk("p","","\""+d.item_en+"\" dari "+d.boss_name+" akan dihapus permanen."),"Hapus",async()=>{
        const client=await ensureSupabaseClient();const res=await client.from("guide_drops").delete().eq("id",d.id);
        if(res.error){showToast("Gagal menghapus: "+(res.error.message||"coba lagi"));return false;}
        showToast("Drop dihapus.");await guideReload();
      });
    }

    /* ===== v0.35: tambah item sederhana + editor section ===== */
    function dropGuessCat(n){
      const s=n.toLowerCase();
      if(/earring|piercing/.test(s))return "piercing";
      if(/coin/.test(s))return "coin";
      if(/shard/.test(s))return "spirit";
      if(/crystal|diopside|tourmaline|stone$/.test(s))return /stone/.test(s)&&!/refining/.test(s)?"material":"crystal";
      if(/box/.test(s))return "box";
      if(/rune/.test(s))return "rune";
      if(/sword|axe|staff|spear|blade|edge|shield|knuckle|shooter|hawk|rapier|trident|stick|fist|slicer|kalinga|hammer|dagger|buckler|jamadhar/.test(s)&&!/enhanced/.test(s))return "weapon";
      return "material";
    }
    function dropParseLines(txt){
      return txt.split("\n").map(l=>l.trim()).filter(Boolean).slice(0,60).map(l=>{
        const m=l.match(/^(.*?)(?:\s+[x×]\s*(\d+(?:\s*-\s*\d+)?))?$/i);
        return {item_en:(m[1]||l).trim().slice(0,80),qty:m[2]?"x"+m[2].replace(/\s+/g,""):""};
      }).filter(x=>x.item_en);
    }
    function dropChips(opts,val,onPick){
      const box=mk("div","guide-roles guide-cats");let cur=val;
      const draw=()=>{box.replaceChildren();opts.forEach(([k,l])=>box.appendChild(mkBtn(l,"guide-role"+(k===cur?" active":""),()=>{cur=k;draw();onPick&&onPick(k);})));};
      draw();return {el:box,get:()=>cur};
    }
    function dropAdd(preBoss){
      if(!guideCanEdit())return;
      const names=[...new Set(guideData.drops.map(x=>x.boss_name))].sort();
      const dl=mk("datalist");dl.id="dropBossNames2";names.forEach(n=>{const o=mk("option");o.value=n;dl.appendChild(o);});
      const boss=guideInput(preBoss||"",60,"Pilih atau ketik nama boss");boss.setAttribute("list","dropBossNames2");
      const grpSel=mk("select");DROP_GRP.forEach(([k,l])=>{const o=mk("option","",l);o.value=k;grpSel.appendChild(o);});grpSel.value="area";
      const grpField=guideField("Kelompok boss baru",grpSel);
      const tier=dropChips([["","Semua"]].concat(DROP_TIERS.map(t=>[t,t])),"");
      const ta=mk("textarea");ta.rows=6;ta.maxLength=3000;ta.placeholder="Satu item per baris, mis.\nMagic Coin [Gold] x7\nSure-Hit Earrings";
      const rate=dropChips(Object.keys(DROP_RATE).map(k=>[k,DROP_RATE[k][0]]),"fixed",()=>pv());
      const prev=mk("div","drop-preview");
      const pv=()=>{
        const known=names.some(n=>n.toLowerCase()===boss.value.trim().toLowerCase());grpField.hidden=known||!boss.value.trim();
        const items=dropParseLines(ta.value);prev.replaceChildren();
        if(!items.length){prev.appendChild(mk("small","","Belum ada item."));return;}
        const bn=boss.value.trim().toLowerCase();
        items.forEach(it=>{
          const dup=guideData.drops.some(d=>d.boss_name.toLowerCase()===bn&&d.tier===tier.get()&&d.item_en.toLowerCase()===it.item_en.toLowerCase());
          const r=mk("div","drop-prev-row"+(dup?" dup":""));
          r.append(mk("span","",it.item_en),mk("span","guide-tag",(DROP_RATE[rate.get()]||[""])[0]+(it.qty?" "+it.qty:"")),mk("span","guide-tag",DROP_CAT[dropGuessCat(it.item_en)]||""));
          if(dup)r.appendChild(mk("small","","sudah ada"));
          prev.appendChild(r);
        });
      };
      [boss,ta].forEach(e=>e.addEventListener("input",pv));
      tier.el.addEventListener("click",()=>setTimeout(pv,0));
      const box=mk("div","guide-form");
      box.append(dl,guideField("Boss",boss),grpField,guideField("Tier",tier.el),guideField("Item (satu per baris, jumlah di belakang: x7)",ta),guideField("Peluang",rate.el),prev);
      pv();
      openModal("Tambah item",box,"Simpan",async()=>{
        const bn=boss.value.trim(),items=dropParseLines(ta.value);
        if(!bn){showToast("Pilih atau isi nama boss.");return false;}
        if(!items.length){showToast("Tulis minimal satu item.");return false;}
        const ex=guideData.drops.find(d=>d.boss_name.toLowerCase()===bn.toLowerCase());
        const gb=guideEntries().find(x=>x.name.toLowerCase()===bn.toLowerCase()&&!x.virtual);
        const grp=ex?ex.grp:grpSel.value,realName=ex?ex.boss_name:bn;
        let s0=guideData.drops.reduce((m,x)=>Math.max(m,x.sort||0),0);
        const rows=items.map((it,i)=>({boss_name:realName,boss_key:gb?gb.key:null,grp,tier:tier.get(),item_en:it.item_en,item_jp:"",category:dropGuessCat(it.item_en),rate:rate.get(),qty:it.qty,note:"",sort:s0+i+1}));
        const client=await ensureSupabaseClient();const res=await client.from("guide_drops").insert(rows);
        if(res.error){showToast("Gagal menyimpan: "+(res.error.message||"coba lagi"));return false;}
        showToast(rows.length+" item ditambahkan.");await guideReload();
      });
    }
    function blocksToText(bl){
      const out=[];
      (bl||[]).forEach(b=>{
        if(b.type==="heading")out.push("# "+b.text);
        else if(b.type==="text")out.push(b.text);
        else if(b.type==="list")(b.items||[]).forEach(t=>out.push("- "+t));
        else if(b.type==="table"){out.push("| "+b.cols.join(" | ")+" |");(b.rows||[]).forEach(r=>out.push("| "+r.join(" | ")+" |"));}
        out.push("");
      });
      return out.join("\n").trim();
    }
    function textToBlocks(txt){
      const L=txt.split("\n"),out=[];let list=null,tab=null;
      const flush=()=>{if(list){out.push({type:"list",items:list});list=null;}if(tab){const cols=tab[0],rows=tab.slice(1).map(r=>cols.map((_,i)=>r[i]||""));out.push({type:"table",cols,rows});tab=null;}};
      L.forEach(raw=>{
        const l=raw.trim();
        if(!l){flush();return;}
        if(l.startsWith("# ")){flush();out.push({type:"heading",text:l.slice(2).trim()});return;}
        if(l.startsWith("- ")){if(tab)flush();(list=list||[]).push(l.slice(2).trim());return;}
        if(l.startsWith("|")){
          if(list)flush();
          const cells=l.replace(/^\|/,"").replace(/\|$/,"").split("|").map(c=>c.trim());
          if(cells.every(c=>/^:?-{2,}:?$/.test(c)))return;
          (tab=tab||[]).push(cells);return;
        }
        flush();out.push({type:"text",text:l});
      });
      flush();return out;
    }
    function sectionEdit(sec){
      if(!guideCanEdit())return;
      const title=guideInput(sec&&sec.title,80,"Judul section"),intro=guideInput(sec&&sec.intro,300,"Keterangan singkat (opsional)");
      const ta=mk("textarea");ta.rows=14;ta.maxLength=8000;ta.value=sec?blocksToText(sec.blocks):"";
      ta.placeholder="# Judul kecil\nParagraf biasa\n\n- poin satu\n- poin dua\n\n| Kolom A | Kolom B |\n| isi 1 | isi 2 |";
      const box=mk("div","guide-form");
      box.append(guideField("Judul",title),guideField("Keterangan",intro),guideField("Isi",ta),
        mk("small","","Format: awali baris dengan # untuk judul kecil, - untuk poin, dan | untuk tabel (baris pertama = judul kolom). Baris lain jadi paragraf. Pisahkan blok dengan baris kosong."));
      openModal(sec?"Edit section":"Tambah section",box,"Simpan",async()=>{
        const t=title.value.trim();if(!t){showToast("Judul wajib diisi.");return false;}
        const blocks=textToBlocks(ta.value);
        const client=await ensureSupabaseClient();
        const v={title:t,intro:intro.value.trim()||null,blocks};
        const res=sec?await client.from("guide_items").update(v).eq("id",sec.id)
          :await client.from("guide_items").insert(Object.assign({id:t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)+"-"+Math.random().toString(36).slice(2,6),sort:guideData.items.sections.reduce((m,x)=>Math.max(m,x.sort||0),0)+1},v));
        if(res.error){showToast("Gagal menyimpan: "+(res.error.message||"coba lagi"));return false;}
        showToast("Section disimpan.");guideOpenItem=sec?sec.id:null;await guideReload();
      });
    }

    /* ===== v0.38: gambar boss (Assets/<file>.webp; kartu memakai thumbs/ bila ada) ===== */
    const BOSS_IMG={archelon:"archeleon-bos-rune",buccanner:"buccaner-bos-rune",buccaneer:"buccaner-bos-rune",sylpha:"sylpa-bos-rune",vulkan:"vulkan-bos-rune",baal:"baal-bos-hs",phoenix:"phoenix-bos-hs",satan:"satan-bos-hs",tezcatlipoca:"tezcat-bos-hs","titania & oberon":"titania-bos-hs"};
    function bossImgFile(name){return BOSS_IMG[String(name||"").toLowerCase()]||null;}
    function bossImgEl(name,thumb,cls){
      const f=bossImgFile(name);if(!f)return null;
      const im=document.createElement("img");im.className=cls;im.alt="";im.decoding="async";im.width=thumb?480:1280;im.height=thumb?270:720;
      const full="Assets/"+f+".webp";
      im.src=thumb?"Assets/thumbs/"+f+".webp":full;
      im.addEventListener("error",()=>{if(thumb&&!im.dataset.fb){im.dataset.fb="1";im.src=full;}else im.remove();});
      return im;
    }

    /* ===== v0.39: Database Monster Hunter (login wajib; data di tabel mh_* Supabase) ===== */
        const MH_WTYPES=["Great Sword","Long Sword","Sword and Shield","Dual Blades","Hammer","Hunting Horn","Lance","Gunlance","Switch Axe","Charge Blade","Insect Glaive","Light Bowgun","Heavy Bowgun","Bow"];
    const MH_SLOTS=["Head","Body","Arms","Waist","Legs"];
    const MH_TABLES=["mh_items","mh_monsters","mh_weapons","mh_armor","mh_decorations","mh_skill_trees","mh_skills","mh_equip_skills","mh_recipes","mh_combos","mh_locations","mh_gathering","mh_drops","mh_quests","mh_quest_monsters","mh_quest_rewards","mh_misc"];
    const MH_TBL={item:"mh_items",material:"mh_items",deco:"mh_items",weapon:"mh_weapons",armor:"mh_armor",monster:"mh_monsters",quest:"mh_quests",location:"mh_locations",skill:"mh_skill_trees"};
    let mhGame="mhgu",mhQuery="",mhFilter={},mhStack=[],mhTok=0,mhHas=null,mhLastName="";
    const mhCache=new Map();
    try{const g=localStorage.getItem("alcait_mh_game");if(g==="mhfu"||g==="mhgu")mhGame=g;}catch(e){}

    function mhSafe(q){return String(q||"").replace(/[%,()*_\\]/g," ").trim().slice(0,60);}
    async function mhRun(q){
      const key=q&&q.url&&(!q.method||q.method==="GET")?"q:"+String(q.url):null;
      try{const r=await q;if(r.error)throw new Error(r.error.message||"query gagal");const d=r.data||[];if(key)OFF.put(key,d);return d;}
      catch(e){if(key&&OFF.isNetErr(e)){const c=await OFF.get(key);if(c!==undefined)return c;}throw e;}
    }
    async function mhSb(){return await ensureSupabaseClient();}
    async function mhNames(kind,ids){
      const t=MH_TBL[kind];const out=new Map();if(!t)return out;
      ids=[...new Set(ids.filter(x=>x!=null))];const need=[];
      ids.forEach(id=>{const k=mhGame+":"+t+":"+id;if(mhCache.has(k))out.set(id,mhCache.get(k));else need.push(id);});
      if(need.length){
        const sb=await mhSb();
        for(let i=0;i<need.length;i+=120){
          const rows=await mhRun(sb.from(t).select("id,name").eq("game",mhGame).in("id",need.slice(i,i+120)));
          rows.forEach(r=>{mhCache.set(mhGame+":"+t+":"+r.id,r.name);out.set(r.id,r.name);});
        }
      }
      return out;
    }
    function mhLink(kind,id,label){const b=mkBtn(label||("#"+id),"mh-link",()=>mhOpen(kind==="deco"?"item":kind,id));return b;}
    function mhStars(n){return n>0?"★".repeat(Math.min(n,5)):"–";}
    function mhSec(title,content,open,count){
      const d=mk("details","guide-sec");if(open)d.open=true;
      const s=document.createElement("summary");s.appendChild(document.createTextNode(title));if(count!=null)s.appendChild(mk("span","",String(count)));
      d.appendChild(s);const b=mk("div","guide-body");b.appendChild(content);d.appendChild(b);return d;
    }
    function mhTable(head,rows){
      const w=mk("div","guide-table-wrap"),t=document.createElement("table"),th=document.createElement("thead"),tr=document.createElement("tr");
      head.forEach(h=>tr.appendChild(mk("th","",h)));th.appendChild(tr);t.appendChild(th);
      const tb=document.createElement("tbody");
      rows.forEach(r=>{const x=document.createElement("tr");r.forEach(c=>{const td=document.createElement("td");if(c instanceof Node)td.appendChild(c);else td.textContent=(c==null||c==="")?"–":String(c);x.appendChild(td);});tb.appendChild(x);});
      t.appendChild(tb);w.appendChild(t);return w;
    }
    function mhStatGrid(pairs){
      const g=mk("div","mh-stats");
      pairs.forEach(([l,v])=>{if(v==null||v==="")return;const c=mk("div","mh-stat");c.append(mk("small","",l),mk("b","",String(v)));g.appendChild(c);});
      return g;
    }
    function mhRow(kind,id,title,sub,tag){
      const b=mk("button","mh-row");b.type="button";
      const m=mk("div","mh-row-main");m.append(mk("b","",title));if(sub)m.appendChild(mk("small","",sub));
      b.appendChild(m);if(tag)b.appendChild(mk("span","mh-tag",tag));
      b.addEventListener("click",()=>mhOpen(kind,id));return b;
    }
    function mhNote(t){return mk("p","guide-note",t);}
    async function mhHasData(){
      if(mhHas&&mhHas.game===mhGame)return mhHas.v;
      const sb=await mhSb();
      const r=await sb.from("mh_monsters").select("id",{count:"exact",head:true}).eq("game",mhGame);
      mhHas={game:mhGame,v:!r.error&&(r.count||0)>0};return mhHas.v;
    }
    async function mhEmptyEl(){
      const has=await mhHasData();
      return mhNote(has?"Tidak ada hasil.":(authState.role==="developer"?"Data game ini belum diimpor. Gunakan panel Import di bagian bawah halaman.":"Data game ini belum tersedia."));
    }

    /* ---- sharpness ---- */
    const MH_SHARP_COL=["#c0392b","#e67e22","#f1c40f","#27ae60","#2980b9","#ecf0f1","#8e44ad"];
    function mhSharpBar(vals,label){
      const sum=vals.reduce((a,b)=>a+b,0),max=Math.max(40,sum);
      const w=mk("div","mh-sharp");w.appendChild(mk("small","",label));
      const bar=mk("div","mh-sharp-bar");
      vals.forEach((v,i)=>{if(v>0){const s=mk("i");s.style.width=(v/max*100)+"%";s.style.background=MH_SHARP_COL[i]||"#999";s.title=String(v);bar.appendChild(s);}});
      w.appendChild(bar);return w;
    }
    function mhSharpEl(w){
      const box=mk("div","mh-sharps");
      const parse=s=>String(s).split(/[.\-]/).filter(x=>x!=="").map(Number).filter(n=>!isNaN(n));
      if(w.game==="mhgu"&&w.sharpness){
        const names=["Dasar","Handicraft 1","Handicraft 2"];
        String(w.sharpness).trim().split(/\s+/).forEach((g,i)=>{const v=parse(g);if(v.length)box.appendChild(mhSharpBar(v,names[i]||"Varian "+(i+1)));});
      }else{
        if(w.sharpness)box.appendChild(mhSharpBar(parse(w.sharpness),"Dasar"));
        if(w.data&&w.data.sharpness_plus)box.appendChild(mhSharpBar(parse(w.data.sharpness_plus),"Sharpness +1"));
      }
      return box.childNodes.length?box:null;
    }

    /* ---- shell: daftar kartu monster (utama) · kategori lain · detail · pencarian ---- */
    const MH_CATS=[["monster","Monster","🐉"],["weapon","Senjata","⚔"],["armor","Armor","🛡"],["item","Item","🎒"],["material","Material","◈"],["quest","Quest","📜"],["skill","Skill","✦"],["location","Lokasi","🗺"],["mechanic","Mekanik","⚙"]];
    const MH_AVAIL={mhgu:["monster","weapon","armor","item","material","quest","skill","location"],mhfu:["monster","weapon","armor","item","quest","skill","location"],mhp3:[]};
    const MH_GINFO=[
      {k:"mhp3",short:"MHP3rd",name:"Monster Hunter Portable 3rd",on:false},
      {k:"mhfu",short:"MHFU",name:"Monster Hunter Freedom Unite",on:true},
      {k:"mhgu",short:"MHGU",name:"Monster Hunter Generations Ultimate",on:true}
    ];
    const MH_SORTS={weapon:[["rarity","Rarity"],["attack","Attack"],["name","Nama"]],armor:[["rarity","Rarity"],["defense","Defense"],["name","Nama"]],item:[["name","Nama"],["rarity","Rarity"],["sell","Harga jual"]],material:[["name","Nama"],["rarity","Rarity"],["sell","Harga jual"]],quest:[["stars","Bintang"],["name","Nama"]]};
    function mhGInfo(k){return MH_GINFO.find(g=>g.k===k)||MH_GINFO[2];}
    function mhCatLabel(k){return (MH_CATS.find(c=>c[0]===k)||["",k])[1];}
    function mhAvail(cat){return (MH_AVAIL[mhGame]||[]).includes(cat);}
    async function mhRunC(q){
      const key=q&&q.url&&(!q.method||q.method==="GET")?"c:"+String(q.url):null;
      try{const r=await q;if(r.error)throw new Error(r.error.message||"query gagal");const d={rows:r.data||[],count:r.count};if(key)OFF.put(key,d);return d;}
      catch(e){if(key&&OFF.isNetErr(e)){const c=await OFF.get(key);if(c!==undefined)return c;}throw e;}
    }

    let mhEls=null,mhCatQ="",mhSort="",mhView="cat",mhPrev="cat",mhCat="monster",mhScope="game",mhSCat="";
    function loadMh(){mhStack=[];mhView="cat";mhCat="monster";mhCatQ="";mhFilter={};mhQuery="";mhSort="";renderMh();}
    function renderMh(){
      const root=document.getElementById("mhBody");if(!root)return;
      const wrap=mk("div","mh-theme gt");
      const top=mk("div","mh-top");
      const back=mkBtn("←","mh-back",mhUp);back.setAttribute("aria-label","Kembali");
      const title=mk("b","mh-top-title","Monster Hunter");
      const sbtn=mkBtn("🔍","mh-back mh-sbtn",()=>{
        const open=wrap.classList.toggle("mh-s-open");
        if(open){inp.focus();}else{inp.value="";mhQuery="";if(mhView==="search"){mhView=mhPrev||"cat";mhRenderArea();}}
      });sbtn.setAttribute("aria-label","Cari");
      top.append(back,title,sbtn);
      const sr=mk("div","mh-searchrow");
      const inp=mk("input","mh-gsearch");inp.type="search";inp.maxLength=60;inp.placeholder="Cari monster, senjata, armor, item, quest, skill…";inp.setAttribute("aria-label","Pencarian global");inp.value=mhQuery;
      let tm=null;
      inp.addEventListener("input",()=>{
        clearTimeout(tm);tm=setTimeout(()=>{
          mhQuery=inp.value;
          if(mhSafe(mhQuery).length>=2){if(mhView!=="search")mhPrev=mhView;mhView="search";mhStack=[];mhRenderArea();}
          else if(mhView==="search"){mhView=mhPrev||"cat";mhRenderArea();}
        },300);
      });
      sr.appendChild(inp);
      const area=mk("div","mh-area");
      wrap.append(top,sr,area);
      mhEls={area,inp,wrap};
      root.replaceChildren(wrap);mhRenderArea();
    }
    function mhGo(view,cat){
      if(view==="home"){view="cat";cat="monster";}
      mhStack=[];mhView=view;
      if(view==="cat"){if(cat&&cat!==mhCat){mhFilter={};mhSort="";}mhCat=cat||mhCat;mhCatQ=cat?"":mhCatQ;}
      if(view!=="search"&&mhEls){mhQuery="";mhEls.inp.value="";mhEls.wrap.classList.remove("mh-s-open");}
      mhRenderArea();window.scrollTo({top:0,behavior:"instant"});
    }
    function mhUp(){
      if(mhStack.length){mhStack.pop();mhRenderArea();return;}
      if(mhView==="search"){if(mhEls)mhEls.wrap.classList.remove("mh-s-open");mhGo(mhPrev==="more"?"more":"cat",mhPrev==="more"?undefined:mhCat);return;}
      if(mhView==="more"||(mhView==="cat"&&mhCat!=="monster")){mhGo("home");return;}
      navigate("home");
    }
    function mhSetGame(k){
      if(k===mhGame)return;
      mhGame=k;try{localStorage.setItem("alcait_mh_game",k);}catch(e){}
      mhHas=null;mhFilter={};mhSort="";mhCatQ="";
    }
    function mhOpen(kind,id){mhStack.push({kind,id});mhRenderArea();window.scrollTo({top:0,behavior:"instant"});}
    function mhOpenIn(game,kind,id){if(game&&game!==mhGame)mhSetGame(game);mhOpen(kind,id);}
    function mhNavSync(){
      const nav=document.getElementById("navMh");if(!nav)return;
      let key="more";
      if(mhView==="cat")key=["monster","weapon","armor","item"].includes(mhCat)?mhCat:"more";
      else if(mhView==="search")key="";
      nav.querySelectorAll("[data-mhnav]").forEach(b=>b.classList.toggle("active",b.dataset.mhnav===key));
    }
    function mhRenderArea(){
      const area=mhEls&&mhEls.area;if(!area)return;
      const tok=++mhTok;
      mhNavSync();
      if(mhStack.length){
        const cur=mhStack[mhStack.length-1];
        const body=mk("div","mh-detail");body.appendChild(mhLoading());
        area.replaceChildren(body);
        const kind=cur.kind==="material"||cur.kind==="deco"?"item":cur.kind;
        (MH_DET[kind]||(async()=>mhNote("Data tidak dikenali.")))(cur.id).then(el=>{
          if(tok!==mhTok)return;body.replaceChildren(el);
        }).catch(e=>{if(tok===mhTok)body.replaceChildren(mhErr(e));});
        return;
      }
      if(mhView==="more")mhRenderMore(area);
      else if(mhView==="cat")mhRenderCat(area,tok);
      else mhRenderSearch(area,tok);
    }
    function mhErr(e){
      const d=mk("div","mh-state mh-error");d.appendChild(mk("b","","Gagal memuat"));d.appendChild(mk("p","",(e&&e.message)||"Coba lagi nanti."));
      d.appendChild(mkBtn("Coba lagi","mh-btn",()=>mhRenderArea()));return d;
    }
    function mhLoading(){return mk("div","mh-state","Memuat…");}
    function mhEditionRow(){
      const ed=mk("div","mh-editions");
      MH_GINFO.forEach(g=>{
        if(g.on)ed.appendChild(mkBtn(g.short,"mh-pill"+(g.k===mhGame?" active":""),()=>{mhSetGame(g.k);if(!mhAvail(mhCat))mhCat="monster";mhRenderArea();}));
        else{const s=mk("span","mh-pill off",g.short+" · segera");ed.appendChild(s);}
      });
      return ed;
    }

    /* --- Lainnya --- */
    function mhRenderMore(area){
      const box=mk("div","mh-list");
      [["material","Material"],["quest","Quest"],["skill","Skill"],["location","Lokasi"],["mechanic","Mekanik"]].forEach(([k,l])=>{
        const ok=mhAvail(k);
        const b=mk("button","mh-row"+(ok?"":" off"));b.type="button";
        const m=mk("div","mh-row-main");m.append(mk("b","",l),mk("small","",ok?"Buka":"Belum tersedia"));
        b.appendChild(m);if(ok){b.appendChild(mk("span","mh-tag","›"));b.addEventListener("click",()=>mhGo("cat",k));}else b.disabled=true;
        box.appendChild(b);
      });
      area.replaceChildren(mhEditionRow(),mk("h2","mh-cat-title","Lainnya"),box);
      if(authState.role==="developer")area.appendChild(mhImportPanel());
    }

    /* --- UI v0.49: ikon senjata, anatomi armor, avatar monster (semua gambar vektor orisinal) --- */
    const MH_SV='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="mh-wi" aria-hidden="true">';
    const MH_WICON={
      "Great Sword":'<g transform="rotate(45 32 32)"><path class="b" d="M24 4h16l-2 38H26z"/><path class="e" d="M32 6v34"/><rect class="g" x="17" y="42" width="30" height="5" rx="2"/><rect class="h" x="29" y="47" width="6" height="10" rx="2"/><circle class="g" cx="32" cy="59" r="3"/></g>',
      "Long Sword":'<g transform="rotate(45 32 32)"><path class="b" d="M29 2h6l-.8 42h-4.4z"/><path class="e" d="M32 5v37"/><rect class="g" x="22" y="44" width="20" height="4" rx="2"/><rect class="h" x="29.5" y="48" width="5" height="10" rx="2"/><circle class="g" cx="32" cy="60" r="2.6"/></g>',
      "Sword and Shield":'<g transform="rotate(35 36 30)"><path class="b" d="M33.5 4h5l-.6 30h-3.8z"/><rect class="g" x="29" y="34" width="14" height="4" rx="2"/><rect class="h" x="34" y="38" width="4" height="9" rx="2"/></g><path class="g" d="M8 30h22v14c0 9-11 14-11 14S8 53 8 44z"/><path class="e" d="M19 33v22M10 40h18"/>',
      "Dual Blades":'<g transform="rotate(38 32 32)"><path class="b" d="M29.5 6h5l-.5 30h-4z"/><rect class="g" x="25" y="36" width="14" height="4" rx="2"/><rect class="h" x="30" y="40" width="4" height="12" rx="2"/></g><g transform="rotate(-38 32 32)"><path class="b" d="M29.5 6h5l-.5 30h-4z"/><rect class="g" x="25" y="36" width="14" height="4" rx="2"/><rect class="h" x="30" y="40" width="4" height="12" rx="2"/></g>',
      "Hammer":'<g transform="rotate(45 32 32)"><rect class="h" x="29" y="22" width="6" height="40" rx="2"/><rect class="b" x="14" y="4" width="36" height="20" rx="4"/><rect class="g" x="14" y="12" width="36" height="4"/></g>',
      "Hunting Horn":'<path class="h" d="M14 46C8 38 12 22 30 14"/><path class="b" d="M28 10l20-5c4 10 4 22 0 32l-22-8z"/><path class="g" d="M46 6c4 10 4 20 0 31"/><circle class="g" cx="13" cy="48" r="5"/>',
      "Lance":'<g transform="rotate(45 32 32)"><path class="b" d="M32 1l5 16H27z"/><rect class="h" x="30" y="16" width="4" height="42" rx="2"/></g><path class="g" d="M6 34a20 20 0 0 1 18-12l4 24C16 46 6 42 6 34z"/><path class="e" d="M17 28l5 16"/>',
      "Gunlance":'<g transform="rotate(45 32 32)"><path class="b" d="M32 1l5 16H27z"/><rect class="g" x="26" y="16" width="12" height="14" rx="2"/><rect class="h" x="30" y="30" width="4" height="28" rx="2"/></g><path class="g" d="M6 36a18 18 0 0 1 16-11l3 22C15 47 6 44 6 36z"/>',
      "Switch Axe":'<g transform="rotate(45 32 32)"><rect class="h" x="30" y="10" width="4" height="50" rx="2"/><path class="b" d="M34 4c14 0 18 12 14 22-2-6-7-8-14-8z"/><path class="g" d="M30 2l-8 4 8 6z"/></g>',
      "Charge Blade":'<g transform="rotate(40 40 28)"><path class="b" d="M36.5 3h7l-.6 32h-5.8z"/><path class="e" d="M40 6v28"/><rect class="g" x="34" y="35" width="12" height="4" rx="2"/><rect class="h" x="38" y="39" width="4" height="9" rx="2"/></g><path class="g" d="M6 22h24v18c0 10-12 16-12 16S6 50 6 40z"/><rect class="b" x="15" y="26" width="6" height="22" rx="2"/>',
      "Insect Glaive":'<g transform="rotate(45 32 32)"><rect class="h" x="30" y="4" width="4" height="56" rx="2"/><path class="b" d="M34 6c10 2 14 12 10 22-2-6-5-9-10-10z"/><path class="b" d="M30 40c-10 2-14 8-10 16 2-5 5-7 10-8z"/></g><circle class="g" cx="12" cy="14" r="4"/><path class="e" d="M12 18v5M7 12L3 9M17 12l4-3"/>',
      "Bow":'<path class="h" d="M18 6c30 6 30 46 0 52"/><path class="e" d="M18 6v52"/><path class="b" d="M10 32h38"/><path class="g" d="M48 32l-7-5v10z"/><path class="g" d="M10 32l-4-4v8z"/>',
      "Light Bowgun":'<path class="b" d="M6 30h38v7H6z"/><rect class="g" x="40" y="27" width="16" height="5" rx="1"/><path class="h" d="M6 37l-2 14h10l2-14z"/><rect class="g" x="22" y="22" width="12" height="8" rx="2"/><path class="h" d="M24 37v10h6l2-10z"/>',
      "Heavy Bowgun":'<path class="b" d="M4 28h44v10H4z"/><rect class="g" x="44" y="25" width="16" height="7" rx="1"/><rect class="g" x="46" y="34" width="12" height="5" rx="1"/><path class="h" d="M4 38l-2 16h12l3-16z"/><rect class="g" x="16" y="19" width="18" height="9" rx="2"/><path class="h" d="M22 38v10h8l2-10z"/>'
    };
    function mhWIcon(t){const s=document.createElement("span");s.className="mh-wi-w";s.innerHTML=MH_SV+(MH_WICON[t]||'<circle class="g" cx="32" cy="32" r="14"/>')+"</svg>";return s;}
    const MH_ASLOTS=[["Head","Helm"],["Body","Dada"],["Arms","Tangan"],["Waist","Pinggang"],["Legs","Kaki"]];
    function mhAnatomy(onPick){
      const box=mk("div","mh-ana");
      const mir=p=>'<path d="'+p+'"/><path d="'+p+'" transform="translate(320 0) scale(-1 1)"/>';
      const fig='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 300" class="mh-ana-svg" role="img" aria-label="Anatomi armor">'+
        '<ellipse class="halo" cx="160" cy="154" rx="92" ry="140"/>'+
        '<g class="part p-Legs">'+mir("M124 174H158L154 222L150 262L158 286H114L126 262L129 222Z")+'<path class="ln" d="M130 218h22"/><path class="ln" d="M190 218h-22"/><path class="ln" d="M122 276h30M198 276h-30"/></g>'+
        '<g class="part p-Waist"><path d="M122 134H198L207 158L196 178H124L113 158Z"/><path class="ln" d="M134 134v44M160 134v44M186 134v44"/></g>'+
        '<g class="part p-Arms">'+mir("M100 80L121 90L113 130L105 168H83L88 128L92 98Z")+'<path class="ln" d="M90 128h22M230 128h-22"/></g>'+
        '<g class="part p-Body"><path d="M120 68Q160 56 200 68L206 120Q204 132 198 134H122Q116 132 114 120Z"/><path d="M148 54h24v14h-24z"/><ellipse cx="111" cy="76" rx="17" ry="12"/><ellipse cx="209" cy="76" rx="17" ry="12"/><path class="ln" d="M160 66v68M128 96Q160 108 192 96"/></g>'+
        '<g class="part p-Head"><path d="M160 14c-17 0-26 12-26 28v10l10 8h32l10-8V42c0-16-9-28-26-28z"/><path class="vis" d="M141 38h38l-3 10h-32z"/><path class="ln" d="M160 14v20"/></g>'+
        '<g class="lead"><path d="M184 26H248M206 104H248M56 134H92M204 172L230 179H248M56 254H122"/></g></svg>';
      box.innerHTML=fig;
      const pos={Head:[78,4],Body:[78,30],Arms:[1,40],Waist:[78,55],Legs:[1,80]};
      MH_ASLOTS.forEach(([k,id])=>{
        const b=mk("button","mh-ana-lb");b.type="button";b.dataset.slot=k;b.style.left=pos[k][0]+"%";b.style.top=pos[k][1]+"%";
        b.append(mk("b","",k),mk("small","","("+id+")"));
        b.addEventListener("click",()=>onPick(k));box.appendChild(b);
      });
      box.querySelectorAll(".part").forEach(p=>{const k=p.getAttribute("class").replace(/.*p-/,"");p.addEventListener("click",()=>onPick(k));});
      box.mark=sel=>{box.dataset.sel=sel||"";box.querySelectorAll(".mh-ana-lb").forEach(b=>b.classList.toggle("on",b.dataset.slot===sel));box.querySelectorAll(".part").forEach(p=>p.classList.toggle("on",p.classList.contains("p-"+sel)));};
      return box;
    }
    async function mhWCounts(){
      return await mhAll("wcounts",async sb=>{
        const out={};
        await Promise.all(MH_WTYPES.map(async t=>{
          try{const r=await sb.from("mh_weapons").select("id",{count:"exact",head:true}).eq("game",mhGame).eq("wtype",t);out[t]=r.error?0:(r.count||0);}catch(e){out[t]=0;}
        }));
        return out;
      });
    }
    function mhWeaponGrid(){
      const wrap=mk("div","mh-wgrid");
      mhWCounts().then(c=>{
        const any=MH_WTYPES.some(t=>c[t]>0);
        MH_WTYPES.forEach(t=>{
          if(any&&!c[t])return;
          const b=mk("button","mh-wcard"+(mhFilter.wtype===t?" on":""));b.type="button";b.dataset.t=t;
          b.appendChild(mhWIcon(t));
          const tx=mk("span","mh-wtx");tx.appendChild(mk("b","",t));if(c[t])tx.appendChild(mk("small","",c[t].toLocaleString("id-ID")));b.appendChild(tx);
          b.addEventListener("click",()=>{
            mhFilter=mhFilter.wtype===t?{}:{wtype:t};
            wrap.querySelectorAll(".mh-wcard").forEach(x=>x.classList.toggle("on",x.dataset.t===mhFilter.wtype));
            mhRenderCatList();
          });
          wrap.appendChild(b);
        });
      }).catch(()=>{});
      return wrap;
    }
    const MH_CLAW='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" class="mh-av-fb" aria-hidden="true"><path d="M8 5c3 8 3 14 0 22M15 4c3 9 3 15 0 24M22 5c3 8 3 14 0 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
    let mhIconIdx=null,mhIconP=null;
    function mhIcons(){if(!mhIconP)mhIconP=fetch("Assets/mh/monsters/index.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>(mhIconIdx=j||{}));return mhIconP;}
    function mhIconUrl(name){
      if(!mhIconIdx)return null;const s=mhMonSlug(name);
      for(const g of [mhGame,"mhgu","mhfu","mhp3","mh1"]){const e=mhIconIdx[g]&&mhIconIdx[g][s];if(e)return "Assets/mh/monsters/"+g+"/"+s+"."+e;}
      return null;
    }
    let mhIconIO=null;
    function mhLoadIcon(av,url,n){
      const img=new Image();img.alt="";img.decoding="async";
      img.onload=()=>{av.replaceChildren(img);av.classList.add("has-img");};
      img.onerror=()=>{if(n<3)setTimeout(()=>{if(av.isConnected)mhLoadIcon(av,url,n+1);},500*(n+1));};
      img.src=url+(n?"?r="+n:"");
    }
    function mhLazyIcon(av,url){
      if(!("IntersectionObserver" in window)){mhLoadIcon(av,url,0);return;}
      if(!mhIconIO)mhIconIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){mhIconIO.unobserve(e.target);mhLoadIcon(e.target,e.target.dataset.icon,0);}}),{rootMargin:"300px"});
      av.dataset.icon=url;mhIconIO.observe(av);
    }
    function mhMonSlug(n){return String(n||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
    /* --- Halaman kategori --- */
    function mhMonCard(m){
      const b=mk("button","mh-mon");b.type="button";
      const av=mk("span","mh-mon-av");av.insertAdjacentHTML("beforeend",MH_CLAW);
      const url=mhIconUrl(m.name);if(url)mhLazyIcon(av,url);
      b.appendChild(av);
      const t=mk("span","mh-mon-t");t.appendChild(mk("b","",m.name));
      if(m.class)t.appendChild(mk("small","mh-badge",m.class));
      else if(m.hp)t.appendChild(mk("small","","HP "+m.hp));
      b.appendChild(t);b.appendChild(mk("span","mh-mon-go","›"));b.addEventListener("click",()=>mhOpen("monster",m.id));return b;
    }
    function mhRenderCat(area,tok){
      const cat=mhCat;
      area.replaceChildren(mhEditionRow());
      if(!mhAvail(cat)){
        const d=mk("div","mh-state");d.append(mk("b","",mhCatLabel(cat)+" belum tersedia"),mk("p","","Sumber data "+mhGInfo(mhGame).short+" tidak memuat kategori ini."));
        area.appendChild(d);return;
      }
      if(cat!=="monster")area.appendChild(mk("h2","mh-cat-title",mhCatLabel(cat)));
      if(cat==="weapon"){mhFilter=mhFilter.wtype?mhFilter:{};area.appendChild(mhWeaponGrid());}
      if(cat==="armor"){
        const an=mhAnatomy(k=>{mhFilter=mhFilter.slot===k?{}:{slot:k};an.mark(mhFilter.slot);mhRenderCatList();});
        an.mark(mhFilter.slot);area.appendChild(an);
      }
      const bar=mk("div","mh-bar");
      const inp=mk("input","mh-input");inp.type="search";inp.maxLength=60;inp.placeholder="Cari "+mhCatLabel(cat).toLowerCase()+"…";inp.value=mhCatQ;inp.setAttribute("aria-label","Cari di kategori");
      bar.appendChild(inp);
      const sorts=MH_SORTS[cat];
      if(sorts){
        const sel=mk("select","mh-input mh-select");sel.setAttribute("aria-label","Urutkan");
        sorts.forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent="Urut: "+l;sel.appendChild(o);});
        if(!mhSort||!sorts.some(s=>s[0]===mhSort))mhSort=sorts[0][0];
        sel.value=mhSort;sel.addEventListener("change",()=>{mhSort=sel.value;mhRenderCatList();});bar.appendChild(sel);
      }
      area.appendChild(bar);
      const chips=(cat==="weapon"||cat==="armor")?null:mhFilterChips();if(chips)area.appendChild(chips);
      const count=mk("p","mh-count","");const list=mk("div","mh-listbox");
      area.append(count,list);
      mhRenderArea._cat={count,list};
      let tm=null;inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(()=>{mhCatQ=inp.value;mhRenderCatList();},250);});
      mhRenderCatList();
    }
    function mhFilterChips(){
      let opts=null,key="f";const cat=mhCat;
      if(cat==="weapon"){opts=MH_WTYPES.map(x=>[x,x]);key="wtype";}
      else if(cat==="armor"){opts=MH_SLOTS.map(x=>[x,x]);key="slot";}
      else if(cat==="item"&&mhGame==="mhgu"){opts=[["Decoration","Dekorasi"],["_none","Lainnya"]];key="type";}
      else if(cat==="quest"){opts=mhGame==="mhgu"?[["Village","Village"],["Guild","Guild"],["Permit","Permit"],["Event","Event"],["Arena","Arena"]]:[["Village","Village"],["Guild","Guild"]];key="hub";}
      if(cat==="monster"&&mhGame==="mhfu"){opts=[["Large","Large"],["Small","Small"]];key="cls";}
      if(!opts)return null;
      const c=mk("div","mh-chips-row mh-filter");
      c.appendChild(mkBtn("Semua","mh-pill"+(!mhFilter[key]?" active":""),()=>{mhFilter={};mhRenderArea();}));
      opts.forEach(([v,l])=>c.appendChild(mkBtn(l,"mh-pill"+(mhFilter[key]===v?" active":""),()=>{mhFilter={[key]:v};mhRenderArea();})));
      return c;
    }
    async function mhPaged(list,countEl,tok,fetchPage,rowFn){
      const PAGE=40;let off=0;
      const items=mk("div","mh-list"),more=mkBtn("Muat lagi","mh-btn",()=>go());more.hidden=true;
      list.replaceChildren(items,more);
      async function go(){
        more.disabled=true;
        try{
          const r=await fetchPage(off,PAGE+1,off===0);if(tok!==mhTok)return;
          r.rows.slice(0,PAGE).forEach(x=>items.appendChild(rowFn(x)));off+=Math.min(r.rows.length,PAGE);more.hidden=r.rows.length<=PAGE;
          if(r.count!=null)countEl.textContent=Number(r.count).toLocaleString("id-ID")+" hasil";
          if(!off){countEl.textContent="0 hasil";items.appendChild(await mhEmptyEl());}
        }catch(e){items.appendChild(mhErr(e));}
        more.disabled=false;
      }
      await go();
    }
    async function mhAll(key,build){
      const k=mhGame+":all:"+key;if(!mhCache.has(k)){const sb=await mhSb();mhCache.set(k,await build(sb));}return mhCache.get(k);
    }
    function mhOrderQ(s,cat,sort){
      const D={ascending:false,nullsFirst:false};
      if(cat==="weapon"){
        if(sort==="attack")s=s.order("attack",D).order("rarity",D);else if(sort==="name")s=s.order("name");else s=s.order("rarity",D).order("attack",D);
      }else if(cat==="armor"){
        if(sort==="defense")s=s.order("defense",D).order("rarity",D);else if(sort==="name")s=s.order("name");else s=s.order("rarity",D).order("defense",D);
      }else if(cat==="item"||cat==="material"){
        if(sort==="rarity")s=s.order("rarity",D).order("name");else if(sort==="sell")s=s.order("sell",D).order("name");else s=s.order("name");
      }else if(cat==="quest"){
        if(sort==="name")s=s.order("name");else s=s.order("hub").order("stars",{ascending:true,nullsFirst:true});
      }
      return s.order("id");
    }
    async function mhRenderCatList(){
      const ref=mhRenderArea._cat;if(!ref)return;const {count,list}=ref;const tok=mhTok;
      const q=mhSafe(mhCatQ),ql=q.toLowerCase(),cat=mhCat;
      list.replaceChildren(mhLoading());count.textContent="";
      try{
        const sb=await mhSb();
        if(cat==="monster"||cat==="skill"||cat==="location"){
          let all;
          if(cat==="monster")await mhIcons();
          if(cat==="monster")all=await mhAll("monster",s=>mhRun(s.from("mh_monsters").select("id,name,name_ja,name_es,class,hp,ecology").eq("game",mhGame).order("name")));
          else if(cat==="skill")all=await mhAll("skill",s=>mhRun(s.from("mh_skill_trees").select("id,name,name_ja,category").eq("game",mhGame).order("name")));
          else all=await mhAll("location",s=>mhRun(s.from("mh_locations").select("id,name,name_ja,map").eq("game",mhGame).order("name")));
          if(tok!==mhTok)return;
          let rows=all.filter(m=>!ql||[m.name,m.name_ja,m.name_es].some(x=>x&&x.toLowerCase().includes(ql)));
          if(cat==="monster"&&mhGame==="mhfu"&&mhFilter.cls)rows=rows.filter(m=>m.class===mhFilter.cls);
          const box=mk("div",cat==="monster"?"mh-grid":"mh-list");
          rows.forEach(m=>box.appendChild(cat==="monster"?mhMonCard(m):mhRow(cat,m.id,m.name,m.name_ja,m.category)));
          if(!rows.length)box.appendChild(await mhEmptyEl());
          count.textContent=rows.length.toLocaleString("id-ID")+" hasil";list.replaceChildren(box);return;
        }
        const nameLike=s=>q?s.ilike("name","%"+q+"%"):s;
        const sort=mhSort;
        if(cat==="weapon"){
          await mhPaged(list,count,tok,async(o,n,first)=>{
            let s=sb.from("mh_weapons").select("id,name,wtype,rarity,attack,element,element_val,slots,is_final",first?{count:"exact"}:undefined).eq("game",mhGame);
            if(mhFilter.wtype)s=s.eq("wtype",mhFilter.wtype);s=nameLike(s);
            return mhRunC(mhOrderQ(s,cat,sort).range(o,o+n-1));
          },w=>mhRow("weapon",w.id,w.name,[w.wtype,"Atk "+(w.attack??"?"),w.element?w.element+(w.element_val?" "+w.element_val:""):"",w.slots?w.slots+" slot":""].filter(Boolean).join(" · "),w.rarity!=null?"R"+w.rarity:""));
        }else if(cat==="armor"){
          await mhPaged(list,count,tok,async(o,n,first)=>{
            let s=sb.from("mh_armor").select("id,name,slot,set_name,rarity,defense,slots,hunter_type",first?{count:"exact"}:undefined).eq("game",mhGame);
            if(mhFilter.slot)s=mhFilter.slot==="Body"?s.in("slot",["Body","Chest"]):s.eq("slot",mhFilter.slot);s=nameLike(s);
            return mhRunC(mhOrderQ(s,cat,sort).range(o,o+n-1));
          },a=>mhRow("armor",a.id,a.name,[a.slot,a.set_name,"Def "+(a.defense??"?"),a.slots?a.slots+" slot":"",a.hunter_type&&a.hunter_type!=="Both"?a.hunter_type:""].filter(Boolean).join(" · "),a.rarity!=null?"R"+a.rarity:""));
        }else if(cat==="item"||cat==="material"){
          await mhPaged(list,count,tok,async(o,n,first)=>{
            let s=sb.from("mh_items").select("id,name,type,rarity,buy,sell",first?{count:"exact"}:undefined).eq("game",mhGame);
            if(cat==="material")s=s.eq("type","Materials");
            else if(mhGame==="mhgu"){
              if(mhFilter.type==="_none")s=s.is("type",null);else if(mhFilter.type)s=s.eq("type",mhFilter.type);else s=s.or("type.is.null,type.neq.Materials");
            }
            s=nameLike(s);
            return mhRunC(mhOrderQ(s,cat,sort).range(o,o+n-1));
          },i=>mhRow(cat,i.id,i.name,[i.type,i.sell?"Jual "+i.sell+"z":""].filter(Boolean).join(" · "),i.rarity!=null?"R"+i.rarity:""));
        }else if(cat==="quest"){
          await mhPaged(list,count,tok,async(o,n,first)=>{
            let s=sb.from("mh_quests").select("id,name,hub,rank,stars,qtype,goal_type",first?{count:"exact"}:undefined).eq("game",mhGame);
            if(mhFilter.hub)s=s.eq("hub",mhFilter.hub);s=nameLike(s);
            return mhRunC(mhOrderQ(s,cat,sort).range(o,o+n-1));
          },x=>mhRow("quest",x.id,x.name,[x.hub,x.rank,x.stars?x.stars+"★":"",x.goal_type].filter(Boolean).join(" · "),""));
        }
      }catch(e){if(tok===mhTok)list.replaceChildren(mhErr(e));}
    }

    /* --- Pencarian global --- */
    const MH_SEARCH_DEFS=[["monster","mh_monsters","id,game,name,class","Monster"],["weapon","mh_weapons","id,game,name,wtype,rarity","Senjata"],["armor","mh_armor","id,game,name,slot,set_name","Armor"],["item","mh_items","id,game,name,type","Item"],["quest","mh_quests","id,game,name,hub,stars","Quest"],["skill","mh_skill_trees","id,game,name","Skill"]];
    function mhRenderSearch(area,tok){
      const q=mhSafe(mhQuery);
      const bar=mk("div","mh-chips-row");
      bar.appendChild(mkBtn("Game ini ("+mhGInfo(mhGame).short+")","mh-pill"+(mhScope==="game"?" active":""),()=>{mhScope="game";mhRenderArea();}));
      bar.appendChild(mkBtn("Semua game","mh-pill"+(mhScope==="all"?" active":""),()=>{mhScope="all";mhRenderArea();}));
      const fc=mk("div","mh-chips-row mh-filter");
      fc.appendChild(mkBtn("Semua","mh-pill"+(!mhSCat?" active":""),()=>{mhSCat="";mhRenderArea();}));
      MH_SEARCH_DEFS.forEach(d=>fc.appendChild(mkBtn(d[3],"mh-pill"+(mhSCat===d[0]?" active":""),()=>{mhSCat=d[0];mhRenderArea();})));
      const res=mk("div","mh-results");res.appendChild(mhLoading());
      area.replaceChildren(mk("h2","mh-cat-title","Hasil untuk “"+q+"”"),bar,fc,res);
      (async()=>{
        try{
          const sb=await mhSb();
          const defs=MH_SEARCH_DEFS.filter(d=>!mhSCat||d[0]===mhSCat);
          const out=await Promise.all(defs.map(async d=>{
            let s=sb.from(d[1]).select(d[2]).ilike("name","%"+q+"%");
            if(mhScope==="game")s=s.eq("game",mhGame);
            return [d,await mhRun(s.order("name").limit(mhSCat?40:12))];
          }));
          if(tok!==mhTok)return;
          res.replaceChildren();let total=0;
          out.forEach(([d,rows])=>{
            if(!rows.length)return;total+=rows.length;
            const sec=mk("section","mh-sec");sec.appendChild(mk("h3","",d[3]+" ("+rows.length+(rows.length>=(mhSCat?40:12)?"+":"")+")"));
            const l=mk("div","mh-list");
            rows.forEach(r=>{
              const isMat=d[0]==="item"&&r.type==="Materials";
              const sub=[d[0]==="weapon"?r.wtype:d[0]==="armor"?[r.slot,r.set_name].filter(Boolean).join(" · "):d[0]==="quest"?[r.hub,r.stars?r.stars+"★":""].filter(Boolean).join(" "):d[0]==="monster"?r.class:isMat?"Material":r.type].filter(Boolean).join(" · ");
              const b=mk("button","mh-row");b.type="button";
              const m=mk("div","mh-row-main");m.append(mk("b","",r.name));if(sub)m.appendChild(mk("small","",sub));
              b.appendChild(m);b.appendChild(mk("span","mh-tag",mhGInfo(r.game).short));
              b.addEventListener("click",()=>mhOpenIn(r.game,d[0],r.id));l.appendChild(b);
            });
            sec.appendChild(l);res.appendChild(sec);
          });
          if(!total)res.appendChild(mhNote("Tidak ada hasil untuk “"+q+"”."));
        }catch(e){if(tok===mhTok)res.replaceChildren(mhErr(e));}
      })();
    }


/* ---- detail ---- */
    function mhHead(name,sub){mhLastName=name;const h=mk("div","mh-title");h.appendChild(mk("h2","",name));if(sub)h.appendChild(mk("p","guide-src",sub));return h;}
    function mhRecipeEl(rows){
      const groups=new Map();rows.forEach(r=>{const k=(r.recipe_type||"Bahan")+(r.variant>1?" "+r.variant:"");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);});
      return groups;
    }
    async function mhRecipeSection(kind,id,title){
      const sb=await mhSb();
      const rows=await mhRun(sb.from("mh_recipes").select("item_id,item_kind,qty,recipe_type,variant").eq("game",mhGame).eq("kind",kind).eq("target_id",id).order("recipe_type").order("variant"));
      if(!rows.length)return null;
      const byK={};rows.forEach(r=>{(byK[r.item_kind]=byK[r.item_kind]||[]).push(r.item_id);});
      const maps={};for(const k of Object.keys(byK))maps[k]=await mhNames(k,byK[k]);
      const box=mk("div","drop-list");
      mhRecipeEl(rows).forEach((arr,k)=>{
        const g=mk("div","drop-row");g.appendChild(mk("b","",k));
        const l=mk("div","mh-chips");arr.forEach(r=>{const nm=(maps[r.item_kind]||new Map()).get(r.item_id)||("#"+r.item_id);const c=mk("span","mh-chip");c.appendChild(mhLink(r.item_kind,r.item_id,nm));c.appendChild(document.createTextNode(" ×"+r.qty));l.appendChild(c);});
        g.appendChild(l);box.appendChild(g);
      });
      return mhSec(title||"Bahan",box,true,rows.length);
    }
    async function mhSkillLines(kind,id){
      const sb=await mhSb();
      const rows=await mhRun(sb.from("mh_equip_skills").select("tree_id,points").eq("game",mhGame).eq("kind",kind).eq("item_id",id).order("points",{ascending:false}));
      if(!rows.length)return null;
      const nm=await mhNames("skill",rows.map(r=>r.tree_id));
      const l=mk("div","mh-chips");rows.forEach(r=>{const c=mk("span","mh-chip");c.appendChild(mhLink("skill",r.tree_id,nm.get(r.tree_id)||("#"+r.tree_id)));c.appendChild(document.createTextNode(" "+(r.points>0?"+":"")+r.points));l.appendChild(c);});
      return mhSec("Skill",l,true,rows.length);
    }
    const MH_ITEM_FX={flash:"Flash Bomb",time_flash:"Durasi flash (dtk)",sonic_normal:"Sonic Bomb (normal)",sonic_enraged:"Sonic Bomb (marah)",shock:"Shock Trap",time_shock:"Durasi shock (dtk)",pitfall_normal:"Pitfall (normal)",pitfall_enraged:"Pitfall (marah)",time_pitfall_unseen:"Pitfall tak terlihat (dtk)",time_pitfall_normal:"Durasi pitfall (dtk)",time_pitfall_enraged:"Durasi pitfall marah (dtk)",meat:"Daging beracun",dung:"Dung Bomb"};
    const MH_DET={
      async monster(id){
        const sb=await mhSb();
        const m=(await mhRun(sb.from("mh_monsters").select("*").eq("game",mhGame).eq("id",id).limit(1)))[0];
        if(!m)return mhNote("Monster tidak ditemukan.");
        const d=m.data||{},box=mk("div","mh-detail-in");
        box.appendChild(mhHead(m.name,[m.name_ja,m.class].filter(Boolean).join(" · ")));
        const seg=mk("div","mh-seg"),panes=mk("div","mh-panes"),built={};
        const card=(title,el)=>{const c=mk("section","mh-card");c.appendChild(mk("h3","",title));c.appendChild(el);return c;};
        const TABS=[
          ["General",async()=>{
            const p=mk("div","mh-pane");
            const info=[["Kelas",m.class],["HP dasar",m.hp],["Ekologi",m.ecology]];
            if(d.golden){info.push(["Ukuran emas (min)",d.golden.golden_smallest_min],["Ukuran emas (maks)",d.golden.golden_largest_max]);}
            p.appendChild(card("Info",mhStatGrid(info)));
            if(m.descr)p.appendChild(card("Deskripsi",mk("p","mh-descr",m.descr)));
            if(d.weakness&&d.weakness.length){
              p.appendChild(card("Efektivitas elemen",mhTable(["Kondisi","Api","Air","Petir","Es","Naga"],d.weakness.map(w=>[w.state,mhStars(w.fire),mhStars(w.water),mhStars(w.thunder),mhStars(w.ice),mhStars(w.dragon)]))));
            }
            if(d.ailments&&d.ailments.length){const l=mk("div","mh-chips");d.ailments.forEach(a=>l.appendChild(mk("span","mh-chip",a)));p.appendChild(card("Serangan status",l));}
            if(d.weakness&&d.weakness.length){
              p.appendChild(card("Efektivitas item",mhTable(["Kondisi","Pitfall","Shock","Flash","Sonic","Dung","Daging"],d.weakness.map(w=>[w.state,mhStars(w.pitfall_trap),mhStars(w.shock_trap),mhStars(w.flash_bomb),mhStars(w.sonic_bomb),mhStars(w.dung_bomb),mhStars(w.meat)]))));
            }else if(d.item_effects&&Object.keys(d.item_effects).length){
              p.appendChild(card("Efektivitas item",mhStatGrid(Object.entries(d.item_effects).map(([k,v])=>[MH_ITEM_FX[k]||k,k.startsWith("time")?v:(v==="1"?"Ya":v==="0"?"Tidak":v)]))));
            }
            if(d.weakness&&d.weakness.length)p.appendChild(card("Efektivitas status",mhTable(["Kondisi","Racun","Lumpuh","Tidur"],d.weakness.map(w=>[w.state,mhStars(w.poison),mhStars(w.paralysis),mhStars(w.sleep)]))));
            if(d.status&&d.status.length)p.appendChild(card("Status abnormal",mhTable(["Status","Awal","Naik","Maks","Durasi","Damage"],d.status.map(s=>[s.status,s.initial,s.increase,s.max,s.duration,s.damage]))));
            if(d.habitat&&d.habitat.length){
              const nm=await mhNames("location",d.habitat.map(h=>h.location_id));
              p.appendChild(card("Perpindahan area",mhTable(["Peta","Mulai","Jalur","Istirahat"],d.habitat.map(h=>[nm.get(h.location_id)||("#"+h.location_id),h.start,h.move,h.rest]))));
            }
            return p;
          }],
          ["Damage · Item",async()=>{
            const p=mk("div","mh-pane");
            if(d.damage&&d.damage.length){
              const keys=["cut","impact","shot","fire","water","ice","thunder","dragon"].concat(mhGame==="mhgu"?["ko"]:[]);
              const mx={};keys.forEach(k=>{mx[k]=Math.max(...d.damage.map(x=>+x[k]||0));});
              const rows=d.damage.map(x=>[x.body_part||x.part].concat(keys.map(k=>{const v=x[k];if(v!=null&&v!==""&&+v===mx[k]&&mx[k]>0){return mk("b","mh-hi",String(v));}return v;})));
              p.appendChild(card("Hitzone (damage %)",mhTable(["Bagian","Tebas","Tumbuk","Tembak","Api","Air","Es","Petir","Naga"].concat(mhGame==="mhgu"?["KO"]:[]),rows)));
            }
            const dr=await mhRun(sb.from("mh_drops").select("item_id,cond,rank,qty,pct").eq("game",mhGame).eq("monster_id",id).order("rank").order("cond").order("pct",{ascending:false}));
            if(dr.length){
              const nm=await mhNames("item",dr.map(r=>r.item_id));
              const groups=new Map();dr.forEach(r=>{const k=[r.rank,r.cond].filter(Boolean).join(" · ")||"Drop";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);});
              const wrap=mk("div","drop-list");
              groups.forEach((arr,k)=>{const g=mk("div","drop-row");g.appendChild(mk("b","",k));const l=mk("div","mh-lines");arr.forEach(r=>{const line=mk("div","drop-line");line.appendChild(mhLink("item",r.item_id,nm.get(r.item_id)||("#"+r.item_id)));line.appendChild(mk("span","drop-rate",(r.qty&&r.qty>1?"×"+r.qty+" · ":"")+(r.pct!=null?r.pct+"%":"")));l.appendChild(line);});g.appendChild(l);wrap.appendChild(g);});
              p.appendChild(card("Drop & carve",wrap));
            }
            if(!p.childNodes.length)p.appendChild(mhNote("Belum ada data damage atau drop."));
            return p;
          }],
          ["Quest",async()=>{
            const p=mk("div","mh-pane");
            const qm=await mhRun(sb.from("mh_quest_monsters").select("quest_id,flags").eq("game",mhGame).eq("monster_id",id).limit(300));
            if(!qm.length){p.appendChild(mhNote("Tidak ada quest yang tercatat."));return p;}
            const qs=await mhRun(sb.from("mh_quests").select("id,name,hub,rank,stars").eq("game",mhGame).in("id",qm.map(x=>x.quest_id)).order("hub").order("stars").order("id"));
            const groups=new Map();qs.forEach(q=>{const k=[q.hub,q.rank].filter(Boolean).join(" · ")||"Quest";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q);});
            groups.forEach((arr,k)=>{const l=mk("div","mh-list");arr.forEach(q=>l.appendChild(mhRow("quest",q.id,q.name,q.stars?q.stars+"★":"","")));p.appendChild(card(k+" ("+arr.length+")",l));});
            return p;
          }]
        ];
        async function show(i){
          [...seg.children].forEach((b,j)=>b.classList.toggle("active",j===i));
          [...panes.children].forEach((x,j)=>x.hidden=j!==i);
          if(!built[i]){
            built[i]=true;const slot=panes.children[i];slot.replaceChildren(mhLoading());
            try{slot.replaceChildren(await TABS[i][1]());}catch(e){built[i]=false;slot.replaceChildren(mhErr(e));}
          }
        }
        TABS.forEach((t,i)=>{seg.appendChild(mkBtn(t[0],"mh-seg-btn",()=>show(i)));panes.appendChild(mk("div","mh-pane-slot"));});
        box.append(seg,panes);
        await show(0);
        return box;
      },
      async weapon(id){
        const sb=await mhSb();
        const w=(await mhRun(sb.from("mh_weapons").select("*").eq("game",mhGame).eq("id",id).limit(1)))[0];
        if(!w)return mhNote("Senjata tidak ditemukan.");
        const box=mk("div","mh-detail-in");
        box.appendChild(mhHead(w.name,[w.wtype,w.rarity!=null?"Rarity "+w.rarity:"",w.is_final?"Bentuk akhir":""].filter(Boolean).join(" · ")));
        const dd=w.data||{};
        const extra=[];Object.entries(dd).forEach(([k,v])=>{if(k==="bow"||k==="bowgun"||k==="sharpness_plus"||typeof v==="object")return;if(v===false||v==="")return;extra.push([k.replace(/_/g," "),v===true?"Ya":v]);});
        box.appendChild(mhStatGrid([["Attack",w.attack],["Attack maks",w.max_attack],["Element",w.element?w.element+(w.element_val?" "+w.element_val:""):null],["Element 2",w.element2?w.element2+(w.element2_val?" "+w.element2_val:""):null],["Affinity",w.affinity!=null&&w.affinity!==0?w.affinity+"%":null],["Defense",w.defense||null],["Slot",w.slots||null],["Harga",w.price?w.price+"z":null],["Biaya upgrade",w.upgrade_cost?w.upgrade_cost+"z":null]].concat(extra.slice(0,12))));
        const sh=mhSharpEl(w);if(sh)box.appendChild(mhSec("Sharpness",sh,true));
        if(dd.bow||dd.bowgun){const o=dd.bow||dd.bowgun;box.appendChild(mhSec(dd.bow?"Busur: coating & charge":"Bowgun: amunisi",mhStatGrid(Object.entries(o).map(([k,v])=>[k.replace(/_/g," "),v])),false));}
        if(w.descr)box.appendChild(mk("p","mh-descr",w.descr));
        const rs=await mhRecipeSection("weapon",id,"Bahan pembuatan & upgrade");if(rs)box.appendChild(rs);
        const chain=[];let cur=w;
        for(let i=0;i<14&&cur&&cur.parent_id;i++){const p=(await mhRun(sb.from("mh_weapons").select("id,name,attack,rarity,parent_id").eq("game",mhGame).eq("id",cur.parent_id).limit(1)))[0];if(!p)break;chain.unshift(p);cur=p;}
        const kids=await mhRun(sb.from("mh_weapons").select("id,name,attack,rarity").eq("game",mhGame).eq("parent_id",id).order("attack",{ascending:false,nullsFirst:false}).order("id").limit(40));
        if(chain.length||kids.length){
          const t=mk("div","mh-list");
          if(chain.length){t.appendChild(mk("p","guide-h","Asal (dari awal)"));chain.forEach(p=>t.appendChild(mhRow("weapon",p.id,p.name,"Atk "+(p.attack??"?"),p.rarity!=null?"R"+p.rarity:"")));}
          if(kids.length){t.appendChild(mk("p","guide-h","Bisa di-upgrade ke"));kids.forEach(p=>t.appendChild(mhRow("weapon",p.id,p.name,"Atk "+(p.attack??"?"),p.rarity!=null?"R"+p.rarity:"")));}
          box.appendChild(mhSec("Pohon upgrade",t,true,chain.length+kids.length));
        }
        return box;
      },
      async armor(id){
        const sb=await mhSb();
        const a=(await mhRun(sb.from("mh_armor").select("*").eq("game",mhGame).eq("id",id).limit(1)))[0];
        if(!a)return mhNote("Armor tidak ditemukan.");
        const box=mk("div","mh-detail-in");
        box.appendChild(mhHead(a.name,[a.slot,a.set_name,a.rarity!=null?"Rarity "+a.rarity:"",a.rank].filter(Boolean).join(" · ")));
        box.appendChild(mhStatGrid([["Defense",a.defense],["Defense maks",a.max_defense],["Slot",a.slots||null],["Tipe",a.hunter_type],["Gender",a.gender],["Harga",a.price?a.price+"z":null],["Api",a.fire_res],["Air",a.water_res],["Petir",a.thunder_res],["Es",a.ice_res],["Naga",a.dragon_res]]));
        if(a.descr)box.appendChild(mk("p","mh-descr",a.descr));
        const sk=await mhSkillLines("armor",id);if(sk)box.appendChild(sk);
        const rs=await mhRecipeSection("armor",id,"Bahan pembuatan");if(rs)box.appendChild(rs);
        if(a.set_id!=null){
          const sib=await mhRun(sb.from("mh_armor").select("id,name,slot,defense").eq("game",mhGame).eq("set_id",a.set_id).order("id").limit(30));
          if(sib.length>1){const l=mk("div","mh-list");sib.forEach(p=>l.appendChild(mhRow("armor",p.id,p.name,p.slot+" · Def "+(p.defense??"?"),p.id===id?"ini":"")));box.appendChild(mhSec("Set: "+(a.set_name||a.set_id),l,true,sib.length));}
        }
        return box;
      },
      async item(id){
        const sb=await mhSb();
        const it=(await mhRun(sb.from("mh_items").select("*").eq("game",mhGame).eq("id",id).limit(1)))[0];
        if(!it)return mhNote("Item tidak ditemukan.");
        const box=mk("div","mh-detail-in");
        box.appendChild(mhHead(it.name,[it.name_ja,it.type,it.sub_type].filter(Boolean).join(" · ")));
        const deco=(await mhRun(sb.from("mh_decorations").select("slots").eq("game",mhGame).eq("id",id).limit(1)))[0];
        box.appendChild(mhStatGrid([["Rarity",it.rarity],["Maks dibawa",it.carry||null],["Beli",it.buy?it.buy+"z":null],["Jual",it.sell?it.sell+"z":null],["Slot dekorasi",deco?deco.slots:null]]));
        if(it.descr)box.appendChild(mk("p","mh-descr",it.descr));
        if(deco){const sk=await mhSkillLines("deco",id);if(sk)box.appendChild(sk);const rs=await mhRecipeSection("deco",id,"Bahan pembuatan");if(rs)box.appendChild(rs);}
        const [dr,ga,qr,cb1,cb2,us]=await Promise.all([
          mhRun(sb.from("mh_drops").select("monster_id,cond,rank,qty,pct").eq("game",mhGame).eq("item_id",id).order("pct",{ascending:false}).limit(80)),
          mhRun(sb.from("mh_gathering").select("location_id,area,site,rank,qty,qty_min,pct").eq("game",mhGame).eq("item_id",id).order("pct",{ascending:false}).limit(80)),
          mhRun(sb.from("mh_quest_rewards").select("quest_id,slot,pct,qty").eq("game",mhGame).eq("item_id",id).order("pct",{ascending:false}).limit(60)),
          mhRun(sb.from("mh_combos").select("a_id,b_id,qty_min,qty_max,pct,ctype").eq("game",mhGame).eq("result_id",id).limit(20)),
          mhRun(sb.from("mh_combos").select("result_id,a_id,b_id,pct").eq("game",mhGame).or("a_id.eq."+id+",b_id.eq."+id).limit(30)),
          mhRun(sb.from("mh_recipes").select("kind,target_id,qty,recipe_type").eq("game",mhGame).eq("item_id",id).limit(80))
        ]);
        if(dr.length){const nm=await mhNames("monster",dr.map(r=>r.monster_id));const l=mk("div","mh-lines");dr.forEach(r=>{const line=mk("div","drop-line");const left=mk("span");left.appendChild(mhLink("monster",r.monster_id,nm.get(r.monster_id)||("#"+r.monster_id)));left.appendChild(mk("small","",[" ",r.rank,r.cond].filter(Boolean).join(" · ")));line.append(left,mk("span","drop-rate",(r.qty>1?"×"+r.qty+" · ":"")+(r.pct!=null?r.pct+"%":"")));l.appendChild(line);});box.appendChild(mhSec("Drop dari monster",l,true,dr.length));}
        if(ga.length){const nm=await mhNames("location",ga.map(r=>r.location_id));box.appendChild(mhSec("Tempat mengambil",mhTable(["Lokasi","Area","Jenis","Rank","Jumlah","%"],ga.map(r=>[nm.get(r.location_id)||("#"+r.location_id),r.area,r.site,r.rank,r.qty_min&&r.qty_min!==r.qty?r.qty_min+"–"+r.qty:r.qty,r.pct])),false,ga.length));}
        if(qr.length){const nm=await mhNames("quest",qr.map(r=>r.quest_id));const l=mk("div","mh-lines");qr.forEach(r=>{const line=mk("div","drop-line");const left=mk("span");left.appendChild(mhLink("quest",r.quest_id,nm.get(r.quest_id)||("#"+r.quest_id)));left.appendChild(mk("small","",r.slot?" · "+r.slot:""));line.append(left,mk("span","drop-rate",(r.qty>1?"×"+r.qty+" · ":"")+(r.pct!=null?r.pct+"%":"")));l.appendChild(line);});box.appendChild(mhSec("Hadiah quest",l,false,qr.length));}
        if(cb1.length||cb2.length){
          const ids=[];cb1.forEach(c=>{ids.push(c.a_id,c.b_id);});cb2.forEach(c=>{ids.push(c.result_id,c.a_id,c.b_id);});const nm=await mhNames("item",ids);const l=mk("div","mh-lines");
          const nmOf=x=>nm.get(x)||("#"+x);
          cb1.forEach(c=>{const line=mk("div","drop-line");const left=mk("span","","Dibuat dari ");left.appendChild(mhLink("item",c.a_id,nmOf(c.a_id)));if(c.b_id){left.appendChild(document.createTextNode(" + "));left.appendChild(mhLink("item",c.b_id,nmOf(c.b_id)));}line.append(left,mk("span","drop-rate",(c.pct!=null?c.pct+"%":"")));l.appendChild(line);});
          cb2.forEach(c=>{const line=mk("div","drop-line");const left=mk("span","","Menjadi ");left.appendChild(mhLink("item",c.result_id,nmOf(c.result_id)));line.append(left,mk("span","drop-rate",(c.pct!=null?c.pct+"%":"")));l.appendChild(line);});
          box.appendChild(mhSec("Kombinasi",l,false,cb1.length+cb2.length));
        }
        if(us.length){
          const byK={};us.forEach(r=>{(byK[r.kind]=byK[r.kind]||[]).push(r.target_id);});const maps={};for(const k of Object.keys(byK))maps[k]=await mhNames(k,byK[k]);
          const l=mk("div","mh-chips");const seen=new Set();us.forEach(r=>{const key=r.kind+":"+r.target_id;if(seen.has(key))return;seen.add(key);const c=mk("span","mh-chip");c.appendChild(mhLink(r.kind,r.target_id,(maps[r.kind]||new Map()).get(r.target_id)||("#"+r.target_id)));c.appendChild(document.createTextNode(" ×"+r.qty));l.appendChild(c);});
          box.appendChild(mhSec("Dipakai untuk membuat",l,false,seen.size));
        }
        return box;
      },
      async quest(id){
        const sb=await mhSb();
        const q=(await mhRun(sb.from("mh_quests").select("*").eq("game",mhGame).eq("id",id).limit(1)))[0];
        if(!q)return mhNote("Quest tidak ditemukan.");
        const d=q.data||{},box=mk("div","mh-detail-in");
        box.appendChild(mhHead(q.name,[q.hub,q.rank,q.stars?q.stars+"★":"",q.qtype].filter(Boolean).join(" · ")));
        box.appendChild(mhStatGrid([["Tujuan",q.goal],["Jenis tujuan",q.goal_type],["Waktu",q.time_limit?q.time_limit+" menit":null],["Biaya",q.fee?q.fee+"z":null],["Hadiah",q.reward?q.reward+"z":null],["HRP",q.hrp||null],["Siang/malam",q.daytime],["Klien",q.client],["Sub-tujuan",d.sub_goal&&d.sub_goal!=="None"?d.sub_goal:null],["Hadiah sub",d.sub_reward&&d.sub_reward!=="0"?d.sub_reward+"z":null]]));
        if(q.descr)box.appendChild(mk("p","mh-descr",q.descr));
        const [qm,rw,sp,lc]=await Promise.all([
          mhRun(sb.from("mh_quest_monsters").select("monster_id,flags").eq("game",mhGame).eq("quest_id",id)),
          mhRun(sb.from("mh_quest_rewards").select("item_id,slot,pct,qty").eq("game",mhGame).eq("quest_id",id).order("slot").order("pct",{ascending:false})),
          mhGame==="mhfu"?mhRun(sb.from("mh_misc").select("data").eq("game",mhGame).eq("kind","quest_supply").filter("data->>quest_id","eq",String(id)).limit(30)):Promise.resolve([]),
          q.location_id!=null?mhNames("location",[q.location_id]):Promise.resolve(new Map())
        ]);
        if(q.location_id!=null)box.insertBefore(mhStatGrid([["Lokasi",lc.get(q.location_id)||("#"+q.location_id)]]),box.childNodes[2]||null);
        if(qm.length){const nm=await mhNames("monster",qm.map(x=>x.monster_id));const l=mk("div","mh-chips");qm.forEach(x=>{const c=mk("span","mh-chip");c.appendChild(mhLink("monster",x.monster_id,nm.get(x.monster_id)||("#"+x.monster_id)));if(x.flags)c.appendChild(document.createTextNode(" ("+x.flags+")"));l.appendChild(c);});box.appendChild(mhSec("Monster target",l,true,qm.length));}
        if(rw.length){const nm=await mhNames("item",rw.map(x=>x.item_id));const g=new Map();rw.forEach(r=>{const k=r.slot||"Hadiah";if(!g.has(k))g.set(k,[]);g.get(k).push(r);});const wrap=mk("div","drop-list");g.forEach((arr,k)=>{const row=mk("div","drop-row");row.appendChild(mk("b","",k));const l=mk("div","mh-lines");arr.forEach(r=>{const line=mk("div","drop-line");line.appendChild(mhLink("item",r.item_id,nm.get(r.item_id)||("#"+r.item_id)));line.appendChild(mk("span","drop-rate",(r.qty>1?"×"+r.qty+" · ":"")+(r.pct!=null?r.pct+"%":"")));l.appendChild(line);});row.appendChild(l);wrap.appendChild(row);});box.appendChild(mhSec("Hadiah",wrap,true,rw.length));}
        if(sp.length){const ids=sp.map(x=>x.data.item_id);const nm=await mhNames("item",ids);const l=mk("div","mh-chips");sp.forEach(x=>{const c=mk("span","mh-chip");c.appendChild(mhLink("item",x.data.item_id,nm.get(x.data.item_id)||("#"+x.data.item_id)));c.appendChild(document.createTextNode(" ×"+x.data.qty));l.appendChild(c);});box.appendChild(mhSec("Supply box",l,false,sp.length));}
        return box;
      },
      async skill(id){
        const sb=await mhSb();
        const t=(await mhRun(sb.from("mh_skill_trees").select("*").eq("game",mhGame).eq("id",id).limit(1)))[0];
        if(!t)return mhNote("Skill tidak ditemukan.");
        const box=mk("div","mh-detail-in");
        box.appendChild(mhHead(t.name,[t.name_ja,t.category].filter(Boolean).join(" · ")));
        const sk=await mhRun(sb.from("mh_skills").select("name,points,descr").eq("game",mhGame).eq("tree_id",id).order("points"));
        if(sk.length)box.appendChild(mhSec("Tingkat skill",mhTable(["Poin","Skill","Efek"],sk.map(s=>[s.points,s.name,s.descr])),true,sk.length));
        const eq=await mhRun(sb.from("mh_equip_skills").select("kind,item_id,points").eq("game",mhGame).eq("tree_id",id).order("points",{ascending:false}).limit(80));
        for(const [k,label] of [["deco","Dekorasi"],["armor","Armor dengan skill ini"]]){
          const arr=eq.filter(e=>e.kind===k);if(!arr.length)continue;
          const nm=await mhNames(k,arr.map(e=>e.item_id));const l=mk("div","mh-chips");
          arr.forEach(e=>{const c=mk("span","mh-chip");c.appendChild(mhLink(k,e.item_id,nm.get(e.item_id)||("#"+e.item_id)));c.appendChild(document.createTextNode(" "+(e.points>0?"+":"")+e.points));l.appendChild(c);});
          box.appendChild(mhSec(label,l,k==="deco",arr.length));
        }
        return box;
      }
    };


    MH_DET.location=async function(id){
      const sb=await mhSb();
      const l=(await mhRun(sb.from("mh_locations").select("*").eq("game",mhGame).eq("id",id).limit(1)))[0];
      if(!l)return mhNote("Lokasi tidak ditemukan.");
      const box=mk("div","mh-detail-in");
      box.appendChild(mhHead(l.name,[l.name_ja,l.name_es&&l.name_es!==l.name?l.name_es:""].filter(Boolean).join(" · ")));
      const [ga,qs,mons]=await Promise.all([
        mhRun(sb.from("mh_gathering").select("item_id,area,site,rank,qty,qty_min,pct").eq("game",mhGame).eq("location_id",id).order("area").order("site").order("pct",{ascending:false}).limit(300)),
        mhRun(sb.from("mh_quests").select("id,name,hub,rank,stars").eq("game",mhGame).eq("location_id",id).order("hub").order("stars",{ascending:true,nullsFirst:true}).order("id").limit(60)),
        mhGame==="mhgu"?mhAll("monsterhab",s=>mhRun(s.from("mh_monsters").select("id,name,data").eq("game",mhGame))):Promise.resolve([])
      ]);
      const here=mons.filter(m=>((m.data&&m.data.habitat)||[]).some(h=>h.location_id===id));
      if(here.length){const c=mk("div","mh-chips");here.forEach(m=>{const s=mk("span","mh-chip");s.appendChild(mhLink("monster",m.id,m.name));c.appendChild(s);});box.appendChild(mhSec("Monster di sini",c,true,here.length));}
      if(ga.length){
        const nm=await mhNames("item",ga.map(r=>r.item_id));
        box.appendChild(mhSec("Titik pengambilan",mhTable(["Area","Jenis","Item","Rank","Jumlah","%"],ga.map(r=>[r.area,r.site,mhLink("item",r.item_id,nm.get(r.item_id)||("#"+r.item_id)),r.rank,r.qty_min&&r.qty_min!==r.qty?r.qty_min+"–"+r.qty:r.qty,r.pct])),false,ga.length));
      }
      if(qs.length){const t=mk("div","mh-list");qs.forEach(q=>t.appendChild(mhRow("quest",q.id,q.name,[q.hub,q.rank,q.stars?q.stars+"★":""].filter(Boolean).join(" · "),"")));box.appendChild(mhSec("Quest di lokasi ini",t,false,qs.length));}
      if(!here.length&&!ga.length&&!qs.length)box.appendChild(mhNote("Belum ada data terkait lokasi ini."));
      return box;
    };

    /* ---- Import data (developer) ---- */
    async function mhReadFile(file){
      const buf=await file.arrayBuffer(),u8=new Uint8Array(buf);let text;
      if(u8[0]===0x1f&&u8[1]===0x8b){
        if(typeof DecompressionStream==="undefined")throw new Error("Browser belum mendukung file .gz. Pakai Chrome atau Safari terbaru.");
        text=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
      }else text=new TextDecoder().decode(u8);
      const j=JSON.parse(text);
      if(!j||j.v!==1||!["mhgu","mhfu","mhp3"].includes(j.game)||!j.tables||typeof j.tables!=="object")throw new Error("Format file tidak dikenali.");
      return j;
    }
    async function mhImport(j,onProg,ctl){
      const sb=await mhSb(),BATCH=800;
      for(const t of MH_TABLES){
        const rows=j.tables[t]||[];
        if(ctl.cancel)throw new Error("Dibatalkan.");
        onProg(t,0,rows.length,"hapus data lama");
        const del=await sb.from(t).delete().eq("game",j.game);
        if(del.error)throw new Error(t+": "+del.error.message);
        for(let i=0;i<rows.length;i+=BATCH){
          if(ctl.cancel)throw new Error("Dibatalkan.");
          const chunk=rows.slice(i,i+BATCH).map(r=>Object.assign({},r,{game:j.game}));
          let r=await sb.from(t).insert(chunk);
          if(r.error){await new Promise(z=>setTimeout(z,800));r=await sb.from(t).insert(chunk);}
          if(r.error)throw new Error(t+": "+r.error.message);
          onProg(t,Math.min(i+BATCH,rows.length),rows.length,"mengunggah");
        }
        onProg(t,rows.length,rows.length,"selesai");
      }
      const out=[];
      for(const t of MH_TABLES){const r=await sb.from(t).select("game",{count:"exact",head:true}).eq("game",j.game);out.push([t,(j.tables[t]||[]).length,r.error?"?":r.count]);}
      return out;
    }
    function mhImportPanel(){
      const d=mk("details","guide-sec mh-import");
      d.appendChild(Object.assign(document.createElement("summary"),{textContent:"Import data (developer)"}));
      const b=mk("div","guide-body");d.appendChild(b);
      b.appendChild(mhNote("Pilih file mh_mhgu.json.gz atau mh_mhfu.json.gz. Data game tersebut akan diganti seluruhnya. File jangan disimpan di repo GitHub."));
      const inp=mk("input");inp.type="file";inp.accept=".gz,.json,application/gzip,application/json";
      const info=mk("p","guide-src",""),prog=mk("div","mh-prog"),bar=mk("i");prog.appendChild(bar);prog.hidden=true;
      const log=mk("div","mh-lines");
      const go=mkBtn("Mulai impor","btn btn-primary",()=>{});go.disabled=true;
      const stop=mkBtn("Batalkan","btn btn-outline",()=>{});stop.hidden=true;
      let data=null,ctl=null;
      inp.addEventListener("change",async()=>{
        data=null;go.disabled=true;log.replaceChildren();info.textContent="";
        if(!inp.files[0])return;
        try{
          data=await mhReadFile(inp.files[0]);
          const n=MH_TABLES.reduce((a,t)=>a+(data.tables[t]||[]).length,0);
          info.textContent="Game: "+data.game.toUpperCase()+" · "+n.toLocaleString("id-ID")+" baris di "+MH_TABLES.filter(t=>(data.tables[t]||[]).length).length+" tabel. Siap diimpor.";go.disabled=false;
        }catch(e){info.textContent="Gagal membaca file: "+(e.message||"");}
      });
      go.addEventListener("click",async()=>{
        if(!data)return;
        go.disabled=true;inp.disabled=true;stop.hidden=false;prog.hidden=false;bar.style.width="0%";log.replaceChildren();
        ctl={cancel:false};stop.onclick=()=>{ctl.cancel=true;};
        const total=MH_TABLES.reduce((a,t)=>a+(data.tables[t]||[]).length,0)||1;const done={};
        try{
          const res=await mhImport(data,(t,cur,tot,st)=>{
            done[t]=cur;const sum=MH_TABLES.reduce((a,x)=>a+(done[x]||0),0);bar.style.width=Math.min(100,sum/total*100)+"%";
            info.textContent=t+": "+cur.toLocaleString("id-ID")+" / "+tot.toLocaleString("id-ID")+" ("+st+")";
          },ctl);
          info.textContent="Impor selesai.";bar.style.width="100%";
          res.forEach(([t,exp,got])=>{const l=mk("div","drop-line");l.append(mk("span","",t),mk("span","drop-rate",(got===exp?"✓ ":"⚠ ")+got+" / "+exp));log.appendChild(l);});
          mhCache.clear();mhHas=null;showToast("Impor data "+data.game.toUpperCase()+" selesai.");
        }catch(e){info.textContent="Impor berhenti: "+(e.message||"error")+". Jalankan lagi untuk mengulang (data game ini akan diganti lagi).";}
        inp.disabled=false;go.disabled=false;stop.hidden=true;
      });
      const acts=mk("div","form-actions");acts.append(go,stop);
      b.append(inp,info,prog,acts,log);
      return d;
    }

    /* ===== v0.43: Database Minecraft (Java 26.1; data statis dari PrismarineJS/minecraft-data, MIT) ===== */
    const MC_VER="26.1";
    const MC_CATS=[["block","Block","🧱"],["item","Item","🎒"],["recipe","Resep","🛠"],["mob","Mob","🐷"],["biome","Biome","🌲"],["enchant","Enchant","✨"],["effect","Efek","🧪"],["food","Makanan","🍖"]];
    const MC_FILES={block:"blocks",item:"items",recipe:"recipes",mob:"entities",biome:"biomes",enchant:"enchants",effect:"effects",food:"foods"};
    const mcData={};let mcEd=(function(){try{return localStorage.getItem("alcait_mc_ed")==="be"?"be":"java";}catch(e){return "java";}})();
    const MC_EDS={java:["Java","26.1"],be:["Bedrock","1.26.70"]};
    let mcCat="block",mcQ="",mcStack=[],mcTok=0,mcMapDn=null,mcPageN=60;
    async function mcLoad(k){
      const ck=mcEd+":"+k;if(mcData[ck])return mcData[ck];
      const r=await fetch("Assets/mc/"+(mcEd==="be"?"be/":"")+MC_FILES[k]+".json");if(!r.ok)throw new Error("Data tidak bisa dimuat ("+r.status+")");
      return (mcData[ck]=await r.json());
    }
    const MC_COLS=40,mcMaps={},mcIMaps={};
    function mcIcon(i,s){
      const e=mk("span","mc-ic");e.style.width=e.style.height=s+"px";
      if(i==null){e.classList.add("none");return e;}
      e.style.backgroundSize=(MC_COLS*s)+"px auto";e.style.backgroundPosition=(-(i%MC_COLS)*s)+"px "+(-Math.floor(i/MC_COLS)*s)+"px";return e;
    }
    function mcIconByName(n){const m=mcIMaps[mcEd];return m?m.get(n):undefined;}
    async function mcDnMap(){if(!mcMaps[mcEd]){const it=await mcLoad("item");mcMaps[mcEd]=new Map(it.map(x=>[x.d,x.n]));mcIMaps[mcEd]=new Map(it.map(x=>[x.n,x.i]));}return mcMaps[mcEd];}
    function loadMc(){mcStack=[];mcCat="block";mcQ="";renderMc();}
    function renderMc(){
      const root=document.getElementById("mcBody");if(!root)return;
      const wrap=mk("div","mc-theme gt"),top=mk("div","mc-top");
      const back=mkBtn("←","mc-back",()=>{if(mcStack.length){mcStack.pop();mcRender();}else navigate("home");});back.setAttribute("aria-label","Kembali");
      const t=mk("div","mc-top-t");t.append(mk("b","","Minecraft"),mk("small","","Database block, item, resep, dan mob"));
      top.append(back,t);const gr=mk("div","mc-grass");wrap.appendChild(gr);
      const area=mk("div","mc-area");wrap.append(top,area);root.replaceChildren(wrap);mcEls={area};mcRender();
    }
    let mcEls=null;
    function mcRender(){
      const area=mcEls&&mcEls.area;if(!area)return;const tok=++mcTok;
      if(mcStack.length){
        const cur=mcStack[mcStack.length-1],box=mk("div","mc-detail");box.appendChild(mk("p","mc-state","Memuat…"));area.replaceChildren(box);
        mcDetail(cur.kind,cur.key).then(el=>{if(tok===mcTok)box.replaceChildren(el);}).catch(e=>{if(tok===mcTok)box.replaceChildren(mk("p","mc-state","Gagal memuat: "+e.message));});
        window.scrollTo({top:0,behavior:"instant"});return;
      }
      const eds=mk("div","mc-hotbar");
      Object.keys(MC_EDS).forEach(k=>eds.appendChild(mkBtn(MC_EDS[k][0]+" "+MC_EDS[k][1],"mc-hot"+(k===mcEd?" active":""),()=>{if(k===mcEd)return;mcEd=k;try{localStorage.setItem("alcait_mc_ed",k);}catch(e){}if(k==="be"&&mcCat==="food")mcCat="block";mcQ="";mcPageN=60;mcRender();})));
      const note=mk("p","mc-note",mcEd==="be"?"Bedrock: block dan item 1.26.70. Resep 1.19.10, mob 1.21.80, biome 1.21.60, enchant 1.19.1 (belum diperbarui di sumber data).":"Java Edition 26.1. Versi 26.4 menyusul.");
      const tabs=mk("div","mc-slots");
      MC_CATS.filter(c=>!(mcEd==="be"&&c[0]==="food")).forEach(([k,l,em])=>{const b=mkBtn("","mc-slot"+(k===mcCat?" active":""),()=>{mcCat=k;mcQ="";mcPageN=60;mcRender();});b.append(mk("span","mc-slot-i",em),mk("span","mc-slot-l",l));tabs.appendChild(b);});
      const inp=mk("input","mc-input");inp.type="search";inp.maxLength=60;inp.placeholder="Cari "+(MC_CATS.find(c=>c[0]===mcCat)[1]).toLowerCase()+"…";inp.value=mcQ;inp.setAttribute("aria-label","Cari");
      const count=mk("p","mc-count",""),list=mk("div","mc-list");
      area.replaceChildren(eds,note,tabs,inp,count,list);
      let tm=null;inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(()=>{mcQ=inp.value;mcPageN=60;mcFill(list,count,tok);},200);});
      mcFill(list,count,tok);
    }
    function mcRowFor(k,x){
      const sub={block:x=>["Hardness "+x.h,x.dig?"":"Tidak bisa ditambang"],item:x=>["Stack "+x.s],recipe:x=>[x.t==="shaped"?"Berpola":"Tanpa pola",x.c>1?"×"+x.c:""],mob:x=>[x.ty,x.c],biome:x=>[x.c,x.dim],enchant:x=>["Level maks "+x.m,x.cu?"Kutukan":""],effect:x=>[x.t==="good"?"Positif":x.t==="bad"?"Negatif":x.t],food:x=>["Lapar +"+x.f]}[k](x).filter(Boolean).join(" · ");
      const b=mk("button","mc-row");b.type="button";
      const ic=k==="block"||k==="item"?x.i:k==="recipe"?mcIconByName(x.k):undefined;
      if(["block","item","recipe"].includes(k))b.appendChild(mcIcon(ic,32));
      const m=mk("div","mc-row-m");m.append(mk("b","",x.d||x.r),mk("small","",sub));b.appendChild(m);
      const key=k==="recipe"?x.k:x.n;
      b.addEventListener("click",()=>{mcStack.push({kind:k==="recipe"?"item":k,key});mcRender();});
      return b;
    }
    async function mcFill(list,count,tok){
      try{
        const all=await mcLoad(mcCat);if(mcCat==="recipe")await mcDnMap();if(tok!==mcTok)return;
        const q=mcQ.trim().toLowerCase();
        const rows=q?all.filter(x=>((x.d||x.r)+" "+(x.n||x.k)).toLowerCase().includes(q)):all;
        count.textContent=rows.length.toLocaleString("id-ID")+" hasil";
        const box=document.createDocumentFragment();
        rows.slice(0,mcPageN).forEach(x=>box.appendChild(mcRowFor(mcCat,x)));
        list.replaceChildren(box);
        if(rows.length>mcPageN)list.appendChild(mkBtn("Muat lagi","mc-more",()=>{mcPageN+=60;mcFill(list,count,mcTok);}));
        if(!rows.length)list.appendChild(mk("p","mc-state","Tidak ada hasil."));
      }catch(e){list.replaceChildren(mk("p","mc-state","Gagal memuat: "+e.message));}
    }
    function mcCard(title,el){const c=mk("section","mc-card");c.appendChild(mk("h3","",title));c.appendChild(el);return c;}
    function mcStats(pairs){const g=mk("div","mc-stats");pairs.forEach(([l,v])=>{if(v==null||v==="")return;const c=mk("div","mc-stat");c.append(mk("small","",l),mk("b","",String(v)));g.appendChild(c);});return g;}
    function mcChips(arr,link){const l=mk("div","mc-chips");arr.forEach(a=>{if(link){const b=mkBtn(a,"mc-chip mc-link",()=>mcGoName(a));l.appendChild(b);}else l.appendChild(mk("span","mc-chip",a));});return l;}
    async function mcGoName(dn){const m=await mcDnMap();const k=m.get(dn);if(k){mcStack.push({kind:"item",key:k});mcRender();}}
    function mcGrid(r){
      const g=mk("div","mc-rgrid");
      const rows=r.t==="shaped"?r.g:(r.g.length>3?[r.g.slice(0,3),r.g.slice(3,6),r.g.slice(6,9)].filter(x=>x.length):[r.g]);
      const w=Math.max(...rows.map(x=>x.length));
      g.style.gridTemplateColumns="repeat("+w+",1fr)";g.style.width=Math.min(w*66,210)+"px";
      rows.forEach(row=>{for(let i=0;i<w;i++){const c=row[i];let cell;
        if(c){const mm=mcMaps[mcEd],ii=mm&&mcIMaps[mcEd].get(mm.get(c));
          if(ii!=null){cell=mkBtn("","mc-cell has-ic",()=>mcGoName(c));cell.title=c;cell.setAttribute("aria-label",c);cell.appendChild(mcIcon(ii,36));}
          else cell=mkBtn(c,"mc-cell",()=>mcGoName(c));}
        else cell=mk("span","mc-cell empty","");g.appendChild(cell);}});
      return g;
    }
    function mcRecipeBox(rs,ing){
      const box=mk("div","mc-recipes");
      rs.forEach(r=>{
        const row=mk("div","mc-recipe");if(r.st)row.appendChild(mk("span","mc-st",r.st));row.appendChild(mcGrid(r));
        const out=mk("div","mc-out");out.append(mk("span","","→"),ing?mkBtn(r.r+(r.c>1?" ×"+r.c:""),"mc-link",()=>{mcStack.push({kind:"item",key:r.k});mcRender();}):mk("b","",r.r+(r.c>1?" ×"+r.c:"")));
        row.appendChild(out);box.appendChild(row);
      });
      return box;
    }
    async function mcDetail(kind,key){
      const box=mk("div","mc-detail-in");await mcDnMap();
      const head=(d,s,ic)=>{const h=mk("div","mc-title");if(ic!==undefined)h.appendChild(mcIcon(ic,56));const t=mk("div","mc-title-t");h.appendChild(t);t.appendChild(mk("h2","",d));if(s)t.appendChild(mk("p","",s));return h;};
      if(kind==="item"||kind==="block"){
        const items=await mcLoad("item"),blocks=await mcLoad("block"),recipes=await mcLoad("recipe");
        const it=items.find(x=>x.n===key),bl=blocks.find(x=>x.n===key);
        if(!it&&!bl)return mk("p","mc-state","Data tidak ditemukan.");
        const d=(it||bl).d;box.appendChild(head(d,key,(it||bl).i!=null?(it||bl).i:(it&&bl?bl.i:null)));
        box.appendChild(mcCard("Info",mcStats([["Stack maks",(it||bl).s],["Tipe",bl?"Block":"Item"],["Hardness",bl&&bl.h],["Ketahanan ledakan",bl&&bl.r],["Cahaya",bl&&bl.l?bl.l:null],["Bisa ditambang",bl?(bl.dig?"Ya":"Tidak"):null],["Alat",bl&&bl.t&&bl.t.indexOf("/")>0?bl.t.split("/")[1]:null]])));
        if(bl&&bl.tl&&bl.tl.length)box.appendChild(mcCard("Alat yang bisa memanen",mcChips(bl.tl,true)));
        if(bl&&bl.dr&&bl.dr.length)box.appendChild(mcCard("Drop",mcChips(bl.dr,true)));
        const made=recipes.filter(r=>r.k===key);
        if(made.length)box.appendChild(mcCard("Cara membuat ("+made.length+")",mcRecipeBox(made,false)));
        const flat=r=>(r.t==="shaped"?r.g.flat():r.g);
        const used=recipes.filter(r=>r.k!==key&&flat(r).includes(d));
        if(used.length)box.appendChild(mcCard("Dipakai untuk ("+used.length+")",mcRecipeBox(used.slice(0,40),true)));
        if(used.length>40)box.appendChild(mk("p","mc-state","Menampilkan 40 dari "+used.length+" resep."));
        return box;
      }
      const all=await mcLoad(kind),x=all.find(a=>a.n===key);if(!x)return mk("p","mc-state","Data tidak ditemukan.");
      box.appendChild(head(x.d,x.n));
      if(kind==="mob")box.appendChild(mcCard("Info",mcStats([["Tipe",x.ty],["Kategori",x.c],["Lebar",x.w],["Tinggi",x.h]])));
      else if(kind==="biome")box.appendChild(mcCard("Info",mcStats([["Kategori",x.c],["Dimensi",x.dim],["Suhu",x.tp],["Hujan/salju",x.p?"Ya":"Tidak"]])));
      else if(kind==="enchant"){box.appendChild(mcCard("Info",mcStats([["Level maks",x.m],["Kategori",x.c],["Hanya treasure",x.tr?"Ya":"Tidak"],["Kutukan",x.cu?"Ya":"Tidak"]])));
        if(x.ex&&x.ex.length)box.appendChild(mcCard("Tidak bisa digabung dengan",mcChips(x.ex.map(e=>e.replace(/_/g," ")),false)));}
      else if(kind==="effect")box.appendChild(mcCard("Info",mcStats([["Jenis",x.t==="good"?"Positif":x.t==="bad"?"Negatif":x.t]])));
      else if(kind==="food")box.appendChild(mcCard("Info",mcStats([["Pemulihan lapar",x.f],["Saturation",x.s],["Stack maks",x.st]])));
      return box;
    }

    /* ===== Home: pilihan game ===== */
    const GAMES=[
      {key:"alchemia",name:"Alchemia Story",icon:"⚗",img:"alchemia-story-web-icon",on:true,status:"Tersedia",desc:"Guide, party finder, dan chat komunitas.",tools:[["guide","📖","Guide","Boss, item, drop, dan rune."],["party","⚔","Party Finder","Cari atau buat party run."],["global-chat","💬","Global Chat","Ngobrol dengan pemain lain."]]},
      {key:"minecraft",name:"Minecraft",icon:"⛏",img:"minecraft-web-icon",on:true,status:"Tersedia",desc:"Database block, item, resep, mob, biome, dan enchantment.",tools:[]},
      {key:"roblox",name:"Roblox",icon:"▣",img:"roblox-web-icon",on:true,status:"Segera",desc:"Halaman game sedang dirancang.",tools:[]},
      {key:"mh",name:"Monster Hunter",icon:"⚔",img:"monster-hunter-web-icon",on:true,status:"Tersedia",desc:"Database monster, senjata, armor, item, quest, dan skill.",tools:[]}
    ];
    function gameIcon(g){
      const s=mk("span","gi",g.icon);
      if(g.img){const im=document.createElement("img");im.src="Assets/"+g.img+".webp";im.alt="";im.width=44;im.height=44;im.addEventListener("load",()=>{s.textContent="";s.classList.add("has-img");s.appendChild(im);});}
      return s;
    }
    function openGame(key){
      const g=GAMES.find(x=>x.key===key);if(!g)return;
      if(!authState.loggedIn){navigate("login");showToast("Login dulu untuk membuka game.");return;}
      if(key==="mh"){activeGame="mh";navigate("mh");return;}
      if(key==="minecraft"){activeGame="minecraft";navigate("mc");return;}
      navGame=key;activeGame=key;
      const body=document.getElementById("gameBody"),hub=mk("div","game-hub");
      {const hd=mk("div","game-head");hd.append(gameIcon(g),mk("h1","",g.name));hub.appendChild(hd);}
      hub.appendChild(mk("p","guide-note",g.desc));
      if(g.tools.length){
        g.tools.forEach(([pg,ic,t,d])=>{
          const b=mk("button","home-feature-item");b.type="button";
          const i=mk("span","home-feature-icon",ic),w=mk("div"),bb=mk("b","",t),pp=mk("p","",d);w.append(bb,pp);
          b.append(i,w,mk("span","home-feature-status","Buka"));b.addEventListener("click",()=>navigate(pg));hub.appendChild(b);
        });
      }else hub.appendChild(mk("p","guide-note","Menu dan fitur game ini akan hadir di pembaruan berikutnya."));
      body.replaceChildren(hub);navigate("game");
    }
    (function renderHomeGames(){
      const box=document.getElementById("homeGames");if(!box)return;
      GAMES.forEach(g=>{
        const b=mk(g.on?"button":"div","home-game"+(g.on?" on":" soon"));if(g.on)b.type="button";
        b.append(gameIcon(g),mk("b","",g.name),mk("small","",g.desc),mk("span","home-feature-status",g.status||"Tersedia"));
        if(g.on)b.addEventListener("click",()=>openGame(g.key));box.appendChild(b);
      });
    })();

    /* v0.40: navbar per game */
    {
      const alcHome=document.getElementById("navAlcHome");if(alcHome)alcHome.addEventListener("click",()=>openGame("alchemia"));
      document.querySelectorAll("[data-simplehome]").forEach(b=>b.addEventListener("click",()=>openGame(activeGame||"alchemia")));
      document.querySelectorAll("#navMh [data-mhnav]").forEach(b=>b.addEventListener("click",()=>{
        const k=b.dataset.mhnav;
        if(currentPage!=="mh"){activeGame="mh";navigate("mh");}
        if(k==="more")mhGo("more");else mhGo("cat",k);
      }));
      const br=document.querySelector(".brand");if(br){br.style.cursor="pointer";br.addEventListener("click",()=>navigate("home"));}
    }
    renderJobChoices();
    renderChat();
    renderProfile();
    restoreAuthSession();

/* ---- v0.30: UI ---- */
document.addEventListener("click",e=>{
  const m=e.target.closest(".message");
  document.querySelectorAll(".message.show-actions").forEach(x=>{if(x!==m)x.classList.remove("show-actions");});
  if(!m||e.target.closest("button,a,img,input,textarea"))return;
  m.classList.toggle("show-actions");
});
(function partnerLogos(){
  document.querySelectorAll("img[data-logo]").forEach(img=>{
    const base=img.dataset.logo,box=img.parentElement,tries=[base+".svg",base+".png"];
    const next=()=>{const s=tries.shift();if(s)img.src=s;};
    img.addEventListener("load",()=>box.classList.add("has-logo"));
    img.addEventListener("error",next);next();
  });
})();
(function setupHomeUpdates(){
  const box=document.getElementById("homeUpdates");if(!box)return;
  const upd=document.getElementById("homeUpdateList"),soon=document.getElementById("homeSoonList"),more=document.getElementById("homeMore");
  const items=[...upd.children];let expanded=false;
  const cls={"Baru":"s-new","Diperbarui":"s-upd","Diperbaiki":"s-upd","Direncanakan":"s-soon","Dalam pengembangan":"s-dev","Tersedia":"s-new"};
  box.querySelectorAll(".home-feature-item .home-feature-status").forEach(s=>{const c=cls[s.textContent.trim()];if(c)s.classList.add(c);});
  function apply(){items.forEach((it,i)=>{it.hidden=!expanded&&i>=3;});more.textContent=expanded?"Tampilkan lebih sedikit":"Lihat semua pembaruan ("+items.length+")";more.hidden=items.length<=3||upd.hidden;}
  more.addEventListener("click",()=>{expanded=!expanded;apply();});
  box.querySelectorAll(".home-tab").forEach(t=>t.addEventListener("click",()=>{
    box.querySelectorAll(".home-tab").forEach(x=>x.classList.toggle("active",x===t));
    const isUpd=t.dataset.tab==="updates";upd.hidden=!isUpd;soon.hidden=isUpd;apply();
  }));
  apply();
})();

/* ---- PWA: service worker + instalasi aplikasi ---- */
if("serviceWorker" in navigator&&location.protocol==="https:"){
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(error=>console.warn("Service worker gagal didaftarkan:",error));
  });
}

(function setupPwaInstall(){
  const installBtn=document.getElementById("installAppBtn");
  const installHint=document.getElementById("installAppHint");
  if(!installBtn||!installHint)return;

  let deferredPrompt=null;
  const isStandalone=()=>{
    return window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.navigator.standalone===true;
  };
  const isIos=()=>/iphone|ipad|ipod/i.test(window.navigator.userAgent);

  function markInstalled(){
    installBtn.hidden=true;
    installHint.textContent="Alcait sudah terpasang di perangkat ini.";
  }

  if(isStandalone()){
    markInstalled();
    return;
  }

  window.addEventListener("beforeinstallprompt",event=>{
    event.preventDefault();
    deferredPrompt=event;
    installBtn.disabled=false;
    installHint.textContent="Alcait siap dipasang sebagai aplikasi.";
  });

  window.addEventListener("appinstalled",()=>{
    deferredPrompt=null;
    markInstalled();
    if(typeof showToast==="function")showToast("Alcait berhasil dipasang.");
  });

  installBtn.addEventListener("click",async()=>{
    if(isStandalone()){
      markInstalled();
      return;
    }

    if(deferredPrompt){
      const promptEvent=deferredPrompt;
      deferredPrompt=null;
      try{
        await promptEvent.prompt();
        const choice=await promptEvent.userChoice;
        if(choice&&choice.outcome==="accepted"){
          installHint.textContent="Permintaan pemasangan diterima. Tunggu sampai proses selesai.";
        }else{
          installHint.textContent="Pemasangan dibatalkan. Kamu bisa mencoba lagi nanti.";
        }
      }catch(error){
        console.warn("Prompt instalasi tidak dapat dibuka:",error);
        installHint.textContent="Gunakan menu browser untuk memasang Alcait.";
      }
      return;
    }

    if(isIos()){
      installHint.textContent="Di Safari: tekan Bagikan, lalu pilih Tambahkan ke Layar Utama.";
      if(typeof showToast==="function")showToast("Safari: Bagikan → Tambahkan ke Layar Utama.");
    }else{
      installHint.textContent="Jika opsi otomatis belum muncul, buka menu browser ⋮ lalu pilih Install aplikasi atau Tambahkan ke layar utama.";
      if(typeof showToast==="function")showToast("Buka menu browser ⋮ lalu pilih Install aplikasi / Tambahkan ke layar utama.");
    }
  });
})();
