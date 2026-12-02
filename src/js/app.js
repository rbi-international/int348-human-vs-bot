// Human vs Bot: race logic, the two bots, logging and scoring.
// Needs data.js loaded first.
let order = FIELDS.map((_,i)=>i);
let mode = null, rowIdx = 0, t0 = 0, timer = null, stored = [], busy = false;
const best = {human:null, rec:null, sel:null};
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r=>setTimeout(r,ms));

function renderSource(){
  $("src").tBodies[0].innerHTML = ROWS.map((r,i)=>
    `<tr id="sr${i}" class="${Number(r.amount)<=0?'bad':''} ${mode&&i<rowIdx?'done':''} ${mode&&i===rowIdx?'active':''}">
      <td>${i+1}</td><td>${r.inv}</td><td>${r.vendor}</td><td>${r.email}</td><td class="amt">${r.amount}</td><td>${r.date}</td></tr>`).join("");
}
function renderForm(){
  const f = $("f");
  f.innerHTML = order.map((fi,pos)=>{
    const fd = FIELDS[fi];
    return `<div class="field" data-slot="${pos}"><label for="in_${fd.key}">${fd.label}</label><input id="in_${fd.key}" name="${fd.key}" data-key="${fd.key}"></div>`;
  }).join("") + `<div class="submitrow"><span class="sub" id="formMsg">Fill all fields, then Submit.</span><span><button id="btnSkip" type="button" title="Business rule failed: hand this row to a person">Send to human</button> <button class="primary" id="btnSubmit" type="button">Submit</button></span></div>`;
  $("btnSubmit").onclick = () => { if(mode==="human") submitRow(); };
  $("btnSkip").onclick = () => { if(mode==="human") skipRow(); };
  f.querySelectorAll("input").forEach(inp=>inp.addEventListener("keydown",e=>{ if(e.key==="Enter" && mode==="human"){ e.preventDefault(); submitRow(); }}));
}
function renderStored(){
  $("stored").tBodies[0].innerHTML = stored.map(s=>{
    const tag = s.status==="ok" ? '<span class="tag ok">correct</span>' : s.status==="skip" ? '<span class="tag skip">sent to human</span>' : '<span class="tag bad">'+s.why+'</span>';
    const cls = s.status==="bad" ? "wrong" : "ok";
    return `<tr><td>${s.n}</td><td class="${cls}">${s.data.inv||""}</td><td class="${cls}">${s.data.vendor||""}</td><td class="${cls}">${s.data.amount||""}</td><td>${tag}</td></tr>`;
  }).join("");
  const handled = stored.length;
  const okRows = stored.filter(s=>s.status==="ok"||s.status==="skip").length;
  $("sRows").textContent = `${handled} / ${ROWS.length}`;
  $("sAcc").textContent = handled ? `${okRows} / ${handled}` : "-";
}
// ---- Logging: on screen, in memory (Download log), and to logs/robot_YYYY-MM-DD.log via server.py ----
const LOG_ENTRIES = [];
let jobId = "", robotName = "Browser", fileTarget = null;
function newJob(name){ robotName = name; jobId = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())); }
function log(level,msg){
  const now = new Date(); const ts = now.toTimeString().slice(0,8);
  const entry = { message: msg, level, logType: "User", timeStamp: now.toISOString(), fileName: "Main", processName: "HumanVsBot_Demo", robotName, jobId };
  LOG_ENTRIES.push(entry);
  const el = $("log"); el.innerHTML += `<div class="lv-${level}">[${ts}] ${level.padEnd(5)} ${msg}</div>`; el.scrollTop = el.scrollHeight;
  if (location.protocol.startsWith("http")) {
    fetch("/api/log", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(entry) })
      .then(r => r.json()).then(j => { if (j.ok && fileTarget !== j.file) { fileTarget = j.file; $("logFile").textContent = "Saving to file: " + j.file; } })
      .catch(() => { $("logFile").textContent = "Log file: server not reachable, use Download log"; });
  }
}
function downloadLog(){
  const blob = new Blob([LOG_ENTRIES.map(e => JSON.stringify(e)).join("\n") + "\n"], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "robot_log_" + new Date().toISOString().slice(0,19).replace(/[:T]/g,"-") + ".log"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function tick(){ $("sTime").textContent = ((performance.now()-t0)/1000).toFixed(1)+" s"; }
function setButtons(dis){ ["btnHuman","btnRec","btnSel"].forEach(id=>$(id).disabled = dis); }

function reset(full=true){
  clearInterval(timer); mode=null; rowIdx=0; stored=[]; busy=false; order = FIELDS.map((_,i)=>i);
  $("sTime").textContent="0.0 s"; renderSource(); renderForm(); renderStored(); setButtons(false);
  $("btnHuman").textContent = "Start human round";
  if(full){ $("log").innerHTML=""; }
}
function start(m){
  reset(false); mode=m; t0=performance.now(); timer=setInterval(tick,100); renderSource();
  setButtons(true);
  newJob(m==="human"?"Human":m==="rec"?"RecorderBot":"SelectorBot");
  if(m==="human"){ $("btnHuman").disabled=false; $("btnHuman").textContent="Stop human round"; log("Info","Human round started. Timer running."); const first=$("f").querySelector("input"); first&&first.focus(); }
}
function finish(){
  clearInterval(timer); tick();
  const secs = (performance.now()-t0)/1000; const n = Math.max(stored.length,1); const per = secs/n;
  const key = mode==="human"?"human":mode==="rec"?"rec":"sel";
  if(stored.length && (best[key]===null || per<best[key])) best[key]=per;
  $("bHuman").textContent = best.human!==null? best.human.toFixed(1):"-";
  $("bRec").textContent = best.rec!==null? best.rec.toFixed(2):"-";
  $("bSel").textContent = best.sel!==null? best.sel.toFixed(2):"-";
  log("Info", `Run finished: ${stored.length} rows in ${secs.toFixed(1)} s (${per.toFixed(2)} s per row).`);
  mode=null; setButtons(false); $("btnHuman").textContent="Start human round"; renderSource();
}
function readForm(){
  const data={}; $("f").querySelectorAll("input").forEach(i=>data[i.dataset.key]=i.value.trim()); return data;
}
function judge(data, src){
  const wrong = FIELDS.filter(fd=>data[fd.key]!==src[fd.key]).map(fd=>fd.label);
  if(wrong.length===0){
    if(Number(src.amount)<=0) return {status:"bad", why:"bad data accepted"};
    return {status:"ok"};
  }
  return {status:"bad", why: wrong.length===FIELDS.length? "all fields wrong" : wrong.length+" field(s) wrong"};
}
async function submitRow(){
  if(rowIdx>=ROWS.length) return;
  const data = readForm(); const src = ROWS[rowIdx];
  const v = judge(data, src);
  stored.push({n:rowIdx+1, data, ...v});
  if(v.status==="ok") log("Info", `${src.inv} stored.`); else log("Error", `${src.inv} stored with problem: ${v.why}.`);
  const f=$("f"); f.classList.add("flash"); setTimeout(()=>f.classList.remove("flash"),180);
  rowIdx++; renderStored();
  if($("optShuffle").checked){ shuffleOrder(); log("Trace","Portal re-arranged its fields."); }
  renderForm(); renderSource();
  if(mode==="human"){ if(rowIdx>=ROWS.length) finish(); else { const first=$("f").querySelector("input"); first&&first.focus(); } }
}
function skipRow(){
  if(rowIdx>=ROWS.length) return;
  const src = ROWS[rowIdx];
  log("Warn", `${src.inv} sent to human queue (amount ${src.amount}).`);
  stored.push({n:rowIdx+1, data:{inv:src.inv, vendor:src.vendor, amount:src.amount}, status:"skip"});
  rowIdx++; renderStored();
  if($("optShuffle").checked){ shuffleOrder(); log("Trace","Portal re-arranged its fields."); }
  renderForm(); renderSource();
  if(rowIdx>=ROWS.length) finish(); else { const first=$("f").querySelector("input"); first&&first.focus(); }
}
function shuffleOrder(){
  const prev = order.join(",");
  do{ for(let i=order.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [order[i],order[j]]=[order[j],order[i]]; } } while(order.join(",")===prev);
}
async function moveCursorTo(el){
  const c=$("cursor"); const r=el.getBoundingClientRect(); c.style.display="block"; c.style.left=(r.left+r.width-24)+"px"; c.style.top=(r.top+r.height/2-9)+"px";
  const sp=Number($("optSpeed").value); if(sp) await sleep(sp*4);
}
async function typeInto(el, text){
  const sp=Number($("optSpeed").value);
  await moveCursorTo(el); el.classList.add("typing"); el.value="";
  if(sp===0){ el.value=text; } else { for(const ch of text){ el.value+=ch; await sleep(sp); } }
  el.classList.remove("typing");
}
async function runBot(kind){
  if(busy) return; start(kind); busy=true;
  const name = kind==="rec" ? "RecorderBot" : "SelectorBot";
  log("Info", `${name} started. Reading invoices.xlsx into a DataTable (${ROWS.length} rows).`);
  // Recorder bot remembers the column order it saw when it was recorded: slot 0 got Invoice, slot 1 Vendor, etc.
  const recordedSlots = FIELDS.map(fd=>fd.key); // key typed into slot position i
  for(let i=0;i<ROWS.length;i++){
    if(mode!==kind) break;
    const row = ROWS[i];
    log("Trace", `Row ${i+1}: ${row.inv}`);
    if(kind==="sel" && $("optRule").checked && !(Number(row.amount)>0)){
      log("Warn", `BusinessRuleException on ${row.inv}: amount ${row.amount} is not above 0. Skipped, sent to human queue.`);
      stored.push({n:i+1, data:{inv:row.inv, vendor:row.vendor, amount:row.amount}, status:"skip"});
      rowIdx++; renderStored(); renderSource(); continue;
    }
    const inputs = [...$("f").querySelectorAll(".field input")];
    if(kind==="rec"){
      // types by screen position only
      for(let s=0;s<inputs.length;s++){ await typeInto(inputs[s], row[recordedSlots[s]]); }
    } else {
      for(const fd of FIELDS){
        const label=[...$("f").querySelectorAll("label")].find(l=>l.textContent===fd.label);
        const target=$(label.htmlFor);
        await typeInto(target, row[fd.key]);
      }
    }
    await moveCursorTo($("btnSubmit"));
    await submitRow();
    if(!$("optSpeed").value || Number($("optSpeed").value)===0) await sleep(0);
  }
  $("cursor").style.display="none"; busy=false; finish();
}
$("btnHuman").onclick = ()=>{ if(mode==="human"){ log("Warn","Human round stopped early."); finish(); } else start("human"); };
$("btnRec").onclick = ()=>runBot("rec");
$("btnSel").onclick = ()=>runBot("sel");
$("btnLog").onclick = downloadLog;
$("btnReset").onclick = ()=>{ best.human=best.rec=best.sel=null; ["bHuman","bRec","bSel"].forEach(id=>$(id).textContent="-"); reset(true); };
$("logFile").textContent = location.protocol.startsWith("http") ? "Saving to file: logs/ (starts with the first log line)" : "Opened as a file: no log file, use Download log";
reset(true);
log("Info","Ready. Try the human round first, then the two bots. Then tick 'Shuffle fields' and run both bots again.");
