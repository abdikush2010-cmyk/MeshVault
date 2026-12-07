export function LoadingFrame({label,variant='cart'}){
  const catalog=variant==='catalog';
  const checkout=variant==='checkout';
  return <div className={'loading-frame loading-'+variant} role="status" aria-label={label}>
    <div className={catalog?'loading-products':'loading-lines'} aria-hidden="true">
      {Array.from({length:catalog?6:checkout?1:3},(_,index)=><div className="loading-card" key={index}>
        {!checkout&&<span className="loading-shape loading-image"/>}
        <div className="loading-copy"><span className="loading-shape"/><span className="loading-shape short"/>{checkout&&<span className="loading-shape loading-field"/>}</div>
      </div>)}
    </div>
    {!catalog&&<div className="loading-summary" aria-hidden="true"><span className="loading-shape"/><span className="loading-shape short"/></div>}
  </div>;
}
