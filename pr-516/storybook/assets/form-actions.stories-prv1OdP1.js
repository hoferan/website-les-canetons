import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{t as n}from"./button-CaXEpzWX.js";import{t as r}from"./primitives-CBtV0E69.js";import{n as i,t as a}from"./form-actions-BniDKrYx.js";var o,s,c,l,u;function d(){return(d=e((()=>{r(),i(),o=t(),s={title:`Composites/FormActions`,component:a,decorators:[e=>(0,o.jsx)(`div`,{className:`max-w-2xl`,children:(0,o.jsx)(e,{})})],parameters:{docs:{description:{component:`The one footer for every form and dialog. The confirm comes first, then
Cancel, then a quiet action, which goes to the far end from \`sm\`. On a
phone the buttons stack full width with the confirm on top; switch the
viewport to see it.`}}}},c={args:{children:(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(n,{size:`lg`,children:`Enregistrer`}),(0,o.jsx)(n,{size:`lg`,variant:`secondary`,children:`Annuler`})]})}},l={args:{children:(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(n,{size:`lg`,children:`Enregistrer`}),(0,o.jsx)(n,{size:`lg`,variant:`secondary`,children:`Annuler`}),(0,o.jsx)(n,{size:`lg`,variant:`quiet`,children:`Réinitialiser`})]})}},u=[`SaveAndCancel`,`WithQuietAction`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    children: <>
        <Button size="lg">Enregistrer</Button>
        <Button size="lg" variant="secondary">
          Annuler
        </Button>
      </>
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    children: <>
        <Button size="lg">Enregistrer</Button>
        <Button size="lg" variant="secondary">
          Annuler
        </Button>
        <Button size="lg" variant="quiet">
          Réinitialiser
        </Button>
      </>
  }
}`,...l.parameters?.docs?.source},description:{story:`A quiet reset sits at the far end of the row.`,...l.parameters?.docs?.description}}}})))()}d();export{c as SaveAndCancel,l as WithQuietAction,u as __namedExportsOrder,s as default};