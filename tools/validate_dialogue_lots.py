#!/usr/bin/env python3
"""Valida lotes recebidos sem alterar texto ou declarar condições implementadas."""
import json, re, sys
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
ROLES={'lider','agricultor','pescador','cacador','artesao','guardiao','morador','curandeiro','coletor','any'}
VOICES={'reserved','warm','practical','playful','any'}
PLACEHOLDERS={'player','npc','village','friend','resource','item','amount','missing'}
# Extensões futuras ficam no relatório, não são ignoradas para liberar uma fala.
CONDITIONS={'povo','biome','weather','time','threat','reputation','known','quest','quest_state','item','stock','role_other','current_action','biography_fact','npc_state','meeting_status','memory_event','patrol_result','social_bond','social_event','threat_active','threat_source','age_group','ground','incident_status','item_state','npc_encounter_confirmed','route_state','social_situation','story_stage','tide','visibility','visitor_arrival_confirmed','visitor_state','weather_event','story_disclosed','healer_available','npc_action','knowledge_state','legend_id','trade_item','stock_available','village_reserve_protected','trade_offer_validated','ingredients_ready','patient_state','trade_blocker','trade_requested','teacher_available','preparation_mode','npc_function','preparation_available','salt_available','ritual_potion_available','ritual_state'}
def validate(paths):
    ids=set(); errors=[]; counts=Counter(); conditions=Counter(); texts={}; duplicates=[]
    for p in paths:
        try: lot=json.loads(p.read_text(encoding='utf-8-sig'))
        except (OSError,ValueError) as e: errors.append(f'{p.name}: {e}');continue
        if not isinstance(lot,list):errors.append(f'{p.name}: esperado array');continue
        for j,row in enumerate(lot):
            prefix=f'{p.name}:{j+1}'
            if not isinstance(row,dict):errors.append(f'{prefix}: entrada inválida');continue
            id=row.get('id')
            if not isinstance(id,str) or not re.fullmatch(r'[a-z0-9_]{1,100}',id) or id in ids:errors.append(f'{prefix}: ID inválido/duplicado {id}')
            elif id:ids.add(id)
            if row.get('role') not in ROLES or row.get('voice') not in VOICES:errors.append(f'{prefix}: papel ou voz desconhecida')
            context=row.get('context')
            if not isinstance(context,str) or not re.fullmatch(r'[a-z][a-z0-9_]*',context):errors.append(f'{prefix}: contexto inválido')
            when=row.get('when',{})
            if not isinstance(when,dict):errors.append(f'{prefix}: when não é objeto');when={}
            for k,v in when.items():
                conditions[k]+=1
                if k not in CONDITIONS:errors.append(f'{prefix}: condição nova não documentada: {k}')
                if not isinstance(v,(str,bool,int,float,list)) or isinstance(v,list) and (not v or any(not isinstance(z,(str,bool,int,float)) for z in v)):errors.append(f'{prefix}: valor inválido em {k}')
            pending_pair=context=='social_exchange' and p.name.startswith('08-') and not row.get('reply')
            if pending_pair:counts['pending_pairs']+=1
            is_pair=context=='social_exchange' and not pending_pair
            if bool(row.get('reply'))!=is_pair:errors.append(f'{prefix}: reply incompatível com contexto')
            for field in ['text']+(['reply'] if is_pair else []):
                t=row.get(field)
                if not isinstance(t,str) or not 1<=len(t.strip())<=220:errors.append(f'{prefix}: {field} vazio ou >220 caracteres');continue
                for key in re.findall(r'\{([^{}]+)\}',t):
                    if key not in PLACEHOLDERS:errors.append(f'{prefix}: placeholder desconhecido {key}')
                normalized=' '.join(t.lower().split())
                if normalized in texts:duplicates.append((texts[normalized],id))
                texts[normalized]=id
            counts['entries']+=1;counts['pairs']+=is_pair;counts['lines']+=1+is_pair
        print(f'{p.name}: {len(lot)} entradas')
    print(dict(counts));print('Condições encontradas:',', '.join(sorted(conditions)))
    if duplicates:print('Revisar duplicatas literais:',duplicates)
    if errors: print('\n'.join(errors),file=sys.stderr);return False
    print('OK — formato, IDs, textos, pares e condições. Elegibilidade narrativa depende do motor.')
    return True
if __name__=='__main__':
    paths=[Path(p) for p in sys.argv[1:]] or sorted((ROOT/'docs/dialogos/lotes').glob('*.json'))
    sys.exit(0 if validate(paths) else 1)
