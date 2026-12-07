export function EmptyState({icon:Icon,title,children,inline=false}){
  return <div className={inline?'empty-inline':'empty'}>
    {Icon&&<span className="icon-tile"><Icon size={inline?18:24} aria-hidden="true"/></span>}
    {inline?<p>{title}</p>:<h2>{title}</h2>}
    {children}
  </div>;
}
