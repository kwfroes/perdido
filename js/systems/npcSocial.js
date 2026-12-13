import {socialAffinityDelta,socialPreference} from './npcPersonality.js';
import {recordIdentityEvent} from './npcIdentity.js';
// Encontros sociais: o vínculo é durável; a conversa corrente é efêmera.
// Somente pares presentes, disponíveis e com linha de visão podem conversar.
import { lineOfSight } from '../engine/perception.js';
import { trace, clamp } from './agentMind.js';

export const SOCIAL = Object.freeze({ radius: 48, duration: 4, cooldown: 60, playerCooldown: 60, limit: 16 });
const validTime = (t, now) => Number.isFinite(t) && t >= 0 && t <= now;
export function restoreSocial(data, n, villagers, now) {
  const out = { relations: {}, player: { count: 0, last: null } };
  const p = data?.player;
  if (p && validTime(p.last, now) && Number.isInteger(p.count) && p.count > 0)
    out.player = { count: Math.min(999, p.count), last: p.last };
  const allowed = new Set(villagers.filter(q => q !== n && q.village === n.village).map(q => q.id));
  for (const [id, r] of Object.entries(data?.relations || {}).slice(0, SOCIAL.limit * 4)) {
    if (!allowed.has(id) || !validTime(r?.last, now) || !Number.isInteger(r.count) || r.count < 0 || !(r.count>0||Number.isInteger(r.helped)&&r.helped>0) || !Number.isFinite(r.affinity)) continue;
    out.relations[id] = { count: Math.min(999, r.count), last: r.last, affinity: clamp(r.affinity), ...(Number.isInteger(r.helped)&&r.helped>0?{helped:Math.min(999,r.helped)}:{}) };
    if (Object.keys(out.relations).length >= SOCIAL.limit) break;
  }
  return out;
}
export function socialOf(n) { return n.social ||= { relations: {}, player: { count: 0, last: null } }; }
export function relation(n, other) { return socialOf(n).relations[other.id]; }
function record(n, other, now) {
  const rels = socialOf(n).relations, prev = rels[other.id];
  if (!prev && Object.keys(rels).length >= SOCIAL.limit) {
    const oldest = Object.keys(rels).sort((a,b) => rels[a].last - rels[b].last || a.localeCompare(b))[0];
    delete rels[oldest];
  }
  rels[other.id] = { count: Math.min(999, (prev?.count || 0) + 1), last: now, affinity: clamp((prev?.affinity ?? (n.home === other.home ? 20 : 8)) + socialAffinityDelta(n)), ...(prev?.helped?{helped:prev.helped}:{}) };
  n.mind.needs.social = clamp(n.mind.needs.social - 12);
  recordIdentityEvent(n,'npc_encounter',now,other.id);
  trace(n.mind, 'social', 'conversou com ' + other.name, now);
}
// A entrega de ajuda gera vínculo, não uma conversa fictícia.
export function recordAssistance(a,b,now){
  for(const [n,other] of [[a,b],[b,a]]){
    recordIdentityEvent(n,n===a?'help_given':'help_received',now,other.id);
    const rels=socialOf(n).relations,prev=rels[other.id];
    if(!prev&&Object.keys(rels).length>=SOCIAL.limit){
      const oldest=Object.keys(rels).sort((a,b)=>rels[a].last-rels[b].last||a.localeCompare(b))[0];delete rels[oldest];
    }
    rels[other.id]={count:prev?.count||0,helped:Math.min(999,(prev?.helped||0)+1),last:now,affinity:clamp((prev?.affinity??(n.home===other.home?20:8))+socialAffinityDelta(n,true))};
  }
}
export function talkWithPlayer(n, now) {
  const p = socialOf(n).player;
  const known = p.count > 0;
  const fresh = p.last === null || now - p.last >= SOCIAL.playerCooldown;
  if (fresh) {
    p.count = Math.min(999, p.count + 1); p.last = now;
    n.mind.needs.social = clamp(n.mind.needs.social - 15);
  }
  return { known, fresh, count: p.count };
}
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const ready = (a, physics) => a._socialReady && !a.hidden && !a.moving && !(a.talking > 0) && physics.bodies.has(a);
const near = (a,b,physics) => (!(a.task?.type==='family'||b.task?.type==='family')||a.task?.type==='family'&&b.task?.type==='family'&&a.home===b.home)&& (!a._invite||a._invite.partner===b.id)&&(!b._invite||b._invite.partner===a.id)&&a !== b && a.village === b.village && distance(a,b) < SOCIAL.radius &&
  lineOfSight(physics.collision,a.x,a.y-2,b.x,b.y-2);
const due = (a,b,now) => {
  const t = Math.max(relation(a,b)?.last ?? -Infinity,relation(b,a)?.last ?? -Infinity);
  return now-t >= SOCIAL.cooldown;
};
function face(a,b) { a.face=[b.x-a.x,b.y-a.y]; }
export function stepSocial(npcs, physics, dt, now, existing = []) {
  const candidates = npcs.filter(n => ready(n,physics));
  const available = new Set(candidates), occupied = new Set(), pairs = [];
  // Mantém compromisso já iniciado, se ambos continuam disponíveis.
  for (const pair of existing) {
    const {a,b} = pair;
    if (!available.has(a)||!available.has(b)||occupied.has(a)||occupied.has(b)||!near(a,b,physics)) continue;
    occupied.add(a); occupied.add(b);
    pair.elapsed += dt;
    if (pair.elapsed >= SOCIAL.duration) { record(a,b,now);record(b,a,now);continue; }
    pairs.push(pair);
  }
  // Novos pares: proximidade e afinidade; desempate por ID estável.
  const edges = [];
  for (const a of candidates) {
    for (const body of physics.query({x:a.x-SOCIAL.radius,y:a.y-SOCIAL.radius,w:2*SOCIAL.radius,h:2*SOCIAL.radius})) {
      const b=body.agent;
      if(body.kind!=='npc'||!available.has(b)||String(a.id)>=String(b.id)||occupied.has(a)||occupied.has(b)||!near(a,b,physics)||!due(a,b,now))continue;
      const score=(relation(a,b)?.affinity||0)+(relation(b,a)?.affinity||0)+(a.home===b.home?15:0)-distance(a,b)+socialPreference(a,b)+socialPreference(b,a);
      edges.push({a,b,score});
    }
  }
  edges.sort((a,b)=>b.score-a.score||String(a.a.id).localeCompare(String(b.a.id))||String(a.b.id).localeCompare(String(b.b.id)));
  for (const {a,b} of edges) {
    if(occupied.has(a)||occupied.has(b))continue;
    occupied.add(a);occupied.add(b);pairs.push({a,b,elapsed:0});
  }
  for (const n of npcs) n._socialPartner=null;
  for (const {a,b} of pairs) {
    a._socialPartner=b;b._socialPartner=a;
    a.state=b.state='SOCIALIZING';face(a,b);face(b,a);
  }
  return pairs;
}
