"""Lab-only skill behavior. No original coefficient or key assignment is claimed."""
# key E leaves T free for interaction. Original candidate names are displayed separately.
E={
 '기사':dict(name='방어 태세 (시험)',kind='guard',mana=12,cooldown=8,duration=4),
 '투사':dict(name='강력한 일격 (시험)',kind='hit',mana=15,cooldown=5,range=120,base=42,stat='attack'),
 '로그':dict(name='기습 공격 (시험)',kind='hit',mana=12,cooldown=4,range=135,base=26,stat='attack'),
 '헌터':dict(name='원거리 사격 (시험)',kind='hit',mana=12,cooldown=4,range=260,base=24,stat='attack'),
 '궁수':dict(name='집중 사격 (시험)',kind='hit',mana=18,cooldown=6,range=300,base=48,stat='attack'),
 '마법사':dict(name='강화 주문 (시험)',kind='hit',mana=20,cooldown=5,range=240,base=45,stat='spell'),
 '소환사':dict(name='마력 투사 (시험)',kind='hit',mana=14,cooldown=4,range=210,base=30,stat='spell'),
 '사제':dict(name='주변 파티 치유 (시험)',kind='heal',mana=18,cooldown=6,range=150,base=30),
}
