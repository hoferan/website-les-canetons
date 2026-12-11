import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./input-m3PqPQ-7.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i=t(),{expect:a,userEvent:o}=__STORYBOOK_MODULE_TEST__,s={title:`Primitives/Input`,component:r,args:{"aria-label":`Nom`,placeholder:`Dupont`},decorators:[e=>(0,i.jsx)(`div`,{className:`w-72`,children:(0,i.jsx)(e,{})})],parameters:{docs:{description:{component:"A bare input has no label, so these stories give it an `aria-label`. In a form it always sits in\na FormField, which owns the label and the error wiring."}}}},c={},l={args:{defaultValue:`Marie Dupont`}},u={args:{"aria-invalid":!0,defaultValue:`pas un courriel`}},d={args:{disabled:!0,defaultValue:`Non modifiable`}},f={args:{type:`password`,"aria-label":`Mot de passe`}},p={play:async({canvas:e})=>{await o.tab(),await a(e.getByRole(`textbox`)).toHaveFocus()}},m=[`Default`,`WithValue`,`Invalid`,`Disabled`,`Password`,`Focused`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: "Marie Dupont"
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    "aria-invalid": true,
    defaultValue: "pas un courriel"
  }
}`,...u.parameters?.docs?.source},description:{story:"`aria-invalid` turns the border to the error colour. The message is FormField's job.",...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    defaultValue: "Non modifiable"
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    type: "password",
    "aria-label": "Mot de passe"
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{c as Default,d as Disabled,p as Focused,u as Invalid,f as Password,l as WithValue,m as __namedExportsOrder,s as default};