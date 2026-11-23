// Original pause/resume implementation, independent of catalogue and renderer imports.
let preparationPaused=false;const preparationWaiters=new Set();
export function suspendCataloguePreparation(){preparationPaused=true;}
export function resumeCataloguePreparation(){preparationPaused=false;for(const resolve of preparationWaiters)resolve();preparationWaiters.clear();}
