import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./switch-B8ZhBBJC.js";import{n as i}from"./focus-ring-C8YyJ0rD.js";var a,o,s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),a=t(),{expect:o,userEvent:s}=__STORYBOOK_MODULE_TEST__,c={title:`Primitives/Switch`,component:r,render:e=>(0,a.jsxs)(`label`,{className:`flex min-h-touch items-center gap-3`,children:[(0,a.jsx)(r,{...e}),`Fêter cet événement`]}),parameters:{docs:{description:{component:"A switch always sits in a row at least `min-h-touch` high with its visible\nlabel beside it, as on /events/tags and in the inbox."}}}},l={},u={args:{defaultChecked:!0}},d={args:{defaultChecked:!0,"aria-disabled":!0}},f={args:{disabled:!0}},p={play:async({canvas:e})=>{await s.click(e.getByText(`Fêter cet événement`)),await o(e.getByRole(`switch`)).toBeChecked()}},m={render:()=>(0,a.jsxs)(`div`,{className:`flex flex-col gap-2`,children:[(0,a.jsxs)(`label`,{className:`flex min-h-touch items-center gap-3`,children:[(0,a.jsx)(r,{}),`Éteint`]}),(0,a.jsxs)(`label`,{className:`flex min-h-touch items-center gap-3`,children:[(0,a.jsx)(r,{defaultChecked:!0}),`Allumé`]})]}),play:async({canvas:e})=>{for(let t of[`Éteint`,`Allumé`]){await s.tab();let n=e.getByRole(`switch`,{name:t});await o(n).toHaveFocus();let{ring:r,contrast:a}=await i(n);await o(r).toBe(`solid 2px`),await o(a).toBeGreaterThanOrEqual(3)}}},h=[`Off`,`On`,`Busy`,`Disabled`,`Flipped`,`Focused`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    defaultChecked: true
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    defaultChecked: true,
    "aria-disabled": true
  }
}`,...d.parameters?.docs?.source},description:{story:"Busy while its write is under way: `aria-disabled`, so a focused switch\nkeeps the focus. The caller also returns early from `onCheckedChange`.",...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...f.parameters?.docs?.source},description:{story:`Inert for the life of the screen.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.click(canvas.getByText("Fêter cet événement"));
    await expect(canvas.getByRole("switch")).toBeChecked();
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-2">
      <label className="flex min-h-touch items-center gap-3">
        <Switch />
        Éteint
      </label>
      <label className="flex min-h-touch items-center gap-3">
        <Switch defaultChecked />
        Allumé
      </label>
    </div>,
  play: async ({
    canvas
  }) => {
    for (const name of ["Éteint", "Allumé"]) {
      await userEvent.tab();
      const control = canvas.getByRole("switch", {
        name
      });
      await expect(control).toHaveFocus();
      const {
        ring,
        contrast
      } = await measureFocusRing(control);
      await expect(ring).toBe("solid 2px");
      await expect(contrast).toBeGreaterThanOrEqual(3);
    }
  }
}`,...m.parameters?.docs?.source},description:{story:"Tab onto each state: the ring is the one `focus-ring`, and it measures at\nleast 3:1 on the cream page whether the track is on or off (#391).",...m.parameters?.docs?.description}}}})))()}g();export{d as Busy,f as Disabled,p as Flipped,m as Focused,l as Off,u as On,h as __namedExportsOrder,c as default};