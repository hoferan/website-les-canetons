const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./dist-C12i1rVE.js","./rolldown-runtime-sJBDdmOt.js","./iframe-a10lo-2J.js","./preload-helper-2GovK0wV.js","./chunk-7PIQR4A3-DUuI6D6u.js","./chunk-IMSF75WX-CjLAjAi6.js","./iframe-diwRninb.css","./react-dom-gfCzIgR2.js","./toaster-DVG6kS2A.js","./jsx-runtime-MKhVqBIO.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./preload-helper-2GovK0wV.js";import{f as r}from"./iframe-a10lo-2J.js";import{t as i}from"./jsx-runtime-MKhVqBIO.js";import{n as a,t as o}from"./createLucideIcon-I8nzdMlj.js";import{n as s,r as c,t as l}from"./levels-aN9hh-94.js";import{t as u}from"./button-CaXEpzWX.js";import{n as d,t as ee}from"./x-DBQ3it6j.js";import{n as f,t as p}from"./cn-DSiOH2oD.js";import{t as m}from"./primitives-CBtV0E69.js";import{t as h}from"./icon-button-CVnqkP_z.js";var g,_;function v(){return(v=e((()=>{a(),g=[[`path`,{d:`M9 14 4 9l5-5`,key:`102s5s`}],[`path`,{d:`M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11`,key:`f3b9sd`}]],_=o(`undo-2`,g)})))()}function y(e,t){return e===`warning`||e===`error`?null:t?1e4:5e3}function b(e){return document.addEventListener(`visibilitychange`,e),()=>document.removeEventListener(`visibilitychange`,e)}function x(e,t,n,r){let i=(0,C.useRef)(0),a=(0,C.useRef)(r);a.current=r,(0,C.useEffect)(()=>{if(e===null||t)return;let r=performance.now(),o=requestAnimationFrame(function t(){let s=performance.now();i.current+=Math.max(0,s-r),r=s;let c=Math.max(0,1-i.current/e);n.current&&(n.current.style.height=`${c*100}%`),c===0?a.current():o=requestAnimationFrame(t)});return()=>cancelAnimationFrame(o)},[e,t,n])}function S({level:e,message:t,action:n,onClose:r,closeLabel:i,frozenAt:a}){let{fill:o,tint:c}=l[e],d=y(e,n),f=(0,C.useSyncExternalStore)(b,T,()=>!1),[m,g]=(0,C.useState)(!1),[_,v]=(0,C.useState)(!1),S=(0,C.useRef)(null);x(a===void 0?d:null,m||_||f,S,r);let E=n?.icon;return(0,w.jsxs)(`div`,{"data-toast-level":e,onPointerEnter:()=>g(!0),onPointerLeave:()=>g(!1),onFocus:()=>v(!0),onBlur:e=>{e.currentTarget.contains(e.relatedTarget)||v(!1)},className:`grid min-h-18 w-full animate-toast-in min-[601px]:w-(--width) grid-cols-[3.875rem_1fr_auto] items-center gap-3 overflow-hidden rounded-lg border-3 border-ink bg-panel pr-2 font-sans text-base text-ink shadow-overlay`,children:[(0,w.jsxs)(`span`,{className:p(`relative grid self-stretch place-items-center border-r-3 border-ink`,d===null?o:c),children:[d===null?null:(0,w.jsx)(`span`,{ref:S,"data-toast-clock":``,className:p(`absolute inset-x-0 bottom-0`,o),style:{height:`${(a??1)*100}%`}}),(0,w.jsx)(s,{level:e,size:`lg`})]}),(0,w.jsx)(`p`,{className:`py-3 font-bold`,children:t}),(0,w.jsxs)(`div`,{className:`flex items-center gap-1`,children:[n?(0,w.jsxs)(u,{type:`button`,variant:`primary`,size:`sm`,"data-toast-action":``,onClick:()=>{n.onClick(),r()},children:[E?(0,w.jsx)(E,{"aria-hidden":`true`}):null,n.label]}):null,(0,w.jsx)(h,{type:`button`,variant:`quiet`,icon:ee,label:i,onClick:r})]})]})}var C,w,T;function E(){return(E=e((()=>{d(),C=r(),f(),c(),m(),w=i(),T=()=>document.visibilityState===`hidden`,S.__docgenInfo={description:`The card itself, which \`raiseToast\` hands to sonner and a story renders as is.

It sets its own width: sonner sizes only the toasts it styles, and leaves a
custom one as wide as its text. Up to 600px sonner stretches every toast
across the screen, and the card fills it.`,methods:[],displayName:`ToastCard`,props:{level:{required:!0,tsType:{name:`union`,raw:`"success" | "info" | "warning" | "error"`,elements:[{name:`literal`,value:`"success"`},{name:`literal`,value:`"info"`},{name:`literal`,value:`"warning"`},{name:`literal`,value:`"error"`}]},description:``},message:{required:!0,tsType:{name:`string`},description:``},action:{required:!1,tsType:{name:`signature`,type:`object`,raw:`{ label: string; onClick: () => void; icon?: LucideIcon }`,signature:{properties:[{key:`label`,value:{name:`string`,required:!0}},{key:`onClick`,value:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}},required:!0}},{key:`icon`,value:{name:`LucideIcon`,required:!1}}]}},description:``},onClose:{required:!0,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:``},closeLabel:{required:!0,tsType:{name:`string`},description:`The close button's accessible name, in the page's language.`},frozenAt:{required:!1,tsType:{name:`number`},description:`For a story or a catalogue only: the share of the time left, drawn and
never run, so a screenshot shows the column part-empty.`}}}})))()}function D(){for(let e of L)e()}function O(){return F??=Promise.all([n(()=>import(`./dist-C12i1rVE.js`).then(e=>(e.r(),e.n)),__vite__mapDeps([0,1,2,3,4,5,6,7]),import.meta.url),n(()=>import(`./toaster-DVG6kS2A.js`),__vite__mapDeps([8,1,9,0,2,3,4,5,6,7]),import.meta.url)]).then(([e,t])=>(N=e,P=t.Toaster,D(),e)),F}function te(e){N?e(N):O().then(e)}function ne(){I||(I=!0,D())}function k(){let e=(0,j.useSyncExternalStore)(e=>(L.add(e),()=>L.delete(e)),()=>I?P:void 0,()=>void 0);return e?(0,M.jsx)(e,{}):null}function A(e,t,{id:n,action:r,closeLabel:i}){let a=++R,o=n??`toast-${a}`;return ne(),te(({toast:n})=>n.custom(()=>(0,M.jsx)(S,{level:e,message:t,action:r,closeLabel:i,onClose:()=>n.dismiss(o)},a),{id:o,duration:1/0})),o}var j,M,N,P,F,I,L,R;function z(){return(z=e((()=>{j=r(),E(),M=i(),t(),I=!1,L=new Set,R=0,k.__docgenInfo={description:`Where the toasts stack, rendered once by the app. It draws nothing until the
first toast. Sonner replays the toasts raised before its stack subscribed,
so a toast raised while it loads is not lost.`,methods:[],displayName:`ToastOutlet`}})))()}var B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{v(),m(),z(),E(),B=i(),{expect:V,userEvent:H,waitFor:U,within:W}=__STORYBOOK_MODULE_TEST__,G={title:`Composites/Toast`,component:S,args:{level:`success`,message:`Texte enregistré.`,closeLabel:`Fermer`,frozenAt:.6,onClose:()=>void 0},decorators:[e=>(0,B.jsx)(`div`,{className:`max-w-[380px] [--width:380px]`,children:(0,B.jsx)(e,{})})],parameters:{docs:{description:{component:`The toast card of ADR 0042. The column says the level and empties from the
top as the time runs: 5 s with no action, 10 s with one. A warning and an
error stay until closed, with a full column. The clock pauses on hover, on
keyboard focus and in a hidden tab.

The cards here are frozen (\`frozenAt\`). The app raises real ones through its
\`notify\`, which passes the translated \`closeLabel\`.`}}}},K={},q={args:{level:`info`,message:`Page rechargée.`}},J={args:{level:`warning`,message:`Le texte allemand manque.`}},Y={name:`Error`,args:{level:`error`,message:`L’enregistrement a échoué.`}},X={args:{message:`Réponse modifiée.`,action:{label:`Annuler`,icon:_,onClick:()=>void 0},frozenAt:.8}},Z={render:()=>(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(u,{variant:`secondary`,onClick:()=>A(`warning`,`Le texte allemand manque.`,{id:`story`,closeLabel:`Fermer`}),children:`Lever un avertissement`}),(0,B.jsx)(k,{})]}),play:async({canvas:e,canvasElement:t})=>{await H.click(e.getByRole(`button`,{name:`Lever un avertissement`}));let n=W(t.ownerDocument.body),r=(await n.findByText(`Le texte allemand manque.`)).closest(`[data-sonner-toast]`);await H.click(W(r).getByRole(`button`,{name:`Fermer`})),await U(()=>V(n.queryByText(`Le texte allemand manque.`)).toBeNull())}},Q=[`Success`,`Info`,`Warning`,`Failure`,`WithAction`,`Raised`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: {
    level: "info",
    message: "Page rechargée."
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    level: "warning",
    message: "Le texte allemand manque."
  }
}`,...J.parameters?.docs?.source},description:{story:`Stays until closed: no clock, a full column.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: "Error",
  args: {
    level: "error",
    message: "L’enregistrement a échoué."
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    message: "Réponse modifiée.",
    action: {
      label: "Annuler",
      icon: Undo2,
      onClick: () => undefined
    },
    frozenAt: 0.8
  }
}`,...X.parameters?.docs?.source},description:{story:`With an action, the clock runs 10 s.`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  render: () => <>
      <Button variant="secondary" onClick={() => raiseToast("warning", "Le texte allemand manque.", {
      id: "story",
      closeLabel: "Fermer"
    })}>
        Lever un avertissement
      </Button>
      <ToastOutlet />
    </>,
  play: async ({
    canvas,
    canvasElement
  }) => {
    await userEvent.click(canvas.getByRole("button", {
      name: "Lever un avertissement"
    }));
    const page = within(canvasElement.ownerDocument.body);
    const message = await page.findByText("Le texte allemand manque.");
    const toast = message.closest<HTMLElement>("[data-sonner-toast]")!;
    await userEvent.click(within(toast).getByRole("button", {
      name: "Fermer"
    }));
    // Sonner removes it once its exit animation has run.
    await waitFor(() => expect(page.queryByText("Le texte allemand manque.")).toBeNull());
  }
}`,...Z.parameters?.docs?.source},description:{story:"A real toast in the stack, raised the way the app's `notify` does.",...Z.parameters?.docs?.description}}}})))()}$();export{Y as Failure,q as Info,Z as Raised,K as Success,J as Warning,X as WithAction,Q as __namedExportsOrder,G as default};