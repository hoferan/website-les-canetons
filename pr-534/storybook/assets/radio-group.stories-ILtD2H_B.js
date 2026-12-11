import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{f as t}from"./iframe-a10lo-2J.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,r as i,t as a}from"./radio-group-BkdMVRg1.js";import{n as o}from"./focus-ring-C8YyJ0rD.js";function s({initial:e=`planning`}){let[t,n]=(0,c.useState)(e);return(0,l.jsxs)(a,{value:t,onValueChange:n,orientation:`horizontal`,"aria-label":`Vue du planning`,children:[(0,l.jsx)(r,{value:`planning`,children:`Planning`}),(0,l.jsx)(r,{value:`past`,children:`Passés`}),(0,l.jsx)(r,{value:`drafts`,children:`Brouillons`})]})}var c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{c=t(),i(),l=n(),{expect:u,userEvent:d}=__STORYBOOK_MODULE_TEST__,f={title:`Primitives/RadioGroup`,component:a,render:()=>(0,l.jsx)(s,{})},p={},m={render:()=>(0,l.jsx)(s,{initial:`drafts`})},h={play:async({canvas:e})=>{await d.click(e.getByRole(`radio`,{name:`Passés`})),await u(e.getByRole(`radio`,{name:`Passés`})).toBeChecked(),await u(e.getByRole(`radio`,{name:`Planning`})).not.toBeChecked()}},g={play:async({canvas:e})=>{await d.tab();let t=e.getByRole(`radio`,{name:`Planning`});await u(t).toHaveFocus();let n=await o(t);await u(n.ring).toBe(`solid 2px`),await u(n.contrast).toBeGreaterThanOrEqual(3),await d.keyboard(`{ArrowRight}`);let r=e.getByRole(`radio`,{name:`Passés`});await u(r).toHaveFocus(),n=await o(r),await u(n.ring).toBe(`solid 2px`),await u(n.contrast).toBeGreaterThanOrEqual(3)}},_=[`Default`,`OtherChosen`,`Chosen`,`Focused`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{}`,...p.parameters?.docs?.source},description:{story:`The first option on: a segment shows its state by filling.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <Views initial="drafts" />
}`,...m.parameters?.docs?.source},description:{story:`Another option on. A radio group cannot be cleared, so one always is.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.click(canvas.getByRole("radio", {
      name: "Passés"
    }));
    await expect(canvas.getByRole("radio", {
      name: "Passés"
    })).toBeChecked();
    await expect(canvas.getByRole("radio", {
      name: "Planning"
    })).not.toBeChecked();
  }
}`,...h.parameters?.docs?.source},description:{story:`A click chooses an option.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.tab();
    const planning = canvas.getByRole("radio", {
      name: "Planning"
    });
    await expect(planning).toHaveFocus();
    let measured = await measureFocusRing(planning);
    await expect(measured.ring).toBe("solid 2px");
    await expect(measured.contrast).toBeGreaterThanOrEqual(3);
    await userEvent.keyboard("{ArrowRight}");
    const past = canvas.getByRole("radio", {
      name: "Passés"
    });
    await expect(past).toHaveFocus();
    measured = await measureFocusRing(past);
    await expect(measured.ring).toBe("solid 2px");
    await expect(measured.contrast).toBeGreaterThanOrEqual(3);
  }
}`,...g.parameters?.docs?.source},description:{story:`Tab onto the chosen option, then arrow onto one that was not: the ring is
the one \`focus-ring\` on both, and it measures at least 3:1 against the
group's ground (#391).

In a browser the arrow also chooses the option it lands on. Radix does that
only for a real key press, which this synthetic one is not, so
web/e2e/members.spec.ts checks it.`,...g.parameters?.docs?.description}}}})))()}v();export{h as Chosen,p as Default,g as Focused,m as OtherChosen,_ as __namedExportsOrder,f as default};