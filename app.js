const STORAGE_KEY = "expenseMateData_v2";
const today = new Date();
const isoDate = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const monthKey = (date) => String(date).slice(0,7);
const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN",{maximumFractionDigits:2});
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const defaultData = () => {
  const current = new Date();
  const dateAt = (offset) => { const d = new Date(current.getFullYear(),current.getMonth(),current.getDate()+offset); return isoDate(d); };
  const tx = [
    {id:"seed1",title:"Monthly allowance",amount:12000,type:"income",category:"Allowance",needWant:"na",date:dateAt(-9),note:"Monthly student allowance"},
    {id:"seed2",title:"Canteen lunch",amount:180,type:"expense",category:"Food",needWant:"need",date:dateAt(-7),note:""},
    {id:"seed3",title:"Auto fare",amount:90,type:"expense",category:"Transport",needWant:"need",date:dateAt(-6),note:""},
    {id:"seed4",title:"Movie with friends",amount:350,type:"expense",category:"Entertainment",needWant:"want",date:dateAt(-4),note:""},
    {id:"seed5",title:"Notebook",amount:120,type:"expense",category:"Education",needWant:"need",date:dateAt(-2),note:""}
  ];
  const prevMonth = new Date(current.getFullYear(),current.getMonth()-1,12);
  tx.push({id:"seed6",title:"Previous month allowance",amount:10000,type:"income",category:"Allowance",needWant:"na",date:isoDate(prevMonth),note:"Sample data"});
  tx.push({id:"seed7",title:"Previous month expenses",amount:4200,type:"expense",category:"Other",needWant:"need",date:isoDate(new Date(current.getFullYear(),current.getMonth()-1,18)),note:"Sample data"});
  return {transactions:tx,totalBudget:8000,categoryBudgets:{Food:2500,Transport:1000,Shopping:1000,Education:1500,Entertainment:1000,Health:500,Other:500},goals:[{id:"goal1",name:"New laptop accessories",target:5000,saved:1500,deadline:""}],reminders:[],profile:{name:"Student",email:"",github:""}};
};
function loadData(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));if(saved && Array.isArray(saved.transactions))return {...defaultData(),...saved};}catch(e){console.warn("Could not read saved data",e);}return defaultData();}
let data = loadData();
function saveData(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}
function currentMonthTransactions(){const key=monthKey(isoDate(today));return data.transactions.filter(t=>monthKey(t.date)===key);}
function total(list,type){return list.filter(t=>t.type===type).reduce((sum,t)=>sum+Number(t.amount),0);}
function expenseTotal(list){return total(list,"expense");}
function incomeTotal(list){return total(list,"income");}
function categoryIcon(category){return ({Food:"🍔",Transport:"🚌",Shopping:"🛍️",Education:"📚",Entertainment:"🎬",Health:"💊",Allowance:"💰",Salary:"💼",Other:"✦"})[category]||"•";}
function setAvatar(){const name=data.profile.name||"Student";const letter=name.trim().charAt(0).toUpperCase()||"S";document.querySelectorAll("#topAvatar").forEach(el=>el.textContent=letter);}
function empty(text){return `<div class="empty-state">${text}</div>`;}
function progressHTML(value,target,color=""){const pct=target>0?Math.min(100,Math.max(0,value/target*100)):0;return `<div class="progress-track"><div class="progress-fill ${color}" style="width:${pct}%"></div></div>`;}
function renderDashboard(){
 const list=currentMonthTransactions(),inc=incomeTotal(list),exp=expenseTotal(list),saved=data.goals.reduce((s,g)=>s+Number(g.saved),0);
 document.getElementById("todayLabel").textContent=today.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});
 document.getElementById("welcomeText").textContent=`Welcome back, ${data.profile.name||"Student"}!`;
 document.getElementById("balanceValue").textContent=money(incomeTotal(data.transactions)-expenseTotal(data.transactions));
 document.getElementById("incomeValue").textContent=money(inc);document.getElementById("expenseValue").textContent=money(exp);document.getElementById("savedValue").textContent=money(saved);
 const recent=[...data.transactions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
 document.getElementById("recentTransactions").innerHTML=recent.length?recent.map(t=>`<div class="transaction-row"><div class="tx-icon">${categoryIcon(t.category)}</div><div class="tx-info"><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.category)} · ${new Date(t.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</small></div><span class="amount ${t.type==="income"?"positive":"negative"}">${t.type==="income"?"+":"−"} ${money(t.amount)}</span></div>`).join(""):empty("No transactions yet. Add your first entry.");
 const budgetSpent=exp,budgetPct=data.totalBudget?Math.round(budgetSpent/data.totalBudget*100):0;
 document.getElementById("dashboardBudget").innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px"><strong>${money(budgetSpent)} spent</strong><span class="muted">${money(data.totalBudget)} limit</span></div>${progressHTML(budgetSpent,data.totalBudget)}<div class="progress-meta"><span>${budgetPct}% used</span><span>${money(Math.max(0,data.totalBudget-budgetSpent))} left</span></div>`;
 const needs=list.filter(t=>t.type==="expense"&&t.needWant==="need").reduce((s,t)=>s+t.amount,0),wants=list.filter(t=>t.type==="expense"&&t.needWant==="want").reduce((s,t)=>s+t.amount,0),max=Math.max(needs,wants,1);
 document.getElementById("needWantSummary").innerHTML=`<div class="needwant"><div class="nw-row"><b>Needs</b><div class="nw-track"><div class="nw-fill" style="width:${needs/max*100}%"></div></div><strong>${money(needs)}</strong></div><div class="nw-row"><b>Wants</b><div class="nw-track"><div class="nw-fill want" style="width:${wants/max*100}%"></div></div><strong>${money(wants)}</strong></div></div><p class="muted" style="font-size:11px;margin:15px 0 0">Only expenses marked as a need or want are included.</p>`;
 const goals=data.goals.slice(0,3);
 document.getElementById("dashboardSavings").innerHTML=goals.length?goals.map(g=>`<div class="goal-mini"><strong>${escapeHTML(g.name)}</strong><small>${money(g.saved)} / ${money(g.target)}</small>${progressHTML(g.saved,g.target)}</div>`).join(""):empty("Create a savings goal to see progress here.");
}
function renderTransactions(){
 const tbody=document.getElementById("transactionsTable");if(!tbody)return;
 const q=(document.getElementById("searchTx").value||"").toLowerCase(),type=document.getElementById("filterType").value,nw=document.getElementById("filterNeedWant").value;
 const rows=[...data.transactions].filter(t=>(type==="all"||t.type===type)&&(nw==="all"||t.needWant===nw)&&(`${t.title} ${t.category}`.toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date));
 document.getElementById("txCount").textContent=`${rows.length} ${rows.length===1?"entry":"entries"}`;
 tbody.innerHTML=rows.length?rows.map(t=>`<tr><td><strong>${escapeHTML(t.title)}</strong>${t.note?`<br><small class="muted">${escapeHTML(t.note)}</small>`:""}</td><td>${escapeHTML(t.category)}</td><td><span class="tag ${t.needWant==="want"?"want":t.type==="income"?"income":""}">${t.type==="income"?"Income":t.needWant==="na"?"—":t.needWant==="need"?"Need":"Want"}</span></td><td>${new Date(t.date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</td><td><span class="amount ${t.type==="income"?"positive":"negative"}">${t.type==="income"?"+":"−"} ${money(t.amount)}</span></td><td><div class="action-cell"><button data-edit="${t.id}">Edit</button><button data-delete="${t.id}">Delete</button></div></td></tr>`).join(""): `<tr><td colspan="6">${empty("No matching transactions found.")}</td></tr>`;
}
function resetTransactionForm(){document.getElementById("transactionForm").reset();document.getElementById("editId").value="";document.getElementById("txDate").value=isoDate(today);document.getElementById("formTitle").textContent="Add a transaction";document.getElementById("saveTxBtn").textContent="Add transaction";document.getElementById("cancelEdit").classList.add("hidden");}
function setupTransactions(){
 const form=document.getElementById("transactionForm");if(!form)return;resetTransactionForm();
 form.addEventListener("submit",e=>{e.preventDefault();const id=document.getElementById("editId").value;const tx={id:id||("tx"+Date.now()),title:document.getElementById("txTitle").value.trim(),amount:Number(document.getElementById("txAmount").value),type:document.getElementById("txType").value,category:document.getElementById("txCategory").value,needWant:document.getElementById("txType").value==="income"?"na":document.getElementById("txNeedWant").value,date:document.getElementById("txDate").value,note:document.getElementById("txNote").value.trim()};if(!tx.title||tx.amount<=0||!tx.date)return;if(id){data.transactions=data.transactions.map(t=>t.id===id?tx:t);}else data.transactions.push(tx);saveData();resetTransactionForm();renderTransactions();});
 document.getElementById("cancelEdit").addEventListener("click",resetTransactionForm);
 ["searchTx","filterType","filterNeedWant"].forEach(id=>document.getElementById(id).addEventListener(id==="searchTx"?"input":"change",renderTransactions));
 document.getElementById("transactionsTable").addEventListener("click",e=>{const edit=e.target.dataset.edit,del=e.target.dataset.delete;if(edit){const t=data.transactions.find(x=>x.id===edit);if(!t)return;document.getElementById("editId").value=t.id;document.getElementById("txTitle").value=t.title;document.getElementById("txAmount").value=t.amount;document.getElementById("txType").value=t.type;document.getElementById("txCategory").value=t.category;document.getElementById("txNeedWant").value=t.needWant;document.getElementById("txDate").value=t.date;document.getElementById("txNote").value=t.note||"";document.getElementById("formTitle").textContent="Edit transaction";document.getElementById("saveTxBtn").textContent="Save changes";document.getElementById("cancelEdit").classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});}if(del&&confirm("Delete this transaction?")){data.transactions=data.transactions.filter(t=>t.id!==del);saveData();renderTransactions();}});
}
function renderBudget(){
 const list=currentMonthTransactions(),spent=expenseTotal(list),remaining=data.totalBudget-spent,pct=data.totalBudget?Math.round(spent/data.totalBudget*100):0;
 document.getElementById("budgetTotal").textContent=money(data.totalBudget);document.getElementById("budgetSpent").textContent=money(spent);document.getElementById("budgetRemaining").textContent=money(remaining);
 document.getElementById("totalBudgetInput").value=data.totalBudget;
 document.getElementById("budgetOverall").innerHTML=`<div style="display:flex;justify-content:space-between"><strong>${money(spent)} used</strong><span class="muted">${money(data.totalBudget)} total</span></div>${progressHTML(spent,data.totalBudget)}<div class="progress-meta"><span>${pct}% used</span><span>${remaining>=0?money(remaining)+" left":money(Math.abs(remaining))+" over budget"}</span></div>`;
 const cats=Object.keys(data.categoryBudgets);
 document.getElementById("categoryBudgets").innerHTML=cats.map(cat=>{const used=list.filter(t=>t.type==="expense"&&t.category===cat).reduce((s,t)=>s+t.amount,0),limit=Number(data.categoryBudgets[cat]||0),p=limit?Math.round(used/limit*100):0;return `<div class="budget-item"><div class="budget-item-top"><span>${categoryIcon(cat)} ${cat}</span><small>${money(used)} / ${money(limit)} · ${p}%</small></div>${progressHTML(used,limit)}<div class="budget-edit"><input type="number" min="0" value="${limit}" aria-label="${cat} budget" id="limit-${cat}"><button class="btn secondary small" data-save-budget="${cat}">Update</button></div></div>`;}).join("");
 document.getElementById("categoryBudgets").onclick=e=>{const cat=e.target.dataset.saveBudget;if(!cat)return;const val=Number(document.getElementById("limit-"+cat).value);if(val<0)return;data.categoryBudgets[cat]=val;saveData();renderBudget();};
 document.getElementById("totalBudgetForm").onsubmit=e=>{e.preventDefault();const val=Number(document.getElementById("totalBudgetInput").value);if(val<=0)return;data.totalBudget=val;saveData();renderBudget();};
}
function monthTotals(key){const list=data.transactions.filter(t=>monthKey(t.date)===key);return {income:incomeTotal(list),expense:expenseTotal(list)};}
function shiftMonth(key,offset){const [y,m]=key.split("-").map(Number);const d=new Date(y,m-1+offset,1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;}
function monthLabel(key){const [y,m]=key.split("-").map(Number);return new Date(y,m-1,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"});}
function renderComparison(){
 const input=document.getElementById("compareMonth");if(!input)return;const selected=input.value||monthKey(isoDate(today)),prev=shiftMonth(selected,-1),a=monthTotals(selected),b=monthTotals(prev),diff=a.expense-b.expense;
 document.getElementById("compareExpense").textContent=money(a.expense);document.getElementById("previousExpense").textContent=money(b.expense);document.getElementById("expenseDifference").textContent=(diff>0?"+":"")+money(diff);document.getElementById("compareMonthName").textContent=monthLabel(selected);document.getElementById("previousMonthName").textContent=monthLabel(prev);document.getElementById("differenceLabel").textContent=diff>0?"You spent more than last month":diff<0?"You spent less than last month":"Same spending as last month";
 const max=Math.max(a.income,b.income,a.expense,b.expense,1);
 document.getElementById("comparisonBars").innerHTML=[{key:selected,label:monthLabel(selected),v:a},{key:prev,label:monthLabel(prev),v:b}].map(x=>`<div class="compare-month"><h4>${x.label}</h4><div class="bar-row"><div class="bar-label"><span>Income</span><b>${money(x.v.income)}</b></div><div class="bar-track"><div class="bar-fill" style="width:${x.v.income/max*100}%"></div></div></div><div class="bar-row"><div class="bar-label"><span>Expenses</span><b>${money(x.v.expense)}</b></div><div class="bar-track"><div class="bar-fill expense-fill" style="width:${x.v.expense/max*100}%"></div></div></div></div>`).join("");
 const months=Array.from({length:6},(_,i)=>shiftMonth(selected,i-5)).reverse();
 document.getElementById("sixMonthHistory").innerHTML=months.map(k=>{const t=monthTotals(k);return `<div class="history-card"><strong>${monthLabel(k)}</strong><span>Income: ${money(t.income)}</span><b>${money(t.expense)}</b><span>Expenses</span></div>`;}).join("");
}
function renderSavings(){
 const saved=data.goals.reduce((s,g)=>s+Number(g.saved),0),remaining=data.goals.reduce((s,g)=>s+Math.max(0,Number(g.target)-Number(g.saved)),0);
 document.getElementById("totalSaved").textContent=money(saved);document.getElementById("activeGoals").textContent=data.goals.filter(g=>g.saved<g.target).length;document.getElementById("remainingSavings").textContent=money(remaining);
 const list=document.getElementById("goalsList");list.innerHTML=data.goals.length?data.goals.map(g=>{const pct=g.target?Math.min(100,g.saved/g.target*100):0;return `<article class="goal-card"><h4>${escapeHTML(g.name)}</h4><p>${g.deadline?"Target date: "+new Date(g.deadline+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"No deadline set"}</p><div class="goal-amounts"><span>${money(g.saved)} saved</span><strong>${Math.round(pct)}%</strong></div>${progressHTML(g.saved,g.target)}<div class="goal-amounts"><span>Target: ${money(g.target)}</span><span>${money(Math.max(0,g.target-g.saved))} to go</span></div><div class="goal-actions"><input type="number" min="0" step="1" placeholder="New total saved" id="saved-${g.id}" aria-label="New total saved"><button class="btn secondary small" data-update-goal="${g.id}">Update</button><button class="btn danger small" data-delete-goal="${g.id}">Delete</button></div></article>`;}).join(""):empty("No savings goals yet. Create your first goal above.");
 list.onclick=e=>{const update=e.target.dataset.updateGoal,del=e.target.dataset.deleteGoal;if(update){const value=Number(document.getElementById("saved-"+update).value);if(value<0)return;const goal=data.goals.find(g=>g.id===update);if(goal){goal.saved=value;saveData();renderSavings();}}if(del&&confirm("Delete this savings goal?")){data.goals=data.goals.filter(g=>g.id!==del);saveData();renderSavings();}};
 document.getElementById("goalForm").onsubmit=e=>{e.preventDefault();const name=document.getElementById("goalName").value.trim(),target=Number(document.getElementById("goalTarget").value),savedNow=Number(document.getElementById("goalSaved").value||0),deadline=document.getElementById("goalDeadline").value;if(!name||target<=0||savedNow<0)return;data.goals.push({id:"goal"+Date.now(),name,target,saved:savedNow,deadline});saveData();e.target.reset();renderSavings();};
}
function renderReminders(){
 const list=document.getElementById("remindersList");if(!list)return;const sorted=[...data.reminders].sort((a,b)=>a.date.localeCompare(b.date));
 list.innerHTML=sorted.length?sorted.map(r=>{const due=new Date(r.date+"T00:00:00"),diff=Math.ceil((due-new Date(isoDate(today)+"T00:00:00"))/86400000),status=diff<0?"Overdue":diff===0?"Due today":`In ${diff} day${diff===1?"":"s"}`;return `<div class="reminder-item"><div class="reminder-date"><b>${due.getDate()}</b>${due.toLocaleDateString("en-IN",{month:"short"})}</div><div class="reminder-info"><strong>${escapeHTML(r.title)}</strong><p>${r.amount?money(r.amount)+" · ":""}${escapeHTML(r.note||"No additional note")}</p></div><span class="reminder-status">${status}</span><button class="btn danger small" data-delete-reminder="${r.id}">Delete</button></div>`;}).join(""):empty("No reminders yet. Add a payment or money task above.");
 list.onclick=e=>{const id=e.target.dataset.deleteReminder;if(id){data.reminders=data.reminders.filter(r=>r.id!==id);saveData();renderReminders();}};
 document.getElementById("reminderForm").onsubmit=e=>{e.preventDefault();const title=document.getElementById("reminderTitle").value.trim(),date=document.getElementById("reminderDate").value,amount=Number(document.getElementById("reminderAmount").value||0),note=document.getElementById("reminderNote").value.trim();if(!title||!date)return;data.reminders.push({id:"rem"+Date.now(),title,date,amount,note});saveData();e.target.reset();renderReminders();};
 const btn=document.getElementById("enableNotifications");btn.onclick=async()=>{if(!("Notification" in window)){alert("This browser does not support notifications.");return;}const permission=await Notification.requestPermission();if(permission==="granted"){new Notification("ExpenseMate",{body:"Browser notifications are enabled. Open Reminders to review due dates."});btn.textContent="Notifications enabled";}else{alert("Notifications were not enabled. You can still view reminders on this page.");}};
}
function renderProfile(){
 const p=data.profile;document.getElementById("profileName").value=p.name||"";document.getElementById("profileEmail").value=p.email||"";document.getElementById("githubUrl").value=p.github||"";
 const letter=(p.name||"S").trim().charAt(0).toUpperCase();document.getElementById("profileAvatar").textContent=letter;document.getElementById("profileDisplayName").textContent=p.name||"Your name";document.getElementById("profileDisplayEmail").textContent=p.email||"No email added";
 document.getElementById("githubCard").innerHTML=p.github?`GitHub link: <a href="${escapeHTML(p.github)}" target="_blank" rel="noopener noreferrer">${escapeHTML(p.github)}</a>`:"Add your GitHub profile or ExpenseMate repository link above.";
 document.getElementById("profileForm").onsubmit=e=>{e.preventDefault();const github=document.getElementById("githubUrl").value.trim();if(github&&!/^https?:\/\//i.test(github)){alert("Please enter a full URL starting with https://");return;}data.profile={name:document.getElementById("profileName").value.trim(),email:document.getElementById("profileEmail").value.trim(),github};saveData();renderProfile();setAvatar();alert("Profile saved.");};
 document.getElementById("resetData").onclick=()=>{if(confirm("This will delete all ExpenseMate data saved in this browser. Continue?")){localStorage.removeItem(STORAGE_KEY);data=defaultData();saveData();location.reload();}};
}
document.addEventListener("DOMContentLoaded",()=>{
 setAvatar();
 const page=document.body.dataset.page;
 if(page==="dashboard")renderDashboard();
 if(page==="transactions"){setupTransactions();renderTransactions();}
 if(page==="budget")renderBudget();
 if(page==="comparison"){const input=document.getElementById("compareMonth");input.value=monthKey(isoDate(today));input.addEventListener("change",renderComparison);renderComparison();}
 if(page==="savings")renderSavings();
 if(page==="reminders")renderReminders();
 if(page==="profile")renderProfile();
});