import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./createLucideIcon-I8nzdMlj.js";import{n as i,t as a}from"./badge-BINmJxRy.js";var o,s;function c(){return(c=e((()=>{n(),o=[[`path`,{d:`m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3`,key:`wmoenq`}],[`path`,{d:`M12 9v4`,key:`juzpu7`}],[`path`,{d:`M12 17h.01`,key:`p32p05`}]],s=r(`triangle-alert`,o)})))()}var l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{c(),i(),l=t(),{expect:u}=__STORYBOOK_MODULE_TEST__,d={title:`Primitives/Badge`,component:a,args:{children:`Brouillon`}},f={},p={args:{tone:`attention`,size:`sm`,children:`Provisoire`}},m={args:{tone:`success`,size:`sm`,children:`Payé`}},h={args:{tone:`danger`,size:`sm`,children:`Suspecte`}},g={args:{tone:`attention`,icon:(0,l.jsx)(s,{}),children:`Jamais utilisé`}},_=[`violet`,`teal`,`amber`,`pink`,`blue`,`green`,`coral`,`gray`],v={render:()=>(0,l.jsx)(`div`,{className:`flex flex-wrap gap-2`,children:_.map(e=>(0,l.jsx)(a,{tone:`tag`,tint:e,children:e},e))})},y={render:()=>(0,l.jsx)(`div`,{className:`flex flex-col gap-3`,children:[`sm`,`md`].map(e=>(0,l.jsxs)(`div`,{"data-size":e,className:`flex flex-wrap items-start gap-2`,children:[(0,l.jsx)(a,{size:e,children:`Public`}),(0,l.jsx)(a,{size:e,tone:`attention`,children:`Provisorisch`}),(0,l.jsx)(a,{size:e,tone:`success`,children:`Bezahlt`}),(0,l.jsx)(a,{size:e,tone:`danger`,children:`Verdächtig`}),_.map(t=>(0,l.jsx)(a,{size:e,tone:`tag`,tint:t,children:t},t)),(0,l.jsx)(a,{size:e,tone:`attention`,icon:(0,l.jsx)(s,{}),children:`Jamais utilisé`})]},e))}),play:async({canvasElement:e})=>{for(let[t,n]of[[`sm`,22],[`md`,26]]){let r=[...e.querySelectorAll(`[data-size="${t}"] [data-slot="badge"]`)];await u(r).toHaveLength(13);let i=new Set(r.map(e=>{let t=getComputedStyle(e);return[t.fontSize,t.fontWeight,t.paddingTop,t.paddingLeft,t.borderTopWidth].join(` `)}));await u(i.size).toBe(1);for(let e of r)await u(e.getBoundingClientRect().height).toBe(n)}}},b=[`Neutral`,`Attention`,`Success`,`Danger`,`WithIcon`,`Tags`,`SizesAndTones`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    tone: "attention",
    size: "sm",
    children: "Provisoire"
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    tone: "success",
    size: "sm",
    children: "Payé"
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    tone: "danger",
    size: "sm",
    children: "Suspecte"
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    tone: "attention",
    icon: <AlertTriangle />,
    children: "Jamais utilisé"
  }
}`,...g.parameters?.docs?.source},description:{story:`The icon is decoration: the word says it, and the icon is hidden from a screen reader.`,...g.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-2">
      {TINTS.map(tint => <Badge key={tint} tone="tag" tint={tint}>
          {tint}
        </Badge>)}
    </div>
}`,...v.parameters?.docs?.source},description:{story:`Every event tag tint.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-3">
      {(["sm", "md"] as const).map(size => <div key={size} data-size={size} className="flex flex-wrap items-start gap-2">
          <Badge size={size}>Public</Badge>
          <Badge size={size} tone="attention">
            Provisorisch
          </Badge>
          <Badge size={size} tone="success">
            Bezahlt
          </Badge>
          <Badge size={size} tone="danger">
            Verdächtig
          </Badge>
          {TINTS.map(tint => <Badge key={tint} size={size} tone="tag" tint={tint}>
              {tint}
            </Badge>)}
          <Badge size={size} tone="attention" icon={<AlertTriangle />}>
            Jamais utilisé
          </Badge>
        </div>)}
    </div>,
  play: async ({
    canvasElement
  }) => {
    for (const [size, height] of [["sm", 22], ["md", 26]] as const) {
      const badges = [...canvasElement.querySelectorAll(\`[data-size="\${size}"] [data-slot="badge"]\`)];
      // Four tones, eight tints and the icon example, so a check over nothing fails.
      await expect(badges).toHaveLength(13);
      const looks = new Set(badges.map(badge => {
        const style = getComputedStyle(badge);
        return [style.fontSize, style.fontWeight, style.paddingTop, style.paddingLeft, style.borderTopWidth].join(" ");
      }));
      await expect(looks.size).toBe(1);
      for (const badge of badges) {
        await expect(badge.getBoundingClientRect().height).toBe(height);
      }
    }
  }
}`,...y.parameters?.docs?.source},description:{story:`Both sizes in every tone and every tag tint, with and without an icon. Axe
holds each one's text to 4.5:1, the small size included. A size has one
height, weight and padding whatever its tone, because every tone keeps a 1px
border; the play function measures it.`,...y.parameters?.docs?.description}}}})))()}x();export{p as Attention,h as Danger,f as Neutral,y as SizesAndTones,m as Success,v as Tags,g as WithIcon,b as __namedExportsOrder,d as default};