import json
P=[]
def plan(dit,fond,objets,fx=(),**k):P.append({"dit":dit,"fond":fond,"fx":list(fx),"objets":objets,**k})
g=lambda img,taille=800,**k:{"img":img,"taille":taille,**k}
plan("[intense] Ton *cadeau*","noir",[g("paquet",860,rot=-5)],["glitch"])
plan("de Noël,","rouge",[g("homme-paquet",900,y=930,rot=2)])
plan("revendu avant *midi* ?","noir",[g("paquet-pattes",860,y=930,entre="gauche",vx=40)],["vitesse"])
plan("*390~000*{Trois cent quatre-vingt-dix mille}","noir",[{"chiffre":"390 000","unite":"ANNONCES","px":290,"pxu":200,"pas":2}],["calme"])
plan("annonces déjà en *ligne,*","rouge",[g("montagne",940,y=930,entre="bas")])
plan("l'an dernier, le 25{vingt-cinq} décembre","froid",[g("santa",920,y=930)],["neige"])
plan("à *11h30,*{onze heures trente,}","noir",[g("reveil",860,y=930,secoue=5)])
plan("rien que sur *Rakuten.*","rouge",[g("crieur",940,y=930,entre="droite")])
plan("Et toi, si tu fais pareil,","noir",[g("photographe",920,y=930)])
plan("qu'est-ce que tu *risques* ?","rouge",[g("piege",940,y=930)],["flash"],impact=0)
plan("[tense] D'abord, ton *appli*","noir",[g("tel-oeil",900,y=930,zoom=.08)])
plan("compte tes *ventes.*","rouge",[g("boulier",920,y=930)])
plan("À partir de *30*{trente} dans l'année,","noir",[{"compteur":{"de":0,"a":30,"duree":1.0},"px":620,"y":900}],["calme"])
plan("ou plus de *2~000~€*{deux mille euros} encaissés,","noir",[{"mot":"+2 000 €","px":240,"y":545,"entre":"pop"},g("sac",680,y=1090,entre="haut")])
plan("elle envoie ton total","rouge",[g("avion",860,entre="gauche",vx=70,vy=-40,rot=-6)],["vitesse"])
plan("aux *impôts.*","noir",[g("percepteur",940,y=930,zoom=.08)],["flash"],impact=0)
plan("[serious] Mais un cadeau","rouge",[g("pull",840,y=930,rot=-3)])
plan("dont tu ne veux plus,","noir",[g("grimace",920,y=930)])
plan("à moins de 5~000~€,{cinq mille euros,}","noir",[{"mot":"MOINS DE|5 000 €","px":250,"couleurs":["blanc","rouge"],"y":900,"entre":"pop"}])
plan("ce n'est *pas imposable.*","rouge",[g("poches-vides",940,y=930)],["glitch"])
plan("[whispering] Le vrai *danger…*","noir",[g("porte",920,y=930,zoom=.07)],["calme"])
plan("[intense] c'est ta *tante.*","rouge",[g("tante",940,y=930)],["flash"],impact=0)
plan("[fast-paced] Dans un sondage pour eBay,","noir",[g("micro",860,y=930,rot=6)])
plan("une personne sur *trois*","rouge",[{"mot":"1 SUR 3","px":290,"y":560,"entre":"pop"},g("trois",820,y=1080,entre="bas")])
plan("a peur de *vexer*","noir",[g("coeur",800,y=930)],["glitch"])
plan("celui qui offre.","rouge",[g("tante-offre",920,y=930)])
plan("Et *62~%*{soixante-deux pour cent}","noir",[{"chiffre":"62","unite":"POUR CENT","px":470,"pxu":175}],["calme"])
plan("ont déjà fait *semblant* d'aimer !","rouge",[g("masque-triste",920,y=930)])
plan("[serious] Pourtant, parmi les revendeurs,","noir",[g("marteau",860,y=930,rot=-4)])
plan("37~%{trente-sept pour cent} veulent payer","rouge",[{"mot":"37 %","px":390,"entre":"pop"}])
plan("leurs *factures.*","noir",[g("factures",940,y=930,secoue=2)])
plan("[angry] Et ta tante, alors ?","rouge",[g("tante",1000,y=960,miroir=True,zoom=.12)])
plan("Près d'une personne sur *deux*","noir",[{"mot":"1 SUR 2","px":290,"y":560,"entre":"pop"},g("pomme",620,y=1080,entre="bas")])
plan("serait *heureuse*","rouge",[g("tante-joie",940,y=930)],["flash"],impact=0)
plan("que tu revendes son cadeau","noir",[g("paquet-pattes",860,y=930,miroir=True,entre="droite",vx=-60)],["vitesse"])
plan("pour t'offrir ce dont tu as *vraiment besoin.*","rouge",[g("bottes",880,y=930)])
plan("[calm] Alors, tu risques quoi ?","noir",[g("piege",700,y=720,rot=-4),{"viseur":1,"taille":230,"y":740,"a":"quoi"}])
plan("Au pire… le même *pull*","rouge",[g("pull",880,y=930,rot=4)],["glitch"])
plan("l'an *prochain !*","froid",[g("pull",520,x=290,y=640,rot=-9,entre="haut",a=0),g("pull",520,x=760,y=840,rot=7,entre="haut",a=.15),g("pull",520,x=360,y=1150,rot=-3,entre="haut",a=.3)],["neige"])
plan("Abonne-toi à *La~Notif* !","rouge",[g("homme-pull",900,y=960),{"ondes":430,"y":900,"a":"La Notif"}],["flash"],impact=0)
H=lambda s:{"sujet":s,"format":"haut"}; L=lambda s:{"sujet":s,"format":"large"}
AUNT="An elderly aunt with a big grey hair bun, round glasses and a lace collar dress, "
G={
"paquet":L("A single rectangular Christmas gift box wrapped in striped paper with a very large ribbon bow and a sprig of holly, three-quarter view, close-up"),
"homme-paquet":H("A gentleman in an elegant three-piece suit whose head is replaced by a wrapped gift box with a ribbon bow on top, bust portrait, front view"),
"paquet-pattes":"A wrapped gift box with a ribbon bow running fast to the right on two human legs wearing trousers and leather shoes, no arms, no head, comical",
"montagne":L("A huge mountain pile of many wrapped gift boxes with ribbons, stacked in a big heap"),
"santa":H("Santa Claus with a long white beard and fur-trimmed coat, bust view, looking in shock at an open pocket watch in front of his face"),
"reveil":"An antique twin-bell alarm clock ringing, tilted, blank dial with only two clock hands and no numbers",
"crieur":"A town crier in a tricorn hat and long coat, mouth wide open shouting, one hand cupped beside his mouth, bust view",
"photographe":"A forty-year-old man with a full beard and receding hair wearing a plain sweater, crouching, secretly taking a picture of a wrapped gift box on the floor with his smartphone, side view",
"piege":L("A large open steel bear trap with sharp teeth, a small wrapped gift box with a ribbon placed in the middle as bait"),
"tel-oeil":H("A modern smartphone standing upright with one giant realistic human eye filling the whole screen, staring at the viewer"),
"boulier":L("An antique wooden abacus counting frame with rows of round beads, front view"),
"sac":"A bulging cloth money sack tied with a rope, coins spilling out of a tear",
"avion":L("A paper airplane folded from a sheet of paper, flying to the right, side view"),
"percepteur":H("A stern tax collector in a top hat and black frock coat, bust view, one eye hugely enlarged behind a big round magnifying glass held in front of his face"),
"pull":"An ugly knitted Christmas sweater with long sleeves, decorated with big fir trees, snowflakes and pompoms, laid flat, front view, nobody wearing it",
"grimace":"A modern young man with short dark hair, bust view, disgusted grimace, holding away from him an ugly knitted sweater with fir tree pattern",
"poches-vides":H("A sad broke gentleman in a top hat, waistcoat and shirt sleeves, front view from head to knees, both hands pulling the white linings of his two trouser pockets completely inside out, large empty pocket linings hanging out on both sides like rabbit ears"),
"porte":H("An old wooden door slightly ajar, total darkness behind it, with two bright staring eyes visible in the dark gap"),
"tante":H(AUNT+"bust view, furious menacing glare at the viewer, holding two long knitting needles crossed like swords in front of her"),
"micro":H("A vintage 1930s round spring microphone on a stand"),
"trois":L("Three gentlemen side by side, bust view, two are calm and the one in the middle is terrified, biting his nails"),
"coeur":"A heart-shaped porcelain vase cracked and broken into two halves, small shards falling",
"tante-offre":H(AUNT+"smiling tenderly, bust view, holding out a wrapped gift box with a ribbon toward the viewer"),
"masque-triste":H("A gloomy sad man in a suit, bust view, holding on a stick a smiling theatre mask that covers half of his face"),
"marteau":L("A wooden auction gavel striking its round sounding block, side view"),
"factures":"A man crushed under an enormous stack of papers, only his head and arms stick out at the bottom, exhausted face",
"pomme":"One half of an apple cut exactly in two, showing seeds and core, front view",
"tante-joie":H(AUNT+"jumping in the air with joy, both arms raised, laughing, full body, dress flying"),
"bottes":"A pair of sturdy new leather winter boots with fur lining and laces, tied together with a gift ribbon bow",
"homme-pull":H("A forty-year-old man with short dark hair and a moustache, bust view, wearing an ugly knitted Christmas sweater with big fir trees and pompoms, resigned bored look, arms hanging down"),
}
ep={"slug":"2026-12-22-soir-cadeau-revendu-avant-midi","style":"gravure","musique":"phonk","plans":P,"gravures":G,
"title":"Ton cadeau de Noël, revendu avant midi ? 🎁",
"caption":"Le 25 décembre 2025 à 11h30, Rakuten comptait déjà 390 000 annonces de revente. Et selon le baromètre Kantar pour eBay (1 315 personnes, octobre 2026), 49 % des sondés seraient heureux qu'un proche revende leur cadeau pour s'offrir ce dont il a vraiment besoin ; côté impôts, la règle des 5 000 € ne vaut ni pour les métaux précieux, ni pour ce qu'on achète exprès pour revendre. #noel #cadeau #secondemain #tech",
"sources":["https://www.ecommerce-nation.fr/900-000-annonces-en-24h-revente-de-cadeaux-ebay-rakuten/","https://www.mac4ever.com/divers/193853-le-succes-incroyable-de-la-revente-des-cadeaux-de-noel-et-vous","https://www.socialmag.news/16/12/2026/noel-2026-revendre-cadeaux-tabou-famille/","https://www.economiematin.fr/noel-2026-revente-cadeaux-payer-factures","https://www.journaldeleconomie.fr/noel-2026-pres-de-46-millions-de-cadeaux-pourraient-decevoir-les-francais/","https://www.tv83.info/vente-de-biens-personnels-faut-il-declarer-ces-revenus/","https://www.jechange.fr/banques/news/vinted-leboncoin-30-ventes-plateforme-transmet-fisc-3-cas-imposables"]}
json.dump(ep,open("episode.json","w"),ensure_ascii=False,indent=1)
import sys;sys.path.insert(0,"../../engine/gravure")
from voix import decouper
import re
m=decouper(P);print(len(P),"plans",len(G),"gravures",len(re.sub(r"\[.*?\] ?",""," ".join(x["dit"] for x in m))),"car.")
