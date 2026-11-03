export function choicesMatch(item,values){return !!item&&Object.entries(values).every(([key,value])=>item.config[key]===value);}
export function canAcceptPreview(item,values,displayedAsset){return item?.status==='READY'&&!!item.asset&&choicesMatch(item,values)&&displayedAsset===item.asset;}
