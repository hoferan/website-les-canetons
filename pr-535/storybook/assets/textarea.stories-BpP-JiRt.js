import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{t as n}from"./input-m3PqPQ-7.js";import{t as r}from"./input-Ce2SlxnN.js";import{n as i,t as a}from"./textarea-BEidLA1K.js";var o,s,c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{r(),i(),o=t(),{expect:s,userEvent:c}=__STORYBOOK_MODULE_TEST__,l={title:`Primitives/Textarea`,component:a,args:{"aria-label":`Message`,rows:6},decorators:[e=>(0,o.jsx)(`div`,{className:`w-72`,children:(0,o.jsx)(e,{})})],parameters:{docs:{description:{component:"A bare textarea has no label, so these stories give it an `aria-label`. In a form it always sits\nin a FormField, which owns the label and the error wiring."}}}},u={},d={args:{defaultValue:`Bonjour,
Nous aimerions vous engager pour notre fête.
Merci !`}},f={args:{placeholder:`Votre message`}},p={args:{"aria-invalid":!0}},m={args:{disabled:!0,defaultValue:`Non modifiable`}},h={args:{rows:3},render:e=>(0,o.jsxs)(`div`,{className:`flex flex-col gap-2`,children:[(0,o.jsx)(n,{"aria-label":`Nom`,defaultValue:`Marie Dupont`}),(0,o.jsx)(a,{...e})]}),play:async({canvas:e})=>{let t=e.getByRole(`textbox`,{name:`Nom`}),n=e.getByRole(`textbox`,{name:`Message`});await s(n.getBoundingClientRect().width).toBe(t.getBoundingClientRect().width);let r=e=>{let t=getComputedStyle(e);return[t.borderTopColor,t.borderTopWidth,t.borderTopLeftRadius]};await s(r(n)).toEqual(r(t))}},g={play:async({canvas:e})=>{await c.tab();let t=e.getByRole(`textbox`);await s(t).toHaveFocus();let n=getComputedStyle(t);await s(n.outlineStyle).toBe(`solid`),await s(n.outlineWidth).toBe(`2px`),await s(n.outlineOffset).toBe(`2px`)}},_=[`Default`,`WithValue`,`WithPlaceholder`,`Invalid`,`Disabled`,`BesideAnInput`,`Focused`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: "Bonjour,\\nNous aimerions vous engager pour notre fête.\\nMerci !"
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: "Votre message"
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    "aria-invalid": true
  }
}`,...p.parameters?.docs?.source},description:{story:"`aria-invalid` turns the border to the error colour. The message is FormField's job.",...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    defaultValue: "Non modifiable"
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    rows: 3
  },
  render: args => <div className="flex flex-col gap-2">
      <Input aria-label="Nom" defaultValue="Marie Dupont" />
      <Textarea {...args} />
    </div>,
  play: async ({
    canvas
  }) => {
    const input = canvas.getByRole("textbox", {
      name: "Nom"
    });
    const textarea = canvas.getByRole("textbox", {
      name: "Message"
    });
    await expect(textarea.getBoundingClientRect().width).toBe(input.getBoundingClientRect().width);
    const look = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      return [style.borderTopColor, style.borderTopWidth, style.borderTopLeftRadius];
    };
    await expect(look(textarea)).toEqual(look(input));
  }
}`,...h.parameters?.docs?.source},description:{story:`Beside an Input: one border, one radius, one width, one ground.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.tab();
    const textarea = canvas.getByRole("textbox");
    await expect(textarea).toHaveFocus();
    const style = getComputedStyle(textarea);
    await expect(style.outlineStyle).toBe("solid");
    await expect(style.outlineWidth).toBe("2px");
    await expect(style.outlineOffset).toBe("2px");
  }
}`,...g.parameters?.docs?.source},description:{story:"Tab onto it: the ring is Input's, the shared `focus-ring` (#391).",...g.parameters?.docs?.description}}}})))()}v();export{h as BesideAnInput,u as Default,m as Disabled,g as Focused,p as Invalid,f as WithPlaceholder,d as WithValue,_ as __namedExportsOrder,l as default};