import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{t as n}from"./primitives-CBtV0E69.js";import{t as r}from"./surface-OXM_ohYo.js";import{n as i,t as a}from"./notice-Bx_j-mpX.js";var o,s,c,l,u,d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),i(),o=t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`Composites/Notice`,component:a,args:{level:`info`,children:`Ce formulaire est destiné aux visiteurs du site. Les membres joignent le comité directement.`},decorators:[e=>(0,o.jsx)(`div`,{className:`max-w-2xl`,children:(0,o.jsx)(e,{})})],parameters:{docs:{description:{component:`The inline notice of ADR 0042: a note in the flow of the page, at one of
the toast's four levels. Flat, with no clock. Info is the default. A ✕ shows
only where the screen lets the notice be dismissed.`}}}},f={},p={args:{level:`success`,children:`Le site a été remplacé.`}},m={args:{level:`warning`,children:`Ton mot de passe est provisoire. Choisis-en un nouveau pour continuer.`}},h={name:`Error`,args:{level:`error`,children:`Le téléchargement a été refusé. Réessaie dans un moment.`}},g={args:{level:`success`,dismiss:{label:`Masquer`,onDismiss:c()},children:(0,o.jsxs)(`span`,{className:`flex flex-wrap items-center gap-x-4`,children:[(0,o.jsx)(`span`,{children:`5 événements créés.`}),(0,o.jsx)(`a`,{href:`#series`,className:`inline-flex min-h-touch items-center underline`,children:`Créer une autre série`})]})},play:async({args:e,canvasElement:t})=>{await l.click(u(t).getByRole(`button`,{name:`Masquer`})),await s(e.dismiss?.onDismiss).toHaveBeenCalledOnce()}},_={render:e=>(0,o.jsx)(r,{variant:`form`,padding:`lg`,children:(0,o.jsx)(a,{...e,children:`Tu es connecté : ce message part au comité sous ton nom.`})})},v=[`Info`,`Success`,`Warning`,`Failure`,`Dismissible`,`InAForm`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    level: "success",
    children: "Le site a été remplacé."
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    level: "warning",
    children: "Ton mot de passe est provisoire. Choisis-en un nouveau pour continuer."
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  name: "Error",
  args: {
    level: "error",
    children: "Le téléchargement a été refusé. Réessaie dans un moment."
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    level: "success",
    dismiss: {
      label: "Masquer",
      onDismiss: fn()
    },
    children: <span className="flex flex-wrap items-center gap-x-4">
        <span>5 événements créés.</span>
        <a href="#series" className="inline-flex min-h-touch items-center underline">
          Créer une autre série
        </a>
      </span>
  },
  play: async ({
    args,
    canvasElement
  }) => {
    await userEvent.click(within(canvasElement).getByRole("button", {
      name: "Masquer"
    }));
    await expect(args.dismiss?.onDismiss).toHaveBeenCalledOnce();
  }
}`,...g.parameters?.docs?.source},description:{story:`"5 événements créés." on the planning: it stays until dismissed.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: args => <Surface variant="form" padding="lg">
      <Notice {...args}>Tu es connecté : ce message part au comité sous ton nom.</Notice>
    </Surface>
}`,..._.parameters?.docs?.source},description:{story:`Inside a form's panel, where the light frame keeps it from reading as a field.`,..._.parameters?.docs?.description}}}})))()}y();export{g as Dismissible,h as Failure,_ as InAForm,f as Info,p as Success,m as Warning,v as __namedExportsOrder,d as default};