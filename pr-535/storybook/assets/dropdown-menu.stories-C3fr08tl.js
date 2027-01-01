import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./copy-Bw7RkmJ9.js";import{n as i,t as a}from"./trash-2-VsTIYQM_.js";import{a as o,i as s,n as c,o as l,r as u,t as d}from"./dropdown-menu-Bd_lBs3u.js";var f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),i(),l(),f=t(),{expect:p,userEvent:m,within:h}=__STORYBOOK_MODULE_TEST__,g={title:`Primitives/DropdownMenu`,component:d},_={render:()=>(0,f.jsxs)(d,{children:[(0,f.jsx)(o,{className:`rounded-button border-3 border-ink bg-white px-3 py-2 font-bold`,children:`Plus d’actions`}),(0,f.jsxs)(c,{children:[(0,f.jsxs)(u,{children:[(0,f.jsx)(r,{"aria-hidden":`true`}),`Dupliquer la carte`]}),(0,f.jsx)(s,{}),(0,f.jsxs)(u,{destructive:!0,children:[(0,f.jsx)(a,{"aria-hidden":`true`}),`Supprimer la carte`]})]})]}),play:async({canvasElement:e})=>{await m.click(h(e).getByRole(`button`));let t=h(e.ownerDocument.body);await p(await t.findByRole(`menu`)).toBeInTheDocument()}},v=[`Default`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => <DropdownMenu>
      <DropdownMenuTrigger className="rounded-button border-3 border-ink bg-white px-3 py-2 font-bold">
        Plus d’actions
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <Copy aria-hidden="true" />
          Dupliquer la carte
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive>
          <Trash2 aria-hidden="true" />
          Supprimer la carte
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  play: async ({
    canvasElement
  }) => {
    await userEvent.click(within(canvasElement).getByRole("button"));
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole("menu")).toBeInTheDocument();
  }
}`,..._.parameters?.docs?.source},description:{story:`Not modal: the page stays reachable, scroll is not locked and focus is not trapped.`,..._.parameters?.docs?.description}}}})))()}y();export{_ as Default,v as __namedExportsOrder,g as default};