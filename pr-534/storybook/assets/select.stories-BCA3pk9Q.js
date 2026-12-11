import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./select-DcTb2Kra.js";import{t as i}from"./input-m3PqPQ-7.js";import{t as a}from"./input-Ce2SlxnN.js";var o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{a(),n(),o=t(),{expect:s,userEvent:c}=__STORYBOOK_MODULE_TEST__,l={title:`Primitives/Select`,component:r,args:{"aria-label":`Pupitre`,defaultValue:``,children:(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(`option`,{value:``,children:`Aucun pupitre`}),(0,o.jsx)(`option`,{value:`1`,children:`Cloches`}),(0,o.jsx)(`option`,{value:`2`,children:`Trompettes`}),(0,o.jsx)(`option`,{value:`3`,children:`Trombones`})]})},decorators:[e=>(0,o.jsx)(`div`,{className:`w-72`,children:(0,o.jsx)(e,{})})],parameters:{docs:{description:{component:"A bare select has no label, so these stories give it an `aria-label`. In a form it always sits in\na FormField, which owns the label and the error wiring."}}}},u={},d={args:{defaultValue:`2`}},f={args:{"aria-invalid":!0}},p={args:{disabled:!0,defaultValue:`1`}},m={render:e=>(0,o.jsxs)(`div`,{className:`flex flex-col gap-2`,children:[(0,o.jsx)(i,{"aria-label":`Nom`,defaultValue:`Marie Dupont`}),(0,o.jsx)(r,{...e})]}),play:async({canvas:e})=>{let t=e.getByRole(`textbox`).getBoundingClientRect(),n=e.getByRole(`combobox`).getBoundingClientRect();await s(n.height).toBe(t.height),await s(n.width).toBe(t.width)}},h={play:async({canvas:e})=>{await c.tab(),await s(e.getByRole(`combobox`)).toHaveFocus()}},g=[`Default`,`WithValue`,`Invalid`,`Disabled`,`BesideAnInput`,`Focused`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: "2"
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    "aria-invalid": true
  }
}`,...f.parameters?.docs?.source},description:{story:"`aria-invalid` turns the border to the error colour. The message is FormField's job.",...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    defaultValue: "1"
  }
}`,...p.parameters?.docs?.source},description:{story:`The chevron fades with the control.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: args => <div className="flex flex-col gap-2">
      <Input aria-label="Nom" defaultValue="Marie Dupont" />
      <Select {...args} />
    </div>,
  play: async ({
    canvas
  }) => {
    const input = canvas.getByRole("textbox").getBoundingClientRect();
    const select = canvas.getByRole("combobox").getBoundingClientRect();
    await expect(select.height).toBe(input.height);
    await expect(select.width).toBe(input.width);
  }
}`,...m.parameters?.docs?.source},description:{story:`Beside an Input: one height, one border, one radius.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("combobox")).toHaveFocus();
  }
}`,...h.parameters?.docs?.source}}}})))()}_();export{m as BesideAnInput,u as Default,p as Disabled,h as Focused,f as Invalid,d as WithValue,g as __namedExportsOrder,l as default};