// Browser counterpart of core/motion.hpp. Retarget never resets velocity.
export class Spring {
 constructor(value=466){this.value=value;this.target=value;this.velocity=0;this.mass=1;this.stiffness=260;this.damping=30;}
 step(dt){
  if(!Number.isFinite(dt)||dt<0)throw new Error('Invalid timestep');
  const y=this.value-this.target,a=this.damping/(2*this.mass),d=a*a-this.stiffness/this.mass;
  if(Math.abs(d)<1e-8){const b=this.velocity+a*y,e=Math.exp(-a*dt);this.value=this.target+(y+b*dt)*e;this.velocity=(b-a*(y+b*dt))*e;}
  else if(d<0){const w=Math.sqrt(-d),b=(this.velocity+a*y)/w,c=Math.cos(w*dt),s=Math.sin(w*dt),e=Math.exp(-a*dt);this.value=this.target+e*(y*c+b*s);this.velocity=e*((-a*y+w*b)*c+(-a*b-w*y)*s);}
  else{const r1=-a+Math.sqrt(d),r2=-a-Math.sqrt(d),c1=(this.velocity-r2*y)/(r1-r2),c2=y-c1;this.value=this.target+c1*Math.exp(r1*dt)+c2*Math.exp(r2*dt);this.velocity=c1*r1*Math.exp(r1*dt)+c2*r2*Math.exp(r2*dt);}
  if(Math.abs(this.value-this.target)<.01&&Math.abs(this.velocity)<.01){this.value=this.target;this.velocity=0;}
 }
}
