import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";var n,r,i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n=t(),{expect:r,within:i}=__STORYBOOK_MODULE_TEST__,a={title:`Foundations/Scales`,parameters:{docs:{description:{component:`The type, radius and shadow scales from tokens.css (#398). Every size on
the site is one of these steps; tools/design-scales.test.mjs and
web/e2e/scales.spec.ts fail on any other.

Each sample's play function reads back the computed value, so a step
changed in tokens.css shows up here as well as on the page.`}}}},o=[{name:`text-xs`,className:`text-xs`,px:12},{name:`text-sm`,className:`text-sm`,px:14},{name:`text-base`,className:`text-base`,px:16},{name:`text-lg`,className:`text-lg`,px:18},{name:`text-xl`,className:`text-xl`,px:20},{name:`text-2xl`,className:`text-2xl`,px:24},{name:`text-3xl`,className:`text-3xl`,px:30},{name:`text-4xl`,className:`text-4xl`,px:36},{name:`text-5xl`,className:`text-5xl`,px:48},{name:`text-8xl (hero)`,className:`text-8xl`,px:96},{name:`text-9xl (hero)`,className:`text-9xl`,px:128}],s=[{name:`rounded-sm · control`,className:`rounded-sm`,px:`6px`},{name:`rounded-md · button`,className:`rounded-md`,px:`12px`},{name:`rounded-lg · surface`,className:`rounded-lg`,px:`18px`},{name:`rounded-full · pill`,className:`rounded-full`,px:`3.35544e+07px`}],c=[{name:`shadow-raised`,className:`shadow-raised`},{name:`shadow-raised-sm`,className:`shadow-raised-sm`},{name:`shadow-raised-pressed`,className:`shadow-raised-pressed`},{name:`shadow-overlay`,className:`shadow-overlay`}],l={render:()=>(0,n.jsx)(`ul`,{className:`flex flex-col gap-3 text-content`,children:o.map(({name:e,className:t,px:r})=>(0,n.jsxs)(`li`,{className:`flex items-baseline gap-4`,children:[(0,n.jsxs)(`span`,{className:`w-36 shrink-0 font-mono text-xs text-content-muted`,children:[e,` · `,r,`px`]}),(0,n.jsx)(`span`,{"data-step":r,className:`${t} leading-none whitespace-nowrap`,children:`Canetons`})]},e))}),play:async({canvasElement:e})=>{for(let t of e.querySelectorAll(`[data-step]`))await r(getComputedStyle(t).fontSize).toBe(`${t.dataset.step}px`)}},u={render:()=>(0,n.jsx)(`ul`,{className:`flex flex-wrap gap-6 text-content`,children:s.map(({name:e,className:t,px:r})=>(0,n.jsxs)(`li`,{className:`flex flex-col items-center gap-2`,children:[(0,n.jsx)(`span`,{"data-step":r,role:`img`,"aria-label":e,className:`${t} block size-20 border-3 border-ink bg-yellow`}),(0,n.jsx)(`span`,{className:`font-mono text-xs text-content-muted`,children:e})]},e))}),play:async({canvasElement:e})=>{for(let t of i(e).getAllByRole(`img`))await r(getComputedStyle(t).borderTopLeftRadius).toBe(t.dataset.step)}},d={render:()=>(0,n.jsx)(`ul`,{className:`flex flex-wrap gap-8 bg-ground p-6 text-content`,children:c.map(({name:e,className:t})=>(0,n.jsxs)(`li`,{className:`flex flex-col items-center gap-3`,children:[(0,n.jsx)(`span`,{className:`${t} block size-20 rounded-md border-3 border-ink bg-panel`}),(0,n.jsx)(`span`,{className:`font-mono text-xs text-content-muted`,children:e})]},e))})},f={render:()=>(0,n.jsx)(`ul`,{"data-surface":`stage`,className:`flex flex-wrap gap-8 bg-stage p-6 text-white`,children:c.slice(0,3).map(({name:e,className:t})=>(0,n.jsxs)(`li`,{className:`flex flex-col items-center gap-3`,children:[(0,n.jsx)(`span`,{className:`${t} block size-20 rounded-md border-3 border-ink bg-panel`}),(0,n.jsx)(`span`,{className:`font-mono text-xs text-white/70`,children:e})]},e))})},p=[`Type`,`Radius`,`Shadow`,`ShadowOnStage`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <ul className="flex flex-col gap-3 text-content">
      {TYPE.map(({
      name,
      className,
      px
    }) => <li key={name} className="flex items-baseline gap-4">
          <span className="w-36 shrink-0 font-mono text-xs text-content-muted">
            {name} · {px}px
          </span>
          <span data-step={px} className={\`\${className} leading-none whitespace-nowrap\`}>
            Canetons
          </span>
        </li>)}
    </ul>,
  play: async ({
    canvasElement
  }) => {
    for (const sample of canvasElement.querySelectorAll<HTMLElement>("[data-step]")) {
      await expect(getComputedStyle(sample).fontSize).toBe(\`\${sample.dataset.step}px\`);
    }
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <ul className="flex flex-wrap gap-6 text-content">
      {RADIUS.map(({
      name,
      className,
      px
    }) => <li key={name} className="flex flex-col items-center gap-2">
          <span data-step={px} role="img" aria-label={name} className={\`\${className} block size-20 border-3 border-ink bg-yellow\`} />
          <span className="font-mono text-xs text-content-muted">{name}</span>
        </li>)}
    </ul>,
  play: async ({
    canvasElement
  }) => {
    for (const sample of within(canvasElement).getAllByRole("img")) {
      await expect(getComputedStyle(sample).borderTopLeftRadius).toBe(sample.dataset.step);
    }
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <ul className="flex flex-wrap gap-8 bg-ground p-6 text-content">
      {SHADOW.map(({
      name,
      className
    }) => <li key={name} className="flex flex-col items-center gap-3">
          <span className={\`\${className} block size-20 rounded-md border-3 border-ink bg-panel\`} />
          <span className="font-mono text-xs text-content-muted">{name}</span>
        </li>)}
    </ul>
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => <ul data-surface="stage" className="flex flex-wrap gap-8 bg-stage p-6 text-white">
      {SHADOW.slice(0, 3).map(({
      name,
      className
    }) => <li key={name} className="flex flex-col items-center gap-3">
          <span className={\`\${className} block size-20 rounded-md border-3 border-ink bg-panel\`} />
          <span className="font-mono text-xs text-white/70">{name}</span>
        </li>)}
    </ul>
}`,...f.parameters?.docs?.source},description:{story:`On the stage, the raised shadows turn pink and the small one grows to 4px.`,...f.parameters?.docs?.description}}}})))()}m();export{u as Radius,d as Shadow,f as ShadowOnStage,l as Type,p as __namedExportsOrder,a as default};