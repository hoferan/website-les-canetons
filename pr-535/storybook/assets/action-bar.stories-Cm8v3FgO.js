const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./action-menu-BvsxJaTM.js","./rolldown-runtime-sJBDdmOt.js","./iframe-a10lo-2J.js","./preload-helper-2GovK0wV.js","./chunk-7PIQR4A3-DUuI6D6u.js","./chunk-IMSF75WX-CjLAjAi6.js","./iframe-diwRninb.css","./jsx-runtime-MKhVqBIO.js","./dropdown-menu-Bd_lBs3u.js","./cn-DSiOH2oD.js","./dist-BRUWL2xP.js","./dist-UDhxFtt7.js","./react-dom-gfCzIgR2.js","./dist-Mp3WXyMz.js","./dist-D4L4toNQ.js","./dist-DB9kG4mA.js","./dropdown-menu-odon5V2w.js"])))=>i.map(i=>d[i]);
import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{n,t as r}from"./preload-helper-2GovK0wV.js";import{f as i}from"./iframe-a10lo-2J.js";import{t as a}from"./react-dom-gfCzIgR2.js";import{t as o}from"./jsx-runtime-MKhVqBIO.js";import{n as s,t as c}from"./createLucideIcon-I8nzdMlj.js";import{i as l,n as u,r as d,t as f}from"./arrow-up-6Wch35OV.js";import{n as p,t as ee}from"./arrow-right-CdNH7erP.js";import{n as m,t as h}from"./copy-Bw7RkmJ9.js";import{n as g,t as _}from"./pencil-BaxveTJp.js";import{n as v,t as y}from"./trash-2-VsTIYQM_.js";import{n as te,t as b}from"./cn-DSiOH2oD.js";var x,ne;function re(){return(re=t((()=>{s(),x=[[`path`,{d:`m12 19-7-7 7-7`,key:`1l729n`}],[`path`,{d:`M19 12H5`,key:`x3x0zl`}]],ne=c(`arrow-left`,x)})))()}var ie,ae;function oe(){return(oe=t((()=>{s(),ie=[[`circle`,{cx:`12`,cy:`12`,r:`1`,key:`41hilf`}],[`circle`,{cx:`19`,cy:`12`,r:`1`,key:`1wjl8i`}],[`circle`,{cx:`5`,cy:`12`,r:`1`,key:`1pcz8c`}]],ae=c(`ellipsis`,ie)})))()}function se(){return me??=r(()=>import(`./action-menu-BvsxJaTM.js`).then(e=>{pe=e.ActionMenu;for(let e of E)e()}),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]),import.meta.url),me}function ce(e){return E.add(e),se(),()=>E.delete(e)}function S({children:e,stacked:t}){let n=w.useRef(new Set),r=w.useRef(new WeakMap),[i,a]=w.useState({fitsAll:!1,stacked:!1,measuring:!0}),o=w.useCallback(()=>{a(e=>e.measuring?e:{...e,measuring:!0})},[]),s=w.useMemo(()=>typeof ResizeObserver>`u`?null:new ResizeObserver(e=>{e.some(e=>{let t=e.target,n=t.clientWidth,i=r.current.get(t);return r.current.set(t,n),i!==void 0&&i!==n})&&(0,fe.flushSync)(o)}),[o]);w.useEffect(()=>()=>s?.disconnect(),[s]),w.useEffect(()=>{let e=!0;return document.fonts?.ready.then(()=>{e&&o()}),()=>{e=!1}},[o]);let c=w.useCallback(e=>(n.current.add(e),s?.observe(e),o(),()=>{n.current.delete(e),s?.unobserve(e),o()}),[s,o]);w.useLayoutEffect(()=>{if(!i.measuring)return;let e=[...n.current],t=e.every(e=>e.scrollWidth<=e.clientWidth+1),r=e.map(e=>e.getBoundingClientRect()).sort((e,t)=>e.top-t.top),o=r.length>1&&r.every((e,t)=>t===0||e.top>=(r[t-1]?.bottom??0)-1);a({fitsAll:t,stacked:o,measuring:!1})},[i.measuring]);let l=w.useMemo(()=>({fitsAll:i.fitsAll,stacked:t??i.stacked,measuring:i.measuring,register:c,remeasure:o}),[i,t,c,o]);return(0,T.jsx)(k.Provider,{value:l,children:e})}function le(){if(j||typeof document>`u`)return;j=!0,document.addEventListener(`keydown`,e=>{e.metaKey||e.ctrlKey||e.altKey||(A=!0)},!0);let e=()=>{A=!1};document.addEventListener(`pointerdown`,e,!0),document.addEventListener(`mousedown`,e,!0)}function ue(e){if(A)return!0;try{return e.matches(`:focus-visible`)}catch{return!1}}function de(e,t){return e===`before`?t?f:ne:t?d:ee}function C({look:e,label:t,actions:n,main:r,className:i}){let a=w.useContext(k),o=w.useRef(null),s=w.useRef(new Map),[c,l]=w.useState(null),[u,d]=w.useState(null),[f,p]=w.useState(null),ee=w.useSyncExternalStore(ce,D,D),m=w.useRef(null);w.useEffect(le,[]);let h=a?.register;w.useLayoutEffect(()=>{if(h&&o.current)return h(o.current)},[h]);let g=n.map(e=>e.word??``).join(`\0`),_=a?.remeasure,v=w.useRef(g);w.useLayoutEffect(()=>{g!==v.current&&(v.current=g,_?.())},[g,_]);let y=n.map(e=>e.id),te=c!==null&&y.includes(c)?c:r??y[0],x=e===`strip`&&a!==null&&(a.measuring||a.fitsAll),ne=f??u??r??null,re=a?.stacked??!1;function ie(e){let t=y.findIndex(t=>s.current.get(t)===e.target);if(t<0)return;let n={ArrowRight:t+1,ArrowLeft:t-1,Home:0,End:y.length-1}[e.key];if(n===void 0||n<0||n>=y.length)return;let r=y[n];r!==void 0&&(e.preventDefault(),s.current.get(r)?.focus())}return(0,T.jsx)(`div`,{ref:o,role:`toolbar`,"aria-label":t,"data-action-bar":e,onKeyDown:ie,onPointerLeave:()=>d(null),className:b(`overflow-hidden`,ge[e],e===`chip`&&`shadow-raised-sm`,i),children:n.map((t,n)=>{let i=t.word!==void 0,a=i&&(x||t.id===ne),o=t.move?de(t.move,re):t.icon??ae,c=(0,T.jsxs)(`button`,{type:`button`,ref:e=>{if(e)s.current.set(t.id,e),m.current===t.id&&(m.current=null,e!==document.activeElement&&e.focus());else{let e=s.current.get(t.id);e&&e===document.activeElement&&(m.current=t.id),s.current.delete(t.id)}},tabIndex:t.id===te?0:-1,"aria-label":t.label,"aria-disabled":t.disabled||void 0,"data-action":t.id,"data-move":t.move,"data-main":t.id===r||void 0,"data-open":a||void 0,"data-focused":t.id===f||void 0,onFocus:e=>{l(t.id),p(ue(e.currentTarget)?t.id:null)},onBlur:()=>p(null),onPointerEnter:e=>{e.pointerType===`mouse`&&i&&!t.disabled&&d(t.id)},onPointerLeave:e=>e.currentTarget.removeAttribute(`data-blocked`),onClick:t.menu?void 0:e=>{t.disabled||e.currentTarget.hasAttribute(`data-blocked`)||t.onSelect?.(e)},className:b(`relative flex h-full min-w-0 cursor-pointer items-center justify-center gap-1.5 text-sm font-extrabold whitespace-nowrap text-content outline-none`,`transition-[flex-basis,flex-grow,background-color] duration-200`,n>0&&_e[e],x&&i?`flex-[1_0_auto] px-2`:a?ye[e]:b(ve[e],`px-0`),a&&e!==`chip`&&(t.flag||e===`strip`&&t.id===r)&&`justify-start pl-4`,t.disabled?`cursor-default`:be[e],`data-[focused]:bg-content data-[focused]:text-action-accent`),children:[t.flag?(0,T.jsx)(`span`,{"aria-hidden":`true`,"data-flag":``,className:b(`pointer-events-none absolute`,e===`chip`?`top-[3px] left-[3px]`:`top-0 left-0`,a?`size-3.5`:`size-3`),style:{background:he}}):null,(0,T.jsx)(o,{"aria-hidden":`true`,className:b(`size-5 shrink-0`,t.disabled&&`opacity-30`)}),a?(0,T.jsx)(`span`,{"data-word":``,className:b(`truncate`,t.disabled&&`opacity-30`,e===`chip`&&`max-sm:hidden`),children:t.word}):null]});return!t.menu||!ee?(0,T.jsx)(w.Fragment,{children:c},t.id):(0,T.jsx)(ee,{items:t.menu,children:c},t.id)})})}var w,fe,T,pe,me,E,D,O,k,he,ge,_e,ve,ye,be,A,j;function xe(){return(xe=t((()=>{w=e(i(),1),fe=a(),l(),re(),p(),u(),oe(),te(),T=o(),n(),E=new Set,D=()=>pe,O=`pt-[calc(2.875rem+1.125rem)]`,k=w.createContext(null),he=`linear-gradient(135deg, var(--color-mark) 0 calc(50% - 1.5px), var(--color-content) calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px))`,ge={chip:`relative inline-flex h-11 rounded-md bg-action-accent after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border-3 after:border-ink`,strip:`absolute inset-x-0 top-0 flex h-[2.875rem] rounded-t-[calc(var(--radius-surface)-3px)] border-b-3 border-dashed border-ink bg-action-accent`,row:`inline-flex h-10 rounded-md border-2 border-ink bg-white`},_e={chip:`border-l-3 border-solid border-ink`,strip:`border-l-3 border-solid border-ink`,row:`border-l-2 border-solid border-ink`},ve={chip:`flex-[0_0_2.5rem] pointer-fine:flex-[0_0_2rem]`,strip:`flex-[0_0_2.5rem] pointer-fine:flex-[0_0_2rem]`,row:`flex-[0_0_2.5rem]`},ye={chip:`flex-none px-[15px]`,strip:`flex-[1_1_auto] px-2`,row:`flex-none px-3`},be={chip:`hover:bg-action-accent-hover`,strip:`hover:bg-action-accent-hover`,row:`hover:bg-ground`},A=!1,j=!1,S.__docgenInfo={description:`Wraps a list whose items each wear a bar, and decides for all of them at
once, from the widest, whether every word fits. If they do, nothing folds
and nothing needs hover. If one does not, every bar keeps only its main
action's word and opens another segment on hover or keyboard focus.

It measures with the real font, so again once the fonts have loaded, and
again whenever a bar changes width or its words change. It also finds out
whether the list is stacked (no two bars side by side), which turns the move
arrows to ↑ ↓. \`stacked\` forces that instead.

It renders no element of its own.`,methods:[],displayName:`ActionBarList`,props:{children:{required:!0,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:``},stacked:{required:!1,tsType:{name:`boolean`},description:``}}},C.__docgenInfo={description:`A row of segments in one frame. The main action shows its word at rest; the
others show their icon, and their word while hovered with a fine pointer or
focused from the keyboard, when the main action folds to its icon. Keyboard
focus wins over hover. Inside an {@link ActionBarList} whose words all fit,
every segment shows its word and nothing folds.

It is a \`toolbar\` with one Tab stop, the main action's at first, and the
arrow keys, Home and End move along it. The focused segment inverts, ink
with yellow text, so no focus ring has to escape the clipped frame.`,methods:[],displayName:`ActionBar`,props:{look:{required:!0,tsType:{name:`union`,raw:`"chip" | "strip" | "row"`,elements:[{name:`literal`,value:`"chip"`},{name:`literal`,value:`"strip"`},{name:`literal`,value:`"row"`}]},description:``},label:{required:!0,tsType:{name:`string`},description:`The toolbar's accessible name: what the bar acts on.`},actions:{required:!0,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  /** The slot's key. A screen that moves focus itself finds it as \`data-action\`. */
  id: string;
  /** The accessible name. It must say everything the icon, the word and a flag say. */
  label: string;
  /** The visible word. A segment without one (the ⋯) never opens. */
  word?: string;
  icon?: LucideIcon;
  /**
   * A move arrow. Its icon follows the list: ← → side by side, ↑ ↓ stacked.
   * \`icon\` is then ignored.
   */
  move?: "before" | "after";
  /**
   * Called on a click, a tap, Enter or Space. A click from the keyboard has
   * \`event.detail === 0\`, which is how a caller tells the two apart.
   */
  onSelect?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /**
   * Dimmed and \`aria-disabled\`, never removed and never \`disabled\`: the slot
   * stays where it is on every item, and the keyboard can still reach it.
   */
  disabled?: boolean;
  /**
   * The corner flag: a cyan triangle with an ink diagonal in the segment's top
   * left corner. It means nothing on its own; the label must say it.
   */
  flag?: boolean;
  /** Turns the segment into the trigger of a menu with these items. */
  menu?: ActionBarMenuItem[];
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0},description:"The slot's key. A screen that moves focus itself finds it as `data-action`."},{key:`label`,value:{name:`string`,required:!0},description:`The accessible name. It must say everything the icon, the word and a flag say.`},{key:`word`,value:{name:`string`,required:!1},description:`The visible word. A segment without one (the ⋯) never opens.`},{key:`icon`,value:{name:`LucideIcon`,required:!1}},{key:`move`,value:{name:`union`,raw:`"before" | "after"`,elements:[{name:`literal`,value:`"before"`},{name:`literal`,value:`"after"`}],required:!1},description:"A move arrow. Its icon follows the list: ← → side by side, ↑ ↓ stacked.\n`icon` is then ignored."},{key:`onSelect`,value:{name:`signature`,type:`function`,raw:`(event: React.MouseEvent<HTMLButtonElement>) => void`,signature:{arguments:[{type:{name:`ReactMouseEvent`,raw:`React.MouseEvent<HTMLButtonElement>`,elements:[{name:`HTMLButtonElement`}]},name:`event`}],return:{name:`void`}},required:!1},description:"Called on a click, a tap, Enter or Space. A click from the keyboard has\n`event.detail === 0`, which is how a caller tells the two apart."},{key:`disabled`,value:{name:`boolean`,required:!1},description:"Dimmed and `aria-disabled`, never removed and never `disabled`: the slot\nstays where it is on every item, and the keyboard can still reach it."},{key:`flag`,value:{name:`boolean`,required:!1},description:`The corner flag: a cyan triangle with an ink diagonal in the segment's top
left corner. It means nothing on its own; the label must say it.`},{key:`menu`,value:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  id: string;
  label: string;
  icon?: LucideIcon;
  onSelect: () => void;
  /** Red, and set apart from the items above it by a rule. */
  destructive?: boolean;
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0}},{key:`label`,value:{name:`string`,required:!0}},{key:`icon`,value:{name:`LucideIcon`,required:!1}},{key:`onSelect`,value:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}},required:!0}},{key:`destructive`,value:{name:`boolean`,required:!1},description:`Red, and set apart from the items above it by a rule.`}]}}],raw:`ActionBarMenuItem[]`,required:!1},description:`Turns the segment into the trigger of a menu with these items.`}]}}],raw:`ActionBarAction[]`},description:``},main:{required:!1,tsType:{name:`string`},description:`The id of the action that shows its word at rest and takes the Tab stop.`},className:{required:!1,tsType:{name:`string`},description:``}}}})))()}function Se(){return window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1}function Ce(e){if(typeof e.animate!=`function`)return;let t=getComputedStyle(e).getPropertyValue(`--color-focus`).trim()||`#4b2ed6`;if(Se()){let n={outline:`4px solid ${t}`,outlineOffset:`2px`};e.animate([n,n],{duration:900})}else e.animate([{outline:`6px solid ${t}`,outlineOffset:`2px`},{outline:`6px solid transparent`,outlineOffset:`2px`}],{duration:600,easing:`cubic-bezier(.2,.8,.2,1)`})}function we({keys:e,onMove:t,announce:n}){let r=M.useRef(new Map),i=M.useRef(null),a=M.useRef(null),[o,s]=M.useState({text:``,count:0}),c=e.join(`\0`);return M.useLayoutEffect(()=>{let t=i.current,a=e.indexOf(t?.key??``);if(!t||a<0)return;i.current=null;let o=r.current.get(t.key);if(o){if(!t.keyboard){let e=document.elementFromPoint?.(t.x,t.y)?.closest(`[data-move]`);e&&!o.contains(e)&&e.setAttribute(`data-blocked`,``)}if(!Se())for(let[e,n]of t.rects){let t=r.current.get(e);if(!t||typeof t.animate!=`function`)continue;let i=t.getBoundingClientRect(),a=n.left-i.left,o=n.top-i.top;(a!==0||o!==0)&&t.animate([{transform:`translate(${a}px, ${o}px)`},{transform:`none`}],{duration:260,easing:`cubic-bezier(.2,.8,.2,1)`})}Ce(o),s(r=>({text:n(t.key,a+1,e.length),count:r.count+1})),(o.querySelector(`[data-move="${t.direction}"]:not([aria-disabled])`)??o.querySelector(`[data-main]`))?.focus({focusVisible:t.keyboard})}},[c]),{itemRef:M.useCallback(e=>t=>{t?r.current.set(e,t):r.current.delete(e)},[]),moveAction:(n,o,s)=>{let c=e.indexOf(n),l=o===`before`?c-1:c+1,u=c<0||l<0||l>=e.length;return{id:o,move:o,label:s.label,word:s.word,disabled:u,onSelect:e=>{if(u)return;let s=e.detail===0,c=e.nativeEvent,d=Date.now(),f=a.current;if(c.pointerType===`touch`&&f&&d-f.at<Te&&Math.hypot(e.clientX-f.x,e.clientY-f.y)<Ee)return;let p=new Map;for(let[e,t]of r.current)p.set(e,t.getBoundingClientRect());i.current={key:n,direction:o,keyboard:s,x:e.clientX,y:e.clientY,rects:p},a.current={at:d,x:e.clientX,y:e.clientY},t(n,l)}}},liveRegion:(0,N.jsx)(`span`,{"aria-live":`polite`,className:`sr-only`,children:o.text?(0,N.jsx)(`span`,{children:o.text},o.count):null})}}var M,N,Te,Ee;function De(){return(De=t((()=>{M=e(i(),1),N=o(),Te=1e3,Ee=30})))()}function P({width:e,columns:t=4,count:n=4,lang:r=`fr`}){let i=je[r],[a,o]=(0,Oe.useState)(()=>i.titles.slice(0,n)),s=we({keys:a,onMove:(e,t)=>o(n=>{let r=n.filter(t=>t!==e);return r.splice(t,0,e),r}),announce:(e,t,n)=>i.moved(e,t,n)});return(0,F.jsxs)(S,{children:[(0,F.jsx)(`ul`,{lang:r===`fr`?`fr-CH`:`de-CH`,className:`grid gap-5`,style:{gridTemplateColumns:`repeat(${t}, ${e?`${e}px`:`1fr`})`},children:a.map(e=>(0,F.jsxs)(`li`,{ref:s.itemRef(e),className:`relative rounded-[20px] border-3 border-ink bg-white px-4 pb-4 shadow-raised ${O}`,children:[(0,F.jsx)(C,{look:`strip`,label:e,main:`edit`,actions:[s.moveAction(e,`before`,{label:i.beforeLabel(e),word:i.before}),s.moveAction(e,`after`,{label:i.afterLabel(e),word:i.after}),{...z,label:i.moreLabel(e)},{...R(),word:i.edit,label:i.editLabel(e)}]}),(0,F.jsx)(`p`,{className:`font-bold`,children:e})]},e))}),s.liveRegion]})}var Oe,F,I,L,ke,R,z,B,Ae,V,H,U,W,G,K,q,J,je,Y,X,Z,Q,$,Me;function Ne(){return(Ne=t((()=>{m(),g(),v(),Oe=i(),xe(),De(),F=o(),{expect:I,userEvent:L,waitFor:ke}=__STORYBOOK_MODULE_TEST__,R=(e=!1)=>({id:`edit`,icon:_,word:`Modifier`,label:e?`Modifier : Notre histoire (sans allemand)`:`Modifier : Notre histoire`,flag:e,onSelect:()=>void 0}),z={id:`more`,label:`Plus d’actions : Notre histoire`,menu:[{id:`duplicate`,label:`Dupliquer la carte`,icon:h,onSelect:()=>void 0},{id:`delete`,label:`Supprimer la carte`,icon:y,destructive:!0,onSelect:()=>void 0}]},B=[{id:`before`,move:`before`,word:`Avant`,label:`Déplacer « Notre histoire » avant`,onSelect:()=>void 0},{id:`after`,move:`after`,word:`Après`,label:`Déplacer « Notre histoire » après`,onSelect:()=>void 0},z,R()],Ae={title:`Composites/ActionBar`,component:C,args:{look:`strip`,label:`Notre histoire`,main:`edit`,actions:B},argTypes:{look:{control:`radio`,options:[`chip`,`strip`,`row`]}},decorators:[(e,{args:t})=>t.look===`strip`?(0,F.jsxs)(`div`,{className:`relative w-[237px] rounded-[20px] border-3 border-ink bg-white px-4 pb-4 shadow-raised ${O}`,children:[(0,F.jsx)(e,{}),(0,F.jsx)(`p`,{children:`Comment la guggen est née en 2002.`})]}):(0,F.jsx)(e,{})]},V={},H={args:{actions:B.map(e=>e.id===`before`?{...e,disabled:!0}:e)}},U={args:{actions:[...B.slice(0,3),R(!0)]}},W={args:{actions:[z,R()]}},G={args:{look:`chip`,actions:[R()]}},K={args:{look:`chip`,actions:[R(!0)]},globals:{backgrounds:{value:`stage`}},render:e=>(0,F.jsx)(`div`,{"data-surface":`stage`,className:`inline-block`,children:(0,F.jsx)(C,{...e})})},q={args:{look:`row`,label:`Téléphone`,main:void 0,actions:[{id:`before`,move:`before`,word:`Monter`,label:`Monter « Téléphone »`,disabled:!0},{id:`after`,move:`after`,word:`Descendre`,label:`Descendre « Téléphone »`},{...z,label:`Plus d’actions : Téléphone`}]},render:e=>(0,F.jsx)(S,{stacked:!0,children:(0,F.jsx)(C,{...e})})},J={play:async({canvas:e})=>{await L.tab(),await I(e.getByRole(`button`,{name:/^Modifier/})).toHaveFocus(),await L.keyboard(`{Home}`),await I(e.getByRole(`button`,{name:/avant$/})).toHaveAttribute(`data-focused`)}},je={fr:{titles:[`Nous rejoindre`,`Les canetons`,`Notre histoire`,`Le comité`],before:`Avant`,after:`Après`,edit:`Modifier`,beforeLabel:e=>`Déplacer « ${e} » avant`,afterLabel:e=>`Déplacer « ${e} » après`,moreLabel:e=>`Plus d’actions : ${e}`,editLabel:e=>`Modifier : ${e}`,moved:(e,t,n)=>`${e} : position ${t} sur ${n}`},de:{titles:[`Mitmachen`,`Die Canetons`,`Geschichte`,`Der Vorstand`],before:`Nach vorn`,after:`Nach hinten`,edit:`Bearbeiten`,beforeLabel:e=>`„${e}“ nach vorn verschieben`,afterLabel:e=>`„${e}“ nach hinten verschieben`,moreLabel:e=>`Weitere Aktionen: ${e}`,editLabel:e=>`Bearbeiten: ${e}`,moved:(e,t,n)=>`${e}: Position ${t} von ${n}`}},Y={parameters:{layout:`padded`},decorators:[],render:()=>(0,F.jsx)(P,{width:237})},X={parameters:{layout:`padded`},decorators:[],render:()=>(0,F.jsx)(P,{width:340})},Z={parameters:{layout:`padded`},decorators:[],render:()=>(0,F.jsx)(P,{width:237,lang:`de`})},Q={parameters:{layout:`padded`},decorators:[],render:()=>(0,F.jsx)(P,{width:299,columns:2})},$={parameters:{layout:`fullscreen`},decorators:[e=>(0,F.jsx)(`div`,{className:`w-[390px] bg-yellow px-4 py-9`,children:(0,F.jsx)(e,{})})],render:()=>(0,F.jsx)(P,{width:0,columns:1,count:3}),play:async({canvasElement:e})=>{let t=e.querySelector(`li`);await ke(()=>I(t?.querySelector(`.lucide-arrow-up`)).not.toBeNull()),await I(t?.querySelector(`.lucide-arrow-left`)).toBeNull()}},Me=[`Strip`,`DimmedSlot`,`Flagged`,`HistoryEntry`,`Chip`,`ChipOnTheStage`,`Row`,`Keyboard`,`BandAt1024`,`BandWhereEveryWordFits`,`BandInGerman`,`TwoColumns`,`OneColumnOnAPhone`],V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{}`,...V.parameters?.docs?.source},description:{story:`← → ⋯ ✎ on a card: only the main action shows its word at rest. Hover another to open it.`,...V.parameters?.docs?.description}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: {
    actions: CARD_ACTIONS.map(action => action.id === "before" ? {
      ...action,
      disabled: true
    } : action)
  }
}`,...H.parameters?.docs?.source},description:{story:`An end card: its missing arrow keeps its slot, dimmed and aria-disabled.`,...H.parameters?.docs?.description}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: {
    actions: [...CARD_ACTIONS.slice(0, 3), edit(true)]
  }
}`,...U.parameters?.docs?.source},description:{story:`A text without German: the corner flag, which the accessible name explains.`,...U.parameters?.docs?.description}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: {
    actions: [more, edit()]
  }
}`,...W.parameters?.docs?.source},description:{story:`A history entry, whose order is fixed: ⋯ ✎.`,...W.parameters?.docs?.description}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: {
    look: "chip",
    actions: [edit()]
  }
}`,...G.parameters?.docs?.source},description:{story:"A single block's chip. Below `sm` it shows only the pencil.",...G.parameters?.docs?.description}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: {
    look: "chip",
    actions: [edit(true)]
  },
  globals: {
    backgrounds: {
      value: "stage"
    }
  },
  render: args => <div data-surface="stage" className="inline-block">
      <ActionBar {...args} />
    </div>
}`,...K.parameters?.docs?.source},description:{story:'Inside a `data-surface="stage"` element the chip\'s shadow turns pink, with nothing passed to it.',...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: {
    look: "row",
    label: "Téléphone",
    main: undefined,
    actions: [{
      id: "before",
      move: "before",
      word: "Monter",
      label: "Monter « Téléphone »",
      disabled: true
    }, {
      id: "after",
      move: "after",
      word: "Descendre",
      label: "Descendre « Téléphone »"
    }, {
      ...more,
      label: "Plus d’actions : Téléphone"
    }]
  },
  render: args => <ActionBarList stacked>
      <ActionBar {...args} />
    </ActionBarList>
}`,...q.parameters?.docs?.source},description:{story:`A line inside an editor: a quiet row, ↑ ↓ ⋯, folded until hovered or focused.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", {
      name: /^Modifier/
    })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByRole("button", {
      name: /avant$/
    })).toHaveAttribute("data-focused");
  }
}`,...J.parameters?.docs?.source},description:{story:`Tab lands on the main action; the arrow keys walk the bar and the focused segment inverts.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: "padded"
  },
  decorators: [],
  render: () => <Band width={237} />
}`,...Y.parameters?.docs?.source},description:{story:`The home band at 1024px: four 237px cards. Not every word fits, so every bar keeps only ✎
open. The arrows really move the cards.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: "padded"
  },
  decorators: [],
  render: () => <Band width={340} />
}`,...X.parameters?.docs?.source},description:{story:`Wider cards where every word fits: nothing folds and nothing needs hover.`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: "padded"
  },
  decorators: [],
  render: () => <Band width={237} lang="de" />
}`,...Z.parameters?.docs?.source},description:{story:`The home band at 1024px in German, whose longer words fold where the French ones fit.`,...Z.parameters?.docs?.description}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: "padded"
  },
  decorators: [],
  render: () => <Band width={299} columns={2} />
}`,...Q.parameters?.docs?.source},description:{story:`Two columns of 299px cards, the band at 640px. The arrows still point left
and right, because the cards still sit side by side.`,...Q.parameters?.docs?.description}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: "fullscreen"
  },
  decorators: [Story => <div className="w-[390px] bg-yellow px-4 py-9">
        <Story />
      </div>],
  render: () => <Band width={0} columns={1} count={3} />,
  play: async ({
    canvasElement
  }) => {
    // The list measures itself after layout, so the arrows turn a frame later.
    const first = canvasElement.querySelector("li");
    await waitFor(() => expect(first?.querySelector(".lucide-arrow-up")).not.toBeNull());
    await expect(first?.querySelector(".lucide-arrow-left")).toBeNull();
  }
}`,...$.parameters?.docs?.source},description:{story:`A phone: one column at 390px, inside the page's 16px gutter. The cards
stack, so the arrows point up and down; the play function checks it.`,...$.parameters?.docs?.description}}}})))()}Ne();export{Y as BandAt1024,Z as BandInGerman,X as BandWhereEveryWordFits,G as Chip,K as ChipOnTheStage,H as DimmedSlot,U as Flagged,W as HistoryEntry,J as Keyboard,$ as OneColumnOnAPhone,q as Row,V as Strip,Q as TwoColumns,Me as __namedExportsOrder,Ae as default};