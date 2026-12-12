import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHARACTERS, CHARACTER_ORDER} from '../js/data/characters.js';
import {Skills, SKILLS, initialSkillState} from '../js/systems/skills.js';
import {ProgressMixin} from '../js/game/progress.js';
import {Player} from '../js/entities/player.js';
import {RiverMixin} from '../js/game/river.js';
import {CanoeMixin} from '../js/game/canoe.js';
import {Vitals} from '../js/systems/vitals.js';
import {sheetFor} from '../js/ui/charsel.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const id of CHARACTER_ORDER){
 const c=CHARACTERS[id];
 const traits=Object.values(c.traits);
 assert.equal(traits.reduce((a,b)=>a+b),216);
 assert.equal(traits.filter(v=>v>50).length,2);
 assert.equal(traits.filter(v=>v<50).length,1);
 assert.equal(traits.filter(v=>v===50).length,1);
 assert.deepEqual(Object.values(c.initialSkills).sort(),[1,1,2]);
 const skill=new Skills(initialSkillState(c.initialSkills));
 assert.equal(Object.values(skill.xp).reduce((a,b)=>a+b),140);
 assert.ok(Object.values(skill.pending).every(x=>x===0));
 assert.ok(Object.values(skill.gained).every(x=>x===0));
 assert.equal(skill.journal.length,0);
 for(const k of Object.keys(SKILLS))assert.equal(skill.level(k),c.initialSkills[k]??0);
 const player=new Player(0,0,id), g={player,vitals:new Vitals(c.traits),applySkillEffects:ProgressMixin.prototype.applySkillEffects,sb:ProgressMixin.prototype.sb};
 ProgressMixin.prototype.initSkills.call(g,null);
 assert.deepEqual(g.skills.toJSON(),skill.toJSON());
 close(g.vitals.skillEffort,1-skill.bonus('exploracao'));
 // Save de jogo já iniciado e legado sem XP não recebem experiência outra vez.
 g.skills.add('fogo',17);const saved=g.skills.toJSON();
 ProgressMixin.prototype.initSkills.call(g,{skills:saved});assert.deepEqual(g.skills.toJSON(),saved);
 ProgressMixin.prototype.initSkills.call(g,{});assert.ok(Object.values(g.skills.xp).every(x=>x===0));
 const sheet=sheetFor(id);assert.equal(sheet.skills.length,3);assert.equal(sheet.talent.name,c.talent.name);
 assert.ok(page.includes(c.role)&&page.includes(c.talent.name));
 // O talento da Nawa só afeta os modos de furtividade.
 for(const posture of ['stand','crouch','crawl']){
  player.setPosture(posture);
  close(player.stealthNoise,player.postureProfile.noise*(id==='female'&&posture!=='stand'?.9:1));
 }
 // Correnteza verdadeira (incluindo carga), sem alterar a corrente no mundo.
 for(const swimming of [true,false]){
  Object.assign(player,{x:0,y:0,wading:!swimming,swimming:swimming});
  const river={player,currentAt:()=>[20,0],river:{strongT:0},collision:{moveFoot:(x,y,w,h,dx,dy)=>({x:x+dx,y:y+dy})}};
  const load=RiverMixin.prototype.pushPlayer.call(river,1,-10,0);
  const speed=swimming?(id==='male'?18:20):10;
  close(player.x,speed);close(load,swimming?1+speed/32:1);
 }
 // Mateus: duração local, custo e ganho intactos; sem bônus no mar.
 for(const h of [null,{level:1},{level:2}]){
  const session={player,boat:{sailing:false},portForBoat:()=>h};
  const normal=h?.level===2?10:h?15:30;
  const repair=CanoeMixin.prototype.repairProfile.call(session,false);
  close(repair.minutes,normal*(id==='explorer_m'?.9:1));
  assert.deepEqual(repair.cost,{madeira:h?1:2,corda:1});
  close(repair.frac,h?.level===2?.5:.25);
  assert.equal(CanoeMixin.prototype.repairProfile.call(session,true).minutes,60);
 }
}
console.log('OK | 4 perfis, orçamento, níveis, XP, saves, UI, furtividade, correntezas e manutenção');
