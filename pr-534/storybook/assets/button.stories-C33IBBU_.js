import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./createLucideIcon-I8nzdMlj.js";import{n as i,t as a}from"./arrow-right-CdNH7erP.js";import{r as o,t as s}from"./button-CaXEpzWX.js";import{n as c}from"./focus-ring-C8YyJ0rD.js";var l,u;function d(){return(d=e((()=>{n(),l=[[`path`,{d:`M5 12h14`,key:`1ays0h`}],[`path`,{d:`M12 5v14`,key:`s699le`}]],u=r(`plus`,l)})))()}var f,p,m,h,g,_,v,y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{i(),d(),o(),f=t(),{expect:p,userEvent:m}=__STORYBOOK_MODULE_TEST__,h={title:`Primitives/Button`,component:s,args:{children:`Envoyer`},argTypes:{variant:{control:`select`,options:[`primary`,`secondary`,`danger`,`accent`,`quiet`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},loading:{control:`boolean`}}},g={},_={render:e=>(0,f.jsx)(`div`,{className:`flex flex-wrap items-center gap-4`,children:[`primary`,`secondary`,`danger`,`accent`,`quiet`].map(t=>(0,f.jsx)(s,{...e,variant:t,children:t},t))})},v={render:e=>(0,f.jsx)(`div`,{className:`grid gap-4`,children:[`sm`,`md`,`lg`].map(t=>(0,f.jsxs)(`div`,{className:`flex flex-wrap items-center gap-4`,children:[(0,f.jsx)(s,{...e,size:t,children:t}),(0,f.jsxs)(s,{...e,size:t,children:[(0,f.jsx)(u,{"aria-hidden":`true`}),`${t} icône`]})]},t))}),play:async({canvas:e})=>{for(let[t,n]of Object.entries({sm:[44,12,14],md:[44,16,14],lg:[48,20,16]}))for(let r of[t,`${t} icône`]){let t=getComputedStyle(e.getByRole(`button`,{name:r}));await p([t.height,t.paddingLeft,t.fontSize]).toEqual(n.map(e=>`${e}px`))}}},y={args:{variant:`accent`},render:e=>(0,f.jsxs)(`div`,{className:`flex flex-wrap gap-4`,children:[(0,f.jsx)(`div`,{className:`rounded-md bg-ground p-6`,children:(0,f.jsx)(s,{...e,children:`Sur la page`})}),(0,f.jsx)(`div`,{"data-surface":`stage`,className:`rounded-md bg-stage p-6`,children:(0,f.jsx)(s,{...e,children:`Sur la scène`})})]}),play:async({canvas:e})=>{let t=e.getByRole(`button`,{name:`Sur la page`}),n=e.getByRole(`button`,{name:`Sur la scène`});await p(getComputedStyle(t).boxShadow).toContain(`rgb(20, 18, 28) 3px 3px`),await p(getComputedStyle(n).boxShadow).toContain(`rgb(255, 61, 154) 4px 4px`);let r=e=>getComputedStyle(e).getPropertyValue(`--color-focus`).trim();await p(r(t)).toBe(`#4b2ed6`),await p(r(n)).toBe(`#fff`)}},b={args:{variant:`accent`},render:e=>(0,f.jsx)(`div`,{"data-surface":`poster`,className:`rounded-md bg-poster p-6`,children:(0,f.jsx)(s,{...e,children:`Sur l’affiche`})}),play:async({canvas:e})=>{let t=e.getByRole(`button`,{name:`Sur l’affiche`});await p(getComputedStyle(t).boxShadow).toContain(`rgb(20, 18, 28) 3px 3px`),await m.tab(),await p(t).toHaveFocus();let{ring:n,colour:r,contrast:i}=await c(t);await p(n).toBe(`solid 2px`),await p(r).toBe(`rgb(255, 255, 255)`),await p(i).toBeGreaterThanOrEqual(3)}},x={render:e=>(0,f.jsxs)(`div`,{className:`flex gap-4`,children:[(0,f.jsxs)(s,{...e,children:[(0,f.jsx)(u,{"aria-hidden":`true`}),`Ajouter`]}),(0,f.jsxs)(s,{...e,variant:`secondary`,children:[`Suivant`,(0,f.jsx)(a,{"aria-hidden":`true`})]})]})},S={args:{"aria-disabled":!0}},C={args:{loading:!0,children:`Envoi…`}},w={render:e=>(0,f.jsx)(s,{...e,asChild:!0,children:(0,f.jsx)(`a`,{href:`#agenda`,children:`Voir l’agenda`})})},T={play:async({canvas:e})=>{await m.tab(),await p(e.getByRole(`button`)).toHaveFocus()}},E=[`Primary`,`Variants`,`Sizes`,`OnTheStage`,`OnThePoster`,`WithIcon`,`Disabled`,`Loading`,`AsLink`,`Focused`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: args => <div className="flex flex-wrap items-center gap-4">
      {(["primary", "secondary", "danger", "accent", "quiet"] as const).map(variant => <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>)}
    </div>
}`,..._.parameters?.docs?.source},description:{story:`Every role variant on the cream page. Variants are named by role, not by look (ADR 0040).`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: args => <div className="grid gap-4">
      {(["sm", "md", "lg"] as const).map(size => <div key={size} className="flex flex-wrap items-center gap-4">
          <Button {...args} size={size}>
            {size}
          </Button>
          <Button {...args} size={size}>
            <Plus aria-hidden="true" />
            {\`\${size} icône\`}
          </Button>
        </div>)}
    </div>,
  play: async ({
    canvas
  }) => {
    const expected = {
      sm: [44, 12, 14],
      md: [44, 16, 14],
      lg: [48, 20, 16]
    } as const;
    for (const [size, triple] of Object.entries(expected)) {
      for (const name of [size, \`\${size} icône\`]) {
        const style = getComputedStyle(canvas.getByRole("button", {
          name
        }));
        await expect([style.height, style.paddingLeft, style.fontSize]).toEqual(triple.map(px => \`\${px}px\`));
      }
    }
  }
}`,...v.parameters?.docs?.source},description:{story:`The three sizes (#397). lg is for hero actions and form action rows, sm for compact rows, md for
everything else. An icon leaves the padding unchanged.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "accent"
  },
  render: args => <div className="flex flex-wrap gap-4">
      <div className="rounded-md bg-ground p-6">
        <Button {...args}>Sur la page</Button>
      </div>
      <div data-surface="stage" className="rounded-md bg-stage p-6">
        <Button {...args}>Sur la scène</Button>
      </div>
    </div>,
  play: async ({
    canvas
  }) => {
    const page = canvas.getByRole("button", {
      name: "Sur la page"
    });
    const stage = canvas.getByRole("button", {
      name: "Sur la scène"
    });
    await expect(getComputedStyle(page).boxShadow).toContain("rgb(20, 18, 28) 3px 3px");
    await expect(getComputedStyle(stage).boxShadow).toContain("rgb(255, 61, 154) 4px 4px");
    // The colour \`focus-ring\` paints with. The ring itself needs :focus-visible, which a
    // simulated Tab does not set.
    const focus = (button: HTMLElement) => getComputedStyle(button).getPropertyValue("--color-focus").trim();
    await expect(focus(page)).toBe("#4b2ed6");
    await expect(focus(stage)).toBe("#fff");
  }
}`,...y.parameters?.docs?.source},description:{story:`The same button on the cream page and on the black stage. The stage is any element with
\`data-surface="stage"\` (the header, the footer, the phone menu): inside it the shadow turns pink
and 4px and the focus ring white, and the button is passed nothing.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "accent"
  },
  render: args => <div data-surface="poster" className="rounded-md bg-poster p-6">
      <Button {...args}>Sur l’affiche</Button>
    </div>,
  play: async ({
    canvas
  }) => {
    const button = canvas.getByRole("button", {
      name: "Sur l’affiche"
    });
    await expect(getComputedStyle(button).boxShadow).toContain("rgb(20, 18, 28) 3px 3px");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const {
      ring,
      colour,
      contrast
    } = await measureFocusRing(button);
    await expect(ring).toBe("solid 2px");
    await expect(colour).toBe("rgb(255, 255, 255)");
    await expect(contrast).toBeGreaterThanOrEqual(3);
  }
}`,...b.parameters?.docs?.source},description:{story:`On the violet-to-pink poster behind a public page's hero (\`data-surface="poster"\`) the focus
ring turns white, as on the stage, while the shadow stays ink. A violet ring vanishes on the
poster's violet end; white measures 3.3:1 against its pinkest colour and 8.4:1 on the violet.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: args => <div className="flex gap-4">
      <Button {...args}>
        <Plus aria-hidden="true" />
        Ajouter
      </Button>
      <Button {...args} variant="secondary">
        Suivant
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    "aria-disabled": true
  }
}`,...S.parameters?.docs?.source},description:{story:"`aria-disabled`, never the `disabled` attribute: a focused submit must keep its focus.",...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true,
    children: "Envoi…"
  }
}`,...C.parameters?.docs?.source},description:{story:`Busy and aria-disabled, with a spinner; clicks are ignored and the label keeps its width.`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  render: args => <Button {...args} asChild>
      <a href="#agenda">Voir l’agenda</a>
    </Button>
}`,...w.parameters?.docs?.source},description:{story:"`asChild` gives any element, here a link, the button's looks.",...w.parameters?.docs?.description}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvas
  }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button")).toHaveFocus();
  }
}`,...T.parameters?.docs?.source},description:{story:"Tab onto the button: the ring is the single `focus-ring` utility.",...T.parameters?.docs?.description}}}})))()}D();export{w as AsLink,S as Disabled,T as Focused,C as Loading,b as OnThePoster,y as OnTheStage,g as Primary,v as Sizes,_ as Variants,x as WithIcon,E as __namedExportsOrder,h as default};