import{c as l,d,e as m,f as h,Q as x,a4 as g,j as s,A as j,C as v,B as o,p as u}from"./index-BFiwBHGh.js";import{R as y}from"./shared-BiLBCRTC.js";/**
 * @license lucide-react v0.453.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=l("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);/**
 * @license lucide-react v0.453.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=l("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);function f(){const c=d(),n=m(e=>e.lang),i=h(),r=x(),t=new Date().toLocaleDateString(g(n),{month:"long"});return s.jsx(j,{q:r,children:e=>s.jsx("div",{className:"grid gap-4 md:grid-cols-2 lg:grid-cols-3",children:e.map(a=>s.jsxs(v,{className:"col",children:[s.jsxs("div",{className:"row",children:[s.jsx("div",{className:"av",children:a.fullName[0]}),s.jsxs("div",{className:"grow",children:[s.jsx("b",{children:a.fullName}),s.jsxs("div",{className:"mut",children:[c.doctor.monthly," — ",t]})]}),s.jsx(y,{r:a.risk})]}),s.jsxs("div",{className:"row",children:[s.jsxs(o,{sm:!0,variant:"ghost",className:"grow",onClick:()=>i(u.doctor.patient(a.childId)),children:[s.jsx(N,{}),c.doctor.view]}),s.jsxs(o,{sm:!0,className:"grow",onClick:()=>window.print(),children:[s.jsx(p,{}),"PDF"]})]})]},a.childId))})})}export{f as default};
