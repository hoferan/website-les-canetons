import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,r,t as i}from"./levels-aN9hh-94.js";import{n as a,t as o}from"./x-DBQ3it6j.js";import{n as s,t as c}from"./cn-DSiOH2oD.js";import{t as l}from"./primitives-CBtV0E69.js";import{t as u}from"./icon-button-CVnqkP_z.js";function d({level:e=`info`,children:t,className:r,dismiss:a}){return(0,f.jsxs)(`div`,{"data-notice-level":e,className:c(`grid grid-cols-[3rem_1fr_auto] overflow-hidden rounded-surface border border-line bg-panel text-ink`,r),children:[(0,f.jsx)(`span`,{"data-notice-column":``,className:c(`grid place-items-center`,i[e].fill),children:(0,f.jsx)(n,{level:e,size:`sm`})}),(0,f.jsx)(`div`,{className:`min-w-0 self-center p-3`,children:t}),a?(0,f.jsx)(`div`,{className:`self-center pr-1`,children:(0,f.jsx)(u,{type:`button`,variant:`quiet`,icon:o,label:a.label,onClick:a.onDismiss})}):null]})}var f;function p(){return(p=e((()=>{a(),s(),r(),l(),f=t(),d.__docgenInfo={description:`A note to the reader, in the flow of the page, at one of the toast's four
levels (ADR 0042): the same icon on the same disc, in front of the same
column colour, so a level means the same thing in both places.

It informs and never gates: what it explains stays fully usable underneath.
Something that hides a control is a dialog, a guard or an empty state.

Flat, in a light frame: no shadow and no clock, because it sits in the page
and not above it. An ink frame made it read as one more card next to the
members' list cards; André picked the light one from mocks on #376.

No \`role="alert"\` or \`role="status"\`: live regions announce a change, and
most notices are on the page before the reader arrives, so a live region
would interrupt a screen-reader user with a paragraph they were about to
reach. A notice that answers an action goes inside a live region its caller
renders beforehand, since a region that mounts with its text in it is not
announced.`,methods:[],displayName:`Notice`,props:{level:{required:!1,tsType:{name:`union`,raw:`"success" | "info" | "warning" | "error"`,elements:[{name:`literal`,value:`"success"`},{name:`literal`,value:`"info"`},{name:`literal`,value:`"warning"`},{name:`literal`,value:`"error"`}]},description:`Info unless said otherwise (ADR 0042).`,defaultValue:{value:`"info"`,computed:!1}},children:{required:!0,tsType:{name:`ReactNode`},description:``},className:{required:!1,tsType:{name:`string`},description:``},dismiss:{required:!1,tsType:{name:`signature`,type:`object`,raw:`{ label: string; onDismiss: () => void }`,signature:{properties:[{key:`label`,value:{name:`string`,required:!0}},{key:`onDismiss`,value:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}},required:!0}}]}},description:`Shows a ✕, only where the screen lets the notice be dismissed. The label
is the ✕'s accessible name, in the page's language.`}}}})))()}export{p as n,d as t};