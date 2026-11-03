// Visual order is deliberately independent of worker, viewport and edit priority.
export function nextReveal(cards, items, revealed) {
  for (const card of cards) {
    if (card.hidden) continue;
    const item = items[card.dataset.product];
    if (!item || revealed.get(item.product) === item.revision) continue;
    if (['AWAITING_ASSET', 'NEEDS_DETAILS', 'EXCLUDED', 'QUALIFICATION_REQUIRED'].includes(item.status)) continue;
    if (item.status === 'FAILED') return item;
    // A re-edit keeps its previous image and must not hold the initial catalogue hostage.
    if (revealed.has(item.product) && item.status !== 'READY') continue;
    // Initial personalised images retain the approved catalogue order.
    return item.status === 'READY' && item.asset ? item : null;
  }
  return null;
}

// A pending position is explicitly acknowledged before later completed photographs play.
// Its accepted job is still polled and automatically replaces the example when ready.
export function deferredPosition(cards,items,seen,waiting,now){
 const pending=cards.filter(c=>!c.hidden).map(c=>items[c.dataset.product]).filter(i=>i&&seen.get(i.product)!==i.revision&&!['AWAITING_ASSET','NEEDS_DETAILS','EXCLUDED','QUALIFICATION_REQUIRED'].includes(i.status));
 const first=pending[0];if(!first||!['QUEUED','RENDERING','PREPARING'].includes(first.status))return null;
 const key=first.product+':'+first.revision;if(!waiting.has(key))waiting.set(key,now);
 return pending.slice(1).some(i=>i.status==='READY'&&i.asset&&i.imageReadyUtc)?first:null;
}
