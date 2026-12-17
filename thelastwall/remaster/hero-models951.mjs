// GLB basenames; weapon selects the existing motion family, never a second mesh.
// Vertical offsets are in scene units. All new rigs share hero-lis bind space.
const slash = new Set([1005,1006,1007,1012,1013,1015,1016,1018,1021,1022,1023,1024,1025,1027,1028]);
const sizes = {1003:1.29,1006:1.38,1012:1.37,1013:1.39,1015:1.38,1017:1.38,1018:1.38,1025:1.28};
export const heroModels = new Map();
for(let id=1001;id<=1030;id++){
 const model=id===1001?'hero-hank':id===1002?'hero-lila':'hero-'+id;
 const weapon=id===1001?'Shotgun':slash.has(id)?'Axe':'Rifle';
 heroModels.set(id,Object.freeze({model,weapon,signature:id,armor:'none',scale:sizes[id]??1.34,ground:0}));
}
const names=new Set(Array.from(heroModels.values(),row=>row.model));
export const signature=name=>names.has(name);
