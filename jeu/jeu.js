// Undercover multijoueur local : regles, etat et QR code. Portage de Jeu.java, QR.java et Serveur.agir (S10e). Aucune dependance.
var UC=(function(){'use strict';
var alea=function(n){return typeof aleaNatif==='function'?aleaNatif(n):Math.floor(Math.random()*n)};
function melanger(l){for(var i=l.length-1;i>0;i--){var k=alea(i+1),t=l[i];l[i]=l[k];l[k]=t;}return l;}
function Refus(m){this.refus=m;}
// 'Luffy~serie' : meme nom affiche que 'Luffy~anime', seule la photo change ; la variante n'est dite qu'a la fin
function nu(m){return m.split('~')[0];}
var cle=function(a,b){return a<b?a+'|'+b:b+'|'+a};
function commun(a,b){for(var i=0;i<a.length;i++)if(b.indexOf(a[i])>=0)return true;return false;}
function net(s){return s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');}

function Jeu(){this.joueurs=[];this.themes={};this.noms=[];this.f={};this.joues={};this.phase='salon';this.choisis=[];this.photos={};this.vedettes={};this.motCivil=this.motUC=this.gagnants=this.essai=this.message='';
 this.nUC=1;this.nBlanc=0;this.tour=0;this.parle=0;this.prochain=1;this.auto=true;this.ordre=[];this.candidats=[];this.elimine=null;this.egalite=false;this.unTel=false;this.anec={};this.liens={};this.bilan=null;this.compte=false;this.compteDe=null;this.piece=null;}
var P=Jeu.prototype;
P.ajouterTheme=function(nom,texte,vedette){if(vedette)this.vedettes[nom]=vedette;if(!this.themes[nom]){this.noms.push(nom);this.themes[nom]=[];}this.themes[nom]=this.themes[nom].concat(texte.split(/\r?\n/).map(function(s){return s.trim().split('|')}).filter(function(p){return p.length===2&&p[1]!==''}));};
// familles : 'Categorie|mot|mot|mot...', deux mots de la meme famille font toujours une bonne paire
// un mot nouveau dans sa categorie ne peut pas donner une paire en double : on ne verifie que les mots deja ranges, par leurs groupes
P.familles=function(texte){var m=this,d={},no=0;function range(g,x){var l=g.get(x);if(l)l.push(no);else g.set(x,[no]);}
 texte.split(/\r?\n/).forEach(function(s){var l=s.trim().split('|'),c=l.shift();if(l.length<2)return;var t=m.themes[c],g=d[c];if(!t){m.noms.push(c);t=m.themes[c]=[];}
  if(!g){g=d[c]=new Map();for(var i=0;i<t.length;i++){no++;range(g,t[i][0]);range(g,t[i][1]);}}
  l=Array.from(new Set(l));var vu=l.map(function(x){return g.get(x)}),n=l.length;
  for(var a=0;a<n;a++)for(var b=a+1,x=l[a],u=vu[a];b<n;b++)if(!u||!vu[b]||!commun(u,vu[b]))t.push([x,l[b]]);
  no++;l.forEach(function(x){range(g,x)});});};
P.fiches=function(texte){var f=this.f;texte.split(/\r?\n/).forEach(function(s){var a=s.indexOf('|'),b=s.indexOf('|',a+1);if(a>=0&&b>=0)f['$'+s.slice(0,a)]=[s.slice(a+1,b),s.slice(b+1)];});for(var n in this.vedettes)this.photos[n]=this.fiche(this.vedettes[n],0);};
// anecdotes : 'mot|une|deux' ; liens : 'mot A|mot B|ce qui les relie', montre seulement a la fin
P.anecdotes=function(texte,liens){var a=this.anec={},l=this.liens={};texte.split(/\r?\n/).forEach(function(s){var p=s.trim().split('|');if(p.length>1)a['$'+p[0]]=p.slice(1);});(liens||'').split(/\r?\n/).forEach(function(s){var p=s.trim().split('|');if(p.length===3)l[[p[0],p[1]].sort().join('|')]=p[2];});};
P.fiche=function(mot,k){var f=this.f['$'+mot];return f?f[k]:'';};
P.parJeton=function(t){return t?this.joueurs.find(function(j){return j.jeton===t})||null:null;};
P.par=function(id){return this.joueurs.find(function(j){return j.id===id})||null;};
P.vivants=function(){return this.joueurs.filter(function(j){return j.enJeu&&j.vivant});};
P.enPartie=function(){return this.phase!=='salon'&&this.phase!=='fin';};
P.rejoindre=function(nom){nom=nom.trim().replace(/\s+/g,' ');if(!nom)throw new Refus('Écris ton prénom');if(nom.length>16)nom=nom.slice(0,16).trim();
 if(this.joueurs.some(function(j){return j.nom.toLowerCase()===nom.toLowerCase()}))throw new Refus('Ce prénom est déjà pris');if(this.joueurs.length>=20)throw new Refus('La partie est pleine');
 var t='';for(var i=0;i<32;i++)t+=alea(16).toString(16);this.joueurs.push({id:this.prochain++,pts:0,vote:0,voix:0,jeton:t,nom:nom,role:'',mot:'',avis:'',enJeu:false,vivant:false,vu:false,la:0,et:0});this.regler();return t;};
P.regler=function(){var n=this.joueurs.length;if(this.auto){this.nUC=n<7?1:n<10?2:3;this.nBlanc=n<5?0:1;}};
P.config=function(uc,blanc){if(this.enPartie())return;if(uc<0||blanc<0||uc+blanc<1||uc+blanc>8)throw new Refus('Il faut au moins un infiltré');if(uc!==this.nUC||blanc!==this.nBlanc)this.auto=false;this.nUC=uc;this.nBlanc=blanc;};
// categories : 'Tout' vide le choix, sinon on ajoute ou on enleve
P.categorie=function(th){if(this.enPartie())return;var i=this.choisis.indexOf(th);if(th==='Tout')this.choisis=[];else if(i>=0)this.choisis.splice(i,1);else if(this.noms.indexOf(th)>=0)this.choisis.push(th);if(this.choisis.length===this.noms.length)this.choisis=[];};
// tirage sans tout relire : le score d'une paire (paire jouee x 10000 + mots vus) ne fait que monter, donc chaque categorie garde la liste de ses meilleures paires ;
// une paire qui n'y a plus sa place est jetee quand on tombe dessus, et la categorie n'est relue que quand sa liste est vide
P.compter=function(){if(this.compteDe===this.joues)return;var j=this.compteDe=this.joues,v=this.vus=new Map();this.listes=new Map();Object.keys(j).forEach(function(k){var i=k.indexOf('|'),a=k.slice(0,i),b=k.slice(i+1),n=j[k];v.set(a,(v.get(a)||0)+n);v.set(b,(v.get(b)||0)+n);});};
P.score=function(p,max){var a=this.vus.get(p[0])||0,b=this.vus.get(p[1])||0,s=a+b;return a&&b&&s<=max?s+1e4*(this.joues[cle(p[0],p[1])]||0):s;};
P.restantes=function(t){var p=this.themes[t],r=this.listes.get(t);if(!r||r.de!==p||r.n!==p.length)this.listes.set(t,r={de:p,n:p.length,min:1/0,l:[]});var l=r.l;
 while(l.length&&this.score(l[l.length-1],r.min)!==r.min)l.pop();
 if(!l.length){var min=1/0;for(var i=0;i<p.length;i++){var s=this.score(p[i],min);if(s<min){min=s;l=[];}if(s===min)l.push(p[i]);}r.min=min;r.l=l;}return r;};
// a appeler une fois apres le demarrage, hors de toute requete : la premiere partie part alors aussi vite que les suivantes
P.chauffer=function(){this.compter();this.noms.forEach(this.restantes,this);};
// au hasard dans la liste, en retirant celles qui ne valent plus : toutes les bonnes paires gardent la meme chance
P.tirer=function(r){for(var l=r.l;;){var i=alea(l.length),p=l[i];if(this.score(p,r.min)===r.min)return p;l[i]=l[l.length-1];l.pop();}};
// l'effet de la photo suit la categorie. « Meme nom » ne doit pas se reconnaitre : un personnage garde l'effet de son univers, le reste prend celui de tous les jours
P.effet=function(t,nom){if(!nom)return t;var m=this;return ['Mangas','Disney et Pixar','Contes et dessins animés','Jeux vidéo','Pokémon','Films et séries'].find(function(c){return (m.themes[c]||[]).some(function(p){return p[0]===nom||p[1]===nom})})||'Tous les jours';};
P.lancer=function(){if(this.enPartie())return;this.piece=null;var n=this.joueurs.length,m=this;if(n<3)throw new Refus('Il faut au moins 3 joueurs');if(n-this.nUC-this.nBlanc<=this.nUC+this.nBlanc)throw new Refus("Trop d'infiltrés : il faut plus de civils");
 // jamais une paire deja jouee tant qu'il en reste, et d'abord des mots que personne n'a encore vus ; la categorie est tiree avant la paire, pour que les grosses ne prennent pas toute la place
 var noms=this.choisis.length?this.choisis:this.noms,min=1/0,bons=[];this.compter();
 noms.forEach(function(t){var r=m.restantes(t);if(r.min<min){min=r.min;bons=[];}if(r.l.length&&r.min===min)bons.push([r,t]);});
 var b=bons[alea(bons.length)],p=this.tirer(b[0]),c=alea(2),k=cle(p[0],p[1]);this.joues[k]=(this.joues[k]||0)+1;for(var i=0;i<2;i++)this.vus.set(p[i],(this.vus.get(p[i])||0)+1);this.motCivil=p[c];this.motUC=p[1-c];this.departs=0;this.univers=this.effet(b[1],nu(p[0])===nu(p[1])?nu(p[0]):'');
 melanger(this.joueurs.slice()).forEach(function(j,i){j.enJeu=j.vivant=true;j.vu=false;j.carte=-1;j.vote=j.voix=0;j.role=i<m.nUC?'uc':i<m.nUC+m.nBlanc?'blanc':'civil';j.mot=j.role==='uc'?m.motUC:j.role==='blanc'?'':m.motCivil;});
 this.missions();
 this.gagnants=this.essai=this.message='';this.elimine=null;this.tour=1;this.phase='mot';this.ordonner();};
// missions : jugees seulement sur ce que les telephones ont enregistre (votes, radars) ; jamais pour qui voter, et les memes pour tous les roles
P.missions=function(){var t=melanger(['contre','combien','zero','vert']),m=this;this.bilan=null;this.compte=false;melanger(this.joueurs.slice()).forEach(function(j,i){j.rad={};j.mission=m.unTel?null:{t:t[i%4],c:-1,n:0,ok:null};});};
P.pari=function(j,v){var m=j.mission;if(this.unTel||this.compte||!m||m.c>=0||!this.enPartie()||this.phase==='mot'||!j.enJeu||!j.vivant||j.vote)return;if(m.t==='contre'?v!==j.id&&this.vivants().some(function(x){return x.id===v}):m.t==='combien'&&v>=0&&v<this.vivants().length)m.c=v;};
// le radar : pendant que quelqu'un parle, chacun dit en secret s'il le sent louche (0 a 100)
P.radar=function(j,qui,v){if(this.unTel||this.phase!=='indices'||!j.enJeu||!j.vivant||qui===j.id||this.ordre[this.parle]!==qui||v<0||v>100)return;(j.rad[qui]=j.rad[qui]||{})[this.tour]=v;};
P.juger=function(){if(this.compte||this.unTel)return;this.compte=true;var l=this.joueurs;l.forEach(function(j){var m=j.mission;if(!m||!j.enJeu)return;m.n=j.voix;if(m.t==='contre'){var c=l.find(function(x){return x.id===m.c});m.nom=c?c.nom:'';var z=c&&l.find(function(x){return x.id===c.vote});m.vers=z?z.nom:'';m.ok=!!c&&c.vote===j.id;}else if(m.t==='combien')m.ok=m.c===j.voix;else if(m.t==='zero')m.ok=j.voix===0;});};
P.bilanFinal=function(){if(this.unTel)return;var l=this.joueurs.filter(function(j){return j.enJeu}),moy=function(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null},
 note=function(j,c){var r=j.rad&&j.rad[c.id];return r?moy(Object.keys(r).map(function(k){return r[k]})):null},notes=function(j,inf){return moy(l.filter(function(c){return c!==j&&(c.role!=='civil')===inf}).map(function(c){return note(j,c)}).filter(function(x){return x!==null}))},
 cible=l.find(function(j){return j.role==='uc'})||l.find(function(j){return j.role==='blanc'}),max=0,best=0,ex=false;
 l.forEach(function(j){var i=notes(j,true),c=notes(j,false),s=i===null||j===cible?0:i-(c===null?50:c);if(s>max+.01){max=s;best=j.id;ex=false}else if(max&&Math.abs(s-max)<=.01)ex=true;
  var m=j.mission;if(m&&m.t==='vert')m.ok=!l.some(function(x){var r=x.rad&&x.rad[j.id];return r&&Object.keys(r).some(function(k){return r[k]>=80})});if(m&&m.ok)j.et++;});
 if(ex)best=0;if(best)this.par(best).et++;
 this.bilan={cible:cible?cible.id:0,best:best,flair:!cible?[]:l.filter(function(j){return j!==cible}).map(function(j){var r=j.rad&&j.rad[cible.id]||{},v=note(j,cible),t=Object.keys(r).filter(function(k){return r[k]>=60}).map(Number);return {id:j.id,v:v===null?-1:Math.round(v),t:t.length?Math.min.apply(null,t):0};}).sort(function(a,b){return b.v-a.v}),
  missions:l.filter(function(j){return j.mission}).map(function(j){var m=j.mission;return {id:j.id,t:m.t,c:m.c,n:m.n,nom:m.nom||'',vers:m.vers||'',ok:m.ok};})};};
// ordre de parole : la meme ronde, depart au hasard, jamais Mr. White en premier
P.ordonner=function(){var v=this.vivants(),dep=[];v.forEach(function(j,i){if(j.role!=='blanc')dep.push(i)});var d=dep.length?dep[alea(dep.length)]:0;this.parle=0;this.ordre=v.map(function(j,i){return v[(d+i)%v.length].id});};
P.vu=function(j){if(this.phase!=='mot'||!j.enJeu)return;j.vu=true;if(!(j.carte>=0)){for(var k=0;this.joueurs.some(function(x){return x.enJeu&&x.carte===k});)k++;j.carte=k;if(!j.nom)j.nom='Joueur '+(k+1);}this.verifierVus();};
P.verifierVus=function(){if(this.vivants().every(function(x){return x.vu}))this.phase='indices';};
P.verifierParole=function(){if(this.parle>=this.ordre.length){this.phase='debat';this.joueurs.forEach(function(j){j.avis=''});}};
// chacun dit s'il veut voter ou refaire un tour ; la majorite des vivants decide, personne n'a plus de poids que les autres
P.besoin=function(){return Math.floor(this.vivants().length/2)+1;};
P.avis=function(j,quoi){if(this.phase!=='debat'||!j.enJeu||!j.vivant||quoi!=='vote'&&quoi!=='tour')return;j.avis=j.avis===quoi?'':quoi;this.verifierAvis();};
P.verifierAvis=function(){var v=this.vivants(),n=function(q){return v.filter(function(j){return j.avis===q}).length},b=this.besoin();if(n('vote')>=b)this.ouvrirVote([]);else if(n('tour')>=b||v.every(function(j){return j.avis}))this.encore();};
P.dit=function(j,hote,qui){if(this.phase!=='indices'||this.ordre[this.parle]!==qui||!hote&&(!j||j.id!==qui))return;this.parle++;this.verifierParole();};
P.encore=function(){if(this.phase==='debat'||this.unTel&&this.phase==='vote'){this.ordonner();this.phase='indices';}};
P.arreter=function(){if(this.enPartie())this.salon();};
P.salon=function(){this.phase='salon';this.piece=null;this.joueurs.forEach(function(j){j.enJeu=false;j.role=j.mot='';});this.regler();};
P.ouvrirVote=function(c){if(c.length<2)c=this.vivants().map(function(j){return j.id});this.candidats=c;this.joueurs.forEach(function(j){j.vote=j.voix=0});this.phase='vote';};
P.voter=function(j,cible){if(this.phase!=='vote'||!j.enJeu||!j.vivant)return;if(cible===j.id)throw new Refus('Tu ne peux pas voter pour toi');if(this.candidats.indexOf(cible)<0)return;j.vote=cible;this.verifierVotes();};
P.verifierVotes=function(){if(this.vivants().every(function(x){return x.vote!==0}))this.depouiller();};
P.depouiller=function(){var m=this,max=0,tete=[];this.joueurs.forEach(function(j){j.voix=0});this.vivants().forEach(function(j){var c=m.par(j.vote);if(c)max=Math.max(max,++c.voix);});this.juger();
 this.candidats.forEach(function(id){var c=m.par(id);if(c&&c.voix===max)tete.push(id);});this.egalite=max===0||tete.length!==1;this.elimine=null;this.essai='';
 if(this.egalite){if(tete.length>1&&max>0)this.duel(tete);else{this.message='personne';this.candidats=tete;}}else{this.elimine=this.par(tete[0]);this.elimine.vivant=false;this.message='';}this.phase='verdict';};
// egalite : pile ou face. Deux joueurs (tires au sort s'ils sont plus), l'un des deux choisit son cote, l'autre a le cote qui reste ; le perdant est elimine
P.duel=function(l){var d=melanger(l.slice()).slice(0,2);this.candidats=l;this.message='piece';this.piece={a:d[0],b:d[1],qui:d[alea(2)],n:l.length,choix:'',res:'',perd:0};};
P.duelDe=function(a,b){if(!this.unTel||this.phase!=='vote'||a===b)return;var m=this;if([a,b].some(function(i){var j=m.par(i);return !j||!j.enJeu||!j.vivant}))return;this.essai='';this.egalite=true;this.elimine=null;this.phase='verdict';this.duel([a,b]);};
P.pile=function(j,hote,v){var p=this.piece;if(this.phase!=='verdict'||!p||p.choix||v!=='pile'&&v!=='face'||!hote&&(!j||j.id!==p.qui))return;p.choix=v;p.res=alea(2)?'pile':'face';p.perd=p.res===v?(p.qui===p.a?p.b:p.a):p.qui;};
P.tomber=function(){var p=this.piece;if(this.phase!=='verdict'||!p||!p.res)return;this.piece=null;this.elimine=this.par(p.perd);this.elimine.vivant=false;this.message='';};
// photo d'un joueur : elle arrive en morceaux (une requete ne depasse pas 4 Ko), reste dans la memoire de l'hote et s'efface avec la partie
P.portrait=function(j,i,n,v){if(n===0){j.ph=0;j.img=j.morceaux=null;return;}if(n<1||n>8||i<0||i>=n||!/^[A-Za-z0-9_-]{1,3600}$/.test(v))return;if(i===0)j.morceaux=[];var m=j.morceaux;if(!m||m.length!==i)return;m.push(v);if(i===n-1){j.img=m.join('');j.morceaux=null;j.ph=1+alea(900000000);}};
P.deviner=function(j,mot){if(this.phase!=='blanc'||this.elimine!==j||!mot.trim())return;this.essai=mot.trim().slice(0,40);if(net(this.essai)===net(nu(this.motCivil)))this.finir('blanc');else this.phase='rate';};
P.suite=function(){switch(this.phase){case 'mot':this.phase='indices';break;case 'indices':this.parle++;this.verifierParole();break;case 'vote':this.depouiller();break;
 case 'verdict':if(this.piece)return;if(this.elimine&&this.elimine.role==='blanc')this.phase='blanc';else this.tourSuivant();break;
 case 'blanc':this.essai='';this.tourSuivant();break;case 'rate':this.tourSuivant();break;case 'fin':this.salon();}};
P.tourSuivant=function(){if(!this.verifierFin()){this.tour++;this.ordonner();this.phase='indices';}};
P.verifierFin=function(){var c=0,i=0;this.vivants().forEach(function(j){j.role==='civil'?c++:i++});if(!i)this.finir('civils');else if(c<=1)this.finir('infiltres');else return false;return true;};
P.finir=function(qui){var m=this;this.gagnants=qui;this.phase='fin';this.joueurs.forEach(function(j){if(!j.enJeu)return;if(qui==='civils'&&j.role==='civil')j.pts+=2;if(qui==='infiltres'&&j.role==='uc')j.pts+=10;if(qui==='infiltres'&&j.role==='blanc'||qui==='blanc'&&j===m.elimine)j.pts+=6;});this.bilanFinal();};
// mode "un seul telephone" : l'hote tient le telephone pour tout le monde, on se le passe pour voir son mot
P.mode=function(un){if(this.enPartie())return;this.unTel=un;this.joueurs=[];this.auto=true;this.salon();};
// comme l'original : on choisit d'abord combien on est, les prenoms se tapent en prenant sa carte
P.anonyme=function(){return {id:this.prochain++,pts:0,vote:0,voix:0,jeton:'-',nom:'',role:'',mot:'',avis:'',enJeu:false,vivant:false,vu:false,la:0,et:0,carte:-1};};
P.nombre=function(n){if(!this.unTel||this.enPartie()||n<3||n>20)return;var l=this.joueurs;while(l.length<n)l.push(this.anonyme());while(l.length>n){var i=l.map(function(j){return j.nom}).lastIndexOf('');l.splice(i<0?l.length-1:i,1);}this.regler();var m=Math.floor((n-1)/2);while(this.nUC+this.nBlanc>m)this.nBlanc?this.nBlanc--:this.nUC--;};
P.prendre=function(k,nom){var j=this.courant(),n=this.vivants().length;if(this.phase!=='mot'||!j||j.carte>=0||k<0||k>=n||this.joueurs.some(function(x){return x.enJeu&&x.carte===k}))return;
 if(!j.nom){nom=nom.trim().replace(/\s+/g,' ').slice(0,12).trim();if(!nom)throw new Refus('Choisis un nom');if(this.joueurs.some(function(x){return x.nom.toLowerCase()===nom.toLowerCase()}))throw new Refus('Désolé, ce nom existe déjà…');j.nom=nom;}j.carte=k;};
// a plusieurs telephones aussi : chacun prend une carte sur la table commune, le mot n'est envoye qu'apres
P.choisir=function(j,k){if(this.unTel||this.phase!=='mot'||!j.enJeu||j.carte>=0||k<0||k>=this.vivants().length)return;if(this.joueurs.some(function(x){return x.enJeu&&x.carte===k}))throw new Refus('Trop tard, cette carte est prise !');j.carte=k;};
P.autrePaire=function(){if(!this.unTel||!this.enPartie())return;this.phase='fin';this.lancer();};
P.courant=function(){if(!this.unTel)return null;if(this.phase==='mot')return this.vivants().find(function(j){return !j.vu})||null;return this.phase==='blanc'?this.elimine:null;};
P.eliminer=function(id){if(this.phase!=='vote')return;var j=this.par(id);if(id&&(!j||!j.enJeu||!j.vivant))return;this.essai='';this.egalite=!j;this.elimine=j;this.message=j?'':'personne';if(j)j.vivant=false;this.phase='verdict';};
P.discuter=function(){if(this.phase==='indices'){this.parle=this.ordre.length;this.verifierParole();}};
P.retirer=function(id){var j=this.par(id);if(!j)return;var ph=this.phase,jouait=this.enPartie()&&j.enJeu&&j.vivant,devinait=ph==='blanc'&&this.elimine===j,rang=this.ordre.indexOf(id);if(jouait)this.departs++;var pas=function(x){return x!==id};
 this.joueurs=this.joueurs.filter(function(x){return x!==j});this.ordre=this.ordre.filter(pas);if(rang>=0&&rang<this.parle)this.parle--;this.candidats=this.candidats.filter(pas);this.regler();
 if(this.piece&&(id===this.piece.a||id===this.piece.b)){this.piece=null;this.message='personne';}if(this.elimine===j&&!devinait){this.elimine=null;this.message='personne';}if(devinait){this.elimine=null;this.tourSuivant();return;}
 if(!jouait||ph==='rate'||ph==='blanc'||ph==='verdict')return;if(this.verifierFin())return;if(this.parle===0&&this.ordre.length&&this.par(this.ordre[0]).role==='blanc')this.ordonner();
 if(ph==='mot')this.verifierVus();else if(ph==='indices')this.verifierParole();else if(ph==='debat')this.verifierAvis();else if(ph==='vote'){this.joueurs.forEach(function(x){if(x.vote===id)x.vote=0});if(this.candidats.length<2)this.ouvrirVote(this.candidats);else this.verifierVotes();}};
// ce qu'un telephone a le droit de savoir : son mot a lui, jamais celui des autres avant la fin
P.etat=function(moi,hote,liens,t){var m=this,ph=this.phase,fin=ph==='fin',jm=moi?moi.mot:'',dep=ph==='verdict',mc=fin?this.motCivil:'',mu=fin?this.motUC:'';if(moi)moi.la=t;
 var o={phase:ph,hote:hote,unTel:this.unTel,tour:this.tour,uc:this.nUC,blanc:this.nBlanc,auto:this.auto,choisis:this.choisis,themes:this.noms.map(function(n){return {nom:n,n:m.themes[n].length,photo:m.photos[n]||''}}),besoin:ph==='debat'?this.besoin():0,
  moi:moi?ph==='mot'&&moi.enJeu&&!moi.vu&&!(moi.carte>=0)?{id:moi.id,nom:moi.nom,carte:-1,enJeu:true,vivant:true,vu:false}:{id:moi.id,nom:moi.nom,carte:moi.carte,enJeu:moi.enJeu,vivant:moi.vivant,vu:moi.vu,vote:moi.vote,avis:moi.avis,blanc:moi.role==='blanc',role:fin?moi.role:'',mot:nu(jm),cat:jm?this.univers:'',photo:this.fiche(jm,0),desc:jm.indexOf('~')<0||fin?this.fiche(jm,1):'',anec:moi.mot&&this.anec['$'+moi.mot]||[],mission:!this.unTel&&moi.enJeu&&moi.mission?{t:moi.mission.t,c:moi.mission.c,fait:this.compte}:null}:null,
  joueurs:this.joueurs.map(function(j){return {id:j.id,nom:j.nom,carte:j.carte,pts:j.pts,et:j.et,ph:j.ph||0,enJeu:j.enJeu,vivant:j.vivant,la:m.unTel||t-j.la<8000,avis:ph==='debat'&&j.enJeu&&j.vivant?j.avis:'',ok:ph==='mot'?j.vu:ph==='vote'&&j.vote!==0,voix:dep?j.voix:0,pour:dep?j.vote:0,role:fin||j.enJeu&&!j.vivant?j.role:''}}),
  partis:this.departs||0,reste:this.vivants().filter(function(j){return j.role!=='civil'}).length,parle:this.parle,ordre:this.ordre,candidats:ph==='vote'?this.candidats:[],elimine:this.elimine?this.elimine.id:0,message:this.message,piece:dep&&this.piece?this.piece:null,essai:this.essai,gagnants:fin?this.gagnants:'',
  motCivil:nu(mc),motUC:nu(mu),jumeaux:!!mc&&nu(mc)===nu(mu),photoCivil:this.fiche(mc,0),photoUC:this.fiche(mu,0),descCivil:this.fiche(mc,1),descUC:this.fiche(mu,1)};
 if(fin){o.bilan=this.bilan;o.lien=this.liens[[mc,mu].sort().join('|')]||'';o.anecCivil=this.anec['$'+mc]||[];o.anecUC=this.anec['$'+mu]||[];}
 if(hote)o.liens=liens;return o;};

// ---- QR code correction L, masque 0 : version 3 (53 octets max), ou version 5 (106) pour un reseau Wi-Fi au nom long ----
var N,DON,COR;
function mul(a,b){var r=0;for(;b>0;b>>=1){if(b&1)r^=a;a=a<<1^(a>127?0x11D:0);}return r;}
function reste(d){var g=[1],a=1,i,j;for(i=0;i<COR;i++,a=mul(a,2)){var h=g.map(function(){return 0}).concat(0);for(j=0;j<g.length;j++){h[j]^=g[j];h[j+1]^=mul(g[j],a);}g=h;}
 var w=d.concat(g.slice(1).map(function(){return 0}));for(i=0;i<d.length;i++){var c=w[i];for(j=0;j<g.length;j++)w[i+j]^=mul(g[j],c);}return w.slice(d.length);}
function qr(texte){var b='',i;function bits(v,n){while(n-->0)b+=v>>n&1;}texte=unescape(encodeURIComponent(texte));if(texte.length>106)throw new Error('trop long');var g=texte.length>53;N=g?37:29;DON=g?108:55;COR=g?26:15;bits(4,4);bits(texte.length,8);for(i=0;i<texte.length;i++)bits(texte.charCodeAt(i)&255,8);
 b+='0000'.slice(0,Math.min(4,DON*8-b.length));while(b.length%8)b+='0';for(var p=0xEC;b.length<DON*8;p^=0xEC^0x11)bits(p,8);var d=[];for(i=0;i<DON;i++)d.push(parseInt(b.substr(i*8,8),2));reste(d).forEach(function(x){bits(x,8)});b+='0000000';
 var m=[];for(i=0;i<N;i++){m.push([]);for(var z=0;z<N;z++)m[i].push(0);}
 [[0,0],[0,N-7],[N-7,0]].forEach(function(o){for(var y=-1;y<=7;y++)for(var x=-1;x<=7;x++){var a=o[0]+y,c=o[1]+x;if(a<0||c<0||a>=N||c>=N)continue;var r=Math.max(Math.abs(x-3),Math.abs(y-3));m[a][c]=r===2||r===4?2:3;}});
 for(i=8;i<N-8;i++)m[6][i]=m[i][6]=i%2?2:3;for(var y=-2;y<=2;y++)for(var x=-2;x<=2;x++)m[N-7+y][N-7+x]=Math.max(Math.abs(x),Math.abs(y))===1?2:3;
 var f='111011111000100';for(i=0;i<15;i++){var v=f[i]==='1'?3:2;if(i<6)m[8][i]=v;else if(i===6)m[8][7]=v;else if(i===7)m[8][8]=v;else if(i===8)m[7][8]=v;else m[14-i][8]=v;if(i<7)m[N-1-i][8]=v;else m[8][N-15+i]=v;}m[N-8][8]=3;
 var k=0,haut=true;for(var c=N-1;c>0;c-=2){if(c===6)c--;for(var j=0;j<N;j++){y=haut?N-1-j:j;for(x=c;x>c-2;x--)if(m[y][x]===0)m[y][x]=(b[k++]==='1')!==((x+y)%2===0)?5:4;}haut=!haut;}
 return m.map(function(l){return l.map(function(v){return v&1}).join('')}).join('');}

var jeu=new Jeu(),cacheQR={};
function entier(p,k){return /^[+-]?\d{1,9}$/.test(p[k]||'')?parseInt(p[k],10):0;}
function lire(s){var p={};s.split('&').forEach(function(x){var i=x.indexOf('=');if(i>0)p[x.slice(0,i)]=decodeURIComponent(x.slice(i+1).replace(/\+/g,' '));});return p;}
// une requete /a : renvoie le JSON pour ce telephone
function agir(corps,hote,adresses){var p=lire(corps),erreur='',jeton=p.t||'',a=p.a||'',ph=null,j=jeu.unTel?hote?jeu.courant():null:jeu.parJeton(jeton);
 try{switch(a){case 'rejoindre':if(jeu.unTel)throw new Refus('Cette partie se joue sur un seul téléphone');if(!j){jeton=jeu.rejoindre(p.v||'');if(hote)jeu.hoteJeton=jeton;}break;case 'vu':if(j)jeu.vu(j);break;case 'carte':if(!jeu.unTel){if(j)jeu.choisir(j,entier(p,'v'));break;}if(hote)jeu.prendre(entier(p,'v'),p.nom||'');break;case 'voter':if(j)jeu.voter(j,entier(p,'v'));break;case 'radar':if(j)jeu.radar(j,entier(p,'q'),entier(p,'v'));break;case 'pari':if(j)jeu.pari(j,entier(p,'v'));break;case 'deviner':if(j)jeu.deviner(j,p.v||'');break;case 'portrait':if(j&&!jeu.unTel)jeu.portrait(j,entier(p,'i'),entier(p,'n'),p.v||'');break;case 'voir':if(!jeu.unTel&&(j||hote)){var x=jeu.par(entier(p,'v'));if(x&&x.ph)ph={id:x.id,ph:x.ph,img:x.img};}break;case 'pile':jeu.pile(j,hote,p.v);break;case 'quitter':if(j&&!jeu.unTel)jeu.retirer(j.id);break;case 'dit':jeu.dit(j,hote,entier(p,'v'));break;case 'avis':if(j)jeu.avis(j,p.v);break;case '':break;
  default:if(!hote)throw new Refus("Seul l'hôte peut faire ça");if(p.p!==undefined&&p.p!==jeu.phase)break; // un double appui ne saute pas une etape
   switch(a){case 'config':jeu.config(entier(p,'uc'),entier(p,'blanc'));break;case 'conseil':if(!jeu.enPartie()){jeu.auto=true;jeu.regler();}break;case 'categorie':jeu.categorie(p.v||'');break;case 'lancer':jeu.lancer();break;case 'suite':jeu.suite();break;case 'tombe':jeu.tomber();break;case 'mode':jeu.mode(p.v==='un');break;case 'arreter':jeu.arreter();break;case 'retirer':jeu.retirer(entier(p,'v'));break;
    default:if(jeu.unTel)switch(a){case 'ajouter':jeu.rejoindre(p.v||'');break;case 'eliminer':jeu.eliminer(entier(p,'v'));break;case 'duel':jeu.duelDe(entier(p,'v'),entier(p,'q'));break;case 'discuter':jeu.discuter();break;case 'voteTous':if(jeu.phase==='debat'||jeu.phase==='indices')jeu.ouvrirVote([]);break;case 'encore':jeu.encore();break;case 'nombre':jeu.nombre(entier(p,'v'));break;case 'carte':jeu.prendre(entier(p,'v'),p.nom||'');break;case 'paire':jeu.autrePaire();}}}
 }catch(x){if(!x||!x.refus)throw x;erreur=x.refus;}
 // un seul telephone : l'ecran montre le joueur qui tient le telephone, ou celui qui veut revoir son mot
 if(jeu.unTel){jeton='';j=hote?jeu.courant()||(jeu.enPartie()&&jeu.vivants().find(function(x){return x.id===entier(p,'voir')}))||null:null;}else j=jeu.parJeton(jeton);var liens=hote?adresses.split(',').filter(Boolean).map(function(u){return {url:u,qr:cacheQR[u]||(cacheQR[u]=qr(u))}}):[];
 return JSON.stringify({t:j?jeton:'',erreur:erreur,portrait:ph||undefined,e:jeu.etat(j,hote,liens,Date.now())});}
// le nom que les iPhone proches voient ; vide tant que l'hote n'a pas ouvert de partie a plusieurs telephones
function annonce(){var j=jeu.unTel?null:jeu.parJeton(jeu.hoteJeton);return j?j.nom:'';}
return {Jeu:Jeu,jeu:jeu,annonce:annonce,agir:agir,qr:qr,net:net,melanger:melanger,joues:function(){return Object.keys(jeu.joues).map(function(k){return k+'='+jeu.joues[k]}).join('\n')},dejaJoues:function(s){var j=jeu.joues,n=0;s.split('\n').forEach(function(x){var a=x.split('='),p=a[0].split('|');if(p.length===2)j[cle(p[0],p[1])]=parseInt(a[1],10)||1});
 // plus de parties retenues que de paires dans le stock : on oublie les paires retirees du jeu, la memoire ne peut pas grossir sans fin
 jeu.noms.forEach(function(t){n+=jeu.themes[t].length});if(n&&Object.keys(j).length>n){var g={};jeu.noms.forEach(function(t){jeu.themes[t].forEach(function(p){var k=cle(p[0],p[1]);if(j[k])g[k]=j[k]})});jeu.joues=g;}jeu.compteDe=null;}};
})();
if(typeof module!=='undefined')module.exports=UC;
