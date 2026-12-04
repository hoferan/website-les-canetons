import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{f as t}from"./iframe-a10lo-2J.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{t as r}from"./button-CaXEpzWX.js";import{t as i}from"./primitives-CBtV0E69.js";import{t as a}from"./surface-OXM_ohYo.js";import{n as o,t as s}from"./notice-Bx_j-mpX.js";function c(){return(c=e((()=>{o()})))()}function l(e){let t=e.state===`error`&&e.retry.busy===!0,n=u(t);return(0,f.jsxs)(`div`,{"data-state-message":e.state,className:e.className,children:[(0,f.jsx)(`p`,{role:`status`,className:e.state===`loading`?`text-ink-muted`:`sr-only`,children:e.state===`loading`?e.label:null}),e.state===`loading`?(0,f.jsx)(`div`,{"aria-hidden":`true`,className:`mt-tight grid gap-related`,children:Array.from({length:e.rows??3},(t,n)=>(0,f.jsxs)(a,{"data-skeleton-row":``,className:`flex flex-col justify-between border-line motion-safe:animate-pulse`,style:{height:`${e.rowHeight??5}rem`},children:[(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`div`,{className:`h-3 w-2/5 rounded-full bg-line`}),(0,f.jsx)(`div`,{className:`mt-related h-3 w-3/4 rounded-full bg-line`}),(0,f.jsx)(`div`,{className:`mt-tight h-3 w-1/2 rounded-full bg-line`})]}),(0,f.jsx)(`div`,{className:`h-3 w-1/3 rounded-full bg-line`})]},n))}):null,e.state===`empty`?(0,f.jsxs)(a,{variant:`placeholder`,className:`flex flex-wrap items-center justify-between gap-related`,children:[(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`p`,{className:`font-bold`,children:e.title}),e.description?(0,f.jsx)(`p`,{className:`mt-tight text-ink-muted`,children:e.description}):null]}),e.action??null]}):null,e.state===`error`?(0,f.jsx)(s,{level:`error`,children:(0,f.jsxs)(`div`,{className:`flex flex-wrap items-center justify-between gap-related`,children:[(0,f.jsx)(`div`,{role:`alert`,children:(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`p`,{className:`font-bold`,children:e.title}),e.description?(0,f.jsx)(`p`,{className:`mt-tight text-ink-muted`,children:e.description}):null]},n)}),(0,f.jsx)(r,{type:`button`,variant:`secondary`,size:`sm`,loading:t,onClick:e.retry.onRetry,children:e.retry.label})]})}):null]})}function u(e){let[t,n]=(0,d.useState)({busy:e,attempt:0});return t.busy!==e&&n({busy:e,attempt:t.busy?t.attempt+1:t.attempt}),t.attempt}var d,f;function p(){return(p=e((()=>{d=t(),i(),c(),f=n(),l.__docgenInfo={description:`Says what state a region is in, loading, empty or failed, and offers the
next step (#387). It fetches nothing: the caller maps its query's state onto
\`state\`, and keeps rendering the same StateMessage while that changes.

The status region is mounted in every state, empty when not loading, so a
load that starts again is heard: a live region announces what is added to
it, not a region that mounts with its text already in it.

The error is the inline notice at its error level (ADR 0042), so it is the
red of a field error, plus a Réessayer. The caller keeps the error on
screen with \`retry.busy\` while a retry runs, even where React Query has gone
back to pending, so the focus a click put on the button stays there. Nothing
takes the reader's focus when an error first arrives.`,methods:[],displayName:`StateMessage`,props:{className:{required:!1,tsType:{name:`string`},description:``}}}})))()}var m,h,g,_,v,y,b,x,S,C,w,T,E,D;function O(){return(O=e((()=>{m=t(),i(),p(),h=n(),{expect:g,fn:_,userEvent:v,within:y}=__STORYBOOK_MODULE_TEST__,b={title:`Composites/StateMessage`,component:l,decorators:[e=>(0,h.jsx)(`div`,{className:`max-w-2xl`,children:(0,h.jsx)(e,{})})],parameters:{docs:{description:{component:`What a list region says while it loads, when it has nothing, and when it
failed (#387). The caller maps its query's state onto \`state\`; the error
always offers Réessayer.`}}}},x={args:{state:`loading`,label:`Chargement…`,rows:3,rowHeight:6}},S={args:{state:`empty`,title:`Aucun événement au planning.`,description:`Ajoutez un événement, ou générez toute une saison d’un coup.`,action:(0,h.jsx)(r,{asChild:!0,children:(0,h.jsx)(`a`,{href:`#series`,children:`Ajouter une série`})})}},C={args:{state:`empty`,title:`Aucun événement ne correspond à cette recherche.`}},w={name:`Error`,args:{state:`error`,title:`Le planning n’a pas pu être chargé.`,description:`Vérifiez la connexion, puis réessayez.`,retry:{label:`Réessayer`,onRetry:_()}},play:async({args:e,canvasElement:t})=>{await v.click(y(t).getByRole(`button`,{name:`Réessayer`})),e.state===`error`&&await g(e.retry.onRetry).toHaveBeenCalledOnce()}},T={args:{state:`error`,title:`Le planning n’a pas pu être chargé.`,description:`Vérifiez la connexion, puis réessayez.`,retry:{label:`Réessayer`,onRetry:_(),busy:!0}}},E={args:w.args,render:function(){let[e,t]=(0,m.useState)(!1);return(0,h.jsx)(l,{state:`error`,title:`Le planning n’a pas pu être chargé.`,description:`Vérifiez la connexion, puis réessayez.`,retry:{label:`Réessayer`,busy:e,onRetry:()=>{t(!0),setTimeout(()=>t(!1),1e3)}}})}},D=[`Loading`,`Empty`,`EmptyWithoutAction`,`Failure`,`Retrying`,`RetryThatFailsAgain`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    state: "loading",
    label: "Chargement…",
    rows: 3,
    rowHeight: 6
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    state: "empty",
    title: "Aucun événement au planning.",
    description: "Ajoutez un événement, ou générez toute une saison d’un coup.",
    action: <Button asChild>
        <a href="#series">Ajouter une série</a>
      </Button>
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    state: "empty",
    title: "Aucun événement ne correspond à cette recherche."
  }
}`,...C.parameters?.docs?.source},description:{story:`A search that matched nothing: no next step to offer.`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  name: "Error",
  args: {
    state: "error",
    title: "Le planning n’a pas pu être chargé.",
    description: "Vérifiez la connexion, puis réessayez.",
    retry: {
      label: "Réessayer",
      onRetry: fn()
    }
  },
  play: async ({
    args,
    canvasElement
  }) => {
    await userEvent.click(within(canvasElement).getByRole("button", {
      name: "Réessayer"
    }));
    if (args.state === "error") await expect(args.retry.onRetry).toHaveBeenCalledOnce();
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    state: "error",
    title: "Le planning n’a pas pu être chargé.",
    description: "Vérifiez la connexion, puis réessayez.",
    retry: {
      label: "Réessayer",
      onRetry: fn(),
      busy: true
    }
  }
}`,...T.parameters?.docs?.source},description:{story:`A retry in flight: the error stays, the button turns busy and keeps focus.`,...T.parameters?.docs?.description}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  args: Failure.args,
  render: function Render() {
    const [busy, setBusy] = useState(false);
    return <StateMessage state="error" title="Le planning n’a pas pu être chargé." description="Vérifiez la connexion, puis réessayez." retry={{
      label: "Réessayer",
      busy,
      onRetry: () => {
        setBusy(true);
        setTimeout(() => setBusy(false), 1000);
      }
    }} />;
  }
}`,...E.parameters?.docs?.source},description:{story:`Fails, retries for a second, fails again: the alert is put back each time.`,...E.parameters?.docs?.description}}}})))()}O();export{S as Empty,C as EmptyWithoutAction,w as Failure,x as Loading,E as RetryThatFailsAgain,T as Retrying,D as __namedExportsOrder,b as default};