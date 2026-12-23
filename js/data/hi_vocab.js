// Everyday Hindi words with the English dictionary keys that lead to their Apatani words.
// Written by hand for this app. Rarer words come from js/data/hi_gloss.js (every dictionary meaning in Hindi).
//   hindi/other spelling=english key,next best key     (keys are tried in order)
// m, f: nouns by gender   mi: masculine in -ā that does not change (पिता)   mp, fp: normally plural
// a: adjectives           vi, vt, vd: verbs without, with one, with two objects
// Verbs of two words ("मदद करना") take their object as को or का/की, whichever the sentence uses.
window.APATANI_HI_VOCAB = {
m: `
वसंत/बसंत=spring;आदमी/मर्द/पुरुष=man,person;इंसान=man;व्यक्ति=man;मनुष्य=man;लड़का=boy;बच्चा=child;बेटा/पुत्र=son;भाई=brother;पति=husband;दोस्त/मित्र=friend;परिवार=family;
बड़ा भाई=elder brother;छोटा भाई=younger brother;माता-पिता/माँ-बाप=parents;पोता=grandson;भतीजा=nephew;दामाद=son-in-law;ससुर=father-in-law;पड़ोसी=neighbour,neighbor;
मेहमान/अतिथि=guest;किसान=farmer;शिक्षक/अध्यापक/मास्टर=teacher;छात्र/विद्यार्थी=student;डॉक्टर=doctor;पुजारी=priest;मज़दूर=worker,labourer;शिकारी=hunter;दुश्मन/शत्रु=enemy;
चोर=thief;अनाथ=orphan;गाँव वाला/ग्रामीण=villager;बूढ़ा/बुज़ुर्ग=old man,elder;नौजवान/जवान/युवक=youth,young man;पूर्वज=ancestor;लोहार=blacksmith;दर्ज़ी=tailor;
ड्राइवर/चालक=driver;पुलिसवाला=police;सिपाही/सैनिक=soldier;गवाह=witness;मालिक=owner;नौकर=servant;शरीर/बदन=body;सिर/सर=head;बाल=hair;माथा=forehead;मुँह=mouth;
चेहरा=face,mouth;कान=ear;दाँत=tooth;गला=throat,neck;कंधा=shoulder;हाथ=hand;नाख़ून=nail,fingernail;पेट=stomach,belly;पैर/पाँव=leg,foot;घुटना=knee;टखना=ankle;अँगूठा=thumb;
ख़ून/लहू=blood;पसीना=sweat;दिल/हृदय=heart;दिमाग़=brain;फेफड़ा=lung;घाव/ज़ख़्म=wound;दर्द=pain;बुखार=fever;ज़ुकाम=cold;सपना=dream;मन=mind,heart;आँसू=tear;घर/मकान=house;
दरवाज़ा=door;कमरा=room;छप्पर=roof;खंभा=post,pillar;आँगन=courtyard;बरामदा=verandah;फ़र्श=floor;चूल्हा=fireplace,hearth;भंडार=granary;गाँव=village;शहर/नगर=town,city;
देश/मुल्क=country;बाज़ार=market;स्कूल/विद्यालय=school;अस्पताल=hospital;दफ़्तर/कार्यालय=office;मंदिर=temple;गिरजाघर=church;खेत=field,farm;धान का खेत=paddy field;
बगीचा/बाग़=garden;जंगल/वन=forest,jungle;पहाड़/पर्वत=mountain;टीला=hill,hillock;पत्थर=stone;रास्ता/मार्ग=road,path;पुल=bridge;तालाब=pond;कुआँ=well;झरना=waterfall;समुद्र=sea;
किनारा=bank,edge;मैदान=field,plain;आसमान/आकाश=sky;सूरज/सूर्य=sun;चाँद/चंद्रमा=moon;तारा/सितारा=star;बादल=cloud;तूफ़ान=storm;कोहरा=fog;भूकंप=earthquake;मौसम=weather;
पानी/जल=water;धुआँ=smoke;कीचड़=mud;रेत=sand;कोयला=charcoal,coal;सोना=gold;लोहा=iron;पेड़/वृक्ष=tree;पौधा=plant;पत्ता=leaf;फूल/पुष्प=flower;फल=fruit;बीज=seed;काँटा=thorn;
बाँस=bamboo;बेंत=cane;तना=trunk of tree;चीड़=pine;खर-पतवार=weed;चावल=rice;भात=cooked rice,rice;धान=paddy;खाना/भोजन=food,rice;मांस/गोश्त=meat;सूअर का मांस=pork;अंडा=egg;
नमक=salt;तेल=oil;दूध=milk;शहद=honey;गुड़=jaggery;आटा=flour;मक्का=maize;मड़ुआ/बाजरा=millet;आलू=potato;टमाटर=tomato;प्याज़=onion;लहसुन=garlic;अदरक=ginger;बैंगन=brinjal;
खीरा=cucumber;कद्दू=pumpkin;केला=banana;आम=mango;सेब=apple;संतरा=orange;अमरूद=guava;पपीता=papaya;नींबू=lemon;कटहल=jackfruit;मसाला=spice;स्वाद=taste;नाश्ता=breakfast;
कुत्ता=dog;बकरा=goat;बैल=ox;घोड़ा=horse;सूअर=pig;मुर्गा=cock,rooster;मुर्गी का बच्चा=chick;मिथुन=mithun;बंदर=monkey;बाघ/शेर=tiger;तेंदुआ=leopard;भालू=bear;हिरण=deer;
हाथी=elephant;चूहा=rat;साँप=snake;मेंढक=frog;केकड़ा=crab;कीड़ा=insect,worm;मच्छर=mosquito;पक्षी/पंछी=bird;कौआ=crow;उल्लू=owl;कबूतर=pigeon;तोता=parrot;घोंसला=nest;
जानवर/पशु=animal;पिल्ला=puppy;झुंड=herd;घोंघा=snail;केंचुआ=earthworm;साही=porcupine;खरगोश=rabbit,hare;बत्तख़=duck;कपड़ा/वस्त्र=cloth,clothes;जूता=shoe;कोट=coat;
कंबल=blanket;धागा=thread;हार=necklace;गहना/ज़ेवर=ornament;कंगन=bangle;मोज़ा=sock;घाघरा=skirt;करघा=loom;रंग=colour,color;चाकू=knife;भाला=spear;तीर=arrow;धनुष=bow;
हथियार=weapon;फावड़ा=spade;हथौड़ा=hammer;औज़ार=tool;ताला=lock;बक्सा=box;थैला=bag;बर्तन=pot,vessel;घड़ा=pot,pitcher;चम्मच=spoon;कटोरा=bowl;गिलास=glass,cup;ढक्कन=lid;
झाड़ू=broom;दीया=lamp;साबुन=soap;आईना/शीशा=mirror;पिंजरा=cage;जाल=net;फंदा=trap;डंडा=stick;तख़्ता=plank;बिस्तर=bed;तकिया=pillow;काग़ज़=paper;क़लम/पेन=pen;अख़बार=;
फ़ोन=phone;पैसा=money;रुपया=rupee;टिकट=ticket;ताश=playing cards;ढोल=;घंटा=hour,bell;कंघा=comb;नाम=name;काम=work;सवाल/प्रश्न=question;जवाब/उत्तर=answer;शब्द=word;
वाक्य=sentence;गाना/गीत=song;नाच/नृत्य=dance;खेल=game,play;त्योहार/पर्व=festival;रिवाज=custom;धर्म=religion;भगवान/ईश्वर=god;भूत=ghost,spirit;झगड़ा=quarrel;युद्ध=war;
प्यार/प्रेम=love;डर=fear;गुस्सा/क्रोध=anger;दुख=sorrow;सुख=happiness;झूठ=lie;सच=truth;फ़ायदा/लाभ=benefit,profit;नुक़सान=loss;दाम/मूल्य=price;क़र्ज़=debt,loan;
उपहार/तोहफ़ा=gift;विचार/ख़याल=thought;क़ानून=law;अपराध=crime;जुर्माना=fine;पाप=sin;भाग्य/नसीब=luck;दिन=day;साल/वर्ष=year;महीना=month;हफ़्ता/सप्ताह=week;समय/वक़्त=time;
मिनट=minute;सवेरा=morning;जाड़ा=winter;बुढ़ापा=old age;बचपन=childhood;जन्म=birth;जीवन=life;हिस्सा/भाग=part,share;टुकड़ा=piece;आधा=half;गोला=ball;निशान=mark;छेद=hole;
ढेर=heap;सामान=thing,goods;जंगली सूअर=wild boar;गाँव का मुखिया/मुखिया=village headman,headman;राज्य=;मुर्दा=corpse;लाश=corpse;कंकाल=skeleton;पंख=feather,wing;पंजा=claw;
सींग=horn;अंगारा=ember;छाता=umbrella;गुलेल=catapult;चावल का भंडार=granary;टीचर=teacher;प्रिंसिपल=headmaster;मग=mug;मोबाइल/मोबाइल फ़ोन/फ़ोन=phone;
मुकाबला/मुक़ाबला=competition;होटल=hotel;हाल=;भाषण=speech;अभ्यास=practice;स्टेशन=station;हवाई अड्डा/एयरपोर्ट=airport,airfield;प्रदेश=;कॉलेज=college;डाकघर=post office;
नंबर=number;मुक्का=fist;स्थान=place;उजाला=light;जहाज़=ship;हवाई जहाज़=aeroplane,airplane;बैंक=;शिकार=;इतिहास=history;पाठ=lesson;पन्ना=page;सिरा=end,tip;इनाम=;
कारोबार/व्यापार=trade,business;इशारा=sign;मार्केट=market;फ़ुटबॉल=football,ball;छत्ता=hive;प्राण=life;वकील=lawyer;खिलौना=toy;बटुआ=purse,wallet;भरोसा=trust;
खर्च/ख़र्च/ख़र्चा/खर्चा=expense,cost;राज़=;फ़ैसला=decision;अंकुर=sprout,shoot;राष्ट्रपति=president;राज्यपाल=governor;सदस्य=member;रिश्ता=;कौवा/कौआ=crow;केंचुआ=earthworm;
आतंकवादी=terrorist;निशाना=target,aim;दौरा=visit;गवाह=witness;झूठ=lie;सच=truth;ज़ोर=strength,force;इलाज=treatment;ढेर=heap,pile;टुकड़ा=piece;हिस्सा=share,part;कोना=corner;
किनारा=edge,bank;धब्बा=stain,spot;घाव=wound;छाला=blister;फोड़ा=boil;धुआँ=smoke;कीचड़=mud;गड्ढा=pit,hole;छेद=hole;रास्ता=road,path;मोड़=bend,turn;पुल=bridge;झरना=waterfall;
तालाब=pond;मैदान=field,ground;टीला=hillock;तूफ़ान=storm;कोहरा=fog,mist;भूकंप/भूचाल=earthquake;ओला=hail;अँधेरा/अंधेरा=darkness,dark;स्वाद=taste;शोर=noise;गुण=quality;
दुख=sorrow;क्रोध=anger;प्यार/प्रेम=love;विश्वास=trust,belief;विचार=thought,idea;कारण=reason;तरीका/तरीक़ा=way,manner;उपाय=;त्योहार/त्यौहार=festival;विवाह=marriage ceremony;
जन्म=birth;मृत्यु=dying;अंत=end;आरंभ=beginning;समाज=society;देश=country;राज्य=;ज़िला=district;क़ानून/कानून=law;अधिकार=;कर्ज़/क़र्ज़=debt;ब्याज=interest;
दाम/मूल्य=price,cost;पैसा/रुपया/धन=money;सोना=gold;चाँदी का सिक्का=coin;लोहा=iron;पीतल=brass;ताँबा=copper;पत्थर=stone;काग़ज़/कागज़/कागज=paper;कलम/क़लम=pen;बिस्तर=bed;
तकिया=pillow;कंबल=blanket;आईना=mirror;साबुन=soap;ताला=lock;रस्सा=rope;झाड़ू=broom;घड़ा=pot;चूल्हा=hearth;बर्तन=vessel,utensil;चम्मच=spoon;प्याला=cup;मसाला=spice;नमक=salt;
तेल=oil;घी=ghee;दूध=milk;शहद=honey;अंडा=egg;आटा=flour;आलू=potato;टमाटर=tomato;प्याज़=onion;लहसुन=garlic;अदरक=ginger;बैंगन=brinjal,eggplant;कद्दू=pumpkin;खीरा=cucumber;
केला=banana;आम=mango;संतरा=orange;सेब=apple;अमरूद=guava;अनानास=pineapple
`,
mi: `
पिता/पापा/बाप/बाबा=father;चाचा/ताऊ=uncle,paternal uncle;मामा=maternal uncle,uncle;दादा/नाना=grandfather;राजा=king;नेता=leader;देवता=god,deity;भैया=elder brother;फूफा=uncle;
जीजा=brother-in-law;कार्यकर्ता=worker;पिताजी=father;दादाजी/दादा जी=grandfather;चाचा=uncle;मामा=uncle,maternal uncle
`,
mp: `
लोग=people,person;माँ-बाप=parents
`,
f: `
बच्ची=child;औरत/महिला/स्त्री=woman;लड़की=girl;बेटी/पुत्री=daughter;माँ/माता/अम्मा/मम्मी=mother;बहन=sister;बड़ी बहन/दीदी=elder sister;छोटी बहन=younger sister;पत्नी/बीवी=wife;
दादी/नानी=grandmother;चाची=aunt;मौसी/मामी/बुआ=aunt;बहू=daughter-in-law,bride;सास=mother-in-law;सहेली=friend;पोती=granddaughter;भाभी=sister-in-law;दुल्हन=bride;विधवा=widow;
बुढ़िया=old woman;पुलिस=police;जनता=people;आँख=eye;नाक=nose;जीभ/ज़बान=tongue;गर्दन=neck;छाती=chest;पीठ=back;कमर=waist;उँगली=finger;हथेली=palm;बाँह=arm;कोहनी=elbow;
जाँघ=thigh;एड़ी=heel;त्वचा/चमड़ी/खाल=skin;हड्डी=bone;पसली=rib;दाढ़ी=beard;मूँछ=moustache;भौंह=eyebrow;नस=vein;आवाज़=voice,sound;साँस=breath;बीमारी=disease,illness;
खाँसी=cough;दवा/दवाई=medicine;चोट=injury;उल्टी=vomit;नींद=sleep;भूख=hunger;प्यास=thirst;दीवार=wall;छत=roof;खिड़की=window;सीढ़ी=ladder;रसोई=kitchen;झोपड़ी=hut;दुकान=shop;
सड़क=road;गली=lane;बस=bus;गाड़ी=car,vehicle;रेलगाड़ी=train;साइकिल=bicycle;नाव=boat;नदी=river;झील=lake;घाटी=valley;गुफा=cave;ज़मीन/भूमि=land,ground;मिट्टी=soil,earth;
धूल=dust;राख=ash;आग=fire;बारिश/वर्षा=rain;हवा=wind,air;बर्फ़=snow,ice;ओस=dew;धूप=sunlight,sunshine;रोशनी=light;परछाईं=shadow;छाया=shade;बिजली=lightning,electricity;
गर्मी=heat,summer;ठंड/सर्दी=cold,winter;लकड़ी=wood,firewood;घास=grass;जड़=root;डाल/शाखा/टहनी=branch;पत्ती=leaf;छाल=bark;झाड़ी=bush;बेल=creeper;फ़सल=crop;
बाँस की कोंपल=bamboo shoot;सब्ज़ी=vegetable;मिर्च=chilli;दाल=pulse,dal;रोटी=bread;चाय=tea;चीनी/शक्कर=sugar;शराब=wine,rice beer;चावल की शराब=rice beer;चटनी=chutney;
मछली=fish;मूली=radish;गाजर=carrot;फली/सेम=bean;मूँगफली=groundnut;मिठाई=sweet;बिल्ली=cat;गाय=cow;भैंस=buffalo;बकरी=goat;भेड़=sheep;मुर्गी=hen;चिड़िया=bird;मधुमक्खी=bee;
मक्खी=fly;चींटी=ant;तितली=butterfly;मकड़ी=spider;जोंक=leech;जूँ=louse;छिपकली=lizard;गिलहरी=squirrel;पूँछ/दुम=tail;लोमड़ी=fox;जंगली बिल्ली=wild cat;क़मीज़=shirt;शॉल=shawl;
टोपी=cap,hat;माला=necklace;अँगूठी=ring;बाली=earring;सुई=needle;कैंची=scissors;रस्सी=rope;टोकरी=basket;चटाई=mat;कुल्हाड़ी=axe;दराँती/हँसिया=sickle;आरी=saw;कील=;बंदूक=gun;
तलवार=sword;चाबी/कुंजी=key;घड़ी=clock;मेज़=table;कुर्सी=chair;थाली=plate;बोतल=bottle;बाल्टी=bucket;कड़ाही=;पेटी=belt,box;गेंद=ball;किताब/पुस्तक=book;चिट्ठी=letter;
तस्वीर/फ़ोटो=photo,picture;पेंसिल=pencil;बत्ती/मोमबत्ती=candle;गुड़िया=doll;बाँसुरी=flute;चारपाई/खाट=cot;बात=talk,matter;भाषा/बोली=language;कहानी=narration,story;
कथा=narration,story;ख़बर=news;शादी=marriage ceremony;पूजा=worship;बलि=sacrifice;लड़ाई=fight;मदद/सहायता=help;ग़लती=mistake;ख़ुशी=happiness;शर्म=shame;चिंता=worry;
उम्मीद/आशा=hope;याद=memory;इच्छा=desire,wish;ताक़त/शक्ति=strength,power;कोशिश=attempt;मेहनत=hard work,labour;नौकरी=job;पढ़ाई=study;परीक्षा=exam;छुट्टी=;यात्रा=journey;
चोरी=theft;बैठक/सभा=meeting;क़िस्मत=luck;आदत=habit;उम्र/आयु=age;मौत=dying;मृत्यु=dying;ज़िंदगी=life;जगह=place;चीज़=thing;तरफ़/ओर=side,direction;दिशा=direction;सुबह=morning;
शाम=evening;रात=night;दोपहर=noon,midday;तारीख़=date;बार=time;गरमी=heat;दुनिया=world;सरकार=government;सीमा=boundary;संख्या=number;लंबाई=length;ऊँचाई=height;
मुसीबत/परेशानी=trouble;जेब=pocket;गाँठ=knot;भीड़=crowd;क़ीमत=price;कंघी=comb;दौड़=race;बाड़=fence;बाढ़=flood;लाठी=stick;आत्मा=spirit,soul;क़ब्र=grave;माचिस=match;जेल=jail;
मशीन=machine;पेंट/पतलून=trousers;टैक्सी=taxi;हालत=condition;लात=kick;तैयारी=;शुरुआत=beginning;पिकनिक=picnic;फ़िल्म=film;नर्सरी=nursery;बारी=;पार्टी=;गड़बड़=trouble,mess;
प्रार्थना/दुआ=prayer;संस्कृति=culture;राजधानी=capital;सलाह=advice;कसम=;क़सम=oath;अदालत=;कचहरी=;कली=bud;झोंपड़ी/झोपड़ी=hut;इजाज़त/अनुमति=permission;गपशप/गप=gossip,chat;
सूचना=information,news;शिकायत=;सीटी=whistle;बकवास=nonsense;तुलना=comparison;राय=opinion;बस्ती=settlement,village;माफ़ी/क्षमा=forgiveness;ग़लती/गलती=mistake,fault;
सच्चाई=truth;ईमानदारी=honesty;मेहनत=hard work,labour;ताक़त/ताकत/शक्ति=strength,power;बीमारी=disease,illness;दवा/दवाई=medicine;चोट=injury,wound;खाँसी=cough;सर्दी=cold;
ठंडक=coldness;गरमी/गर्मी=heat;धूप=sunlight,sunshine;छाया/छाँव=shade,shadow;हवा=wind,air;बिजली=lightning,electricity;आवाज़=voice,sound;खुशबू/ख़ुशबू=fragrance,smell;
बदबू=stink,bad smell;गंध=smell;नौकरी=job;मज़दूरी=wage;तनख़्वाह=wage,salary;दुकान/दूकान=shop;सड़क=road;गली=lane;दीवार=wall;छत=roof;खिड़की=window;सीढ़ी=ladder,stairs;
चाबी=key;घड़ी=clock;कुर्सी=chair;मेज़=table;चटाई=mat;चादर=;थैली=bag,pouch;टोकरी=basket;बोतल=bottle;थाली=plate;कढ़ाई=;लकड़ी=wood,firewood;राख=ash;आग=fire;मिट्टी=soil,earth;
रेत=sand;घास=grass;पत्ती=leaf;जड़=root;शाखा/टहनी=branch;फ़सल=crop;मछली=fish;मुर्गी=hen,chicken;बिल्ली=cat;गाय=cow;बकरी=goat;भैंस=buffalo;चिड़िया=bird;मक्खी=fly;चींटी=ant;
मधुमक्खी=bee;मकड़ी=spider;तितली=butterfly;जोंक=leech;पूँछ=tail;उम्र/आयु=age;तारीख़/तारीख=date;सदी=century;मंज़िल=;वजह=reason;चीज़/वस्तु=thing;जगह=place;
तरफ़/दिशा=direction,side;कतार/पंक्ति/लाइन=line,row;संख्या=number;क़ीमत/कीमत=price,cost;मातृभाषा=mother tongue;भाषा/बोली=language;बात=matter,talk;कहानी=narration,story;
कथा=narration,story;कविता=poem;ख़बर/खबर=news;चिट्ठी=letter;तस्वीर/फ़ोटो=picture,photo;परीक्षा=exam,test;पढ़ाई=study;कक्षा=;छुट्टी=;यात्रा=journey,travel;लड़ाई=fight,war;
शादी=marriage ceremony;दोस्ती=friendship;मौत=dying;ज़िंदगी/जिंदगी=life;आदत=habit;इच्छा=wish,desire;शर्म=shame;चिंता=worry
`,
a: `
अच्छा/बढ़िया=good;ठीक=good,right;ख़राब=bad,spoiled;बुरा=bad;बड़ा=big;छोटा=small;लंबा=long,tall;ऊँचा=high,tall;नीचा=low;नाटा=short;मोटा=fat,thick;पतला=thin;दुबला=thin,lean;
चौड़ा=wide,broad;सँकरा/तंग=narrow;गहरा=deep;नया=new;पुराना=old;बूढ़ा=old;जवान=young;गर्म/गरम=hot;ठंडा=cold;सूखा=dry;गीला/भीगा=wet;साफ़=clean,clear;गंदा/मैला=dirty;
भारी=heavy;हल्का=light;कड़ा/सख़्त=hard;नरम/मुलायम=soft;तेज़=fast,sharp;धीमा=slow;कुंद=blunt;चिकना=smooth,slippery;खुरदरा=rough;सीधा=straight;टेढ़ा=crooked,bent;गोल=round;
चपटा=flat;मीठा=sweet;खट्टा=sour;कड़वा=bitter;नमकीन=salty;तीखा=spicy;स्वादिष्ट/मज़ेदार=tasty,delicious;फीका=tasteless;कच्चा=raw,unripe;पका=ripe;सड़ा=rotten;ताज़ा=fresh;
लाल=red;काला=black;सफ़ेद=white;हरा=green;नीला=blue;पीला=yellow;भूरा=brown;सुंदर/ख़ूबसूरत=beautiful;बदसूरत=ugly;मज़बूत=strong;कमज़ोर=weak;बीमार=sick,ill;
स्वस्थ/तंदुरुस्त=healthy;ख़ुश/प्रसन्न=happy;दुखी/उदास=sad,unhappy;नाराज़/गुस्सा=angry;थका=tired;भूखा=hungry;प्यासा=thirsty;अमीर/धनी=rich;ग़रीब=poor;
होशियार/चालाक/बुद्धिमान=clever,wise;मूर्ख/बेवक़ूफ़=foolish,stupid;पागल=mad;आलसी=lazy;मेहनती=hardworking;बहादुर=brave;डरपोक=cowardly;ईमानदार=honest;दयालु=kind;लालची=greedy;
कंजूस=stingy;शर्मीला=shy;अंधा=blind;बहरा=deaf;गूँगा=dumb;लँगड़ा=lame;नंगा=naked;अकेला=alone;व्यस्त=busy;ख़ाली=empty;भरा=full;आसान/सरल=easy;मुश्किल/कठिन=difficult,hard;
ज़रूरी/महत्वपूर्ण=important,necessary;महँगा=expensive,costly;सस्ता=cheap;ग़लत=wrong,false;सही=correct;सच्चा=true;झूठा=false;अलग=different;बराबर/समान=equal,same;दूर=far;
पास/नज़दीक=near;खुला=open;बंद=closed;टूटा=broken;फटा=torn;ज़्यादा/अधिक=many;कम/थोड़ा=few,little;दूसरा/अन्य=other;आख़िरी/अंतिम=last;ज़िंदा/जीवित=alive;मरा=dead;
विधुर=widower;गर्भवती=pregnant;शांत/चुप=quiet,silent;मशहूर/प्रसिद्ध=famous;ख़तरनाक=dangerous;पवित्र=sacred,holy;असली=real;पसंदीदा=;बाएँ/बायाँ=left;दाएँ/दायाँ=right side;
नुकीला=sharp,pointed;अजीब=strange;तैयार=ready;शामिल=included;बर्बाद=ruined,destroyed;ज़हरीला=poisonous;बाहरी=;पिछला=previous;अगला=next;उलटा/उल्टा=upside down,reverse;
बारीक=thin;सादा=;खुशहाल=prosperous,happy;अनमोल=;भोथरा=blunt;मूल=;निजी=;अलग=separate,different;ग़लत=wrong,false;गलत=wrong;सही=correct;ज़रूरी=necessary,important;
मुश्किल/कठिन=difficult,hard;आसान/सरल=easy;ख़ाली/खाली=empty;मज़बूत=strong;कमज़ोर=weak;गहरा=deep;उथला=shallow;चौड़ा=wide,broad;सँकरा=narrow;नुकीला=pointed,sharp;चिकना=smooth;
खुरदरा=rough;मुलायम/नरम=soft;सख़्त/कड़ा=hard;गीला=wet;सूखा=dry;ताज़ा=fresh;बासी=stale;सड़ा=rotten;कच्चा=raw,unripe;पका=ripe;मीठा=sweet;खट्टा=sour;कड़वा=bitter;तीखा=spicy;
नमकीन=salty;गंदा=dirty;साफ़=clean,clear;अमीर=rich;ग़रीब/गरीब=poor;चालाक=clever,cunning;मूर्ख/बेवकूफ़=stupid,foolish;आलसी=lazy;बहादुर=brave;डरपोक=cowardly;ईमानदार=honest;
लालची=greedy;शर्मीला=shy;दुखी=sad;ख़ुश/खुश/प्रसन्न=happy;नाराज़=angry;अंधा=blind;बहरा=deaf;गूँगा=dumb,mute;लँगड़ा=lame;बूढ़ा=old;जवान=young;नया=new;पुराना=old;
लंबा=long,tall;छोटा=small,short;नाटा=short;मोटा=fat,thick;पतला=thin;दुबला=thin,lean;भारी=heavy;हल्का=light;ऊँचा=high,tall;नीचा=low;गोल=round;सीधा=straight;
टेढ़ा=crooked,bent;तेज़=fast,sharp;धीमा=slow
`,
vi: `
आना=come;जाना=go;चलना=walk;दौड़ना/भागना=run;लौटना/वापस आना=return;वापस जाना=return;पहुँचना=arrive,reach;रुकना/ठहरना=stop,stay;बैठना=sit;उठना=get up,rise;जागना=wake up;
सोना=sleep;लेटना=lie down;खड़ा होना=stand;रहना=live;गिरना=fall;फिसलना=slip;कूदना/उछलना=jump;चढ़ना=climb;उतरना=descend,climb down;तैरना=swim;उड़ना=fly;रेंगना=crawl;
नाचना=dance;हँसना=laugh;मुस्कुराना=smile;रोना=cry,weep;खाँसना=cough;छींकना=sneeze;थूकना=spit;काँपना=tremble,shiver;थकना=get tired,tired;मरना=die;जीना=live;
जन्म लेना/पैदा होना=be born;बढ़ना=grow,increase;घटना=decrease;पकना=be cooked,ripen;सड़ना=rot;सूखना=dry;भीगना=get wet;उबलना=boil;जलना=burn;बुझना=go out;टूटना=break;फटना=tear;
खुलना=open;बहना=flow;डूबना=sink,drown;तैरना=float,swim;बदलना=change;निकलना=go out,come out;घुसना=enter;प्रवेश करना=enter;घूमना=roam,wander;छिपना=hide;लड़ना=fight;
झगड़ना/झगड़ा करना=quarrel;डरना=fear,be afraid;शर्माना=be shy,shy;बारिश होना=rain;बर्फ़ गिरना=snow;चमकना=shine;भौंकना=bark;काम करना=work;आराम करना=rest;स्नान करना=bathe;
यात्रा करना=travel;इंतज़ार करना=wait;मेहनत करना=work hard;बीमार पड़ना/बीमार होना=fall sick,sick;गुस्सा होना/गुस्सा करना/नाराज़ होना=be angry,angry;ख़ुश होना=be happy,happy;
चिंता करना=worry;शुरू होना=begin,start;ख़त्म होना/समाप्त होना=end,finish;ग़ायब होना=disappear;गुम होना/खोना=get lost;लगना=seem;मिलना=meet;शादी होना=marry;
भूख लगना=be hungry,hungry;प्यास लगना=be thirsty,thirsty;ठंड लगना=feel cold,cold;डर लगना=be afraid,fear;नींद आना=feel sleepy,sleepy;गुस्सा आना=be angry,angry;चिल्लाना=shout;
सूरज निकलना=rise;फूलना=swell;खिलना=bloom;झुकना=bend,bow;लटकना=hang;हिलना=move,shake;टपकना=drip;पिघलना=melt;फैलना=spread;जमा होना/इकट्ठा होना=gather;बात करना=speak,talk;
गाड़ी चलाना=drive;प्रार्थना करना=pray;पूजा करना=worship;झूठ बोलना=tell a lie,lie;ठीक होना=recover,heal;फँसना=get stuck;बचना=escape;भाग जाना=run away;ले जाना=take away,take;
ले आना=bring;गप्प मारना=chat;पड़ना=fall;चुकना=finish;सकना=can;होना=become;घबराना=panic,be afraid;बिखरना=scatter;उलझना=entangle;अटकना=get stuck,stick;भड़कना=flare;
जुड़ना=join;दबना=be pressed;हिचकिचाना=hesitate;धँसना=sink;बिकना=be sold;उखड़ना=be uprooted;लिपटना=coil,wrap;हटना=move away,move;गुज़रना=pass;बीतना=pass;बसना=settle;सुधरना=;
बिगड़ना=spoil,go bad;जुटना=gather;शरमाना=be shy,be ashamed;झपकना=blink;खिंचना=stretch,pull;कटना=cut;बँटना=divide;हारना=lose,be defeated;भटकना=wander,get lost;
टहलना=stroll,walk;बनना=become;नहाना=bathe;उगना=grow,sprout;मुड़ना=turn,bend;जमना=freeze;छूटना=slip off,be left;दिखना/दिखाई देना=appear,be visible;डूबना=drown,sink;
तैरना=swim;फिसलना=slip;रेंगना=crawl;लटकना=hang;सूजना=swell;दुखना=pain;गूँजना=echo;बजना=sound;पछताना=regret;मुरझाना=wither;चिपकना=stick;टकराना=collide,bump;लुढ़कना=roll;
सड़ना=rot;पिघलना=melt;उबलना=boil;फटना=tear,burst;फूलना=swell;खिलना=bloom;चमकना=shine;बुझना=go out;भीगना=get wet;सूखना=dry;थकना=be tired;काँपना=tremble,shiver;खाँसना=cough;
छींकना=sneeze;थूकना=spit;मुस्कुराना/मुसकराना=smile;झगड़ना=quarrel;चिल्लाना=shout;भौंकना=bark
`,
vt: `
मनाना=celebrate,persuade;खाना=eat;पीना=drink;चबाना=chew;निगलना=swallow;चखना=taste;काटना=cut;चाटना=lick;चूसना=suck;पकाना=cook;उबालना=boil;भूनना/सेंकना=roast;तलना=fry;परोसना=serve;पीसना=grind;
कूटना=pound,husk paddy;छीलना=peel;नापना=measure;तौलना=weigh;मिलाना=mix;देखना=see,look;सुनना=hear,listen;सूँघना=smell;छूना=touch;पढ़ना=read;लिखना=write;गिनना=count;
सीखना=learn;जानना=know;समझना=understand;सोचना=think;भूलना=forget;याद करना/याद रखना=remember;पहचानना=recognize,recognise;मानना=agree,obey;चाहना=want;करना=do;
बनाना=make,build;मकान बनाना=build a house;बोलना=speak;कहना=say;पूछना=ask;बुलाना=call;गाना=sing;बजाना=play;खेलना=play;पुकारना=call;गाली देना=abuse,scold;डाँटना=scold;
लेना=take;लाना=bring;पकड़ना=catch,hold;उठाना=lift,pick up;ढोना=carry;रखना=keep,put;फेंकना=throw;खींचना=pull;धकेलना/धक्का देना=push;मारना=beat,hit;पीटना=beat;
जान से मारना/मार डालना/क़त्ल करना=kill;चुराना/चोरी करना=steal;छिपाना=hide;खोना=lose;ढूँढ़ना/खोजना/तलाश करना=search,look for;पाना=find,get;ख़रीदना=buy;कमाना=earn;
चुनना=choose,select;इकट्ठा करना/जमा करना=collect,gather;तोड़ना=break;फल तोड़ना=pluck;फाड़ना=tear;चीरना=split;खोलना=open,untie;बंद करना=close,shut;ढकना=cover;भरना=fill;
ख़ाली करना=empty;डालना=pour,put;उड़ेलना=pour;धोना=wash;साफ़ करना=clean;झाड़ू लगाना/झाड़ना=sweep;पोंछना=wipe;रगड़ना=rub;पहनना=wear,put on;उतारना=take off,remove;सिलना=sew;
बुनना=weave;बाँधना=tie;लपेटना=wrap;लटकाना=hang;जलाना=burn,light;बुझाना=extinguish;खोदना=dig;गाड़ना/दफ़नाना=bury;बोना=sow;रोपना/लगाना=plant;उगाना=plant;काटना=cut;
सींचना=irrigate;पालना=rear,raise;चराना=graze;सुखाना=dry;गर्म करना=heat;ठंडा करना=cool;रंगना=paint,dye;चलाना=drive,operate;हाँकना=drive;हिलाना=shake;मोड़ना=bend,fold;
घुमाना=turn,rotate;बदलना=change;जोड़ना=join;अलग करना=separate;काट डालना=cut;छोड़ना=leave,release;रोकना=stop;पार करना=cross;पीछा करना=chase,follow;भगाना=chase away;
प्यार करना/प्रेम करना=love;पसंद करना=like;नफ़रत करना=hate;मदद करना/सहायता करना=help;माफ़ करना=forgive;शादी करना/ब्याह करना=marry;धन्यवाद देना=thank;
आदर करना/सम्मान करना/इज़्ज़त करना=respect;तारीफ़ करना=praise;विश्वास करना/भरोसा करना=believe,trust;शुरू करना/आरंभ करना=begin,start;
ख़त्म करना/पूरा करना/समाप्त करना=finish,complete;कोशिश करना=try;इस्तेमाल करना/प्रयोग करना=use;मरम्मत करना/ठीक करना=repair,mend;तैयार करना=prepare;फ़ोन करना=phone,call;
चूमना=kiss;गले लगाना=hug,embrace;खुजलाना=scratch;नोचना=scratch,pinch;चुटकी काटना=pinch;डसना=bite;जीतना=win;हराना=defeat;शिकार करना=hunt;बलि देना/बलि चढ़ाना=sacrifice;
डराना=frighten;ठगना/धोखा देना=cheat,deceive;जगाना=wake up,wake;सुलाना=put to sleep;नहलाना=bathe;खिलाना=feed;पिलाना=make drink;हँसाना=make laugh;रुलाना=make cry;बेचना=sell;
पार करना=cross;नक़ल करना=copy,imitate;बेइज़्ज़ती करना=insult;इनकार करना/मना करना=refuse;गोद लेना=adopt;पढ़ाई करना=study;फूँकना=blow;निचोड़ना=squeeze;कुचलना=crush;
दबाना=press;चढ़ाना=raise;बिताना=spend;खिसकाना=push,move;भुलाना=forget;फुलाना=inflate,blow;पहुँचाना=deliver,bring;टेकना=lean;कुदाना=make jump;रखवाना=keep;कटवाना=cut;बिठाना=;
बैठाना=;सँभालना/संभालना=take care,handle;दुखाना=;कुरेदना=scrape;जताना=express;अपनाना=adopt;निपटाना=finish,settle;निभाना=;सताना=tease,trouble;लादना=load;बुहारना=sweep;
छापना=print;गुज़ारना=spend;पहनाना=dress,clothe;बनवाना=build,make;घोलना=dissolve,mix;मथना=churn;सुलझाना=figure out;परखना=test;छलना/ठगना=cheat,deceive;बसाना=settle;
जमाना=freeze;लिटाना=lay down;समझाना=explain,teach;कराना/करवाना=make do,do;निकालना=take out,remove;गिराना=drop,fell;झुकाना=bend;बढ़ाना=increase,extend;घटाना=reduce,decrease;
भिगोना=soak,wet;हटाना=remove;बिछाना=spread;ओढ़ना=cover;फैलाना=spread;बचाना=save,rescue;सजाना=decorate;छानना=;दुहना=;टाँगना=hang;ठोकना=;लाँघना=cross,step over;
उखाड़ना=uproot,pull out;खरोंचना=scratch;चुभाना=prick;छिड़कना=sprinkle;घेरना=surround;आज़माना=try,test;टालना=postpone,avoid;सुधारना=repair,correct;बिगाड़ना=spoil;
जोतना=plough,dig;झुलाना=swing;समेटना=gather;बिखेरना=scatter;भगाना=chase,drive away;ले चलना=take,lead;ले जाना=take,carry
`,
vd: `
देना=give;दिखाना=show;बताना=tell;भेजना=send;सिखाना/पढ़ाना=teach;उधार देना/क़र्ज़ देना=lend;सुनाना=tell;लौटाना/वापस करना=return,give back;बाँटना=distribute,share;
सौंपना=hand over;दिलाना/दिलवाना=give;माँगना=ask for,beg;परोसना=serve;लौटाना=return,give back
`,
d: `
जल्दी/जल्दी से/तेज़ी से=quickly;धीरे/धीरे-धीरे/आहिस्ता=slowly;अचानक=suddenly;अच्छे से/अच्छी तरह/ठीक से=well,properly;ज़ोर से=loudly,hard;चुपचाप=quietly,silently;
ख़ुशी से=happily;फिर/फिर से/दोबारा=again;साथ/साथ में/साथ-साथ/एक साथ=together;अकेले=alone;ज़रूर=certainly,surely;ऊपर=above,up;नीचे=below,down;अंदर/भीतर=inside;बाहर=outside;
आगे=ahead,front;पीछे=behind;सामने=front;पास में=near;चारों तरफ़/चारों ओर=around;लगभग/क़रीब=approximately;सीधे=straight;जल्दी-जल्दी=quickly;ध्यान से=;आराम से=slowly;
पैदल=on foot;सच में=really,truly;बार-बार=again and again,repeatedly;पहले=before,first;शायद=perhaps,maybe;खासकर/ख़ासकर=especially;बेधड़क=boldly;उलटे=;कसकर=tightly;
ज़ोर से=loudly,hard;चुपचाप=quietly,silently;अचानक=suddenly;धीरे-धीरे/धीरे=slowly;जल्दी=quickly,early;तुरंत/फ़ौरन=immediately,at once;देर से=late;दोबारा/दुबारा/फिर से=again;
आपस में=each other;मिलकर=together;दूर=far;पास=near;आख़िर में/आखिर में=finally,at last;बार बार=repeatedly;कम से कम=at least;सिर्फ़=only;ज़मीन पर=on the ground
`,
// English words that people use when they speak or type Hindi (फ्रेंड, टाइम): understood in Hindi, never given as the Hindi of an Apatani word
m_en: `
फ्रेंड/फ्रेंड्स=friend;रोड=road;ब्रिज=bridge;टाइम=time;गिफ़्ट=gift;डोर=door;बेड=bed;बैग=bag;लंच=lunch;डिनर=dinner;ब्रेकफ़ास्ट=breakfast;चिकन=chicken;एग=egg;शूज़=shoe,shoes;गेम=game;फ़ेस्टिवल=festival;अंकल=uncle;मॉर्निंग=morning;
विलेज=village;राइस=rice;वॉटर=water;म्यूज़िक=music;हस्बैंड=husband;ब्रदर=brother;बेबी=baby;फ्रूट=fruit;एप्पल=apple;टोमैटो=tomato;पोटैटो=potato;अनियन=onion;फ़ार्मर=farmer;फ़ॉरेस्ट=forest;पेपर=paper;गेस्ट=guest;सोप=soap;
स्टूडेंट=student;रूम=room;बॉक्स=box;फ़ैन=fan;लैंग्वेज=language
`,
f_en: `
शॉप=shop;बुक=book;चेयर=chair;बॉटल=bottle;फ़ैमिली=family;नाइट=night;टी=tea;सैलरी=salary;फ़ीस=fees;शुगर=sugar;वाइफ़=wife;सिस्टर=sister;रिवर=river;न्यूज़=news;किचन=kitchen;विंडो=window;रूफ़=roof;मेडिसिन=medicine
`,
a_en: `
बिज़ी=busy;रेडी=ready;हैप्पी=happy;एंग्री=angry;सैड=sad;बिग=big;स्मॉल=small;न्यू=new;ईज़ी=easy;डिफ़िकल्ट=difficult;इंपॉर्टेंट=important;क्लीन=clean;रेड=red;ब्लैक=black;व्हाइट=white;ब्लू=blue;ग्रीन=green;फ़ुल=full
`,
vt_en: `
हेल्प करना=help;कॉल करना=phone,call;स्टार्ट करना=start;स्टॉप करना=stop;फ़िनिश करना=finish;ट्राई करना=try;क्लीन करना=clean;वॉश करना=wash;ओपन करना=open;क्लोज़ करना=close;रिपेयर करना=repair;वेट करना=wait;लव करना=love;सेंड करना=send;शेयर करना=share;यूज़ करना=use;विज़िट करना=visit
`,
vi_en: `
वर्क करना=work;रेस्ट करना=rest
`
};
