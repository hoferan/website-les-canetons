import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./checkbox-C1ciTJGh.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),i=t(),{expect:a,userEvent:o}=__STORYBOOK_MODULE_TEST__,s={title:`Primitives/Checkbox`,component:r,decorators:[e=>(0,i.jsx)(`div`,{className:`w-60`,children:(0,i.jsx)(e,{})})],render:e=>(0,i.jsxs)(`label`,{className:`flex min-h-touch items-center gap-2`,children:[(0,i.jsx)(r,{...e}),`Visible sur le site public`]}),parameters:{docs:{description:{component:"A checkbox always sits beside its label. The stories put it in the two rows\nthe app uses: a one-line label (`items-center`) and a label with a hint\nthat wraps (`items-start`), the row where a box without `shrink-0` is squeezed."}}}},c={},l={args:{defaultChecked:!0}},u={args:{disabled:!0,defaultChecked:!0}},d={render:e=>(0,i.jsxs)(`div`,{className:`flex min-h-touch items-start gap-2 py-1`,children:[(0,i.jsx)(r,{id:`story-texts`,"aria-describedby":`story-texts-hint`,...e}),(0,i.jsxs)(`div`,{children:[(0,i.jsx)(`label`,{htmlFor:`story-texts`,children:`Modifier les textes du site`}),(0,i.jsx)(`span`,{id:`story-texts-hint`,className:`block text-sm text-ink-muted`,children:`Change les textes et les coordonnées des pages publiques, là où ils s’affichent.`})]})]}),play:async({canvas:e})=>{let{width:t,height:n}=e.getByRole(`checkbox`,{name:`Modifier les textes du site`}).getBoundingClientRect();await a([t,n]).toEqual([20,20])}},f={play:async({canvas:e})=>{await o.click(e.getByText(`Visible sur le site public`)),await a(e.getByRole(`checkbox`)).toBeChecked()}},p=[`Default`,`Checked`,`Disabled`,`WrappingLabel`,`Toggled`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    defaultChecked: true
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    defaultChecked: true
  }
}`,...u.parameters?.docs?.source},description:{story:`Inert for the life of the form, as the baseline role is in the member editor.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: args => <div className="flex min-h-touch items-start gap-2 py-1">
      <Checkbox id="story-texts" aria-describedby="story-texts-hint" {...args} />
      <div>
        <label htmlFor="story-texts">Modifier les textes du site</label>
        <span id="story-texts-hint" className="block text-sm text-ink-muted">
          Change les textes et les coordonnées des pages publiques, là où ils s’affichent.
        </span>
      </div>
    </div>,
  play: async ({
    canvas
  }) => {
    const box = canvas.getByRole("checkbox", {
      name: "Modifier les textes du site"
    });
    const {
      width,
      height
    } = box.getBoundingClientRect();
    await expect([width, height]).toEqual([20, 20]);
  }
}`,...d.parameters?.docs?.source},description:{story:`The row the role editor uses: the hint describes the box and is not part of its name.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.click(canvas.getByText("Visible sur le site public"));
    await expect(canvas.getByRole("checkbox")).toBeChecked();
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{l as Checked,c as Default,u as Disabled,f as Toggled,d as WrappingLabel,p as __namedExportsOrder,s as default};