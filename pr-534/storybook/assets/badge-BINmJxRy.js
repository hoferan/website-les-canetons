import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{f as t}from"./iframe-a10lo-2J.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./cn-DSiOH2oD.js";import{n as a,t as o}from"./dist-BPf149CQ.js";function s({tone:e=`neutral`,size:t=`md`,tint:n,icon:r,className:a,children:o,...s}){return(0,c.jsxs)(`span`,{"data-slot":`badge`,"data-tone":e,className:i(u({tone:e,size:t}),e===`tag`&&n?l[n]:null,a),...s,children:[r?(0,c.jsx)(`span`,{"aria-hidden":`true`,className:`inline-flex`,children:r}):null,o]})}var c,l,u;function d(){return(d=e((()=>{t(),a(),r(),c=n(),l={violet:`bg-tag-violet text-tag-violet-ink`,teal:`bg-tag-teal text-tag-teal-ink`,amber:`bg-tag-amber text-tag-amber-ink`,pink:`bg-tag-pink text-tag-pink-ink`,blue:`bg-tag-blue text-tag-blue-ink`,green:`bg-tag-green text-tag-green-ink`,coral:`bg-tag-coral text-tag-coral-ink`,gray:`bg-tag-gray text-tag-gray-ink`},u=o(`inline-flex max-w-full items-center gap-1 rounded-pill border px-2 py-0.5 whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0`,{variants:{tone:{neutral:`border-status-neutral-edge bg-status-neutral text-content`,tag:`border-transparent`,attention:`border-status-edge bg-status-attention text-content`,success:`border-status-edge bg-status-success text-content`,danger:`border-status-danger bg-status-danger text-content-on-status-danger`},size:{sm:`text-xs font-semibold`,md:`text-sm font-medium`}},defaultVariants:{tone:`neutral`,size:`md`}}),s.__docgenInfo={description:`The badge primitive (layer 2): a short status or category on a thing, such
as an event's tag, a draft, or an account nobody has used yet (#385).

Display only. It has no hover, focus or role: a filter or a toggle is a
button, and a count over an avatar is an Indicator. The text is always
there, so no tone means anything by colour alone (WCAG 1.4.1).

- \`neutral\`: a plain fact, such as "Public", "Brouillon" or "Membre".
- \`tag\`: an event tag, in its \`tint\`.
- \`attention\`: something somebody should look at or act on.
- \`success\`: done, such as "Payé".
- \`danger\`: a fault, such as a booking flagged as spam.

\`sm\` sits inside dense cards (12px/600), \`md\` beside body text (14px/500).
The caller keeps a badge out of an inline run of text: as a flex child it
takes its own height, while inline it would sit on the text's baseline.`,methods:[],displayName:`Badge`,props:{children:{required:!0,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:``},size:{required:!1,tsType:{name:`union`,raw:`"sm" | "md"`,elements:[{name:`literal`,value:`"sm"`},{name:`literal`,value:`"md"`}]},description:``,defaultValue:{value:`"md"`,computed:!1}},icon:{required:!1,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:`Decorative: the word carries the meaning, so the icon is hidden from assistive technology.`},tone:{defaultValue:{value:`"neutral"`,computed:!1},required:!1}}}})))()}export{d as n,s as t};