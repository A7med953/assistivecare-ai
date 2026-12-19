import{c as d,d as b,g as p,j as e,i as y,P as f,S as k,C as u,I as h,G as g,E as N,B as j}from"./index-BFiwBHGh.js";import{u as E,a as V,b as C,c as w,d as I}from"./device-F9kwpxYd.js";import{U as M}from"./upload-8sSOFGs8.js";/**
 * @license lucide-react v0.453.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P=d("Music",[["path",{d:"M9 18V5l12-2v13",key:"1jmyc2"}],["circle",{cx:"6",cy:"18",r:"3",key:"fqmcym"}],["circle",{cx:"18",cy:"16",r:"3",key:"1hluhg"}]]);/**
 * @license lucide-react v0.453.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=d("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);/**
 * @license lucide-react v0.453.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U=d("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);/**
 * @license lucide-react v0.453.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D=d("Vibrate",[["path",{d:"m2 8 2 2-2 2 2 2-2 2",key:"sv1b1"}],["path",{d:"m22 8-2 2 2 2-2 2 2 2",key:"101i4y"}],["rect",{width:"8",height:"14",x:"8",y:"5",rx:"1",key:"1oyrl4"}]]);function F(){const a=b(),l=p(),i=E(l).data,t=V(l),r=C(l).data,o=w(l),v=I(l);if(!i)return e.jsx(y,{});const n=s=>t.mutate({deviceId:i.deviceId,...s}),c=r==null?void 0:r[0];return e.jsxs(e.Fragment,{children:[e.jsx(f,{title:a.calming.title,sub:a.calming.sub}),e.jsxs("div",{className:"note",style:{background:"var(--blu-l)"},children:[e.jsx(k,{}),e.jsx("b",{children:a.calming.protect})," ",a.calming.protectText]}),e.jsxs("div",{className:"grid gap-4 md:grid-cols-2",children:[e.jsxs(u,{children:[e.jsxs("div",{className:"row",children:[e.jsx(h,{tone:"blu",children:e.jsx(D,{})}),e.jsxs("div",{className:"grow",children:[e.jsx("b",{children:a.calming.vib}),e.jsx("div",{className:"mut",children:a.calming.vibDesc})]}),e.jsx(g,{on:i.vibrationEnabled,label:a.calming.vib,disabled:t.isPending,onChange:s=>n({vibrationEnabled:s})})]}),e.jsx("div",{className:"mut mt-2",children:i.vibrationEnabled?a.calming.on:a.calming.off})]}),e.jsxs(u,{children:[e.jsxs("div",{className:"row",children:[e.jsx(h,{tone:"blu",children:e.jsx(P,{})}),e.jsxs("div",{className:"grow",children:[e.jsx("b",{children:a.calming.audio}),e.jsx("div",{className:"mut",children:a.calming.audioDesc})]}),e.jsx(g,{on:i.audioEnabled,label:a.calming.audio,disabled:t.isPending,onChange:s=>n({audioEnabled:s})})]}),e.jsx("div",{className:"mut mt-2",children:i.audioEnabled?a.calming.on:a.calming.off}),e.jsxs("label",{className:"f mt-2.5",style:i.audioEnabled?void 0:{opacity:.5},children:[a.calming.volume(i.audioVolume??40),e.jsx("input",{type:"range",min:0,max:80,defaultValue:i.audioVolume??40,disabled:!i.audioEnabled,onMouseUp:s=>n({audioVolume:+s.currentTarget.value}),onKeyUp:s=>n({audioVolume:+s.currentTarget.value})})]})]})]}),e.jsxs(u,{children:[e.jsx("div",{className:"h2",children:a.calming.rec}),e.jsx("div",{className:"mut",children:a.calming.recSub}),e.jsxs("label",{className:"upl",children:[e.jsx(M,{}),e.jsx("span",{children:o.isPending?a.calming.uploading:c?`🎵 ${c.title}`:a.calming.upload}),e.jsx("input",{type:"file",accept:"audio/*",hidden:!0,onChange:s=>{var x;const m=(x=s.target.files)==null?void 0:x[0];m&&o.mutate(m),s.target.value=""}})]}),e.jsx(N,{error:o.error}),c&&e.jsxs("div",{className:"row",children:[e.jsxs(j,{sm:!0,variant:"ghost",children:[e.jsx(T,{}),a.calming.preview]}),e.jsxs(j,{sm:!0,variant:"ghost",onClick:()=>v.mutate(c.audioId),children:[e.jsx(U,{}),a.common.remove]})]})]})]})}export{F as default};
