import json
P=[]
def plan(dit,fond,objets,fx=(),**k):P.append({"dit":dit,"fond":fond,"fx":list(fx),"objets":objets,**k})
g=lambda img,taille=800,**k:{"img":img,"taille":taille,**k}
plan("[intense] Ce *courrier*","noir",[g("lettre",800,rot=-6)],["glitch"])
plan("va te coûter","rouge",[g("portefeuille",820,rot=3)])
plan("*36*{trente-six} *euros.*","noir",[{"chiffre":"36","unite":"EUROS","px":470}],["calme"])
plan("Est-ce que tu peux","noir",[g("homme-court",860,entre="gauche",vx=26)],["vitesse"])
plan("y *échapper* ?","rouge",[g("homme-court",760,x=650,y=960,vx=45),g("lettre",470,x=270,y=640,rot=-16,entre="gauche",vx=130,vy=40,a="échapper")],["vitesse","glitch"])
plan("[fast-paced] Depuis début *décembre,*","noir",[g("calendrier",760,rot=-3,vr=0),{"mot":"DÉC.","px":270,"couleurs":["noir"],"y":930,"rot":-3,"vr":0,"entre":"pop","a":"début"}],["neige"])
plan("*Orange*","noir",[g("orange",700,couleur=True,vr=9)],["glitch"])
plan("l'envoie à certains abonnés Open :","rouge",[g("facteur",980,entre="droite",vx=-22)],["vitesse"])
plan("ta *box*","noir",[g("box",780,rot=-2)])
plan("et ton *mobile,*","rouge",[g("telephone",860,rot=5)])
plan("dans le même *forfait.*","noir",[g("box",560,x=350,y=720,rot=-5,entre="gauche"),g("telephone",560,x=790,y=1010,rot=7,entre="droite"),g("chaine",840,y=900,rot=-24,a="même",entre="claque")])
plan("*3*{Trois} *euros* de plus","rouge",[{"mot":"+3 €","px":360,"y":560,"entre":"pop"},g("pieces",620,y=1010,entre="bas")])
plan("par mois…","noir",[g("pieces",430,x=300,y=1080,entre="haut",a=0),g("pieces",430,x=560,y=900,entre="haut",a=.1),g("pieces",430,x=800,y=720,entre="haut",a=.2)])
plan("à partir de *février.*","froid",[g("calendrier",780,rot=3,vr=0),{"mot":"FÉV.","px":270,"y":930,"rot":3,"vr":0,"entre":"pop","a":"février"}],["neige"])
plan("[angry] Soit 36{trente-six} euros par *an,*","rouge",[{"mot":"36 €","px":330,"y":545,"entre":"pop","a":"36"},g("tirelire",800,y=1130,secoue=3)],["flash"],impact=0)
plan("juste avant *Noël.*","noir",[g("sapin",900,y=920),g("cadeau",420,x=790,y=1180,entre="pop",a="Noël",rot=6)],["neige"])
plan("[tense] Et la raison,","noir",[g("loupe",1080,y=960,entre="droite",rot=-14,vx=-40)])
plan("écrite dans ce *courrier* ?","rouge",[g("lettre-ouverte",900,rot=-3,zoom=.09),{"cercle":[250,95],"y":985,"x":540,"a":"courrier"}])
plan("[whispering] « Parce que votre *satisfaction*","papier",[g("banquier",900,y=930,zoom=.07)])
plan("est notre *priorité.* »","rouge",[g("masque",800,rot=4),],["glitch"])
plan("[angry] Cette hausse,","noir",[{"fleche":1,"taille":400,"ep":40}])
plan("tu ne peux pas la *refuser.*","rouge",[g("main-stop",820,y=940),{"croix":1,"taille":330,"y":930,"a":"refuser"}],["flash"],impact=0)
plan("[intense] Mais des abonnés","noir",[g("foule",960,mode="vignette",entre="bas")])
plan("qui ont *protesté*","rouge",[g("poing",900,y=940,entre="bas",secoue=4)])
plan("ont obtenu une *remise*","noir",[g("etiquette",880,rot=0,vr=0),{"mot":"+3 €","px":250,"couleurs":["noir"],"x":585,"y":905,"vr":0,"entre":"claque"},{"barre":1,"taille":330,"y":900,"a":"remise"}])
plan("de 3{trois} euros","rouge",[{"mot":"−3 €","px":470,"couleurs":["blanc"],"entre":"pop"}])
plan("pendant un *an.*","noir",[g("calendrier",780,rot=-2,vr=0),{"compteur":{"de":1,"a":12,"duree":.75},"px":330,"couleurs":["noir"],"y":930}])
plan("[serious] Et surtout, la *loi*","rouge",[g("justice",960,y=940)],["flash"],impact=0)
plan("te laisse *4*{quatre} *mois*","noir",[{"mot":"4 MOIS","px":330,"y":560,"entre":"pop","a":"4"},g("sablier",660,y=1090,vr=28)])
plan("pour *résilier*","rouge",[g("contrat",960,rot=-4,secoue=2),{"croix":1,"taille":230,"y":880,"a":"résilier"}])
plan("*sans pénalité.*","noir",[g("chaine-brisee",900)],["braises","glitch"])
plan("Alors relis ce *courrier.*","noir",[g("homme-lit",880)])
plan("Abonne-toi à *La~Notif* !","rouge",[g("cloche",640,y=930,secoue=5),{"ondes":400,"y":930,"a":"La Notif"}],["flash"],impact=0)
G={
"lettre":{"sujet":"A sealed paper envelope with a wax seal, seen slightly from above","format":"large"},
"portefeuille":{"sujet":"A man's hand pulling several banknotes out of an open leather wallet","format":"large"},
"homme-court":"A modern young man with short dark hair wearing a plain hooded sweatshirt, trousers and sneakers, running away in panic to the right, full body, side view, looking back over his shoulder",
"calendrier":{"sujet":"A tear-off wall calendar block with metal rings and a curled corner page, empty blank pages without any writing","format":"carre"},
"orange":{"sujet":"a whole fresh orange fruit with a single green leaf","photo":True},
"facteur":{"sujet":"A running postman in uniform and cap with a big leather mailbag overflowing with letters, full body, moving to the left, letters flying behind him"},
"box":{"sujet":"A modern home internet wifi router box with two antennas and small indicator lights, three-quarter view","format":"large"},
"telephone":{"sujet":"A modern smartphone with a blank white screen, thin rounded edges, standing upright, slight three-quarter view","format":"haut"},
"chaine":{"sujet":"A heavy iron chain stretched horizontally, closed in the middle by a large padlock","format":"large"},
"pieces":{"sujet":"Three thick coins stacked in a small pile, blank coin faces without any numbers","format":"large"},
"tirelire":{"sujet":"A ceramic piggy bank shattering into pieces with coins bursting out","format":"carre"},
"sapin":{"sujet":"A decorated Christmas tree with candles, baubles and a star on top","format":"haut"},
"cadeau":"A gift box wrapped with a big ribbon bow",
"loupe":"A hand holding a large magnifying glass",
"lettre-ouverte":{"sujet":"An unfolded paper letter with two fold creases, covered with lines of tiny illegible handwriting, coming out of an open envelope","format":"haut"},
"banquier":"A smug middle-aged businessman in a suit and tie, bust portrait, wide fake smile, hands clasped together in front of him",
"masque":"A theatrical smiling comedy mask with ribbons, hollow eyes, sinister grin",
"main-stop":{"sujet":"A human right hand raised in a stop gesture seen from the front, flat palm facing the viewer, exactly four fingers held tightly together and one thumb, anatomically correct, with a shirt cuff","format":"haut"},
"foule":{"sujet":"A dense crowd of angry citizens in the street raising fists and blank signs, many faces shouting","format":"large"},
"poing":{"sujet":"A raised clenched fist crushing a crumpled paper letter, forearm visible","format":"haut"},
"etiquette":{"sujet":"A blank rectangular paper price tag with a punched hole on the left side and a string loop, lying horizontally, completely empty surface","format":"large"},
"justice":{"sujet":"Statue of Lady Justice, blindfolded, holding balance scales in one hand and a sword in the other, full body","format":"haut"},
"sablier":{"sujet":"An ornate hourglass with sand running through","format":"haut"},
"contrat":{"sujet":"Two hands tearing a paper contract in half","format":"large"},
"chaine-brisee":{"sujet":"Two strong hands breaking an iron chain apart, links flying","format":"large"},
"homme-lit":"A modern young man with short dark hair wearing a plain hooded sweatshirt, bust view, reading a paper letter held in both hands, raised eyebrows, surprised look",
"cloche":"A ringing brass hand bell tilted to one side, clapper visible"}
vieux=json.load(open("../2026-12-21-midi-courrier-36-euros/episode.json"))
json.dump({"slug":"essai-gravure-courrier","style":"gravure","musique":"phonk","plans":P,"gravures":G,**{k:vieux[k] for k in("title","caption","sources")}},open("episode.json","w"),ensure_ascii=False,indent=1)
print(len(P),"plans",len(G),"gravures")
