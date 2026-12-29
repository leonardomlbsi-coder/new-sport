// liga o sistema ao Firebase: login, banco de dados, avisos de internet, cópia de segurança
{
firebase.initializeApp({apiKey:'AIzaSyB6u5rSAHj6qcF8rLytOb4oS9wOkEeCEFI',authDomain:'new-sport-6994d.firebaseapp.com',projectId:'new-sport-6994d',storageBucket:'new-sport-6994d.firebasestorage.app',messagingSenderId:'573037946262',appId:'1:573037946262:web:4ee237d030a0e1741729b7'});
const au=firebase.auth(),fs=firebase.firestore(),$=i=>document.getElementById(i);
if(location.hostname==='localhost'){au.useEmulator('http://127.0.0.1:9099',{disableWarnings:true});fs.useEmulator('127.0.0.1',8085)}
au.languageCode='pt-BR';
// guarda os dados no aparelho, para abrir rápido e não perder nada se a internet cair
const pronto=fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
let fila=0,ruim=false;const mostra=()=>{const t=$('rede');if(!t)return;t.hidden=!(fila||ruim);t.textContent=ruim?'Uma alteração não foi aceita pelo banco de dados. Recarregue a página e confira o último lançamento.':'Sem internet no momento. O que você fez está guardado neste aparelho e será enviado quando a conexão voltar. Evite lançar em outro aparelho até lá.'};
// a gravação já vale neste aparelho; se o servidor demorar, segue em frente e avisa
const grava=p=>new Promise((ok,er)=>{let solto=false;const t=setTimeout(()=>{solto=true;fila++;mostra();ok()},navigator.onLine?6000:300);p.then(()=>{clearTimeout(t);if(solto){fila--;mostra()}else ok()},x=>{clearTimeout(t);if(solto){fila--;ruim=true;mostra()}else er(x)})});
const doc=p=>{const d=fs.doc(p);return{get:()=>d.get(),set:v=>grava(d.set(v)),delete:()=>grava(d.delete()),onSnapshot:(a,b)=>d.onSnapshot(a,b)}};
let negado=false;const erro=f=>x=>{if(x.code==='permission-denied'&&!negado){negado=true;$('entrar').hidden=false;$('le').textContent='Este login ainda não tem permissão para ver os dados da loja. Falta liberar o acesso nas regras do Firebase.'}f?.(x)};
// avisa também quando o servidor confirma o que já estava no aparelho; sem isso, uma lista vazia ficava em "Carregando…"
const cons=c=>({where:(...w)=>cons(c.where(...w)),onSnapshot:(a,b)=>{let ja=false,cache;return c.onSnapshot({includeMetadataChanges:true},s=>{const m=s.metadata.fromCache;if(ja&&m===cache&&!s.docChanges().length)return;ja=true;cache=m;a(s)},erro(b))}});
const db={doc,collection:c=>cons(fs.collection(c))};
const baixar=async(nome,data)=>{const b=data instanceof Blob?data:new Blob([data]);
// no aplicativo Android quem salva é o próprio aplicativo
if(window.AndroidApp){const u=await new Promise((ok,er)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=er;f.readAsDataURL(b)});AndroidApp.salvar(nome,/xlsx$/.test(nome)?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':b.type||'application/octet-stream',u.slice(u.indexOf(',')+1));return}
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
window.claude={use:async n=>n==='db'?db:n==='downloads'?{save:async x=>baixar(x.filename,x.data)}:null};
let abriu;window.entrou=new Promise(r=>abriu=r);
const E={'auth/invalid-credential':'E-mail ou senha incorretos.','auth/wrong-password':'E-mail ou senha incorretos.','auth/user-not-found':'E-mail ou senha incorretos.','auth/invalid-login-credentials':'E-mail ou senha incorretos.','auth/invalid-email':'Este e-mail não é válido.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos e tente de novo.','auth/network-request-failed':'Sem internet. Verifique a conexão e tente de novo.','auth/user-disabled':'Este login foi desativado.','auth/operation-not-allowed':'O login por e-mail e senha ainda não foi ativado no Firebase.','auth/configuration-not-found':'O login por e-mail e senha ainda não foi ativado no Firebase.'};
const diz=x=>E[x.code]||'Não foi possível entrar. Tente de novo.';
let dentro=false;
au.onAuthStateChanged(async u=>{if(!u){if(dentro)location.reload();$('entrar').hidden=false;$('lf').hidden=false;$('esp').hidden=true;return}await pronto;dentro=true;$('entrar').hidden=true;$('quem').textContent='Conectado como '+u.email;abriu()});
$('lf').addEventListener('submit',async v=>{v.preventDefault();const b=$('lok');b.disabled=true;$('le').textContent='';try{await au.signInWithEmailAndPassword($('lm').value.trim(),$('ls').value);$('ls').value=''}catch(x){$('le').textContent=diz(x)}b.disabled=false});
$('lesq').onclick=async()=>{const m=$('lm').value.trim();if(!m){$('le').textContent='Digite seu e-mail acima e toque de novo.';return}try{await au.sendPasswordResetEmail(m);$('le').textContent='Se este e-mail estiver cadastrado, chega uma mensagem para criar outra senha. Olhe também o spam.'}catch(x){$('le').textContent=diz(x)}};
$('ver').onclick=()=>{const s=$('ls'),m=s.type==='password';s.type=m?'text':'password';$('ver').textContent=m?'Esconder':'Mostrar'};
$('sair').onclick=async()=>{if(fila){$('cpm').textContent='Ainda há alterações esperando a internet. Saia só depois que forem enviadas.';return}await au.signOut()};
// cópia de segurança: um arquivo com tudo, que também serve para trazer os dados do sistema antigo
const CO=['config','estacoes','reservas','espera','produtos','lanches','saldos','apelidos','vendas'],MES=()=>{const l=[],h=new Date();for(let y=2026,m=12;y<h.getFullYear()||y===h.getFullYear()&&m<=h.getMonth()+1;m>11?(y++,m=1):m++)l.push('meses/'+y+'-'+String(m).padStart(2,'0')+'/vendas');return l};
const serve=k=>{const p=k.split('/');return p.length===2&&CO.includes(p[0])&&!!p[1]||p.length===4&&p[0]==='meses'&&/^\d{4}-\d\d$/.test(p[1])&&p[2]==='vendas'&&!!p[3]};
$('cpb').onclick=async()=>{$('cpm').textContent='Preparando…';try{const o={};for(const c of[...CO,...MES()])for(const d of(await fs.collection(c).get()).docs)o[c+'/'+d.id]=d.data();const h=new Date();baixar('Copia New Sport '+String(h.getDate()).padStart(2,'0')+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+h.getFullYear()+'.json',new Blob([JSON.stringify({sistema:'new-sport',dados:o})],{type:'application/json'}));$('cpm').textContent='Cópia baixada, com '+Object.keys(o).length+' registros. Guarde em lugar seguro: ela tem nomes de clientes.'}catch{$('cpm').textContent='Não foi possível fazer a cópia. Tente de novo.'}};
let lido=null;
$('cpf').onchange=async()=>{const f=$('cpf').files[0];$('cpf').value='';lido=null;$('cpok').hidden=true;if(!f)return;try{const j=JSON.parse(await f.text());if(j.sistema!=='new-sport')throw 0;const l=Object.entries(j.dados);if(!l.length||!l.every(([k,v])=>serve(k)&&v&&typeof v==='object'&&!Array.isArray(v)))throw 0;lido=l;$('cpm').textContent=l.length+' registros no arquivo. O que já existe aqui com o mesmo registro será substituído pelo que está no arquivo.';$('cpok').hidden=false}catch{$('cpm').textContent='Este arquivo não é uma cópia deste sistema.'}};
$('cpt').onclick=()=>$('cpf').click();
$('cpok').onclick=async()=>{if(!lido)return;const l=lido;lido=null;$('cpok').hidden=true;if(!navigator.onLine){$('cpm').textContent='É preciso internet para trazer uma cópia.';return}$('cpm').textContent='Trazendo…';let n=0;try{for(let i=0;i<l.length;i+=300){const b=fs.batch();for(const[k,v]of l.slice(i,i+300))b.set(fs.doc(k),v);await b.commit();n=Math.min(l.length,i+300)}$('cpm').textContent='Pronto: '+n+' registros trazidos.'}catch{$('cpm').textContent='Parou no meio: '+n+' de '+l.length+' registros. Escolha o arquivo e tente de novo.'}};
}
