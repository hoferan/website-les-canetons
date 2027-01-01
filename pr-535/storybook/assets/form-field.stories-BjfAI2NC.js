import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{t as n}from"./select-DcTb2Kra.js";import{t as r}from"./primitives-CBtV0E69.js";import{t as i}from"./input-m3PqPQ-7.js";import{t as a}from"./textarea-BEidLA1K.js";function o(){return(0,c.jsx)(`span`,{"aria-hidden":`true`,className:`text-feedback-error`,children:`*`})}function s({id:e,label:t,badge:n,required:r=!1,hint:i,error:a,describedBy:s,invalid:l=!1,children:u}){let d=`${e}-error`,f=`${e}-hint`,p=[s??null,i?f:null,a?d:null].filter(Boolean).join(` `);return(0,c.jsxs)(`div`,{className:`flex flex-col gap-1`,children:[(0,c.jsxs)(`div`,{children:[(0,c.jsxs)(`label`,{htmlFor:e,children:[t,n?(0,c.jsxs)(c.Fragment,{children:[` `,n]}):null]}),r?(0,c.jsxs)(c.Fragment,{children:[` `,(0,c.jsx)(o,{})]}):null]}),u({id:e,required:r,"aria-invalid":a||l?!0:void 0,"aria-describedby":p||void 0}),i?(0,c.jsx)(`div`,{id:f,className:`text-sm text-content-muted`,children:i}):null,a?(0,c.jsx)(`span`,{id:d,className:`block text-sm text-feedback-error`,children:a}):null]})}var c;function l(){return(l=e((()=>{c=t(),o.__docgenInfo={description:`The star beside a required label.

\`aria-hidden\`: a screen reader already hears "required" from the control's
\`required\` attribute. The star sits beside the label, not inside it, so the
label's text stays "Nom" and every query by label still finds it.`,methods:[],displayName:`RequiredMark`},s.__docgenInfo={description:`A labelled form control with a hint and an error (layer 3, a composite).

It exists for the wiring that is easy to copy wrong: \`aria-invalid\`,
\`aria-describedby\` and the ids of the hint and error elements have to agree,
and a describedby pointing at a missing id announces nothing while no test or
browser complains. FormField writes that once, and hands the result to the
control through \`children\`.

It owns no value, no handlers and no translation: the label, hint and error
arrive as text. Anything that needs the app (turning a browser validity
state into a sentence in the visitor's language, say) happens before the
error reaches this component. The description order is outside ids, then the
hint, then the error, so a screen reader reads the rule and then what broke it.`,methods:[],displayName:`FormField`,props:{id:{required:!0,tsType:{name:`string`},description:`The control's id; the label, hint and error ids are derived from it.`},label:{required:!0,tsType:{name:`string`},description:`Visible label, already translated.`},badge:{required:!1,tsType:{name:`ReactNode`},description:`Sits inside the label after its text, so it is part of the accessible name.`},required:{required:!1,tsType:{name:`boolean`},description:"Adds the star beside the label and `required` on the control.",defaultValue:{value:`false`,computed:!1}},hint:{required:!1,tsType:{name:`ReactNode`},description:`Text that belongs to the field before anything goes wrong, such as a rule.`},error:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`What is wrong, already translated. Absent means the field is fine.`},describedBy:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`Ids of elements outside the field that describe it too, such as a group rule.`},invalid:{required:!1,tsType:{name:`boolean`},description:`Marks the field invalid when the error belongs to a group, not to this field.`,defaultValue:{value:`false`,computed:!1}},children:{required:!0,tsType:{name:`signature`,type:`function`,raw:`(control: FieldControlProps) => ReactNode`,signature:{arguments:[{type:{name:`signature`,type:`object`,raw:`{
  id: string;
  required: boolean;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0}},{key:`required`,value:{name:`boolean`,required:!0}},{key:`aria-invalid`,value:{name:`union`,raw:`true | undefined`,elements:[{name:`literal`,value:`true`},{name:`undefined`}],required:!0}},{key:`aria-describedby`,value:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}],required:!0}}]}},name:`control`}],return:{name:`ReactNode`}}},description:`Renders the control. It must spread everything it is given onto one element.`}}}})))()}var u,d,f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{r(),l(),u=t(),d={title:`Composites/FormField`,component:s,args:{id:`name`,label:`Nom`,children:e=>(0,u.jsx)(i,{...e})},decorators:[e=>(0,u.jsx)(`div`,{className:`w-80`,children:(0,u.jsx)(e,{})})],parameters:{docs:{description:{component:"FormField hands the control the attributes that have to agree (`id`, `required`, `aria-invalid`,\n`aria-describedby`); the control only spreads them. Label, hint and error are plain, already\ntranslated text: the component imports no i18n."}}}},f={},p={args:{required:!0}},m={args:{hint:`Comme sur votre carte de membre.`}},h={args:{error:`Nom est obligatoire`,required:!0}},g={args:{id:`email`,label:`Courriel`,required:!0,hint:`Nous ne l’utilisons que pour répondre.`,error:`Courriel n’est pas valide`,children:e=>(0,u.jsx)(i,{...e,type:`email`,defaultValue:`marie@`})}},_={args:{label:`Titre`,badge:(0,u.jsx)(`span`,{className:`text-sm text-content-muted`,children:`(FR)`})}},v={args:{invalid:!0}},y={args:{id:`section`,label:`Pupitre`,required:!0,error:`Pupitre est obligatoire`,children:e=>(0,u.jsxs)(n,{...e,defaultValue:``,children:[(0,u.jsx)(`option`,{value:``,children:`Choisir un pupitre`}),(0,u.jsx)(`option`,{value:`1`,children:`Cloches`}),(0,u.jsx)(`option`,{value:`2`,children:`Trompettes`})]})}},b={args:{id:`message`,label:`Message`,required:!0,hint:`1000 caractères au plus.`,error:`Message est obligatoire`,children:e=>(0,u.jsx)(a,{...e,rows:6})}},x=[`Default`,`Required`,`WithHint`,`WithError`,`HintAndError`,`WithBadge`,`InvalidInAGroup`,`WithASelect`,`WithATextarea`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    required: true
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    hint: "Comme sur votre carte de membre."
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    error: "Nom est obligatoire",
    required: true
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    id: "email",
    label: "Courriel",
    required: true,
    hint: "Nous ne l’utilisons que pour répondre.",
    error: "Courriel n’est pas valide",
    children: control => <Input {...control} type="email" defaultValue="marie@" />
  }
}`,...g.parameters?.docs?.source},description:{story:`The hint is read first, then the error: the rule, then what broke it.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Titre",
    badge: <span className="text-sm text-content-muted">(FR)</span>
  }
}`,..._.parameters?.docs?.source},description:{story:`A badge sits inside the label, so it is part of the control's accessible name.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    invalid: true
  }
}`,...v.parameters?.docs?.source},description:{story:"`invalid` marks a field that belongs to a group error, with no message of its own.",...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    id: "section",
    label: "Pupitre",
    required: true,
    error: "Pupitre est obligatoire",
    children: control => <Select {...control} defaultValue="">
        <option value="">Choisir un pupitre</option>
        <option value="1">Cloches</option>
        <option value="2">Trompettes</option>
      </Select>
  }
}`,...y.parameters?.docs?.source},description:{story:`A Select takes the same wiring as an Input: spread what the field hands it.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    id: "message",
    label: "Message",
    required: true,
    hint: "1000 caractères au plus.",
    error: "Message est obligatoire",
    children: control => <Textarea {...control} rows={6} />
  }
}`,...b.parameters?.docs?.source},description:{story:`A Textarea takes the same wiring too.`,...b.parameters?.docs?.description}}}})))()}S();export{f as Default,g as HintAndError,v as InvalidInAGroup,p as Required,y as WithASelect,b as WithATextarea,_ as WithBadge,h as WithError,m as WithHint,x as __namedExportsOrder,d as default};