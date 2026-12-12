#!/usr/bin/env python3
"""Compile immutable source lots to a native ES module (works offline and without JSON import attributes)."""
from pathlib import Path
import json,sys
from validate_dialogue_lots import validate
root=Path(__file__).resolve().parents[1]
paths=sorted((root/'docs/dialogos/lotes').glob('*.json'))
if not validate(paths):sys.exit(1)
rows=[{**x,'lot':int(p.name[:2])} for p in paths for x in json.loads(p.read_text(encoding='utf-8-sig'))]
# Explicit review: additional prerequisites not present in supplied metadata.
# Values are safe runtime gates, or a reserved unsupported gate when the engine
# does not track the named event. The source wording is never modified.
guards={
 'lider_first_meet_001':{'npc_state':'working'},
 'cacador_first_meet_001':{'current_action':'examining_tracks'},
 'artesao_first_meet_001':{'current_action':'repairing','repair_scraps_confirmed':True},
 'lider_first_meet_l02_001':{'npc_state':'socializing'},
 'agricultor_work_001':{'current_action':'sorting_seeds'},
 'agricultor_busy_004':{'current_action':'planting_row'},
 'pescador_work_002':{'current_action':'checking_net'},
 'cacador_work_002':{'current_action':'examining_tracks'},
 'artesao_work_002':{'current_action':'checking_rope'},
 'artesao_busy_005':{'current_action':'checking_joint'},
 'guardiao_work_002':{'current_action':'checking_trail'},
 'morador_work_002':{'current_action':'organizing_supplies'},
 'guardiao_day_off_005':{'patrol_replacement_confirmed':True},
 'agricultor_humor_003':{'memory_event':'weeded_this_morning'},
 'cacador_humor_004':{'memory_event':'quiet_tracking_today'},
 'morador_humor_004':{'memory_event':'forgot_cup_today'},
 'morador_humor_l05_0108':{'current_action':'organizing_supplies'},
 'agricultor_work_l05_0027':{'current_action':'organizing_tools'},
 'agricultor_work_l05_0031':{'memory_event':'plans_changed_today'},
 'cacador_work_l05_0059':{'current_action':'checking_return_route'},
 'cacador_work_l05_0063':{'memory_event':'walk_longer_than_planned'},
 'artesao_work_l05_0071':{'current_action':'organizing_workbench'},
 'artesao_work_l05_0079':{'current_action':'checking_rope'},
 'guardiao_work_l05_0091':{'current_action':'patrolling'},
 'guardiao_day_off_l05_0094':{'weather':'windy'},
 'morador_work_l05_0111':{'memory_event':'story_order_confused_today'},
 'artesao_humor_mata_l04_004':{'memory_event':'wood_selection_today'},
 'cacador_humor_mata_l04_009':{'memory_event':'nearly_tripped_today'},
 'guardiao_humor_mata_l04_020':{'memory_event':'leaf_noise_today'},
 'agricultor_humor_mata_l04_024':{'memory_event':'shade_shift_during_work'},
 'artesao_social_exchange_l05_0117':{'social_event':'shared_work_break'},
 'morador_social_exchange_l05_0130':{'social_event':'shelter_confirmed'},
 'artesao_social_exchange_l05_0131':{'weather_event':'material_damp_confirmed'},
 'guardiao_social_exchange_l05_0134':{'social_event':'passage_visibility_measured'},
 'lider_social_exchange_l02_075':{'social_event':'task_status_confirmed'},
 'agricultor_social_exchange_l03_058':{'social_event':'task_delay_confirmed'},
 'pescador_social_exchange_l03_059':{'patrol_result':'clear'},
 'pescador_social_exchange_l03_064':{'weather_event':'weather_affected_tasks'},
}
# Location-specific warnings require a real landmark association, not just a species.
for r in rows:
 if r['context'] in {'danger','danger_witnessed','danger_reported'}:
  w=r.get('when',{}); extra={'threat_active':True}
  txt=r['text'].lower()
  if 'vi ' in txt or 'viu ' in txt or 'enxerg' in txt:
   # "não vi" is instead a report (if explicitly tagged)
   if 'threat_source' not in w: extra['threat_source']='witnessed'
  if 'avisaram' in txt or 'ouvi de' in txt or 'disseram' in txt:extra['threat_source']='reported'
  if any(t in txt for t in ['pedras','ferramentas','trilha','caminho','adiante','passagem']):extra['threat_landmark_confirmed']=True
  guards.setdefault(r['id'],{}).update(extra)
for r in rows:
 if r['id'] in guards:r['review']=guards[r['id']]
groups={}
for row in rows:
 if 'story_stage' in row.get('when',{}):groups.setdefault(row['when']['biography_fact'],[]).append(row)
for key,group in groups.items():
 if sorted(r['when']['story_stage'] for r in group)!=[1,2,3,4,5] or len({(r['role'],r['voice']) for r in group})!=1:sys.exit('Biografia inválida: '+key)
out=root/'js/data/npcDialogueCatalog.js'
source='// Gerado por tools/build_npc_dialogues.py. Não editar manualmente.\nexport const NPC_DIALOGUES = Object.freeze('+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+');\n'
# Stable line per row for diffs/readability.
source=source.replace('},{"id":','},\n{"id":')
if '--check' in sys.argv:
 if not out.exists() or out.read_text(encoding='utf-8')!=source:sys.exit('Catálogo desatualizado')
else:out.write_text(source,encoding='utf-8')
print(len(rows),'entradas compiladas;',len(guards),'com pré-requisitos adicionais.')
