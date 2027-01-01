import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{r as n,t as r}from"./dist-C12i1rVE.js";function i({style:e,...t}){return(0,a.jsx)(r,{theme:`light`,className:`toaster group`,style:{"--width":`380px`,...e},...t})}var a;function o(){return(o=e((()=>{n(),a=t(),i.__docgenInfo={description:`Vendored from shadcn/ui and rewritten.

The registry version imports useTheme from \`next-themes\`, a Next.js package.
This app has a single light look (ADR 0022), so next-themes is not installed
and the theme is fixed.

Every toast is a \`ToastCard\` raised through \`raiseToast\` (./toast.tsx), which
sonner renders unstyled, so no toast class names are set here. Sonner keeps
the stack, the swipe, the live region and the position. The width is the
card's, 380px from ADR 0042's mock-up; below 600px sonner spans the screen.`,methods:[],displayName:`Toaster`}})))()}o();export{i as Toaster};