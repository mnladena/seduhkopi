export type Grind = 'fine'|'medium'|'coarse';
export type Recipe = {dose:number; temperature:number; grind:Grind};
export const standard: Recipe = {dose:15, temperature:93, grind:'medium'};
export const targets = [{time:10,water:45},{time:55,water:105},{time:85,water:165},{time:115,water:225}];
export const windows = [[0,10],[40,55],[70,85],[100,115]];
export const duration=165;
export const goal = targets[targets.length-1];
export const ratio = goal.water / standard.dose;
export class Brew {
  seconds=0; water=0; pouring=false; finished=false; checkpoints:number[]=[]; outside=0;
  constructor(public recipe:Recipe) {}
  tick(dt:number) {
    if(this.finished || !Number.isFinite(dt) || dt<=0) return;
    let remaining=Math.min(dt,duration-this.seconds);
    while(remaining>1e-7){
      const boundary=[10,40,55,70,85,100,115,165].find(t=>t>this.seconds+1e-7)??165;
      const step=Math.min(remaining,boundary-this.seconds);
      if(step<=0) break;
      if(this.pouring){const amount=Math.min(250-this.water,step*4.5); this.water+=amount; if(!windows.some(([a,b])=>this.seconds>=a-1e-7&&this.seconds<b-1e-7)) this.outside+=amount;}
      this.seconds+=step; remaining-=step;
      if(Math.abs(this.seconds-boundary)<1e-7)this.seconds=boundary;
      if(targets.some(t=>t.time===this.seconds)&&this.checkpoints.length<targets.filter(t=>t.time<=this.seconds).length)this.checkpoints.push(this.water);
    }
    if(this.seconds>=duration-1e-7){this.seconds=duration;this.finished=true;this.pouring=false;}
  }
  score(){const r=this.recipe;const penalty=Math.abs(r.dose-standard.dose)*3+Math.abs(r.temperature-standard.temperature)*2+(r.grind===standard.grind?0:12)+Math.abs(this.water/r.dose-ratio)*3+targets.reduce((s,t,i)=>s+Math.abs((this.checkpoints[i]??0)-t.water)*.15,0)+this.outside*.3;return Math.max(0,Math.min(100,Math.round(100-penalty)));}
}
