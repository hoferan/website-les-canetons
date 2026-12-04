import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./pencil-BaxveTJp.js";import{n as i,t as a}from"./indicator-FlX4xwIH.js";function o({name:e}){return(0,s.jsx)(`button`,{type:`button`,"aria-label":e,className:`flex size-touch items-center justify-center rounded-full border-3 border-ink bg-white text-sm font-bold`,children:(0,s.jsx)(r,{"aria-hidden":`true`,className:`size-4`})})}var s,c,l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),i(),s=t(),{expect:c}=__STORYBOOK_MODULE_TEST__,l={title:`Primitives/Indicator`,component:a,args:{children:(0,s.jsx)(o,{name:`Modifier le texte, sans allemand`})}},u={},d={args:{count:3,color:`pink`,children:(0,s.jsx)(o,{name:`Mon compte, 3 messages non lus`})}},f={args:{count:120,color:`danger`,ring:`white`,children:(0,s.jsx)(o,{name:`120 messages`})},play:async({canvasElement:e})=>{await c(e.querySelector(`[data-indicator-mark]`)).toHaveTextContent(`99+`)}},p={args:{show:!1},play:async({canvasElement:e})=>{await c(e.querySelector(`[data-indicator]`)).not.toBeNull(),await c(e.querySelector(`[data-indicator-mark]`)).toBeNull()}},m=[`cyan`,`pink`,`lime`,`yellow`,`violet`,`danger`,`ink`],h={render:()=>(0,s.jsx)(`div`,{className:`flex flex-wrap gap-6`,children:m.map(e=>(0,s.jsx)(a,{color:e,count:4,children:(0,s.jsx)(o,{name:e})},e))})},g={render:()=>(0,s.jsxs)(`div`,{className:`flex flex-wrap gap-6`,children:[[`sm`,`md`,`lg`].map(e=>(0,s.jsx)(a,{size:e,children:(0,s.jsx)(o,{name:`dot ${e}`})},`dot-${e}`)),[`sm`,`md`,`lg`].map(e=>(0,s.jsx)(a,{size:e,count:12,color:`pink`,children:(0,s.jsx)(o,{name:`count ${e}`})},`count-${e}`))]})},_={render:()=>(0,s.jsx)(`div`,{className:`flex flex-wrap gap-6`,children:[`ink`,`white`,`none`].map(e=>(0,s.jsx)(a,{ring:e,color:`danger`,children:(0,s.jsx)(o,{name:`ring ${e}`})},e))})},v={render:()=>(0,s.jsxs)(`div`,{className:`flex flex-wrap gap-6`,children:[[`top-right`,`top-left`,`bottom-right`,`bottom-left`].map(e=>(0,s.jsx)(a,{position:e,children:(0,s.jsx)(o,{name:e})},e)),(0,s.jsx)(a,{count:2,color:`pink`,offset:{x:-2,y:4},children:(0,s.jsx)(o,{name:`offset`})})]})},y=[`Dot`,`Count`,`CountOverMax`,`Hidden`,`Colours`,`Sizes`,`Rings`,`PositionsAndOffset`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{}`,...u.parameters?.docs?.source},description:{story:`The default: a cyan dot with an ink ring over the top right corner.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    count: 3,
    color: "pink",
    children: <Host name="Mon compte, 3 messages non lus" />
  }
}`,...d.parameters?.docs?.source},description:{story:'A count, as the account menu shows unread messages. Above `max` it reads "99+".',...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    count: 120,
    color: "danger",
    ring: "white",
    children: <Host name="120 messages" />
  },
  play: async ({
    canvasElement
  }) => {
    await expect(canvasElement.querySelector("[data-indicator-mark]")).toHaveTextContent("99+");
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    show: false
  },
  play: async ({
    canvasElement
  }) => {
    await expect(canvasElement.querySelector("[data-indicator]")).not.toBeNull();
    await expect(canvasElement.querySelector("[data-indicator-mark]")).toBeNull();
  }
}`,...p.parameters?.docs?.source},description:{story:`Hidden, or a count of zero: the host keeps its wrapper and does not move.`,...p.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-6">
      {COLOURS.map(color => <Indicator key={color} color={color} count={4}>
          <Host name={color} />
        </Indicator>)}
    </div>
}`,...h.parameters?.docs?.source},description:{story:`Every colour. A light fill takes ink figures, a dark one white.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:'{\n  render: () => <div className="flex flex-wrap gap-6">\n      {(["sm", "md", "lg"] as const).map(size => <Indicator key={`dot-${size}`} size={size}>\n          <Host name={`dot ${size}`} />\n        </Indicator>)}\n      {(["sm", "md", "lg"] as const).map(size => <Indicator key={`count-${size}`} size={size} count={12} color="pink">\n          <Host name={`count ${size}`} />\n        </Indicator>)}\n    </div>\n}',...g.parameters?.docs?.source},description:{story:`The three sizes, as a dot and as a count.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-6">
      {(["ink", "white", "none"] as const).map(ring => <Indicator key={ring} ring={ring} color="danger">
          <Host name={\`ring \${ring}\`} />
        </Indicator>)}
    </div>
}`,..._.parameters?.docs?.source},description:{story:`The rings: ink on the page, white on a dark host, or none.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-6">
      {(["top-right", "top-left", "bottom-right", "bottom-left"] as const).map(position => <Indicator key={position} position={position}>
          <Host name={position} />
        </Indicator>)}
      <Indicator count={2} color="pink" offset={{
      x: -2,
      y: 4
    }}>
        <Host name="offset" />
      </Indicator>
    </div>
}`,...v.parameters?.docs?.source},description:{story:"Each corner, then the same corner nudged by `offset`.",...v.parameters?.docs?.description}}}})))()}b();export{h as Colours,d as Count,f as CountOverMax,u as Dot,p as Hidden,v as PositionsAndOffset,_ as Rings,g as Sizes,y as __namedExportsOrder,l as default};