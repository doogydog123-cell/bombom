"""World-lab progression only. Original static item values; synthetic combat/XP mapping."""
STATS=('STR','CON','WIS','INT')
# Slot assignments are lab decisions, not recovered original class restrictions.
KITS={'기사':(150,210,410),'투사':(90,210),'로그':(150,240),'헌터':(120,240),'궁수':(240,), '마법사':(30,270,470),'소환사':(30,270,470),'사제':(30,270,470)}
SLOTS={30:'weapon',90:'weapon',120:'weapon',150:'weapon',210:'armor',240:'armor',270:'armor',410:'offhand',470:'offhand'}
SHOP={str(i+1):dict(price=20 if slot=="weapon" else 15,base=str(i)) for i,slot in SLOTS.items()}
SLOTS.update({i+1:slot for i,slot in list(SLOTS.items())})
def catalog(source):
    by_id={i['relative_slot']:i for i in source['items']}
    return {str(i):dict(id=str(i),name=by_id[i]['name']['text'],slot=slot,stats=by_id[i]['static_stat_values']) for i,slot in SLOTS.items()}
def shop(job,items):
    return [dict(**items[i],price=v["price"]) for i,v in SHOP.items() if int(v["base"]) in KITS[job]]
def migrate(c):
    c.setdefault('growth',dict(stats={s:0 for s in STATS},owned=[],equipped={},kit=False))
def view(c,items):
    g=c['growth']; level=1+c['xp']//50; points=(level-1)*3-sum(g['stats'].values()); a=g['stats']; v={k:0 for k in ('attack','spell','defense','hp','mp','attack_speed_raw')}
    for i in g['equipped'].values():
        for k,n in items[i]['stats'].items():v[k]+=n
    return dict(level=level,points=points,stats=a,owned=[items[i] for i in g['owned']],equipped=g['equipped'],kit=g['kit'],attack=20+a['STR']+v['attack'],spell=30+a['INT']+v['spell'],defense=v['defense'],maxHp=100+5*a['CON']+v['hp'],maxMp=100+5*a['WIS']+v['mp'],attackSpeedRaw=v['attack_speed_raw'])
