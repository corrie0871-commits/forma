// Metres, Y up, +Z forward. Fixed length two-link IK keeps loaded hands,
// supporting feet, chair and mat contacts independent of the viewing angle.
export const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
export const sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1));
export const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],down=[0,-1,0];
export const d=Math.PI/180,sin=a=>Math.sin(a*d),cos=a=>Math.cos(a*d);
export const along=(a,b,f)=>add(a,sub(b,a),f);
export const clamp=a=>Math.min(1,Math.max(0,a)),ease=a=>.5-.5*Math.cos(Math.PI*clamp(a));
export function ik(base,end,pole,A,B){
 const axis=unit(sub(end,base)),reach=Math.max(Math.abs(A-B)+.001,Math.min(A+B-.0001,len(sub(end,base))));
 const axis2=unit(add(pole,axis,-dot(pole,axis)));
 const along=(A*A-B*B+reach*reach)/(2*reach);
 return [add(add(base,axis,along),axis2,Math.sqrt(Math.max(0,A*A-along*along))),add(base,axis,reach)];
}
