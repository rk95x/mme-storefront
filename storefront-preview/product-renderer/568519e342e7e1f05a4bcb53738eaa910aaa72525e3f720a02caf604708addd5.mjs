// Native form validation remains authoritative; these hints persist beside the field.
export function installFieldHints(root){
 const hints={number:'Enter your house or caravan number.',street:'Enter the street, house or caravan name for your sign.',email:'Enter a valid email address for your private saved-design link.'};
 const invalid=e=>{const input=e.target;if(!hints[input.name])return;let hint=input.closest('label')?.querySelector('.mme-field-error');if(!hint){hint=document.createElement('span');hint.className='mme-field-error';hint.id='mme-hint-'+input.name;input.closest('label')?.append(hint)}hint.textContent=hints[input.name];input.setAttribute('aria-invalid','true');const ids=new Set((input.getAttribute('aria-describedby')||'').split(' ').filter(Boolean));ids.add(hint.id);input.setAttribute('aria-describedby',[...ids].join(' '))};
 const input=e=>{const field=e.target;if(field.validity?.valid){field.removeAttribute('aria-invalid');const hint=field.closest('label')?.querySelector('.mme-field-error');if(hint)hint.textContent=''}};
 root.addEventListener('invalid',invalid,true);root.addEventListener('input',input);return()=>{root.removeEventListener('invalid',invalid,true);root.removeEventListener('input',input)};
}
