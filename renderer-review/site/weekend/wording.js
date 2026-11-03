export function exampleMatches(config,number,address){
 if(!config)return false;
 const norm=x=>String(x??'').trim().toUpperCase();
 return norm(config.number)===norm(number)&&(!norm(config.address)||norm(config.address)===norm(address));
}
