import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./surface-OXM_ohYo.js";var i,a,o,s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),i=t(),{expect:a,userEvent:o}=__STORYBOOK_MODULE_TEST__,s={title:`Primitives/Surface`,component:r,args:{children:`Répétition, mercredi 19 h`}},c={},l={args:{variant:`feature`,children:`Nous rejoindre`}},u={args:{variant:`form`,padding:`lg`,children:`Vos coordonnées`}},d={args:{variant:`placeholder`,children:`Nouveau rôle`}},f={render:()=>(0,i.jsxs)(`ul`,{className:`grid grid-cols-2 gap-5 bg-yellow p-6`,children:[(0,i.jsx)(r,{as:`li`,variant:`feature`,tilt:`left`,children:`Les Canetons`}),(0,i.jsx)(r,{as:`li`,variant:`feature`,tilt:`right`,children:`Le comité`})]})},p={render:()=>(0,i.jsx)(`ul`,{className:`bg-yellow p-6`,children:(0,i.jsx)(`li`,{children:(0,i.jsx)(r,{asChild:!0,interactive:!0,variant:`feature`,tilt:`left`,children:(0,i.jsxs)(`a`,{href:`#comite`,children:[(0,i.jsx)(`span`,{className:`font-display text-xl`,children:`Le comité`}),(0,i.jsx)(`span`,{className:`block`,children:`Nous écrire, et qui fait quoi.`})]})})})}),play:async({canvas:e})=>{await o.tab();let t=e.getByRole(`link`);await a(t).toHaveFocus();let n=getComputedStyle(t);await a(n.outlineStyle).toBe(`solid`),await a(n.outlineWidth).toBe(`2px`)}},m={render:()=>(0,i.jsxs)(`div`,{className:`grid gap-5 sm:grid-cols-2`,children:[(0,i.jsx)(r,{"data-testid":`list`,children:`list`}),(0,i.jsx)(r,{variant:`feature`,"data-testid":`feature`,children:`feature`}),(0,i.jsx)(r,{variant:`form`,padding:`lg`,"data-testid":`form`,children:`form`}),(0,i.jsx)(r,{variant:`placeholder`,"data-testid":`placeholder`,children:`placeholder`})]}),play:async({canvas:e})=>{let t=[`list`,`feature`,`form`,`placeholder`].map(t=>{let n=getComputedStyle(e.getByTestId(t));return[n.borderTopLeftRadius,n.borderTopWidth,n.borderTopStyle].join(` `)});await a(t).toEqual([`18px 2px solid`,`18px 3px solid`,`18px 3px solid`,`18px 2px dashed`])}},h=[`List`,`Feature`,`Form`,`Placeholder`,`Tilted`,`Interactive`,`Variants`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "feature",
    children: "Nous rejoindre"
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "form",
    padding: "lg",
    children: "Vos coordonnées"
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "placeholder",
    children: "Nouveau rôle"
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => <ul className="grid grid-cols-2 gap-5 bg-yellow p-6">
      <Surface as="li" variant="feature" tilt="left">
        Les Canetons
      </Surface>
      <Surface as="li" variant="feature" tilt="right">
        Le comité
      </Surface>
    </ul>
}`,...f.parameters?.docs?.source},description:{story:`Tiles on a coloured band lean one way, then the other.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <ul className="bg-yellow p-6">
      <li>
        <Surface asChild interactive variant="feature" tilt="left">
          <a href="#comite">
            <span className="font-display text-xl">Le comité</span>
            <span className="block">Nous écrire, et qui fait quoi.</span>
          </a>
        </Surface>
      </li>
    </ul>,
  play: async ({
    canvas
  }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link");
    await expect(link).toHaveFocus();
    const style = getComputedStyle(link);
    await expect(style.outlineStyle).toBe("solid");
    await expect(style.outlineWidth).toBe("2px");
  }
}`,...p.parameters?.docs?.source},description:{story:`A whole tile that is one link. The play function tabs to it and checks the
focus ring is drawn, two pixels wide, in the focus colour.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="grid gap-5 sm:grid-cols-2">
      <Surface data-testid="list">list</Surface>
      <Surface variant="feature" data-testid="feature">
        feature
      </Surface>
      <Surface variant="form" padding="lg" data-testid="form">
        form
      </Surface>
      <Surface variant="placeholder" data-testid="placeholder">
        placeholder
      </Surface>
    </div>,
  play: async ({
    canvas
  }) => {
    const looks = ["list", "feature", "form", "placeholder"].map(id => {
      const style = getComputedStyle(canvas.getByTestId(id));
      return [style.borderTopLeftRadius, style.borderTopWidth, style.borderTopStyle].join(" ");
    });
    await expect(looks).toEqual(["18px 2px solid", "18px 3px solid", "18px 3px solid", "18px 2px dashed"]);
  }
}`,...m.parameters?.docs?.source},description:{story:`Every variant side by side. The play function measures that they share one
radius, and each one's edge: 2px for a list row, 3px for a tile and a form
panel, and a dashed 2px for the placeholder.`,...m.parameters?.docs?.description}}}})))()}g();export{l as Feature,u as Form,p as Interactive,c as List,d as Placeholder,f as Tilted,m as Variants,h as __namedExportsOrder,s as default};