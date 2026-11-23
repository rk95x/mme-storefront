// Uses the existing product's approved layouts; does not add a geometry layout.
export function normaliseEditorWording(product, config) {
 const next = {...config};
 if (product.modes?.length === 1 && product.modes[0] === 'NUMBER_ONLY') next.address = '';
 if (product.modes?.length === 1 && product.modes[0] === 'HOUSE_NAME_ONLY') next.number = '';
 return next;
}
export function editorWordingMode(product, config) {
 const inferred = !config.number ? 'HOUSE_NAME_ONLY' : !config.address ? 'NUMBER_ONLY' : 'NUMBER_AND_ADDRESS';
 const modes = product.modes || [];
 return modes.includes(inferred) ? inferred : modes.length === 1 ? modes[0] : inferred;
}
export function wordingProblem(product, config) {
 const mode = editorWordingMode(product, config);
 // Owner-confirmed 128 mm authority: retain existing canonical three-character limit.
 if ((product.id || product.productId) === 'number-only' && String(config.sizeId) === '128' && [...String(config.number || '').trim()].length > 3) return 'Simply Numbered at 128 mm supports up to three characters. Enter a shorter number to continue.';
 if (mode !== 'HOUSE_NAME_ONLY' && !String(config.number || '').trim()) return 'Enter your house number to personalise this sign.';
 if (mode !== 'NUMBER_ONLY' && !String(config.address || '').trim()) return mode === 'HOUSE_NAME_ONLY'
  ? 'Enter your house name to personalise this sign.'
  : 'This design needs a street or house name as well as your number. Add it below, or choose a number-only design.';
 return null;
}
export function customerViewerError(value) {
 const message = String(value?.message || value || '');
 if (message === 'ARCH_ADDRESS_REQUIRED') return 'This Arch design needs a street or house name as well as your number. Add it below, or choose a number-only design.';
 if (message === 'ARCH_NUMBER_FORMAT_UNSUPPORTED') return 'For this Arch design, enter one to four digits, optionally followed by a letter.';
 if (message === 'ARCH_WORDING_REQUIRES_REVIEW') return 'These details could not be fitted safely to this Arch design. Edit your wording or choose another size.';
 if (!message || /^[A-Z][A-Z0-9_]+(?::|$)/.test(message)) return 'We couldn’t prepare your sign just now. Your choices are retained. Please try again or return to the collection.';
 return message;
}

export function canonicalPreviewSaveItem(item,authority){
 if(!authority)return item;
 const keys=['productId','family','sizeId','number','address','face','back','fixing','scene','profile','version'];
 if(!keys.every(k=>item.config[k]===authority.requested?.[k])||authority.geometryHash!==item.browserPreview?.geometryHash||typeof authority.configuration?.number!=='string'||typeof authority.configuration?.address!=='string')throw Error('Canonical preview wording authority does not match the selected sign.');
 return {...item,config:{...item.config,number:authority.configuration.number,address:authority.configuration.address}};
}
