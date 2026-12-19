// Stable preference keys are shared with the account validator.
export const cuisines={cn:['中式','Chinese'],west:['西式','Western'],fusion:['融合菜','Fusion']};
export const regions={
 all:['全部中餐','All regions'],sn:['陕 · 陕西','Shaanxi'],gd:['粤 · 广东','Guangdong'],sc:['川 · 四川','Sichuan'],hn:['湘 · 湖南','Hunan'],
 js:['苏 · 江苏','Jiangsu'],zj:['浙 · 浙江','Zhejiang'],fj:['闽 · 福建','Fujian'],sd:['鲁 · 山东','Shandong'],ah:['徽 · 安徽','Anhui'],
 bj:['京 · 北京','Beijing'],hb:['鄂 · 湖北','Hubei'],yn:['滇 · 云南','Yunnan'],db:['东北','Northeast'],xj:['新 · 新疆','Xinjiang'],home:['家常中餐','Home cooking']
};
export const fusionKinds={all:['全部融合','All fusion'],eastwest:['中西结合','East meets West'],asia:['亚洲混搭','Asian fusion'],local:['跨菜系','Regional blends']};
export const cuisineOf=s=>Object.hasOwn(cuisines,s.cuisine)?s.cuisine:'cn';
export const subgroups=style=>style==='cn'?regions:style==='fusion'?fusionKinds:null;
export function groupOf(s){
 const groups=subgroups(cuisineOf(s));
 return groups&&Object.hasOwn(groups,s.flavour)?s.flavour:'all';
}
export const recipeGroup=r=>subgroups(r.cuisine)?.[r.flavour]||cuisines[r.cuisine];
export function inCuisine(s,r){
 const style=cuisineOf(s),group=groupOf(s);
 return r.cuisine===style&&(group==='all'||r.flavour===group);
}
export const suitsDiet=(r,diet)=>r.diet==='p'||diet==='vegetarian'&&r.diet==='v'||!['plant','vegetarian'].includes(diet);
