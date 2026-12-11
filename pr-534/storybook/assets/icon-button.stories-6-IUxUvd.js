import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{i as n,n as r,r as i,t as a}from"./arrow-up-6Wch35OV.js";import{n as o,t as s}from"./pencil-BaxveTJp.js";import{n as c,t as l}from"./trash-2-VsTIYQM_.js";import{n as u,t as d}from"./x-DBQ3it6j.js";import{n as f,t as p}from"./icon-button-CVnqkP_z.js";import{n as m}from"./focus-ring-C8YyJ0rD.js";var h,g,_,v,y,b,x,S,C,w,T,E,D,O,k;function A(){return(A=e((()=>{n(),r(),o(),c(),u(),f(),h=t(),{expect:g,userEvent:_,within:v}=__STORYBOOK_MODULE_TEST__,y={title:`Primitives/IconButton`,component:p,args:{icon:a,label:`Monter Cloches`,word:`Monter`}},b={},x={args:{variant:`primary`,icon:s,label:`Modifier`}},S={args:{variant:`danger`,icon:l,label:`Supprimer Cloches`,word:`Supprimer`}},C={args:{variant:`quiet`,icon:d,label:`Fermer`}},w={render:()=>(0,h.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,h.jsx)(p,{icon:a,label:`Monter`}),(0,h.jsx)(p,{icon:i,label:`Descendre`,size:`sm`})]})},T={args:{"aria-disabled":!0}},E={args:{asChild:!0,icon:s,label:`Modifier Carnaval 1990`,word:`Modifier`},render:e=>(0,h.jsx)(p,{...e,children:(0,h.jsx)(`a`,{href:`#history-1990`})})},D={args:{showWord:!0}},O={play:async({canvas:e,canvasElement:t})=>{await _.tab();let n=e.getByRole(`button`,{name:`Monter Cloches`});await g(n).toHaveFocus();let r=await v(t.ownerDocument.body).findByRole(`tooltip`);await g(r).toHaveTextContent(`Monter`);let{ring:i,contrast:a}=await m(n);await g(i).toBe(`solid 2px`),await g(a).toBeGreaterThanOrEqual(3)}},k=[`Secondary`,`Primary`,`Danger`,`Quiet`,`Sizes`,`Unavailable`,`AsLink`,`WordShown`,`Focused`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{}`,...b.parameters?.docs?.source},description:{story:`Secondary is the default: a row's move, edit and remove buttons.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "primary",
    icon: Pencil,
    label: "Modifier"
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "danger",
    icon: Trash2,
    label: "Supprimer Cloches",
    word: "Supprimer"
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "quiet",
    icon: X,
    label: "Fermer"
  }
}`,...C.parameters?.docs?.source},description:{story:`Quiet stays flat: the clear button inside a search field, a dialog's close.`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-3">
      <IconButton icon={ArrowUp} label="Monter" />
      <IconButton icon={ArrowDown} label="Descendre" size="sm" />
    </div>
}`,...w.parameters?.docs?.source},description:{story:"Both sizes are the 44px touch target; `sm` only marks a denser row.",...w.parameters?.docs?.description}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    "aria-disabled": true
  }
}`,...T.parameters?.docs?.source},description:{story:"Busy or not allowed: `aria-disabled`, so a focused button keeps its focus.",...T.parameters?.docs?.description}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  args: {
    asChild: true,
    icon: Pencil,
    label: "Modifier Carnaval 1990",
    word: "Modifier"
  },
  render: args => <IconButton {...args}>
      <a href="#history-1990" />
    </IconButton>
}`,...E.parameters?.docs?.source},description:{story:`A link with the button's look, the icon and the word.`,...E.parameters?.docs?.description}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  args: {
    showWord: true
  }
}`,...D.parameters?.docs?.source},description:{story:`The word, kept open as it shows on hover and on keyboard focus.`,...D.parameters?.docs?.description}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas,
    canvasElement
  }) => {
    await userEvent.tab();
    const button = canvas.getByRole("button", {
      name: "Monter Cloches"
    });
    await expect(button).toHaveFocus();
    const tip = await within(canvasElement.ownerDocument.body).findByRole("tooltip");
    await expect(tip).toHaveTextContent("Monter");
    const {
      ring,
      contrast
    } = await measureFocusRing(button);
    await expect(ring).toBe("solid 2px");
    await expect(contrast).toBeGreaterThanOrEqual(3);
  }
}`,...O.parameters?.docs?.source},description:{story:"Tab onto it: the word shows above it, and the ring is the one `focus-ring`\nat 3:1 or better on the cream page.",...O.parameters?.docs?.description}}}})))()}A();export{E as AsLink,S as Danger,O as Focused,x as Primary,C as Quiet,b as Secondary,w as Sizes,T as Unavailable,D as WordShown,k as __namedExportsOrder,y as default};