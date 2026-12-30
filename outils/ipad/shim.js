/* Compléments pour Safari 9 (iPad de 2012) : ce que ce navigateur ne connaît pas. */
import "core-js/es/promise";import "core-js/es/symbol";import "core-js/es/array";import "core-js/es/object";
import "core-js/es/string";import "core-js/es/map";import "core-js/es/set";import "core-js/es/number";import "core-js/es/math";import "core-js/es/typed-array";
import "core-js/web/dom-collections";import "core-js/web/url";import "core-js/web/url-search-params";
import "whatwg-fetch/dist/fetch.umd.js";
var P=Element.prototype;
function frag(a){var f=document.createDocumentFragment();for(var i=0;i<a.length;i++)f.appendChild(a[i]&&a[i].nodeType?a[i]:document.createTextNode(String(a[i])));return f}
[P,DocumentFragment.prototype].forEach(function(p){
  if(!p.append)p.append=function(){this.appendChild(frag(arguments))};
  if(!p.prepend)p.prepend=function(){this.insertBefore(frag(arguments),this.firstChild)}});
if(!P.after)P.after=function(){this.parentNode&&this.parentNode.insertBefore(frag(arguments),this.nextSibling)};
if(!P.before)P.before=function(){this.parentNode&&this.parentNode.insertBefore(frag(arguments),this)};
if(!P.remove)P.remove=function(){this.parentNode&&this.parentNode.removeChild(this)};
if(!P.replaceWith)P.replaceWith=function(){this.parentNode&&this.parentNode.replaceChild(frag(arguments),this)};
if(!P.matches)P.matches=P.webkitMatchesSelector;
if(!P.closest)P.closest=function(s){var e=this;while(e&&e.nodeType===1){if(e.matches(s))return e;e=e.parentNode}return null};
if(!P.scrollTo)P.scrollTo=function(o,y){if(typeof o==="object"){if(o.top!=null)this.scrollTop=o.top;if(o.left!=null)this.scrollLeft=o.left}else{this.scrollLeft=o;this.scrollTop=y}};
/* <x-button> remplace <button> : Safari 9 ne sait pas disposer le contenu d'un vrai bouton */
Object.defineProperty(HTMLElement.prototype,"disabled",{configurable:true,get:function(){return this.hasAttribute("disabled")},set:function(v){v?this.setAttribute("disabled",""):this.removeAttribute("disabled")}});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("x-button[disabled]");if(b){e.stopPropagation();e.preventDefault()}},true);
/* <details> : inconnu avant Safari 6, incomplet ensuite ; on laisse le navigateur faire s'il sait */
/* play() ne renvoie pas de promesse avant iOS 10 */
var play=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){var r=play.apply(this,arguments);return r&&r.then?r:Promise.resolve()};
if(!window.AbortController)window.AbortController=function(){this.signal=undefined;this.abort=function(){}};
/* Dates en français et calendrier Umm al-Qura (Safari 9 n'a pas Intl) */
var J=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."],
 M=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],
 MC=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."],
 H=__HMOIS__,U=__UQ__,U0=__UQ0__; // U : premier jour (n° de jour UTC) de chaque mois hégirien, à partir de Mouharram U0
function pad(n){return(n<10?"0":"")+n}
function hij(d){var n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),i=U.length-1;while(i>=0&&U[i]>n)i--;
  if(i<0||i===U.length-1)throw new RangeError("date");return{d:n-U[i]+1,m:i%12+1,y:U0+Math.floor(i/12)}}
function DTF(loc,o){this.h=/islamic/.test(loc||"");this.o=o||{}}
DTF.prototype.formatToParts=function(d){d=d==null?new Date():new Date(+d);var o=this.o,x=this.h?hij(d):{d:d.getDate(),m:d.getMonth()+1,y:d.getFullYear()},p=[];
  function add(t,v){p.push({type:t,value:String(v)})}
  function sep(s){if(p.length)add("literal",s)}
  if(!o.weekday&&!o.day&&!o.month&&!o.year&&!o.hour&&!o.minute)o={day:"2-digit",month:"2-digit",year:"numeric"};
  var num=o.month==="numeric"||o.month==="2-digit",s=num?"/":" ";
  if(o.weekday)add("weekday",o.weekday==="narrow"?J[d.getDay()].charAt(0).toUpperCase():(o.weekday==="short"?JC:J)[d.getDay()]);
  if(o.day){sep(" ");add("day",o.day==="2-digit"||num&&!this.h?pad(x.d):x.d)}
  if(o.month){if(p.length)add("literal",o.day?s:" ");add("month",num?(this.h&&o.month==="numeric"?x.m:pad(x.m)):this.h?H[x.m-1]:(o.month==="short"?MC:M)[x.m-1])}
  if(o.year){if(p.length)add("literal",s);add("year",x.y);if(this.h){add("literal"," ");add("era","AH")}}
  if(o.hour){if(p.length)add("literal",o.month==="long"?" à ":" ");add("hour",pad(d.getHours()));add("literal",":");add("minute",pad(d.getMinutes()))}
  return p};
DTF.prototype.format=function(d){return this.formatToParts(d).map(function(x){return x.value}).join("")};
window.Intl={DateTimeFormat:DTF};
Date.prototype.toLocaleString=function(l,o){return new DTF(l,o||{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(this)};
Date.prototype.toLocaleDateString=function(l,o){return new DTF(l,o).format(this)};
Number.prototype.toLocaleString=function(){var s=String(+this).split(".");s[0]=s[0].replace(/\B(?=(\d{3})+$)/g,"\u202f");return s.join(",")};
/* accents : normalize() n'existe pas avant Safari 10 */
var NF=__NFD__;
if(!String.prototype.normalize)String.prototype.normalize=function(f){return f&&f.charAt(f.length-1)==="D"?this.replace(/[\u00c0-\u024f\u1e00-\u1eff]/g,function(c){return NF[c]||c}):String(this)};
/* SVG : enfants, classes et contenu */
var SV=window.SVGElement&&SVGElement.prototype,t=document.createElementNS("http://www.w3.org/2000/svg","g");
if(SV){
  if(!t.children)Object.defineProperty(SV,"children",{configurable:true,get:function(){return[].filter.call(this.childNodes,function(n){return n.nodeType===1})}});
  if(!t.classList)Object.defineProperty(SV,"classList",{configurable:true,get:function(){var e=this,g=function(){return(e.getAttribute("class")||"").split(/\s+/).filter(Boolean)},s=function(a){e.setAttribute("class",a.join(" "))};
    return{contains:function(c){return g().indexOf(c)>=0},add:function(c){var a=g();if(a.indexOf(c)<0){a.push(c);s(a)}},remove:function(c){s(g().filter(function(x){return x!==c}))},
      toggle:function(c,f){var on=f===undefined?!this.contains(c):!!f;on?this.add(c):this.remove(c);return on}}}});
  if(!("innerHTML" in t))Object.defineProperty(SV,"innerHTML",{configurable:true,get:function(){return""},set:function(h){while(this.firstChild)this.removeChild(this.firstChild);
    var d=document.createElement("div");d.innerHTML="<svg xmlns='http://www.w3.org/2000/svg'>"+h+"</svg>";var s=d.firstChild;while(s.firstChild)this.appendChild(s.firstChild)}});
}
