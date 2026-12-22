// ======================
// DONNÉES GLOBALES
// ======================
var me = { name: '', email: '', wins: 0, duels: 0, cabId: '', cabName: '', cabCode: '', favSeries: [], onboarded: false };
var myUid = 'u' + Math.random().toString(36).substr(2, 9);
var myRole = '';
var curCase = '';
var currentRoom = null;
var prepI;
var botTimer;
var judgeI;
var CASES = {};
var RC = 276.46;
var judgeChoice = '';
var urlRoom = null; // plus de duels en direct : les liens ?room= sont ignorés
var duelDuJour = 'who2'; // Mis à jour manuellement chaque matin dans Firebase

// ======================
// CLIENT ATTITRÉ (personnages des affaires)
// ======================
var CLIENTS = [
  {id:'ghost',name:'Ghost',serie:'Power',sig:'ghost_power',c1:'#2A1660',c2:'#5B2D9A',charge:'Meurtre'},
  {id:'assane',name:'Assane',serie:'Lupin',sig:'lupin1',c1:'#0F2A52',c2:'#1B4A8C',charge:'Vol'},
  {id:'annalise',name:'Annalise',serie:'Murder',sig:'annalise1',c1:'#4A1020',c2:'#8B1C3A',charge:'Complicité de meurtre'},
  {id:'sully',name:'Sully',serie:'Top Boy',sig:'topboy1',c1:'#0C2818',c2:'#1A5C32',charge:'Meurtre'},
  {id:'tommy',name:'Tommy',serie:'Peaky Blinders',sig:'tommy1',c1:'#1C1C24',c2:'#3A3A48',charge:'Meurtre'},
  {id:'walter',name:'Walter',serie:'Breaking Bad',sig:'walter1',c1:'#0C3818',c2:'#1A6C32',charge:'Empoisonnement'},
  {id:'apash',name:'Apash',serie:'Validé',sig:'valide1',c1:'#3A1A08',c2:'#7A3510',charge:'Trahison'},
  {id:'sakho',name:'Sakho',serie:'Sakho & Mangane',sig:'sakho1',c1:'#08303A',c2:'#10606C',charge:'Abus de pouvoir'},
  {id:'wilson',name:'Wilson',serie:'WHO',sig:'who2',c1:'#2A2008',c2:'#5A4510',charge:'Manipulation'},
  {id:'ebony',name:'Ebony',serie:'Nemesis',sig:'nemesis1',c1:'#2A0818',c2:'#5A1038',charge:'Complicité'},
  {id:'franklin',name:'Franklin',serie:'Snowfall',sig:'snowfall1',c1:'#3A0F08',c2:'#9A2D14',charge:'Trafic de drogue'},
  {id:'nahwajin',name:'Na Hwa-jin',serie:'Que ça vous serve de leçon',sig:'leconkr1',c1:'#18202E',c2:'#384E72',charge:'Violences'}
];
var selectedClient = '';






// ======================
// CASES (AFFAIRES)
// ======================
function K(x, n, t, q, dos, bd, ba, j) {
  var p = x == 2 ? [120, 240, 3600000] : x == 3 ? [300, 900, 21600000] : x == 4 ? [300, 600, 21600000] : [180, 360, 10800000];
  return {
    pt: 120, wt: 120, vd: p[2], n: n, t: t, q: q,
    dos: dos || q,
    bd: bd || "L'accusé a agi selon ses convictions. Chaque décision était un choix de survie, pas de trahison.",
    ba: ba || "Les faits sont accablants. Aucune excuse ne peut justifier les dommages causés aux victimes.",
    jm: j || false
  };
}



var ADMIN_DATA = {"cases":{},"disabled":[]};

var ALL_CASES = {
  snowfall1: K(1, 'Franklin vs South Central', 'Snowfall', "Franklin a bâti son empire sur la ruine de son propre quartier. Survivant lucide d'un système truqué, ou homme qui a fait de l'ambition sa seule loyauté ?", "Los Angeles, années 1980. Franklin Saint, jeune homme brillant et ambitieux de South Central, comprend avant tout le monde le potentiel d'une nouvelle drogue : le crack. Méthodique, calme, il bâtit en quelques années un empire qui le rend riche et puissant. Mais cette fortune a un prix : le crack ravage les rues qui l'ont vu grandir, détruit des familles entières, et transforme son quartier en zone sinistrée. Franklin jure qu'il n'a fait que saisir la seule opportunité qu'un système raciste lui laissait. Autour de lui, la communauté s'effondre.", "Franklin n'a pas créé le système qui l'a piégé. Né noir et pauvre dans une Amérique qui lui fermait toutes les portes, il a transformé la seule ouverture qu'on lui laissait en empire. Le crack est arrivé par des forces bien plus grandes que lui : il n'a fait que survivre et s'élever là où on voulait le voir échouer.", "Franklin savait exactement ce que le crack ferait aux siens, et il l'a vendu quand même. Aucun système ne l'a forcé à empoisonner son propre quartier, à détruire les familles de ses voisins pour son profit. Il n'est pas une victime : il est celui qui a sacrifié sa communauté sur l'autel de son ambition."),
  leconkr1: K(1, 'Na Hwa-jin vs Les parents', 'Que ça vous serve de leçon', "Na Hwa-jin frappe pour protéger les plus faibles. Dernier rempart face à la violence, ou homme devenu le bourreau qu'il prétend combattre ?", "Corée du Sud. Face à une violence scolaire incontrôlable et à des enseignants qui ne peuvent plus faire respecter leur autorité, l'État crée une agence spéciale chargée de reprendre la main sur les établissements en crise. Na Hwa-jin, ancien membre des forces spéciales, est envoyé sur le terrain avec une autorisation officielle d'employer des méthodes physiques et psychologiques contre les élèves violents. Là où le système a échoué, il rétablit l'ordre par la force. Mais ses cibles sont des adolescents, et certains crient à l'abus de pouvoir.", "Na Hwa-jin agit là où tout le monde a abandonné. Quand le harcèlement pousse des élèves au désespoir et que les professeurs sont impuissants, l'inaction tue. Il protège la majorité silencieuse et rend leur sécurité à ceux que la violence terrorisait. Parfois, seule la fermeté arrête un bourreau.", "Na Hwa-jin emploie la brutalité de l'État contre des mineurs et devient exactement la violence qu'il prétend combattre. Frapper et humilier des adolescents n'est pas de la justice : c'est un abus de pouvoir institutionnalisé. Aucune fin ne justifie qu'un adulte mandaté par l'État lève la main sur des enfants."),
  nemesis1: K(1, 'Ebony vs Candice', 'Nemesis', "Ebony savait qui était vraiment son mari et s'est tue. Femme loyale piégée par l'amour, ou complice qui a choisi de fermer les yeux ?", "Los Angeles. Isaiah Stiles traque depuis des mois une équipe de braqueurs. Sa femme Candice, elle, s'est liée d'amitié avec Ebony Wilder — sans savoir que le mari d'Ebony est précisément le criminel qu'Isaiah pourchasse. Quand la vérité éclate, la question devient : Ebony savait-elle ? Et si oui, depuis quand ?", "Ebony n'était pas complice. Elle était une femme qui protégeait sa famille dans un monde où personne ne lui laissait le choix. Candice confond loyauté conjugale et trahison délibérée.", "Ebony a regardé Candice lui parler de son mari brisé par cette enquête, et elle a souri. Elle savait. Elle a choisi de se taire. Ce silence a un nom : complicité."),
  blood1: K(1, 'Sarah vs Kemi', 'Blood Sisters', "Sarah a dissimulé un mort et entraîné son amie dans le mensonge. Femme qui s'est défendue d'un homme violent, ou amie qui a sacrifié l'innocence de Kemi ?", "Lagos, Nigeria. Le soir du mariage de Kemi, Kola, son fiancé violent et possessif, est mort. Sarah a dissimulé les faits, pris des décisions à la place de Kemi, et l'a engagée dans une spirale de mensonges et de danger mortel.", "Kola était un homme violent qui aurait tué Kemi. Sarah a agi dans l'urgence pour sauver sa meilleure amie.", "Sarah a menti à Kemi pendant des semaines. Elle l'a transformée en fugitive, en complice d'un crime qu'elle n'a pas commis."),
  tommy1: K(1, 'Tommy vs Arthur', 'Peaky Blinders', "Tommy a mené les Shelby au sommet en les exposant à tous les dangers. Chef qui sacrifie tout pour élever sa famille, ou homme qui la broie pour son pouvoir ?", "Birmingham, Small Heath, après la Première Guerre mondiale. Tommy Shelby a transformé le chaos en empire. Il a utilisé la douleur de ses frères, leur loyauté aveugle, leur incapacité à refuser une mission comme matière première de son ascension.", "Sans Tommy, les Shelby seraient restés des petits criminels de banlieue. Tommy a donné à sa famille une puissance qu'ils n'auraient jamais atteinte seuls.", "Tommy a regardé Arthur se noyer dans la violence et la drogue, et il a continué à lui donner des missions parce qu'Arthur était utile."),
  lupin1: K(1, 'Assane vs Hubert', 'Lupin', "Assane vole et manipule au nom d'une injustice subie. Justicier qui répare ce que la loi a laissé faire, ou homme qui se sert de sa blessure pour tout justifier ?", "Paris. Babakar Diop, père d'Assane, a été accusé à tort du vol d'un collier par Hubert Pellegrini. Il est mort en prison. Assane a consacré sa vie à la vengeance, mettant en danger sa femme et son fils.", "Assane n'avait pas accès aux voies normales de la justice. Face à une injustice systémique, seule une réponse hors système pouvait fonctionner.", "Assane a mis sa femme en danger, séparé son fils de ses parents. La mémoire de son père est devenue un alibi pour un mode de vie criminel."),
  valide1: K(1, 'Apash vs William', 'Validé', "Pour rester au sommet, Apash a piétiné ceux qui l'ont fait. Faim de celui qui refuse de retomber, ou froideur d'un ambitieux ?", "Paris. Après des débuts galère, Apash est devenu une star du rap français : streams, concerts, reconnaissance. Mais plus il monte, plus il s'éloigne de ceux qui l'ont lancé : son mentor William, son entourage du début, ses valeurs d'origine. Pour rester au sommet dans un milieu impitoyable, il prend des décisions de plus en plus dures, quitte à piétiner les liens et les promesses du début. Apash assure que c'est le prix à payer pour réussir. Ceux qui l'ont soutenu, eux, se sentent trahis.", "Apash a fait ce que le milieu exige de quiconque veut survivre tout en haut. Personne ne reste au sommet du rap par sentimentalisme. Il s'est battu pour sortir de la galère et offrir mieux aux siens : lui reprocher son ascension, c'est lui reprocher d'avoir refusé de rester à terre.", "Apash a renié tout ce qui l'a fait. Derrière le discours de la réussite, il y a un homme qui a trahi son mentor, lâché les siens et sacrifié ses valeurs pour des streams. Ce n'est pas le milieu qui l'a changé : c'est lui qui a choisi son ego avant sa parole."),
  ghost_power: K(1, 'Le choix de Ghost', 'Power', "Ghost jure que tout est pour sa famille. Père prêt à tout pour les sauver, ou homme dont l'orgueil a tué tout ce qu'il touchait ?", "New York. James St. Patrick — Ghost — règne sur le trafic de la ville tout en dirigeant Truth, sa boîte de nuit : sa vitrine légale, son rêve de respectabilité. Tiraillé entre deux mondes, il ne veut qu'une chose : décrocher, sortir du game, devenir un homme d'affaires propre. Mais chaque pas vers la lumière exige un sacrifice dans l'ombre — un associé éliminé, un ami trahi, une famille mise en danger. Ghost jure que tout est pour les siens. Autour de lui, pourtant, les proches tombent un à un.", "Ghost n'a jamais eu le luxe du choix. Né dans un système qui ne laisse aucune porte de sortie aux siens, il a transformé le seul terrain qu'on lui concédait en tremplin. Tout ce qu'il a fait, il l'a fait pour arracher sa famille à la rue et lui offrir la vie légale qu'on lui refusait. Le juger, c'est juger un homme coupable d'avoir voulu s'élever.", "Ghost n'a sauvé que lui-même. Derrière le discours sur la famille, il y a un homme qui a sacrifié sa femme, ses amis, ses fidèles, au nom de son ambition. Chaque mort autour de lui porte sa signature. Ce n'est pas un prisonnier du système : c'est un homme qui a choisi son empire avant les siens."),
  walter1: K(1, 'Walter vs Jesse', 'Breaking Bad', "Walter dit avoir tout fait pour sa famille. Père acculé qui a basculé pour les protéger, ou homme qui a goûté au pouvoir et y a pris goût ?", "Albuquerque. Jesse a découvert que c'est Walter qui avait empoisonné Brock, délibérément, pour manipuler Jesse et le retourner contre Gus. Walter avait calculé la dose pour que l'enfant survive.", "Walter n'a pas voulu tuer Brock. Il a calculé une dose qui ne mettait pas sa vie en danger. L'objectif était d'éliminer Gus Fring qui voulait les tuer tous les deux.", "Walter White a empoisonné un enfant de 8 ans en secret. Il a regardé Jesse s'effondrer d'inquiétude tout en sachant qu'il en était responsable."),
  maitresse1: K(1, 'Marème vs Dialika', "Maîtresse d'un homme marié", "Marème aime un homme marié et refuse d'y renoncer. Femme qui assume un amour sincère, ou femme qui détruit le foyer d'une autre sans remords ?", "Dakar. Dialika est mariée à Baye Fall depuis des années. Marème est entrée dans cette équation en sachant pertinemment qu'il était marié.", "Marème n'a pas trahi Dialika. Elle ne lui a fait aucune promesse. C'est Baye Fall qui a fait des vœux et qui les a brisés.", "Marème savait. Elle a quand même choisi de continuer. La liberté individuelle s'arrête là où elle détruit délibérément la vie d'une autre personne."),
  heritage1: K(1, "Le Fils vs L'Oncle", 'Héritage', "L'oncle a capté l'héritage destiné au fils. Gardien qui a protégé le patrimoine d'un héritier incapable, ou homme qui a dépouillé un endeuillé ?", "Côte d'Ivoire. Le père est mort, laissant derrière lui une propriété et une famille fracturée. L'oncle s'est positionné comme gestionnaire naturel pendant le deuil.", "L'oncle a géré l'héritage parce que le fils était incapable de le faire dans l'immédiat du deuil.", "L'oncle a attendu que son frère soit dans la terre pour mettre la main sur ce qu'il n'avait pas réussi à obtenir de son vivant."),
  tag1: K(2, 'Tag vs Éric', 'Foot 2 Rue', "Tag fait passer son show personnel avant le collectif. Génie qui transcende le jeu, ou égoïste qui sacrifie son équipe à son ego ?", "Paris, terrain de foot 2 rue. Tag est le joueur le plus talentueux de l'équipe — tout le monde le sait, lui le premier. Éric lui reproche de traiter chaque match comme un show personnel.", "Tag marque les buts qui gagnent les matchs. Sans son talent, l'équipe n'existerait même pas.", "Tag préfère rater un dribble incroyable que réussir une passe simple. Il confond le talent avec le droit d'ignorer les autres."),
  nuitdesrois1: K(4, 'Roman vs Barbe Noire', 'La Nuit des Rois', "Barbe Noire règne sur la MACA par la peur, au nom de la tradition. Gardien d'un ordre qui évite le chaos, ou tyran qui maquille sa cruauté en coutume ?", "Abidjan, prison de la MACA. Barbe Noire est le chef incontesté de la prison. Son pouvoir repose sur une tradition : chaque nuit, le Roman doit raconter une histoire jusqu'à l'aube. S'il s'arrête, il meurt.", "Barbe Noire a transformé un espace de violence brute en un espace où la parole a une valeur.", "Barbe Noire a inventé une tradition pour justifier son pouvoir de vie et de mort."),
  topboy1: K(1, 'Sully vs Aaron', 'Top Boy', "Sully a tué un proche au nom du code de la rue. Homme fidèle à des règles qui le dépassent, ou meurtrier qui se cache derrière un code ?", "Summerhouse, Est de Londres. Jamie Tovell avait tout fait pour sortir ses frères Aaron et Stefan de la rue. Quand Dushane a ordonné la mort de Jamie, c'est Sully qui a appuyé sur la gâchette.", "Sully n'a pas assassiné Jamie. Il a exécuté une décision qui dépassait les deux hommes.", "Sully a regardé Jamie dans les yeux et a tiré. Par choix. Jamie essayait de s'en sortir. Aaron n'a plus de frère."),
  dinercon1: K(1, 'Pignon vs Brochant', 'Le Dîner de Cons', "Pignon, plein de bonnes intentions, a transformé la vie de Brochant en désastre. Innocent qu'on ne peut blâmer, ou homme dont la bêtise fait autant de dégâts qu'une méchanceté ?", "Paris. Brochant a invité Pignon, comptable passionné de maquettes d'allumettes, à son dîner. En quelques heures, Pignon a provoqué la fuite de sa femme, alerté le fisc, révélé une relation extraconjugale et déclenché une série de catastrophes en chaîne.", "Pignon n'a rien fait de mal intentionnellement. C'est Brochant qui a créé ce jeu cruel et méprisable.", "La bonne intention ne suffit pas. Pignon a détruit le mariage de Brochant, alerté le fisc, fait fuir sa maîtresse."),
  sakho1: K(1, 'Sakho vs Mangane', 'Sakho & Mangane', "Sakho s'affranchit des règles pour résoudre ses enquêtes. Flic qui sert la vérité quand la procédure protège les coupables, ou homme qui se croit au-dessus de la loi ?", "Dakar, Sénégal. Sakho a l'habitude de contourner les règles quand il estime que le résultat est juste. Il s'introduit illégalement, il intimide des témoins, il manipule les procédures.", "Sakho attrape les coupables que la procédure laisserait filer. Dans un système judiciaire imparfait, un flic qui joue selon les mêmes règles que les criminels est parfois le seul qui peut gagner.", "Si chaque flic décide seul quelles lois il respecte, le droit n'existe plus."),
  annalise1: K(1, 'Annalise vs Michaela', 'Murder', "Annalise se sert de ses étudiants pour survivre. Femme brisée qui fait ce qu'il faut pour ne pas sombrer, ou manipulatrice qui sacrifie les plus jeunes ?", "Philadelphie, faculté de droit. Annalise Keating a sélectionné Michaela et quatre autres étudiants pour travailler sur ses affaires réelles. Ce qu'ils ne savaient pas : ils allaient devenir des complices.", "Annalise a donné à ses étudiants ce qu'aucune école de droit ne leur aurait donné : une formation dans le feu, une compréhension de la justice dans sa réalité brutale.", "Annalise a recruté des étudiants vulnérables, elle les a rendus complices de ses propres crimes, et elle a utilisé leur loyauté comme bouclier."),
  bloom1: K(1, 'Bloom vs Icy', 'Les Winx', "Bloom doit ses pouvoirs à son sang, pas à son mérite. Élue légitime qui assume son destin, ou héroïne qui se pare d'une grandeur qu'elle n'a pas gagnée ?", "Alfea, école des fées. Bloom a grandi en pensant être une humaine ordinaire avant de découvrir qu'elle est la princesse de la planète Domino et porteuse du Feu du Destin. Icy lui reproche de se poser en héroïne alors que tout ce qu'elle a, elle le doit à sa naissance et au hasard, pas à son travail ou son mérite.", "Bloom n'a pas choisi ses origines, mais elle a choisi d'assumer la responsabilité qui venait avec. Elle aurait pu fuir. Elle s'est battue.", "Bloom arrive à Alfea sans formation, sans effort préalable, et s'impose comme la plus puissante grâce à des pouvoirs innés. Elle représente exactement ce que le mérite devrait combattre : le privilège de naissance déguisé en destin."),
  who2: K(1, 'Wilson vs Le Groupe', 'WHO', "Wilson sait des choses qu'il ne devrait pas savoir. Esprit visionnaire qui voit avant les autres, ou homme qui cache la source de son avance ?", "Personne ne le suspecte. Il est discret, posé, toujours à sa place. C'est exactement ce qui pose problème.", "Être intelligent dans un groupe ce n'est pas une preuve de trahison. C'est une qualité qu'on lui reproche parce qu'on n'en a pas.", "Il anticipe tout. Il sait avant les autres. Il ne pose jamais les mauvaises questions — parce qu'il connaît déjà les réponses."),
};

var CHARGES = {
  snowfall1: {acc:"La communauté de South Central", def:"Franklin", re:"Franklin aurait préféré prospérer sur la destruction des siens plutôt que de sauver son quartier — un esprit brillant pour qui réussir comptait plus qu'appartenir."},
  leconkr1: {acc:"Les parents d'élèves", def:"Na Hwa-jin", re:"Na Hwa-jin imposerait l'ordre par la peur et la force, convaincu que protéger les innocents autorise tout — quitte à devenir lui-même la violence qu'il traque."},
  nemesis1: {acc:"Candice", def:"Ebony", re:"Ebony aurait préféré son couple à la vérité — une femme qui, par amour ou par confort, a couvert les crimes de son mari et laissé faire."},
  blood1: {acc:"Kemi", def:"Sarah", re:"Sarah aurait fait porter le poids de son acte à une autre — une femme qui, pour échapper aux conséquences, a enchaîné son amie à un secret capable de la détruire."},
  tommy1: {acc:"Arthur", def:"Tommy", re:"Tommy exigerait des siens qu'ils saignent pour ses guerres — un stratège génial persuadé que les mener au sommet vaut bien quelques vies sacrifiées."},
  lupin1: {acc:"Hubert", def:"Assane", re:"Assane se croirait au-dessus des règles parce qu'il a souffert — un homme brillant qui maquille en quête de justice une vie de vols, au risque d'y entraîner ses proches."},
  valide1: {acc:"William", def:"Apash", re:"Apash aurait renié son mentor et les siens pour ne pas quitter le sommet — un homme persuadé qu'arrivé là-haut, la loyauté devient un luxe qu'on ne peut plus s'offrir."},
  ghost_power: {acc:"Le ministère public", def:"Ghost", re:"Ghost se servirait de l'amour des siens comme d'une excuse — un homme dont la soif de respectabilité a sacrifié, un à un, ceux qu'il jurait protéger."},
  walter1: {acc:"Jesse", def:"Walter", re:"Walter aurait masqué sa soif de pouvoir derrière sa famille — un homme humilié qui a empoisonné un enfant et tout détruit parce qu'au fond, il aimait ça."},
  maitresse1: {acc:"Dialika", def:"Marème", re:"Marème ferait passer son désir avant la vie d'une famille — une femme qui, au nom de l'amour, s'installe dans le foyer d'une autre et refuse d'en mesurer le prix."},
  heritage1: {acc:"Le fils", def:"L'oncle", re:"L'oncle aurait profité du deuil pour s'emparer de ce qui revenait au fils — un homme qui justifie sa mainmise par la prudence quand d'autres y voient une trahison."},
  tag1: {acc:"Éric", def:"Tag", re:"Tag ferait passer son talent avant les siens — un joueur d'exception persuadé que son génie l'autorise à jouer pour lui plutôt que pour l'équipe."},
  nuitdesrois1: {acc:"Roman", def:"Barbe Noire", re:"Barbe Noire aurait fait de la tradition l'instrument de sa domination — un homme qui impose la terreur en prétendant servir un ordre plus grand que lui."},
  topboy1: {acc:"Aaron", def:"Sully", re:"Sully aurait placé la loyauté à la rue au-dessus de toute morale — un homme capable de tuer les siens en se persuadant que le code l'exigeait."},
  dinercon1: {acc:"Brochant", def:"Pignon", re:"Pignon se réfugierait derrière sa bonne foi — un homme persuadé de bien faire qui détruit tout sur son passage sans jamais en répondre."},
  sakho1: {acc:"Mangane", def:"Sakho", re:"Sakho déciderait seul de ce qui est juste — un policier convaincu que sa quête de vérité l'autorise à piétiner les règles qu'il est censé incarner."},
  annalise1: {acc:"Michaela", def:"Annalise", re:"Annalise transformerait ceux qu'elle devrait protéger en boucliers — une femme d'un talent rare qui, pour sauver sa peau, expose ses étudiants sans jamais l'assumer."},
  bloom1: {acc:"Icy", def:"Bloom", re:"Bloom fonderait sa légitimité sur un héritage — une héroïne qui se réclame d'une grandeur reçue à la naissance plutôt que conquise par ses actes."},
  who2: {acc:"Le groupe", def:"Wilson", re:"Wilson dissimulerait l'origine de ce qu'il sait — un homme qui prend l'ascendant sur le groupe grâce à un savoir qu'il refuse d'expliquer."},
};

var caseKeys = Object.keys(ALL_CASES);
caseKeys.forEach(function(k) { CASES[k] = ALL_CASES[k]; if (CHARGES[k]) { CASES[k].re = CHARGES[k].re; CASES[k].acc = CHARGES[k].acc; CASES[k].def = CHARGES[k].def; } });
applyAdminCases();
caseKeys = Object.keys(CASES);
var allSeries = [];
caseKeys.forEach(function(k) {
  var t = CASES[k].t;
  if (allSeries.indexOf(t) === -1) allSeries.push(t);
});

// ======================
// FONCTIONS UTILITAIRES
// ======================
// Pages légales
function openLegal(page, from) { window.legalReturn = from || 'profil'; go(page); }
function closeLegal() {
  var r = window.legalReturn || 'profil';
  if (r === 'profil') { switchTab('profil'); } else { go(r); }
}

function go(id) {
  if (id === 'home' || id === 'client-select') { switchTab('mmh'); return; }
  document.querySelectorAll('.P').forEach(function(p) { p.classList.remove('on'); });
  var el = document.getElementById(id);
  if (!el) { id = 'splash'; el = document.getElementById('splash'); }
  if (el) el.classList.add('on');
  if (id === 'client-select') {
    try {
      var cards = document.getElementById('client-cards');
      if (cards && cards.children.length === 0 && typeof buildClientSelect === 'function') buildClientSelect();
    } catch(e) {}
  }
}

function switchTab(id) {
  if (currentRoom && id !== 'home' && id !== 'verdicts' && id !== 'profil' && id !== 'deco' && id !== 'mmh' && id !== 'cult') { leaveDuel(); }
  go(id);
  if (id === 'profil') { buildProfile(); loadProfile(); }
  if (id === 'home') { buildHome(); }
  if (id === 'deco') { buildDeco(); }
  if (id === 'cult') { buildCult(); }
  if (id === 'mmh') { buildMm(); }
}

function setUid(e) { myUid = e.replace(/[^a-zA-Z0-9]/g, '_'); }

function saveSession() {
  try { localStorage.setItem('dbrief_user', JSON.stringify(Object.assign({ uid: myUid }, me))); } catch(e) {}
}

function hashPwd(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) { h = ((h << 5) - h) + s.charCodeAt(i); h = h & h; }
  return 'h' + Math.abs(h).toString(36);
}

function cleanMsg(t) {
  if (!t) return '';
  return String(t).replace(/<[^>]*>/g, '').substring(0, 5000);
}

function uR(id, f) {
  var el = document.getElementById(id);
  if (el) el.setAttribute('stroke-dashoffset', String(RC * (1 - f)));
}

function fT(s) {
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

function genCode() { return 'CAB-' + Math.random().toString(36).substr(2, 4).toUpperCase(); }

function waitDb(cb) {
  if (window.db) { cb(); return; }
  var r = 0;
  var w = setInterval(function() {
    r++;
    if (window.db) { clearInterval(w); cb(); }
    else if (r > 20) { clearInterval(w); }
  }, 500);
}

// ======================
// DUEL DU JOUR — charger depuis Firebase
// ======================
function loadDuelDuJour(cb) {
  if (window.db) {
    window.db.ref('duel_du_jour').once('value', function(snap) {
      var val = snap.val();
      if (val && CASES[val]) { duelDuJour = val; }
      cb();
    });
  } else {
    cb();
  }
}

// ======================
// BUILD HOME — Duel du Jour en premier, puis favoris, puis reste
// ======================
var IMGS = {"c-annalise":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNlNWNkZDQiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzhCMUMzQSIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzhCMUMzQSIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzhCMUMzQSIvPjxwYXRoIGQ9Ik0zMSAzOCBRMzAgNjIgMzYgNjYgTDM2IDQwIFogTTY1IDM4IFE2NiA2MiA2MCA2NiBMNjAgNDAgWiIgZmlsbD0iIzhCMUMzQSIvPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2YxZTRlNyIgc3Ryb2tlLXdpZHRoPSIyIj48Y2lyY2xlIGN4PSI0MiIgY3k9IjQwIiByPSI1Ii8+PGNpcmNsZSBjeD0iNTQiIGN5PSI0MCIgcj0iNSIvPjxwYXRoIGQ9Ik00NyA0MGgyIi8+PC9nPjwvZz48L3N2Zz4=","c-apash":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNlMmQzY2EiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzdBMzUxMCIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzdBMzUxMCIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzdBMzUxMCIvPjxwYXRoIGQ9Ik0zMiA0MCBRMzIgMjAgNDggMjAgUTY0IDIwIDY0IDQwIiBmaWxsPSJub25lIiBzdHJva2U9IiM3QTM1MTAiIHN0cm9rZS13aWR0aD0iNCIvPjxyZWN0IHg9IjI4IiB5PSIzNiIgd2lkdGg9IjgiIGhlaWdodD0iMTIiIHJ4PSIzIiBmaWxsPSIjN0EzNTEwIi8+PHJlY3QgeD0iNjAiIHk9IjM2IiB3aWR0aD0iOCIgaGVpZ2h0PSIxMiIgcng9IjMiIGZpbGw9IiM3QTM1MTAiLz48L2c+PC9zdmc+","c-assane":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNjZGQ3ZTYiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzFCNEE4QyIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzFCNEE4QyIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzFCNEE4QyIvPjxyZWN0IHg9IjM0IiB5PSIyMCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjYiIHJ4PSIzIiBmaWxsPSIjMUI0QThDIi8+PHJlY3QgeD0iMzkiIHk9IjEwIiB3aWR0aD0iMTgiIGhlaWdodD0iMTQiIHJ4PSI0IiBmaWxsPSIjMUI0QThDIi8+PC9nPjwvc3ZnPg==","c-ebony":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNkYmNhZDMiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzVBMTAzOCIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzVBMTAzOCIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzVBMTAzOCIvPjxwYXRoIGQ9Ik0zMSAzNiBRMzAgNzAgMzggNzYgTDQwIDQwIFogTTY1IDM2IFE2NiA3MCA1OCA3NiBMNTYgNDAgWiIgZmlsbD0iIzVBMTAzOCIvPjxwYXRoIGQ9Ik0zNCAzMiBRNDggMTQgNjIgMzIgUTQ4IDI0IDM0IDMyWiIgZmlsbD0iIzVBMTAzOCIvPjwvZz48L3N2Zz4=","c-franklin":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNlOWQxY2IiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzlBMkQxNCIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzlBMkQxNCIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzlBMkQxNCIvPjxwYXRoIGQ9Ik0zMyAzMyBRMzMgMTggNDggMTggUTYzIDE4IDYzIDMzIFoiIGZpbGw9IiM5QTJEMTQiLz48cmVjdCB4PSIzMiIgeT0iMzEiIHdpZHRoPSIzMiIgaGVpZ2h0PSI2IiByeD0iMyIgZmlsbD0iI2YzZTZlMyIvPjwvZz48L3N2Zz4=","c-ghost":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNkYmQxZTkiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzVCMkQ5QSIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzVCMkQ5QSIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzVCMkQ5QSIvPjxwYXRoIGQ9Ik00MCA2NiBMNDggNzggTDU2IDY2IFoiIGZpbGw9IiNlYmU2ZjMiLz48L2c+PC9zdmc+","c-nahwajin":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNkM2Q4ZTAiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzM4NEU3MiIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzM4NEU3MiIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzM4NEU3MiIvPjxjaXJjbGUgY3g9IjQ4IiBjeT0iMTUiIHI9IjciIGZpbGw9IiMzODRFNzIiLz48cGF0aCBkPSJNMzMgMzYgUTM0IDIwIDQ4IDIwIFE2MiAyMCA2MyAzNiBRNTYgMjggNDggMjggUTQwIDI4IDMzIDM2WiIgZmlsbD0iIzM4NEU3MiIvPjwvZz48L3N2Zz4=","c-sakho":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNjYWRjZGYiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzEwNjA2QyIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzEwNjA2QyIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzEwNjA2QyIvPjxwYXRoIGQ9Ik0zMyAzMSBRNDggMTcgNjMgMzEgWiIgZmlsbD0iIzEwNjA2QyIvPjxyZWN0IHg9IjMxIiB5PSIzMCIgd2lkdGg9IjM0IiBoZWlnaHQ9IjQiIHJ4PSIyIiBmaWxsPSIjMTA2MDZDIi8+PGNpcmNsZSBjeD0iNDgiIGN5PSIyNSIgcj0iMi41IiBmaWxsPSIjZTJlY2VkIi8+PC9nPjwvc3ZnPg==","c-sully":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNjZGRiZDIiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzFBNUMzMiIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzFBNUMzMiIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzFBNUMzMiIvPjxwYXRoIGQ9Ik0zMiAzMyBRNDggMTYgNjQgMzMgWiIgZmlsbD0iIzFBNUMzMiIvPjxyZWN0IHg9IjMwIiB5PSIzMSIgd2lkdGg9IjM2IiBoZWlnaHQ9IjUiIHJ4PSIyLjUiIGZpbGw9IiMxQTVDMzIiLz48L2c+PC9zdmc+","c-tommy":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNkNGQ0ZDciLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzNBM0E0OCIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzNBM0E0OCIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzNBM0E0OCIvPjxwYXRoIGQ9Ik0zMiAzNCBRMzYgMjAgNTIgMjEgUTY0IDIyIDY1IDM0IFoiIGZpbGw9IiMzQTNBNDgiLz48cGF0aCBkPSJNNTIgMzEgSDcwIEw2NiAzNiBINTJaIiBmaWxsPSIjM0EzQTQ4Ii8+PC9nPjwvc3ZnPg==","c-walter":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNjZGRmZDIiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzFBNkMzMiIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzFBNkMzMiIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzFBNkMzMiIvPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2U0ZWRlNiIgc3Ryb2tlLXdpZHRoPSIyIj48cmVjdCB4PSIzNyIgeT0iMzYiIHdpZHRoPSIxMCIgaGVpZ2h0PSI4IiByeD0iMiIvPjxyZWN0IHg9IjQ5IiB5PSIzNiIgd2lkdGg9IjEwIiBoZWlnaHQ9IjgiIHJ4PSIyIi8+PHBhdGggZD0iTTQ3IDQwaDIiLz48L2c+PC9nPjwvc3ZnPg==","c-wilson":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48Y2xpcFBhdGggaWQ9InIiPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDgiIHI9IjQ4Ii8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI3IpIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIGZpbGw9IiNkYmQ2Y2EiLz48cGF0aCBkPSJNMTIgMTAwIFExNCA3MCA0OCA2OCBRODIgNzAgODQgMTAwWiIgZmlsbD0iIzVBNDUxMCIvPjxyZWN0IHg9IjQyIiB5PSI1NiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjE0IiByeD0iNCIgZmlsbD0iIzVBNDUxMCIvPjxlbGxpcHNlIGN4PSI0OCIgY3k9IjQyIiByeD0iMTUiIHJ5PSIxOCIgZmlsbD0iIzVBNDUxMCIvPjxwYXRoIGQ9Ik0zNCAzNCBRMzQgMjAgNDggMjAgUTYyIDIwIDYyIDM0IFE1NCAyNyA0OCAyOCBRNDIgMjcgMzQgMzRaIiBmaWxsPSIjNUE0NTEwIi8+PHBhdGggZD0iTTM4IDcwIEw0OCA4MCBMNTggNzAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ViZTllMiIgc3Ryb2tlLXdpZHRoPSIyLjUiLz48L2c+PC9zdmc+","i-camera":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyOCAyOCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4Ij48cmVjdCBmaWxsPSJub25lIiBzdHJva2U9IiMxNDE0MUYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiB4PSIzIiB5PSI4IiB3aWR0aD0iMTYiIGhlaWdodD0iMTIiIHJ4PSIzIi8+PHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTQxNDFGIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgZD0iTTE5IDEyIEwyNSA5IFYxOSBMMTkgMTYiLz48L3N2Zz4=","i-doc":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyOCAyOCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4Ij48cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMxNDE0MUYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJNNyAzIEgxNyBMMjIgOCBWMjUgSDcgWiIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzE0MTQxRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0xNyAzIFY4IEgyMiBNMTEgMTQgSDE4IE0xMSAxOCBIMTgiLz48L3N2Zz4=","i-expertise":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyOCAyOCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4Ij48Y2lyY2xlIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzE0MTQxRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGN4PSIxMiIgY3k9IjEyIiByPSI3Ii8+PHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTQxNDFGIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgZD0iTTE3LjUgMTcuNSBMMjQgMjQiLz48L3N2Zz4=","i-facture":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyOCAyOCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4Ij48cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMxNDE0MUYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJNNyAzIEgyMSBWMjUgTDE4IDIzIEwxNCAyNSBMMTAgMjMgTDcgMjUgWiIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzE0MTQxRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0xMSA5IEgxNyBNMTEgMTMgSDE3IE0xMSAxNyBIMTUiLz48L3N2Zz4=","i-phone":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyOCAyOCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4Ij48cmVjdCBmaWxsPSJub25lIiBzdHJva2U9IiMxNDE0MUYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiB4PSI4IiB5PSIzIiB3aWR0aD0iMTIiIGhlaWdodD0iMjIiIHJ4PSIzIi8+PHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTQxNDFGIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgZD0iTTEyIDIxIEgxNiIvPjwvc3ZnPg==","i-police":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyOCAyOCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4Ij48cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMxNDE0MUYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJNMTQgMyBMMjMgNyBWMTQgUTIzIDIxIDE0IDI1IFE1IDIxIDUgMTQgVjcgWiIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzE0MTQxRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0xMCAxNCBsMyAzIGw1IC02Ii8+PC9zdmc+","i-temoin":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyOCAyOCIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4Ij48cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMxNDE0MUYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJNNSA2IEgyMyBWMTggSDEzIEw4IDIzIFYxOCBINSBaIi8+PHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTQxNDFGIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgZD0iTTEwIDExIEgxOCBNMTAgMTQgSDE1Ii8+PC9zdmc+"};

function avatarImg(id, size, extra) {
  return '<img src="' + IMGS['c-' + id] + '" width="' + size + '" height="' + size + '" alt="" style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;flex:0 0 auto;display:block;' + (extra || '') + '">';
}

function pieceIcon(txt) {
  var t = String(txt).split(':')[0].toLowerCase();
  var k = 'doc';
  if (/police|gendarm|proc[èe]s/.test(t)) k = 'police';
  else if (/cam[ée]ra|vid[ée]o|surveillance/.test(t)) k = 'camera';
  else if (/t[ée]l[ée]phon|appel|sms|message/.test(t)) k = 'phone';
  else if (/facture|ticket|registre|re[cç]u|paiement|banc|compt|bordereau/.test(t)) k = 'facture';
  else if (/expert|toxico|analyse|autopsie|m[ée]dic|h[ôo]pital|laborat|balistique/.test(t)) k = 'expertise';
  else if (/t[ée]moin|gardien|voisin|directrice|directeur|chauffeur|serveur|[ée]pouse|employ|installateur|fabricant/.test(t)) k = 'temoin';
  return k;
}

function enqProg(id) { var p = (me.prog && me.prog[id]) || 0; return p > ENQ_LEVELS ? ENQ_LEVELS : p; }

var DECO = [
  { nom: "Attaque personnelle", aka: "ad hominem",
    def: "On s'en prend à la personne qui parle au lieu de répondre à ce qu'elle dit. L'idée reste debout, mais on espère que l'auditoire oubliera de l'examiner.",
    repere: "Demande-toi : la réponse parle-t-elle de l'idée ou de la personne ? Un défaut, un passé ou un physique ne prouvent jamais qu'un argument est faux.",
    ex: "« Tu veux limiter les écrans le soir ? Tu portes des lunettes depuis l'âge de 6 ans, tu ne comprends rien aux jeunes. »",
    exa: "Les lunettes n'ont aucun rapport avec la valeur de l'argument. L'attaque vise la personne, pas la proposition.",
    exo: { t: "Maître Roche plaide que les pièces ont été obtenues sans mandat. L'accusation répond : « Ce juriste a déjà perdu trois procès, inutile de l'écouter. »",
           e: "Ses procès perdus ne disent rien sur la validité de son argument. Il fallait répondre sur le mandat, pas sur l'avocat." },
    qz: { t: "« Votre calcul est faux ? Venant de quelqu'un qui a redoublé deux fois, permettez-moi de ne pas vous croire. »",
          e: "Les redoublements de la personne ne démontrent pas que son calcul est faux : c'est une attaque personnelle." } },
  { nom: "Homme de paille", aka: "straw man",
    def: "On déforme la position de l'autre pour la rendre plus extrême, puis on attaque cette version déformée, bien plus facile à battre.",
    repere: "Compare ce que l'autre a réellement dit avec ce qu'on lui fait dire. Si la version attaquée est plus radicale, c'est un homme de paille.",
    ex: "— « Je voudrais qu'on rende le parking de l'école payant le week-end. » — « Donc tu veux que les familles ne puissent plus jamais aller à l'école ! »",
    exa: "Payer le parking le week-end n'interdit l'accès à personne. On attaque une idée que l'autre n'a jamais défendue.",
    exo: { t: "— « Je propose de fermer la salle de sport à 22 h. » — « Alors tu veux interdire aux gens de faire du sport ! »",
           e: "Fermer à 22 h n'interdit pas le sport : l'autre a transformé la proposition en une interdiction totale pour mieux la combattre." },
    qz: { t: "— « Le directeur propose de réduire les devoirs le vendredi. » — « Il veut donc que les élèves ne travaillent plus du tout ! »",
          e: "Réduire les devoirs un jour n'est pas supprimer tout travail : la position a été déformée pour être attaquée plus facilement." } },
  { nom: "Pente glissante", aka: "slippery slope",
    def: "On prétend qu'un premier pas entraînera forcément une chaîne de catastrophes, sans prouver aucun des maillons de la chaîne.",
    repere: "Cherche les « puis », « ensuite », « bientôt ». Chaque étape est-elle démontrée, ou seulement annoncée pour faire peur ? Une chaîne dont chaque maillon est prouvé n'est pas un sophisme.",
    ex: "« Si on autorise le téléphone en classe, ils ne travailleront plus, ils échoueront aux examens, et il n'y aura bientôt plus d'école. »",
    exa: "Chaque conséquence est affirmée sans preuve, et chacune est plus grave que la précédente.",
    exo: { t: "« Si l'on accepte un seul retard, bientôt plus personne ne respectera les horaires, puis l'entreprise fermera. »",
           e: "Un seul retard n'entraîne pas mécaniquement la fermeture de l'entreprise : la chaîne d'événements n'est jamais démontrée." },
    qz: { t: "« Si vous acceptez cette modification du contrat, demain on exigera tout, et notre société sera ruinée. »",
          e: "On passe d'une petite modification à la ruine sans prouver aucune étape intermédiaire : c'est une pente glissante." } },
  { nom: "Faux dilemme", aka: "fausse alternative",
    def: "On présente seulement deux options, alors qu'il en existe d'autres, pour forcer le choix de celle que l'on veut.",
    repere: "Dès que tu entends « soit… soit… » ou « ou bien… ou bien… », cherche une troisième voie. Un vrai choix entre deux options seulement n'est pas un faux dilemme.",
    ex: "« Soit tu es avec moi, soit tu es contre moi. »",
    exa: "On peut être d'accord sur certains points, en désaccord sur d'autres, ou neutre. Le choix est volontairement réduit à deux cases.",
    exo: { t: "« Ou bien vous votez ce budget tel quel, ou bien vous voulez la faillite de la ville. »",
           e: "Il existe d'autres options : amender le budget, le voter en partie, le renégocier. Seules deux sont présentées." },
    qz: { t: "« Soit on supprime la pause déjeuner, soit on accepte de perdre des clients. »",
          e: "On peut aussi réorganiser les horaires ou embaucher. Les deux seules options proposées forcent le choix." } },
  { nom: "Appel à l'autorité", aka: "ad verecundiam",
    def: "On tient une affirmation pour vraie parce qu'une personne célèbre ou « compétente » l'a dite, hors de son domaine ou sans donner de preuves.",
    repere: "Cette personne parle-t-elle de son domaine d'expertise ? Donne-t-elle des preuves, ou seulement son nom ? Citer un vrai expert, dans son domaine et avec ses preuves, n'est pas un sophisme.",
    ex: "« Cet acteur célèbre dit que ce complément guérit la fatigue, donc c'est vrai. »",
    exa: "Être acteur ne donne aucune compétence médicale. La notoriété remplace ici la preuve.",
    exo: { t: "L'avocat conclut : « Le professeur Marchand, célèbre cardiologue, a déclaré que cette clause est parfaitement légale. »",
           e: "Un cardiologue, même célèbre, n'est pas juriste : sa réputation ne remplace pas une analyse de la clause." },
    qz: { t: "« Cette cryptomonnaie va monter : mon chirurgien, un homme brillant et très respecté, en a acheté pour 20 000 euros. »",
          e: "Un chirurgien, aussi brillant soit-il, n'est pas un expert des marchés financiers : on s'appuie sur une autorité hors de son domaine." } },
  { nom: "Appel à la popularité", aka: "ad populum",
    def: "On affirme qu'une chose est vraie ou bonne parce que beaucoup de gens le pensent ou le font.",
    repere: "Méfie-toi de « tout le monde sait que », « tout le monde le fait ». Une idée peut être partagée par des millions de personnes et rester fausse.",
    ex: "« Dix millions de vues : cette recette est forcément la meilleure. »",
    exa: "Le nombre de vues mesure l'attention, pas la qualité.",
    exo: { t: "« Cette formation compte 50 000 inscrits : elle est forcément utile pour trouver un emploi. »",
           e: "Le nombre d'inscrits mesure la notoriété, pas l'utilité : rien ne prouve que la formation débouche sur un emploi." },
    qz: { t: "« Ce chanteur est le plus talentueux de sa génération : toute la salle chantait avec lui, c'est bien la preuve. »",
          e: "Que la salle chante avec lui prouve sa popularité, pas son talent : c'est un appel à la popularité." } },
  { nom: "Appel à la peur", aka: "appel à l'émotion",
    def: "On provoque la peur, la pitié ou la colère pour faire accepter une conclusion, à la place de vrais arguments.",
    repere: "Le discours cherche-t-il à te faire ressentir quelque chose plus qu'à te prouver quelque chose ? Cherche les preuves derrière l'émotion.",
    ex: "« Signez aujourd'hui, ou vous risquez de tout perdre. Pensez à vos enfants ! »",
    exa: "Aucun fait n'est donné : seule la peur pousse à agir vite, sans réfléchir.",
    exo: { t: "« Je ne vous demande pas de signer ce contrat. Je vous demande seulement d'imaginer le visage de vos enfants le jour où vous n'aurez plus de toit. »",
           e: "Aucun argument sur le contrat : on joue sur l'angoisse de perdre son logement pour pousser à signer." },
    qz: { t: "« Achetez cette alarme : un cambriolage a lieu toutes les deux minutes. Voulez-vous vraiment que votre famille soit en danger ? »",
          e: "La peur est utilisée pour pousser à l'achat, sans démontrer que cette alarme est utile : c'est un appel à la peur." } },
  { nom: "Généralisation hâtive", aka: "induction abusive",
    def: "On tire une règle générale à partir de trop peu de cas, ou de cas qui ne sont pas représentatifs.",
    repere: "Combien de cas, exactement ? Les mots « tous », « toujours », « jamais » sont des alertes.",
    ex: "« Deux serveurs étaient désagréables : les serveurs de cette ville sont tous impolis. »",
    exa: "Deux personnes ne représentent pas une profession entière.",
    exo: { t: "« J'ai interrogé quatre voisins de mon immeuble : tous sont contre ce projet. Le quartier est donc unanime. »",
           e: "Quatre personnes d'un même immeuble ne représentent pas tout un quartier : l'échantillon est trop petit." },
    qz: { t: "« Trois de mes anciens collègues de la comptabilité étaient désorganisés : je n'embaucherai plus personne venant de ce métier. »",
          e: "Trois cas ne permettent pas de juger toute une profession : c'est une généralisation hâtive." } },
  { nom: "Fausse cause", aka: "post hoc, corrélation",
    def: "On conclut qu'une chose en cause une autre simplement parce qu'elle la précède, ou parce que les deux évoluent ensemble.",
    repere: "Y a-t-il un lien prouvé ? Ou une simple coïncidence, ou une troisième cause qui explique les deux ?",
    ex: "« J'ai changé de chaussettes et on a gagné le match : ces chaussettes portent chance. »",
    exa: "Deux événements successifs ne sont pas forcément liés par une cause.",
    exo: { t: "« Depuis que la mairie a installé des radars sur cette route, il y a plus d'accidents : les radars provoquent des accidents. »",
           e: "Les radars sont souvent installés là où il y a déjà beaucoup d'accidents : on confond succession dans le temps et causalité." },
    qz: { t: "« Depuis que nous avons installé des plantes dans les bureaux, le chiffre d'affaires a progressé de 12 % : l'investissement est déjà rentable. »",
          e: "Le chiffre d'affaires peut avoir bien d'autres causes : on attribue l'effet à ce qui précède dans le temps. C'est une fausse cause." } },
  { nom: "Cercle vicieux", aka: "pétition de principe",
    def: "On utilise comme preuve ce qu'on cherche justement à prouver : la conclusion est déjà cachée dans la raison donnée.",
    repere: "Remplace la raison par la conclusion : si cela dit la même chose, tu tournes en rond.",
    ex: "« Ce témoin dit la vérité parce qu'il ne ment jamais. »",
    exa: "« Il ne ment jamais » revient à dire « il dit la vérité » : rien n'est démontré.",
    exo: { t: "« Ce médicament est sûr, parce qu'il ne présente aucun danger pour la santé. »",
           e: "« Aucun danger pour la santé » revient à dire « sûr » : la raison répète la conclusion." },
    qz: { t: "« Cet article est crédible : il est rédigé par des journalistes dignes de foi. »",
          e: "« Dignes de foi » revient à dire « crédibles » : la raison répète la conclusion. C'est un cercle vicieux." } },
  { nom: "Diversion", aka: "hareng rouge",
    def: "On détourne la discussion vers un autre sujet pour éviter de répondre à la question posée.",
    repere: "Ma question a-t-elle reçu une réponse ? Si l'on parle d'autre chose, on t'a fait changer de sujet.",
    ex: "— « Pourquoi le chantier a-t-il six mois de retard ? » — « Savez-vous combien d'emplois ce chantier a créés ? »",
    exa: "Les emplois créés n'expliquent pas le retard : la réponse change de sujet.",
    exo: { t: "— « Pourquoi la facture n'a-t-elle pas été payée ? » — « Notre entreprise soutient l'économie locale depuis trente ans, et cela compte pour beaucoup. »",
           e: "Rien n'est dit sur la facture : on déplace la discussion vers un sujet flatteur." },
    qz: { t: "— « Pouvez-vous expliquer les 800 000 euros manquants ? » — « Cette association a pourtant accompagné plus de mille familles cette année. »",
          e: "Le nombre de familles aidées ne répond pas à la question sur l'argent manquant : on déplace la discussion. C'est une diversion." } },
  { nom: "Et toi alors ?", aka: "tu quoque",
    def: "À une critique, on répond en rappelant que l'autre a fait pareil, ou pire, au lieu de répondre sur le fond.",
    repere: "La réponse commence-t-elle par « et toi ? » ou « tu l'as bien fait aussi » ? Ce que l'autre a fait ne change pas ce qui est reproché.",
    ex: "« Tu me reproches d'être en retard ? Toi aussi tu l'étais lundi. »",
    exa: "Le retard de l'autre ne justifie pas le tien : la critique reste sans réponse.",
    exo: { t: "« Vous me dites que mon dossier est incomplet, mais le vôtre l'était aussi l'an dernier. »",
           e: "On ne répond pas au reproche : on rappelle une faute de l'autre. Cela ne rend pas le dossier complet." },
    qz: { t: "« Je reconnais que ce rapport est en retard. Mais le vôtre, l'an dernier, l'était bien plus. »",
          e: "On admet le reproche du bout des lèvres, puis on le renvoie à l'autre : le « et toi ? » ne répond pas à la critique." } }
];

// ===== DÉCODEUR : apprendre à repérer un discours manipulateur =====
// Parcours : 3 techniques (fiches avec exemples) -> bilan -> 3 techniques suivantes -> ... -> quiz final
var decoCur = null;
DECO = DECO.concat([
  { nom: "Culpabilité par association", aka: "guilt by association",
    def: "On rejette une idée ou une personne parce qu'elle est liée à quelqu'un de mal vu, au lieu d'examiner ce qu'elle dit vraiment.",
    repere: "Demande-toi : la phrase parle-t-elle de l'idée ou de ceux qui la défendent ? Une idée n'est pas fausse parce que quelqu'un de détesté la partage.",
    ex: "« Ce projet de loi est soutenu par un parti extrémiste. Il faut donc le rejeter. »",
    exa: "Le soutien d'un parti ne dit rien du contenu du projet. L'idée est écartée à cause de ses amis, pas de ses arguments.",
    exo: { t: "« Cette étude sur l'énergie a été financée par une entreprise condamnée il y a dix ans : ses résultats sont donc faux. »",
           e: "Le passé de l'entreprise ne prouve pas que les résultats sont faux. Il faudrait examiner la méthode de l'étude." },
    qz: { t: "« Ce syndicat reçoit le soutien d'un parti extrémiste : ses demandes sur les salaires sont donc à rejeter. »",
          e: "On juge les demandes sur le soutien reçu, pas sur leur contenu : c'est une culpabilité par association." },
    bl: { t: "« Ce médecin a déjà travaillé avec un laboratoire condamné. Son avis sur ce vaccin ne vaut rien. »",
          e: "Son passé avec un laboratoire n'est pas un argument contre son avis : on le rejette à cause de ses liens." },
    bl2: { t: "« Ce candidat est ami avec un homme accusé de fraude. Il n'est pas honnête non plus. »",
           e: "Être ami avec quelqu'un ne rend pas coupable des mêmes actes : on transfère la faute d'un autre sur lui." } },
  { nom: "Fausse équivalence", aka: "false equivalence",
    def: "On met sur le même plan deux choses de gravité très différente, pour que la plus petite paraisse aussi grave que la plus grande.",
    repere: "Quand on dit « c'est pareil » ou « dans les deux cas », compare le poids réel de chaque chose. Si l'une est bien plus grave, l'équivalence est fausse.",
    ex: "« Voler un pain pour manger ou détourner un million d'euros, c'est le même vol. »",
    exa: "Les deux sont interdits, mais ils ne pèsent pas pareil. En les mettant ensemble, on efface la différence de gravité.",
    exo: { t: "« Arriver cinq minutes en retard ou ne jamais venir au travail : dans les deux cas, tu ne respectes pas ton équipe. »",
           e: "Cinq minutes de retard et une absence totale n'ont pas le même poids. L'équivalence rend le petit retard aussi grave que l'absence." },
    qz: { t: "« Critiquer le gouvernement ou appeler à renverser l'État, c'est la même chose. »",
          e: "Critiquer est un droit, renverser l'État est un autre acte : on confond deux choses très différentes." },
    bl: { t: "« Mentir sur un détail ou mentir sur toute sa vie, c'est exactement la même malhonnêteté. »",
          e: "Un petit écart et un mensonge total ne pèsent pas pareil : on les met sur le même plan." },
    bl2: { t: "« Oublier de dire bonjour ou insulter son collègue, c'est le même manque de respect. »",
           e: "Oublier un bonjour et une insulte ne se valent pas : on les rend équivalents pour grossir le premier." } },
  { nom: "Pas un vrai", aka: "no true Scotsman",
    def: "Quand un exemple contredit sa règle, on ne change pas la règle : on dit que la personne n'est « pas un vrai » membre du groupe.",
    repere: "Repère les phrases « un vrai X ne ferait jamais… ». Si, dès qu'on donne un contre-exemple, la réponse est « alors ce n'est pas un vrai X », la règle est protégée de façon malhonnête.",
    ex: "— « Un vrai supporter ne critique jamais son équipe. » — « Moi, je critique l'entraîneur. » — « Alors tu n'es pas un vrai supporter. »",
    exa: "Le contre-exemple est écarté au lieu de revoir la règle. Critiquer n'empêche pas d'aimer son équipe.",
    exo: { t: "— « Un vrai cuisinier n'utilise jamais de sauce en pot. » — « J'en utilise, et je suis chef. » — « Alors tu n'es pas un vrai cuisinier. »",
           e: "La règle est sauvée en excluant celui qui la contredit, sans jamais la revoir." },
    qz: { t: "« Un vrai entrepreneur n'a jamais peur du risque. Tu hésites ? Tu n'es pas fait pour ça. »",
          e: "On définit le « vrai » entrepreneur pour exclure celui qui hésite : c'est un « pas un vrai »." },
    bl: { t: "— « Aucun vrai fan ne regarde un simple résumé. » — « J'ai raté le match, je regarde le résumé. » — « Alors tu n'es pas un vrai fan. »",
          e: "Dès qu'on contredit la règle, on exclut la personne au lieu de revoir la règle." },
    bl2: { t: "« Un bon parent ne se met jamais en colère. Tu t'es mis en colère hier ? Tu n'es donc pas un bon parent. »",
           e: "On définit le « bon parent » pour exclure celui qui se fâche, alors que se mettre en colère arrive à tous." } },
  { nom: "Argument de l'ignorance", aka: "ad ignorantiam",
    def: "On dit qu'une chose est vraie parce que personne n'a prouvé qu'elle est fausse (ou l'inverse). L'absence de preuve devient une preuve.",
    repere: "Cherche les phrases « personne n'a prouvé que… donc… ». Ne pas avoir de preuve contre quelque chose ne prouve pas que c'est vrai.",
    ex: "« Aucune étude n'a montré que cette eau est dangereuse. Elle est donc parfaitement sûre. »",
    exa: "L'absence de preuve du danger n'est pas une preuve de sécurité : on n'a peut-être simplement pas cherché.",
    exo: { t: "« Personne n'a prouvé que mon voisin n'a pas cambriolé la boutique. Je suis sûr que c'est lui. »",
           e: "Ne pas prouver son innocence ne prouve pas sa culpabilité : on conclut à partir de ce qui manque." },
    qz: { t: "« Il n'a pas pu prouver qu'il était en voyage ce jour-là. Il était donc sur les lieux. »",
          e: "Ne pas prouver son alibi ne prouve pas sa présence : c'est un argument de l'ignorance." },
    bl: { t: "« On n'a jamais prouvé que ce complément est inutile. Il marche donc forcément. »",
          e: "L'absence de preuve contre le complément ne prouve pas qu'il marche." },
    bl2: { t: "« Personne n'a prouvé que ce candidat n'a pas pris l'argent. Posons-nous des questions. »",
           e: "On suggère la faute à partir d'une absence de preuve : sans preuve qu'il l'a pris, le doute ne repose sur rien." } },
  { nom: "Sélection de faits", aka: "cherry picking",
    def: "On ne montre que les faits qui arrangent et on cache ceux qui gênent. Chaque fait est vrai, mais l'image d'ensemble est fausse.",
    repere: "Demande-toi : que ne me montre-t-on pas ? Si on ne cite que quelques exemples ou une courte période, il manque peut-être le reste.",
    ex: "« Le bilan du maire est excellent : le chômage a baissé dans trois quartiers. »",
    exa: "On ne cite que trois quartiers. Les autres, où ça a peut-être augmenté, restent cachés.",
    exo: { t: "« Voici cinq avis de clients ravis : personne n'a jamais été déçu par ce restaurant. »",
           e: "On choisit les avis qui arrangent. Cinq avis positifs ne disent rien des clients déçus." },
    qz: { t: "« Pendant la semaine la plus froide de l'année, la température a chuté. Le réchauffement climatique est un mythe. »",
          e: "On regarde une seule semaine au lieu de l'évolution sur de longues années : c'est une sélection de faits." },
    bl: { t: "« Mon placement a gagné 12 % en mars : c'est un excellent placement. »",
          e: "On cite le seul mois favorable : le reste de la période est caché." },
    bl2: { t: "« Cette marque a reçu dix récompenses cette année. Elle ne déçoit jamais. »",
           e: "On cite les récompenses, pas les retours négatifs : l'ensemble reste caché." } },
  { nom: "Appel à la pitié", aka: "ad misericordiam",
    def: "On cherche à faire pitié au lieu de donner de bons arguments. L'émotion remplace la raison.",
    repere: "Si la phrase parle surtout de malheurs, de larmes ou de situations difficiles, demande-toi : est-ce que cela prouve ce qu'on demande ?",
    ex: "« Je n'ai pas fini ce travail, ma situation est très difficile en ce moment. Tu me dois une bonne note. »",
    exa: "La situation peut être dure, mais elle ne rend pas le travail meilleur. On demande une note pour l'émotion, pas pour le travail.",
    exo: { t: "« Cet homme a perdu son emploi et sa maison. Ce serait cruel de lui infliger une amende pour avoir roulé sans permis. »",
           e: "Ses malheurs sont réels, mais ils ne disent pas s'il a enfreint la règle. On joue sur la pitié pour écarter la question." },
    qz: { t: "« Ma grand-mère est malade et j'ai beaucoup pleuré. Vous ne pouvez pas refuser ma demande de remboursement. »",
          e: "La maladie est triste, mais elle ne prouve pas que la demande est justifiée : c'est un appel à la pitié." },
    bl: { t: "« Mon client a trois enfants et pleure depuis des jours. Il ne peut pas être coupable. »",
          e: "Ses enfants et ses larmes ne disent rien sur les faits : on joue sur la pitié." },
    bl2: { t: "« Pense à tout ce que j'ai traversé cette année : accepte mon retard sans rien dire. »",
           e: "Ce qu'il a traversé peut être dur, mais cela ne justifie pas le retard. On demande une faveur par la pitié." } },
  { nom: "Appel à la tradition", aka: "ad antiquitatem",
    def: "On dit qu'une chose est bonne parce qu'elle existe depuis longtemps. L'ancienneté remplace les raisons.",
    repere: "Cherche « on a toujours fait comme ça », « depuis toujours »… Une habitude ancienne peut être bonne ou mauvaise : l'ancienneté ne le prouve pas.",
    ex: "« Notre famille dîne à 19 h depuis quatre générations. Il n'y a aucune raison de changer. »",
    exa: "Une habitude ancienne n'est pas une raison. On pourrait changer pour de bonnes raisons, mais on ne les examine pas.",
    exo: { t: "« On a toujours fait la fête de fin d'année dans cette salle. Changer de lieu serait une erreur. »",
           e: "Le lieu est peut-être bon, mais pas parce qu'on y va depuis longtemps. On ne compare pas les options." },
    qz: { t: "« Ce village élit un maire de la même famille depuis cent ans. C'est la preuve que c'est le meilleur système. »",
          e: "La durée ne prouve pas la qualité : c'est un appel à la tradition." },
    bl: { t: "« Cette recette se transmet depuis des siècles : elle est forcément meilleure que toute nouvelle recette. »",
          e: "Une recette ancienne n'est pas meilleure parce qu'elle est ancienne." },
    bl2: { t: "« On a toujours tenu la réunion le lundi matin. Pourquoi voudrais-tu la déplacer ? »",
           e: "On répond par l'habitude, pas par des raisons. Le lundi matin n'est peut-être pas le meilleur moment." } },
  { nom: "Déplacement du but", aka: "moving the goalposts",
    def: "Quand l'autre a rempli une condition, on en change aussitôt pour ne jamais avoir à reconnaître qu'on a perdu.",
    repere: "Si, à chaque réponse, la demande change (« oui, mais il me faut aussi… »), personne ne cherche plus la vérité.",
    ex: "— « Montre-moi une étude. » — « La voilà. » — « Les études, on leur fait dire n'importe quoi. »",
    exa: "Une preuve est donnée et la règle change aussitôt. Aucune preuve ne suffira jamais.",
    exo: { t: "— « Je te crois si tu es à l'heure toute la semaine. » — « Je l'ai été. » — « Une semaine, ce n'est pas assez : je veux un mois. »",
           e: "Dès que la condition est remplie, elle est remplacée par une plus dure." },
    qz: { t: "— « Si je te montre cette source, tu me crois ? » — « Oui. » — « La voici. » — « Ce site est peu fiable. Il me faut autre chose. »",
          e: "Le critère change après la réponse : c'est un déplacement du but." },
    bl: { t: "— « Fais cinquante pompes et je te félicite. » — « Voilà. » — « Ça ne compte pas, il fallait les faire plus vite. »",
          e: "La condition change dès qu'elle est remplie." },
    bl2: { t: "— « Si tu rembourses avant le 30, on est quittes. » — « C'est fait. » — « Il reste les frais d'envoi, et ceux de l'an dernier. »",
           e: "Une fois la condition remplie, on en ajoute d'autres." } },
  { nom: "Euphémisme", aka: "cadrage doux",
    def: "On remplace un mot dur par un mot doux ou technique pour cacher ce qui se passe vraiment et faire accepter la chose.",
    repere: "Traduis la phrase en mots simples. Si le mot doux cache quelque chose de plus dur, c'est un euphémisme.",
    ex: "« Le licenciement de 300 salariés est un ajustement de nos effectifs pour préserver la croissance. »",
    exa: "Le mot « ajustement » cache la réalité : 300 personnes perdent leur emploi.",
    exo: { t: "« Nous procédons à une optimisation de vos conditions de travail : la pause passe de trente à dix minutes. »",
           e: "Le mot « optimisation » cache une baisse : la pause est réduite de vingt minutes." },
    qz: { t: "« Ce n'est pas une expulsion, c'est un retour volontaire encadré. »",
          e: "Le mot « volontaire » cache le fait que les personnes sont forcées de partir : c'est un euphémisme." },
    bl: { t: "« Nous n'augmentons pas les prix, nous réévaluons nos tarifs pour mieux vous servir. »",
          e: "Le mot « réévaluer » cache le fait que les prix augmentent." },
    bl2: { t: "« Il ne s'agit pas d'un mensonge, mais d'une vérité alternative. »",
           e: "Le mot « alternative » adoucit le fait que la chose n'est pas vraie." } }
]);
var DECO_G = Math.ceil(DECO.length / 3);
var TECH = DECO;
var DECO_PASS = 4;
// Phrases supplémentaires pour les bilans (une par technique) : la technique est cachée dans la phrase
var DECO_BL = [
  { t: "« Ne l'écoutez pas : il a été licencié il y a deux ans, il n'a rien à nous apprendre sur la gestion d'une équipe. »", e: "Son licenciement ne dit rien sur la valeur de ce qu'il propose : on attaque la personne, pas l'idée." },
  { t: "— « Je pense qu'on devrait tester un jour de télétravail par semaine. » — « Donc tu veux fermer les bureaux et que plus personne ne se voie ! »", e: "Tester un jour de télétravail n'est pas fermer les bureaux : la position de l'autre a été déformée pour être attaquée plus facilement." },
  { t: "« Si on laisse les élèves choisir leur place en classe, bientôt ils feront la loi et plus aucun cours ne sera possible. »", e: "On passe d'un choix de place à la fin des cours sans prouver aucune étape : c'est une pente glissante." },
  { t: "« Il faut choisir : ou bien on augmente les prix, ou bien on met la clé sous la porte. »", e: "On peut aussi réduire les coûts, trouver de nouveaux clients ou étaler l'effort : seules deux options sont présentées." },
  { t: "« Je suis convaincu que ce vaccin est inutile : un célèbre footballeur l'a dit hier à la télévision. »", e: "Un footballeur n'a aucune compétence en médecine : on s'appuie sur la notoriété de quelqu'un hors de son domaine." },
  { t: "« Pourquoi douter de cette rumeur ? Elle circule dans tout le quartier, tout le monde en parle. »", e: "Qu'une rumeur circule beaucoup ne prouve pas qu'elle soit vraie : c'est un appel à la popularité." },
  { t: "« Si vous refusez ce contrat d'assurance, ne venez pas pleurer le jour où tout brûlera. »", e: "Aucun argument sur le contrat : on joue sur la peur d'un sinistre pour forcer la signature." },
  { t: "« Mes deux derniers stagiaires étaient en retard dès la première semaine : les jeunes d'aujourd'hui n'ont aucun sens des responsabilités. »", e: "Deux cas ne permettent pas de juger toute une génération : c'est une généralisation hâtive." },
  { t: "« Le taux de réussite a bondi le mois où le nouveau logiciel est arrivé : voilà l'effet du logiciel. »", e: "Deux événements simultanés ne prouvent pas un lien de cause : d'autres changements ont pu jouer. C'est une fausse cause." },
  { t: "« Ce candidat est le plus compétent, puisqu'il possède les meilleures compétences. »", e: "« Les meilleures compétences » revient à dire « le plus compétent » : la raison répète la conclusion." },
  { t: "— « Pourquoi n'avez-vous pas rendu le rapport ? » — « L'équipe a pourtant fait un travail remarquable sur le terrain cette année. »", e: "Rien n'est dit sur le rapport : on déplace la discussion vers un sujet plus flatteur. C'est une diversion." },
  { t: "— « Vous avez dépassé votre budget. » — « Et le vôtre, le trimestre dernier, qui l'avait dépassé de moitié ? »", e: "On ne répond pas au reproche : on rappelle une faute de l'autre. C'est un « et toi alors ? »." }
];

var DECO_ORDER = [2, 0, 1, 5, 3, 4, 8, 6, 7, 11, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20];
var DECO_LV = ['Niveau 1 · Les bases', 'Niveau 2 · Les pièges courants', 'Niveau 3 · Les plus sournois', 'Niveau 4 · Les plus subtils', 'Niveau 5 · Les raccourcis', 'Niveau 6 · Les preuves truquées', 'Niveau 7 · Les plus insidieux'];

function decoTier(i) { return Math.floor(i / 3); }
function decoQzOffs(i) { var t = decoTier(i); return [2, 5, 9, 7, 3].slice(0, 2 + t); }

function decoState() {
  if (!me.deco) me.deco = { s: {}, g: {}, q: 0 };
  if (!me.deco.s) me.deco.s = {};
  if (!me.deco.g) me.deco.g = {};
  return me.deco;
}
function decoSave() {
  saveSession();
  if (window.db && me.email) { try { window.db.ref('users/' + myUid + '/deco').set(me.deco); } catch(e) {} }
}
function decoSeenCount() {
  var s = decoState().s, n = 0, i;
  for (i = 0; i < DECO.length; i++) { if (s[i]) n++; }
  return n;
}
function decoGroupSeen(g) {
  var s = decoState().s, k;
  for (k = g * 3; k < g * 3 + 3; k++) { if (!s[k]) return false; }
  return true;
}
function decoGroupDone(g) { return (decoState().g[g] || 0) >= DECO_PASS; }
function decoGroupOpen(g) { return g === 0 || decoGroupDone(g - 1); }
function decoBilansDone() {
  var n = 0, g;
  for (g = 0; g < DECO_G; g++) { if (decoGroupDone(g)) n++; }
  return n;
}
function decoName(x) { return x < 0 ? "Aucune : l'argument est valable" : DECO[x].nom; }

// options d'une question "quelle technique ?" : uniquement des techniques déjà apprises
function decoOpts(ti, upto, n, p) {
  var pool = [], k, arr;
  for (k = 0; k < upto; k++) { if (k !== ti) pool.push(k); }
  pool.sort(function(x, y) { return ((x * 7 + ti * 3) % 13) - ((y * 7 + ti * 3) % 13); });
  arr = pool.slice(0, n - 1);
  if (arr.length + 1 < 3) arr.push(-1);
  arr.splice(p % (arr.length + 1), 0, ti);
  return arr;
}
function decoOptHtml(opts, fn) {
  var h = '', k;
  for (k = 0; k < opts.length; k++) {
    h += '<div class="gcard" id="dp-o' + k + '" style="align-items:center;" onclick="' + fn + '(' + k + ')"><div class="gnum">' + String.fromCharCode(65 + k) + '</div><div class="gtx">' + vdEsc(decoName(opts[k])) + '</div></div>';
  }
  return h;
}

// ---------- page d'accueil du Décodeur ----------
function buildDeco() {
  var body = document.getElementById('deco-body');
  if (!body) return;
  var st = decoState(), n = decoSeenCount(), tot = DECO.length, bd = decoBilansDone(), g, i, h = '';
  h += '<div style="font-size:28px;font-weight:900;color:#14141F;line-height:1.1;margin-bottom:6px;">Décodeur</div>';
  h += '<div style="font-size:15px;font-weight:600;color:#3A3A4A;line-height:1.4;margin-bottom:16px;">Repère les ficelles d\'un discours manipulateur.</div>';
  h += '<div style="background:#EADFFD;border:2px solid #14141F;border-radius:18px;box-shadow:0 4px 0 #14141F;padding:14px 16px;margin-bottom:6px;">';
  h += '<div style="display:flex;justify-content:space-between;font-weight:900;font-size:15px;color:#14141F;"><span>Bilans réussis</span><span>' + bd + ' / ' + DECO_G + '</span></div>';
  h += '<div style="height:12px;border-radius:99px;background:#FFFFFF;border:2px solid #14141F;overflow:hidden;margin-top:8px;"><i style="display:block;height:100%;width:' + Math.round(bd / DECO_G * 100) + '%;background:#15803D;"></i></div>';
  h += '</div>';
  for (g = 0; g < DECO_G; g++) {
    var open = decoGroupOpen(g);
    h += '<div style="font-size:13px;font-weight:900;color:#6D28D9;letter-spacing:.04em;text-transform:uppercase;margin:20px 0 10px;">' + DECO_LV[g] + '</div>';
    for (i = g * 3; i < g * 3 + 3; i++) {
      var d = DECO[i], seen = !!st.s[i];
      h += '<div class="gcard" style="align-items:center;' + (seen ? 'background:#E8F7EE;' : (open ? '' : 'opacity:.6;')) + '"' + (open ? ' onclick="decoOpen(' + i + ')"' : '') + '>';
      h += '<div class="gnum" style="' + (seen ? 'background:#15803D;color:#FFFFFF;' : '') + '">' + (seen ? '&#10003;' : (i + 1)) + '</div>';
      h += '<div class="gtx"><div style="font-weight:900;">' + vdEsc(d.nom) + '</div><div style="font-size:12.5px;font-weight:700;color:#4A4A5A;">' + vdEsc(d.aka) + '</div></div>';
      h += '<div style="font-size:20px;font-weight:900;color:#14141F;">' + (open ? '&#8250;' : '&#128274;') + '</div></div>';
    }
    var seenAll = decoGroupSeen(g), sc = st.g[g] || 0, done = decoGroupDone(g);
    if (open && seenAll) {
      h += '<button class="gbtn or" onclick="decoBilanStart(' + g + ')">' + (done ? 'Bilan réussi · ' + sc + '/6 · Refaire' : (sc ? 'Bilan · ' + sc + '/6 · Réessayer' : 'Faire le bilan')) + '</button>';
    } else {
      h += '<div class="gbtn off" style="cursor:default;text-align:center;padding:0 12px;">Bilan · ' + (open ? 'lis les 3 techniques d\'abord' : 'réussis le bilan précédent') + '</div>';
    }
  }
  h += '<div style="margin-top:26px;">';
  if (bd >= DECO_G) {
    h += '<button class="gbtn or" onclick="decoQuizStart()">Quiz final' + (st.q ? ' · meilleur score ' + st.q + '/' + tot : '') + '</button>';
  } else {
    h += '<div class="gbtn off" style="cursor:default;text-align:center;padding:0 12px;">Quiz final · réussis les ' + DECO_G + ' bilans</div>';
  }
  h += '</div>';
  body.innerHTML = h;
}

// ---- culture : lectures courtes ----
function crHero() {
  var k, a, x1, y1, x2, y2, l = '', cx = 285, cy = 95, r1;
  for (k = 0; k < 72; k++) {
    a = k * Math.PI * 2 / 72; r1 = 26 + (k % 3) * 8;
    x1 = cx + r1 * Math.cos(a); y1 = cy + r1 * Math.sin(a); x2 = cx + 400 * Math.cos(a); y2 = cy + 400 * Math.sin(a);
    l += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#FFF8F0" stroke-opacity="' + (k % 2 ? '.10' : '.22') + '" stroke-width="' + (k % 2 ? '1.2' : '1.8') + '"/>';
  }
  var rg = [[18, '#FFB27A', 1, 3], [46, '#FFF8F0', .55, 1.5], [78, '#FFF8F0', .35, 1.5], [118, '#FFF8F0', .2, 1.5], [170, '#FFF8F0', .12, 1.5]], rs = '';
  for (k = 0; k < rg.length; k++) { rs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rg[k][0] + '" fill="none" stroke="' + rg[k][1] + '" stroke-opacity="' + rg[k][2] + '" stroke-width="' + rg[k][3] + '"/>'; }
  return '<svg viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice" style="position:absolute;left:0;top:0;width:100%;height:100%;"><defs><radialGradient id="crg" cx="' + cx + '" cy="' + cy + '" r="210" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#C2410C" stop-opacity=".95"/><stop offset=".25" stop-color="#7B2FE0" stop-opacity=".55"/><stop offset="1" stop-color="#14141F" stop-opacity="0"/></radialGradient></defs><rect width="360" height="260" fill="#14141F"/><rect width="360" height="260" fill="url(#crg)"/>' + l + rs + '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#FFF8F0"/></svg>';
}
function crFit() {
  var body = document.getElementById('cult-body'), blk = document.getElementById('cr-mis'), tb = document.querySelector('#cult .tab');
  if (!body || !blk) return;
  var h = body.clientHeight - (tb ? tb.offsetHeight : 62) - 96;
  blk.style.minHeight = Math.max(380, h) + 'px';
}
function buildCult() {
  var body = document.getElementById('cult-body');
  if (!body) return;
  var m = '<div id="cr-mis" style="position:relative;box-sizing:border-box;min-height:560px;background:#FFF8F0;padding:calc(env(safe-area-inset-top) + 36px) 26px 18px;color:#14141F;display:flex;flex-direction:column;">'
    + '<div style="flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;">'
    + '<div style="font-size:11px;font-weight:900;letter-spacing:3px;color:#6D28D9;">NOTRE MISSION</div>'
    + '<div style="font-size:34px;line-height:1.14;font-weight:900;letter-spacing:-0.3px;margin:14px 0 20px;">Il n\u2019y a pas de citoyen sans <span style="background:linear-gradient(transparent 62%,#FFB27A 62%,#FFB27A 92%,transparent 92%);">compr\u00e9hension.</span></div>'
    + '<div style="font-size:15px;line-height:1.6;font-weight:600;color:#3A3A4A;margin:0 0 20px;">Choisir librement suppose de saisir ce qui nous est dit, d\u2019en mesurer la solidit\u00e9, et de distinguer l\u2019argument qui \u00e9claire de celui qui ne cherche qu\u2019\u00e0 convaincre.</div>'
    + '<div style="font-size:19px;line-height:1.32;font-weight:900;color:#6D28D9;margin:0 0 20px;padding-left:14px;border-left:4px solid #C2410C;">Une d\u00e9mocratie vaut ce que vaut la capacit\u00e9 de ses citoyens \u00e0 comprendre ce sur quoi ils d\u00e9cident.</div>'
    + '<div style="font-size:15px;line-height:1.6;font-weight:800;">Notre mission est de te fournir les outils de lecture qui permettent \u00e0 ton choix de rester pleinement le tien.</div></div>'
    + '<div onclick="crGo()" style="flex:0 0 auto;text-align:center;font-size:12px;font-weight:900;letter-spacing:2px;color:#C2410C;cursor:pointer;padding-top:10px;">LIRE \u00b7 2 MIN<div style="font-size:20px;line-height:1;margin-top:4px;">&#8595;</div></div></div>';
  body.innerHTML = m + '<div id="cr-start">' + crHtml('') + '</div>';
  crFit();
  body.scrollTop = 0;
  crScroll();
}
window.addEventListener('resize', function() { try { crFit(); } catch (e) {} });
function crGo() { var e = document.getElementById('cr-start'); if (e && e.scrollIntoView) { try { e.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { e.scrollIntoView(); } } }
function crHtml(extra) {
  var h = '', p = function(x, c) { return '<p' + (c ? ' class="' + c + '"' : '') + ' style="font-size:16px;line-height:1.7;font-weight:500;margin:0 0 15px;color:#23232F;">' + x + '</p>'; };
  h += '<div style="position:relative;height:270px;overflow:hidden;background:#14141F;">' + crHero();
  h += '<div style="position:absolute;left:22px;bottom:22px;color:#FFF8F0;z-index:2;"><div style="font-size:10.5px;font-weight:900;letter-spacing:3px;color:#FFB27A;">CULTURE \u00b7 2 MIN</div>';
  h += '<div style="font-size:36px;line-height:1.02;font-weight:900;margin-top:8px;letter-spacing:-.5px;">Ce qu\u2019on t\u2019a<br>appris \u00e0 croire</div></div></div>';
  h += '<div style="background:#FFF8F0;padding:16px 22px 60px;flex:1 0 auto;">';
  h += '<div style="font-size:12.5px;font-weight:800;color:#3A3A4A;">Ng\u0169g\u0129 wa Thiong\u2019o \u00b7 Kenya \u00b7 1938-2025</div>';
  h += '<div style="font-size:12px;font-weight:700;color:#6A6A78;margin-top:2px;"><i>D\u00e9coloniser l\u2019esprit</i>, 1986</div>';
  h += '<div style="height:3px;background:#EDE5DA;margin:12px 0 18px;"><i id="cr-bar" style="display:block;height:100%;width:0;background:#C2410C;"></i></div>';
  h += '<div style="font-size:16px;line-height:1.7;font-weight:500;margin:0 0 15px;color:#23232F;"><span style="float:left;font-family:Georgia,serif;font-size:56px;line-height:.85;font-weight:700;color:#6D28D9;padding:4px 10px 0 0;">O</span>n pense souvent qu\u2019une domination s\u2019impose par la force. Ng\u0169g\u0129 wa Thiong\u2019o, \u00e9crivain kenyan, a pass\u00e9 sa vie \u00e0 montrer l\u2019inverse. La force ouvre la porte, mais c\u2019est l\u2019esprit qui doit suivre.</div>';
  h += p('Dans <i>D\u00e9coloniser l\u2019esprit</i>, publi\u00e9 en 1986, il s\u2019int\u00e9resse \u00e0 la langue et \u00e0 ce qu\u2019elle fait \u00e0 un peuple. Il parle de \u00ab\u00a0bombe culturelle\u00a0\u00bb. Elle ne d\u00e9truit rien de visible. Son effet est d\u2019an\u00e9antir chez un peuple la croyance en ses noms, en ses langues, en son environnement, en son h\u00e9ritage. \u00c0 force d\u2019entendre que tout cela vaut moins, on finit par le penser soi-m\u00eame.');
  h += '<div style="margin:6px 0 18px;padding:18px;background:#6D28D9;border-radius:20px;border:2px solid #14141F;box-shadow:0 5px 0 #14141F;color:#FFF8F0;font-size:20px;line-height:1.35;font-weight:900;">\u00ab\u00a0Derri\u00e8re le canon, il y avait la nouvelle \u00e9cole.\u00a0\u00bb<div style="margin-top:8px;font-size:11px;letter-spacing:1.5px;font-weight:800;color:#EADFFD;">NG\u0168G\u0128 WA THIONG\u2019O</div></div>';
  h += p('La langue qu\u2019on y apprend n\u2019est pas neutre. Pour lui, elle ne sert pas seulement \u00e0 d\u00e9crire le monde, elle sert aussi \u00e0 se comprendre soi-m\u00eame. Elle apprend \u00e0 voir le monde d\u2019une certaine fa\u00e7on, et sa propre langue comme une langue de second rang.');
  h += p('Cette manipulation est si efficace parce qu\u2019elle ne ressemble pas \u00e0 une manipulation. Personne n\u2019ordonne de croire quoi que ce soit. On r\u00e9p\u00e8te, on enseigne, et cela finit par sembler normal.');
  h += p('Ng\u0169g\u0129 en a tir\u00e9 les cons\u00e9quences. Son livre est son \u00ab\u00a0adieu \u00e0 l\u2019anglais\u00a0\u00bb, et il a \u00e9crit ensuite dans sa langue maternelle, le gikuyu.');
  h += '<div style="border:2px dashed #14141F;border-radius:16px;background:#FFFFFF;padding:14px 16px;margin-top:6px;"><div style="font-size:11px;letter-spacing:1.5px;font-weight:900;color:#C01B2D;margin-bottom:5px;">\u00c0 RETENIR</div><div style="font-size:15.5px;font-weight:800;line-height:1.5;color:#14141F;">Les croyances les plus solides sont celles qu\u2019on n\u2019a jamais choisies. Demande-toi qui t\u2019a appris cela, et pourquoi cela te semble \u00e9vident.</div></div>';
  h += '<div style="margin-top:16px;"><span style="display:inline-block;border-radius:16px;padding:6px 11px;background:#FFE7D3;border:1.5px solid #C2410C;color:#C2410C;font-size:12.5px;font-weight:800;margin:0 6px 6px 0;">Euph\u00e9misme</span><span style="display:inline-block;border-radius:16px;padding:6px 11px;background:#FFE7D3;border:1.5px solid #C2410C;color:#C2410C;font-size:12.5px;font-weight:800;margin:0 6px 6px 0;">La croyance \u00e0 l\u00e2cher</span></div>';
  h += (extra || '') + '</div>';
  return h;
}
function crScroll() {
  var pg = document.getElementById('cult-body'), b = document.getElementById('cr-bar');
  if (!pg || !b) return;
  var st0 = document.getElementById('cr-start'), o = st0 ? st0.offsetTop : 0, m = pg.scrollHeight - pg.clientHeight - o, v = pg.scrollTop - o;
  b.style.width = (m > 0 && v > 0 ? Math.min(100, Math.round(v / m * 100)) : 0) + '%';
}

function decoOpen(i) {
  if (!decoGroupOpen(Math.floor(i / 3))) return;
  decoCur = { mode: 'fiche', i: i };
  go('deco-play');
  decoPaint();
}
function decoBack() {
  decoCur = null;
  switchTab('deco');
}

function decoTop(label, pct) {
  var t = document.getElementById('dp-lvl'); if (t) t.textContent = label;
  var x = document.getElementById('dp-xp'); if (x) x.style.width = pct + '%';
}
function decoBtn(label, fn, cls) {
  var b = document.getElementById('dp-go');
  if (!b) return;
  b.textContent = label;
  b.className = 'gbtn ' + (cls || 'or');
  b.onclick = fn;
  b.style.display = 'flex';
}
function decoHideBtn() { var b = document.getElementById('dp-go'); if (b) b.style.display = 'none'; }
function decoScrollEnd() {
  var sc = document.getElementById('dp-scroll');
  if (sc) { setTimeout(function() { sc.scrollTop = sc.scrollHeight; }, 60); }
}
function decoQCard(label, text, ctx) {
  return '<div id="dp-qc" style="background:#FFFFFF;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;border-radius:16px;padding:14px;margin-bottom:16px;"><div style="font-size:12.5px;font-weight:900;color:#6D28D9;margin-bottom:6px;">' + label + '</div>' + (ctx ? '<div style="font-size:13.5px;line-height:1.4;font-weight:600;color:#3A3A4A;margin-bottom:8px;">' + vdEsc(ctx) + '</div>' : '') + '<div style="font-size:16px;line-height:1.5;font-weight:700;color:#14141F;">' + vdEsc(text) + '</div></div>';
}
function decoExplBox() {
  return '<div id="dp-expl" style="display:none;margin-top:8px;font-size:14.5px;line-height:1.45;font-weight:700;color:#14141F;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;border-radius:14px;padding:12px 14px;"></div>';
}

function decoPaint() {
  var c = decoCur, body = document.getElementById('dp-body'), sc = document.getElementById('dp-scroll');
  if (!c || !body) return;
  if (sc) sc.scrollTop = 0;
  var tot = DECO.length, h = '', d, g;
  body.style.display = ''; body.style.flexDirection = ''; body.style.minHeight = '';
  if (c.mode === 'fiche') {
    d = DECO[c.i]; g = Math.floor(c.i / 3);
    var st = decoState();
    if (!st.s[c.i]) { st.s[c.i] = 1; decoSave(); }
    decoTop('Technique ' + (c.i + 1) + ' sur ' + tot + ' · ' + DECO_LV[g].split(' · ')[0], Math.round((c.i + 1) / tot * 100));
    h += '<div style="display:inline-block;background:#EADFFD;border:2px solid #14141F;border-radius:99px;padding:3px 12px;font-size:12.5px;font-weight:900;color:#14141F;margin-bottom:10px;">' + vdEsc(d.aka) + '</div>';
    h += '<div style="font-size:26px;font-weight:900;color:#14141F;line-height:1.12;margin-bottom:10px;">' + vdEsc(d.nom) + '</div>';
    h += '<div style="font-size:16px;line-height:1.5;font-weight:600;color:#14141F;margin-bottom:16px;">' + vdEsc(d.def) + '</div>';
    h += '<div style="background:#FFF1E6;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;border-radius:16px;padding:12px 14px;margin-bottom:18px;"><div style="font-size:12.5px;font-weight:900;color:#C2410C;margin-bottom:4px;">COMMENT LA REPÉRER</div><div style="font-size:15px;line-height:1.45;font-weight:600;color:#14141F;">' + vdEsc(d.repere) + '</div></div>';
    h += '<div style="background:#FFFFFF;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;border-radius:16px;padding:12px 14px;margin-bottom:14px;"><div style="font-size:12.5px;font-weight:900;color:#6D28D9;margin-bottom:4px;">EXEMPLE 1</div><div style="font-size:15.5px;line-height:1.45;font-weight:700;color:#14141F;">' + vdEsc(d.ex) + '</div><div style="font-size:14px;line-height:1.45;font-weight:600;color:#3A3A4A;margin-top:8px;">' + vdEsc(d.exa) + '</div></div>';
    h += '<div style="background:#FFFFFF;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;border-radius:16px;padding:12px 14px;margin-bottom:12px;"><div style="font-size:12.5px;font-weight:900;color:#6D28D9;margin-bottom:4px;">EXEMPLE 2</div><div style="font-size:15.5px;line-height:1.45;font-weight:700;color:#14141F;">' + vdEsc(d.exo.t) + '</div><div style="font-size:14px;line-height:1.45;font-weight:600;color:#3A3A4A;margin-top:8px;">' + vdEsc(d.exo.e) + '</div></div>';
    body.innerHTML = h;
    if (c.i % 3 < 2) { decoBtn('Technique suivante', function() { decoOpen(c.i + 1); }, 'or'); }
    else { decoBtn('Faire le bilan', function() { decoBilanStart(g); }, 'or'); }
  } else if (c.mode === 'bil' || c.mode === 'quiz') {
    var it = c.items[c.qi], total = c.items.length, ti = it.t;
    c.answered = false;
    if (c.mode === 'bil') {
      decoTop('Bilan ' + (c.g + 1) + ' · Question ' + (c.qi + 1) + ' sur ' + total, Math.round((c.qi + 1) / total * 100));
      c.opts = decoOpts(ti, (c.g + 1) * 3, 3, ti * 5 + 1 + c.qi);
    } else {
      decoTop('Niveau ' + (decoTier(ti) + 1) + ' · Question ' + (c.qi + 1) + ' sur ' + total, Math.round((c.qi + 1) / total * 100));
      c.opts = decoOpts(ti, DECO.length, Math.min(6, 2 + decoTier(ti) + 1), ti * 5 + 1);
    }
    c.cur = ti; c.curE = it.e;
    h += decoQCard(c.mode === 'bil' ? 'BILAN' : 'QUIZ FINAL', it.text, it.ctx);
    h += '<div style="font-size:14px;font-weight:900;color:#C2410C;margin-bottom:12px;">Quelle technique est utilisée ?</div>';
    h += '<div id="dp-opts">' + decoOptHtml(c.opts, 'decoQPick') + '</div>';
    h += decoExplBox();
    body.innerHTML = h;
    decoFill(body, sc);
    decoHideBtn();
  }
}
// remplit la hauteur de l'écran : la carte de la phrase s'étire, les réponses restent en bas
function decoFill(body, sc) {
  var qc = document.getElementById('dp-qc'), t;
  if (!qc || !sc) return;
  body.style.display = 'flex'; body.style.flexDirection = 'column';
  body.style.minHeight = Math.max(300, sc.clientHeight - 36) + 'px';
  qc.style.flex = '1 1 auto'; qc.style.display = 'flex'; qc.style.flexDirection = 'column';
  qc.style.justifyContent = 'center'; qc.style.minHeight = '150px';
  t = qc.lastChild; if (t) { t.style.fontSize = '19px'; t.style.lineHeight = '1.5'; }
}

function decoAnswered(ok, html) {
  var c = decoCur, ex = document.getElementById('dp-expl');
  if (ok) c.score++;
  var qc0 = document.getElementById('dp-qc'); if (qc0) { qc0.style.flex = '0 1 auto'; qc0.style.minHeight = '0'; var bd0 = document.getElementById('dp-body'); if (bd0) { bd0.style.minHeight = '0'; } }
  if (ex) {
    ex.style.display = 'block';
    ex.style.background = ok ? '#E8F7EE' : '#FFF1E6';
    ex.innerHTML = '<span style="color:' + (ok ? '#15803D' : '#C2410C') + ';font-weight:900;">' + (ok ? 'Bien vu ! ' : 'Pas tout à fait. ') + '</span>' + html;
  }
  var lastQ = c.qi >= c.items.length - 1;
  decoBtn(lastQ ? (c.mode === 'bil' ? 'Voir mon résultat' : 'Voir mon score') : 'Question suivante', function() {
    if (lastQ) { if (c.mode === 'bil') decoBilanEnd(); else decoQuizEnd(); }
    else { decoCur.qi++; decoPaint(); }
  }, 'or');
  decoScrollEnd();
}

// réponse à une question "quelle technique ?" (bilan ou quiz final)
function decoQPick(k) {
  var c = decoCur;
  if (!c || c.answered) return;
  c.answered = true;
  var ok = c.opts[k] === c.cur, kk, o;
  for (kk = 0; kk < c.opts.length; kk++) {
    o = document.getElementById('dp-o' + kk);
    if (!o) continue;
    o.onclick = null;
    if (c.opts[kk] === c.cur) o.style.background = '#BFEBCF';
    else if (kk === k) o.style.background = '#FDE2E4';
    else o.style.opacity = '.55';
  }
  decoAnswered(ok, (ok ? '' : 'C\'était : ' + vdEsc(DECO[c.cur].nom) + '. ') + vdEsc(c.curE));
}
// ---------- bilan d'un groupe de 3 techniques ----------
function decoBilanStart(g) {
  if (!decoGroupOpen(g) || !decoGroupSeen(g)) return;
  var items = [], t, pid, P, i, j, tmp;
  for (t = g * 3; t < g * 3 + 3; t++) {
    pid = decoPlaidFor(t); P = PLAID[pid];
    if (P) { items.push({ t: t, text: P.s[P.f], ctx: P.ctx, e: P.e }); }
    if (DECO_BL[t]) { items.push({ t: t, text: DECO_BL[t].t, e: DECO_BL[t].e }); }
    else { items.push({ t: t, text: DECO[t].bl.t, e: DECO[t].bl.e }); }
    if (!P && DECO[t].bl2) { items.push({ t: t, text: DECO[t].bl2.t, e: DECO[t].bl2.e }); }
  }
  for (i = items.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = items[i]; items[i] = items[j]; items[j] = tmp; }
  decoCur = { mode: 'bil', g: g, items: items, qi: 0, score: 0 };
  go('deco-play');
  decoPaint();
}
function decoBilanEnd() {
  var c = decoCur, g = c.g, sc = c.score, tot = c.items.length, st = decoState();
  var ok = sc >= DECO_PASS, first = !decoGroupDone(g);
  if (sc > (st.g[g] || 0)) { st.g[g] = sc; decoSave(); }
  decoTop('Résultat du bilan', 100);
  var h = '<div style="text-align:center;padding:24px 8px;">';
  h += '<div style="font-size:54px;font-weight:900;color:#14141F;line-height:1;">' + sc + ' / ' + tot + '</div>';
  h += '<div style="font-size:22px;font-weight:900;color:' + (ok ? '#15803D' : '#C2410C') + ';margin-top:10px;">' + (ok ? 'Bilan réussi' : 'Pas encore') + '</div>';
  h += '<div style="font-size:15px;line-height:1.45;font-weight:600;color:#3A3A4A;margin-top:8px;">' + (ok ? (g < DECO_G - 1 ? 'Tu peux passer aux trois techniques suivantes.' : 'Le quiz final est débloqué !') : 'Il faut ' + DECO_PASS + ' bonnes réponses sur ' + tot + '. Relis les fiches, puis réessaie.') + '</div></div>';
  document.getElementById('dp-body').innerHTML = h;
  if (ok) { try { confetti(first ? (g === DECO_G - 1 ? 140 : 80) : 40); } catch(e) {} }
  if (ok) { decoBtn(g < DECO_G - 1 ? 'Techniques suivantes' : 'Retour au Décodeur', function() { if (g < DECO_G - 1) decoOpen((g + 1) * 3); else decoBack(); }, 'or'); }
  else { decoBtn('Réessayer le bilan', function() { decoBilanStart(g); }, 'or'); }
}

// ---------- quiz final (12 questions, tous les niveaux) ----------
function decoQuizStart() {
  if (decoBilansDone() < DECO_G) return;
  var items = [], k;
  for (k = 0; k < DECO.length; k++) items.push({ t: DECO_ORDER[k], text: DECO[DECO_ORDER[k]].qz.t, e: DECO[DECO_ORDER[k]].qz.e });
  decoCur = { mode: 'quiz', items: items, qi: 0, score: 0 };
  go('deco-play');
  decoPaint();
}
function decoQuizEnd() {
  var c = decoCur, tot = c.items.length, sc = c.score, st = decoState();
  if (sc > (st.q || 0)) { st.q = sc; decoSave(); }
  var q6 = Math.round(tot * 0.5), q9 = Math.round(tot * 0.75), q11 = Math.round(tot * 0.9);
  var lab = sc >= q11 ? 'Décodeur d\'élite' : (sc >= q9 ? 'Décodeur certifié' : (sc >= q6 ? 'Bon début' : 'À retravailler'));
  var sub = sc >= q9 ? 'Tu repères les ficelles d\'un discours manipulateur.' : 'Relis les fiches, puis retente le quiz.';
  decoTop('Résultat', 100);
  var h = '<div style="text-align:center;padding:24px 8px;">';
  h += '<div style="font-size:54px;font-weight:900;color:#14141F;line-height:1;">' + sc + ' / ' + tot + '</div>';
  h += '<div style="font-size:22px;font-weight:900;color:' + (sc >= q9 ? '#15803D' : '#C2410C') + ';margin-top:10px;">' + lab + '</div>';
  h += '<div style="font-size:15px;line-height:1.45;font-weight:600;color:#3A3A4A;margin-top:8px;">' + sub + '</div></div>';
  document.getElementById('dp-body').innerHTML = h;
  if (sc >= q9) { try { confetti(sc >= q11 ? 140 : 80); } catch(e) {} }
  decoBtn('Retour au Décodeur', decoBack, 'or');
}

// ===== PLAIDOIRIES : trouver la phrase où le raisonnement ne tient pas (une technique par client) =====
var PLAID = {
  ghost: { t: 0, f: 1, ctx: "Un procureur répond à l'argument de la défense : le registre n'aurait pas été signé le 14.",
    s: ["« La défense affirme que le registre n'a pas été signé ce jour-là. »", "« Or son avocat a déjà été sanctionné par le barreau : on ne peut donc pas le croire. »", "« Le registre porte pourtant bien la date du 14. »", "« Je demande à la cour de rejeter cet argument. »"],
    e: "Une sanction passée de l'avocat ne dit rien sur la signature du registre : on attaque la personne, pas l'argument." },
  assane: { t: 1, f: 2, ctx: "La défense demande seulement qu'on vérifie l'heure du dernier appel téléphonique.",
    s: ["« La défense réclame une vérification. »", "« Nous avons entendu trois témoins, cela suffit. »", "« Elle voudrait donc qu'on ne croie plus aucun témoin dans cette affaire ! »", "« Ce n'est pas sérieux. »"],
    e: "La défense a demandé de vérifier un appel, pas d'écarter tous les témoins : sa position a été déformée pour être attaquée plus facilement." },
  annalise: { t: 2, f: 3, ctx: "Un client a oublié de déclarer un virement de 200 euros.",
    s: ["« Le virement est de 200 euros. »", "« Il a été fait par erreur, le 3 mars. »", "« Je demande une sanction exemplaire. »", "« Si on le laisse faire, demain toutes les entreprises cacheront leurs comptes et l'économie s'effondrera. »"],
    e: "On passe d'un oubli de 200 euros à l'effondrement de l'économie, sans prouver aucune étape intermédiaire : c'est une pente glissante." },
  sully: { t: 3, f: 0, ctx: "Un officier a quitté son poste à 22 h. On cherche à comprendre pourquoi.",
    s: ["« Soit il a abandonné ses hommes, soit il a trahi la mission : il n'y a pas d'autre explication. »", "« Le registre confirme son absence. »", "« Dans les deux cas, il est responsable. »", "« Je laisse la cour en juger. »"],
    e: "Il existe d'autres explications possibles (un ordre, un malaise, une urgence) : on ne présente que deux options pour forcer la conclusion." },
  tommy: { t: 4, f: 1, ctx: "Un contrat a été signé le 3 mars. On discute de sa validité.",
    s: ["« Le contrat a été signé le 3 mars, la banque l'atteste. »", "« Le professeur Lemoine, chirurgien réputé, estime qu'il est nul : je le suivrai. »", "« Le notaire n'a relevé aucune irrégularité de forme. »", "« Je demande donc son annulation. »"],
    e: "Un chirurgien n'est pas juriste : on s'appuie sur la réputation de quelqu'un hors de son domaine, alors que le notaire, lui, ne voit aucune irrégularité." },
  walter: { t: 5, f: 2, ctx: "Un produit est accusé d'être défectueux.",
    s: ["« Mon client est accusé d'avoir vendu un produit défectueux. »", "« L'expertise, datée du 5 juin, évoque un défaut sur un lot. »", "« Pourtant il s'est vendu à plus de 200 000 exemplaires en deux ans : les consommateurs ont tranché. »", "« Je demande l'acquittement. »"],
    e: "Le nombre de ventes ne prouve pas l'absence de défaut sur un lot : on s'appuie sur la popularité au lieu de répondre à l'expertise." },
  apash: { t: 6, f: 3, ctx: "Deux pièces décrivent l'état d'un bâtiment. On discute de leur recevabilité.",
    s: ["« Deux pièces décrivent l'état du bâtiment. »", "« Elles datent du mois dernier. »", "« L'expert confirme la fissure d'un mur porteur. »", "« Je ne dis pas qu'un drame est certain, mais voulez-vous être celui qui l'aura laissé arriver ? »"],
    e: "La fissure est un fait, mais la dernière phrase n'argumente pas : elle joue sur la culpabilité et la peur. C'est un appel à la peur." },
  sakho: { t: 7, f: 0, ctx: "Un témoin affirme avoir vu l'accusé à 19 h. On discute de sa fiabilité.",
    s: ["« Trois personnes de ce quartier m'ont déjà menti : on ne peut décidément pas se fier à ses habitants. »", "« Ce témoin dit avoir vu l'accusé à 19 h. »", "« Il habite pourtant ce quartier depuis dix ans. »", "« Je laisse la cour juger. »"],
    e: "Trois cas ne permettent pas de juger tous les habitants d'un quartier : c'est une généralisation hâtive." },
  wilson: { t: 8, f: 1, ctx: "Une fuite d'eau a été découverte jeudi dans un immeuble.",
    s: ["« La fuite a été découverte jeudi. »", "« Elle est apparue juste après le passage du plombier : c'est lui le responsable. »", "« Le rapport mentionne aussi un tuyau très rouillé. »", "« Il faut malgré tout l'entendre. »"],
    e: "Que la fuite apparaisse après le passage du plombier ne prouve pas qu'il en soit la cause : le rapport donne d'ailleurs une autre explication. C'est une fausse cause." },
  ebony: { t: 9, f: 2, ctx: "On discute de la fiabilité d'un registre officiel.",
    s: ["« Le registre porte le tampon du greffe. »", "« Il est mis à jour chaque semaine. »", "« On peut s'y fier, car ce qui est écrit dans un registre fiable est forcément exact. »", "« Je n'ai pas d'autre pièce à présenter. »"],
    e: "« Fiable » et « exact » disent la même chose : la raison répète la conclusion. Le tampon et la mise à jour, eux, étaient de vrais arguments." },
  franklin: { t: 10, f: 3, ctx: "La défense demande pourquoi la porte était restée ouverte à minuit.",
    s: ["« La défense demande pourquoi la porte était ouverte. »", "« Le gardien reconnaît un oubli. »", "« Le rapport de police date du 2 mars. »", "« Songez surtout à tout ce que mon client a fait pour cette entreprise. »"],
    e: "La question de la porte n'a pas reçu de réponse : on déplace la discussion vers les mérites du client. C'est une diversion." },
  nahwajin: { t: 11, f: 1, ctx: "On reproche à l'avocat d'avoir omis une pièce de son dossier.",
    s: ["« Vous me reprochez l'absence d'une pièce. »", "« Certes, mais votre propre dossier en omettait déjà trois l'an dernier. »", "« Je maintiens donc mon dossier tel quel. »", "« J'en ai terminé. »"],
    e: "On ne répond pas au reproche : on rappelle une faute de l'autre. Le « et toi ? » n'efface pas l'omission." }
};
function decoPlaidFor(t) {
  var k;
  for (k in PLAID) { if (PLAID.hasOwnProperty(k) && PLAID[k].t === t) return k; }
  return '';
}
// ===== MANIPULE-MOI : phrases toutes faites (t = index dans DECO, -1 = aucune technique valide ; lv 1 évident à 4 très subtil)
var MM = [
  {"id":"pb1","lv":1,"p":"— Je voudrais sortir ce soir avec mes amis. — Donc tu préfères tes amis à ta famille.","t":1,"e":"Il voulait sortir un soir, pas choisir entre amis et famille. On déforme sa phrase pour le rendre coupable.","b":"Vouloir sortir, c'est abandonner sa famille."},
  {"id":"pd2","lv":1,"p":"Soit tu rentres tout de suite, soit tu ne reviens plus jamais.","t":3,"e":"Il y a d'autres options : rentrer plus tard, en parler. On présente deux choix extrêmes pour forcer.","b":"Si on ne cède pas, tout est fini."},
  {"id":"pg2","lv":1,"p":"Si tu pars, tu resteras seul(e) toute ta vie.","t":6,"e":"Rien ne prouve que partir te rendra seul(e) pour toujours. Cette peur sert à te retenir.","b":"Celui qui te fait peur de rester seul(e) te veut du bien."},
  {"id":"ph2","lv":1,"p":"Mon ex m'a trompé : tous les hommes sont infidèles.","t":7,"e":"Une personne infidèle ne dit rien de tous les hommes. On généralise à partir d'un seul cas vécu.","b":"Un cas personnel vaut une règle générale."},
  {"id":"pl2","lv":1,"p":"— Tu ne ranges jamais rien. — Et toi, tu as laissé la porte ouverte hier.","t":11,"e":"Le reproche n'est pas traité : on en fait un autre. Les torts de l'un ne rendent pas ceux de l'autre acceptables.","b":"Les torts de l'autre effacent les miens."},
  {"id":"pv1","lv":1,"p":"Je n'ai pas aimé que tu rentres sans prévenir. Peux-tu m'écrire quand tu es en retard ?","t":-1,"e":"La gêne est dite avec un fait précis et une demande claire et réalisable. Dire ce qui gêne et ce qu'on demande n'est pas manipuler.","b":"Dire ce qui gêne, c'est reprocher."},
  {"id":"pv11","lv":1,"p":"J'aimerais passer plus de temps avec toi. Samedi, on peut sortir tous les deux ?","t":-1,"e":"C'est une invitation claire, à laquelle on peut répondre non. Exprimer un désir n'est pas manipuler.","b":"Demander du temps, c'est mettre la pression."},
  {"id":"pv14","lv":1,"p":"Je t'ai blessé hier, et je m'en excuse. Je n'aurais pas dû dire ça.","t":-1,"e":"C'est une excuse précise, sans reproche caché. S'excuser n'est pas manipuler.","b":"S'excuser, c'est donner le pouvoir à l'autre."},
  {"id":"pv19","lv":1,"p":"Je n'ai pas envie de sortir ce soir, mais on peut se voir dimanche.","t":-1,"e":"C'est un refus honnête avec une autre proposition. Dire non sans pression n'est pas manipuler.","b":"Dire non à une sortie, c'est rejeter l'autre."},
  {"id":"pa1","lv":1,"p":"Tu veux me donner des conseils sur l'argent ? Regarde d'abord comment tu t'habilles.","t":0,"e":"On ne répond pas au conseil : on se moque de la personne. Sa façon de s'habiller ne dit rien de la valeur de son conseil.","b":"Pour juger un conseil, il suffit de juger celui qui le donne."},
  {"id":"pb7","lv":1,"p":"— Je voudrais travailler un peu moins le week-end. — Donc tu ne veux plus jamais travailler.","t":1,"e":"« Un peu moins » devient « plus jamais ». On caricature sa demande pour la refuser.","b":"Demander moins, c'est tout refuser."},
  {"id":"pc1","lv":1,"p":"Si tu rates un seul cours, tu vas en rater dix, puis tu abandonneras l'école et tu finiras à la rue.","t":2,"e":"Une absence ne mène pas automatiquement à l'abandon de l'école. Chaque étape est annoncée comme inévitable, sans preuve.","b":"Un petit écart mène forcément au pire."},
  {"id":"pd1","lv":1,"p":"Soit tu fais comme moi, soit tu fais n'importe quoi.","t":3,"e":"Il existe d'autres façons de faire, ni la sienne ni n'importe quoi. On ne montre que deux choix et on cache les autres.","b":"Il n'y a qu'une bonne façon de faire."},
  {"id":"pe1","lv":1,"p":"Un grand chanteur dit que ce régime est miraculeux. Donc il marche.","t":4,"e":"Être célèbre pour la musique ne rend pas expert en régimes. On cite une personne, pas une preuve.","b":"Quelqu'un de célèbre a forcément raison."},
  {"id":"pf1","lv":1,"p":"Tout le monde achète ce téléphone, donc il est bien.","t":5,"e":"Ce que beaucoup achètent n'est pas forcément bon. Le nombre d'acheteurs ne dit rien de la qualité.","b":"Beaucoup d'acheteurs prouvent la qualité."},
  {"id":"pg1","lv":1,"p":"Si tu n'achètes pas cette assurance aujourd'hui, un malheur va t'arriver.","t":6,"e":"Aucun fait n'est donné, juste une menace vague. La peur sert à te faire acheter vite, pas à t'informer.","b":"Une menace vague est un avertissement sérieux."},
  {"id":"ph1","lv":1,"p":"J'ai croisé deux jeunes impolis dans le bus : les jeunes d'aujourd'hui n'ont aucun respect.","t":7,"e":"Deux jeunes ne représentent pas tous les jeunes. On généralise à partir de deux cas.","b":"Deux cas suffisent à juger tout un groupe."},
  {"id":"pk7","lv":2,"p":"— Tu m'avais promis de venir. — Tu as vu comme j'ai bien préparé la fête ?","t":10,"e":"On reproche une promesse non tenue, on répond par ce qu'on a bien fait. La promesse n'est pas abordée.","b":"Faire bien une chose compense une promesse non tenue."},
  {"id":"pl6","lv":2,"p":"— Tu n'écoutes jamais. — Et toi, tu m'écoutes, peut-être ?","t":11,"e":"La remarque est renvoyée par une question sur l'autre. On ne répond pas à « tu n'écoutes jamais ».","b":"Une question retournée est une réponse."},
  {"id":"pv32","lv":2,"p":"Je me sens mal à l'aise quand tu me parles comme ça. Peux-tu changer de ton ?","t":-1,"e":"L'inconfort est dit sans insulte et la demande est claire. Dire ce qui gêne n'est pas manipuler.","b":"Dire que ça gêne, c'est accuser."},
  {"id":"pv42","lv":2,"p":"J'ai besoin d'un peu de temps seul ce soir, ça n'a rien à voir avec toi.","t":-1,"e":"Un besoin de calme dit clairement, sans reproche. Dire ce dont on a besoin n'est pas manipuler.","b":"Vouloir du temps seul, c'est rejeter l'autre."},
  {"id":"pv45","lv":2,"p":"On n'est pas d'accord, et ce n'est pas grave. On peut en reparler plus tard.","t":-1,"e":"Le désaccord est accepté, la discussion remise à plus tard. Aucune pression.","b":"Un désaccord détruit une relation."},
  {"id":"pa2","lv":2,"p":"Ne l'écoute pas, il a déjà menti une fois. Son plan ne vaut rien.","t":0,"e":"Un mensonge passé ne prouve pas que le plan est mauvais. Il faut examiner le plan lui-même.","b":"Qui a menti une fois a toujours tort."},
  {"id":"pb2","lv":2,"p":"— On pourrait moins manger dehors. — Donc tu veux qu'on ne sorte plus jamais de chez nous.","t":1,"e":"« Moins » devient « jamais ». On attaque une idée extrême que personne n'a proposée.","b":"Faire un peu moins, c'est tout arrêter."},
  {"id":"pc2","lv":2,"p":"Si on le laisse arriver en retard aujourd'hui, demain plus personne ne respectera les horaires, et l'entreprise fermera.","t":2,"e":"Un retard ne mène pas à la fin de l'entreprise. On enchaîne des étapes sans montrer qu'elles arrivent vraiment.","b":"Une exception en entraîne forcément dix."},
  {"id":"pd3","lv":2,"p":"Soit tu fais ce métier, soit tu seras un raté.","t":3,"e":"On peut aimer un autre métier sans être un raté. Seules deux options sont montrées.","b":"Hors de ce métier, il n'y a que l'échec."},
  {"id":"pe3","lv":2,"p":"Le pasteur dit que ce terrain est une mauvaise affaire. Donc il ne faut pas l'acheter.","t":4,"e":"Le pasteur n'est pas forcément expert en terrains. Son avis n'est pas une preuve sur la valeur de celui-ci.","b":"Une personne respectée a raison sur tout."},
  {"id":"pf3","lv":2,"p":"Un million de personnes ont vu cette vidéo, donc ce qu'elle dit est vrai.","t":5,"e":"Beaucoup de vues ne prouvent pas que c'est vrai. Des fausses informations sont aussi très vues.","b":"Plus c'est vu, plus c'est vrai."},
  {"id":"pg3","lv":2,"p":"Sans ce stage, tu ne trouveras jamais de travail.","t":6,"e":"Un stage ne décide pas de tout ton avenir. On te fait peur pour que tu acceptes.","b":"Une seule occasion manquée gâche tout."},
  {"id":"ph3","lv":2,"p":"Ce vendeur m'a arnaqué : tous les commerçants de ce marché sont des voleurs.","t":7,"e":"Un vendeur malhonnête ne rend pas tous les commerçants voleurs. On juge un groupe entier sur un cas.","b":"Un mauvais exemple condamne tout un groupe."},
  {"id":"pi4","lv":2,"p":"J'ai pris ce sirop, et mon rhume est parti en quelques jours : le sirop m'a guéri.","t":8,"e":"Un rhume passe tout seul en quelques jours. Rien ne prouve que le sirop l'a guéri.","b":"Ce que je prends avant d'aller mieux m'a guéri."},
  {"id":"pj3","lv":2,"p":"Le règlement est juste parce que c'est le règlement.","t":9,"e":"On prouve la phrase par elle-même. Il faudrait dire pourquoi le règlement est juste.","b":"Une règle est juste parce qu'elle existe."},
  {"id":"pk3","lv":2,"p":"— Pourquoi l'eau est coupée depuis trois jours ? — Depuis mon arrivée, nous avons construit trois écoles.","t":10,"e":"On demande pourquoi l'eau est coupée, on répond par une autre réussite. La question reste sans réponse.","b":"Un succès ailleurs excuse un problème ici."},
  {"id":"pl3","lv":2,"p":"— Tu ne devrais pas mentir. — Toi aussi, tu en as bien fait autant.","t":11,"e":"Que l'autre ait aussi menti ne rend pas le mensonge acceptable. On évite de répondre.","b":"Une faute en vaut une autre."},
  {"id":"pv12","lv":2,"p":"Je préfère comparer deux devis avant de décider. Peux-tu m'en envoyer un autre ?","t":-1,"e":"Comparer avant de décider est prudent et honnête. Il n'y a pas de pression.","b":"Demander un autre devis, c'est se méfier de l'autre."},
  {"id":"pv13","lv":2,"p":"Les pompiers disent de ne jamais laisser une bougie allumée sans surveillance.","t":-1,"e":"Les pompiers donnent un conseil de sécurité fondé sur des cas réels. Citer des experts sur leur propre sujet n'est pas un appel à l'autorité.","b":"Citer des experts est toujours un argument d'autorité."},
  {"id":"pa5","lv":2,"p":"Les conseils d'un divorcé sur le couple ? Laisse tomber.","t":0,"e":"Le divorce de la personne ne dit rien sur la qualité de ses conseils. On écarte l'avis sans l'examiner.","b":"Celui qui a échoué ne peut rien nous apprendre."},
  {"id":"pb3","lv":2,"p":"— Je ne veux pas prêter d'argent à mon frère. — Tu veux donc laisser ta famille mourir de faim.","t":1,"e":"Refuser un prêt n'est pas laisser mourir de faim. L'exagération rend le refus monstrueux.","b":"Refuser un prêt, c'est abandonner quelqu'un."},
  {"id":"pc4","lv":2,"p":"Un petit mensonge aujourd'hui, et bientôt tu ne diras plus jamais la vérité à personne.","t":2,"e":"Un petit mensonge ne fait pas de quelqu'un un menteur permanent. Rien ne prouve cet enchaînement.","b":"Une faute en entraîne forcément de pires."},
  {"id":"pd4","lv":2,"p":"Ou tu acceptes mon offre aujourd'hui, ou tu n'auras jamais d'emploi.","t":3,"e":"Refuser une offre ne veut pas dire ne jamais avoir d'emploi. On cache les autres possibilités.","b":"Une offre est la dernière chance."},
  {"id":"pe4","lv":2,"p":"Mon oncle est avocat : il dit que ce contrat est bon, pas besoin de le lire.","t":4,"e":"Un avocat de la famille peut se tromper. Ne pas lire un contrat, c'est faire confiance sans vérifier.","b":"Un proche expert dispense de vérifier."},
  {"id":"pf4","lv":2,"p":"Tous tes amis ont investi dans cette société. Tu ne vas pas rester le seul.","t":5,"e":"Que tes amis aient investi ne prouve pas que la société est sûre. On te pousse à suivre pour ne pas être seul.","b":"Il ne faut pas rester seul contre le groupe."},
  {"id":"pb6","lv":3,"p":"— Je préfère prendre mon temps avant de me marier. — Tu ne crois donc pas à l'amour.","t":1,"e":"Prendre son temps n'est pas rejeter l'amour. On lui prête une opinion qu'il n'a pas pour l'attaquer.","b":"Hésiter, c'est ne pas aimer."},
  {"id":"pd5","lv":3,"p":"Tu m'aimes ou tu ne m'aimes pas. Si tu m'aimes, tu ne sors pas ce soir.","t":3,"e":"On peut aimer quelqu'un et sortir. On enferme l'autre dans deux cases pour l'empêcher de sortir.","b":"Aimer, c'est renoncer à ses sorties."},
  {"id":"pg8","lv":3,"p":"Si tu ne fais pas ce que je dis, ta famille ne te parlera plus.","t":6,"e":"Cette menace n'est pas une raison : elle sert à te faire obéir par peur de perdre les tiens.","b":"Obéir par peur, c'est être loyal."},
  {"id":"pv41","lv":3,"p":"Je ne veux pas que tu fasses ça par obligation. Fais-le seulement si tu en as envie.","t":-1,"e":"Elle laisse l'autre libre et refuse que ce soit une obligation. Aucune pression.","b":"Dire « seulement si tu en as envie » est un piège."},
  {"id":"pa4","lv":3,"p":"Elle veut réduire les dépenses ? Avec le salaire qu'elle a, elle ne comprend rien à la vie.","t":0,"e":"On ignore sa proposition et on s'en prend à son salaire. Son revenu ne dit pas si la proposition est bonne.","b":"Seuls ceux qui vivent comme nous peuvent avoir raison."},
  {"id":"pb5","lv":3,"p":"— Il faudrait contrôler un peu les prix. — Alors tu veux que l'État décide de toute notre vie.","t":1,"e":"« Contrôler un peu les prix » devient « décider de toute notre vie ». On combat une idée qu'il n'a pas défendue.","b":"Une règle partielle mène à un contrôle total."},
  {"id":"pc6","lv":3,"p":"Si tu fais cet effort pour lui, il n'en aura jamais assez et tu perdras toute ta liberté.","t":2,"e":"Faire un effort une fois ne veut pas dire qu'on perdra toute sa liberté. On annonce un enchaînement sans le démontrer.","b":"Céder une fois, c'est céder pour toujours."},
  {"id":"pd6","lv":3,"p":"On baisse les impôts, ou on laisse mourir les hôpitaux.","t":3,"e":"Des solutions existent entre les deux : réduire certaines dépenses, changer des priorités. Le choix annoncé est faux.","b":"Il faut choisir un camp ou l'autre."},
  {"id":"pe6","lv":3,"p":"Mon patron dit que cette méthode marche, donc inutile de vérifier.","t":4,"e":"Le patron est une personne, pas une preuve. Savoir si la méthode marche demande de vérifier.","b":"Le chef a toujours raison."},
  {"id":"pf6","lv":3,"p":"Autant de gens ne peuvent pas se tromper : ce régime marche.","t":5,"e":"Un grand nombre de personnes peut se tromper. Il faut des preuves sur le régime lui-même.","b":"La foule ne se trompe jamais."},
  {"id":"pg6","lv":3,"p":"Si tu ne finis pas ce dossier, ton patron te mettra à la porte, tu le sais.","t":6,"e":"La menace d'être renvoyé n'est pas un fait. Elle sert à te presser, pas à te dire ce qui va arriver.","b":"Quand on me menace, c'est qu'on a raison."},
  {"id":"ph6","lv":3,"p":"Mon voisin pasteur m'a menti : tous les pasteurs sont des escrocs.","t":7,"e":"Un pasteur menteur ne rend pas tous les pasteurs escrocs. On étend la faute d'un seul à tout un groupe.","b":"La faute d'un seul est celle de tous."},
  {"id":"pi3","lv":3,"p":"Les ventes de glaces augmentent l'été, et les noyades aussi : les glaces provoquent des noyades.","t":8,"e":"Les glaces et les noyades augmentent toutes deux avec la chaleur. Une troisième cause explique les deux, pas un lien direct.","b":"Deux choses qui augmentent ensemble se causent."},
  {"id":"pj7","lv":3,"p":"Tu dois me croire parce que je dis la vérité, et je dis la vérité parce que je suis digne de confiance.","t":9,"e":"Chaque affirmation s'appuie sur l'autre. Le cercle ne prouve rien.","b":"Se déclarer digne de confiance suffit."},
  {"id":"pk5","lv":3,"p":"— Pourquoi le prix a-t-il augmenté ? — L'important, c'est que notre produit est de qualité.","t":10,"e":"On demande pourquoi le prix monte, on répond que le produit est bon. La question n'est pas traitée.","b":"Une qualité justifie une hausse sans l'expliquer."},
  {"id":"pl4","lv":3,"p":"— Cette politique est injuste. — Votre parti a fait pareil il y a dix ans.","t":11,"e":"Ce que le parti a fait il y a dix ans ne répond pas à ce que dit la phrase aujourd'hui. On renvoie la faute.","b":"Une politique passée rend la critique d'aujourd'hui fausse."},
  {"id":"pv10","lv":3,"p":"Si tu ne paies pas la facture avant vendredi, ils coupent l'électricité. C'est écrit sur le courrier.","t":-1,"e":"Le risque est un fait écrit sur le courrier, avec une date et une conséquence connues. Un avertissement vérifiable n'est pas un appel à la peur.","b":"Tout avertissement est une menace."},
  {"id":"pv17","lv":3,"p":"Mon avis, c'est qu'on devrait attendre un mois. Voici mes raisons : le prix va baisser et on n'a pas d'urgence.","t":-1,"e":"L'avis est donné avec ses raisons, et l'autre peut les discuter. Avoir un avis argumenté n'est pas manipuler.","b":"Donner son avis, c'est imposer."},
  {"id":"pa7","lv":3,"p":"Ce candidat parle d'emploi ? Il est trop jeune pour être pris au sérieux.","t":0,"e":"L'âge ne répond pas à ce que le candidat propose. On rejette la personne, pas son programme.","b":"Un jeune a forcément tort."},
  {"id":"pb8","lv":3,"p":"— Je préfère ne pas parler politique à table. — Tu veux donc interdire à tout le monde d'avoir un avis.","t":1,"e":"Préférer éviter un sujet à table n'est pas interdire d'avoir un avis. On grossit sa phrase pour l'attaquer.","b":"Ne pas vouloir en parler, c'est vouloir faire taire."},
  {"id":"pc7","lv":3,"p":"Une seule cigarette entre amis, et dans un an tu fumeras deux paquets par jour.","t":2,"e":"Une cigarette n'entraîne pas deux paquets par jour. L'avenir est annoncé comme certain alors qu'il ne l'est pas.","b":"Un premier pas conduit forcément au pire."},
  {"id":"pd8","lv":3,"p":"Il n'y a que deux choix : économiser sur la nourriture ou perdre la maison.","t":3,"e":"D'autres solutions existent : renégocier, changer de logement, gagner plus. On réduit le problème à deux options.","b":"Quand c'est difficile, il n'y a que deux issues."},
  {"id":"pe7","lv":3,"p":"Un professeur de droit a dit à la télé que cette loi est mauvaise. Donc elle est mauvaise.","t":4,"e":"Même un professeur peut se tromper, et il donne son avis, pas des raisons. Il faudrait regarder ce que dit la loi.","b":"Un titre d'expert rend l'avis vrai."},
  {"id":"pf7","lv":3,"p":"Tout le monde fait ça au travail, ce n'est donc pas grave.","t":5,"e":"Que tout le monde le fasse ne le rend pas acceptable. Une habitude répandue peut rester une faute.","b":"Ce que tout le monde fait n'est pas grave."},
  {"id":"pg7","lv":3,"p":"Vote pour moi, sinon le pays sombrera dans le chaos.","t":6,"e":"Aucun bilan, aucun programme : seulement la peur du chaos. Une promesse honnête explique ce qu'elle fera.","b":"Un candidat qui annonce le chaos dit vrai."},
  {"id":"ph7","lv":3,"p":"Il a raté un examen : il est incapable de réussir quoi que ce soit.","t":7,"e":"Un examen raté ne prouve pas qu'on est incapable de tout. On tire une conclusion énorme d'un seul fait.","b":"Un échec définit une personne."},
  {"id":"pi7","lv":3,"p":"Depuis la nouvelle application, les notes ont baissé : l'application rend les élèves bêtes.","t":8,"e":"Les notes baissent pour de nombreuses raisons. Relier la baisse à l'application seule est une conclusion sans preuve.","b":"Si ça change après un nouvel outil, c'est lui la cause."},
  {"id":"pv18","lv":3,"p":"L'infirmière m'a montré le carnet : il manque deux vaccins à l'enfant.","t":-1,"e":"Le fait est vérifiable : le carnet est montré. Ce n'est pas un appel à l'autorité mais un constat.","b":"Citer une soignante, c'est toujours se cacher derrière elle."},
  {"id":"pv26","lv":3,"p":"Si tu ne mets pas ton casque, tu risques de te blesser gravement : c'est pour ça que la loi l'impose.","t":-1,"e":"Le risque est réel et la loi existe pour le limiter. Mentionner un danger réel n'est pas jouer sur la peur.","b":"Parler d'un danger, c'est faire peur pour manipuler."},
  {"id":"pa8","lv":3,"p":"Ne prends pas son avis sur la religion : il ne va jamais à l'église.","t":0,"e":"Qu'il aille ou non à l'église ne dit pas si son avis est juste. On juge la personne, pas l'avis.","b":"On ne peut parler d'un sujet que si on le pratique."},
  {"id":"pe8","lv":3,"p":"Ma voisine est infirmière, elle dit que ce remède de grand-mère guérit tout.","t":4,"e":"Être infirmière ne rend pas experte en remèdes de grand-mère. L'argument repose sur le métier, pas sur une preuve.","b":"Un métier de santé rend tout conseil de santé fiable."},
  {"id":"pf8","lv":3,"p":"La majorité des gens vote pour lui, donc il a forcément raison.","t":5,"e":"La majorité peut voter pour quelqu'un qui a tort. Le nombre de voix ne prouve pas la valeur de ses idées.","b":"La majorité a toujours raison."},
  {"id":"pi8","lv":3,"p":"Ma tante a arrêté le café et son mal de dos a disparu : le café causait son mal de dos.","t":8,"e":"Le mal de dos a pu disparaître pour d'autres raisons. L'arrêt du café n'est qu'une coïncidence possible.","b":"Ce que j'arrête explique ce qui change."},
  {"id":"pv3","lv":3,"p":"Le médecin m'a montré ma radio : j'ai une fracture, je dois garder le plâtre six semaines.","t":-1,"e":"C'est un avis médical appuyé sur un fait montré. Le médecin n'est pas cité à la place d'une preuve : la preuve est là.","b":"Un avis médical est toujours un argument d'autorité."},
  {"id":"pv33","lv":3,"p":"Si on part maintenant, on évite les embouteillages. Il y a un accident sur la route, regarde l'application.","t":-1,"e":"Un fait vérifiable (l'accident, l'application) justifie la proposition. Ce n'est pas un appel à la peur.","b":"Évoquer un risque réel, c'est manipuler."},
  {"id":"pv36","lv":3,"p":"J'ai changé d'avis après avoir lu l'étude, voici ce qui m'a convaincu.","t":-1,"e":"Il change d'avis après avoir lu une étude et explique pourquoi. Changer d'avis avec des raisons n'est pas manipuler.","b":"Changer d'avis, c'est se contredire."},
  {"id":"pv40","lv":3,"p":"Nous avons comparé trois offres, et celle-ci est la moins chère pour la même qualité.","t":-1,"e":"La comparaison est appuyée sur trois offres vérifiables. On donne un résultat, pas une pression.","b":"Une offre « la moins chère » est toujours un piège."},
  {"id":"pv44","lv":3,"p":"Ce médicament peut provoquer de la somnolence : c'est écrit sur la notice, ne conduis pas après.","t":-1,"e":"La notice est un fait écrit. Un risque réel est signalé, pas exagéré.","b":"Un avertissement de notice est une menace."},
  {"id":"pv25","lv":4,"p":"Mon patron m'a expliqué pourquoi la prime change : les ventes ont baissé de 20 % ce trimestre, il m'a montré les chiffres.","t":-1,"e":"La baisse de la prime est expliquée avec des chiffres montrés. Un fait appuyé par des chiffres n'est pas un appel à l'autorité.","b":"Un patron qui explique cherche à te convaincre de force."},
  {"id":"pv35","lv":4,"p":"Mon frère m'a dit que ce vendeur est sérieux, mais je vais quand même vérifier les avis avant d'acheter.","t":-1,"e":"Il écoute l'avis de son frère, puis il vérifie par lui-même. Ce n'est pas un appel à l'autorité.","b":"Écouter un proche, c'est se faire manipuler."},
  {"id":"pv48","lv":4,"p":"Je te propose deux horaires : mardi à 18 h ou jeudi à 12 h. Les deux me conviennent.","t":-1,"e":"Deux horaires sont proposés, et l'autre peut en demander un troisième. Ce n'est pas un faux dilemme : les deux conviennent vraiment.","b":"Proposer deux options, c'est forcer le choix."},
  {"id":"pv49","lv":4,"p":"Cette offre se termine vraiment le 31 : la date est écrite sur le contrat.","t":-1,"e":"C'est une date limite réelle, écrite dans le contrat. Ce n'est pas une fausse urgence.","b":"Toute date limite est une pression."},
  {"id":"pv50","lv":4,"p":"Beaucoup de gens utilisent cette application, mais j'ai d'abord lu les avis détaillés avant de te la conseiller.","t":-1,"e":"Il cite la popularité mais l'appuie sur sa propre vérification. Ce n'est pas un appel à la popularité.","b":"Parler de popularité, c'est manipuler."},
  {"id":"q01","lv":4,"p":"« Ce syndicat reçoit le soutien d'un parti extrémiste. Ses revendications sur les salaires sont donc à rejeter. »","t":12,"e":"On juge les revendications sur le soutien reçu, pas sur leur contenu. Des salaires justes ou injustes ne dépendent pas de qui les soutient.","b":"Une idée est mauvaise si de mauvaises personnes la défendent."},
  {"id":"q02","lv":5,"p":"« Ce médecin a déjà travaillé avec un laboratoire condamné. Son avis sur ce vaccin ne vaut rien. »","t":12,"e":"Son passé avec un laboratoire n'est pas un argument contre son avis. Il faut examiner ce qu'il dit du vaccin.","b":"Qui a côtoyé un coupable a forcément tort."},
  {"id":"q03","lv":4,"p":"Ce candidat est ami avec un homme accusé de fraude. Il n'est pas honnête non plus.","t":12,"e":"Être ami avec quelqu'un ne rend pas coupable des mêmes actes. On transfère la faute d'un autre sur lui.","b":"On est comme les gens qu'on fréquente."},
  {"id":"q04","lv":4,"p":"Voler un pain pour manger ou détourner un million d'euros, c'est le même vol.","t":13,"e":"Les deux sont interdits, mais ils ne pèsent pas pareil. On les met sur le même plan pour effacer la différence de gravité.","b":"Ce qui est interdit se vaut toujours."},
  {"id":"q05","lv":4,"p":"Critiquer le gouvernement ou appeler à renverser l'État, c'est la même chose.","t":13,"e":"Critiquer est un droit, renverser l'État est un autre acte. On confond deux choses très différentes.","b":"Critiquer, c'est déjà attaquer."},
  {"id":"q06","lv":5,"p":"Un retard de cinq minutes ou une absence d'une semaine : dans les deux cas, tu ne respectes pas ton équipe.","t":13,"e":"Cinq minutes et une semaine n'ont pas le même poids. En les mettant ensemble, on rend le petit retard aussi grave que l'absence.","b":"Tous les manquements se valent."},
  {"id":"q07","lv":4,"p":"— Un vrai supporter ne critique jamais son équipe. — Moi, je critique l'entraîneur. — Alors tu n'es pas un vrai supporter.","t":14,"e":"Quand un exemple contredit la règle, on exclut la personne au lieu de revoir la règle. Critiquer n'empêche pas d'aimer son équipe.","b":"Un vrai fan ne critique jamais."},
  {"id":"q08","lv":5,"p":"— Aucun parent qui aime ses enfants n'accepterait ça. — J'ai accepté, et je les aime. — Alors tu ne les aimes pas vraiment.","t":14,"e":"La règle est sauvée en excluant celui qui la contredit. Aimer ses enfants ne dépend pas de cette décision.","b":"Aimer, c'est refuser exactement ce que je refuse."},
  {"id":"q09","lv":5,"p":"Un vrai entrepreneur n'a jamais peur du risque. Tu hésites ? Tu n'es pas fait pour ça.","t":14,"e":"On définit le « vrai » entrepreneur pour exclure celui qui hésite. Hésiter est normal, même pour de bons entrepreneurs.","b":"Un vrai entrepreneur ne doute jamais."},
  {"id":"q10","lv":4,"p":"Aucune étude n'a montré que cette eau est dangereuse. Elle est donc parfaitement sûre.","t":15,"e":"L'absence de preuve du danger n'est pas une preuve de sécurité. On n'a peut-être simplement pas cherché.","b":"Ce qui n'est pas prouvé faux est vrai."},
  {"id":"q11","lv":5,"p":"Il n'a pas pu prouver qu'il était en voyage ce jour-là. Il était donc sur les lieux.","t":15,"e":"Ne pas prouver son alibi ne prouve pas sa présence. On conclut à partir de ce qui manque.","b":"Qui ne peut pas se justifier est coupable."},
  {"id":"q12","lv":5,"p":"Personne n'a prouvé que ce candidat n'a pas pris l'argent. Posons-nous des questions.","t":15,"e":"On suggère la faute à partir d'une absence de preuve. Sans preuve qu'il l'a pris, le doute ne repose sur rien.","b":"Un soupçon sans preuve vaut un fait."},
  {"id":"q13","lv":5,"p":"Le bilan du maire est excellent : le chômage a baissé dans trois quartiers.","t":16,"e":"On ne cite que trois quartiers. Le reste du bilan reste caché, y compris les quartiers où ça a pu empirer.","b":"Quelques bons chiffres suffisent à juger un bilan."},
  {"id":"q14","lv":4,"p":"Voici cinq témoignages d'anciens clients satisfaits : preuve que personne n'a jamais été déçu.","t":16,"e":"On choisit les témoignages qui arrangent. Cinq avis positifs ne disent rien des clients déçus.","b":"Des exemples choisis prouvent la règle."},
  {"id":"q15","lv":4,"p":"Pendant les deux semaines les plus froides de l'année, la température a chuté. Le réchauffement climatique est un mythe.","t":16,"e":"On regarde deux semaines au lieu de l'évolution sur de longues années. Un moment froid ne contredit pas une tendance.","b":"Un fait isolé réfute une tendance."},
  {"id":"q16","lv":4,"p":"Je n'ai pas fini ce travail, ma situation est très difficile en ce moment. Tu me dois une bonne note.","t":17,"e":"La situation peut être dure, mais elle ne rend pas le travail meilleur. On demande une note pour l'émotion, pas pour le travail.","b":"La pitié donne droit à ce qu'on demande."},
  {"id":"q17","lv":5,"p":"Cet homme a perdu son emploi et sa maison. Ce serait cruel de lui infliger une amende pour avoir roulé sans permis.","t":17,"e":"Ses malheurs sont réels, mais ils ne disent pas s'il a enfreint la règle. On joue sur la pitié pour écarter la question.","b":"Le malheur excuse l'infraction."},
  {"id":"q18","lv":4,"p":"Notre famille dîne à 19 h depuis quatre générations. Il n'y a aucune raison de changer.","t":18,"e":"Une habitude ancienne n'est pas une raison. On pourrait changer pour de bonnes raisons, mais on ne les examine pas.","b":"Ce qui existe depuis longtemps est forcément bon."},
  {"id":"q19","lv":5,"p":"Ce village élit un maire de la même famille depuis cent ans. C'est la preuve que c'est le meilleur système.","t":18,"e":"La durée ne prouve pas la qualité. La même famille est peut-être restée par habitude ou faute d'alternative.","b":"Ce qui dure depuis cent ans est le meilleur."},
  {"id":"q20","lv":5,"p":"— Si je te prouve que ce chiffre est vrai, tu me crois ? — Oui. — Voici la source. — Ce site est peu fiable. Il me faut autre chose.","t":19,"e":"Une preuve est donnée, mais la règle change aussitôt. Quand le critère bouge à chaque réponse, on ne cherche plus la vérité.","b":"Je peux changer mes exigences après coup."},
  {"id":"q21","lv":4,"p":"Le licenciement de 300 salariés est un ajustement de nos effectifs pour préserver la croissance.","t":20,"e":"Le mot « ajustement » cache la réalité : 300 personnes perdent leur emploi. On adoucit les mots pour faire accepter la décision.","b":"Un mot doux change la réalité."},
  {"id":"q22","lv":5,"p":"Ce candidat a déjà dirigé deux villes avec un budget comparable. C'est un argument, pas une preuve : regardons aussi son programme.","t":-1,"e":"Il donne son expérience comme un indice, pas comme une preuve, et propose de vérifier le programme. Aucune autorité n'est imposée.","b":"Citer une expérience, c'est toujours imposer une autorité."},
  {"id":"q23","lv":5,"p":"Aucune étude sérieuse n'a trouvé de danger, mais elles sont peu nombreuses. Prudence, on continue d'observer.","t":-1,"e":"Il n'en conclut pas que c'est sûr : il reconnaît que les études sont peu nombreuses et reste prudent.","b":"Dire « pas de danger prouvé », c'est dire « sans danger »."},
  {"id":"q24","lv":5,"p":"Cet homme a été condamné deux fois pour fraude. On peut donc demander à faire vérifier ses comptes.","t":-1,"e":"Deux condamnations justifient une vérification, sans l'accuser de ce qu'il n'a pas encore fait. On demande une preuve, on ne conclut pas.","b":"Un passé ne peut jamais justifier un contrôle."},
  {"id":"q25","lv":5,"p":"Ce syndicat est soutenu par un parti extrémiste, mais je juge ses revendications sur leurs propres arguments.","t":-1,"e":"Il mentionne le soutien mais refuse d'en faire un argument. Il juge les revendications sur leur contenu.","b":"Mentionner un soutien, c'est déjà accuser."},
  {"id":"q26","lv":4,"p":"Voler un pain par faim et détourner un million ne se valent pas : la loi distingue les deux.","t":-1,"e":"Il distingue deux actes de gravité différente et s'appuie sur la loi. Aucune équivalence forcée.","b":"Faire des différences, c'est excuser."},
  {"id":"q27","lv":5,"p":"Il a demandé à être payé avant de commencer, comme le prévoit le contrat : ce n'est pas un manque de confiance.","t":-1,"e":"La demande suit le contrat. Elle ne repose ni sur une peur ni sur un reproche.","b":"Demander un paiement d'avance, c'est soupçonner l'autre."},
  {"id":"q28","lv":4,"p":"Il a dirigé trois hôtels. S'il dit que ce plan est mauvais, inutile de relire les chiffres.","t":4,"e":"Son expérience dans l'hôtellerie ne remplace pas la lecture des chiffres. On s'appuie sur son nom au lieu de vérifier.","b":"Un expert a raison, même sans vérifier."},
  {"id":"q29","lv":4,"p":"Ici, tout le monde signe sans lire, et il n'y a jamais eu de souci. Signe aussi.","t":5,"e":"Ce que font les autres ne dit pas si c'est sûr. Il n'y a aucune raison de signer, seulement la pression du groupe.","b":"Si tout le monde le fait, c'est que c'est sans danger."},
  {"id":"q30","lv":4,"p":"Si on te laisse partir à 17 h aujourd'hui, ce sera 16 h la semaine prochaine, puis plus de bureau du tout.","t":2,"e":"Chaque étape est annoncée comme inévitable, sans preuve. Partir une heure plus tôt une fois ne mène pas à la fin du bureau.","b":"Un petit écart mène à la catastrophe."},
  {"id":"q31","lv":4,"p":"Soit on interdit ce film, soit on accepte que nos enfants perdent tout respect.","t":3,"e":"Il n'y a pas que deux choix : on peut expliquer, encadrer l'âge, discuter. On supprime les options pour imposer l'interdiction.","b":"Il faut choisir entre tout interdire et tout accepter."},
  {"id":"q32","lv":4,"p":"Je dis ça pour toi : avec ton dossier, aucune banque ne te prêtera ailleurs. Mieux vaut signer ici.","t":6,"e":"Il n'a aucune preuve qu'aucune banque ne prêtera. Il crée une peur pour te faire signer vite.","b":"Celui qui s'inquiète pour moi dit forcément vrai."},
  {"id":"q33","lv":4,"p":"J'ai fait trois entretiens avec des candidats de cette école. Aucun n'était motivé. Cette école forme des gens sans motivation.","t":7,"e":"Trois personnes ne représentent pas toute une école. On tire une règle générale d'un petit échantillon.","b":"Quelques cas suffisent pour juger tout un groupe."},
  {"id":"q34","lv":4,"p":"Depuis qu'on a repeint le magasin en bleu, les ventes ont monté. Le bleu fait vendre.","t":8,"e":"Les deux événements se suivent, mais d'autres causes sont possibles : saison, publicité, promotions. Rien ne prouve que le bleu en est la cause.","b":"Ce qui arrive après est causé par ce qui précède."},
  {"id":"q35","lv":4,"p":"On peut faire confiance à ce guide, car il est écrit par des gens de confiance.","t":9,"e":"« Gens de confiance » et « faire confiance » disent la même chose. La raison répète la conclusion.","b":"Répéter une affirmation, c'est la prouver."},
  {"id":"q36","lv":4,"p":"— Pourquoi les loyers ont encore augmenté ? — Nous avons ouvert deux crèches dans le quartier, c'est une vraie réussite.","t":10,"e":"La question porte sur les loyers, la réponse parle des crèches. On change de sujet pour éviter de répondre.","b":"Une bonne nouvelle répond à une mauvaise."},
  {"id":"q37","lv":4,"p":"— Ton rapport contient des erreurs. — Le tien en avait quatre le mois dernier.","t":11,"e":"Le reproche n'est pas discuté : on rappelle une faute de l'autre. Les erreurs de l'un ne disculpent pas l'autre.","b":"Reprocher sa faute à l'autre annule la mienne."},
  {"id":"q38","lv":4,"p":"— Je préférerais qu'on décide ensemble du budget. — Donc tu penses que je décide toujours seul, sans écouter personne !","t":1,"e":"Il a seulement demandé de décider ensemble. On lui fait dire que l'autre est un dictateur, pour s'en défendre.","b":"Une demande est une accusation."},
  {"id":"q39","lv":4,"p":"Elle propose un plan pour le quartier ? Elle n'y habite même pas.","t":0,"e":"Ne pas habiter le quartier ne dit rien sur la qualité du plan. On attaque la personne, pas le plan.","b":"Seul un habitant peut proposer un bon plan."},
  {"id":"q40","lv":3,"p":"Tu doutes de cette plainte ? Alors tu soutiens les violeurs.","t":3,"e":"Douter d'une plainte, c'est demander des preuves, pas soutenir l'agresseur. On ne laisse que deux camps.","b":"Il faut croire sans vérifier ou soutenir l'agresseur."},
  {"id":"q41","lv":3,"p":"Elle a porté plainte dix ans après. Celles qui parlent si tard mentent toujours.","t":7,"e":"Parler tard a de nombreuses raisons : peur, honte, emprise. On en fait une règle contre toutes les victimes.","b":"Parler tard prouve qu'on ment."},
  {"id":"q42","lv":3,"p":"Il est coupable, car un innocent n'aurait pas été accusé.","t":9,"e":"Être accusé ne prouve pas la culpabilité. La raison suppose déjà ce qu'on veut prouver.","b":"Une accusation suffit à prouver la faute."},
  {"id":"q43","lv":3,"p":"— Pourquoi ce dossier a-t-il été classé ? — Regardez le nombre de plaintes que nous avons traitées cette année.","t":10,"e":"On demande pourquoi ce dossier a été classé, la réponse vante un chiffre global. La question reste sans réponse.","b":"Un bon bilan général répond à un cas précis."},
  {"id":"q44","lv":3,"p":"Tout le monde m'a dit que ce restaurant ferme le lundi, et c'est affiché sur la porte.","t":-1,"e":"Il cite ce que disent les gens, mais s'appuie sur une preuve visible : l'affichage sur la porte.","b":"Citer ce que disent les autres est toujours une erreur."},
  {"id":"q45","lv":3,"p":"Si on supprime le contrôle des comptes, les erreurs passeront inaperçues : c'est déjà arrivé l'an dernier.","t":-1,"e":"La conséquence est expliquée et appuyée par un fait précis. Ce n'est pas une peur inventée.","b":"Prévoir un risque, c'est faire peur."},
  {"id":"q46","lv":5,"p":"Son analyse du marché est brillante, mais n'oublions pas qu'il a fait faillite il y a dix ans. Prenons-la avec prudence.","t":0,"e":"On reconnaît l'analyse puis on la décrédibilise avec un échec passé. Une faillite d'il y a dix ans ne dit rien de l'analyse actuelle.","b":"Un échec passé rend suspect tout ce qu'on dit ensuite."},
  {"id":"q47","lv":5,"p":"— On devrait limiter les pubs pour les enfants. — Ah oui, comme ça on interdit aux entreprises de vivre.","t":1,"e":"Limiter les publicités pour les enfants n'empêche pas les entreprises de vivre. On déforme la demande pour la rejeter.","b":"Limiter, c'est interdire."},
  {"id":"q48","lv":5,"p":"Accepter dix minutes de retard, c'est lui apprendre que les horaires ne comptent pas. Bientôt, plus personne ne viendra à l'heure.","t":2,"e":"On passe de dix minutes de retard à la fin de tous les horaires, sans preuve d'aucune étape.","b":"Une tolérance mène à la fin des règles."},
  {"id":"q49","lv":5,"p":"Soit tu dis que ce projet est parfait, soit tu veux le voir échouer.","t":3,"e":"On peut critiquer un projet pour qu'il réussisse mieux. Il n'y a pas que deux camps.","b":"Qui critique veut l'échec."},
  {"id":"q50","lv":5,"p":"Elle a un doctorat en physique. Si elle affirme que ce vin est de meilleure qualité, alors il l'est.","t":4,"e":"Elle est experte en physique, pas en vin. Son titre ne donne pas de valeur à ce qu'elle dit sur le vin.","b":"Un diplôme prouve tout ce qu'on dit."},
  {"id":"q51","lv":5,"p":"Je n'ai rien contre ton idée. Je dis juste que ceux qui ont tenté ça avant toi l'ont regretté toute leur vie.","t":6,"e":"Il dit n'avoir rien contre, puis fait peur avec un regret exagéré, sans un seul fait.","b":"Une mise en garde vague vaut un argument."},
  {"id":"q52","lv":5,"p":"Les ventes ont baissé après notre campagne. La campagne était donc une erreur.","t":8,"e":"La baisse vient après la campagne, mais d'autres causes sont possibles : saison, concurrence, prix.","b":"Ce qui arrive après est causé par ce qui précède."},
  {"id":"q53","lv":5,"p":"Ce candidat a changé d'avis sur l'impôt après avoir lu le rapport de la Cour des comptes. Il l'explique clairement.","t":-1,"e":"Il change d'avis pour une raison précise et la donne. Ce n'est pas un retournement sans motif.","b":"Changer d'avis est toujours un signe de faiblesse."},
  {"id":"q54","lv":5,"p":"Plusieurs personnes disent que la route est fermée. J'ai appelé la mairie pour vérifier : elle l'est.","t":-1,"e":"Il ne s'est pas contenté de la rumeur : il a vérifié auprès de la source.","b":"Ce que disent plusieurs personnes est toujours faux."},
  {"id":"q55","lv":5,"p":"Ce chef étoilé recommande ce couteau. Il s'en sert tous les jours depuis vingt ans, c'est son métier.","t":-1,"e":"C'est un expert dans son domaine, qui l'utilise tous les jours. L'autorité est pertinente et justifiée.","b":"Écouter un expert est toujours un piège."}
];

// ======================
// MANIPULE-MOI : phrases toutes faites, la carte se retourne
// ======================
var mmVisitor = false;
var MM_N = 6;
var MM_SER = 9, MM_SERD = 6, mmMode = 'n';
var DQ = {"pb6":[3,2],"pd5":[7,2],"pg8":[3,5],"pv41":[17,20],"pa4":[1,14],"pb5":[2,0],"pc6":[6,8],"pd6":[13,7],"pe6":[5,18],"pf6":[7,6],"pg6":[2,17],"ph6":[8,16],"pi3":[15,7],"pj7":[19,4],"pk5":[19,20],"pl4":[10,0],"pv10":[6,2],"pv17":[3,16],"pa7":[14,12],"pb8":[0,13],"pc7":[13,6],"pd8":[2,6],"pe7":[15,5],"pf7":[18,7],"pg7":[5,2],"ph7":[13,8],"pi7":[15,7],"pv18":[4,5],"pv26":[6,2],"pa8":[1,14],"pe8":[9,15],"pf8":[4,18],"pi8":[16,15],"pv3":[4,15],"pv33":[6,2],"pv36":[4,16],"pv40":[16,13],"pv44":[6,2],"pv25":[16,8],"pv35":[4,5],"pv48":[3,10],"pv49":[6,16],"pv50":[5,4],"q01":[11,9],"q02":[13,11,9],"q03":[1,13],"q04":[7,12],"q05":[1,7],"q06":[3,1,7],"q07":[13,3],"q08":[19,13,3],"q09":[7,19,13],"q10":[4,9],"q11":[16,4,9],"q12":[8,16,4],"q13":[7,8,20],"q14":[19,7],"q15":[20,19],"q16":[5,10],"q17":[6,5,10],"q18":[17,5],"q19":[9,17,5],"q20":[10,9,-1],"q21":[10,-1],"q22":[4,16,0],"q23":[15,16,20],"q24":[0,12,7],"q25":[12,0,14],"q26":[13,17],"q27":[0,17,14],"q28":[18,-1],"q29":[4,-1],"q30":[13,6],"q31":[13,7],"q32":[17,3],"q33":[14,13],"q34":[15,7],"q35":[4,8],"q36":[19,20],"q37":[10,0],"q38":[2,0],"q39":[1,14],"q40":[6,13],"q41":[14,13],"q42":[8,15],"q43":[20,16],"q44":[5,4],"q45":[2,6],"q46":[14,12,11],"q47":[3,2,0],"q48":[8,3,13],"q49":[2,6,13],"q50":[15,5,-1],"q51":[3,5,-1],"q52":[9,16,-1],"q53":[16,4,19],"q54":[5,4,15],"q55":[4,5,0]};
var mmCur = null;

function mmState() {
  if (!me.mm) me.mm = { s: {}, n: 0, ok: 0, o: '', i: 0, ro: 0 };
  if (!me.mm.s) me.mm.s = {};
  if (typeof me.mm.i !== 'number') me.mm.i = 0;
  if (typeof me.mm.ro !== 'number') me.mm.ro = 0;
  if (typeof me.mm.o !== 'string') me.mm.o = '';
  if (typeof me.mm.sn !== 'number') { me.mm.sn = 0; me.mm.rs = ''; }
  if (typeof me.mm.se !== 'number') { me.mm.se = Math.floor((me.mm.i || 0) / 10); }
  return me.mm;
}
function mmD() {
  var st = mmState();
  if (!st.d) { st.d = { i: 0, sn: 0, rs: '', o: '', ro: 0, se: 0, ls: 0, bs: 0, nx: 0, dd: null }; }
  return st.d;
}
function mmSave() {
  saveSession();
  if (window.db && me.email) { try { window.db.ref('users/' + myUid + '/mm').set(me.mm); } catch(e) {} }
}
function mmSeenCount() {
  var s = mmState().s, n = 0, i;
  for (i = 0; i < MM.length; i++) { if (s[MM[i].id]) n++; }
  return n;
}
// Ordre unique des 40 phrases : jamais deux fois la même, difficulté qui monte sans à-coups,
// jamais deux phrases d'amour à la suite, jamais trois du même type (piège / valide) d'affilée
var HARD = [
  {"id":"h1","p":"Mon cousin travaille à la mairie et il dit que cette loi est mauvaise. Donc elle est mauvaise.","t":4,"e":"Avoir un proche bien placé n'est pas une preuve. On cite une personne, pas une raison ou un fait.","b":"Un proche bien placé a forcément raison."},
  {"id":"h2","p":"Tout le monde dans le quartier a investi dans cette société, donc elle est sérieuse.","t":5,"e":"Que beaucoup de gens fassent quelque chose ne prouve pas que c'est solide. Il faudrait des preuves sur la société elle-même.","b":"Si tout le monde le fait, c'est que c'est sûr."},
  {"id":"h3","p":"Si tu le laisses rentrer à minuit, il rentrera à deux heures, puis il ne rentrera plus du tout.","t":2,"e":"Chaque étape est annoncée comme inévitable, sans aucun fait qui le montre. Une heure en plus ne mène pas forcément à une rupture.","b":"Un petit pas mène forcément au pire."},
  {"id":"h4","p":"J'ai eu un mauvais chauffeur de taxi à Paris : ils sont tous malhonnêtes dans cette ville.","t":7,"e":"Un seul cas ne dit rien sur tous les chauffeurs. On en fait une règle générale.","b":"Un cas suffit pour juger tout un groupe."},
  {"id":"h5","p":"Mon voisin a lavé sa voiture samedi et il a plu dimanche. Il devrait arrêter de la laver.","t":8,"e":"Deux événements qui se suivent ne sont pas liés pour autant. Laver une voiture ne fait pas pleuvoir.","b":"Si B arrive après A, A l'a causé."},
  {"id":"h6","p":"— Tu es en retard depuis une semaine. — Et toi, le mois dernier, tu as oublié la réunion.","t":11,"e":"Le reproche d'hier ne répond pas au retard d'aujourd'hui. On renvoie la faute à l'autre au lieu de répondre.","b":"Si l'autre a aussi tort, mon tort disparaît."},
  {"id":"h7","p":"— Pourquoi le budget a-t-il augmenté ? — Regardez plutôt tout ce qu'on a construit pour la jeunesse.","t":10,"e":"La question portait sur le budget. La réponse parle d'autre chose, plus agréable, et la question reste sans réponse.","b":"Une bonne nouvelle répond à une question gênante."},
  {"id":"h8","p":"— Je voudrais qu'on réduise un peu les dépenses. — Donc tu veux qu'on arrête de vivre ?","t":1,"e":"On transforme « un peu » en « tout arrêter » pour mieux le rejeter. Ce n'est pas ce qui a été dit.","b":"Réduire un peu, c'est tout supprimer."},
  {"id":"h9","p":"Signe ce contrat aujourd'hui, ou tu regretteras toute ta vie de l'avoir raté.","t":6,"e":"Aucun fait n'est donné : seulement une peur exagérée pour t'empêcher de réfléchir. Une bonne offre résiste à une nuit de réflexion.","b":"Si on me fait peur, c'est que c'est important."},
  {"id":"h10","p":"Son plan est mauvais : il n'a même pas fini ses études.","t":0,"e":"On juge la personne, pas le plan. Le plan peut être bon ou mauvais quel que soit le parcours de l'auteur.","b":"Le parcours d'une personne dit si son idée est bonne."},
  {"id":"h11","p":"Soit tu votes avec nous, soit tu es contre la famille.","t":3,"e":"On présente deux options seulement. On peut voter autrement et rester dans la famille.","b":"Il n'y a que deux camps possibles."},
  {"id":"h12","p":"Je te rappelle demain : là je suis au volant et je préfère être concentré.","t":-1,"e":"C'est un report avec une raison simple et vraie. Pas de pression, pas de reproche : dire « pas maintenant » n'est pas manipuler.","b":"Reporter, c'est fuir."},
  {"id":"h13","p":"Mon médecin m'a conseillé d'arrêter le sucre après mes analyses : je vais suivre son avis.","t":-1,"e":"On s'appuie sur un médecin, dans son domaine, après des analyses précises. Ce n'est pas un appel à l'autorité abusif.","b":"Écouter un médecin, c'est se soumettre."},
  {"id":"h14","p":"Tu es arrivé en retard à nos trois derniers rendez-vous : je préfère fixer le prochain chez moi.","t":-1,"e":"Ce sont trois faits précis et vérifiables, liés à la décision prise. Tirer une conséquence de faits n'est pas attaquer.","b":"Rappeler les faits, c'est attaquer la personne."},
  {"id":"h15","p":"Si je ne paie pas le loyer ce mois-ci, le propriétaire peut lancer une procédure : je paie d'abord.","t":-1,"e":"La conséquence est réelle et connue, pas inventée pour faire peur. Décider en connaissant les risques n'est pas être manipulé.","b":"Prévoir une conséquence, c'est avoir peur pour rien."},
  {"id":"h16","p":"Ce quartier est calme : j'y habite depuis dix ans et je n'ai jamais eu de problème. C'est mon expérience, pas une statistique.","t":-1,"e":"La personne donne son expérience en disant qu'elle est limitée. Elle ne généralise pas, donc elle ne manipule pas.","b":"Parler de son expérience, c'est généraliser."},
];
var MM_LOVE = { pb1:1, pb6:1, pd2:1, pd5:1, pg2:1, pg8:1, ph2:1, pk7:1, pl2:1, pl6:1, pv1:1, pv11:1, pv14:1, pv19:1, pv32:1, pv41:1, pv42:1, pv45:1 };
function mmOrderBad(list, s0) {
  var i, m, p1, p2, p3, n = 0, L = list.length, lv15 = 0;
  for (i = 0; i < L; i++) {
    m = list[i]; p1 = list[i - 1]; p2 = list[i - 2]; p3 = list[i - 3];
    if (p1 && MM_LOVE[m.id] && MM_LOVE[p1.id]) n++;
    if (p1 && m.t >= 0 && m.t === p1.t) n++;
    if (p3 && (m.t < 0) === (p1.t < 0) && (m.t < 0) === (p2.t < 0) && (m.t < 0) === (p3.t < 0)) n++;
  }
  if (!s0) {
    for (i = 0; i < 15 && i < L; i++) { if (MM_LOVE[list[i].id]) lv15++; }
    if (lv15 < 2) n += (2 - lv15) * 2;
  }
  return n;
}
function mmShuffle(a) {
  var i, k, t;
  for (i = a.length - 1; i > 0; i--) { k = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[k]; a[k] = t; }
  return a;
}
function mmCls(m) { return m.lv >= 4 ? 2 : (m.lv === 3 ? 1 : 0); }
// répartition d'un total sur des segments, proportionnelle à leur poids (somme exacte)
function mmQuota(w, total) {
  var res = [], sum = 0, c = 0, prev = 0, cur, k, ph = Math.random() * 0.999;
  for (k = 0; k < w.length; k++) { sum += w[k]; }
  for (k = 0; k < w.length; k++) { c += w[k]; cur = sum ? Math.floor(c * total / sum + ph) : 0; if (k === w.length - 1) { cur = total; } res.push(cur - prev); prev = cur; }
  return res;
}
// Une série de 10 : 3 à 4 phrases difficiles (niveau 4-5), le reste en niveau 3 et en facile.
// Les 2 premières phrases d'une série sont faciles, et toute la 1re série reste douce.
function mmSeqTry(H, M, Lo, items, startI) {
  var n = items.length, segs = [], pos = startI, left = n, sz, k, j, free, w, qh, qm, out = new Array(n), cls = new Array(n), pool, hp, mp, tries, ok, idx, c, lw;
  while (left > 0) { sz = Math.min(10 - (pos % 10), left); segs.push({ s: pos - startI, g: pos, n: sz }); pos += sz; left -= sz; }
  function okSlot(g) { return (g % 10) >= 2 && g >= 6; }
  w = []; lw = 0;
  for (k = 0; k < segs.length; k++) { free = 0; for (j = 0; j < segs[k].n; j++) { if (okSlot(segs[k].g + j)) free++; } segs[k].free = free; w.push(free); lw += free; }
  if (lw < H.length + M.length) { for (k = 0; k < segs.length; k++) { segs[k].free = segs[k].n; w[k] = segs[k].n; } okSlot = function() { return true; }; }
  qh = mmQuota(w, H.length);
  for (k = 0; k < segs.length; k++) { w[k] = Math.max(0, segs[k].free - qh[k]); }
  qm = mmQuota(w, M.length);
  for (k = 0; k < segs.length; k++) {
    free = []; for (j = 0; j < segs[k].n; j++) { if (okSlot(segs[k].g + j)) free.push(j); }
    hp = null;
    for (tries = 0; tries < 40 && !hp; tries++) {
      mmShuffle(free); hp = free.slice(0, qh[k]).sort(function(x, y) { return x - y; });
      for (j = 2; j < hp.length; j++) { if (hp[j] - hp[j - 2] === 2) { hp = null; break; } }
      if (hp && tries < 25) { for (j = 1; j < hp.length; j++) { if (hp[j] - hp[j - 1] === 1) { hp = null; break; } } }
    }
    if (!hp) { mmShuffle(free); hp = free.slice(0, qh[k]); }
    pool = free.filter(function(x) { return hp.indexOf(x) < 0; });
    mp = mmShuffle(pool).slice(0, qm[k]);
    for (j = 0; j < segs[k].n; j++) { cls[segs[k].s + j] = hp.indexOf(j) >= 0 ? 2 : (mp.indexOf(j) >= 0 ? 1 : 0); }
  }
  c = [0, 0, 0];
  for (j = 0; j < n; j++) { c[cls[j]]++; }
  idx = [H.length, M.length];
  for (k = 2; k >= 1; k--) {
    for (j = 0; j < n && c[k] < idx[2 - k]; j++) { if (cls[j] === 0 && okSlot(startI + j)) { cls[j] = k; c[0]--; c[k]++; } }
    for (j = n - 1; j >= 0 && c[k] > idx[2 - k]; j--) { if (cls[j] === k) { cls[j] = 0; c[k]--; c[0]++; } }
  }
  c = [0, 0, 0];
  for (j = 0; j < n; j++) { out[j] = (cls[j] === 2 ? H : cls[j] === 1 ? M : Lo)[c[cls[j]]++]; }
  return { out: out, cls: cls };
}
function mmSeq(items, startI) {
  var H = [], M = [], Lo = [], i, k, it, t, r, bad, nb, a, b, tmp, best = null, bestBad = 1e9, n = items.length;
  for (i = 0; i < n; i++) { (items[i].lv >= 4 ? H : items[i].lv === 3 ? M : Lo).push(items[i]); }
  for (t = 0; t < 10; t++) {
    mmShuffle(H); mmShuffle(M); mmShuffle(Lo);
    r = mmSeqTry(H, M, Lo, items, startI);
    bad = mmOrderBad(r.out, startI);
    for (it = 0; it < 700 && bad > 0; it++) {
      a = Math.floor(Math.random() * n); b = Math.floor(Math.random() * n);
      if (a === b || r.cls[a] !== r.cls[b]) continue;
      tmp = r.out[a]; r.out[a] = r.out[b]; r.out[b] = tmp;
      nb = mmOrderBad(r.out, startI);
      if (nb <= bad) { bad = nb; } else { tmp = r.out[a]; r.out[a] = r.out[b]; r.out[b] = tmp; }
    }
    if (bad < bestBad) { bestBad = bad; best = r.out.slice(); }
    if (bad === 0) { break; }
  }
  return best;
}
function mmBuildOrder() {
  return mmSeq(MM, 0).map(function(x) { return x.id; }).join(',');
}
function mmItem() {
  var st = mmState(), ids, i, byId = {}, head = [], seen = {}, lost = 0, bad = false, rest = [], tail;
  for (i = 0; i < MM.length; i++) { byId[MM[i].id] = MM[i]; }
  ids = st.o ? st.o.split(',') : [];
  if (!ids.length) { st.o = mmBuildOrder(); st.i = 0; st.ro = 0; ids = st.o.split(','); }
  else {
    if (ids.length !== MM.length) { bad = true; }
    for (i = 0; i < ids.length && !bad; i++) { if (!byId[ids[i]] || seen[ids[i]]) { bad = true; } seen[ids[i]] = 1; }
    if (bad) {
      seen = {};
      for (i = 0; i < ids.length && i < st.i; i++) {
        if (byId[ids[i]] && !seen[ids[i]]) { head.push(ids[i]); seen[ids[i]] = 1; } else { lost++; }
      }
      for (i = 0; i < MM.length; i++) { if (!seen[MM[i].id]) { rest.push(MM[i]); } }
      st.i = Math.max(0, (st.i || 0) - lost);
      tail = mmSeq(rest, head.length).map(function(x) { return x.id; });
      ids = head.concat(tail); st.o = ids.join(','); mmSave();
    }
  }
  if (st.i >= MM.length) return null;
  return byId[ids[st.i]] || null;
}

function mmFmt(t) { return vdEsc(t).replace(/ — /g, '<br>— '); }
function mmCount(n, tot) { return n + ' / ' + (tot || (mmVisitor ? MM_N : MM_SER)); }
function mmTint(bg, fg) {
  var pg = document.getElementById('mm'), go = document.getElementById('mm-go'), t = document.getElementById('mm-ttl'), l = document.getElementById('mm-lvl');
  if (pg) pg.style.background = bg || '#FFF8F0';
  if (go && go.parentNode) { go.parentNode.style.background = bg || '#FFF8F0'; go.parentNode.style.borderTop = bg ? 'none' : '1px solid #E6DDD2'; }
  if (t) t.style.color = fg || '#14141F';
  if (l) l.style.color = fg || '#3A3A4A';
}
function mmTop(label, pct) {
  mmTint('');
  var t = document.getElementById('mm-lvl'); if (t) t.textContent = label;
  var x = document.getElementById('mm-xp'); if (x) x.style.width = pct + '%';
}
function mmBtn(label, fn, cls) {
  var b = document.getElementById('mm-go');
  if (!b) return;
  b.textContent = label;
  b.className = 'gbtn ' + (cls || 'or');
  b.onclick = fn;
  b.style.display = 'flex';
}
function mmHideBtn() { var b = document.getElementById('mm-go'); if (b) b.style.display = 'none'; }
// attente entre deux séries : irrégulière, jamais la nuit, affichée sous forme d'heure
function mmDrawWait(lo, hi) {
  var t = Date.now() + (lo + Math.floor(Math.random() * (hi - lo + 1))) * 60000, d = new Date(t);
  if (d.getHours() < 7) { d.setHours(7, Math.floor(Math.random() * 40), 0, 0); t = d.getTime(); }
  return t;
}
function mmClock(t) {
  var d = new Date(t), n = new Date(), m = d.getMinutes();
  var s = d.getHours() + '\u00a0h\u00a0' + (m < 10 ? '0' : '') + m;
  return (d.toDateString() === n.toDateString() ? '\u00e0 ' : 'demain \u00e0 ') + s;
}
var MM_DAY_MAX = 3;
function mmDayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function mmTomorrow() {
  var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(7, 20 + Math.floor(Math.random() * 100), 0, 0);
  return d.getTime();
}
function mmWait(n) { return n <= 1 ? mmDrawWait(35, 55) : mmDrawWait(100, 140); }
function mmStreakKey(off) { var d = new Date(); d.setDate(d.getDate() - off); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function mmStreakTick() {
  var st = mmState(), k = mmStreakKey(0);
  if (!st.sk) { st.sk = { k: '', n: 0, t: 0 }; }
  if (st.sk.k === k) return;
  st.sk.n = (st.sk.k === mmStreakKey(1)) ? st.sk.n + 1 : 1; st.sk.k = k; st.sk.t = Date.now();
}
function mmStreakN() { var st = mmState(); if (!st.sk) return 0; return (st.sk.k === mmStreakKey(0) || st.sk.k === mmStreakKey(1)) ? st.sk.n : 0; }
function mmDLock() { var d = mmD(); return !mmVisitor && !!d.nx && Date.now() < d.nx; }
function mmMainLock() { var st = mmState(); return !mmVisitor && !!st.nx && Date.now() < st.nx; }
function mmHardLock() { var st = mmState(); return !!st.hx && Date.now() < st.hx; }

var MM_HARD_N = 3, MM_HARD_MS = 10000, mmTimer = null;
function mmTimerStop() { if (mmTimer) { clearInterval(mmTimer); mmTimer = null; } }
function mmTimerDraw() {
  var c = mmCur, el = document.getElementById('mm-tmi');
  if (!c || !el) return;
  var p = Math.max(0, c.tl / MM_HARD_MS * 100);
  el.style.width = p + '%';
  el.style.background = p > 40 ? '#15803D' : (p > 20 ? '#C2410C' : '#C01B2D');
}
function mmTimerStart() {
  mmTimerStop();
  if (!mmCur || mmCur.mode !== 'hard' || mmCur.ans) return;
  mmTimerDraw();
  mmTimer = setInterval(function() {
    var c = mmCur;
    if (!c || c.mode !== 'hard' || c.ans) { mmTimerStop(); return; }
    c.tl -= 100;
    mmTimerDraw();
    if (c.tl <= 0) { mmTimerStop(); mmAnswer(null); }
  }, 100);
}
document.addEventListener('visibilitychange', function() {
  if (document.hidden) { mmTimerStop(); }
  else if (mmCur && mmCur.mode === 'hard' && !mmCur.ans && document.getElementById('mm') && document.getElementById('mm').className.indexOf('on') > -1) { mmTimerStart(); }
});

// ---- musique (visiteur, avant le pseudo) ----
var mmSnd = null, mmSndOn = false;
function mmSndPlay() {
  if (!mmVisitor || !mmSndOn) return;
  try {
    if (!mmSnd) { mmSnd = new Audio('musique.mp3?v=1'); mmSnd.loop = true; mmSnd.volume = 0.35; }
    var p = mmSnd.play(); if (p && p.catch) { p.catch(function() {}); }
  } catch(e) {}
}
function mmSndStop() { try { if (mmSnd) mmSnd.pause(); } catch(e) {} }
function mmSndPaint(show) {
  var b = document.getElementById('mm-snd'); if (!b) return;
  b.style.display = (show && mmVisitor) ? 'flex' : 'none';
  b.innerHTML = mmSndOn ? '&#128266;' : '&#128263;';
}
function mmSndToggle() {
  mmSndOn = !mmSndOn;
  if (mmSndOn) { mmSndPlay(); } else { mmSndStop(); }
  mmSndPaint(true);
}
document.addEventListener('visibilitychange', function() { if (document.hidden) { mmSndStop(); } else { mmSndPlay(); var hp = document.getElementById('mmh'); if (hp && hp.className.indexOf('on') >= 0 && !mmVisitor) { buildMm(); } } });
function mmBack() { mmTimerStop(); mmSndStop(); mmSndPaint(false); mmCur = null; switchTab('mmh'); }

function mmStart() {
  var st = mmState();
  if (!mmVisitor && (st.i >= MM.length || mmMainLock())) { buildMm(); return; }
  mmCur = { mode: 'main', qi: 0, ok: 0, ans: false, item: mmItem() };
  var bk = document.getElementById('mm-bk'); if (bk) bk.style.visibility = mmVisitor ? 'hidden' : 'visible';
  go('mm');
  mmSndPaint(true); mmSndPlay();
  mmPaint();
}
function mmShuffle(a) {
  var i, j, t;
  for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function mmStartHard() {
  var st = mmState();
  if (mmVisitor || !st.hu || mmHardLock()) return;
  st.hx = mmDrawWait(60, 180); mmSave();
  var pool = mmShuffle(HARD.slice()).slice(0, MM_HARD_N);
  mmCur = { mode: 'hard', items: pool, qi: 0, ok: 0, ans: false, item: pool[0], tl: MM_HARD_MS };
  var bk = document.getElementById('mm-bk'); if (bk) bk.style.visibility = 'visible';
  go('mm');
  mmPaint();
}
function mmPaint() {
  var c = mmCur, st = mmState(), m, h = '', sc = document.getElementById('mm-scroll');
  c.ans = false;
  { var bp = document.getElementById('mm-go'); if (bp && bp.parentNode) bp.parentNode.style.display = ''; }
  if (c.mode === 'diff') { mmPaintD(); return; }
  try { cmClose(true); var ci = document.getElementById('cm-ic'); if (ci && ci.parentNode) ci.parentNode.removeChild(ci); } catch (e) {}
  if (c.mode === 'main') {
    m = c.item = mmItem();
    mmTop(mmCount((st.sn || 0) + 1), Math.round(((st.sn || 0) / MM_SER) * 100));
  } else {
    m = c.item = c.items[c.qi]; c.tl = MM_HARD_MS;
    mmTop((c.qi + 1) + '/' + c.items.length, Math.round((c.qi / c.items.length) * 100));
  }
  var xb = document.getElementById('mm-xp'); if (xb && xb.parentNode) { xb.parentNode.style.display = (c.mode === 'hard') ? 'none' : 'block'; }
  if (c.mode === 'hard') { h += '<div style="height:8px;border-radius:99px;background:#EDE5DA;overflow:hidden;margin-bottom:12px;"><i id="mm-tmi" style="display:block;height:100%;width:100%;background:#15803D;border-radius:99px;"></i></div>'; }
  h += '<div class="mmq">Manipulé ou pas ?</div>';
  h += '<div class="mmsc"><div class="mmcard" id="mm-card">';
  h += '<div class="mmf mmfr"><div class="mmqt">&ldquo;</div><div class="mmph">' + mmFmt(m.p) + '</div></div>';
  h += '<div class="mmf mmbk" id="mm-back"></div>';
  h += '</div></div>';
  h += '<div class="mmrow" id="mm-ans"><button class="gbtn" style="background:#FFE7D3;color:#14141F;" onclick="mmAnswer(true)">Manipulé</button><button class="gbtn" style="background:#EADFFD;color:#14141F;" onclick="mmAnswer(false)">Pas manipulé</button></div>';
  h += '<div id="mm-res"></div>';
  document.getElementById('mm-body').innerHTML = h;
  if (sc) sc.scrollTop = 0;
  mmHideBtn();
  if (c.mode === 'hard') { mmTimerStart(); }
}
function mmAnswer(v) {
  var c = mmCur, m, truth, ok, st, b, h, r, last;
  if (!c || c.ans) return;
  c.ans = true; mmTimerStop();
  m = c.item; truth = m.t >= 0; ok = (v === truth); st = mmState();
  c.qi++; if (ok) { c.ok++; }
  if (c.mode === 'main') {
    if (ok) { st.ro = (st.ro || 0) + 1; st.pc = (st.pc || 0) + 1; }
    st.sn = (st.sn || 0) + 1;
    st.rs = ((st.rs || '') + (ok ? '1' : '0')).slice(-10);
    if (truth && ok) { if (!st.tc) st.tc = {}; st.tc[m.t] = (st.tc[m.t] || 0) + 1; }
    st.s[m.id] = 1; st.i = (st.i || 0) + 1; st.n = (st.n || 0) + 1; if (ok) st.ok = (st.ok || 0) + 1;
    mmSave();
  }
  h = '<div class="mmtag ' + (truth ? 'y' : 'n') + '">' + (truth ? 'MANIPULÉ' : 'PAS MANIPULÉ') + '</div>';
  h += '<div class="mmtech">' + (truth ? 'Le piège : ' + vdEsc(TECH[m.t].nom) : 'Aucune manipulation') + '</div>';
  h += '<div class="mmex">' + vdEsc(m.e) + '</div>';
  h += '<div class="mmbel"><b>LA CROYANCE À LÂCHER</b>' + vdEsc(m.b) + '</div>';
  b = document.getElementById('mm-back'); if (b) b.innerHTML = h;
  document.getElementById('mm-card').className = 'mmcard flip';
  document.getElementById('mm-ans').style.display = 'none';
  r = document.getElementById('mm-res');
  if (r) {
    var msg = v === null ? 'Trop lent ! Regarde la carte.' : (ok ? 'Bien vu !' : 'Elle t\'a eu. Regarde la carte.');
    r.innerHTML = '<div style="text-align:center;font-size:16px;font-weight:900;color:' + (ok ? '#15803D' : '#C2410C') + ';">' + msg + '</div>';
  }
  if (ok) { try { confetti(10); } catch(e) {} }
  try { cmIcon(m.id, truth); } catch(e) {}
  if (c.mode === 'main') {
    mmTop(mmCount(st.sn || 0), Math.round(((st.sn || 0) / MM_SER) * 100));
    mmBtn((mmVisitor && c.qi >= MM_N) ? 'Continuer' : (st.i >= MM.length ? 'Voir mon résultat' : ((st.sn || 0) >= MM_SER ? 'Voir mon score' : 'Phrase suivante')), mmNext, 'or');
  } else {
    mmBtn(c.qi >= c.items.length ? 'Voir mon résultat' : 'Phrase suivante', mmNext, 'or');
  }
}
function mmNext() {
  var c = mmCur, st;
  if (!c) return;
  try { cmClose(true); var ci = document.getElementById('cm-ic'); if (ci && ci.parentNode) ci.parentNode.removeChild(ci); } catch (e) {}
  if (c.mode === 'hard') { if (c.qi >= c.items.length) { mmHardEnd(); } else { mmPaint(); } return; }
  if (c.mode === 'diff') { var dd0 = mmD(); if (dd0.i >= mmDPool().length) { mmFinalD(); } else if ((dd0.sn || 0) >= MM_SERD) { mmPalier(true); } else { mmPaint(); } return; }
  st = mmState();
  if (mmVisitor && c.qi >= MM_N) { mmEnd(); }
  else if (st.i >= MM.length) { mmFinal(); }
  else if (!mmVisitor && (st.sn || 0) >= MM_SER) { mmPalier(false); }
  else { mmPaint(); }
}
function mmMsg(sc, tot) {
  if (sc >= tot * 0.8) return 'Tu les vois venir.';
  if (sc >= tot * 0.5) return 'Pas mal, mais certaines ficelles passent encore.';
  return 'Elles t\'ont eu. Normal : ces phrases sont faites pour ça.';
}
var mmShareFile = null;
var dbLogo = new Image();
dbLogo.src = 'logo-d.png?v=117';
function mmShareCard(sc, tr, tot) {
  try {
    var cv = document.createElement('canvas'), x, ff = (window.getComputedStyle(document.body).fontFamily || 'sans-serif');
    cv.width = 1080; cv.height = 1080; x = cv.getContext('2d');
    x.fillStyle = tr.bg; x.fillRect(0, 0, 1080, 1080);
    x.strokeStyle = tr.fg; x.lineWidth = 6; x.strokeRect(60, 60, 960, 960);
    x.textAlign = 'center'; x.fillStyle = tr.fg;
    x.font = '800 44px ' + ff; x.fillText('MANIPULE-MOI', 540, 190);
    x.fillStyle = tr.bg === '#14141F' ? '#FFF8F0' : '#14141F';
    x.font = '900 300px ' + ff; x.fillText(String(sc), 460, 520);
    x.font = '800 110px ' + ff; x.globalAlpha = 0.55; x.fillText('/ ' + tot, 790, 520); x.globalAlpha = 1;
    x.fillStyle = tr.fg; x.font = '900 120px ' + ff; x.fillText(tr.n, 540, 700);
    x.fillStyle = tr.bg === '#14141F' ? '#FFF8F0' : '#14141F';
    x.font = '700 56px ' + ff; x.fillText('Et toi, tu rep\u00e8res les pi\u00e8ges ?', 540, 880);
    try { if (dbLogo.complete && dbLogo.naturalWidth) { x.font = '800 40px ' + ff; var tw = x.measureText("D'brief").width, lx = 540 - (80 + 16 + tw) / 2; x.drawImage(dbLogo, lx, 930, 80, 80); x.textAlign = 'left'; x.fillText("D'brief", lx + 96, 985); x.textAlign = 'center'; } } catch (e2) {}
    mmShareFile = null;
    if (cv.toBlob) { cv.toBlob(function(b) { try { if (b) { mmShareFile = new File([b], 'manipule-moi.png', { type: 'image/png' }); } } catch (e) {} }, 'image/png'); }
  } catch (e) { mmShareFile = null; }
}
function mmShare(sc, name, tot) {
  var text = 'J\u2019ai fait ' + sc + '/' + tot + ' sur Manipule-moi : \u00ab\u00a0' + name + '\u00a0\u00bb. Et toi, tu rep\u00e8res les pi\u00e8ges ?', url = location.origin + location.pathname, data, b, old;
  try {
    if (navigator.share) {
      data = { title: 'Manipule-moi', text: text, url: url };
      if (mmShareFile && navigator.canShare && navigator.canShare({ files: [mmShareFile] })) { data = { files: [mmShareFile], text: text + ' ' + url }; }
      navigator.share(data).catch(function() {});
      return;
    }
  } catch (e) {}
  b = document.getElementById('mm-go'); old = b ? b.textContent : '';
  function done() { if (b) { b.textContent = 'Texte copi\u00e9'; setTimeout(function() { b.textContent = old; }, 1600); } }
  function legacy() {
    try { var ta = document.createElement('textarea'); ta.value = text + ' ' + url; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); } catch (e) {}
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text + ' ' + url).then(done, legacy); }
    else { legacy(); }
  } catch (e) { legacy(); }
}
function mmPalier(dm) {
  var st = mmState(), S = dm ? mmD() : st, tot = dm ? MM_SERD : MM_SER, sc = (S.rs || '').slice(-tot).split('1').length - 1, h;
  S.rs = ''; S.sn = 0; if (!dm) { st.pc = 0; }
  S.ls = sc; S.bs = Math.max(S.bs || 0, sc); S.se = (S.se || 0) + 1;
  var dk = mmDayKey();
  if (!S.dd || S.dd.k !== dk) { S.dd = { k: dk, n: 0 }; }
  S.dd.n++;
  if (S.dd.n >= MM_DAY_MAX) { S.nx = mmTomorrow(); } else { S.nx = mmWait(S.dd.n); }
  var ti = mmTier(sc, tot), tr = MM_TIERS[ti], nx = MM_TIERS[ti + 1], th = MM_TH[tot], ink = tr.bg === '#14141F' ? '#FFF8F0' : '#14141F', sub;
  st.lt = tr.n; mmStreakTick(); mmSave();
  mmTop('Série ' + S.se + ' terminée', 100);
  mmTint(tr.bg, ink);
  if (nx) { var need = th[ti] + 1 - sc; sub = 'Encore ' + need + ' point' + (need > 1 ? 's' : '') + ' pour devenir ' + nx.n; } else { sub = 'Tu as tout repéré'; }
  h = '<div style="flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:' + ink + ';">';
  h += '<div style="font-size:104px;font-weight:900;line-height:1;">' + sc + '<span style="font-size:40px;opacity:.55;"> / ' + tot + '</span></div>';
  h += '<div style="font-size:42px;font-weight:900;line-height:1.1;margin-top:22px;color:' + tr.fg + ';">' + tr.n + '</div>';
  h += '<div style="font-size:16px;font-weight:600;opacity:.8;margin-top:12px;">' + sub + '</div>';
  h += '<div style="width:70%;height:12px;border:2px solid ' + ink + ';border-radius:8px;overflow:hidden;margin-top:24px;"><div style="height:100%;width:' + Math.round(sc / tot * 100) + '%;background:' + (tr.bg === '#14141F' ? '#FFF8F0' : tr.fg) + ';"></div></div>';
  h += '</div>';
  h += '<div style="text-align:center;font-size:14px;font-weight:600;opacity:.7;color:' + ink + ';padding-top:10px;">Prochaine série ' + mmClock(S.nx) + '</div>';
  document.getElementById('mm-body').innerHTML = h;
  if (sc >= Math.ceil(tot / 2)) { try { confetti(sc >= tot - 1 ? 80 : 40); } catch(e) {} }
  mmShareCard(sc, tr, tot);
  mmBtn('Partager mon score', function() { mmShare(sc, tr.n, tot); }, 'or');
}
// ---- mode difficile : trouver la technique ----
function mmDPool() { var r = [], i; for (i = 0; i < MM.length; i++) { if (DQ[MM[i].id]) r.push(MM[i]); } return r; }
function mmDItem() {
  var d = mmD(), pool = mmDPool(), byId = {}, ids = d.o ? d.o.split(',') : [], seen = {}, head = [], rest = [], bad = false, i;
  for (i = 0; i < pool.length; i++) { byId[pool[i].id] = pool[i]; }
  if (ids.length !== pool.length) { bad = true; }
  for (i = 0; i < ids.length && !bad; i++) { if (!byId[ids[i]] || seen[ids[i]]) { bad = true; } seen[ids[i]] = 1; }
  if (bad) {
    seen = {};
    for (i = 0; i < ids.length && i < (d.i || 0); i++) { if (byId[ids[i]] && !seen[ids[i]]) { head.push(ids[i]); seen[ids[i]] = 1; } }
    for (i = 0; i < pool.length; i++) { if (!seen[pool[i].id]) { rest.push(pool[i].id); } }
    mmShuffle(rest);
    d.i = head.length; ids = head.concat(rest); d.o = ids.join(','); mmSave();
  }
  if ((d.i || 0) >= ids.length) return null;
  return byId[ids[d.i || 0]] || null;
}
function mmStartD() {
  var d = mmD();
  if (mmVisitor) return;
  if (d.i >= mmDPool().length || mmDLock()) { buildMm(); return; }
  mmCur = { mode: 'diff', qi: 0, ok: 0, ans: false, item: mmDItem() };
  var bk = document.getElementById('mm-bk'); if (bk) bk.style.visibility = 'visible';
  go('mm');
  mmPaint();
}
function mmDName(k) { return k >= 0 ? TECH[k].nom : 'Aucune technique'; }
function mmPaintD() {
  var c = mmCur, d = mmD(), m, h = '', sc = document.getElementById('mm-scroll'), opts, i, col = ['#FFE7D3', '#EADFFD', '#FFFFFF', '#FFF1B8'];
  try { cmClose(true); var ci = document.getElementById('cm-ic'); if (ci && ci.parentNode) ci.parentNode.removeChild(ci); } catch (e) {}
  m = c.item = mmDItem();
  if (!m) { mmFinalD(); return; }
  mmTop(mmCount((d.sn || 0) + 1, MM_SERD), Math.round(((d.sn || 0) / MM_SERD) * 100));
  var xb = document.getElementById('mm-xp'); if (xb && xb.parentNode) { xb.parentNode.style.display = 'block'; }
  opts = [{ k: m.t, ok: true }];
  for (i = 0; i < DQ[m.id].length; i++) { opts.push({ k: DQ[m.id][i], ok: false }); }
  c.opts = mmShuffle(opts);
  h += '<div class="mmq">Quelle technique ?</div>';
  h += '<div class="mmsc"><div class="mmcard" id="mm-card">';
  h += '<div class="mmf mmfr"><div class="mmqt">&ldquo;</div><div class="mmph">' + mmFmt(m.p) + '</div></div>';
  h += '<div class="mmf mmbk" id="mm-back"></div>';
  h += '</div></div>';
  h += '<div class="mmrow" id="mm-ans" style="flex-direction:column;gap:10px;">';
  for (i = 0; i < c.opts.length; i++) {
    h += '<button class="gbtn" style="flex:none;width:100%;min-height:46px;height:46px;font-size:15px;background:' + col[i % 4] + ';color:#14141F;" onclick="mmAnswerD(' + i + ')">' + vdEsc(mmDName(c.opts[i].k)) + '</button>';
  }
  h += '</div><div id="mm-res"></div>';
  document.getElementById('mm-body').innerHTML = h;
  if (sc) sc.scrollTop = 0;
  mmHideBtn();
  { var bq = document.getElementById('mm-go'); if (bq && bq.parentNode) bq.parentNode.style.display = 'none'; }
}
function mmAnswerD(j) {
  var c = mmCur, m, o, ok, d, st, truth, h, b, r, pool;
  if (!c || c.ans || c.mode !== 'diff') return;
  c.ans = true;
  o = c.opts[j]; ok = !!o.ok; m = c.item; d = mmD(); st = mmState(); truth = m.t >= 0; pool = mmDPool();
  c.qi++; if (ok) { c.ok++; d.ro = (d.ro || 0) + 1; }
  d.sn = (d.sn || 0) + 1; d.i = (d.i || 0) + 1;
  d.rs = ((d.rs || '') + (ok ? '1' : '0')).slice(-10);
  if (truth && ok) { if (!st.tc) st.tc = {}; st.tc[m.t] = (st.tc[m.t] || 0) + 1; }
  mmSave();
  h = '<div class="mmtag ' + (truth ? 'y' : 'n') + '">' + (truth ? 'MANIPULÉ' : 'PAS MANIPULÉ') + '</div>';
  h += '<div class="mmtech">' + (truth ? 'Le piège : ' + vdEsc(TECH[m.t].nom) : 'Aucune manipulation') + '</div>';
  h += '<div class="mmex">' + vdEsc(m.e) + '</div>';
  h += '<div class="mmbel"><b>LA CROYANCE À LÂCHER</b>' + vdEsc(m.b) + '</div>';
  b = document.getElementById('mm-back'); if (b) b.innerHTML = h;
  document.getElementById('mm-card').className = 'mmcard flip';
  document.getElementById('mm-ans').style.display = 'none';
  r = document.getElementById('mm-res');
  if (r) { r.innerHTML = '<div style="text-align:center;font-size:16px;font-weight:900;color:' + (ok ? '#15803D' : '#C2410C') + ';">' + (ok ? 'Bien vu !' : 'Réponse : ' + vdEsc(mmDName(m.t))) + '</div>'; }
  if (ok) { try { confetti(10); } catch(e) {} }
  try { cmIcon(m.id, truth); } catch(e) {}
  mmTop(mmCount(d.sn, MM_SERD), Math.round((d.sn / MM_SERD) * 100));
  { var br = document.getElementById('mm-go'); if (br && br.parentNode) br.parentNode.style.display = ''; }
  mmBtn(d.i >= pool.length ? 'Voir mon résultat' : (d.sn >= MM_SERD ? 'Voir mon score' : 'Phrase suivante'), mmNext, 'or');
}
function mmFinalD() {
  { var bf = document.getElementById('mm-go'); if (bf && bf.parentNode) bf.parentNode.style.display = ''; }
  var d = mmD(), n = d.i || 0, sc = d.ro || 0, pct = n ? Math.round(sc / n * 100) : 0, h;
  mmSave();
  go('mm');
  mmTop('Terminé', 100);
  h = '<div style="text-align:center;padding:24px 8px;">';
  h += '<div style="font-size:54px;font-weight:900;color:#14141F;line-height:1;">' + pct + ' %</div>';
  h += '<div style="font-size:15px;font-weight:800;color:#3A3A4A;margin-top:6px;">de bonnes réponses</div>';
  h += '<div style="font-size:20px;font-weight:900;color:#14141F;margin-top:12px;">' + mmMsg(sc, n) + '</div></div>';
  document.getElementById('mm-body').innerHTML = h;
  if (pct >= 50) { try { confetti(pct >= 80 ? 100 : 60); } catch(e) {} }
  mmBtn('Retour', function() { mmBack(); }, 'or');
}
function mmFinal() {
  var st = mmState(), sc = st.ro || 0, tot = MM.length, h, pct = Math.round(sc / tot * 100);
  st.hu = 1; st.pc = 0; mmSave();
  go('mm');
  mmTop('Terminé', 100);
  h = '<div style="text-align:center;padding:24px 8px;">';
  h += '<div style="font-size:54px;font-weight:900;color:#14141F;line-height:1;">' + pct + ' %</div>';
  h += '<div style="font-size:15px;font-weight:800;color:#3A3A4A;margin-top:6px;">de bonnes réponses</div>';
  h += '<div style="font-size:20px;font-weight:900;color:#14141F;margin-top:12px;">' + mmMsg(sc, tot) + '</div>';
  h += '</div>';
  document.getElementById('mm-body').innerHTML = h;
  if (sc >= tot * 0.5) { try { confetti(sc >= tot * 0.8 ? 100 : 60); } catch(e) {} }
  mmBtn('Mode difficile', function() { mmMode = 'd'; mmBack(); }, 'or');
}
function mmHardEnd() {
  var c = mmCur, st = mmState(), sc = c.ok, tot = c.items.length, h, rec = '';
  if (sc > (st.hb || 0)) { st.hb = sc; rec = 'Nouveau record !'; }
  mmSave();
  mmTop('Résultat', 100);
  var xb2 = document.getElementById('mm-xp'); if (xb2 && xb2.parentNode) { xb2.parentNode.style.display = 'block'; }
  h = '<div style="text-align:center;padding:24px 8px;">';
  h += '<div style="font-size:54px;font-weight:900;color:#14141F;line-height:1;">' + sc + ' / ' + tot + '</div>';
  h += '<div style="font-size:20px;font-weight:900;color:#14141F;margin-top:12px;">' + mmMsg(sc, tot) + '</div>';
  if (rec) { h += '<div style="font-size:15px;font-weight:800;color:#6D28D9;margin-top:10px;">' + rec + '</div>'; }
  else { h += '<div style="font-size:14px;font-weight:700;color:#6A6A78;margin-top:10px;">Ton record : ' + (st.hb || 0) + ' / ' + tot + '</div>'; }
  h += '<div style="margin-top:22px;padding:14px 12px;border-radius:18px;background:#FFFFFF;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;">';
  h += '<div style="font-size:13px;font-weight:800;color:#3A3A4A;letter-spacing:1px;text-transform:uppercase;">Prochain défi</div>';
  h += '<div style="font-size:24px;font-weight:900;color:#14141F;margin-top:4px;">Disponible ' + mmClock(st.hx) + '</div>';
  h += '</div></div>';
  document.getElementById('mm-body').innerHTML = h;
  if (sc >= tot * 0.6) { try { confetti(60); } catch(e) {} }
  mmBtn('Accueil', function() { mmCur = null; switchTab('home'); }, 'or');
}
function mmEnd() {
  var c = mmCur, sc = c.ok, tot = c.qi, h, msg;
  mmSndStop(); mmSndOn = false; mmSndPaint(false);
  mmTop('Résultat', 100);
  if (sc >= tot * 0.8) msg = 'Tu ne te fais pas avoir facilement.';
  else if (sc >= tot * 0.5) msg = 'Pas mal, mais certaines ficelles passent encore.';
  else msg = 'Elles t\'ont eu. Normal : ces phrases sont faites pour ça.';
  h = '<div style="text-align:center;padding:24px 8px;">';
  h += '<div style="font-size:54px;font-weight:900;color:#14141F;line-height:1;">' + sc + ' / ' + tot + '</div>';
  h += '<div style="font-size:20px;font-weight:900;color:#14141F;margin-top:12px;">' + msg + '</div>';
  h += '</div>';
  if (mmVisitor) {
    h += '<div style="font-size:15px;font-weight:700;color:#3A3A4A;margin:0 0 10px;text-align:center;">Choisis un pseudo pour garder ton score.</div>';
    h += '<input class="inp" id="mm-pseudo" aria-label="Pseudo" placeholder="Pseudo" autocomplete="off" autocapitalize="words" autocorrect="off" enterkeyhint="go" maxlength="20" style="font-size:17px;min-height:52px;" onkeydown="if(event.key===\'Enter\'||event.keyCode===13){mmVisitorDone();}">';
    h += '<div id="mm-perr" role="alert" style="display:none;font-size:13px;font-weight:700;color:#C01B2D;margin-top:6px;">Entre un pseudo pour continuer.</div>';
    document.getElementById('mm-body').innerHTML = h;
    if (sc >= 4) { try { confetti(sc >= 5 ? 100 : 60); } catch(e) {} }
    mmBtn('Continuer', mmVisitorDone, 'or');
    return;
  }
}

// premier lancement : on joue tout de suite, le pseudo vient après la première série
function mmVisitorStart() {
  mmVisitor = true;
  buildMm();
  var tb = document.querySelector('#mmh .tab'); if (tb) tb.style.display = 'none';
  go('mmh');
}
function mmVisitorDone() {
  var inp = document.getElementById('mm-pseudo'), er = document.getElementById('mm-perr');
  var n = inp ? inp.value.trim() : '';
  if (!n) { if (er) er.style.display = 'block'; if (inp) { inp.style.borderColor = '#C01B2D'; inp.focus(); } return; }
  try { inp.blur(); } catch(e) {}
  guestEnter(n);
}

// onglet Manipule-moi (page d'accueil de la rubrique)
var mmHubTimer = null;
function mmSetMode(m) { mmMode = m; var st = mmState(); st.md = m; mmSave(); buildMm(); }
function buildMm() {
  var body = document.getElementById('mmh-body');
  if (!body) return;
  var st = mmState(), h = '', now = Date.now(), nxt = 0, pg = document.getElementById('mmh'), tb, dm, bg, d, lock, fin, tl;
  if (mmHubTimer) { clearTimeout(mmHubTimer); mmHubTimer = null; }
  if (mmVisitor) {
    h += '<div style="flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;border-radius:20px;background:linear-gradient(135deg,#FFE7D3,#EADFFD);border:2px solid #14141F;box-shadow:0 4px 0 #14141F;padding:24px 22px;">';
    h += '<div style="font-size:36px;font-weight:900;color:#14141F;line-height:1.1;">Manipulé ou pas\u00a0?</div>';
    h += '<div style="font-size:19px;font-weight:700;color:#3A3A4A;line-height:1.45;margin-top:14px;">Devine si une technique de manipulation se cache derrière ces phrases du quotidien.</div>';
    h += '<div style="margin-top:24px;"><button class="gbtn or" onclick="mmStart()">Jouer</button></div></div>';
    body.innerHTML = h;
    return;
  }
  if (st.md && !mmHubInit) { mmMode = st.md; }
  mmHubInit = true;
  dm = mmMode === 'd'; bg = dm ? '#EADFFD' : '#FFF8F0'; d = mmD();
  lock = dm ? mmDLock() : mmMainLock();
  fin = dm ? (d.i >= mmDPool().length) : (st.i >= MM.length);
  if (pg) pg.style.background = bg;
  tb = pg ? pg.querySelector('.tab') : null; if (tb) tb.style.background = bg;
  h += '<div style="text-align:center;margin-top:14px;"><div style="font-size:30px;font-weight:900;color:#14141F;line-height:1.1;">Choisis ton mode</div>';
  h += '<div style="font-size:14px;font-weight:700;color:#14141F;line-height:1.4;margin:10px 14px 0;">' + (dm ? 'Trouve la technique utilisée dans la phrase, ou dis qu\u2019il n\u2019y en a aucune.' : 'Devine si une technique de manipulation se cache derrière la phrase.') + '</div></div>';
  h += '<div style="display:flex;gap:14px;margin-top:34px;">';
  h += mmTile('n', '\uD83D\uDE0C', 'Normal', 'Manipulé ou pas\u00a0?', '#FFE7D3', '#14141F', !dm);
  h += mmTile('d', '\uD83D\uDD25', 'Difficile', 'Trouve la technique', '#6D28D9', '#FFFFFF', dm);
  h += '</div>';
  h += '<div style="margin-top:28px;">';
  if (lock) {
    nxt = dm ? d.nx : st.nx;
    h += '<div style="padding:16px 12px;border-radius:18px;background:#FFFFFF;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;text-align:center;">';
    h += '<div style="font-size:13px;font-weight:800;color:#3A3A4A;letter-spacing:1px;text-transform:uppercase;">Prochaine série</div>';
    h += '<div style="font-size:26px;font-weight:900;color:#14141F;margin-top:4px;">Disponible ' + mmClock(nxt) + '</div></div>';
  } else if (fin) {
    h += '<div style="padding:16px 12px;border-radius:18px;background:#FFFFFF;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;text-align:center;font-size:22px;font-weight:900;color:#14141F;">' + (dm ? 'Tu as tout fait' : 'Parcours terminé') + '</div>';
  } else {
    tl = dm ? ((d.i || 0) > 0 ? 'Continuer' : 'Jouer') : (st.i > 0 ? 'Continuer' : 'Jouer');
    h += '<button class="gbtn or" style="' + (dm ? 'background:#14141F;color:#FFFFFF;' : '') + '" onclick="' + (dm ? 'mmStartD()' : 'mmStart()') + '">' + tl + '</button>';
  }
  h += '</div>';
  body.innerHTML = h;
  if (nxt > now) { mmHubTimer = setTimeout(buildMm, Math.min(nxt - now + 500, 2147000000)); }
}
var mmHubInit = false;
function mmTile(id, ic, nm, sb, bg, fg, on) {
  return '<div onclick="mmSetMode(\'' + id + '\')" style="flex:1;height:210px;border:3px solid ' + (on ? '#14141F' : '#8A8A99') + ';border-radius:26px;background:' + bg + ';color:' + fg + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;'
    + (on ? 'box-shadow:0 7px 0 #14141F;' : 'opacity:.5;-webkit-transform:scale(.94);transform:scale(.94);') + '">'
    + '<div style="font-size:54px;line-height:1;">' + ic + '</div><div style="font-size:22px;font-weight:900;">' + nm + '</div>'
    + '<div style="font-size:12px;font-weight:700;text-align:center;padding:0 10px;">' + sb + '</div></div>';
}

function buildHome() {
  var body = document.getElementById('home-body');
  if (!body) return;
  var cl = CLIENTS.filter(function(c){ return c.id === me.clientId; })[0] || CLIENTS[0];
  var done = enqProg(cl.id);
  var h = '';
  h += '<div style="font-size:28px;font-weight:900;color:#14141F;line-height:1.1;margin-bottom:18px;">Mes dossiers</div>';
  // carte du client en cours
  h += '<div style="border-radius:20px;background:' + mixHex(cl.c2, 0.72) + ';border:1.5px solid ' + mixHex(cl.c2, 0.45) + ';border-left:8px solid ' + cl.c2 + ';padding:20px 18px;margin-bottom:26px;">';
  h += avatarImg(cl.id, 72, 'float:right;margin-left:10px;');
  h += '<div style="font-size:11px;font-weight:800;letter-spacing:3px;color:#4A4A5A;text-transform:uppercase;">Votre client</div>';
  h += '<div style="font-size:30px;font-weight:900;color:#14141F;line-height:1.1;margin-top:4px;">' + cl.name + '</div>';
  h += '<div style="font-size:14px;font-weight:700;color:#3A3A4A;margin-top:2px;">' + cl.serie + '</div>';
  h += '<div style="display:inline-block;margin-top:12px;padding:5px 12px;border-radius:999px;background:#FFFFFF;border:1px solid #F3C0C6;font-size:12px;font-weight:800;color:#B3202F;">Accusé de ' + (cl.charge || '—') + '</div>';
  h += '<div style="display:flex;gap:6px;margin:18px 0 8px;">';
  var i;
  for (i = 0; i < ENQ_LEVELS; i++) {
    var bg = i < done ? '#15803D' : (i === done ? '#C2410C' : '#FFFFFF');
    h += '<div style="flex:1;height:8px;border-radius:999px;background:' + bg + ';border:1px solid ' + (i <= done && done < ENQ_LEVELS || i < done ? 'transparent' : '#DADAE3') + ';"></div>';
  }
  h += '</div>';
  var label = done >= ENQ_LEVELS ? 'Tous les dossiers résolus' : 'Dossier ' + (done + 1) + ' sur ' + ENQ_LEVELS;
  h += '<div style="font-size:13px;font-weight:800;color:#14141F;margin-bottom:16px;">' + label + '</div>';
  if (done >= ENQ_LEVELS) {
    h += '<button class="btn bp" style="min-height:54px;font-size:16px;" onclick="go(\'client-select\');buildClientSelect();">Choisir un autre client</button>';
  } else {
    h += '<button class="btn bp" style="min-height:54px;font-size:16px;" onclick="startEnquete(\'' + cl.id + '\')">' + (done === 0 ? 'Ouvrir le dossier' : 'Continuer') + '</button>';
  }
  h += '</div>';
  // autres clients
  h += '<div style="font-size:12px;font-weight:800;letter-spacing:2px;color:#4A4A5A;text-transform:uppercase;margin-bottom:10px;">Autres clients</div>';
  CLIENTS.forEach(function(c) {
    if (c.id === cl.id) return;
    var d = enqProg(c.id);
    h += '<div onclick="startEnquete(\'' + c.id + '\')" style="display:flex;align-items:center;gap:12px;min-height:60px;padding:10px 14px;margin-bottom:10px;border-radius:14px;background:#F7F7FB;border:1.5px solid #E3E3EA;border-left:6px solid ' + c.c2 + ';cursor:pointer;">';
    h += avatarImg(c.id, 40);
    h += '<div style="flex:1;min-width:0;"><div style="font-size:16px;font-weight:900;color:#14141F;">' + c.name + '</div><div style="font-size:12.5px;font-weight:700;color:#3A3A4A;">' + c.serie + '</div></div>';
    h += '<div style="font-size:13px;font-weight:800;color:' + (d >= ENQ_LEVELS ? '#15803D' : '#14141F') + ';">' + d + '/' + ENQ_LEVELS + '</div>';
    h += '<div style="font-size:20px;font-weight:800;color:#14141F;">›</div></div>';
  });
  body.innerHTML = h;
}

// ======================
// ENQUÊTE : trouver le vice de procédure (pas de chrono)
// ======================
var ENQ_LEVELS = 4;
var ENQ = {"ghost":[{"titre":"Le quai et le club","intro":"Marcus Dellin est mort dans un entrepôt du port. L'accusation reproche à Ghost de l'y avoir rejoint et de l'avoir tué.","pieces":["Rapport de police : Marcus Dellin est découvert à 23 h 10 dans l'entrepôt du quai 9 ; le décès remonte à 22 h 45 environ.","Témoin : Une cliente du Verso, club du centre-ville, a trinqué avec Ghost au bar à 22 h 45 pile.","Caméra : Le portail du quai 9 filme un homme en manteau clair entrant à 22 h 20 ; son visage n'est pas visible.","Gardien : Le gardien du quai 9 jure avoir vu Ghost devant l'entrepôt à 22 h 45, une cigarette à la main."],"vice":[1,3],"expl":"À 22 h 45, une cliente place Ghost au bar du Verso, au centre-ville, et le gardien le place devant l'entrepôt du quai 9. Il ne peut être aux deux endroits à la même minute.","indice":"Comparez où se trouve Ghost à 22 h 45."},{"titre":"La berline noire","intro":"Un homme est mort derrière le restaurant l'Imperial. L'accusation affirme que Ghost a pris la fuite en voiture juste après.","pieces":["Rapport de police : Un homme est mort le 8 juin vers 22 h 30 dans la ruelle de l'Imperial ; un véhicule sombre a démarré ensuite.","Témoin : Le voiturier assure avoir vu Ghost partir à 22 h 35 au volant de sa berline noire, immatriculée KX-4410.","Relevé bancaire : Ghost a réglé par carte un dîner de quatre couverts à l'Imperial le 8 juin à 21 h 50.","Garagiste : Le 8 juin, la berline noire KX-4410 est restée à l'atelier Dorsey de 18 h au lendemain 8 h, portes closes.","Cheffe de salle : Le groupe de Ghost a quitté la table vers 22 h 15 pour le salon privé."],"vice":[1,3],"expl":"Le voiturier voit Ghost partir à 22 h 35 dans la berline KX-4410. Or le garagiste certifie que cette voiture est restée enfermée à l'atelier toute la nuit.","indice":"Une voiture ne peut pas être à deux endroits : suivez la berline."},{"titre":"Le bureau du Nocturne","intro":"Alec Brandt a été retrouvé sans vie dans son bureau fermé du Nocturne. L'accusation soutient que Ghost y est entré de nuit avec une clé.","pieces":["Rapport de police : Alec Brandt est retrouvé sans vie le 13 mai à 6 h 40 dans son bureau du Nocturne ; décès le 12 vers 23 h.","Témoin : Le vestiaire du Nocturne indique que Ghost a repris son manteau le 12 mai à 23 h 30 et quitté le club.","Serrurier : La serrure du bureau a été changée le 10 mai ; elle n'accepte plus aucune clé antérieure à cette date.","Caméra : Le couloir du bureau montre le comptable y entrer avec une clé le 12 mai à 22 h 20 et en ressortir à 22 h 40.","Registre : Le 11 mai, Brandt a remis deux clés neuves du bureau à son comptable.","Accusation : Ghost serait entré dans le bureau avec la clé que Brandt lui avait remise le 3 mai."],"vice":[2,5],"expl":"La clé remise à Ghost le 3 mai date d'avant le changement de serrure du 10 mai. Elle ne pouvait donc plus ouvrir la porte le 12 mai.","indice":"Regardez les dates, pas les heures."},{"titre":"Le bureau de la marina","intro":"Teddy Vance est mort dans son bureau de la marina de Sorel. L'accusation voit en Ghost le dernier visiteur et le seul mobile possible.","pieces":["Rapport de police : Teddy Vance est retrouvé sans vie le 14 à 7 h 00 dans son bureau de la marina ; décès le 13 vers 21 h 30.","Caméra : Le parking de la marina filme la berline de Ghost entrant le 13 à 21 h 05 et ressortant à 21 h 50.","Témoin : La secrétaire de Vance l'a entendu appeler Ghost le 13 à 20 h 50 depuis la ligne fixe de son bureau.","Relevé téléphonique : Le portable de Ghost n'a passé aucun appel sortant le 13 entre 19 h 00 et 22 h 00.","Gardien : Le gardien a vu Ghost quitter le bureau de Vance à 21 h 45, l'air calme, les mains vides.","Expert : Le bureau était en ordre ; aucun signe de lutte n'a été relevé.","Opérateur : La ligne fixe du bureau de Vance, résiliée le 3 pour impayé, était coupée le 13 : aucun appel émis.","Gardien : Aucun autre véhicule n'est entré dans le parking de la marina le 13 après 20 h 00."],"vice":[2,6],"expl":"La secrétaire affirme que Vance a téléphoné depuis la ligne fixe du bureau le 13. Or l'opérateur atteste que cette ligne était coupée depuis le 3 et n'a émis aucun appel.","indice":"Un appel a-t-il vraiment pu partir de là ?"}],"assane":[{"titre":"Le soir au théâtre","intro":"Le collier « Étoile de Sorel » a été volé au musée Vaudrier. L'accusation désigne Assane, qu'un gardien dit avoir vu sur place.","pieces":["Caméra : Le théâtre de l'Oriel, à Lyon, filme Assane à son fauteuil, rang 4, de 19 h 50 à 21 h 10 sans interruption.","Rapport de police : Le collier « Étoile de Sorel » a disparu de la vitrine du musée Vaudrier, à Paris, entre 20 h 00 et 20 h 30.","Gardien : Un gardien du musée Vaudrier dit avoir vu Assane dans la salle des bijoux à 20 h 15.","Expert : La vitrine a été ouverte à l'aide d'un outil fin ; l'alarme ne s'est pas déclenchée."],"vice":[0,2],"expl":"À 20 h 15, le gardien voit Assane à Paris, au musée. À la même heure, la caméra du théâtre le montre sans interruption à Lyon.","indice":"Où est Assane à 20 h 15 ?"},{"titre":"Le tableau et la mallette","intro":"Le tableau « Le Phare » a disparu de l'hôtel des ventes Marbeuf. L'accusation affirme qu'Assane l'a emporté à sa sortie.","pieces":["Catalogue : « Le Phare » est une peinture sur panneau de bois de 1,20 m x 0,90 m, rigide et non roulable.","Rapport de police : « Le Phare » a disparu de l'hôtel des ventes Marbeuf entre 21 h 30 et 22 h 00, sans effraction.","Alarme : Le détecteur de la salle d'exposition s'est déclenché à 21 h 52, puis a été coupé à 21 h 53.","Vestiaire : Assane a repris son manteau à 22 h 10 et a quitté le hall par la porte principale.","Accusation : Assane aurait emporté le tableau dans une mallette plate de 50 cm de côté, vue à sa sortie à 22 h 10."],"vice":[0,4],"expl":"Le tableau mesure 1,20 m sur 0,90 m et ne peut ni se rouler ni se plier. Il ne peut donc pas tenir dans une mallette de 50 cm de côté.","indice":"Comparez la taille de l'objet et celle du contenant."},{"titre":"Le coffre Maurel","intro":"Le coffre du joaillier Maurel a été vidé. L'accusation prétend qu'Assane l'a ouvert grâce au code d'un employé.","pieces":["Rapport de police : Le coffre de la bijouterie Maurel, fermé le lundi à 18 h 00, est retrouvé ouvert et vide le vendredi à 8 h 00.","Accusation : Assane a vidé le coffre le mercredi à 22 h 00, grâce au code figurant dans le carnet de notes d'un employé.","Employé : Je n'ai donné le code à personne, mais mon carnet de notes a disparu le mardi.","Relevé téléphonique : Le portable d'Assane borne près de la boutique Maurel le mercredi à 21 h 50.","Fabricant : Le coffre a un temporisateur de 72 h : aucune ouverture n'est possible avant l'échéance, même avec le bon code.","Expert : Le code à six chiffres noté dans le carnet de l'employé correspond bien à ce coffre."],"vice":[1,4],"expl":"Fermé le lundi à 18 h, le coffre ne pouvait s'ouvrir que le jeudi à 18 h au plus tôt (72 h). Assane n'a donc pas pu le vider le mercredi à 22 h.","indice":"Faites le calcul : lundi 18 h, plus 72 heures."},{"titre":"Les camées de la Vieille Monnaie","intro":"Trois camées ont été volés au musée de la Vieille Monnaie. L'accusation dit qu'Assane a repéré la vitrine blindée avant le vol.","pieces":["Rapport de police : Les trois camées de la collection Roselle ont disparu le 15 mars, de nuit, du musée de la Vieille Monnaie.","Installateur : La nouvelle vitrine blindée des Camées, fabriquée en atelier, n'a quitté l'atelier que le 12 mars ; livrée au musée ce jour-là, elle a été montée le 13.","Directrice : L'ancienne vitrine a été retirée le 8 mars ; les camées étaient alors conservés au coffre.","Témoin : Un agent d'entretien a croisé Assane dans le hall le 14 mars à 18 h, un plan à la main.","Relevé téléphonique : Le portable d'Assane a borné près du musée le 14 mars de 17 h 30 à 19 h 00.","Accusation : Le téléphone d'Assane contient des photos de la nouvelle vitrine blindée des Camées, prises dans la salle du musée le 10 mars à 15 h 20.","Alarme : Le système a été désactivé le 15 mars à 2 h 10 avec le code de la directrice.","Expert : Les trois camées pèsent 90 g au total et tiennent dans une poche."],"vice":[1,5],"expl":"Les photos montrent la nouvelle vitrine dans la salle du musée le 10 mars. Or elle n'a quitté l'atelier que le 12 mars : elle n'existait pas encore dans le musée.","indice":"Une photo peut-elle précéder son sujet ?"}],"annalise":[{"titre":"Conférence et parking","intro":"Le Dr Lowell Hart est mort sur le parking de la faculté de droit. Annalise est accusée de complicité de meurtre.","pieces":["Rapport de police : Le Dr Lowell Hart est retrouvé sans vie à 22 h 30 sur le parking de la faculté ; décès vers 21 h 00.","Gardien : Le portail du parking de la faculté est resté ouvert toute la soirée, sans contrôle des entrées.","Caméra : L'amphithéâtre de la fondation Marlow, à 15 km de la faculté, filme Annalise en conférence de 20 h 30 à 22 h 00.","Témoin : Un étudiant affirme avoir vu Annalise parler avec Hart sur le parking de la faculté vers 21 h 00."],"vice":[2,3],"expl":"Vers 21 h, un étudiant place Annalise sur le parking de la faculté. À ce moment, la caméra la montre en conférence à 15 km de là.","indice":"Où est Annalise vers 21 h ?"},{"titre":"Le casier introuvable","intro":"Un dossier a été volé chez Mme Orsay. Annalise est accusée d'avoir aidé un étudiant à le cacher dans une consigne.","pieces":["Rapport de police : Le dossier volé chez Mme Orsay est retrouvé le 9 mai à 10 h dans un casier de la gare de Wexford.","Relevé téléphonique : Annalise appelle Sam le 8 mai à 17 h 55 ; la conversation dure deux minutes.","Témoin : Sam déclare qu'Annalise lui a remis le 8 mai la clé du casier 214 pour y déposer le dossier.","Caméra : Sam est filmé à la consigne de la gare le 8 mai à 18 h 40, un dossier sous le bras.","Gérant : La consigne de la gare de Wexford compte 180 casiers, numérotés de 1 à 180."],"vice":[2,4],"expl":"Sam dit avoir reçu la clé du casier 214. Or la consigne de la gare ne compte que 180 casiers : le casier 214 n'existe pas.","indice":"Vérifiez le numéro cité."},{"titre":"La chambre du Grand Harlow","intro":"Le Dr Hart est mort à l'hôtel du Grand Harlow. L'accusation prétend qu'Annalise a renseigné un étudiant sur l'endroit où le trouver.","pieces":["Hôtelier : Hart a réservé par téléphone à 20 h 30 le 20 mars ; la chambre 8 lui a été attribuée à ce moment, au hasard.","Rapport de police : Le Dr Hart est décédé le 20 mars à l'hôtel du Grand Harlow, chambre 8, entre 22 h 00 et 23 h 00.","Relevé téléphonique : Annalise appelle Sam le 20 mars à 19 h 00 ; la conversation dure six minutes.","Témoin : Sam déclare qu'à 19 h 00 le 20 mars, Annalise lui a indiqué que Hart serait chambre 8 du Grand Harlow.","Barman : Hart a pris un thé au bar de l'hôtel à 21 h 30, seul à sa table.","Caméra : Le hall de l'hôtel montre Sam entrer à 21 h 40 et ressortir à 22 h 30."],"vice":[0,3],"expl":"Sam affirme qu'à 19 h Annalise annonçait la chambre 8. Or Hart n'a réservé qu'à 20 h 30 et cette chambre lui a été attribuée alors, au hasard : personne ne pouvait la connaître avant.","indice":"Qui pouvait savoir quoi, et à quelle heure ?"},{"titre":"Le téléphone du Dr Hart","intro":"Le téléphone du Dr Hart a disparu. L'accusation dit qu'Annalise a aidé Sam à le jeter dans la rivière Aube.","pieces":["Rapport de police : Le téléphone du Dr Hart, disparu le 12 avril, ne s'est plus allumé après 22 h 52 et n'a jamais été retrouvé.","Caméra : La faculté filme Annalise et Sam sortant ensemble du bâtiment le 12 avril à 22 h 45.","Relevé téléphonique : Annalise appelle Sam le 12 avril à 22 h 35 ; l'appel dure une minute.","Témoin : Sam déclare qu'Annalise l'a accompagné le 12 avril vers 23 h 15 sur le pont Saint-Elme, d'où il a jeté le téléphone.","Pêcheur : Un pêcheur a aperçu deux silhouettes sur la rive nord de l'Aube le 12 avril vers 23 h 00.","Greffe : Sam a été interrogé le 14 avril ; il a modifié sa déclaration à deux reprises.","Banque : Annalise a retiré 200 euros à un distributeur de la rue du Port le 12 avril à 21 h 10.","Mairie : Le tablier du pont Saint-Elme a été déposé le 2 avril ; le nouveau sera posé le 28 mai, il ne reste que les piles."],"vice":[3,7],"expl":"Sam situe le geste sur le pont Saint-Elme le 12 avril. Or la mairie indique que son tablier est déposé du 2 avril au 28 mai : on ne peut ni y marcher ni s'y tenir.","indice":"Un lieu peut-il exister à la date citée ?"}],"sully":[{"titre":"Le parking de Larch Court","intro":"Londres. Sully est accusé du meurtre de Marcus Dell, tué au parking Larch Court, cité de Brackley, mardi vers 22 h 15.","pieces":["Témoin : Une voisine affirme avoir vu Sully quitter en courant le parking Larch Court vers 22 h 15.","Rapport de police : Marcus Dell est retrouvé sans vie au parking Larch Court ; le décès date d'environ 22 h 15.","Autopsie : Une seule blessure, aucune trace de lutte ; la mort a été immédiate.","Caméra : La caméra du Blue Lantern, à 3 km de là, montre Sully au comptoir de 22 h 00 à 22 h 40."],"vice":[0,3],"expl":"À 22 h 15, la voisine place Sully au parking, alors que la caméra du Blue Lantern, à 3 km, le filme au comptoir de 22 h 00 à 22 h 40. Il ne peut être aux deux endroits.","indice":"Regardez où se trouve Sully à 22 h 15."},{"titre":"La camionnette fantôme","intro":"Londres. Sully est accusé du meurtre de Ray Okoro, retrouvé dans le local poubelles de Hatch Row, mardi soir.","pieces":["Rapport de police : Ray Okoro est trouvé sans vie dans le local poubelles de Hatch Row, mercredi à 6 h 30.","Témoin : Un gardien dit avoir vu la camionnette blanche de Sully devant le local mardi à 21 h, moteur allumé.","Autopsie : Décès survenu mardi entre 20 h 30 et 22 h, sans signe de déplacement du corps.","Relevé téléphonique : Sully a reçu un appel de la victime mardi à 20 h 10, durée 40 secondes.","Fourrière municipale : Camionnette blanche de Sully enlevée mardi à 17 h 40, restituée mercredi à 9 h."],"vice":[1,4],"expl":"Le gardien voit la camionnette de Sully devant le local mardi à 21 h. Or elle est en fourrière de mardi 17 h 40 à mercredi 9 h : elle ne pouvait pas s'y trouver.","indice":"Suivez le véhicule de Sully."},{"titre":"Le quai de Kestrel Wharf","intro":"Londres. Sully est accusé du meurtre de Dante Rowe, agressé sur le quai de la station Kestrel Wharf, un soir de semaine, vers 20 h 15.","pieces":["Rapport de police : Aucune arme retrouvée ; le quai de Kestrel Wharf est fermé au public à partir de 20 h 20.","Appel d'urgence : À 20 h 12, Dante Rowe signale une agression à Kestrel Wharf ; la ligne se coupe à 20 h 14.","Métro : Passe de Sully validé à Alder Cross à 19 h 50, sans sortie avant Kestrel Wharf ; rame directe, 45 minutes de trajet.","Rapport médical : Décès constaté à 20 h 50 ; la mort remonte à moins de quarante minutes.","Relevé téléphonique : Sully a appelé sa mère à 19 h 48 ; durée 2 minutes.","Témoin : Un vendeur affirme avoir vu Sully sur le quai de Kestrel Wharf à 20 h 10, juste avant le cri."],"vice":[2,5],"expl":"Parti d'Alder Cross à 19 h 50 pour 45 minutes de trajet direct, Sully n'arrive à Kestrel Wharf qu'à 20 h 35. Le vendeur le voit pourtant sur le quai à 20 h 10.","indice":"Faites le calcul du trajet."},{"titre":"La tour B de Harrow House","intro":"Londres. Sully est accusé du meurtre de Théo Marsh, tué dans l'escalier de la tour B de Harrow House, un soir de mars, vers 19 h 30.","pieces":["Rapport de police : Théo Marsh est découvert sans vie à 20 h 05 dans l'escalier de la tour B de Harrow House.","Rapport de police : L'appareil de la victime, saisi sur place à 20 h 30, est resté sous scellé jusqu'au lendemain.","Autopsie : Décès survenu entre 19 h 00 et 19 h 45, sans déplacement du corps.","Témoin : Une habitante de la tour B a entendu une dispute dans l'escalier vers 19 h 20.","Caméra : Hall de Harrow House ; Sully entre à 19 h 10 et ressort à 19 h 35, les mains vides.","Relevé téléphonique : Un SMS envoyé à 21 h 15 depuis l'appareil de la victime prie Sully de « venir à l'entrepôt ».","Témoin : Un voisin dit avoir croisé Sully au rez-de-chaussée vers 19 h 30, calme, sans sac.","Perquisition : Au domicile de Sully, aucun objet appartenant à la victime n'a été retrouvé."],"vice":[1,5],"expl":"L'appareil de la victime est saisi à 20 h 30 et reste sous scellé jusqu'au lendemain. Il ne peut donc pas avoir envoyé un SMS à 21 h 15.","indice":"Où était le téléphone de la victime ?"}],"tommy":[{"titre":"Noyade à Saltley","intro":"Birmingham, 1921. Tommy est accusé du meurtre d'Albert Finch, jeté dans le canal de Saltley un samedi soir, vers 21 h.","pieces":["Rapport de police : Le corps d'Albert Finch est repêché dans le canal de Saltley dimanche à 6 h 00 ; mort vers 21 h samedi.","Témoin : Un batelier jure avoir vu Tommy pousser Finch dans le canal samedi à 21 h, quai de Saltley.","Registre : Le Grand Hôtel de Worcester, à 40 km, note que Tommy a dîné samedi de 20 h à 22 h devant le directeur.","Autopsie : Poumons remplis d'eau ; la victime s'est noyée."],"vice":[1,2],"expl":"Le batelier voit Tommy à Saltley samedi à 21 h. Le registre de l'hôtel le place à Worcester, à 40 km, de 20 h à 22 h ce même soir.","indice":"Comparez les lieux, à la même heure."},{"titre":"Le coup de la brasserie","intro":"Birmingham, 1921. Tommy est accusé du meurtre d'Albert Finch, tué dans la cour de la brasserie Dunmore, un soir de décembre.","pieces":["Médecin légiste : Aucune balle ni trace de poudre ; la mort est due à un coup violent porté à la nuque.","Rapport de police : Albert Finch est découvert dans la cour de la brasserie Dunmore à minuit, mort depuis environ deux heures.","Télégramme : À 21 h 30, Tommy prévient son frère qu'il passe à la brasserie Dunmore « pour affaires ».","Inventaire : Tommy était connu pour porter un revolver à la ceinture depuis son retour du front.","Témoin : Le portier jure avoir vu Tommy tirer sur Finch à bout portant, vers 22 h."],"vice":[0,4],"expl":"Le portier décrit un tir à bout portant. Le médecin légiste ne relève ni balle ni trace de poudre : Finch est mort d'un coup à la nuque.","indice":"Comparez l'arme décrite et la blessure."},{"titre":"Mort annoncée","intro":"Birmingham, 1922. Tommy est accusé du meurtre du comptable Edwin Pratt, mort dans son bureau de Digbeth.","pieces":["Journal : L'édition du matin du mardi, tirée à 5 h 00, annonce la mort d'Edwin Pratt dans son bureau de Digbeth.","Rapport de police : Aucune effraction ; la porte du bureau a été ouverte avec la clé de Pratt, retrouvée sur lui.","Lettre : Lundi, Pratt écrit à Tommy pour réclamer le règlement de ses honoraires sous huit jours.","Médecin légiste : Edwin Pratt est mort mardi entre 10 h 00 et 12 h 00, d'un coup à la tête.","Témoin : La secrétaire dit avoir quitté Pratt vivant lundi à 18 h 00 et l'avoir retrouvé mort mardi.","Inventaire : Le coffre du bureau est intact ; aucun vol n'est constaté."],"vice":[0,3],"expl":"Le journal, tiré à 5 h mardi, annonce déjà la mort de Pratt. Selon le médecin, il n'est mort que mardi entre 10 h et 12 h, bien après l'impression.","indice":"Regardez l'ordre des événements."},{"titre":"La ruelle sans lumière","intro":"Birmingham, 1921. Tommy est accusé d'avoir tué le bookmaker Silas Wren dans Cheapside Lane, la nuit du 14 octobre.","pieces":["Rapport de police : Silas Wren est trouvé sans vie dans Cheapside Lane le 15 octobre à 5 h 40 par un laitier.","Témoin : Une locataire du n° 9 dit avoir reconnu Tommy « à la lueur du réverbère » sortant de la ruelle vers minuit, le 14.","Médecin légiste : Mort survenue entre 23 h 30 et 1 h 00, sans déplacement du corps.","Télégramme : Le 14 à 18 h, Wren télégraphie : « Rendez-vous ce soir, minuit, dans la ruelle. »","Inventaire : Le carnet de paris de Wren est retrouvé dans sa poche, intact.","Témoin : Un garçon d'écurie dit avoir vu Tommy au Crown Tavern jusqu'à 23 h 20, à dix minutes de la ruelle.","Perquisition : Aucune arme ni objet appartenant à Wren n'a été trouvé chez Tommy.","Mairie : Les réverbères de Cheapside Lane sont éteints du 12 au 16 octobre pour réparation de la conduite de gaz."],"vice":[1,7],"expl":"La locataire dit avoir reconnu Tommy à la lueur du réverbère, le 14 vers minuit. Or les réverbères de la ruelle sont éteints du 12 au 16 octobre.","indice":"Que pouvait-on voir cette nuit-là ?"}],"walter":[{"titre":"Le café du directeur","intro":"Albuquerque. Walter est accusé d'avoir empoisonné le café de Harlan Pruitt, directeur de Calder & Fenn, mardi vers 10 h.","pieces":["Rapport de toxicologie : Le café de Pruitt contenait une substance toxique ; l'ingestion date de mardi vers 10 h.","Témoin : La réceptionniste a vu Walter entrer seul dans le bureau de Pruitt mardi à 9 h 50.","Rapport médical : Pruitt est hospitalisé à 10 h 45 pour des vomissements ; son état est stable.","Pointage : Walter a pointé au lycée Jesse Ames, à 25 km, mardi de 8 h 00 à 12 h 00 sans interruption."],"vice":[1,3],"expl":"La réceptionniste place Walter chez Pruitt mardi à 9 h 50. Le pointage le situe au lycée, à 25 km, sans interruption de 8 h à 12 h.","indice":"Regardez où est Walter mardi matin."},{"titre":"La bouteille du comptoir","intro":"Albuquerque. Walter est accusé d'avoir empoisonné Irma Voss, gérante d'une laverie, avec une boisson posée sur son comptoir un vendredi.","pieces":["Rapport de police : Irma Voss est prise de malaise à 15 h 30 à la laverie Sunrise, puis hospitalisée.","Caméra : Walter entre à la laverie à 14 h 55 et en ressort à 15 h 05.","Scellé : La bouteille saisie sur le comptoir est en plastique transparent, étiquette d'une marque de jus.","Rapport de toxicologie : Substance toxique dans le sang de Voss et dans la bouteille saisie sur le comptoir.","Témoin : Un client a vu Walter poser vers 15 h une bouteille en verre vert sur le comptoir, la seule de l'après-midi."],"vice":[2,4],"expl":"Le client décrit une bouteille en verre vert, la seule posée de l'après-midi. La bouteille empoisonnée saisie sur le comptoir est en plastique transparent.","indice":"Regardez la matière de la bouteille."},{"titre":"Le produit de Moss","intro":"Albuquerque. Walter est accusé d'avoir empoisonné Leland Moss, son ancien associé, avec un produit acheté pour l'occasion.","pieces":["Rapport de police : Leland Moss s'effondre le 20 mars lors d'un dîner chez lui ; il meurt à l'hôpital le lendemain.","Fabricant : Le lot n° 7731 a été conditionné en usine le 10 mars et expédié aux revendeurs le 12 mars.","Rapport de toxicologie : Le poison retrouvé chez Moss provient du lot n° 7731, vendu en flacons de 100 ml.","Témoin : L'épouse de Moss a vu Walter passer chez eux le 19 mars pour rendre un livre.","Facture : Un fournisseur de Santa Fe a vendu un flacon du lot n° 7731 à Walter le 3 mars, payé en espèces.","Registre du traiteur : Le dîner du 20 mars comptait six convives ; le plat principal a été servi à 20 h."],"vice":[1,4],"expl":"Walter aurait acheté le lot n° 7731 le 3 mars. Or ce lot n'a été conditionné que le 10 mars et expédié le 12 : l'achat est antérieur à sa fabrication.","indice":"Comparez les dates du lot n° 7731."},{"titre":"Le badge désactivé","intro":"Albuquerque. Walter est accusé d'avoir empoisonné le gardien Cyrus Bell via sa thermos, au laboratoire du lycée, le 18 novembre au soir.","pieces":["Rapport de police : Cyrus Bell est trouvé inconscient dans la salle des professeurs à 21 h 30, le 18 novembre.","Témoin : Un élève de l'internat croit avoir vu un homme en blouse près du laboratoire vers 20 h 45.","Ressources humaines : Le badge n° 0457, attribué à Walter, a été désactivé le 12 novembre lors de sa suspension.","Toxicologie : La thermos de Bell, saisie dans la salle des professeurs, renferme une substance toxique.","Témoin : Le professeur de chimie dit avoir laissé la thermos de Bell dans le laboratoire à 18 h 00.","Déclaration de Bell : Il a repris sa thermos au laboratoire vers 21 h et en a bu vers 21 h 15.","Journal d'accès : Le badge n° 0457 déverrouille la porte du laboratoire le 18 novembre à 20 h 40.","Rapport de police : Aucune trace d'effraction sur les portes du lycée."],"vice":[2,6],"expl":"Le badge n° 0457, celui de Walter, est désactivé depuis le 12 novembre. Il ne peut donc pas avoir ouvert la porte du laboratoire le 18 à 20 h 40.","indice":"Recoupez le numéro du badge et les dates."}],"apash":[{"titre":"Le plan livré à Marseille","intro":"Apash est accusé d'avoir livré à un rival le plan de lancement de l'agence. L'accusation le place à Marseille mardi après-midi.","pieces":["Rapport de police : le plan de lancement a été copié mardi sur un disque dur, au siège de l'agence, à Paris.","Témoin : « J'ai remis l'enveloppe à Apash à Marseille, mardi à 15 h, devant la gare Saint-Charles. »","Rapport de police : l'intermédiaire du rival a été interpellé mercredi avec une copie partielle du plan.","Caméra : mardi de 14 h à 17 h, Apash reste visible dans la salle de réunion du siège, à Paris."],"vice":[1,3],"expl":"Le témoin place Apash à Marseille mardi à 15 h, alors que la caméra le montre à Paris, sans interruption, de 14 h à 17 h. Il ne peut être aux deux endroits.","indice":"Comparez où se trouve Apash au même moment."},{"titre":"Le message de jeudi soir","intro":"Apash est accusé d'avoir averti un concurrent par message avant la signature d'un contrat. Le message serait parti de son téléphone.","pieces":["Contrat : la signature avec le client est fixée à vendredi 10 h ; le concurrent a fait une offre jeudi soir.","Témoin : la gérante affirme avoir vu Apash au bureau jeudi vers 20 h, penché sur le contrat.","Relevé téléphonique : un message d'alerte part du numéro d'Apash vers le concurrent, jeudi à 21 h 12.","Rapport de police : le concurrent confirme avoir reçu un message jeudi soir, sans pouvoir en produire le texte.","Atelier : le téléphone d'Apash, carte SIM comprise, déposé jeudi à 18 h, n'a pas été rallumé avant lundi."],"vice":[2,4],"expl":"Le message part du numéro d'Apash jeudi à 21 h 12, mais son téléphone et sa carte SIM sont à l'atelier depuis 18 h et restent éteints jusqu'à lundi.","indice":"Où se trouvait réellement le téléphone ?"},{"titre":"Les clés du dépôt","intro":"Apash est accusé d'avoir remis les clés du dépôt à un rival contre de l'argent. La remise aurait eu lieu chez un notaire.","pieces":["Serrurier : les clés du dépôt ont été dupliquées le vendredi 7 mars, à 16 h, sur présentation d'un justificatif.","Rival : déclare avoir reçu les clés des mains d'Apash à l'étude de Me Gaillard, le dimanche 9 mars, vers 10 h.","Banque : retrait de 3 000 € en espèces par le rival le samedi 8 mars.","Dépôt : une porte du dépôt est constatée ouverte le lundi 10 mars à 8 h, sans trace d'effraction.","Apash : reconnaît connaître le rival depuis des années, mais nie lui avoir remis quoi que ce soit.","Étude de Me Gaillard : fermée tous les week-ends, sans aucune réception, même sur rendez-vous."],"vice":[1,5],"expl":"Le rival situe la remise à l'étude un dimanche vers 10 h, or l'étude est fermée tous les week-ends, même sur rendez-vous. La scène décrite n'a pas pu s'y dérouler.","indice":"Une étude reçoit-elle le dimanche ?"},{"titre":"La copie des archives","intro":"Apash est accusé d'avoir copié les archives du cabinet pour les remettre à un rival, un mercredi soir. Un journal du serveur est produit.","pieces":["Badge : Apash entre au cabinet à 19 h 50 et en sort à 22 h 30, le mercredi concerné.","Gardien : « Apash est parti avant moi ; j'ai éteint les lumières à 22 h 40. »","Expert informatique : toute copie depuis le serveur du cabinet passe par le réseau, dont le débit maximal est de 1 Go par minute.","Inventaire : le disque externe retrouvé chez le rival contient 400 Go d'archives du cabinet.","Employeur : Apash disposait d'un accès légitime aux archives pour son travail courant.","Journal du serveur : copie de 400 Go depuis le serveur, lancée à 20 h 10 et terminée à 20 h 50, depuis le poste d'Apash.","Rival : reconnaît avoir reçu le disque, sans dire de qui il le tient.","Cabinet : les archives sont restées accessibles en lecture à 14 personnes toute la semaine."],"vice":[2,5],"expl":"À 1 Go par minute au maximum, copier 400 Go demande au moins 400 minutes, soit plus de six heures. Le journal prétend que la copie a duré 40 minutes.","indice":"Faites le calcul : combien de temps faut-il pour tout copier ?"}],"sakho":[{"titre":"Le local de Rouen","intro":"Sakho est accusé d'avoir fait expulser de force une association de son local, à Rouen. Il aurait donné l'ordre sur place, samedi matin.","pieces":["Plainte : l'association dit avoir été expulsée de son local, à Rouen, samedi à 9 h, sur ordre de Sakho.","Mairie de Rouen : un arrêté de fermeture du local, daté du jeudi précédent, n'a jamais été notifié à l'association.","Gardien : « J'ai entendu Sakho donner l'ordre de fermeture devant le local, à Rouen, samedi vers 9 h. »","Hôpital de Lille : Sakho a été admis samedi à 8 h 15 pour des examens et n'est sorti qu'à midi."],"vice":[2,3],"expl":"Le gardien situe Sakho devant le local, à Rouen, samedi vers 9 h, alors que l'hôpital de Lille le garde en examens de 8 h 15 à midi.","indice":"Regardez où est Sakho samedi à 9 h."},{"titre":"Le badge dans le coffre","intro":"Sakho est accusé d'avoir confisqué le badge de Mme Rey pour l'écarter du travail. La confiscation date de mercredi, à 9 h.","pieces":["Mme Rey : affirme avoir été empêchée de travailler le reste de la journée du mercredi.","Procès-verbal : Mme Rey a remis son badge à Sakho mercredi à 9 h ; Sakho l'a aussitôt rangé dans le coffre du service.","Mangane : atteste que le coffre était fermé à clé mercredi vers 14 h.","Coffre du service : seuls Sakho et Mangane en détiennent la clé ; chaque ouverture est consignée sur un registre papier.","Registre du coffre : mercredi, une seule ouverture, à 8 h 45 (Sakho) ; coffre fermé ensuite jusqu'au jeudi 8 h."],"vice":[1,4],"expl":"Le badge est censé avoir été rangé dans le coffre mercredi à 9 h, mais le registre n'y note qu'une ouverture à 8 h 45, avant la remise du badge, puis plus rien jusqu'au lendemain.","indice":"Le coffre a-t-il pu s'ouvrir après 9 h ?"},{"titre":"Le diagnostic anticipé","intro":"Sakho est accusé d'avoir utilisé l'état de santé de Mme Ba pour lui faire accepter un poste moins bien payé. Un courriel est produit.","pieces":["RH : le poste d'accueil a été ouvert à la mutation interne le 1er juin.","Mme Ba : a refusé le poste d'accueil le 12 juin, en disant ne pas comprendre l'offre.","Courriel : le 3 juin, Sakho écrit à Mme Ba : « Compte tenu de votre diagnostic, je vous propose le poste d'accueil. »","RH : Sakho avait compétence pour proposer des mutations internes dans son service.","Médecin : le diagnostic de Mme Ba a été posé lors de la consultation du 10 juin ; aucun examen antérieur.","Mangane : atteste avoir relu la proposition écrite de Sakho avant son envoi, sans y changer un mot."],"vice":[2,4],"expl":"Le courriel du 3 juin évoque un diagnostic qui n'a été posé que le 10 juin, sans examen antérieur. Sakho n'a pas pu s'y référer à cette date.","indice":"Qui pouvait connaître le diagnostic, et à quelle date ?"},{"titre":"L'ordre de service","intro":"Sakho est accusé d'avoir imposé à Mangane un week-end de travail par ordre écrit, sous menace de sanction. L'ordre n° 58 est daté du 3 mars.","pieces":["Ordre de service n° 58 : signé de Sakho et daté du 3 mars, il impose à Mangane le week-end des 8 et 9 mars.","Mangane : dit avoir été menacé d'un avertissement s'il refusait de travailler le week-end.","Directeur : Sakho n'a pas le droit d'imposer le travail du week-end sans accord écrit de la direction.","Agenda : Sakho tient la réunion hebdomadaire de son service chaque lundi à 9 h.","Registre des formulaires : les ordres de service n° 51 à 60 ont été imprimés et distribués du 10 au 14 mars.","Paie : aucune heure supplémentaire n'a été versée à Mangane en mars.","Directeur : la procédure d'ordre de service existe depuis deux ans dans le service.","Mangane : travaille sous les ordres directs de Sakho depuis janvier."],"vice":[0,4],"expl":"L'ordre n° 58 porte la date du 3 mars, mais les ordres n° 51 à 60 n'ont été imprimés et distribués que du 10 au 14 mars. Il a donc été daté après coup.","indice":"Rapprochez la date de l'ordre de son numéro."}],"wilson":[{"titre":"Le testament de Nantes","intro":"Wilson est accusé d'avoir poussé M. Arnaud à modifier son testament en sa faveur. L'accusation le situe chez M. Arnaud, à Nantes, dimanche.","pieces":["Voisine : « J'ai vu Wilson entrer chez M. Arnaud, à Nantes, dimanche à 15 h, et y rester deux heures. »","Notaire : M. Arnaud a signé un nouveau testament au bénéfice de Wilson le lundi suivant.","Médecin : M. Arnaud jouissait de toutes ses facultés lors de la signature du testament.","Programme : Wilson est intervenu à la conférence de Genève dimanche de 14 h à 16 h, devant une salle comble."],"vice":[0,3],"expl":"La voisine voit Wilson à Nantes de 15 h à 17 h dimanche, alors qu'il parle à une conférence de Genève de 14 h à 16 h le même jour.","indice":"Où est Wilson dimanche à 15 h ?"},{"titre":"La berline grise","intro":"Wilson est accusé d'avoir fait déposer un faux formulaire de remboursement à la mutuelle. Un employé décrit la voiture du déposant.","pieces":["Mutuelle : le faux formulaire réclame 1 850 € au nom d'un assuré inexistant, déposé le 8 avril.","Banque : le remboursement est viré sur un compte ouvert le 2 avril au nom d'un tiers.","Employé du guichet : le 8 avril vers 11 h, le déposant a quitté le parking dans la berline grise EK-418-LP.","Carte grise : la berline grise EK-418-LP appartient à Wilson depuis trois ans.","Garage Perrin : la berline EK-418-LP est en atelier, moteur déposé, du 3 au 14 avril, sans sortie."],"vice":[2,4],"expl":"Le déposant serait reparti le 8 avril dans la berline EK-418-LP, mais celle-ci est immobilisée au garage, moteur déposé, du 3 au 14 avril.","indice":"Cette voiture pouvait-elle rouler le 8 avril ?"},{"titre":"Le vote du jeudi","intro":"Wilson est accusé d'avoir fait basculer un vote du comité en influençant Mme Lamy. La motion a été adoptée de justesse jeudi.","pieces":["Statuts : les motions sont adoptées à la majorité simple des voix exprimées ; chaque membre dispose d'une seule voix.","Wilson : admet avoir parlé à Mme Lamy mercredi soir, mais nie toute pression.","Procès-verbal : motion adoptée jeudi par 5 voix pour et 4 contre, sans abstention ni vote blanc.","Mme Lamy : reconnaît avoir changé d'avis après un entretien avec Wilson mercredi soir.","Secrétaire : la séance a duré de 16 h à 17 h 15 ; le vote s'est fait à main levée.","Feuille de présence : les seuls présents au vote de jeudi étaient les huit membres du comité ; aucune procuration."],"vice":[2,5],"expl":"Le procès-verbal compte 5 + 4 = 9 voix, alors que huit personnes seulement étaient présentes, sans procuration, chacune ne disposant que d'une voix.","indice":"Additionnez les voix et comparez aux présents."},{"titre":"Le tableau de la semaine 24","intro":"Wilson est accusé d'avoir transmis à un journaliste des chiffres d'admissions truqués pour alarmer l'opinion. L'article est paru le 14 juin.","pieces":["Article : publié le 14 juin dans Le Courrier du Port, il annonce une forte hausse des admissions, d'après des sources internes.","Direction : seuls Wilson et deux analystes ont accès au tableau des admissions avant sa publication.","Statisticien : le tableau remis au journaliste ne porte aucune signature ni nom d'auteur.","Journaliste : « Wilson m'a remis le tableau en main propre le 12 juin ; il couvrait les admissions de la semaine 24. »","Wilson : reconnaît avoir rencontré le journaliste le 12 juin, au café de la gare, pour parler du budget.","Rédaction : l'article a été relu par le rédacteur en chef le 13 juin au soir.","Direction : les chiffres officiels de la semaine 23 ont été publiés le 9 juin, avec une hausse de 12 %.","Admissions : les chiffres de la semaine 24 (du 15 au 21 juin) n'ont été clôturés et saisis que le 22 juin."],"vice":[3,7],"expl":"Le journaliste dit avoir reçu le 12 juin un tableau couvrant la semaine 24, or cette semaine court du 15 au 21 juin et ses chiffres n'ont été saisis que le 22. Le tableau ne pouvait pas exister.","indice":"Quelle période couvre le tableau, et quand a-t-elle eu lieu ?"}],"ebony":[{"titre":"Deux endroits, une heure","intro":"Ebony est accusée d'avoir fait le guet lors du cambriolage de l'entrepôt Barlow, à Saint-Aubin. Elle affirme n'avoir rien à voir avec cette affaire.","pieces":["Rapport de police : cambriolage de l'entrepôt Barlow, à Saint-Aubin, vendredi vers 22 h ; un guetteur est resté dehors.","Témoin : le gardien de l'entrepôt dit que les deux cambrioleurs sont repartis avant 22 h 15.","Reçu : Ebony règle en personne l'addition du restaurant Le Delta, à Port-Neuf (60 km), vendredi à 22 h 05.","Caméra : Ebony identifiée devant l'entrepôt Barlow, à Saint-Aubin, vendredi à 22 h 05."],"vice":[2,3],"expl":"Ebony ne peut pas régler l'addition à Port-Neuf et apparaître devant l'entrepôt de Saint-Aubin, à 60 km, à la même minute (22 h 05).","indice":"Regardez l'heure exacte et la distance entre les deux lieux."},{"titre":"La camionnette bleue","intro":"Ebony est accusée d'avoir prêté sa camionnette pour la fuite après le vol de la bijouterie Calder.","pieces":["Rapport de police : la bijouterie Calder a été vidée dimanche vers 7 h 30 ; fuite à bord d'une camionnette bleue.","Facture : le garage Morel garde la camionnette bleue d'Ebony en réparation du jeudi au lundi inclus.","Témoin : le bijoutier a vu deux hommes cagoulés ; il ne décrit leur véhicule que par sa couleur.","Caméra : une camionnette bleue immatriculée au nom d'Ebony franchit le péage de Valmy dimanche à 7 h 40.","Relevé téléphonique : Ebony a appelé l'un des suspects samedi, pendant trois minutes."],"vice":[1,3],"expl":"La camionnette d'Ebony ne peut pas passer au péage dimanche : elle est immobilisée au garage Morel du jeudi au lundi. Les deux pièces placent le même véhicule en deux endroits.","indice":"Suivez la camionnette : où est-elle censée se trouver dimanche ?"},{"titre":"La réunion de police","intro":"Ebony est accusée d'avoir averti un complice d'une perquisition grâce à une fuite venue de la réunion de police du jour.","pieces":["Témoin : l'agent Lemaire dit avoir croisé Ebony au café à 16 h, sans lui parler de l'affaire.","Procès-verbal : la perquisition de l'entrepôt Orsay est décidée en réunion à huis clos, close à 15 h 20.","Rapport de police : perquisition menée à 21 h ; l'entrepôt était vide, hormis quelques caisses.","Caméra : un camion chargé quitte l'entrepôt Orsay à 15 h 30.","Témoin : Dorian affirme avoir quitté l'entrepôt avant 16 h, sur un simple message.","Relevé téléphonique : Ebony envoie à Dorian à 14 h 50 : « Vide l'entrepôt, la police passe ce soir. »"],"vice":[1,5],"expl":"Le message d'Ebony est parti à 14 h 50, avant que la perquisition soit décidée (15 h 20) : elle n'a pas pu l'apprendre par cette réunion.","indice":"Comparez ce qu'Ebony savait avec l'heure à laquelle la décision a été prise."},{"titre":"La navette de l'île d'Orme","intro":"Ebony est accusée d'avoir servi d'intermédiaire lors d'une remise de faux papiers sur l'île d'Orme, mercredi soir.","pieces":["Rapport de police : des faux papiers ont été remis mercredi à 21 h au phare de l'île d'Orme ; Ebony aurait servi d'intermédiaire.","Caméra : Ebony sort de son immeuble, à Port-Lys, mercredi à 16 h 50.","Témoin : le cafetier de l'île d'Orme jure avoir servi Ebony mercredi à 19 h 45.","Relevé bancaire : retrait de 60 € par Ebony à un distributeur de Port-Lys, mercredi à 17 h 30.","Registre du port : mercredi, seule traversée Port-Lys → île d'Orme : départ 18 h, durée 2 h 30, aucun bateau privé.","Témoin : le gardien du phare a reçu les papiers à 21 h, des mains d'une femme.","Rapport de police : la dernière navette retour quitte l'île à 23 h ; Ebony est rentrée à Port-Lys à 1 h 30.","Témoin : une voisine d'Ebony l'a vue rentrer chez elle jeudi vers 2 h."],"vice":[2,4],"expl":"Le seul bateau part à 18 h et met 2 h 30 : il arrive à 20 h 30. Le cafetier ne peut donc pas avoir servi Ebony sur l'île à 19 h 45.","indice":"Calculez l'heure d'arrivée de la seule navette."}],"franklin":[{"titre":"Une cellule, un parc","intro":"Franklin est accusé d'avoir vendu de la drogue au parc Lindell mardi soir. L'accusation s'appuie sur la déclaration d'un agent.","pieces":["Rapport de police : une vente de drogue a eu lieu au parc Lindell, mardi soir ; 200 g saisis sur l'acheteur.","Registre du poste de Westgate : Franklin est en cellule mardi de 19 h à 22 h, pour une amende impayée.","Témoin : l'agent Harlan jure avoir reconnu Franklin vendant au parc Lindell, mardi à 20 h.","Rapport de laboratoire : la poudre saisie est de la cocaïne, pure à 60 %."],"vice":[1,2],"expl":"Franklin ne peut pas être en cellule à Westgate de 19 h à 22 h et vendre au parc Lindell à 20 h. L'identification de l'agent Harlan est incompatible avec le registre.","indice":"Où se trouvait Franklin à 20 h ?"},{"titre":"La cargaison de la Cadillac","intro":"Franklin est accusé de trafic après la saisie d'une cargaison dans une voiture qu'il avait louée. La défense examine les pièces de la saisie.","pieces":["Rapport de police : 12 briques de cocaïne saisies lundi dans le coffre de la Cadillac verte, devant l'entrepôt Dunmore.","Contrat : la Cadillac verte a été louée par Franklin du vendredi au mardi, auprès de l'agence Starlight.","Témoin : le gardien de l'entrepôt Dunmore dit que la Cadillac verte était garée là depuis 16 h, lundi.","Procès-verbal de scellés : le scellé de la saisie Dunmore contient 9 briques ; aucune perte, aucun ajout.","Rapport de laboratoire : un échantillon prélevé sur le scellé est positif à la cocaïne."],"vice":[0,3],"expl":"Le rapport de saisie compte 12 briques, mais le scellé déposé n'en contient que 9, sans perte déclarée. Les deux chiffres ne peuvent pas décrire la même saisie.","indice":"Comptez ce qui a été saisi, puis ce qui a été déposé."},{"titre":"Les clés du garage","intro":"Franklin est accusé d'avoir stocké 40 kg de cocaïne dans le garage Dunmore avant la saisie de jeudi 15.","pieces":["Témoin : M. Pell, vendeur, dit avoir fermé le garage à clé mardi 13 à 18 h, gardant l'unique jeu de clés jusqu'à l'acte.","Rapport de police : 40 kg de cocaïne saisis dans le garage Dunmore, jeudi 15 à l'aube.","Registre de l'agence : Franklin signe la promesse de vente mardi 13 à 15 h ; l'acte définitif est prévu mercredi 14.","Rapport de laboratoire : la cocaïne saisie provient d'un seul et même lot.","Relevé téléphonique : Franklin appelle l'agence immobilière mercredi 14 à 9 h 05.","Témoin : un voisin a vu Franklin décharger des caisses à l'intérieur du garage Dunmore, mardi 13 vers 23 h."],"vice":[0,5],"expl":"Le vendeur avait fermé le garage mardi à 18 h et gardait seul les clés jusqu'à l'acte. Franklin n'a donc pas pu décharger des caisses à l'intérieur à 23 h.","indice":"Qui avait les clés mardi soir ?"},{"titre":"Le bordereau Hadley","intro":"Franklin est accusé d'avoir réceptionné 20 kg de cocaïne à l'entrepôt Hadley le 8 mars. Un bordereau de livraison signé est la pièce maîtresse.","pieces":["Rapport de police : 20 kg de cocaïne livrés à l'entrepôt Hadley le 8 mars ; un bordereau de livraison signé est saisi.","Registre de l'hôpital Saint-Luc : Franklin admis le 2 mars à 11 h, sorti le même jour à 15 h.","Caméra : Franklin pénètre dans l'entrepôt Hadley le 8 mars à 14 h 40.","Expertise : le bordereau est signé de la main gauche ; l'écriture est celle de Franklin.","Témoin : le chauffeur-livreur a remis le bordereau à un homme en costume sombre, dont il n'a pas vu le visage.","Tampon : le bordereau porte le cachet de l'entrepôt Hadley, daté du 8 mars à 14 h 50.","Dossier médical : fracture de l'avant-bras gauche de Franklin ; main et poignet gauches immobilisés dans un plâtre du 2 au 20 mars.","Relevé téléphonique : l'entrepôt Hadley a reçu un appel du numéro de Franklin le 7 mars."],"vice":[3,6],"expl":"La main gauche de Franklin est immobilisée dans un plâtre du 2 au 20 mars, ce qui exclut une signature de cette main le 8 mars. L'expertise contredit le dossier médical.","indice":"Regardez quel bras est immobilisé et quelle main a signé."}],"nahwajin":[{"titre":"Un vol à 18 h 55","intro":"Mme Na Hwa-jin est accusée d'avoir giflé M. Seo dans un parking de Séoul, vendredi soir. Elle dit être en voyage ce soir-là.","pieces":["Rapport de police : plainte de M. Seo pour une gifle reçue dans un parking de Séoul, vendredi vers 19 h.","Liste d'embarquement : Mme Na Hwa-jin est à bord du vol Séoul-Gimpo → Busan, décollage vendredi à 18 h 55.","Certificat médical : M. Seo présente une légère rougeur à la joue, sans gravité.","Témoin : M. Seo désigne Mme Na comme l'auteure et la situe dans le parking à 19 h."],"vice":[1,3],"expl":"À 19 h, Mme Na est dans un avion qui a décollé à 18 h 55 : elle ne peut pas se trouver dans un parking de Séoul au même moment.","indice":"Où est Mme Na à 19 h, selon chaque pièce ?"},{"titre":"L'escalier de service","intro":"Mme Na Hwa-jin est accusée d'avoir bousculé M. Seo dans l'escalier de service de l'hôtel Dalbit, jeudi soir.","pieces":["Rapport de police : M. Seo, bousculé dans l'escalier de service de l'hôtel Dalbit jeudi soir, a perdu ses lunettes.","Fiche d'identité : Mme Na Hwa-jin mesure 1,58 m et chausse du 37.","Témoin : M. Seo désigne Mme Na comme l'auteure de la bousculade.","Caméra : Mme Na entre à l'hôtel Dalbit jeudi à 21 h 40.","Expertise : l'unique agresseur a écrasé les lunettes tombées ; semelle de pointure 44 relevée sur la monture."],"vice":[1,4],"expl":"L'expertise relève la trace d'une semelle de pointure 44, alors que Mme Na chausse du 37. Il n'est pas cohérent qu'elle soit l'auteure de cette trace.","indice":"Regardez les mesures et les traces laissées."},{"titre":"Quarante-cinq minutes de cours","intro":"Mme Na Hwa-jin est accusée d'avoir giflé M. Seo pendant un cours du soir au club Taeyang, jeudi.","pieces":["Rapport de police : plainte de M. Seo pour une gifle reçue au club Taeyang, lors de son cours du soir de jeudi.","Caméra : Mme Na entre au club Taeyang jeudi à 18 h 20.","Registre des urgences : M. Seo est admis à l'hôpital Namsan jeudi à 19 h 05.","Témoin : la coach dit avoir vu Mme Na et M. Seo discuter dans le couloir, sans élever la voix.","Certificat médical : légère rougeur à la joue, constatée aux urgences, sans lésion.","Témoin : M. Seo situe la gifle 45 minutes après le début du cours de 18 h 30."],"vice":[2,5],"expl":"Le cours commence à 18 h 30 : 45 minutes plus tard, il est 19 h 15. Or M. Seo est déjà admis aux urgences à 19 h 05, donc la gifle ne peut pas avoir eu lieu à ce moment.","indice":"Faites un petit calcul avec l'heure de début du cours."},{"titre":"La vidéo du restaurant Maru","intro":"Mme Na Hwa-jin est accusée d'avoir frappé M. Yoon, serveur du restaurant Maru, le 3 mars au soir. Une vidéo est versée au dossier.","pieces":["Vidéo : séquence horodatée du 3 mars, 20 h 14 ; on y voit Mme Na lever le bras vers M. Yoon, en salle du Maru.","Rapport de police : le 3 mars au soir, M. Yoon déclare avoir été frappé au visage par Mme Na.","Reçu : Mme Na règle une addition au Maru le 3 mars à 20 h 31.","Témoin : la cuisinière du Maru a entendu une dispute vers 20 h, sans rien voir.","Certificat médical : léger hématome à la pommette de M. Yoon, constaté le 4 mars.","Rapport de police : la vidéo a été remise aux enquêteurs par le gérant le 12 mars.","Contrat : M. Yoon est serveur au Maru depuis le 15 février.","Facture : le système de vidéosurveillance du Maru, seul dispositif de l'établissement, a été posé le 10 mars."],"vice":[0,7],"expl":"La vidéo est datée du 3 mars, mais le seul système de vidéosurveillance du Maru n'a été posé que le 10 mars : la séquence ne peut pas venir de ce lieu à cette date.","indice":"Une image peut-elle exister avant la caméra ?"}]};
var enqCur = null;

function enqGet(id, lvl) { return (ENQ[id] && ENQ[id][lvl]) || null; }

function enqShuffle(d) {
  var n = d.pieces.length, ord = [], i, j, t, pos = [], out = { titre: d.titre, intro: d.intro, expl: d.expl, indice: d.indice, pieces: [], vice: [0, 0] };
  for (i = 0; i < n; i++) ord.push(i);
  for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
  for (i = 0; i < n; i++) { out.pieces.push(d.pieces[ord[i]]); pos[ord[i]] = i; }
  out.vice = [pos[d.vice[0]], pos[d.vice[1]]].sort(function(x, y) { return x - y; });
  return out;
}

function startEnquete(id) {
  var cl = CLIENTS.filter(function(c){ return c.id === id; })[0];
  if (!cl) return;
  me.clientId = cl.id; me.clientName = cl.name;
  if (!me.prog) me.prog = {};
  saveSession();
  var lvl = enqProg(id);
  if (lvl >= ENQ_LEVELS) { enqShowDone(cl); go('enquete'); return; }
  var d = enqGet(id, lvl);
  if (!d) { go('home'); return; }
  d = enqShuffle(d);
  enqCur = { cl: cl, lvl: lvl, d: d, sel: [], errs: 0, hint: false, over: false };
  var res = document.getElementById('enq-res'); if (res) res.style.display = 'none';
  document.getElementById('enq-client').innerHTML = '<b style="color:#14141F;font-size:15px;">' + vdEsc(cl.name) + '</b><br>' + vdEsc(cl.serie);
  document.getElementById('enq-av').innerHTML = avatarImg(cl.id, 44, 'border:2px solid #14141F;');
  document.getElementById('enq-title').textContent = d.titre;
  document.getElementById('enq-lvl').textContent = 'Niveau ' + (lvl + 1) + ' sur ' + ENQ_LEVELS;
  document.getElementById('enq-xp').style.width = Math.round(lvl / ENQ_LEVELS * 100 + 6) + '%';
  document.getElementById('enq-intro').innerHTML = '<span style="display:inline-block;padding:3px 10px;margin-bottom:8px;border-radius:999px;background:#FBE3E6;color:#B3202F;font-size:13px;font-weight:800;">Accusé de ' + vdEsc(String(cl.charge || '').toLowerCase()) + '</span><br>' + vdEsc(d.intro);
  var hb = document.getElementById('enq-hint'); hb.style.display = 'none'; hb.textContent = '';
  document.getElementById('enq-msg').textContent = '';
  enqPaintPieces(); enqPaintBtn(); enqPaintStars();
  go('enquete');
  var sc = document.getElementById('enq-scroll'); if (sc) sc.scrollTop = 0;
}

function enqStarCount() {
  if (!enqCur) return 3;
  return enqCur.errs === 0 && !enqCur.hint ? 3 : (enqCur.errs <= 2 ? 2 : 1);
}

function enqPaintStars() {
  var n = enqStarCount(), s = '', i;
  for (i = 0; i < 3; i++) s += '<span style="color:' + (i < n ? '#C2410C' : '#C9C9D6') + ';">★</span>';
  document.getElementById('enq-stars').innerHTML = s;
}

function enqPaintPieces() {
  var box = document.getElementById('enq-pieces');
  var h = '';
  enqCur.d.pieces.forEach(function(p, i) {
    var on = enqCur.sel.indexOf(i) > -1, str = String(p), k = str.indexOf(':'), src = k > 0 && k < 40 ? str.slice(0, k) : '', body = src ? str.slice(k + 1).replace(/^\s+/, '') : str;
    h += '<div id="enq-p' + i + '" class="ecard' + (on ? ' on' : '') + '" onclick="toggleEnq(' + i + ')">'
      + '<div class="et"><div class="el"><img src="' + IMGS['i-' + pieceIcon(p)] + '" width="16" height="16" alt="" style="flex:0 0 auto;"><span>' + (i + 1) + ' · ' + vdEsc(src || 'Pièce') + '</span></div>'
      + '<div class="ex">' + vdEsc(body) + '</div></div>'
      + '<div class="ec">' + (on ? '&#10003;' : '') + '</div></div>';
  });
  box.innerHTML = h;
  var c = document.getElementById('enq-count'); if (c) c.textContent = enqCur.sel.length + '/2';
}

function enqPaintBtn() {
  var b = document.getElementById('enq-go');
  var ok = enqCur && enqCur.sel.length === 2 && !enqCur.over;
  b.className = 'gbtn ' + (ok ? 'or' : 'off');
  b.style.pointerEvents = ok ? 'auto' : 'none';
  b.textContent = ok ? 'Soulever le vice !' : 'Choisis 2 pièces';
}

function toggleEnq(i) {
  if (!enqCur || enqCur.over) return;
  var k = enqCur.sel.indexOf(i);
  if (k > -1) enqCur.sel.splice(k, 1);
  else { if (enqCur.sel.length >= 2) enqCur.sel.shift(); enqCur.sel.push(i); }
  document.getElementById('enq-msg').textContent = '';
  enqPaintPieces(); enqPaintBtn();
}

function enqHint() {
  if (!enqCur || enqCur.over) return;
  var e = document.getElementById('enq-hint');
  e.style.display = 'block';
  e.textContent = '💡 ' + enqCur.d.indice;
  enqCur.hint = true;
  enqPaintStars();
}

function submitEnq() {
  if (!enqCur || enqCur.sel.length !== 2 || enqCur.over) return;
  var v = enqCur.d.vice, s = enqCur.sel.slice().sort(function(a, b) { return a - b; });
  if (s[0] === v[0] && s[1] === v[1]) { enqSolved(); return; }
  enqCur.errs++;
  document.getElementById('enq-msg').textContent = 'Raté : ces deux pièces ne se contredisent pas. Regarde encore !';
  enqCur.sel = [];
  enqPaintPieces(); enqPaintBtn(); enqPaintStars();
  if (enqCur.errs >= 2 && !enqCur.hint) enqHint();
  try { if (navigator.vibrate) navigator.vibrate(60); } catch(e) {}
}

function confetti(n) {
  try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch(e) {}
  var layer = document.getElementById('cf-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'cf-layer';
    layer.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:99999;';
    document.body.appendChild(layer);
  }
  var cols = ['#C2410C', '#6D28D9', '#15803D', '#D6246E', '#1B4A8C', '#E0A100'];
  var W = window.innerWidth || 390, H = window.innerHeight || 800, i;
  for (i = 0; i < n; i++) {
    (function() {
      var p = document.createElement('div');
      var w = 7 + Math.random() * 7, hh = 10 + Math.random() * 8;
      var x0 = Math.random() * W, dx = (Math.random() - 0.5) * 160, dur = 1.6 + Math.random() * 1.2;
      p.style.cssText = 'position:absolute;left:' + x0 + 'px;top:-24px;width:' + w + 'px;height:' + hh + 'px;border-radius:2px;background:' + cols[Math.floor(Math.random() * cols.length)] + ';opacity:1;transition:transform ' + dur + 's cubic-bezier(.2,.6,.4,1),opacity .4s ease ' + (dur - 0.4) + 's;';
      layer.appendChild(p);
      setTimeout(function() {
        p.style.transform = 'translate(' + dx + 'px,' + (H + 40) + 'px) rotate(' + Math.round(Math.random() * 900 - 450) + 'deg)';
        p.style.opacity = '0';
      }, 20 + Math.random() * 250);
      setTimeout(function() { if (p.parentNode) p.parentNode.removeChild(p); }, (dur + 0.9) * 1000);
    })();
  }
}

function profAchDone() {
  var o = {};
  profAchievements().forEach(function(a) { o[a.t] = a.v >= a.m; });
  return o;
}

function enqSolved() {
  enqCur.over = true;
  var achBefore = profAchDone();
  var stars = enqStarCount();
  var id = enqCur.cl.id, lvl = enqCur.lvl;
  if (!me.prog) me.prog = {};
  if ((me.prog[id] || 0) <= lvl) me.prog[id] = lvl + 1;
  me.wins = (me.wins || 0) + 1;
  me.duels = (me.duels || 0) + 1;
  if (enqCur.errs === 0) { me.streak = (me.streak || 0) + 1; if (me.streak > (me.bestStreak || 0)) me.bestStreak = me.streak; }
  else { me.streak = 0; }
  saveSession();
  if (window.db && me.email) { try { window.db.ref('users/' + myUid + '/prog').set(me.prog); } catch(e) {} }
  var last = me.prog[id] >= ENQ_LEVELS;
  var achAfter = profAchDone(), newAch = [];
  Object.keys(achAfter).forEach(function(k) { if (achAfter[k] && !achBefore[k]) newAch.push(k); });
  var cheer = last ? 'Félicitations !' : (stars === 3 ? 'Parfait !' : (stars === 2 ? 'Bien joué !' : 'Bravo !'));
  var sub = last ? vdEsc(enqCur.cl.name) + ' est acquitté. Quel parcours !' : (lvl === 0 ? 'Premier vice trouvé, ça commence fort.' : 'Tu passes au niveau ' + (lvl + 2) + '.');
  var achHtml = '';
  newAch.forEach(function(k) {
    achHtml += '<div style="display:flex;align-items:center;gap:10px;text-align:left;margin-bottom:10px;padding:12px 14px;background:#FFF1E6;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;border-radius:16px;"><span style="font-size:26px;">🏆</span><div><div style="font-size:12px;font-weight:900;letter-spacing:2px;color:#C2410C;">SUCCÈS DÉBLOQUÉ</div><div style="font-size:16px;font-weight:900;color:#14141F;">' + vdEsc(k) + '</div></div></div>';
  });
  confetti(last || newAch.length ? 150 : 70);
  try { if (navigator.vibrate) navigator.vibrate(last ? [60, 40, 60, 40, 120] : 40); } catch(e) {}
  var st = '';
  for (i = 0; i < 3; i++) st += '<span style="font-size:44px;color:' + (i < stars ? '#C2410C' : '#C9C9D6') + ';">★</span>';
  var v = enqCur.d.vice;
  var res = document.getElementById('enq-res');
  res.innerHTML = '<div style="max-width:380px;margin:auto;width:100%;padding:28px 20px;text-align:center;">'
    + avatarImg(enqCur.cl.id, 72, 'margin:0 auto 10px;border:2px solid #14141F;')
    + '<div style="font-size:34px;font-weight:900;color:#C2410C;line-height:1.1;">' + cheer + '</div>'
    + '<div style="font-size:15px;font-weight:700;color:#14141F;margin:4px 0 6px;">' + sub + '</div>'
    + '<div style="font-size:13px;font-weight:900;letter-spacing:3px;color:#15803D;">VICE DE PROCÉDURE TROUVÉ</div>'
    + '<div style="margin:6px 0 2px;">' + st + '</div>'
    + '<div style="font-size:24px;font-weight:900;color:#14141F;line-height:1.15;margin-bottom:14px;">Pièces ' + (v[0] + 1) + ' et ' + (v[1] + 1) + '</div>'
    + '<div style="text-align:left;font-size:14.5px;line-height:1.5;font-weight:600;color:#14141F;background:#FFFFFF;border:2px solid #14141F;box-shadow:0 4px 0 #14141F;border-radius:16px;padding:14px 16px;margin-bottom:18px;">' + vdEsc(enqCur.d.expl) + '</div>'
    + achHtml
    + '<div style="font-size:13px;font-weight:800;color:#3A3A4A;margin:6px 0 18px;">' + (last ? '' : 'Prochain dossier : un cran plus difficile.') + '</div>'
    + '<button class="gbtn or" onclick="enqNext()">' + (last ? 'Choisir un autre client' : 'Dossier suivant') + '</button>'
    + '<button class="gbtn wh" style="margin-top:12px;min-height:48px;" onclick="enqHome()">Accueil</button>'
    + '</div>';
  res.style.display = 'flex';
}

function enqNext() {
  var id = enqCur.cl.id;
  if (enqProg(id) >= ENQ_LEVELS) { buildClientSelect(); go('client-select'); return; }
  startEnquete(id);
}

function enqHome() { buildHome(); go('home'); }

function enqShowDone(cl) {
  enqCur = { cl: cl, over: true, sel: [], errs: 0, d: { pieces: [], vice: [0, 1] } };
  var res = document.getElementById('enq-res');
  res.innerHTML = '<div style="max-width:380px;margin:auto;width:100%;padding:28px 20px;text-align:center;">'
    + avatarImg(cl.id, 88, 'margin:0 auto 12px;border:2px solid #14141F;')
    + '<div style="font-size:13px;font-weight:900;letter-spacing:3px;color:#15803D;">AFFAIRE CLASSÉE</div>'
    + '<div style="font-size:26px;font-weight:900;color:#14141F;line-height:1.15;margin:10px 0;">' + vdEsc(cl.name) + ' est acquitté</div>'
    + '<div style="font-size:15px;font-weight:600;color:#3A3A4A;margin-bottom:22px;">Tu as trouvé les ' + ENQ_LEVELS + ' vices de procédure. Un autre client t\'attend.</div>'
    + '<button class="gbtn or" onclick="buildClientSelect();go(\'client-select\');">Choisir un autre client</button>'
    + '<button class="gbtn wh" style="margin-top:12px;min-height:48px;" onclick="enqHome()">Accueil</button></div>';
  res.style.display = 'flex';
}

// ======================
// FONCTION POUR DÉMARRER LE PREMIER DUEL
// ======================
function startFirstDuel() {
  var randomCaseKey = caseKeys[Math.floor(Math.random() * caseKeys.length)];
  curCase = randomCaseKey;
  var c = CASES[randomCaseKey];
  currentRoom = 'onboarding_' + Date.now().toString(36);
  myRole = 'defense';
  document.getElementById('dd-name').textContent = c.n;
  document.getElementById('dd-dos').textContent = c.dos || c.q;
  var _re = document.getElementById('dd-reproche'); if (_re) _re.textContent = c.re || c.q; var _pa = document.getElementById('dd-parties'); if (_pa) _pa.innerHTML = '<b>' + (c.acc || 'La partie plaignante') + '</b> <span style="color:#3A3A4A;font-weight:400;">accuse</span> <b>' + (c.def || '') + '</b>';
  document.getElementById('dd-series-tag').textContent = c.t;
  var cn = c.n.split(' vs ');
  document.getElementById('dd-role').textContent = 'DÉFENSE — Vous défendez ' + cn[1];
  document.getElementById('dd-role').style.color = '#15803D';
  go('duel-dossier');
  var tot = c.pt || 120, left = tot;
  clearInterval(prepI);
  uR('dd-ring', 1);
  document.getElementById('dd-timer').textContent = fT(left);
  prepI = setInterval(function() {
    left--;
    if (left <= 0) { clearInterval(prepI); goToSubmitOnboarding(); return; }
    document.getElementById('dd-timer').textContent = fT(left);
    uR('dd-ring', left / tot);
  }, 1000);
  setTimeout(function() {
    document.getElementById('dw-av-acc').textContent = 'B';
    document.getElementById('dw-av-acc').style.borderStyle = 'solid';
    document.getElementById('dw-av-acc').style.borderColor = '#C01B2D';
    document.getElementById('dw-av-acc').style.color = '#C01B2D';
    document.getElementById('dw-name-acc').textContent = "Avocat du barreau";
    document.getElementById('dw-status').textContent = 'Adversaire trouvé !';
    setTimeout(function() {
      if (window.db) {
        window.db.ref('rooms/' + currentRoom + '/arguments/accusation').set({
          text: c.ba || "Argument par défaut de l'accusation.", uid: 'bot', name: "Avocat du barreau", ts: Date.now()
        });
      }
    }, 2000);
  }, 5000);
}

function goToSubmitOnboarding() {
  clearInterval(prepI);
  var c = CASES[curCase];
  document.getElementById('ds-arg').value = '';
  document.getElementById('ds-count').textContent = '0 caractères';
  var cn = c.n.split(' vs ');
  document.getElementById('ds-role2').textContent = 'DÉFENSE — Vous défendez ' + cn[1];
  document.getElementById('ds-role2').style.color = '#15803D';
  document.getElementById('ds-case-name').textContent = c.n;
  document.getElementById('ds-opp-status').style.display = 'none';
  go('duel-submit');
  renderArgPicker();
  var tot = c.wt || 240, left = tot;
  clearInterval(prepI);
  uR('ds-ring', 1);
  dsTick(99);
  document.getElementById('ds-timer').textContent = fT(left);
  prepI = setInterval(function() {
    left--;
    if (left <= 0) { clearInterval(prepI); submitOnboarding(); return; }
    document.getElementById('ds-timer').textContent = fT(left);
    dsTick(left);
    uR('ds-ring', left / tot);
  }, 1000);
}

function submitOnboarding() {
  clearInterval(prepI);
  var t = cleanMsg(document.getElementById('ds-arg').value.trim() || '(vide)');
  me.duels = 1;
  saveSession();
  document.getElementById('dv-name').textContent = CASES[curCase].n;
  document.getElementById('dv-def-arg').textContent = t;
  document.getElementById('dv-def-name').textContent = me.name || 'Vous';
  document.getElementById('dv-acc-arg').textContent = CASES[curCase].ba;
  document.getElementById('dv-acc-name').textContent = "Avocat du barreau";
  go('duel-vote');
  updateDuelVoteActions();
  listenVerdictGauge();
  if(typeof showGuestBanner==='function') showGuestBanner();
  if (window.db) {
    window.db.ref('rooms/' + currentRoom + '/arguments/defense').set({ text: t, uid: myUid, name: me.name || '', ts: Date.now() });
  }
}

function buildSeriesGrid() {
  var g = document.getElementById('series-grid');
  if (!g) return;
  g.innerHTML = '';
  allSeries.forEach(function(s) {
    var c = document.createElement('div');
    c.className = 'series-chip';
    c.textContent = s;
    c.onclick = function() { c.classList.toggle('sel'); };
    g.appendChild(c);
  });
}

function finishSeriesSelect() {
  var sel = [];
  document.querySelectorAll('.series-chip.sel').forEach(function(c) { sel.push(c.textContent); });
  if (sel.length < 3) { alert('Choisissez au moins 3 séries'); return; }
  me.favSeries = sel;
  saveSession();
  buildClientSelect();
  go('client-select');
}

// ======================
// CLIENT SELECT
// ======================
function mixHex(hex, t) {
  var h = hex.replace('#', ''), o = '#', i, v;
  for (i = 0; i < 3; i++) {
    v = parseInt(h.substr(i * 2, 2), 16);
    v = Math.round(v + (255 - v) * t);
    o += (v < 16 ? '0' : '') + v.toString(16);
  }
  return o;
}

function buildClientSelect() {
  var wrap = document.getElementById('client-cards');
  if (!wrap) return;
  wrap.innerHTML = '';
  var fav = me.favSeries || [];
  var sorted = CLIENTS.slice();
  if (fav.length > 0) {
    sorted.sort(function(a, b) {
      var am = fav.indexOf(a.serie) > -1 ? 0 : 1;
      var bm = fav.indexOf(b.serie) > -1 ? 0 : 1;
      return am - bm;
    });
  }
  sorted.forEach(function(cl) {
    var card = document.createElement('div');
    card.className = 'client-card';
    card.style.borderColor = mixHex(cl.c2, 0.5);
    card.id = 'clc-' + cl.id;
    card.onclick = function() { pickClient(cl.id); };
    card.innerHTML =
      '<div class="client-blk" style="background:' + mixHex(cl.c2, 0.86) + ';border-left:10px solid ' + mixHex(cl.c2, 0.1) + ';">' +
        '<div class="client-chk" id="clchk-' + cl.id + '"><svg class="client-chk-svg" width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
        avatarImg(cl.id, 56, 'position:absolute;right:16px;bottom:16px;') + '<div class="client-pre">Défendre</div>' +
        '<div class="client-nm">' + cl.name + '</div>' +
        '<div class="client-sr">' + cl.serie + ' · ' + enqProg(cl.id) + '/' + ENQ_LEVELS + ' dossiers résolus</div>' +
        '<div style="margin-top:11px;display:inline-flex;align-items:center;gap:7px;">' +
          '<span style="font-size:11px;font-weight:800;letter-spacing:1.2px;color:#3A3A4A;">ACCUSÉ DE</span>' +
          '<span style="padding:4px 11px;border-radius:999px;background:#FFFFFF;border:1px solid #DADAE3;font-size:13px;font-weight:800;color:#C01B2D;">' + (cl.charge || '—') + '</span>' +
        '</div>' +
      '</div>';
    wrap.appendChild(card);
  });
}

function pickClient(id) {
  CLIENTS.forEach(function(c) { var e = document.getElementById('clc-' + c.id); if (e) e.classList.remove('sel'); });
  selectedClient = id;
  var el = document.getElementById('clc-' + id);
  if (el) el.classList.add('sel');
  var cl = CLIENTS.filter(function(c) { return c.id === id; })[0];
  var btn = document.getElementById('client-confirm-btn');
  if (btn && cl) { btn.style.opacity = '1'; btn.style.pointerEvents = 'all'; btn.textContent = 'Devenir avocat de ' + cl.name; }
}

function confirmClient() {
  if (!selectedClient) return;
  var cl = CLIENTS.filter(function(c) { return c.id === selectedClient; })[0];
  if (!cl) return;
  me.clientId = cl.id;
  me.clientName = cl.name;
  me.clients = [cl.id];
  me.onboarded = true;
  saveSession();
  if (window.db && me.email) {
    window.db.ref('users/' + myUid + '/clientId').set(cl.id);
    window.db.ref('users/' + myUid + '/clientName').set(cl.name);
  }
  buildProfile();
  buildHome();
  if (typeof startPresence === 'function') startPresence();
  startEnquete(cl.id);
}

// Affaire suivante (chaînage compte : fin d'affaire -> suivante)
function nextCase() {
  var keys = caseKeys.slice();
  var i = keys.indexOf(curCase);
  var nk = keys[(i + 1) % keys.length];
  if (nk === curCase && keys.length > 1) nk = keys[(i + 2) % keys.length];
  clearInterval(prepI); clearTimeout(botTimer); clearInterval(judgeI);
  currentRoom = null; myRole = '';
  joinDuelAs(nk, 'defense');
}

// Boutons de fin d'affaire (verdict) selon invité / compte
function updateDuelVoteActions() {
  var nextBtn = document.getElementById('dv-next');
  var acctBtn = document.getElementById('dv-account');
  if (nextBtn) nextBtn.style.display = 'block';
  if (acctBtn) acctBtn.style.display = 'none';
}

function leaveDuel() {
  clearInterval(prepI);
  clearTimeout(botTimer);
  clearInterval(judgeI);
  if (typeof ldTimer !== 'undefined' && ldTimer) { clearInterval(ldTimer); ldTimer = null; }
  if (window._ldRef) { try { window._ldRef.off(); } catch(e){} window._ldRef = null; }
  if (window._ldVotesRef) { try { window._ldVotesRef.off(); } catch(e){} window._ldVotesRef = null; }
  if (typeof hideLiveVerdict === 'function') hideLiveVerdict();
  if (window._vgRef) { try { window._vgRef.off(); } catch(e){} window._vgRef = null; }
  var wasSpectator = (myRole === 'spectator');
  if (window.db && currentRoom && !wasSpectator) { try { window.db.ref('live-duels/' + currentRoom).remove(); } catch(e){} }
  currentRoom = null;
  curCase = '';
  myRole = '';
  _myVote = null; window._specVotes = null;
  if (wasSpectator) { go('verdicts'); loadPublicDuels(); if (typeof loadLiveDuels === 'function') loadLiveDuels(); return; }
  if (!me.onboarded) { buildClientSelect(); go('client-select'); return; }
  buildHome(); go('home');
}

function joinDuelAs(id, role) { myRole = role; joinDuel(id); }

// ===== Inviter un ami : partage du lien de la salle =====
function shareRoom() {
  var room = currentRoom, cs = curCase;
  if (!room || !cs) { alert("Le duel n'est pas encore prêt — patiente une seconde."); return; }
  var base = window.location.origin + window.location.pathname;
  var url = base + '?room=' + encodeURIComponent(room) + '&case=' + encodeURIComponent(cs);
  var cName = (CASES[cs] && CASES[cs].n) ? CASES[cs].n : '';
  var txt = "Affronte-moi en duel sur D'brief" + (cName ? ' \u2014 ' + cName : '') + ' !';
  if (navigator.share) {
    navigator.share({ title: "D'brief", text: txt, url: url }).catch(function(){});
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(function(){ alert('Lien copié ! Envoie-le à ton adversaire.'); }, function(){ window.prompt('Copie ce lien et envoie-le :', url); });
  } else {
    window.prompt('Copie ce lien et envoie-le :', url);
  }
}

// ===== Rejoindre une salle via le lien (?room=...&case=...) =====
function handleUrlRoom() {
  var qs = new URLSearchParams(window.location.search);
  var room = qs.get('room');
  var cs = qs.get('case');
  if (!room || !window.db) { go('home'); return; }
  currentRoom = room;
  window.db.ref('rooms/' + room).once('value', function(snap) {
    var rm = snap.val() || {};
    if (!cs) cs = rm.caseId || '';
    if (!cs || !CASES[cs]) { alert("Ce duel n'est plus disponible."); currentRoom = null; go('home'); return; }
    curCase = cs;
    var roles = rm.roles || {};
    var myR = roles.defense ? (roles.accusation ? null : 'accusation') : 'defense';
    if (!myR) { alert('Ce duel est déjà complet.'); currentRoom = null; go('home'); return; }
    myRole = myR;
    var c = CASES[cs];
    document.getElementById('dw-series').textContent = c.t.toUpperCase();
    document.getElementById('dw-name').textContent = c.n;
    document.getElementById('dw-q').textContent = c.q;
    document.getElementById('dw-av-def').textContent = '?';
    document.getElementById('dw-av-acc').textContent = '?';
    document.getElementById('dw-name-def').textContent = 'En attente\u2026';
    document.getElementById('dw-name-acc').textContent = 'En attente\u2026';
    document.getElementById('dw-status').textContent = 'Connexion au duel\u2026';
    document.getElementById('dw-myrole').style.display = 'none';
    go('duel-wait');
    window.db.ref('rooms/' + room + '/roles/' + myR).set({ uid: myUid, name: me.name || '' });
    window.db.ref('rooms/' + room + '/caseId').set(cs);
    if (myR === 'defense') { updateVs(); } else { updateVsAcc(); }
    window.db.ref('matchmaking/' + cs).remove();
    window.db.ref('rooms/' + room + '/roles').on('value', function(snap2) {
      var r = snap2.val() || {};
      if (r.defense) {
        document.getElementById('dw-av-def').textContent = (r.defense.name || '?').substring(0, 2).toUpperCase();
        document.getElementById('dw-av-def').style.borderStyle = 'solid';
        document.getElementById('dw-name-def').textContent = r.defense.name || '';
      }
      if (r.accusation) {
        var ae = document.getElementById('dw-av-acc');
        ae.textContent = (r.accusation.name || '?').substring(0, 2).toUpperCase();
        ae.style.borderStyle = 'solid'; ae.style.borderColor = '#C01B2D'; ae.style.color = '#C01B2D';
        document.getElementById('dw-name-acc').textContent = r.accusation.name || '';
      }
      document.getElementById('dw-count').textContent = ((r.defense ? 1 : 0) + (r.accusation ? 1 : 0)) + ' personne(s)';
      if (r.defense && r.accusation) {
        document.getElementById('dw-status').textContent = 'Adversaire trouvé, c\'est parti !';
        setTimeout(startDuel, 600);
      }
    });
  });
}

// ===== Jauge de verdict en direct (style démo) =====
function listenVerdictGauge() {
  if (!window.db || !currentRoom) return;
  if (window._vgRef) { try { window._vgRef.off(); } catch(e){} }
  window._vgRef = window.db.ref('public-duels/' + currentRoom + '/votes');
  window._vgRef.on('value', function(s) {
    var v = s.val() || {}, ks = Object.keys(v), def = 0, acc = 0;
    for (var i = 0; i < ks.length; i++) { if (v[ks[i]] && v[ks[i]].side === 'defense') def++; else acc++; }
    var tot = def + acc, pct = tot ? Math.round(def / tot * 100) : 50;
    var fill = document.getElementById('dvg-fill'); if (fill) fill.style.width = pct + '%';
    var dd = document.getElementById('dvg-d'); if (dd) dd.textContent = pct + '%';
    var da = document.getElementById('dvg-a'); if (da) da.textContent = (100 - pct) + '%';
    var info = document.getElementById('dv-vote-info'); if (info) info.textContent = tot + ' vote' + (tot > 1 ? 's' : '');
  });
}

function joinDuel(id) {
  curCase = id;
  var c = CASES[id];
  if (!c) return;
  var chosenRole = myRole || 'defense';


  if (c.jm) {
    var judgedKey = 'judged_' + id;
    var judged = localStorage.getItem(judgedKey);
    if (judged) { alert('Vous avez déjà rendu votre verdict sur cette affaire.'); return; }
    go('judge-mode');
    document.getElementById('jm-name').textContent = c.n;
    document.getElementById('jm-question').textContent = c.q;
    document.getElementById('jm-def').textContent = c.bd || "Argument de la défense...";
    document.getElementById('jm-acc').textContent = c.ba || "Argument de l'accusation...";
    document.getElementById('jm-motiv').value = '';
    document.getElementById('jm-count').textContent = '0/600';
    var jTot = 600, jLeft = jTot;
    clearInterval(judgeI);
    uR('jm-ring', 1);
    document.getElementById('jm-timer').textContent = fT(jLeft);
    judgeI = setInterval(function() {
      jLeft--;
      if (jLeft <= 0) { clearInterval(judgeI); if (!judgeChoice) judgeChoice = 'COUPABLE'; judgeDecision(); return; }
      document.getElementById('jm-timer').textContent = fT(jLeft);
      uR('jm-ring', jLeft / jTot);
    }, 1000);
    return;
  }

  currentRoom = null;
  document.getElementById('ds-arg').value = '';
  document.getElementById('ds-count').textContent = '0 caractères';
  document.getElementById('ds-opp-status').style.display = 'none';
  document.getElementById('dw-series').textContent = c.t.toUpperCase();
  document.getElementById('dw-name').textContent = c.n;
  document.getElementById('dw-q').textContent = c.q;
  document.getElementById('dw-av-def').textContent = '?';
  document.getElementById('dw-av-def').style.borderStyle = 'dashed';
  document.getElementById('dw-av-acc').textContent = '?';
  document.getElementById('dw-av-acc').style.borderStyle = 'dashed';
  document.getElementById('dw-av-acc').style.borderColor = '#DADAE3';
  document.getElementById('dw-av-acc').style.color = '#4A4A5A';
  document.getElementById('dw-name-def').textContent = 'En attente…';
  document.getElementById('dw-name-acc').textContent = 'En attente…';
  document.getElementById('dw-status').textContent = "Recherche d'un adversaire…";
  document.getElementById('dw-myrole').style.display = 'none';
  var _dwMy = document.getElementById('dw-myrole');
  _dwMy.textContent = chosenRole === 'defense' ? 'Tu défends' : 'Tu accuses';
  _dwMy.style.color = chosenRole === 'defense' ? '#15803D' : '#C01B2D';
  _dwMy.style.display = 'block';
  go('duel-wait');
  clearInterval(prepI);
  var _dwT = 0;
  prepI = setInterval(function() {
    _dwT++;
    var st = document.getElementById('dw-status');
    if (st && st.textContent.indexOf('Adversaire trouv') !== 0) st.textContent = _dwT < 6 ? "Recherche d'un adversaire\u2026 " + _dwT + ' s' : 'Un avocat te rejoint\u2026';
  }, 1000);

  if (!window.db) return;

  window.db.ref('matchmaking/' + id).once('value', function(snap) {
    var mk = snap.val();
    if (mk && mk.uid !== myUid && mk.status === 'waiting' && mk.role !== chosenRole) {
      currentRoom = mk.roomId;
      myRole = chosenRole;
      window.db.ref('rooms/' + currentRoom + '/roles/' + chosenRole).set({ uid: myUid, name: me.name || '' });
      window.db.ref('matchmaking/' + id).remove();
      if (chosenRole === 'defense') { updateVs(); } else { updateVsAcc(); }
    } else {
      currentRoom = id + '_' + Date.now().toString(36);
      myRole = chosenRole;
      window.db.ref('rooms/' + currentRoom + '/roles/' + chosenRole).set({ uid: myUid, name: me.name || '' });
      window.db.ref('rooms/' + currentRoom + '/caseId').set(id);
      window.db.ref('matchmaking/' + id).set({ uid: myUid, roomId: currentRoom, role: chosenRole, status: 'waiting', ts: Date.now() });
      if (chosenRole === 'defense') { updateVs(); } else { updateVsAcc(); }
      clearTimeout(botTimer);
      botTimer = setTimeout(function() {
        var oppRole2 = chosenRole === 'defense' ? 'accusation' : 'defense';
        window.db.ref('rooms/' + currentRoom + '/roles/' + oppRole2).once('value', function(s) {
          if (!s.val()) {
            window.db.ref('matchmaking/' + id).remove();
            window.db.ref('rooms/' + currentRoom + '/roles/' + oppRole2).set({ uid: 'bot', name: "Avocat du barreau" });
            setTimeout(function() {
              var c2 = CASES[curCase];
              var botArg = chosenRole === 'defense' ? c2.ba : c2.bd;
              window.db.ref('rooms/' + currentRoom + '/arguments/' + oppRole2).set({ text: botArg, uid: 'bot', name: "Avocat du barreau", ts: Date.now() });
            }, 3000);
          }
        });
      }, 6000);
    }

    window.db.ref('rooms/' + currentRoom + '/roles').on('value', function(snap2) {
      var r = snap2.val() || {};
      if (r.defense) {
        document.getElementById('dw-av-def').textContent = (r.defense.name || '?').substring(0, 2).toUpperCase();
        document.getElementById('dw-av-def').style.borderStyle = 'solid';
        document.getElementById('dw-name-def').textContent = r.defense.name || '';
      }
      if (r.accusation) {
        document.getElementById('dw-av-acc').textContent = (r.accusation.name || '?').substring(0, 2).toUpperCase();
        document.getElementById('dw-av-acc').style.borderStyle = 'solid';
        document.getElementById('dw-av-acc').style.borderColor = '#C01B2D';
        document.getElementById('dw-av-acc').style.color = '#C01B2D';
        document.getElementById('dw-name-acc').textContent = r.accusation.name || '';
      }
      document.getElementById('dw-count').textContent = ((r.defense ? 1 : 0) + (r.accusation ? 1 : 0)) + ' personne(s)';
      if (r.defense && r.accusation) {
        clearTimeout(botTimer);
        window.db.ref('matchmaking/' + curCase).remove();
        document.getElementById('dw-status').textContent = 'Adversaire trouvé, c\'est parti !';
        setTimeout(startDuel, 700);
      }
    });
  });
}

function updateVs() {
  document.getElementById('dw-av-def').textContent = (me.name || '?').substring(0, 2).toUpperCase();
  document.getElementById('dw-av-def').style.borderStyle = 'solid';
  document.getElementById('dw-name-def').textContent = me.name;
  document.getElementById('dw-myrole').textContent = 'Vous êtes la DÉFENSE';
  document.getElementById('dw-myrole').style.display = 'block';
  document.getElementById('dw-myrole').style.color = '#15803D';
}

function updateVsAcc() {
  document.getElementById('dw-av-acc').textContent = (me.name || '?').substring(0, 2).toUpperCase();
  document.getElementById('dw-av-acc').style.borderStyle = 'solid';
  document.getElementById('dw-av-acc').style.borderColor = '#C01B2D';
  document.getElementById('dw-av-acc').style.color = '#C01B2D';
  document.getElementById('dw-name-acc').textContent = me.name;
  document.getElementById('dw-myrole').textContent = "Vous êtes l'ACCUSATION";
  document.getElementById('dw-myrole').style.display = 'block';
  document.getElementById('dw-myrole').style.color = '#C01B2D';
}

function startDuel() {
  var c = CASES[curCase];
  if (!c) return;
  if (window.db && currentRoom) {
    window.db.ref('rooms/' + currentRoom + '/roles').once('value', function(s){
      var r = s.val() || {};
      window.db.ref('live-duels/' + currentRoom).set({
        caseId: curCase, caseName: c.n, caseType: c.t,
        defName: (r.defense && r.defense.name) || 'Défense',
        accName: (r.accusation && r.accusation.name) || 'Accusation',
        startedAt: Date.now()
      });
    });
  }
  document.getElementById('dd-name').textContent = c.n;
  document.getElementById('dd-dos').textContent = c.dos || c.q;
  var _re = document.getElementById('dd-reproche'); if (_re) _re.textContent = c.re || c.q; var _pa = document.getElementById('dd-parties'); if (_pa) _pa.innerHTML = '<b>' + (c.acc || 'La partie plaignante') + '</b> <span style="color:#3A3A4A;font-weight:400;">accuse</span> <b>' + (c.def || '') + '</b>';
  document.getElementById('dd-series-tag').textContent = c.t;
  var cn = c.n.split(' vs ');
  document.getElementById('dd-role').textContent = myRole === 'defense' ? 'DÉFENSE — Vous défendez ' + cn[0] : 'ACCUSATION — Vous accusez ' + cn[0];
  document.getElementById('dd-role').style.color = myRole === 'defense' ? '#15803D' : '#C01B2D';
  go('duel-dossier');
  var tot = 20, left = tot;
  clearInterval(prepI);
  uR('dd-ring', 1);
  document.getElementById('dd-timer').textContent = fT(left);
  prepI = setInterval(function() {
    left--;
    if (left <= 0) { clearInterval(prepI); startLiveDuel(); return; }
    document.getElementById('dd-timer').textContent = fT(left);
    uR('dd-ring', left / tot);
  }, 1000);
}

var DA_E="#ff4e8a", DA_L="#5b8def", DA_A="#ff7a2e", DA_T="#a24bfa";
var DUEL_ARGS = {
  ghost_power:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Tout ce qu'il a bâti, il l'a bâti pour offrir aux siens la vie propre qu'on lui refusait. Le condamner, c'est condamner un homme d'avoir voulu sortir sa famille de la rue."},{lab:"La logique",c:DA_L,prev:"Pas un ordre signé, pas une arme à sa main. Vous le jugez sur ce qu'il représente, jamais sur ce qu'on peut prouver."},{lab:"La comparaison",c:DA_T,prev:"Montrez-moi, dans ce milieu, un seul homme aux mains plus propres. Vous n'en trouverez pas — et pourtant lui seul est au banc."}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Comptez les corps autour de lui : un associé, une amie, presque sa propre femme. Chaque mort porte sa signature, toutes au nom du même trône."},{lab:"Le retournement",c:DA_T,prev:"Sa famille ? Il a fait de son propre fils un meurtrier. On ne protège pas les siens en les jetant dans le sang."},{lab:"La péroraison",c:DA_A,prev:"Tuer pour garder son empire, ce n'est pas aimer. C'est régner. Et un roi qui sacrifie ses sujets n'a jamais aimé personne."}]},
  walter1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Un homme condamné par le cancer, qui ne voulait qu'une chose : ne pas laisser les siens sans rien. La peur de mourir fait basculer même les justes."},{lab:"La comparaison",c:DA_T,prev:"La dose était calculée pour que l'enfant survive. Un monstre n'aurait jamais compté les milligrammes."},{lab:"Le doute",c:DA_L,prev:"Vous voyez Heisenberg. Moi je vous montre un prof de chimie humilié, terrifié, qui n'a jamais rien voulu de tout cela au départ."}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Il a empoisonné un enfant de huit ans, puis regardé Jesse s'effondrer en sachant qu'il en était la cause. Aucune famille ne justifie cela."},{lab:"Le retournement",c:DA_T,prev:"Il l'a avoué lui-même, à la fin : il l'a fait parce qu'il aimait ça. La famille n'était qu'un alibi qu'il se racontait."},{lab:"L'attaque",c:DA_A,prev:"Il a regardé Jane mourir sans lever le petit doigt. Voilà l'homme qu'on nous demande d'excuser."}]},
  lupin1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Son père est mort en prison pour un vol qu'il n'avait pas commis. Assane ne fait que rendre à un innocent l'honneur que la justice lui a volé."},{lab:"La logique",c:DA_L,prev:"Pas une goutte de sang en toute une vie. Son seul crime, c'est d'être plus malin que ceux qui l'ont brisé."},{lab:"La comparaison",c:DA_T,prev:"Quand la justice protège le puissant et enterre le faible, qui blâmer celui qui rétablit l'équilibre à sa façon ?"}],acc:[{lab:"La logique",c:DA_L,reco:true,prev:"La douleur n'a jamais effacé un délit. Aussi belle soit l'histoire, un voleur reste un voleur devant la loi."},{lab:"L'attaque",c:DA_A,prev:"Sa vengeance, il l'a payée avec la sécurité de sa femme et de son fils. Les vrais innocents de cette affaire, ce sont eux."},{lab:"Le juré",c:DA_T,prev:"S'il suffit d'avoir souffert pour se placer au-dessus des lois, alors plus aucune loi ne tient. Où s'arrête-t-on ?"}]},
  topboy1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"La rue l'a élevé sans rien lui offrir qu'un seul code : tu obéis ou tu meurs. On ne juge pas un homme aux règles d'un monde qu'on ne lui a pas laissé choisir."},{lab:"La logique",c:DA_L,prev:"L'ordre venait d'au-dessus de lui. Refuser, c'était sa propre mort — et celle de bien d'autres."},{lab:"La comparaison",c:DA_T,prev:"Combien, nés dans ce béton, auraient survécu les mains pures ? Lui au moins n'a jamais menti sur ce qu'il était."}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Il a regardé Jamie dans les yeux — un homme qui essayait juste de sauver ses frères — et il a tiré. Aaron n'a plus de frère à cause de ce code."},{lab:"La logique",c:DA_T,prev:"Le code de la rue n'est pas une loi. C'est l'excuse que se donnent ceux qui ont choisi de tuer."},{lab:"L'attaque",c:DA_A,prev:"Il a le choix. Il l'a toujours eu. Et chaque fois, il choisit la gâchette."}]},
  tommy1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Il a sorti les Shelby de la boue et les a hissés là où personne ne les croyait capables d'aller. Ce sang, c'était le prix d'une famille qui ne manquerait plus jamais."},{lab:"La logique",c:DA_L,prev:"Un survivant des tranchées joue les cartes qu'on lui a données. Reprochez la guerre à ceux qui l'ont déclenchée, pas à celui qui en est revenu."},{lab:"La comparaison",c:DA_T,prev:"Quel chef, à cette époque, dans ce monde, a gardé les mains propres ? Aucun. Lui au moins savait pourquoi il se battait."}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Il a vu Arthur se noyer dans la drogue et la violence, et il a continué à lui confier les sales besognes — parce qu'Arthur était utile."},{lab:"L'attaque",c:DA_A,prev:"Chaque Shelby saigne pour SES guerres, SES ambitions. Une famille n'est pas un champ de bataille où l'on jette les siens."},{lab:"La péroraison",c:DA_T,prev:"Élever les siens, ce n'est pas les broyer un à un pour garder son trône. Cela porte un nom : la tyrannie."}]},
  snowfall1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Un gamin brillant à qui l'Amérique avait fermé toutes les portes. Il a saisi la seule ouverture qu'on lui laissait — celle qu'on avait déposée dans son quartier."},{lab:"La logique",c:DA_L,prev:"Le crack n'est pas venu de lui, mais de forces immenses qui le dépassaient. S'il avait refusé, un autre aurait vendu à sa place."},{lab:"Le doute",c:DA_T,prev:"Il n'a jamais haï South Central. Il a voulu en sortir, et en sortir les siens. Est-ce vraiment cela, trahir ?"}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Il savait, mieux que quiconque, ce que le crack ferait aux familles de ses voisins. Il l'a vendu quand même, et s'est enrichi sur leurs ruines."},{lab:"La logique",c:DA_T,prev:"Il avait l'intelligence de réussir cent autres façons. Il a choisi celle qui détruisait les siens."},{lab:"La péroraison",c:DA_A,prev:"Bâtir son empire sur les cendres de son propre quartier, ce n'est pas survivre. C'est trahir tout ce qui vous a fait."}]},
  valide1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Sorti de la galère à la force du poignet, il s'est juré de ne jamais y retomber. Dans ce milieu, la moindre faiblesse et tu disparais."},{lab:"La logique",c:DA_L,prev:"Personne ne reste au sommet du rap par sentimentalisme. Il a fait ce que le jeu exige de quiconque veut y survivre."},{lab:"La comparaison",c:DA_T,prev:"Qui, arrivé tout en haut après être parti de rien, n'a jamais dû couper un lien pour ne pas tomber ?"}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"William l'a fait. Il l'a lancé, cru, porté. Et Apash l'a renié dès que sa lumière a commencé à gêner la sienne."},{lab:"La logique",c:DA_T,prev:"La gloire n'a jamais justifié la trahison. Un homme qui vend celui qui l'a fait peut vendre n'importe qui."},{lab:"La péroraison",c:DA_A,prev:"Ce n'est pas le milieu qui l'a changé. C'est lui qui a choisi son ego avant sa parole."}]},
  annalise1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Elle leur a offert ce qu'aucune fac ne donnera jamais : la vérité crue du droit, et sa protection, encore et encore, au péril de sa propre vie."},{lab:"La logique",c:DA_L,prev:"Ce sont eux qui ont agi, eux qui ont franchi la ligne. Elle n'a fait que tenter de limiter le désastre qu'ils avaient déclenché."},{lab:"Le doute",c:DA_T,prev:"Une femme brisée, qui sombre, et qui se relève malgré tout pour ne pas les abandonner. Est-ce vraiment cela, une manipulatrice ?"}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Elle a recruté des étudiants vulnérables, les a rendus complices de meurtres, puis s'est servie de leur loyauté comme d'un bouclier."},{lab:"La logique",c:DA_T,prev:"Chaque fois que cela la menace, elle les expose pour se sauver, elle. Une mentor protège — elle, elle sacrifie."},{lab:"L'attaque",c:DA_A,prev:"Ceux qu'elle devait élever vers le droit, elle les a salis à jamais. On ne s'en relève pas."}]},
  sakho1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Il enfreint les règles pour sauver des vies que la procédure laisserait mourir. Face à des coupables que la loi protège, il est le dernier rempart."},{lab:"La logique",c:DA_L,prev:"Un système imparfait laisse filer les vrais criminels. Un flic qui joue selon leurs règles est parfois le seul qui puisse les arrêter."},{lab:"La comparaison",c:DA_T,prev:"Quel grand enquêteur n'a jamais contourné une règle pour atteindre la vérité ? Le résultat lui donne raison."}],acc:[{lab:"La logique",c:DA_L,reco:true,prev:"Le jour où chaque flic décide seul quelles lois il respecte, il n'y a plus de loi — il n'y a que des hommes armés qui se croient justes."},{lab:"L'attaque",c:DA_A,prev:"Il s'introduit, il intimide, il manipule. Et il entraîne dans ses transgressions ceux qui ont le malheur de le suivre."},{lab:"La péroraison",c:DA_T,prev:"La vérité n'a jamais autorisé le mépris du droit. Un policier au-dessus des lois n'est plus un policier."}]},
  nemesis1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Une femme qui découvre l'homme de sa vie sous un autre visage, et doit choisir entre le détruire ou protéger ce qui lui reste. Qui trancherait sans trembler ?"},{lab:"La logique",c:DA_L,prev:"Sans preuve, parler n'aurait rien sauvé — cela n'aurait fait que tout détruire, sa famille la première."},{lab:"Le doute",c:DA_T,prev:"Elle n'a pas couvert un crime. Elle a porté seule un secret qui la rongeait, parce qu'elle n'avait personne à qui le confier."}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Elle a écouté Candice lui parler de son mari brisé par cette enquête — et elle a souri. Elle savait. Ce silence porte un nom."},{lab:"La logique",c:DA_T,prev:"Savoir et se taire, ce n'est pas de l'amour. C'est de la complicité, choisie en connaissance de cause."},{lab:"La péroraison",c:DA_A,prev:"Protéger un coupable par confort, c'est trahir chacune de ses victimes."}]},
  leconkr1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Quand le harcèlement pousse des enfants au désespoir et que les adultes sont impuissants, l'inaction tue. Lui agit, et rend leur sécurité à ceux que la terreur écrasait."},{lab:"La logique",c:DA_L,prev:"Face à des bourreaux que rien n'arrête, la douceur ne sauve personne. Parfois, seule la fermeté fait reculer la violence."},{lab:"Le doute",c:DA_T,prev:"Il n'aime pas la violence : il la retourne contre ceux qui en abusent. Devant un enfant tabassé, resteriez-vous les bras croisés ?"}],acc:[{lab:"La logique",c:DA_L,reco:true,prev:"Combattre la violence par la violence, c'est la nourrir. Qui affronte les monstres avec leurs armes finit toujours par leur ressembler."},{lab:"L'attaque",c:DA_A,prev:"Il frappe et humilie des adolescents avec le mandat de l'État. Ce n'est pas de la justice : c'est un abus de pouvoir institutionnalisé."},{lab:"La péroraison",c:DA_T,prev:"Aucune fin ne justifie qu'un adulte mandaté lève la main sur un enfant. La peur n'a jamais été la justice."}]},
  blood1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Kola était un homme violent qui aurait fini par tuer Kemi. Dans l'urgence et la terreur, Sarah n'a pensé qu'à une chose : sauver son amie."},{lab:"La logique",c:DA_L,prev:"C'était lui ou elle. La légitime défense n'est pas un crime — c'est le réflexe de qui veut vivre."},{lab:"Le doute",c:DA_T,prev:"Qui, terrifié, le corps encore tremblant, raisonnerait parfaitement dans l'instant ? Elle a paniqué, elle n'a pas calculé."}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Elle a menti à Kemi pendant des semaines, l'a transformée en fugitive, en complice d'un crime qu'elle n'avait pas commis."},{lab:"La logique",c:DA_T,prev:"Pour échapper aux conséquences, elle a fait porter le poids de son acte à la seule personne qui lui faisait confiance."},{lab:"La péroraison",c:DA_A,prev:"Sauver sa peau en enchaînant son amie à un secret capable de la détruire — cela, c'est impardonnable."}]},
  maitresse1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Elle n'a fait aucune promesse, juré aucune fidélité. Elle a aimé un homme venu à elle. Le serment brisé, c'est lui qui l'avait fait."},{lab:"La logique",c:DA_L,prev:"Ce n'est pas elle qui devait loyauté à Dialika. On ne peut trahir un pacte qu'on n'a jamais signé."},{lab:"Le doute",c:DA_T,prev:"Choisit-on vraiment de qui l'on tombe amoureux ? Si le cœur obéissait à nos principes, il n'y aurait jamais de drame."}],acc:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Une épouse, des enfants, un foyer — et elle s'y est installée en sachant exactement ce qu'elle brisait."},{lab:"La logique",c:DA_L,prev:"Elle savait qu'il était marié. Elle a choisi de continuer. La liberté s'arrête où elle détruit sciemment la vie d'une autre."},{lab:"La péroraison",c:DA_A,prev:"Aimer n'a jamais autorisé à bâtir son bonheur sur les ruines d'une famille."}]},
  who2:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Il porte peut-être seul une vérité si lourde qu'il refuse de l'imposer aux autres. Se taire, parfois, c'est protéger plus que parler."},{lab:"La logique",c:DA_L,prev:"Révéler sa source mettrait le groupe entier en danger. Son silence n'est pas un calcul : c'est un bouclier."},{lab:"Le doute",c:DA_T,prev:"Être plus lucide que les autres, est-ce un crime ? On lui reproche une intelligence qu'on aimerait avoir."}],acc:[{lab:"La logique",c:DA_L,reco:true,prev:"Il sait toujours avant tout le monde, et ne dit jamais d'où cela vient. Diriger par le secret, ce n'est pas guider : c'est manipuler."},{lab:"L'attaque",c:DA_A,prev:"Ce savoir lui donne l'ascendant sur le groupe — et il garde jalousement la seule chose qui pourrait l'expliquer."},{lab:"La péroraison",c:DA_T,prev:"Un homme qui cache l'origine de son pouvoir règne par la peur, pas par la confiance."}]},
  nuitdesrois1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Sans ce rituel, la MACA sombrerait dans la violence brute. Il a transformé un enfer où l'on s'entretue en un monde où la parole, au moins, a une valeur."},{lab:"La logique",c:DA_L,prev:"Dans une jungle sans loi, seul un ordre fort empêche le chaos. Roi d'un tel lieu, qui gouvernerait par la douceur ?"},{lab:"Le doute",c:DA_T,prev:"Il n'a pas vraiment choisi ce pouvoir. Il en porte le poids, et avec lui le fragile équilibre d'un monde que personne d'autre ne tient."}],acc:[{lab:"L'attaque",c:DA_A,reco:true,prev:"Il a inventé une tradition sur mesure pour se donner un droit de vie et de mort. La coutume n'est que le masque de sa domination."},{lab:"La logique",c:DA_L,prev:"Chaque nuit, un homme doit raconter ou mourir. Voilà le prix de son trône : une vie suspendue à son bon vouloir."},{lab:"La péroraison",c:DA_T,prev:"Régner par la terreur en l'appelant tradition, cela reste régner par la terreur."}]},
  heritage1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Au cœur du deuil, quelqu'un devait protéger le patrimoine que le fils, effondré, ne pouvait gérer. Il a tenu ce rôle ingrat dont personne ne voulait."},{lab:"La logique",c:DA_L,prev:"Gérer n'est pas voler. Il a préservé l'ensemble du bien le temps que la famille se relève — rien n'a disparu."},{lab:"Le doute",c:DA_T,prev:"On l'accuse parce qu'il est resté quand tout le monde fuyait. La prudence d'un gardien ressemble parfois, de loin, à une mainmise."}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"Il a attendu que son frère soit en terre pour mettre la main sur ce qu'il n'avait jamais obtenu de son vivant."},{lab:"La logique",c:DA_T,prev:"Le deuil d'un fils n'a jamais fait de lui un incapable. Cette gestion, c'est une dépossession déguisée en prudence."},{lab:"La péroraison",c:DA_A,prev:"Profiter de la douleur d'un endeuillé pour capter son héritage, aucun lien de sang ne l'excuse."}]},
  tag1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Son talent, c'est tout ce que la rue lui a donné. C'est par le ballon qu'il existe — lui retirer son jeu, c'est lui retirer sa voix."},{lab:"La logique",c:DA_L,prev:"Ce sont ses dribbles, ses buts, qui gagnent les matchs. Sans son génie, cette équipe n'aurait jamais rien gagné du tout."},{lab:"La comparaison",c:DA_T,prev:"Tous les grands joueurs ont eu cette part d'ego. C'est le moteur qui les pousse à oser ce que personne d'autre ne tente."}],acc:[{lab:"L'attaque",c:DA_A,reco:true,prev:"Il préfère rater un dribble impossible que réussir une passe simple. Il confond son talent avec le droit d'ignorer ses coéquipiers."},{lab:"La logique",c:DA_L,prev:"Un match se gagne à onze. Le génie qui joue seul fait perdre toute l'équipe — talent ou pas."},{lab:"La péroraison",c:DA_T,prev:"Faire passer son show personnel avant les siens, ce n'est pas du talent. C'est de l'égoïsme."}]},
  dinercon1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Pignon n'a jamais voulu nuire. À chaque catastrophe, il croyait sincèrement aider. On ne condamne pas un homme pour la pureté maladroite de ses intentions."},{lab:"La logique",c:DA_L,prev:"C'est Brochant qui a monté ce dîner cruel pour se moquer de lui. Le piège s'est refermé sur son auteur — pas sur sa victime."},{lab:"Le doute",c:DA_T,prev:"Un homme de bonne foi, naïf, qu'on a invité pour rire de lui. Le vrai con de l'histoire est-il vraiment celui qu'on croit ?"}],acc:[{lab:"Les faits",c:DA_L,reco:true,prev:"En quelques heures : la femme de Brochant en fuite, le fisc alerté, une maîtresse débarquée. La bonne intention n'efface pas l'ampleur des dégâts."},{lab:"La logique",c:DA_T,prev:"À un moment, l'incompétence qui détruit tout sur son passage fait autant de mal qu'une vraie méchanceté."},{lab:"La péroraison",c:DA_A,prev:"Vouloir bien faire ne suffit pas quand on laisse un champ de ruines derrière soi."}]},
  bloom1:{def:[{lab:"L'émotion",c:DA_E,reco:true,prev:"Elle a grandi en se croyant ordinaire, puis a découvert un destin qu'elle n'avait pas demandé. Elle aurait pu fuir. Elle a choisi de se battre."},{lab:"La logique",c:DA_L,prev:"On ne choisit pas son sang. On choisit ce qu'on en fait. Bloom a assumé une responsabilité que beaucoup auraient refusée."},{lab:"Le doute",c:DA_T,prev:"Lui reprocher ses origines, est-ce juste ? Le mérite, ce n'est pas d'où l'on part, c'est ce qu'on décide d'affronter."}],acc:[{lab:"La logique",c:DA_L,reco:true,prev:"Elle débarque sans formation, sans effort, et s'impose comme la plus puissante grâce à sa seule naissance. C'est le privilège déguisé en destin."},{lab:"L'attaque",c:DA_A,prev:"Tout ce qu'elle a, elle le doit au hasard de son sang, pas à son travail. Et elle se pare pourtant d'une grandeur qu'elle n'a pas gagnée."},{lab:"La péroraison",c:DA_T,prev:"Une héroïne qui hérite de sa gloire au lieu de la conquérir incarne exactement ce que le mérite devrait combattre."}]}
};

var plSelected = [];
var PL_MAX = 5;
function colForLab(lab){
  var l = (lab || '').toLowerCase();
  if (l.indexOf('motion') > -1) return '#FF4E8A';
  if (l.indexOf('logique') > -1 || l.indexOf('fait') > -1) return '#3A7BD5';
  if (l.indexOf('attaque') > -1 || l.indexOf('frontale') > -1 || l.indexOf('roraison') > -1) return '#FF7A2E';
  if (l.indexOf('jur') > -1 || l.indexOf('doute') > -1 || l.indexOf('retournement') > -1 || l.indexOf('comparaison') > -1 || l.indexOf('aveu') > -1) return '#A24BFA';
  return '#FF7A2E';
}
function plData(){
  if (typeof DUEL_ARGS === 'undefined' || !DUEL_ARGS[curCase]) return null;
  var key = (myRole === 'accusation') ? 'acc' : 'def';
  return DUEL_ARGS[curCase][key] || null;
}
var pickedArg = -1;
function renderArgPicker(){
  pickedArg = -1;
  dsBtnState(false);
  clearInterval(djI); var _dj = document.getElementById('dj'); if (_dj) _dj.className = 'dj';
  var data = plData();
  var pool = document.getElementById('pl-pool');
  var fb = document.getElementById('pl-fallback');
  document.getElementById('pl-title').textContent = (myRole === 'accusation') ? 'VOTRE RÉQUISITOIRE' : 'VOTRE PLAIDOIRIE';
  document.getElementById('ds-arg').value = '';
  var comp = document.getElementById('pl-compose'); if (comp) comp.style.display = 'none';
  var mt = document.getElementsByClassName('pl-meter')[0]; if (mt) mt.style.display = 'none';
  var hd = document.getElementsByClassName('pl-head')[0]; if (hd) hd.style.display = 'none';
  var lbl = document.getElementById('pl-pool-label');
  if (!data || !data.length) {
    pool.style.display = 'none';
    if (lbl) lbl.style.display = 'none';
    fb.style.display = 'block'; fb.value = '';
    return;
  }
  fb.style.display = 'none';
  if (lbl) { lbl.style.display = 'block'; lbl.textContent = (myRole === 'accusation') ? 'CHOISISSEZ VOTRE CHARGE' : 'CHOISISSEZ VOTRE PLAIDOIRIE'; }
  pool.style.display = 'flex';
  pool.className = 'pl-pool dd-cards';
  pool.innerHTML = '';
  for (var i = 0; i < data.length; i++) {
    (function(arg, idx){
      var col = arg.c || colForLab(arg.lab);
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'dd-card' + (arg.reco ? ' reco' : '');
      el.innerHTML = '<span class="dd-bar" style="background:' + col + '"></span><span class="dd-lab" style="color:' + col + '">' + arg.lab + '</span><span class="dd-prev">' + arg.prev + '</span>' + (arg.reco ? '<span class="dd-tag">Recommandé</span>' : '<span class="dd-chev">\u203A</span>');
      el.onclick = function(){ pickArg(idx, el, arg); };
      pool.appendChild(el);
    })(data[i], i);
  }
}
function pickArg(idx, el, arg){
  pickedArg = idx;
  var all = document.getElementById('pl-pool').children;
  for (var k = 0; k < all.length; k++){ all[k].className = all[k].className.replace(/ picked/g, ''); }
  if (el.className.indexOf('picked') === -1) el.className += ' picked';
  document.getElementById('ds-arg').value = arg.prev;
  dsBtnState(true);
  try { if (navigator.vibrate) navigator.vibrate(12); } catch(e) {}
  try { if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch(e2) {}
}
function dsBtnState(ok){
  var b = document.getElementById('ds-submit'), hn = document.getElementById('ds-hint');
  if (b) { b.textContent = ok ? 'Valider cet argument \u2713' : 'Soumettre mon argument'; b.className = 'btn bp2' + (ok ? ' ds-btn-ok' : ''); }
  if (hn) hn.textContent = ok ? 'Bon choix. Vous pouvez en changer avant de valider.' : "Touchez l'argument le plus fort, puis validez.";
}
function dsTick(left){
  var t = document.getElementById('ds-timer'); if (!t) return;
  t.className = (left <= 15) ? 'low' : '';
}
var djI = null;
function dsJudging(done){
  var el = document.getElementById('dj');
  if (!el) { done(); return; }
  var msgs = ['Lecture de vos arguments\u2026', 'Pesée des preuves\u2026', 'Le jury se retire\u2026'];
  var n = 0;
  el.className = 'dj on';
  function paint(){
    var s = document.getElementById('dj-s'); if (s) s.textContent = msgs[n];
    for (var k = 1; k <= 3; k++) { var d = document.getElementById('dj' + k); if (d) d.className = (k <= n + 1) ? 'on' : ''; }
  }
  paint();
  clearInterval(djI);
  djI = setInterval(function(){
    n++;
    if (n >= msgs.length) { clearInterval(djI); el.className = 'dj'; done(); return; }
    paint();
  }, 700);
}
var dwMsgs = ['Préparez-vous : vos arguments comptent double.', 'Astuce : une phrase courte frappe plus fort.', 'Le public votera à la fin du duel.', 'Gardez votre meilleur argument pour la fin.'];
var dwN = 0;
setInterval(function(){
  var w = document.getElementById('duel-wait'), s = document.getElementById('dw-sub');
  if (!w || !s || w.className.indexOf('on') === -1) return;
  dwN = (dwN + 1) % dwMsgs.length; s.textContent = dwMsgs[dwN];
}, 3500);
function defaultArgText(){
  var data = plData(); if (!data || !data.length) return '';
  for (var i = 0; i < data.length; i++){ if (data[i].reco) return data[i].prev; }
  return data[0].prev;
}
function plToggle(){}
function plRemove(){}
function plRenderCompose(){}

function goToSubmit() {
  clearInterval(prepI);
  var c = CASES[curCase];
  var cn = c.n.split(' vs ');
  document.getElementById('ds-arg').value = '';
  document.getElementById('ds-count').textContent = '0 caractères';
  document.getElementById('ds-role2').textContent = myRole === 'defense' ? 'DÉFENSE — Vous défendez ' + cn[0] : 'ACCUSATION — Vous accusez ' + cn[0];
  document.getElementById('ds-role2').style.color = myRole === 'defense' ? '#15803D' : '#C01B2D';
  document.getElementById('ds-case-name').textContent = c.n;
  go('duel-submit');
  renderArgPicker();
  var tot = (c || {}).wt || 120, left = tot;
  clearInterval(prepI);
  uR('ds-ring', 1);
  dsTick(99);
  document.getElementById('ds-timer').textContent = fT(left);
  prepI = setInterval(function() {
    left--;
    if (left <= 0) { clearInterval(prepI); submitArgument(); }
    document.getElementById('ds-timer').textContent = fT(left);
    dsTick(left);
    uR('ds-ring', left / tot);
  }, 1000);
  if (window.db) {
    window.db.ref('rooms/' + currentRoom + '/arguments').on('value', function(s) {
      var a = s.val() || {};
      var opp = myRole === 'defense' ? 'accusation' : 'defense';
      if (a[opp]) { var st = document.getElementById('ds-opp-status'); st.style.display = 'block'; st.textContent = '● Adversaire a soumis !'; }
      if (a.defense) { document.getElementById('dv-def-arg').textContent = a.defense.text; document.getElementById('dv-def-name').textContent = a.defense.name || 'Défense'; }
      if (a.accusation) { document.getElementById('dv-acc-arg').textContent = a.accusation.text; document.getElementById('dv-acc-name').textContent = a.accusation.name || 'Accusation'; }
    });
  }
}

function submitArgument() {
  if (!me.onboarded) { submitOnboarding(); return; }
  clearInterval(prepI);
  var raw = document.getElementById('ds-arg').value.trim();
  if (!raw && typeof defaultArgText === 'function') raw = defaultArgText();
  var t = cleanMsg(raw || '(vide)');
  me.duels = (me.duels || 0) + 1;
  saveSession();
  if (window.db) {
    window.db.ref('rooms/' + currentRoom + '/arguments/' + myRole).set({ text: t, uid: myUid, name: me.name || '', ts: Date.now() });
    window.db.ref('users/' + myUid + '/duels').set(me.duels);
    window.db.ref('rooms/' + currentRoom + '/arguments').once('value', function(s) {
      var a = s.val();
      if (a && a.defense && a.accusation) {
        var c = CASES[curCase] || {};
        window.db.ref('public-duels/' + currentRoom).set({ caseName: c.n || '', caseType: c.t || '', question: c.q || '', defense: a.defense, accusation: a.accusation, publishedAt: Date.now(), voteEnds: Date.now() + (c.vd || 10800000) });
      }
    });
  }
  document.getElementById('dv-name').textContent = (CASES[curCase] || {}).n || '';
  dsJudging(function(){
    go('duel-vote');
    updateDuelVoteActions();
    listenVerdictGauge();
    if(typeof showGuestBanner==='function') showGuestBanner();
  });
}

function vote(side) {
  if (!window.db) return;
  window.db.ref('public-duels/' + currentRoom + '/votes/' + myUid).set({ side: side });
  document.getElementById('dv-buttons').style.display = 'none';
  document.getElementById('dv-voted').style.display = 'block';
}

function selectJudgeVerdict(v) {
  judgeChoice = v;
  document.getElementById('jm-btn-nc').style.borderColor = v === 'NON COUPABLE' ? '#4ECB71' : 'rgba(78, 203, 113, 0.2)';
  document.getElementById('jm-btn-nc').style.background = v === 'NON COUPABLE' ? 'rgba(78, 203, 113, 0.1)' : 'transparent';
  document.getElementById('jm-btn-c').style.borderColor = v === 'COUPABLE' ? '#FF4757' : 'rgba(255, 71, 87, 0.2)';
  document.getElementById('jm-btn-c').style.background = v === 'COUPABLE' ? 'rgba(255, 71, 87, 0.1)' : 'transparent';
}

function judgeDecision() {
  clearInterval(judgeI);
  if (!judgeChoice) { alert('Choisissez Coupable ou Non coupable'); return; }
  var motiv = document.getElementById('jm-motiv').value.trim();
  if (!motiv || motiv.length < 20) { alert('Motivation trop courte (20 car. min)'); return; }
  var c = CASES[curCase];
  waitDb(function() {
    window.db.ref('public-duels/' + curCase + '_judge_' + myUid).set({
      caseName: c.n, caseType: c.t, question: c.q,
      defense: { text: c.bd || '', name: 'Défense', uid: 'sys' },
      accusation: { text: c.ba || '', name: 'Accusation', uid: 'sys' },
      result: { decision: judgeChoice, motivation: motiv, judge: me.name, judgedAt: Date.now() },
      publishedAt: Date.now()
    });
  });
  me.duels = (me.duels || 0) + 1;
  localStorage.setItem('judged_' + curCase, '1');
  saveSession();
  judgeChoice = '';
  go('home');
  buildHome();
}

function doSignup() {
  var n = document.getElementById('su-n').value.trim();
  var e = document.getElementById('su-e').value.trim();
  var p = document.getElementById('su-p').value;
  var cab = document.getElementById('su-cab').value.trim();
  var code = document.getElementById('su-cabcode').value.trim().toUpperCase();
  var err = document.getElementById('su-err');
  if (!n || !e || p.length < 6) { err.style.display = 'block'; err.textContent = 'Renseignez pseudo, e-mail et un mot de passe de 6 caractères minimum.'; err.style.color = '#C01B2D'; return; }
  setUid(e);
  me.name = n; me.email = e; me.wins = 0; me.duels = 0;
  if (code) {
    err.style.display = 'block'; err.textContent = 'Recherche du cabinet...'; err.style.color = '#C2410C';
    waitDb(function() {
      window.db.ref('cabinets').orderByChild('code').equalTo(code).once('value', function(snap) {
        var cabs = snap.val();
        if (!cabs) { err.textContent = 'Code de cabinet introuvable. Vérifiez-le ou laissez le champ vide.'; err.style.color = '#C01B2D'; return; }
        var cid = Object.keys(cabs)[0];
        var cb = cabs[cid];
        if (cb.members && Object.keys(cb.members).length >= 5) { err.textContent = 'Ce cabinet est complet (5 membres maximum).'; err.style.color = '#C01B2D'; return; }
        me.cabId = cid; me.cabName = cb.name; me.cabCode = cb.code;
        window.db.ref('cabinets/' + cid + '/members/' + myUid).set({ name: n, joined: Date.now() });
        window.db.ref('users/' + myUid).set({ name: n, email: e, password: hashPwd(p), wins: 0, duels: 0, cabId: cid, cabName: cb.name, cabCode: cb.code, joined: Date.now() });
        err.style.display = 'none'; saveSession(); afterSignup();
      });
    });
    return;
  }
  var cc = genCode();
  var cn = cab || n + ' & associé';
  me.cabCode = cc; me.cabName = cn; me.cabId = myUid;
  saveSession();
  waitDb(function() {
    var mbrs = {}; mbrs[myUid] = { name: n, joined: Date.now() };
    window.db.ref('cabinets/' + myUid).set({ name: cn, code: cc, owner: myUid, members: mbrs });
    window.db.ref('users/' + myUid).set({ name: n, email: e, password: hashPwd(p), wins: 0, duels: 0, cabId: myUid, cabName: cn, cabCode: cc, joined: Date.now() });
  });
  err.style.display = 'none';
  afterSignup();
}


// Après inscription : conversion invité -> home direct, sinon onboarding
function afterSignup() {
  if (window.convertingGuest) {
    window.convertingGuest = false;
    me.onboarded = true;
    saveSession();
    if (window.db) {
      if (me.clientId) window.db.ref('users/' + myUid + '/clientId').set(me.clientId);
      if (me.clientName) window.db.ref('users/' + myUid + '/clientName').set(me.clientName);
    }
    buildHome(); buildProfile();
    go('home');
  } else {
    buildClientSelect(); go('client-select');
  }
}

function doLogin() {
  var e = document.getElementById('li-e').value.trim();
  var p = document.getElementById('li-p').value;
  var err = document.getElementById('li-err');
  if (!e || p.length < 6) { err.style.display = 'block'; err.textContent = 'Entrez votre e-mail et votre mot de passe (6 caractères minimum).'; err.style.color = '#C01B2D'; return; }
  setUid(e);
  var ls = localStorage.getItem('dbrief_user');
  if (ls) {
    try {
      var u = JSON.parse(ls);
      if (u.email === e) { Object.assign(me, u); if (u.uid) myUid = u.uid; buildHome(); buildProfile(); saveSession(); if (urlRoom) handleUrlRoom(); else go('home'); return; }
    } catch(ex) {}
  }
  if (!window.db) {
    err.style.display = 'block'; err.textContent = 'Chargement...'; err.style.color = '#C2410C';
    var retries = 0;
    var waitDbI = setInterval(function() {
      retries++;
      if (window.db) { clearInterval(waitDbI); tryFirebaseLogin(e, p, err); }
      else if (retries > 30) { clearInterval(waitDbI); err.textContent = 'Réseau indisponible. Réessayez dans un instant.'; err.style.color = '#C01B2D'; }
    }, 500);
    return;
  }
  tryFirebaseLogin(e, p, err);
}

function tryFirebaseLogin(e, p, err) {
  err.style.display = 'block'; err.textContent = 'Connexion...'; err.style.color = '#C2410C';
  window.db.ref('users/' + myUid).once('value', function(snap) {
    var d = snap.val();
    if (d && d.email) {
      if (d.password && d.password !== hashPwd(p)) { err.textContent = 'Mot de passe incorrect. Réessayez.'; err.style.color = '#C01B2D'; return; }
      me.name = d.name || ''; me.email = d.email; me.wins = d.wins || 0; me.duels = d.duels || 0;
      me.cabId = d.cabId || ''; me.cabName = d.cabName || ''; me.cabCode = d.cabCode || '';
      me.favSeries = d.favSeries || []; me.onboarded = true;
      err.style.display = 'none'; buildHome(); buildProfile(); saveSession();
      if (urlRoom) handleUrlRoom(); else go('home');
    } else {
      window.db.ref('users').orderByChild('email').equalTo(e).once('value', function(snap2) {
        var all = snap2.val();
        if (all) {
          var uid2 = Object.keys(all)[0]; var d2 = all[uid2];
          if (d2.password && d2.password !== hashPwd(p)) { err.textContent = 'Mot de passe incorrect. Réessayez.'; err.style.color = '#C01B2D'; return; }
          myUid = uid2; me.name = d2.name || ''; me.email = d2.email; me.wins = d2.wins || 0; me.duels = d2.duels || 0;
          me.cabId = d2.cabId || ''; me.cabName = d2.cabName || ''; me.cabCode = d2.cabCode || '';
          me.favSeries = d2.favSeries || []; me.onboarded = true;
          err.style.display = 'none'; buildHome(); buildProfile(); saveSession();
          if (urlRoom) handleUrlRoom(); else go('home');
        } else { err.textContent = 'Aucun compte avec cet e-mail.'; err.style.color = '#C01B2D'; }
      });
    }
  });
}



function syncUnlocks() {
  if (!me.clientId) { if (!me.clients) me.clients = []; return; }
  if (!me.clients || !me.clients.length) { me.clients = [me.clientId]; }
  if (me.clients.indexOf(me.clientId) === -1) { me.clients.unshift(me.clientId); }
  var duels = me.duels || 0;
  var target = Math.min(CLIENTS.length, 1 + Math.floor(duels / 3));
  for (var i = 0; i < CLIENTS.length && me.clients.length < target; i++) {
    if (me.clients.indexOf(CLIENTS[i].id) === -1) { me.clients.push(CLIENTS[i].id); }
  }
  saveSession();
}

function buildClientCollection() {
  syncUnlocks();
  var duels = me.duels || 0;
  var unlockedCount = (me.clients || []).length;
  var grid = document.getElementById('p-clients-grid');
  if (grid) {
    grid.innerHTML = '';
    CLIENTS.forEach(function(c) {
      var unlocked = (me.clients || []).indexOf(c.id) > -1;
      var active = (c.id === me.clientId);
      var el = document.createElement('div');
      el.style.cssText = 'width:62px;min-height:44px;text-align:center;cursor:' + (unlocked ? 'pointer' : 'default') + ';';
      if (unlocked) { el.onclick = (function(id){ return function(){ setClient(id); }; })(c.id); }
      var ring = active ? 'box-shadow:0 0 0 3px #C2410C;' : (unlocked ? '' : 'filter:grayscale(1);');
      el.innerHTML =
        '<div style="width:48px;height:48px;border-radius:50%;margin:0 auto 5px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:#fff;background:linear-gradient(135deg,' + c.c1 + ',' + c.c2 + ');' + ring + '">' + (unlocked ? c.name.substring(0, 2).toUpperCase() : '\uD83D\uDD12') + '</div>' +
        '<div style="font-size:11px;font-weight:700;color:' + (active ? '#C2410C' : '#3A3A4A') + ';">' + (unlocked ? c.name : '???') + '</div>';
      grid.appendChild(el);
    });
  }
  var dc = document.getElementById('p-duels-count');
  if (dc) dc.textContent = duels;
  var nb = document.getElementById('p-next-bar');
  var nt = document.getElementById('p-next-text');
  if (unlockedCount >= CLIENTS.length) {
    if (nb) nb.style.width = '100%';
    if (nt) nt.textContent = 'Tous vos clients sont débloqués';
  } else {
    var into = duels % 3;
    if (nb) nb.style.width = Math.round(into / 3 * 100) + '%';
    var rem = 3 - into;
    if (nt) nt.textContent = 'Prochain client dans ' + rem + ' affaire' + (rem > 1 ? 's' : '');
  }
}

function setClient(id) {
  if (!me.clients || me.clients.indexOf(id) === -1) return;
  var c = CLIENTS.filter(function(x){ return x.id === id; })[0];
  if (!c) return;
  me.clientId = c.id;
  me.clientName = c.name;
  saveSession();
  if (window.db && me.email) {
    window.db.ref('users/' + myUid + '/clientId').set(c.id);
    window.db.ref('users/' + myUid + '/clientName').set(c.name);
  }
  buildHome();
  buildProfile();
}

var RANKS = [
  { n: 'Stagiaire', w: 0 }, { n: 'Avocat', w: 1 }, { n: 'Plaideur', w: 3 },
  { n: 'Ténor', w: 7 }, { n: 'Maître', w: 15 }, { n: 'Bâtonnier', w: 30 }
];

function profStats() {
  var solved = profSolved();
  var streak = me.streak || 0, best = Math.max(me.bestStreak || 0, streak);
  var started = 0, maxc = 0;
  CLIENTS.forEach(function(c) { var d = enqProg(c.id); if (d > 0) started++; if (d > maxc) maxc = d; });
  return { solved: solved, streak: streak, best: best, started: started, maxc: maxc };
}

function profAchievements() {
  var st = profStats();
  return [
    { t: 'Premier dossier', d: 'Résoudre 1 dossier', v: st.solved, m: 1 },
    { t: 'Sans faute', d: 'Un dossier du premier coup', v: st.best, m: 1 },
    { t: 'Habitué', d: 'Résoudre 5 dossiers', v: st.solved, m: 5 },
    { t: 'Série de 3', d: '3 dossiers sans erreur de suite', v: st.best, m: 3 },
    { t: 'Collectionneur', d: 'Ouvrir 3 clients', v: st.started, m: 3 },
    { t: 'Dix dossiers', d: 'Résoudre 10 dossiers', v: st.solved, m: 10 },
    { t: 'Série de 5', d: '5 dossiers sans erreur de suite', v: st.best, m: 5 },
    { t: 'Client acquitté', d: 'Résoudre les 4 dossiers d\'un client', v: st.maxc, m: ENQ_LEVELS },
    { t: 'Vétéran', d: 'Résoudre 25 dossiers', v: st.solved, m: 25 }
  ];
}

function profTile(p) {
  var done = p.v >= p.m, v = Math.min(p.v, p.m), pct = Math.round(v / p.m * 100);
  var el = document.createElement('div');
  el.style.cssText = 'padding:14px;border-radius:16px;min-height:44px;background:' + (done ? '#FFFFFF' : '#F4F4F8') + ';border:' + (done ? '2px solid #15803D' : '1px solid #DADAE3') + ';';
  el.innerHTML = '<div style="font-size:15px;font-weight:900;color:' + (done ? '#15803D' : '#14141F') + ';">' + (done ? '✓ ' : '🔒 ') + p.t + '</div>' +
    '<div style="font-size:13px;font-weight:600;color:#3A3A4A;margin:4px 0 10px;">' + p.d + '</div>' +
    '<div style="height:7px;border-radius:4px;background:#DADAE3;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:' + (done ? '#15803D' : '#C2410C') + ';border-radius:4px;"></div></div>' +
    '<div style="font-size:13px;font-weight:800;color:#14141F;margin-top:6px;">' + (done ? 'Obtenu' : v + ' / ' + p.m) + '</div>';
  return el;
}

function profProgress() {
  var grid = document.getElementById('p-ach');
  var all = profAchievements(), done = 0;
  if (grid) grid.innerHTML = '';
  all.forEach(function(a) { if (a.v >= a.m) done++; if (grid) grid.appendChild(profTile(a)); });
  var ac = document.getElementById('p-ach-count');
  if (ac) ac.textContent = done + ' / ' + all.length;
  // clients
  var cg = document.getElementById('p-clients-grid');
  if (cg) {
    var h = '';
    CLIENTS.forEach(function(c) {
      var d = enqProg(c.id);
      h += '<div onclick="startEnquete(\'' + c.id + '\')" style="width:calc(25% - 8px);text-align:center;cursor:pointer;">'
        + avatarImg(c.id, 56, 'margin:0 auto;' + (d >= ENQ_LEVELS ? 'box-shadow:0 0 0 3px #15803D;' : (c.id === me.clientId ? 'box-shadow:0 0 0 3px #C2410C;' : '')))
        + '<div style="font-size:12px;font-weight:800;color:#14141F;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + c.name + '</div>'
        + '<div style="font-size:12px;font-weight:800;color:' + (d >= ENQ_LEVELS ? '#15803D' : '#3A3A4A') + ';">' + d + '/' + ENQ_LEVELS + '</div></div>';
    });
    cg.innerHTML = h;
  }
  var cur = me.clientId || 'ghost', dc = enqProg(cur), left = ENQ_LEVELS - dc;
  var nb = document.getElementById('p-next-bar'), nt = document.getElementById('p-next-text');
  if (nb) nb.style.width = Math.round(dc / ENQ_LEVELS * 100) + '%';
  if (nt) nt.textContent = left <= 0 ? 'Client acquitté. Choisissez-en un autre !' : 'Prochain client acquitté dans ' + left + ' dossier' + (left > 1 ? 's' : '');
  var cc = document.getElementById('p-clients-count');
  if (cc) { var started = profStats().started; cc.textContent = started + ' / ' + CLIENTS.length + ' ouverts'; }
}

function profAgo(ts) {
  if (!ts) return '';
  var m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return 'il y a ' + m + ' min';
  var h = Math.floor(m / 60);
  if (h < 24) return 'il y a ' + h + ' h';
  var d = Math.floor(h / 24);
  return d === 1 ? 'hier' : 'il y a ' + d + ' j';
}

function profSolved() {
  var n = 0;
  if (me.prog) { Object.keys(me.prog).forEach(function(k) { n += Math.min(me.prog[k] || 0, ENQ_LEVELS); }); }
  return n;
}

var MM_TH = { 9: [2, 4, 6, 7, 8, 9], 6: [1, 2, 3, 4, 5, 6] };
var MM_TIERS = [
  { m: 2, n: 'Proie facile', bg: '#FEE2E2', fg: '#B91C1C' },
  { m: 4, n: 'Ensorcel\u00e9', bg: '#FFE7D3', fg: '#C2410C' },
  { m: 6, n: 'Sur tes gardes', bg: '#EADFFD', fg: '#6D28D9' },
  { m: 8, n: 'Sans illusion', bg: '#DCFCE7', fg: '#15803D' },
  { m: 9, n: 'Intouchable', bg: '#FFF1B8', fg: '#92400E' },
  { m: 10, n: 'Inmanipulable', bg: '#14141F', fg: '#FFF8F0' }
];
function mmTier(sc, tot) { var th = MM_TH[tot || 9], k; for (k = 0; k < th.length; k++) { if (sc <= th[k]) return k; } return th.length - 1; }
function mmTitle(sc, tot) { return MM_TIERS[mmTier(sc, tot)].n; }
var MM_LVL = ['Initié', 'Averti', 'Expert', 'Maître'];
function profObj(t, p, tot) {
  var done = p >= tot, pct = Math.round(Math.min(p, tot) / tot * 100);
  return '<div style="padding:14px 16px;background:#F4F4F8;border:1px solid #DADAE3;border-radius:16px;margin-bottom:10px;">'
    + '<div style="display:flex;justify-content:space-between;font-size:15px;font-weight:800;color:#14141F;"><span>' + t + '</span>'
    + '<span style="color:' + (done ? '#15803D' : '#3A3A4A') + ';">' + (done ? '✓' : (tot === 100 ? pct + ' %' : p + ' / ' + tot)) + '</span></div>'
    + '<div style="height:8px;border-radius:4px;background:#DADAE3;margin-top:10px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:' + (done ? '#15803D' : '#6D28D9') + ';"></div></div></div>';
}
function profMm() {
  var st = mmState(), d = mmD(), tot = MM.length, done = Math.min(st.i || 0, tot), series = (st.se || 0) + (d.se || 0);
  var el, h, k, c, n, lv, within, ex, dn, obj = 0, mast = 0, sn, bsn = Math.min(st.bs || 0, MM_SER), dk = mmDayKey();
  var rate = st.n ? Math.round((st.ok || 0) / st.n * 100) : -1;
  el = document.getElementById('p-w'); if (el) el.textContent = series;
  el = document.getElementById('p-streak'); if (el) el.textContent = rate < 0 ? '–' : rate + '%';
  el = document.getElementById('p-best'); if (el) el.innerHTML = bsn ? bsn + '<span style="font-size:16px;"> /' + MM_SER + '</span>' : '–';
  sn = mmStreakN();
  el = document.getElementById('p-client'); if (el) el.textContent = (st.lt || (typeof st.ls === 'number' && st.i ? mmTitle(Math.min(st.ls, MM_SER), MM_SER) : '')) + (sn ? ((st.lt || st.i) ? ' \u00b7 ' : '') + '\uD83D\uDD25 ' + sn + (sn > 1 ? ' jours' : ' jour') : '');
  lv = Math.min(3, Math.floor(done * 4 / tot)); within = done >= tot ? 1 : (done * 4 / tot - lv);
  el = document.getElementById('p-lvl'); if (el) el.textContent = MM_LVL[lv];
  el = document.getElementById('p-lv-bar'); if (el) el.style.width = Math.round(within * 100) + '%';
  el = document.getElementById('p-lv-text'); if (el) el.textContent = lv >= 3 ? 'Niveau maximum' : 'Prochain niveau : ' + MM_LVL[lv + 1];
  h = '';
  for (k = 0; k < TECH.length; k++) {
    n = (st.tc && st.tc[k]) || 0;
    c = n >= 3 ? ['#DCFCE7', '#15803D', '#15803D', '✓ '] : n >= 1 ? ['#FFE7D3', '#C2410C', '#C2410C', ''] : ['#F4F4F8', '#DADAE3', '#8A8A99', ''];
    if (n >= 3) mast++;
    h += '<span style="display:inline-block;padding:8px 12px;border-radius:20px;background:' + c[0] + ';border:1px solid ' + c[1] + ';color:' + c[2] + ';font-size:13px;font-weight:800;margin:0 6px 8px 0;">' + c[3] + vdEsc(TECH[k].nom) + '</span>';
  }
  el = document.getElementById('p-tech'); if (el) el.innerHTML = h;
  dn = ((st.dd && st.dd.k === dk) ? st.dd.n : 0) + ((d.dd && d.dd.k === dk) ? d.dd.n : 0);
  ex = Math.min(100, Math.round(done / tot * 200));
  h = profObj('Faire 3 séries aujourd\'hui', Math.min(dn, 3), 3)
    + profObj('Obtenir ' + MM_SER + ' / ' + MM_SER, bsn, MM_SER)
    + profObj('Maîtriser les ' + TECH.length + ' techniques', mast, TECH.length)
    + profObj('Atteindre le niveau Expert', ex, 100)
    + profObj('Terminer une première série', Math.min(st.se || 0, 1), 1)
    + profObj('Terminer une série en Difficile', Math.min(d.se || 0, 1), 1)
    + profObj('Obtenir ' + MM_SERD + ' / ' + MM_SERD + ' en Difficile', Math.min(d.bs || 0, MM_SERD), MM_SERD)
    + profObj('Atteindre Intouchable en Difficile', Math.min(d.bs || 0, 5), 5);
  if (dn >= 3) obj++; if (bsn >= MM_SER) obj++; if (mast >= TECH.length) obj++; if (ex >= 100) obj++; if ((st.se || 0) >= 1) obj++;
  if ((d.se || 0) >= 1) obj++; if ((d.bs || 0) >= MM_SERD) obj++; if ((d.bs || 0) >= 5) obj++;
  el = document.getElementById('p-obj'); if (el) el.innerHTML = h;
  el = document.getElementById('p-obj-count'); if (el) el.textContent = obj + ' / 8';
}
function buildProfile() {
  var nm = me.name || '?';
  var ini = nm.substring(0, 2).toUpperCase();
  document.getElementById('p-name').textContent = nm;
  document.getElementById('p-avatar').textContent = ini;
  profMm();
}

function editName() {
  var v = window.prompt('Votre pseudo', me.name || '');
  if (v === null) return;
  v = String(v).replace(/^\s+|\s+$/g, '').substring(0, 20);
  if (!v) return;
  me.name = v;
  saveSession();
  if (window.db) { try { window.db.ref('users/' + myUid + '/name').set(v); } catch(e) {} }
  buildProfile();
}

function loadProfile() {
  if (!window.db) return;
  window.db.ref('users/' + myUid).once('value', function(s) {
    var d = s.val();
    if (!d) return;
    me.cabName = d.cabName || me.cabName; me.cabCode = d.cabCode || me.cabCode; me.cabId = d.cabId || me.cabId;
    if (d.prog) {
      if (!me.prog) me.prog = {};
      Object.keys(d.prog).forEach(function(k) { if ((d.prog[k] || 0) > (me.prog[k] || 0)) me.prog[k] = d.prog[k]; });
      saveSession();
    }
    if (d.deco) {
      var ds = decoState();
      if (d.deco.s) { Object.keys(d.deco.s).forEach(function(k) { if (d.deco.s[k]) ds.s[k] = 1; }); }
      if ((d.deco.q || 0) > (ds.q || 0)) ds.q = d.deco.q;
      if (d.deco.g) { Object.keys(d.deco.g).forEach(function(k) { if ((d.deco.g[k] || 0) > (ds.g[k] || 0)) ds.g[k] = d.deco.g[k]; }); }
      saveSession();
    }
    if (d.mm) {
      var ms = mmState();
      if (d.mm.s) { Object.keys(d.mm.s).forEach(function(k) { if (d.mm.s[k]) ms.s[k] = 1; }); }
      if ((d.mm.n || 0) > (ms.n || 0)) ms.n = d.mm.n;
      if ((d.mm.ok || 0) > (ms.ok || 0)) ms.ok = d.mm.ok;
      if (typeof d.mm.i === 'number' && d.mm.i > (ms.i || 0) && d.mm.o) { ms.o = d.mm.o; ms.i = d.mm.i; ms.ro = d.mm.ro || 0; if (typeof d.mm.se === 'number') { ms.se = d.mm.se; } else { delete ms.se; } ms.sn = (typeof d.mm.sn === 'number') ? d.mm.sn : 0; ms.rs = (typeof d.mm.sn === 'number') ? (d.mm.rs || '') : ''; }
      if ((d.mm.nx || 0) > (ms.nx || 0)) ms.nx = d.mm.nx;
      if ((d.mm.hx || 0) > (ms.hx || 0)) ms.hx = d.mm.hx;
      if (d.mm.dd && (!ms.dd || d.mm.dd.k > ms.dd.k || (d.mm.dd.k === ms.dd.k && d.mm.dd.n > ms.dd.n))) ms.dd = d.mm.dd;
      if ((d.mm.hb || 0) > (ms.hb || 0)) ms.hb = d.mm.hb;
      if (d.mm.hu) ms.hu = 1;
      if (d.mm.d) { if (!ms.d || (d.mm.d.i || 0) > (ms.d.i || 0)) { ms.d = d.mm.d; } else if ((d.mm.d.bs || 0) > (ms.d.bs || 0)) { ms.d.bs = d.mm.d.bs; } }
      if (d.mm.sk && (!ms.sk || (d.mm.sk.t || 0) > (ms.sk.t || 0))) { ms.sk = d.mm.sk; }
      if (d.mm.lt && !ms.lt) { ms.lt = d.mm.lt; }
      if ((d.mm.bs || 0) > (ms.bs || 0)) ms.bs = d.mm.bs;
      if (typeof ms.ls !== 'number' && typeof d.mm.ls === 'number') ms.ls = d.mm.ls;
      if (d.mm.tc) { if (!ms.tc) ms.tc = {}; Object.keys(d.mm.tc).forEach(function(k) { if ((d.mm.tc[k] || 0) > (ms.tc[k] || 0)) ms.tc[k] = d.mm.tc[k]; }); }
      saveSession();
    }
    buildProfile();
  });
}
function logout() {
  localStorage.removeItem('dbrief_user');
  me = { name:'', email:'', wins:0, duels:0, cabId:'', cabName:'', cabCode:'', favSeries:[], onboarded:false };
  myUid = 'u' + Math.random().toString(36).substr(2, 9);
  go('splash');
}

function vdEsc(t) {
  return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function vdAgo(ts) {
  var m = Math.floor((Date.now() - (ts || 0)) / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return 'il y a ' + m + ' min';
  if (m < 1440) return 'il y a ' + Math.floor(m / 60) + ' h';
  return 'il y a ' + Math.floor(m / 1440) + ' j';
}
function vdSide(label, color, p) {
  var name = (p && p.name) ? vdEsc(p.name) : '—';
  var txt = (p && p.text) ? vdEsc(p.text) : '';
  return '<div style="flex:1;min-width:0;padding:12px;background:#F4F4F8;border:1px solid #DADAE3;border-radius:14px;">'
    + '<div style="font-size:11px;font-weight:800;color:' + color + ';letter-spacing:1.5px;margin-bottom:2px;">' + label + '</div>'
    + '<div style="font-size:15px;font-weight:900;color:#14141F;margin-bottom:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + name + '</div>'
    + (txt ? '<div style="font-size:13px;color:#3A3A4A;line-height:1.45;max-height:58px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;">' + txt + '</div>' : '')
    + '</div>';
}
function loadPublicDuels() {
  if (!window.db) return;
  window.db.ref('public-duels').orderByChild('publishedAt').limitToLast(30).on('value', function(s) {
    var d = s.val(), feed = document.getElementById('vd-feed');
    if (!feed) return;
    feed.innerHTML = '';
    var emptyHtml = '<div style="text-align:center;padding:48px 28px;">'
      + '<div style="font-size:44px;line-height:1;margin-bottom:14px;">⚖️</div>'
      + '<div style="font-size:20px;font-weight:900;color:#14141F;margin-bottom:8px;line-height:1.2;">Aucun verdict pour l\'instant</div>'
      + '<div style="font-size:14px;color:#3A3A4A;line-height:1.5;margin-bottom:22px;">Les duels publics apparaissent ici. Lance le premier et laisse le public trancher.</div>'
      + '<button type="button" onclick="switchTab(\'home\')" style="min-height:52px;padding:0 30px;border:none;border-radius:16px;background:linear-gradient(90deg,#C2410C,#C8480E);color:#fff;font-family:Outfit,sans-serif;font-size:16px;font-weight:800;cursor:pointer;">Lancer un duel</button>'
      + '</div>';
    if (!d) { feed.innerHTML = emptyHtml; return; }
    var shown = 0;
    Object.keys(d).reverse().forEach(function(k) {
      var v = d[k];
      if (!v || !v.publishedAt) return;
      var cKey = k.split('_')[0];
      var validCase = false;
      for (var ck in CASES) { if (v.caseName === CASES[ck].n || ck === cKey) { validCase = true; break; } }
      if (!validCase) return;
      shown++;
      var votes = v.votes ? Object.keys(v.votes).length : 0;
      var rem = v.voteEnds ? v.voteEnds - Date.now() : 0;
      var isLive = rem > 0 && !(v.result && v.result.decision);
      var defVotes = 0, accVotes = 0;
      if (v.votes) { Object.keys(v.votes).forEach(function(uid) { if (v.votes[uid] && v.votes[uid].side === 'defense') defVotes++; else accVotes++; }); }
      var total = defVotes + accVotes || 1;
      var defPct = Math.round(defVotes / total * 100);
      var accPct = 100 - defPct;
      var cid = cKey.replace(/[^a-zA-Z0-9_]/g, '');
      var card = document.createElement('div');
      card.style.cssText = 'margin:0 16px 14px;padding:16px;border:1px solid #DADAE3;border-radius:20px;background:#FFFFFF;';
      var html = '';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;"><span style="font-size:11px;font-weight:800;color:#C2410C;letter-spacing:1.5px;">' + vdEsc((v.caseType || '').toUpperCase()) + '</span>';
      html += isLive
        ? '<span style="font-size:11px;font-weight:800;color:#C2410C;">Vote ouvert</span>'
        : '<span style="font-size:12px;color:#4A4A5A;">' + vdAgo(v.publishedAt) + '</span>';
      html += '</div>';
      html += '<div style="font-size:20px;font-weight:900;color:#14141F;margin-bottom:12px;line-height:1.15;">' + vdEsc(v.caseName || '') + '</div>';
      html += '<div style="display:flex;gap:8px;margin-bottom:12px;">' + vdSide('DÉFENSE', '#15803D', v.defense) + vdSide('ACCUSATION', '#C01B2D', v.accusation) + '</div>';
      if (votes > 0) {
        html += '<div style="display:flex;height:8px;border-radius:4px;overflow:hidden;margin-bottom:6px;background:#DADAE3;"><div style="width:' + defPct + '%;background:#15803D;"></div><div style="width:' + accPct + '%;background:#C01B2D;"></div></div>'
          + '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;margin-bottom:12px;"><span style="color:#15803D;">' + defPct + '% Défense</span><span style="color:#4A4A5A;font-weight:700;">' + votes + ' vote' + (votes > 1 ? 's' : '') + '</span><span style="color:#C01B2D;">' + accPct + '% Accusation</span></div>';
      }
      if (v.result && v.result.decision) {
        var guilty = v.result.decision === 'COUPABLE';
        html += '<div style="display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:14px;background:#F4F4F8;border:1px solid #DADAE3;font-size:18px;font-weight:900;letter-spacing:2px;color:' + (guilty ? '#C01B2D' : '#15803D') + ';">' + vdEsc(v.result.decision) + '</div>';
      } else if (isLive) {
        html += '<button type="button" onclick="spectateDuel(\'' + vdEsc(k) + '\',\'' + cid + '\')" style="width:100%;min-height:48px;border:none;border-radius:14px;background:linear-gradient(90deg,#C2410C,#C8480E);color:#fff;font-family:Outfit,sans-serif;font-size:16px;font-weight:800;cursor:pointer;">Voter maintenant</button>';
      }
      card.innerHTML = html;
      feed.appendChild(card);
    });
    if (!shown) feed.innerHTML = emptyHtml;
    feed.style.paddingBottom = '90px';
  });
}

function loadLiveDuels(){
  if (!window.db) return;
  if (window._liveListRef) { try { window._liveListRef.off(); } catch(e){} }
  window._liveListRef = window.db.ref('live-duels').limitToLast(20);
  window._liveListRef.on('value', function(s){
    var d = s.val() || {}, keys = Object.keys(d), now = Date.now(), shown = 0, html = '';
    for (var i = keys.length - 1; i >= 0; i--){
      var k = keys[i], v = d[k];
      if (!v || !v.startedAt || (now - v.startedAt) > 8 * 60000) continue;
      shown++;
      var cid = (v.caseId || '').replace(/[^a-zA-Z0-9_]/g, '');
      html += '<div onclick="spectateDuel(\'' + k + '\',\'' + cid + '\')" style="margin:0 16px 12px;padding:16px;border-radius:20px;background:#F4F4F8;border:1.5px solid #C2410C;cursor:pointer;">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:11px;font-weight:800;letter-spacing:1.5px;color:#C2410C;">' + vdEsc((v.caseType || '').toUpperCase()) + '</span><span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:#C01B2D;"><span style="width:8px;height:8px;border-radius:50%;background:#C01B2D;display:inline-block;animation:pulse 1.5s infinite;"></span>EN DIRECT</span></div>'
        + '<div style="font-size:18px;font-weight:900;color:#14141F;margin-bottom:10px;line-height:1.15;">' + vdEsc(v.caseName || '') + '</div>'
        + '<div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800;margin-bottom:12px;"><span style="color:#15803D;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + vdEsc(v.defName || 'Défense') + '</span><span style="color:#4A4A5A;font-size:12px;">VS</span><span style="color:#C01B2D;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + vdEsc(v.accName || 'Accusation') + '</span></div>'
        + '<div style="display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:14px;background:linear-gradient(90deg,#C2410C,#C8480E);color:#fff;font-size:16px;font-weight:800;">Regarder et voter</div>'
        + '</div>';
    }
    var box = document.getElementById('live-list');
    if (box) box.innerHTML = shown > 0 ? ('<div style="padding:8px 24px 10px;font-size:12px;font-weight:800;letter-spacing:2px;color:#14141F;">EN DIRECT MAINTENANT</div>' + html) : '';
    var hb = document.getElementById('home-live');
    if (hb){ hb.style.display = shown > 0 ? 'flex' : 'none'; var ht = document.getElementById('home-live-txt'); if (ht) ht.textContent = shown > 1 ? (shown + ' duels en direct') : 'Un duel en direct — regarde'; }
  });
}

function loadFeed() {
  if (!window.db) return;
  var fb = document.getElementById('feed-banner');
  if (!fb) return;
  window.db.ref('public-duels').orderByChild('publishedAt').limitToLast(10).once('value', function(s) {
    var d = s.val();
    fb.innerHTML = '';
    if (!d) return;
    Object.keys(d).reverse().forEach(function(k) {
      var v = d[k];
      if (!v.result) return;
      var fi = document.createElement('div');
      fi.className = 'feed-item';
      fi.onclick = function() { switchTab('verdicts'); };
      var ago = Math.floor((Date.now() - (v.publishedAt || 0)) / 60000);
      var timeStr = ago < 60 ? ago + 'min' : Math.floor(ago / 60) + 'h';
      fi.innerHTML = '<div style="font-size:12px;font-weight:800">' + (v.caseName || '') + '</div><div style="font-size:14px;font-weight:900;color:' + (v.result.decision === 'COUPABLE' ? '#FF4757' : '#4ECB71') + '">' + v.result.decision + '</div><div style="font-size:10px;color:#3A3A4A">il y a ' + timeStr + '</div>';
      fb.appendChild(fi);
    });
  });
}

function initMainApp() {
  try {
    var s = localStorage.getItem('dbrief_user');
    if (s) {
      try {
        var u = JSON.parse(s);
        if (u && u.name) {
          Object.assign(me, u);
          if (u.uid) myUid = u.uid;
          if (window.firebaseLoaded) {
            loadDuelDuJour(function() {
              buildHome(); buildProfile();
              if (typeof startPresence === 'function') startPresence();
              if (!me.onboarded) { buildClientSelect(); go('client-select'); }
              else switchTab('mmh');
            });
          } else if (!me.onboarded) { buildClientSelect(); go('client-select'); }
          else { buildHome(); buildProfile(); switchTab('mmh'); }
          return;
        }
      } catch(e) { console.log('Erreur de session :', e); }
    }
    mmVisitorStart();
  } catch(e) { console.log('Erreur init :', e); go('splash'); }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(function(err) { console.log('ServiceWorker registration failed: ', err); });
  }
}


// ====================== ESPACE ADMIN ======================
var ADMIN_HASH = "hbr2ezs";
var adminAuthed = false;

function getAdminState() {
  var cases = {}, disabled = [];
  try {
    var ad = ADMIN_DATA || {};
    var adc = ad.cases || {};
    Object.keys(adc).forEach(function(k){ cases[k] = adc[k]; });
    (ad.disabled || []).forEach(function(k){ if (disabled.indexOf(k) < 0) disabled.push(k); });
  } catch(e) {}
  try {
    var lc = JSON.parse(localStorage.getItem('dbrief_admin_cases') || '{}');
    Object.keys(lc).forEach(function(k){ cases[k] = lc[k]; });
    var ld = JSON.parse(localStorage.getItem('dbrief_admin_disabled') || '[]');
    ld.forEach(function(k){ if (disabled.indexOf(k) < 0) disabled.push(k); });
  } catch(e) {}
  return { cases: cases, disabled: disabled };
}

function applyAdminCases() {
  var st = getAdminState();
  Object.keys(st.cases).forEach(function(k){
    var x = st.cases[k];
    CASES[k] = { pt:120, wt:120, vd:10800000, n:x.n, t:x.t, q:(x.q||x.re||x.n), dos:(x.dos||x.q||x.re||''), bd:(x.bd||''), ba:(x.ba||''), jm:!!x.jm, re:(x.re||x.q||''), acc:(x.acc||''), def:(x.def||'') };
  });
  st.disabled.forEach(function(k){ if (CASES[k]) delete CASES[k]; });
}

function rebuildCases() {
  CASES = {};
  Object.keys(ALL_CASES).forEach(function(k){
    CASES[k] = ALL_CASES[k];
    if (CHARGES[k]) { CASES[k].re = CHARGES[k].re; CASES[k].acc = CHARGES[k].acc; CASES[k].def = CHARGES[k].def; }
  });
  applyAdminCases();
  caseKeys = Object.keys(CASES);
  allSeries = [];
  caseKeys.forEach(function(k){ var t = CASES[k].t; if (allSeries.indexOf(t) === -1) allSeries.push(t); });
  try { if (me && me.email) { buildHome(); } } catch(e) {}
}

function openAdminGate() {
  var i = document.getElementById('admin-code-input'); if (i) i.value = '';
  var e = document.getElementById('admin-gate-err'); if (e) e.textContent = '';
  if (adminAuthed) { adminRender(); go('admin'); } else { go('admin-gate'); }
}

function adminCurrentHash() {
  try { var h = localStorage.getItem('dbrief_admin_hash'); if (h) return h; } catch(e) {}
  return ADMIN_HASH;
}

function adminLogin() {
  var v = (document.getElementById('admin-code-input').value || '');
  if (hashPwd(v) === adminCurrentHash()) {
    adminAuthed = true;
    adminRender();
    go('admin');
  } else {
    var e = document.getElementById('admin-gate-err');
    if (e) e.textContent = 'Code incorrect. Réessayez.';
  }
}

function adminExit() {
  try { window.location.hash = ''; } catch(e) {}
  window.location.reload();
}

function adminChangeCode() {
  var n = prompt('Nouveau code d\'acces (stocke sur cet appareil) :');
  if (n && n.length >= 3) {
    try { localStorage.setItem('dbrief_admin_hash', hashPwd(n)); alert('Code mis a jour sur cet appareil.'); } catch(e) {}
  }
}

function setVal(id, v){ var e = document.getElementById(id); if (e) e.value = (v == null ? '' : v); }
function getVal(id){ var e = document.getElementById(id); return e ? (e.value || '') : ''; }

function adminRender() {
  var st = getAdminState();
  var list = document.getElementById('admin-list');
  if (!list) return;
  var union = {};
  Object.keys(ALL_CASES).forEach(function(k){ union[k] = 1; });
  Object.keys(st.cases).forEach(function(k){ union[k] = 1; });
  var h = '';
  Object.keys(union).forEach(function(k){
    var isCustom = !!st.cases[k];
    var isOff = st.disabled.indexOf(k) > -1;
    var c = CASES[k] || ALL_CASES[k] || st.cases[k] || {};
    var ch = CHARGES[k] || {};
    var name = c.n || k;
    var serie = c.t || '';
    var acc = c.acc || ch.acc || '';
    var def = c.def || ch.def || '';
    h += '<div class="adm-row' + (isOff ? ' adm-off' : '') + '">';
    h += '<div style="flex:1;min-width:0;">';
    h += '<div class="adm-tag">' + serie + (isCustom ? ' \u2022 perso' : '') + (isOff ? ' \u2022 masquee' : '') + '</div>';
    h += '<div class="adm-name">' + name + '</div>';
    if (acc || def) h += '<div class="adm-sub">' + acc + ' accuse ' + def + '</div>';
    h += '</div>';
    h += '<div class="adm-btns">';
    h += '<button class="adm-b" onclick="adminEditCase(\'' + k + '\')">Modifier</button>';
    h += '<button class="adm-b" onclick="adminToggleDisable(\'' + k + '\')">' + (isOff ? 'Afficher' : 'Masquer') + '</button>';
    if (isCustom) h += '<button class="adm-b adm-bd" onclick="adminDeleteCase(\'' + k + '\')">Suppr</button>';
    h += '</div></div>';
  });
  list.innerHTML = h;
  var f = document.getElementById('admin-form'); if (f) f.style.display = 'none';
  var x = document.getElementById('admin-export'); if (x) x.style.display = 'none';
}

function adminNewCase() {
  setVal('af-key',''); setVal('af-name',''); setVal('af-serie',''); setVal('af-acc',''); setVal('af-def','');
  setVal('af-q',''); setVal('af-re',''); setVal('af-dos',''); setVal('af-bd',''); setVal('af-ba','');
  var jm = document.getElementById('af-jm'); if (jm) jm.checked = false;
  var t = document.getElementById('admin-form-title'); if (t) t.textContent = 'Nouvelle affaire';
  document.getElementById('admin-form').style.display = 'block';
  document.getElementById('admin-export').style.display = 'none';
  document.getElementById('admin-form').scrollIntoView();
}

function adminEditCase(key) {
  var st = getAdminState();
  var c = st.cases[key] || CASES[key] || ALL_CASES[key] || {};
  var ch = CHARGES[key] || {};
  setVal('af-key', key);
  setVal('af-name', c.n || '');
  setVal('af-serie', c.t || '');
  setVal('af-acc', c.acc || ch.acc || '');
  setVal('af-def', c.def || ch.def || '');
  setVal('af-q', c.q || '');
  setVal('af-re', c.re || ch.re || '');
  setVal('af-dos', c.dos || '');
  setVal('af-bd', c.bd || '');
  setVal('af-ba', c.ba || '');
  var jm = document.getElementById('af-jm'); if (jm) jm.checked = !!c.jm;
  var t = document.getElementById('admin-form-title'); if (t) t.textContent = 'Modifier : ' + (c.n || key);
  document.getElementById('admin-form').style.display = 'block';
  document.getElementById('admin-export').style.display = 'none';
  document.getElementById('admin-form').scrollIntoView();
}

function adminSaveCase() {
  var key = (getVal('af-key') || '').trim().replace(/[^a-zA-Z0-9_]/g, '');
  if (!key) { key = 'perso_' + Date.now().toString(36); }
  var obj = {
    n: getVal('af-name').trim(), t: getVal('af-serie').trim(),
    acc: getVal('af-acc').trim(), def: getVal('af-def').trim(),
    q: getVal('af-q').trim(), re: getVal('af-re').trim(), dos: getVal('af-dos').trim(),
    bd: getVal('af-bd').trim(), ba: getVal('af-ba').trim(),
    jm: document.getElementById('af-jm').checked
  };
  if (!obj.n || !obj.t || !obj.re) { alert('Le nom, la serie et les faits reproches sont obligatoires.'); return; }
  var lc = {}; try { lc = JSON.parse(localStorage.getItem('dbrief_admin_cases') || '{}'); } catch(e) {}
  lc[key] = obj;
  try { localStorage.setItem('dbrief_admin_cases', JSON.stringify(lc)); } catch(e) { alert('Erreur de sauvegarde.'); return; }
  rebuildCases();
  adminRender();
  alert('Affaire enregistree. Apercu actif sur cet appareil.');
}

function adminDeleteCase(key) {
  if (!confirm('Supprimer cette affaire personnalisee ?')) return;
  var lc = {}; try { lc = JSON.parse(localStorage.getItem('dbrief_admin_cases') || '{}'); } catch(e) {}
  if (lc[key]) { delete lc[key]; try { localStorage.setItem('dbrief_admin_cases', JSON.stringify(lc)); } catch(e) {} }
  rebuildCases();
  adminRender();
}

function adminToggleDisable(key) {
  var ld = []; try { ld = JSON.parse(localStorage.getItem('dbrief_admin_disabled') || '[]'); } catch(e) {}
  var i = ld.indexOf(key);
  if (i > -1) { ld.splice(i, 1); } else { ld.push(key); }
  try { localStorage.setItem('dbrief_admin_disabled', JSON.stringify(ld)); } catch(e) {}
  rebuildCases();
  adminRender();
}

function adminExport() {
  var st = getAdminState();
  var code = 'var ADMIN_DATA = ' + JSON.stringify({ cases: st.cases, disabled: st.disabled }) + ';';
  var ta = document.getElementById('admin-export-text'); if (ta) ta.value = code;
  document.getElementById('admin-export').style.display = 'block';
  document.getElementById('admin-form').style.display = 'none';
  document.getElementById('admin-export').scrollIntoView();
}



// =====================================================
// DUEL EN DIRECT (tour par tour, synchronisé Firebase)
// =====================================================
var LD_ROUNDS = 3, LD_TURN = 120, LD_GRACE = 6;
var ldTimer = null, ldRoles = null, ldActed = '', ldBot = '', ldDoneShown = false;
var _myVote = null;

function ldCardsFor(role){
  var d = (typeof DUEL_ARGS !== 'undefined' && DUEL_ARGS[curCase]) ? DUEL_ARGS[curCase][(role === 'accusation') ? 'acc' : 'def'] : null;
  return d || [];
}
function ldStrength(card, idx){
  if (card && typeof card.q === 'number') return card.q;
  if (card && card.reco) return 4.2;
  return idx === 1 ? 3.5 : 3.1;
}
// Dérive tout l'état du duel à partir des coups joués (identique sur les 2 clients)
function ldState(live){
  live = live || {};
  var moves = live.moves || {};
  var order = ['accusation', 'defense']; // l'accusation ouvre, la défense répond
  var g = 50, lastMove = null, lastTs = live.startedAt || 0;
  var used = { accusation: [], defense: [] };
  for (var r = 1; r <= LD_ROUNDS; r++){
    var mr = moves[r] || {};
    for (var oi = 0; oi < order.length; oi++){
      var role = order[oi];
      var mv = mr[role];
      if (mv){
        var sh = Math.round(((typeof mv.str === 'number' ? mv.str : 3) - 3) * 6);
        g += (role === 'defense') ? sh : -sh;
        if (g < 5) g = 5; if (g > 95) g = 95;
        if (typeof mv.idx === 'number') used[role].push(mv.idx);
        lastMove = { role: role, lab: mv.lab, text: mv.text, c: mv.c };
        lastTs = mv.ts || lastTs;
      } else {
        return { phase: 'play', round: r, active: role, prevTs: lastTs || (live.startedAt || Date.now()), gauge: g, used: used, lastMove: lastMove, lastTs: lastTs };
      }
    }
  }
  return { phase: 'done', round: LD_ROUNDS, active: null, prevTs: lastTs, gauge: g, used: used, lastMove: lastMove, lastTs: lastTs };
}

function startLiveDuel(){
  clearInterval(prepI);
  if (!window.db || !currentRoom || !CASES[curCase]) { go('home'); return; }
  ldResetUi(); ldDoneShown = false; ldActed = ''; ldBot = ''; window._live = null; window._specVotes = { def: 0, acc: 0 }; _myVote = null;
  var c = CASES[curCase];
  var cn = c.n.split(' vs ');
  var ce = document.getElementById('ld-client'); if (ce) ce.textContent = (c.def || cn[0] || '');
  var se = document.getElementById('ld-serie'); if (se) se.textContent = c.t || '';
  var re = document.getElementById('ld-role');
  if (re){ re.textContent = (myRole === 'defense') ? 'Vous : DÉFENSE' : "Vous : ACCUSATION"; re.style.color = (myRole === 'defense') ? '#C2410C' : '#6D28D9'; }
  hideLiveVerdict();
  go('live-duel');
  // on n'a plus besoin du listener d'attente : on le détache
  window.db.ref('rooms/' + currentRoom + '/roles').off('value');
  window.db.ref('rooms/' + currentRoom + '/roles').once('value', function(s){ ldRoles = s.val() || {}; });
  // démarre l'horloge commune (une seule fois)
  var liveRef = window.db.ref('rooms/' + currentRoom + '/live');
  liveRef.child('startedAt').transaction(function(cur){ return cur ? cur : Date.now(); });
  if (window._ldRef) { try { window._ldRef.off(); } catch(e){} }
  window._ldRef = liveRef;
  window._ldRef.on('value', function(s){ window._live = s.val() || {}; ldRender(); });
  ldAttachVotes();
  clearInterval(ldTimer);
  ldTimer = setInterval(ldTick, 300);
  ldRender();
}

// ===== Mode spectateur : rejoindre un duel en cours pour voter =====
function spectateDuel(room, caseId){
  if (!window.db || !room) return;
  if (typeof ldTimer !== 'undefined' && ldTimer) { clearInterval(ldTimer); ldTimer = null; }
  if (window._ldRef) { try { window._ldRef.off(); } catch(e){} window._ldRef = null; }
  if (window._ldVotesRef) { try { window._ldVotesRef.off(); } catch(e){} window._ldVotesRef = null; }
  currentRoom = room; myRole = 'spectator';
  ldResetUi(); ldDoneShown = false; window._live = null; window._specVotes = { def: 0, acc: 0 }; _myVote = null;
  window.db.ref('rooms/' + room).once('value', function(s){
    var rm = s.val() || {}, cs = (caseId && CASES[caseId]) ? caseId : (rm.caseId || '');
    if (!cs || !CASES[cs]){ alert("Ce duel n'est plus disponible."); currentRoom = null; myRole = ''; switchTab('verdicts'); return; }
    curCase = cs; ldRoles = rm.roles || {};
    var c = CASES[cs];
    var ce = document.getElementById('ld-client'); if (ce) ce.textContent = (c.def || c.n.split(' vs ')[0] || '');
    var se = document.getElementById('ld-serie'); if (se) se.textContent = c.t || '';
    var re = document.getElementById('ld-role'); if (re){ re.textContent = 'Vous regardez ce duel'; re.style.color = '#4A4A5A'; }
    hideLiveVerdict();
    go('live-duel');
    window._ldRef = window.db.ref('rooms/' + room + '/live');
    window._ldRef.on('value', function(s2){ window._live = s2.val() || {}; ldRender(); });
    ldAttachVotes();
    clearInterval(ldTimer);
    ldTimer = setInterval(ldTick, 300);
    ldRender();
  });
}

function ldGaugePct(st){
  var spec = window._specVotes || { def: 0, acc: 0 };
  var net = (spec.def || 0) - (spec.acc || 0);
  var g = Math.round((st.gauge || 50) + net * 4);
  if (g < 5) g = 5; if (g > 95) g = 95;
  return g;
}
function ldPaintGauge(){
  var st = ldState(window._live || {});
  var pct = ldGaugePct(st);
  var f = document.getElementById('ld-fill'); if (f) f.style.width = pct + '%';
  var mk = document.getElementById('ld-mark'); if (mk){
    mk.style.left = pct + '%';
    if (_ldPrevPct !== -1 && _ldPrevPct !== pct){ mk.className = 'ld-mark'; void mk.offsetWidth; mk.className = 'ld-mark bump'; }
  }
  _ldPrevPct = pct;
  var gd = document.getElementById('ld-gd'); if (gd) gd.textContent = pct + '%';
  var ga = document.getElementById('ld-ga'); if (ga) ga.textContent = (100 - pct) + '%';
}
function ldAttachVotes(){
  if (!window.db || !currentRoom) return;
  if (window._ldVotesRef) { try { window._ldVotesRef.off(); } catch(e){} }
  window._ldVotesRef = window.db.ref('public-duels/' + currentRoom + '/votes');
  window._ldVotesRef.on('value', function(s){
    var v = s.val() || {}, ks = Object.keys(v), def = 0, acc = 0;
    for (var i = 0; i < ks.length; i++){ if (v[ks[i]] && v[ks[i]].side === 'defense') def++; else acc++; }
    window._specVotes = { def: def, acc: acc };
    ldPaintGauge();
    var sp = document.getElementById('ld-spec'); if (sp) sp.textContent = (def + acc) > 0 ? ((def + acc) + ' spectateur' + ((def + acc) > 1 ? 's' : '') + ' · ' + def + '-' + acc) : '';
  });
}
function ldMarkVote(){
  var d = document.getElementById('sv-def'), a = document.getElementById('sv-acc');
  if (d) d.className = 'ld-vote def' + (_myVote === 'defense' ? ' on' : '');
  if (a) a.className = 'ld-vote acc' + (_myVote === 'accusation' ? ' on' : '');
}
function spectatorVote(side){
  if (!window.db || !currentRoom) return;
  _myVote = side;
  window.db.ref('public-duels/' + currentRoom + '/votes/' + myUid).set({ side: side, ts: Date.now() });
  ldMarkVote();
}
var _ldKey = '', _ldRoundSeen = 0, _ldMoveKey = '', _ldSent = '', _ldTypeAt = 0, _ldTypSeen = { v: 0, at: 0 }, _ldTypHtml = '', _ldBannerT = null, _ldPrevPct = -1;
function ldResetUi(){
  _ldKey = ''; _ldRoundSeen = 0; _ldMoveKey = ''; _ldSent = ''; _ldTypeAt = 0; _ldTypSeen = { v: 0, at: 0 }; _ldTypHtml = ''; _ldPrevPct = -1;
  if (_ldBannerT){ clearTimeout(_ldBannerT); _ldBannerT = null; }
  var b = document.getElementById('ld-banner'); if (b) b.className = 'ld-banner';
}
function ldFmt(sec){ var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
function ldCustomCount(){
  var t = document.getElementById('ld-custom'), c = document.getElementById('ld-custom-count');
  if (!t) return;
  var n = t.value.length;
  if (c){
    c.textContent = n + '/300';
    c.className = 'ld-count' + (n >= 300 ? ' max' : (n >= 260 ? ' near' : ''));
  }
  var bar = document.getElementById('ld-cfill'); if (bar) bar.style.width = Math.min(100, Math.round(n / 3)) + '%';
  t.className = 'ld-ta';
  var hint = document.getElementById('ld-hint'); if (hint && hint.getAttribute('data-err')){ hint.removeAttribute('data-err'); hint.className = 'ld-hint'; hint.textContent = ''; }
  t.style.height = 'auto';
  t.style.height = Math.min(Math.max(t.scrollHeight + 2, 132), 240) + 'px';
  var now = Date.now();
  if (n > 0 && now - _ldTypeAt > 2500 && window.db && currentRoom && myRole !== 'spectator'){
    _ldTypeAt = now;
    try { window.db.ref('rooms/' + currentRoom + '/live/typing/' + myRole).set(now); } catch(e){}
  }
}
function ldKey(ev){
  if (ev && ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)){ ev.preventDefault(); ldSubmitCustom(); }
}
function ldFocus(t){
  setTimeout(function(){ try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch(e){} }, 350);
}
function ldSubmitCustom(){
  var st = ldState(window._live || {});
  if (st.active !== myRole || st.phase === 'done') return;
  var sentKey = st.round + ':' + st.active;
  if (_ldSent === sentKey) return;
  var t = document.getElementById('ld-custom'); if (!t) return;
  var txt = (t.value || '').trim();
  if (!txt){
    t.className = 'ld-ta err';
    var hint = document.getElementById('ld-hint');
    if (hint){ hint.setAttribute('data-err', '1'); hint.className = 'ld-hint err'; hint.textContent = 'Écrivez au moins une phrase avant de plaider.'; }
    try { t.focus(); } catch(e){}
    return;
  }
  if (txt.length > 300) txt = txt.substring(0, 300);
  if (typeof cleanMsg === 'function') txt = cleanMsg(txt);
  ldActed = sentKey;
  _ldSent = sentKey;
  var btn = document.getElementById('ld-send'); if (btn){ btn.disabled = true; btn.textContent = 'Envoyé ✓'; }
  t.readOnly = true; try { t.blur(); } catch(e){}
  var lab = (myRole === 'accusation') ? 'Réquisitoire' : 'Plaidoirie';
  var col = (myRole === 'defense') ? '#C2410C' : '#6D28D9';
  window.db.ref('rooms/' + currentRoom + '/live/moves/' + st.round + '/' + myRole).set({
    idx: -1, lab: lab, text: txt, c: col, str: 3.5, ts: Date.now()
  }, function(err){
    if (err){
      _ldSent = ''; ldActed = '';
      var b2 = document.getElementById('ld-send'); if (b2){ b2.disabled = false; b2.textContent = 'Plaider →'; }
      var t2 = document.getElementById('ld-custom'); if (t2) t2.readOnly = false;
      var h2 = document.getElementById('ld-hint'); if (h2){ h2.setAttribute('data-err', '1'); h2.className = 'ld-hint err'; h2.textContent = 'Envoi impossible, réessayez.'; }
    }
  });
}

function ldShowBanner(st){
  var b = document.getElementById('ld-banner'); if (!b) return;
  var last = (st.round === LD_ROUNDS);
  b.innerHTML = '<div class="k">' + (last ? 'Manche finale' : ('Manche ' + st.round + ' sur ' + LD_ROUNDS)) + '</div>'
    + '<div class="s">' + (last ? 'La dernière plaidoirie pèse dans le verdict' : 'Chaque argument fait bouger la jauge') + '</div>';
  b.className = 'ld-banner';
  void b.offsetWidth;
  b.className = 'ld-banner show' + (last ? ' last' : '');
  if (_ldBannerT) clearTimeout(_ldBannerT);
  _ldBannerT = setTimeout(function(){ b.className = 'ld-banner'; _ldBannerT = null; }, 2100);
}
function ldPaintPips(st){
  var el = document.getElementById('ld-pips'); if (!el) return;
  var h = '';
  for (var r = 1; r <= LD_ROUNDS; r++){
    var c = (st.phase === 'done' || r < st.round) ? 'done' : (r === st.round ? 'cur' : '');
    h += '<span class="ld-pip ' + c + '"></span>';
  }
  if (el.getAttribute('data-h') !== h){ el.innerHTML = h; el.setAttribute('data-h', h); }
}
function ldPaintTyping(live, st){
  var el = document.getElementById('ld-typ'); if (!el || !st.active) return;
  var v = (live && live.typing && live.typing[st.active]) || 0;
  if (v && v !== _ldTypSeen.v){ _ldTypSeen = { v: v, at: Date.now() }; }
  var bot = !!(ldRoles && ldRoles[st.active] && ldRoles[st.active].uid === 'bot');
  var who = (myRole === 'spectator') ? (st.active === 'defense' ? 'La défense' : "L'accusation") : 'Votre adversaire';
  var typing = !bot && _ldTypSeen.at && (Date.now() - _ldTypSeen.at < 5000);
  var h = '<span class="ld-dots' + ((typing || bot) ? ' on' : '') + '"><i></i><i></i><i></i></span><span>' + who + (typing ? ' écrit…' : (bot ? ' prépare sa réponse…' : ' réfléchit…')) + '</span>';
  if (h !== _ldTypHtml){ _ldTypHtml = h; el.className = 'ld-typ' + (typing ? ' on' : ''); el.innerHTML = h; }
}

function ldRender(){
  var pg = document.getElementById('live-duel');
  if (!pg || !pg.classList.contains('on')) return;
  var live = window._live || {};
  var st = ldState(live);
  ldPaintGauge();
  ldPaintPips(st);
  var mn = document.getElementById('ld-manche');
  if (mn) mn.textContent = (st.phase === 'done') ? 'Verdict' : ('Manche ' + st.round + '/' + LD_ROUNDS + (st.round === LD_ROUNDS ? ' · finale' : ''));
  var arg = document.getElementById('ld-arg'), who = document.getElementById('ld-who'), tag = document.getElementById('ld-tag'), txt = document.getElementById('ld-txt');
  var mk = st.lastMove ? (st.lastMove.role + '|' + st.lastMove.text) : 'start';
  if (mk !== _ldMoveKey){
    var fresh = (_ldMoveKey !== '');
    _ldMoveKey = mk;
    if (st.lastMove){
      arg.className = 'ld-arg ' + (st.lastMove.role === 'defense' ? 'def' : 'acc');
      who.textContent = (st.lastMove.role === 'defense') ? 'Défense' : 'Accusation';
      tag.textContent = st.lastMove.lab || '';
      txt.textContent = '« ' + st.lastMove.text + ' »';
    } else {
      arg.className = 'ld-arg';
      who.textContent = 'Le duel commence';
      tag.textContent = (CASES[curCase] || {}).t || '';
      txt.textContent = (CASES[curCase] || {}).q || '';
    }
    if (fresh){ void arg.offsetWidth; arg.className += ' fade'; }
    txt.scrollTop = 0;
  }
  if (st.phase === 'done'){
    clearInterval(ldTimer); ldTimer = null;
    var bc = document.getElementById('ld-cards'); if (bc) bc.innerHTML = '';
    var tn0 = document.getElementById('ld-turn'); if (tn0) tn0.innerHTML = '';
    var tf0 = document.getElementById('ld-tfill'); if (tf0) tf0.style.width = '0%';
    _ldKey = 'done';
    if (!ldDoneShown){ ldDoneShown = true; ldFinish(st, live); }
    return;
  }
  var key = (myRole === 'spectator' ? 'S' : myRole.charAt(0)) + st.round + st.active;
  if (key === _ldKey){ ldPaintTyping(live, st); return; } // ne jamais reconstruire : le texte en cours doit rester intact
  _ldKey = key;
  _ldTypSeen = { v: (live.typing && live.typing[st.active]) || 0, at: 0 }; _ldTypHtml = '';
  if (st.round !== _ldRoundSeen){ _ldRoundSeen = st.round; ldShowBanner(st); }
  var turn = document.getElementById('ld-turn'), box = document.getElementById('ld-cards');
  if (myRole === 'spectator'){
    turn.innerHTML = 'Votez : qui plaide le mieux ? <span class="ld-cd" id="ld-cd"></span>';
    box.innerHTML = '<div class="ld-typ" id="ld-typ"></div>'
      + '<div class="ld-votes">'
      + '<button type="button" id="sv-def" class="ld-vote def" onclick="spectatorVote(\'defense\')">Défense</button>'
      + '<button type="button" id="sv-acc" class="ld-vote acc" onclick="spectatorVote(\'accusation\')">Accusation</button>'
      + '</div>';
    ldMarkVote();
    ldPaintTyping(live, st);
    return;
  }
  var myTurn = (st.active === myRole);
  if (myTurn){
    var last = (st.round === LD_ROUNDS);
    turn.innerHTML = (last ? 'Dernière plaidoirie' : 'À vous de plaider') + ' <span class="ld-cd" id="ld-cd"></span>';
    var ldWarn = last ? '<div class="ld-last">⚖️ Manche finale : c\'est cette plaidoirie qui restera dans le verdict. Donnez tout.</div>' : '';
    box.innerHTML = ldWarn
      + '<textarea id="ld-custom" class="ld-ta" maxlength="300" lang="fr" rows="4" enterkeyhint="enter" autocapitalize="sentences" autocorrect="on" spellcheck="true" aria-label="Votre plaidoirie" placeholder="Écrivez votre plaidoirie (300 caractères max)…" oninput="ldCustomCount()" onkeydown="ldKey(event)" onfocus="ldFocus(this)"></textarea>'
      + '<div class="ld-cbar"><div class="f" id="ld-cfill"></div></div>'
      + '<div class="ld-row"><span id="ld-custom-count" class="ld-count">0/300</span><button type="button" id="ld-send" class="ld-send" onclick="ldSubmitCustom()">Plaider →</button></div>'
      + '<div class="ld-hint" id="ld-hint" role="status"></div>';
  } else {
    turn.innerHTML = 'Au tour de ' + (st.active === 'defense' ? 'la défense' : "l'accusation") + ' <span class="ld-cd" id="ld-cd"></span>';
    box.innerHTML = '<div class="ld-wait"><div class="ld-typ" id="ld-typ"></div><div class="ld-wait-s">Relisez son argument ci-dessus et préparez votre réponse.</div></div>';
    ldPaintTyping(live, st);
  }
}

function ldTick(){
  var live = window._live || {};
  var st = ldState(live);
  if (st.phase === 'done') { clearInterval(ldTimer); ldTimer = null; return; }
  var deadline = (st.prevTs || Date.now()) + LD_TURN * 1000;
  var remain = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  var cd = document.getElementById('ld-cd');
  if (cd){ cd.textContent = '· ' + ldFmt(remain); cd.className = 'ld-cd ' + (remain <= 15 ? 'hot' : (remain <= 40 ? 'warn' : 'ok')); }
  var tf = document.getElementById('ld-tfill');
  if (tf){ tf.style.width = Math.min(100, Math.round(remain / LD_TURN * 100)) + '%'; tf.className = 'f ' + (remain <= 15 ? 'hot' : (remain <= 40 ? 'warn' : 'ok')); }
  var ht = document.getElementById('ld-hint');
  if (ht && !ht.getAttribute('data-err') && st.active === myRole){
    ht.className = 'ld-hint'; ht.textContent = (remain <= 15 && _ldSent !== (st.round + ':' + st.active)) ? 'À 0:00, ce que vous avez écrit part automatiquement.' : '';
  }
  ldPaintTyping(live, st);
  if (myRole === 'spectator') return;
  var key = st.round + ':' + st.active;
  if (Date.now() > deadline){
    if (st.active === myRole){
      if (ldActed !== key){ ldActed = key; ldAutoPick(st); }
    } else if (Date.now() > deadline + LD_GRACE * 1000){
      if (ldActed !== ('F' + key)){ ldActed = 'F' + key; ldForfeit(st); }
    }
  }
  // L'adversaire est un bot : on laisse l'argument affiché ~20s avant de répondre (sinon illisible)
  if (st.active !== myRole && ldRoles && ldRoles[st.active] && ldRoles[st.active].uid === 'bot'){
    var botWait = st.lastTs ? (st.lastTs + 20000) : (st.prevTs + 2800);
    if (ldBot !== key && Date.now() > botWait){ ldBot = key; ldBotPlay(st); }
  }
}

function ldPick(idx, card){
  var st = ldState(window._live || {});
  if (st.active !== myRole || st.phase === 'done') return;
  ldActed = st.round + ':' + st.active;
  ldWriteMove(myRole, st.round, idx, card);
}
function ldAutoPick(st){
  var t = document.getElementById('ld-custom');
  if (t && (t.value || '').trim()){ ldSubmitCustom(); return; }
  var cards = ldCardsFor(myRole), used = st.used[myRole] || [], idx = -1, i;
  for (i = 0; i < cards.length; i++){ if (cards[i].reco && used.indexOf(i) === -1){ idx = i; break; } }
  if (idx === -1){ for (i = 0; i < cards.length; i++){ if (used.indexOf(i) === -1){ idx = i; break; } } }
  if (idx === -1) return;
  ldWriteMove(myRole, st.round, idx, cards[idx]);
}
function ldForfeit(st){
  var role = st.active, cards = ldCardsFor(role), used = st.used[role] || [], idx = -1, i;
  for (i = 0; i < cards.length; i++){ if (used.indexOf(i) === -1){ idx = i; break; } }
  if (idx === -1) return;
  window.db.ref('rooms/' + currentRoom + '/live/moves/' + st.round + '/' + role).once('value', function(s){
    if (!s.val()) ldWriteMove(role, st.round, idx, cards[idx]);
  });
}
function ldBotPlay(st){
  var role = st.active, cards = ldCardsFor(role), used = st.used[role] || [], avail = [], i;
  for (i = 0; i < cards.length; i++){ if (used.indexOf(i) === -1) avail.push(i); }
  if (!avail.length) return;
  var idx = avail[0];
  for (i = 0; i < avail.length; i++){ if (cards[avail[i]].reco){ idx = avail[i]; break; } }
  window.db.ref('rooms/' + currentRoom + '/live/moves/' + st.round + '/' + role).once('value', function(s){
    if (!s.val()) ldWriteMove(role, st.round, idx, cards[idx]);
  });
}
function ldWriteMove(role, round, idx, card){
  if (!window.db || !currentRoom || !card) return;
  window.db.ref('rooms/' + currentRoom + '/live/moves/' + round + '/' + role).set({
    idx: idx, lab: card.lab, text: card.prev, c: card.c || '#ff7a2e', str: ldStrength(card, idx), ts: Date.now()
  });
}

function ldFinish(st, live){
  clearInterval(ldTimer); ldTimer = null;
  var gauge = ldGaugePct(st), defWon = gauge >= 50;
  if (myRole === 'spectator'){
    showLiveVerdict(defWon, gauge, true);
    return;
  }
  var iWon = (myRole === 'defense' && defWon) || (myRole === 'accusation' && !defWon);
  me.duels = (me.duels || 0) + 1;
  if (iWon) me.wins = (me.wins || 0) + 1;
  me.streak = iWon ? (me.streak || 0) + 1 : 0;
  if (me.streak > (me.bestStreak || 0)) me.bestStreak = me.streak;
  saveSession();
  if (window.db){
    window.db.ref('users/' + myUid + '/duels').set(me.duels);
    if (iWon) window.db.ref('users/' + myUid + '/wins').set(me.wins);
    window.db.ref('live-duels/' + currentRoom).remove();
    if (myRole === 'defense'){
      var moves = live.moves || {}, dTxt = '', aTxt = '';
      for (var r = LD_ROUNDS; r >= 1; r--){ if (moves[r]){ if (!dTxt && moves[r].defense) dTxt = moves[r].defense.text; if (!aTxt && moves[r].accusation) aTxt = moves[r].accusation.text; } }
      var c = CASES[curCase] || {};
      window.db.ref('public-duels/' + currentRoom).update({
        caseName: c.n || '', caseType: c.t || '', question: c.q || '',
        defense: { text: dTxt, name: (ldRoles && ldRoles.defense && ldRoles.defense.name) || 'Défense' },
        accusation: { text: aTxt, name: (ldRoles && ldRoles.accusation && ldRoles.accusation.name) || 'Accusation' },
        result: { defensePct: gauge, winner: defWon ? 'defense' : 'accusation' },
        publishedAt: Date.now()
      });
    }
  }
  showLiveVerdict(iWon, gauge);
  if (typeof showGuestBanner === 'function') showGuestBanner();
}
function showLiveVerdict(iWon, gauge, spectator){
  var ov = document.getElementById('ld-vd'); if (!ov) return;
  var role = spectator ? 'spectator' : myRole;
  var myPct = (role === 'accusation') ? (100 - gauge) : gauge;
  var margin = Math.abs(gauge - 50) * 2;
  var tight = margin < 20;
  window._lastVerdict = { iWon: iWon, gauge: gauge, role: role, caseId: curCase, spectator: !!spectator };
  var b = document.getElementById('ld-vb'), bd = document.getElementById('ld-vbadge'), why = document.getElementById('ld-vwhy');
  var cls = spectator ? 'neutral' : (iWon ? '' : ' lose');
  if (b){
    if (spectator) { b.textContent = iWon ? "La défense l'emporte" : "L'accusation l'emporte"; b.className = 'vb neutral'; }
    else { b.textContent = iWon ? 'Victoire' : 'Défaite'; b.className = 'vb' + (iWon ? '' : ' lose'); }
  }
  if (bd){
    bd.textContent = spectator ? '\u2696' : (iWon ? '\u2713' : '\u2715');
    bd.className = 'ld-vbadge' + (spectator ? ' neutral' : (iWon ? '' : ' lose'));
  }
  if (why){
    var side = (role === 'defense') ? 'la défense' : (role === 'accusation' ? "l'accusation" : '');
    var t;
    if (spectator) t = tight ? 'Duel très serré, décidé de peu.' : 'Le public a nettement penché d\'un côté.';
    else if (iWon) t = tight ? 'Victoire de justesse : ton plaidoyer a fait la différence.' : (myPct >= 70 ? 'Victoire écrasante : le public a adhéré à ' + side + '.' : 'Tes arguments ont convaincu le public.');
    else t = tight ? 'Si près ! Quelques points ont suffi à te faire perdre.' : "L'adversaire a pris l'avantage. Change d'angle pour la revanche.";
    why.textContent = t;
  }
  var pd = document.getElementById('ld-vpd'); if (pd) pd.textContent = gauge + '%';
  var pa = document.getElementById('ld-vpa'); if (pa) pa.textContent = (100 - gauge) + '%';
  var s = document.getElementById('ld-vs');
  if (s) s.textContent = spectator ? 'Score final du public' : ('Tu avais ' + myPct + '% des voix du public');
  var f = document.getElementById('ld-vsf');
  if (f){ f.style.transition = 'none'; f.style.width = '50%'; }
  var st = document.getElementById('ld-vstat');
  if (st) st.textContent = spectator ? '' : ((me.wins || 0) + ' victoire' + ((me.wins || 0) > 1 ? 's' : '') + ' sur ' + (me.duels || 0) + ' duel' + ((me.duels || 0) > 1 ? 's' : ''));
  var rm = document.getElementById('ld-vrematch'), nx = document.getElementById('ld-vnext');
  if (rm) { rm.style.display = spectator ? 'none' : 'block'; rm.textContent = iWon ? 'Rejouer cette affaire' : 'Revanche'; }
  if (nx) { nx.style.display = spectator ? 'none' : 'block'; }
  ov.classList.add('show');
  setTimeout(function(){ if (f){ f.style.transition = ''; f.style.width = gauge + '%'; } }, 60);
}
function rematchDuel(){
  var v = window._lastVerdict; if (!v || !v.caseId || v.spectator) { leaveDuel(); return; }
  hideLiveVerdict();
  clearInterval(prepI); clearTimeout(botTimer); clearInterval(judgeI);
  if (typeof ldTimer !== 'undefined' && ldTimer) { clearInterval(ldTimer); ldTimer = null; }
  currentRoom = null; myRole = '';
  joinDuelAs(v.caseId, v.role === 'accusation' ? 'accusation' : 'defense');
}
function nextDuelFromVerdict(){
  hideLiveVerdict();
  if (typeof ldTimer !== 'undefined' && ldTimer) { clearInterval(ldTimer); ldTimer = null; }
  nextCase();
}
function shareVerdict(){
  var v = window._lastVerdict, cs = (v && v.caseId) || curCase;
  var cName = (cs && CASES[cs] && CASES[cs].n) ? CASES[cs].n : '';
  var txt;
  if (v && !v.spectator) txt = (v.iWon ? "J'ai gagné mon duel" : "J'ai perdu de peu mon duel") + (cName ? ' \u2014 ' + cName : '') + " sur D'brief (" + (v.role === 'accusation' ? (100 - v.gauge) : v.gauge) + '% des voix). Viens me défier !';
  else txt = "Découvre ce duel sur D'brief" + (cName ? ' \u2014 ' + cName : '') + ' !';
  var url = window.location.origin + window.location.pathname;
  if (navigator.share) { navigator.share({ title: "D'brief", text: txt, url: url }).catch(function(){}); }
  else if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt + ' ' + url).then(function(){ alert('Résultat copié !'); }, function(){ window.prompt('Copie ce texte :', txt + ' ' + url); }); }
  else { window.prompt('Copie ce texte :', txt + ' ' + url); }
}
function hideLiveVerdict(){ var ov = document.getElementById('ld-vd'); if (ov) ov.classList.remove('show'); }


// ====================== PRÉSENCE + TABLEAU DE BORD ======================
var _presenceStarted = false;
function startPresence() {
  if (_presenceStarted || !window.db || !me.name) return;
  _presenceStarted = true;
  try { window.db.ref('users/' + myUid).update({ name: me.name, lastSeen: Date.now() }); } catch(e) {}
  try {
    var con = window.db.ref('.info/connected');
    con.on('value', function(snap) {
      if (snap.val() === true) {
        var ref = window.db.ref('presence/' + myUid);
        ref.onDisconnect().remove();
        ref.set({ name: me.name, since: Date.now() });
      }
    });
  } catch(e) {}
}

var _dashOnline = null, _dashDuels = null, _dashTotal = null;
function dashDetach() {
  try {
    if (_dashOnline) window.db.ref('presence').off('value', _dashOnline);
    if (_dashDuels) window.db.ref('live-duels').off('value', _dashDuels);
    if (_dashTotal) window.db.ref('users').off('value', _dashTotal);
  } catch(e) {}
  _dashOnline = _dashDuels = _dashTotal = null;
}
function openDashboard() { go('dashboard'); loadDashboard(); }
function closeDashboard() { dashDetach(); go('admin'); }
function loadDashboard() {
  if (!window.db) return;
  dashDetach();
  _dashOnline = function(s) {
    var d = s.val() || {}, keys = Object.keys(d), i;
    var el = document.getElementById('dash-online'); if (el) el.textContent = keys.length;
    keys.sort(function(a, b) { return (d[b].since || 0) - (d[a].since || 0); });
    var html = '';
    for (i = 0; i < keys.length; i++) {
      html += '<div style="padding:12px 14px;background:#F4F4F8;border:1px solid #DADAE3;color:#14141F;border-radius:12px;margin-bottom:8px;font-size:15px;font-weight:700;display:flex;align-items:center;gap:9px;"><span style="width:8px;height:8px;border-radius:50%;background:#15803D;display:inline-block;"></span>' + (d[keys[i]].name || '?') + '</div>';
    }
    var box = document.getElementById('dash-online-list');
    if (box) box.innerHTML = html || '<div style="color:#4A4A5A;font-size:14px;padding:6px;">Personne en ligne pour le moment.</div>';
  };
  window.db.ref('presence').on('value', _dashOnline);
  _dashDuels = function(s) {
    var d = s.val() || {}, now = Date.now(), keys = Object.keys(d), shown = 0, html = '', i;
    for (i = 0; i < keys.length; i++) {
      var v = d[keys[i]];
      if (!v || !v.startedAt || (now - v.startedAt) > 8 * 60000) continue;
      shown++;
      html += '<div style="padding:12px 14px;background:#F4F4F8;border:1px solid #DADAE3;color:#14141F;border-radius:12px;margin-bottom:8px;font-size:15px;"><b style="color:#15803D;">' + (v.defName || '?') + '</b> vs <b style="color:#C01B2D;">' + (v.accName || '?') + '</b><div style="font-size:13px;color:#3A3A4A;margin-top:3px;">' + (v.caseName || '') + '</div></div>';
    }
    var el = document.getElementById('dash-duels'); if (el) el.textContent = shown;
    var box = document.getElementById('dash-duels-list');
    if (box) box.innerHTML = html || '<div style="color:#4A4A5A;font-size:14px;padding:6px;">Aucun duel en cours.</div>';
  };
  window.db.ref('live-duels').on('value', _dashDuels);
  _dashTotal = function(s) {
    var d = s.val() || {};
    var el = document.getElementById('dash-total'); if (el) el.textContent = Object.keys(d).length;
  };
  window.db.ref('users').on('value', _dashTotal);
}

// ======================
// COMMENTAIRES (par phrase)
// ======================
var CM = { pid: '', truth: false, cnt: 0, ref: null, map: {}, ready: false, uid: '', sending: false, isOpen: false, reply: '' };
var CM_MAX = 300, CM_MIN = 2, CM_GAP = 30000, CM_DAY = 25, CM_LOAD = 40;
var CM_BAD = /(^|[^a-z])(pute|putes|connard|connards|connasse|encule|enculer|salope|salopes|fdp|ntm|nique|niquer|negre|negres|bougnoule|bougnoules|pede|pedes|creve|creves|tarlouze|sale noir|sale arabe|je vais te tuer|va te faire foutre)([^a-z]|$)/;
var CM_DISTRESS = /(suicide|me tuer|en finir|mourir|me frappe|il me bat|elle me bat|me menace|emprise)/;
var cmDragY = 0, cmDragT = 0, cmMsgT = null;

function cmLS(k) { try { return window.localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function cmLSet(k, v) { try { window.localStorage.setItem(k, String(v)); } catch (e) {} }
function cmCan() { return !!(me && me.name) && !mmVisitor; }
function cmEl(id) { return document.getElementById(id); }
function cmNorm(s) {
  s = String(s).toLowerCase();
  if (s.normalize) { try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {} }
  return s.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/@/g, 'a').replace(/\$/g, 's');
}
function cmClean(s) {
  return String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060\ufeff]/g, ' ').replace(/\s+/g, ' ').replace(/^ | $/g, '');
}
function cmCheck(t) {
  var n;
  if (t.length < CM_MIN) return 'Un peu court. Ajoute un mot.';
  if (t.length > CM_MAX) return 'Trop long. Va à l\'essentiel.';
  n = cmNorm(t);
  if (/https?:|www\.|[a-z0-9]\.(com|fr|net|org|io|ci|me|co|ly|be|ch|info|xyz|app)\b|[a-z0-9]+@[a-z0-9]+\./.test(n)) return 'Ce message n\'est pas accepté.';
  if (/(.)\1{7,}/.test(n)) return 'Ce message n\'est pas accepté.';
  if (CM_BAD.test(n)) return 'Ce message n\'est pas accepté.';
  return '';
}
function cmAgo(ts) {
  var d = (Date.now() - ts) / 1000;
  if (!ts || d < 60) return 'à l\'instant';
  if (d < 3600) return Math.floor(d / 60) + ' min';
  if (d < 86400) return Math.floor(d / 3600) + ' h';
  return Math.floor(d / 86400) + ' j';
}
function cmMsg(t, ok) {
  var el = cmEl('cm-ms'); if (!el) return;
  el.textContent = t || ''; el.className = 'cm-ms' + (ok ? ' ok' : '');
  if (cmMsgT) { clearTimeout(cmMsgT); cmMsgT = null; }
  if (t) { cmMsgT = setTimeout(function () { var e2 = cmEl('cm-ms'); if (e2) e2.textContent = ''; }, 3500); }
}
function cmAuth(cb) {
  var s;
  function go() {
    try {
      var a = firebase.auth();
      if (a.currentUser) { CM.uid = a.currentUser.uid; cb(CM.uid); return; }
      a.signInAnonymously().then(function (r) { CM.uid = r.user.uid; cb(CM.uid); }, function () { cb(''); });
    } catch (e) { cb(''); }
  }
  if (CM.uid) { cb(CM.uid); return; }
  if (window.firebase && firebase.auth) { go(); return; }
  s = document.createElement('script');
  s.src = 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js';
  s.onload = go; s.onerror = function () { cb(''); };
  document.head.appendChild(s);
}
function cmSeenGet(pid) { var m = {}; try { m = JSON.parse(cmLS('cmSeen') || '{}') || {}; } catch (e) { m = {}; } return m[pid] || 0; }
function cmSeenSet(pid, n) {
  var m = {}, k, c = 0; try { m = JSON.parse(cmLS('cmSeen') || '{}') || {}; } catch (e) { m = {}; }
  for (k in m) { if (m.hasOwnProperty(k)) c++; }
  if (c > 300) { m = {}; }
  m[pid] = n; cmLSet('cmSeen', JSON.stringify(m));
}
function cmBadge() {
  var bd = cmEl('cm-bd'), dot = cmEl('cm-dot');
  if (bd) { if (CM.cnt > 0) { bd.style.display = 'block'; bd.textContent = CM.cnt > 99 ? '99+' : CM.cnt; } else { bd.style.display = 'none'; } }
  if (dot) { dot.style.display = (CM.cnt > cmSeenGet(CM.pid) && !CM.isOpen) ? 'block' : 'none'; }
}
function cmIcon(pid, truth) {
  var sc = document.querySelector('.mmsc'), old = cmEl('cm-ic'), b;
  if (old && old.parentNode) old.parentNode.removeChild(old);
  if (!sc || !window.db) return;
  CM.pid = pid; CM.truth = truth; CM.cnt = 0;
  b = document.createElement('button'); b.id = 'cm-ic'; b.type = 'button';
  b.setAttribute('aria-label', 'Commentaires'); b.setAttribute('aria-haspopup', 'dialog');
  b.innerHTML = '<span aria-hidden="true">&#128172;</span><i id="cm-bd" style="display:none;"></i><u id="cm-dot" style="display:none;"></u>';
  b.onclick = function () { cmOpen(); };
  sc.appendChild(b);
  setTimeout(function () { var x = cmEl('cm-ic'); if (x) x.className = 'on'; }, 720);
  try {
    window.db.ref('counts/' + pid).once('value', function (s) {
      var n = parseInt(s.val(), 10);
      if (CM.pid !== pid) return;
      CM.cnt = (n > 0) ? n : 0; cmBadge();
    });
  } catch (e) {}
}
function cmHidden() { return (',' + cmLS('cmHid') + ','); }
function cmHide(id) {
  var h = cmLS('cmHid').split(',');
  h.push(id); if (h.length > 200) h = h.slice(h.length - 200);
  cmLSet('cmHid', h.join(','));
}
function cmTitle() {
  var n = CM.cnt, tt = cmEl('cm-tt'), x = cmEl('cm-x'), k, c = 0;
  for (k in CM.map) { if (CM.map.hasOwnProperty(k)) c++; }
  if (c > n) n = c;
  if (tt) { tt.firstChild.nodeValue = n === 0 ? 'Aucun commentaire' : (n === 1 ? '1 commentaire' : n + ' commentaires'); }
}
function cmRow(id, c, fresh) {
  var row = document.createElement('div'), av = document.createElement('div'), bd = document.createElement('div'), l1 = document.createElement('div'),
      nm = document.createElement('b'), tm = document.createElement('span'), tx = document.createElement('div'), ac = document.createElement('div'),
      rp = document.createElement('button'), lk = document.createElement('button'), pal = ['#FFE7D3', '#EADFFD'], h = 0, i, n = String(c.n || '?');
  row.className = 'cm-row' + (fresh ? ' new' : ''); row.id = 'cm-r-' + id;
  for (i = 0; i < n.length; i++) { h += n.charCodeAt(i); }
  av.className = 'cm-av'; av.style.background = pal[h % 2]; av.textContent = n.charAt(0).toUpperCase();
  bd.className = 'cm-bd'; l1.className = 'cm-nm';
  nm.textContent = n; tm.className = 'cm-tm'; tm.textContent = ' · ' + cmAgo(c.ts);
  l1.appendChild(nm); l1.appendChild(tm);
  tx.className = 'cm-tx'; tx.textContent = String(c.t || '');
  ac.className = 'cm-ac';
  rp.type = 'button'; rp.textContent = 'Répondre'; rp.setAttribute('aria-label', 'Répondre à ' + n);
  rp.onclick = function () { cmReply(n); };
  ac.appendChild(rp);
  if (c.u !== CM.uid) {
    var rb = document.createElement('button'); rb.type = 'button'; rb.textContent = 'Signaler';
    rb.onclick = function () { cmReport(id); };
    ac.appendChild(rb);
  }
  bd.appendChild(l1); bd.appendChild(tx); bd.appendChild(ac);
  lk.type = 'button'; lk.className = 'cm-lk'; lk.id = 'cm-l-' + id;
  lk.onclick = function () { cmLike(id); };
  row.appendChild(av); row.appendChild(bd); row.appendChild(lk);
  return row;
}
function cmLikedMap() { var m = {}; try { m = JSON.parse(cmLS('cmLk') || '{}') || {}; } catch (e) { m = {}; } return m; }
function cmPaintLike(id) {
  var lk = cmEl('cm-l-' + id), c = CM.map[id], on = !!cmLikedMap()[CM.pid + '/' + id];
  if (!lk || !c) return;
  lk.className = 'cm-lk' + (on ? ' on' : '');
  lk.innerHTML = '<span aria-hidden="true">' + (on ? '&#9829;' : '&#9825;') + '</span><b>' + (c.l > 0 ? c.l : '') + '</b>';
  lk.setAttribute('aria-pressed', on ? 'true' : 'false');
  lk.setAttribute('aria-label', 'Aimer le commentaire de ' + String(c.n || '') + ', ' + (c.l || 0) + ' j\'aime');
}
function cmRender() {
  var ls = cmEl('cm-ls'), ids = [], k, hid = cmHidden(), pin, i, order;
  if (!ls) return;
  while (ls.firstChild) { ls.removeChild(ls.firstChild); }
  if (CM.truth) {
    pin = document.createElement('div'); pin.className = 'cm-row';
    pin.innerHTML = '<div class="cm-av" style="background:#6D28D9;color:#FFF8F0;">D</div><div class="cm-bd"><div class="cm-nm">D\'brief<span class="cm-pin">épinglé</span></div><div class="cm-tx">Qu\'est-ce qui t\'a mis la puce à l\'oreille ?</div></div>';
    ls.appendChild(pin);
  }
  for (k in CM.map) { if (CM.map.hasOwnProperty(k) && hid.indexOf(',' + k + ',') < 0) ids.push(k); }
  ids.sort(function (a, b) {
    var la = CM.map[a].l || 0, lb = CM.map[b].l || 0;
    if (la !== lb) return lb - la;
    return a < b ? 1 : -1;
  });
  for (i = 0; i < ids.length; i++) { ls.appendChild(cmRow(ids[i], CM.map[ids[i]], false)); cmPaintLike(ids[i]); }
  cmTitle();
}
function cmFooter() {
  var ft = cmEl('cm-ft'), can = cmCan(), h = '';
  if (!ft) return;
  if (!can) {
    ft.innerHTML = '<div class="cm-ro">Tu lis en simple visiteur.</div>';
    return;
  }
  h += '<div class="cm-ms" id="cm-ms" role="status" aria-live="polite"></div>';
  h += '<div class="cm-ch"><button type="button" onclick="cmChip(this)">Je me suis fait avoir</button><button type="button" onclick="cmChip(this)">Trop réel</button></div>';
  h += '<div class="cm-fm"><input id="cm-in" type="text" maxlength="' + CM_MAX + '" placeholder="Tu t\'es fait avoir toi aussi ?" aria-label="Ajouter un commentaire" autocomplete="off" autocorrect="on" enterkeyhint="send"><button id="cm-go" type="button" aria-label="Envoyer">&#8593;</button></div>';
  ft.innerHTML = h;
  cmEl('cm-go').onclick = cmSend;
  cmEl('cm-in').onkeydown = function (e) { if (e.key === 'Enter' || e.keyCode === 13) { cmSend(); } };
}
function cmChip(b) { var i = cmEl('cm-in'); if (!i) return; i.value = b.textContent; try { i.focus(); } catch (e) {} }
function cmReply(n) { var i = cmEl('cm-in'); if (!i) return; if (i.value.indexOf('@' + n) !== 0) { i.value = '@' + n + ' ' + i.value; } try { i.focus(); } catch (e) {} }
function cmVV() {
  var o = cmEl('cm'), vv = window.visualViewport;
  if (!o || !CM.isOpen) return;
  if (vv) {
    o.style.height = vv.height + 'px'; o.style.top = vv.offsetTop + 'px';
    o.className = 'show on' + ((window.innerHeight - vv.height > 120) ? ' kb' : '');
  }
}
function cmOpen() {
  var o = cmEl('cm'), pid = CM.pid, q;
  if (!o || !pid || !window.db || CM.isOpen) return;
  CM.isOpen = true; CM.map = {}; CM.ready = false;
  cmSeenSet(pid, CM.cnt); cmBadge();
  cmFooter(); cmRender();
  o.className = 'show'; o.style.height = '100%'; o.style.top = '0';
  void o.offsetHeight;
  o.className = 'show on';
  cmVV();
  try { cmEl('cm-tt').focus(); } catch (e) {}
  try {
    q = window.db.ref('comments/' + pid).limitToLast(CM_LOAD);
    CM.ref = q;
    q.on('child_added', function (s) {
      var v = s.val(), id = s.key, ls, row, first;
      if (!v || typeof v.t !== 'string' || CM.pid !== pid) return;
      CM.map[id] = v;
      if (!CM.ready || cmHidden().indexOf(',' + id + ',') >= 0) return;
      ls = cmEl('cm-ls'); if (!ls) return;
      row = cmRow(id, v, true);
      first = ls.firstChild;
      if (first && CM.truth) first = first.nextSibling;
      ls.insertBefore(row, first || null);
      cmPaintLike(id); cmTitle();
      if (v.u === CM.uid) { setTimeout(function () { row.className = 'cm-row mine'; }, 1200); }
    });
    q.on('child_changed', function (s) { var v = s.val(); if (!v || !CM.map[s.key]) return; CM.map[s.key] = v; cmPaintLike(s.key); });
    q.on('child_removed', function (s) {
      var r = cmEl('cm-r-' + s.key); delete CM.map[s.key];
      if (r && r.parentNode) r.parentNode.removeChild(r);
      cmTitle();
    });
    q.once('value', function () { if (CM.pid === pid) { CM.ready = true; cmRender(); } });
  } catch (e) { CM.ready = true; }
}
function cmClose(quick) {
  var o = cmEl('cm');
  if (!CM.isOpen) return;
  CM.isOpen = false;
  try { if (CM.ref) { CM.ref.off(); } } catch (e) {}
  CM.ref = null;
  if (o) {
    o.className = 'show';
    if (quick) { o.className = ''; o.style.height = '100%'; o.style.top = '0'; }
    else { setTimeout(function () { if (!CM.isOpen) { o.className = ''; } }, 240); }
  }
  try { var i = cmEl('cm-in'); if (i) i.blur(); } catch (e) {}
  cmBadge();
}
function cmSend() {
  var inp = cmEl('cm-in'), t, err, last, day, d0, today, lastTxt, pid = CM.pid, go = cmEl('cm-go');
  if (CM.sending || !inp || !cmCan()) return;
  t = cmClean(inp.value);
  err = cmCheck(t);
  if (err) { cmMsg(err); return; }
  last = parseInt(cmLS('cmLast'), 10) || 0;
  if (Date.now() - last < CM_GAP) { cmMsg('Doucement ! Réessaie dans un instant.'); return; }
  today = new Date().toDateString();
  try { day = JSON.parse(cmLS('cmDay') || '{}') || {}; } catch (e) { day = {}; }
  if (day.d !== today) { day = { d: today, n: 0 }; }
  if (day.n >= CM_DAY) { cmMsg('Doucement ! Réessaie demain.'); return; }
  lastTxt = cmLS('cmTxt');
  if (lastTxt === cmNorm(t)) { cmMsg('Ce message n\'est pas accepté.'); return; }
  if (!window.db) { cmMsg('Pas de réseau. Réessaie bientôt.'); return; }
  CM.sending = true; if (go) go.disabled = true; cmMsg('');
  cmAuth(function (uid) {
    var key, now, upd = {};
    if (!uid) { CM.sending = false; if (go) go.disabled = false; cmMsg('Pas de réseau. Réessaie bientôt.'); return; }
    try {
      key = window.db.ref('comments/' + pid).push().key;
      now = firebase.database.ServerValue.TIMESTAMP;
      upd['comments/' + pid + '/' + key] = { u: uid, n: String(me.name).slice(0, 20), t: t, ts: now, l: 0 };
      upd['lastPost/' + uid] = now;
      window.db.ref().update(upd).then(function () {
        CM.sending = false; if (go) go.disabled = false;
        cmLSet('cmLast', Date.now()); cmLSet('cmTxt', cmNorm(t));
        day.n++; cmLSet('cmDay', JSON.stringify(day));
        var i2 = cmEl('cm-in'); if (i2) i2.value = '';
        try { window.db.ref('counts/' + pid).transaction(function (n) { return (n || 0) + 1; }); } catch (e) {}
        CM.cnt++; cmTitle(); if (CM_DISTRESS.test(cmNorm(t))) { cmMsg('Si tu es en danger : 3114 · 3919 · 17', true); }
        var ls = cmEl('cm-ls'); if (ls) { ls.scrollTop = 0; }
      }, function () { CM.sending = false; if (go) go.disabled = false; cmMsg('Pas de réseau. Réessaie bientôt.'); });
    } catch (e) { CM.sending = false; if (go) go.disabled = false; cmMsg('Pas de réseau. Réessaie bientôt.'); }
  });
}
function cmLike(id) {
  var m = cmLikedMap(), key = CM.pid + '/' + id, on = !!m[key], c = CM.map[id], pid = CM.pid, lk = cmEl('cm-l-' + id);
  if (!c || !window.db) return;
  if (!cmCan()) { return; }
  if (lk && lk.getAttribute('data-busy')) return;
  if (lk) { lk.setAttribute('data-busy', '1'); }
  cmAuth(function (uid) {
    var r = window.db.ref('likes/' + pid + '/' + id + '/' + uid), l = window.db.ref('comments/' + pid + '/' + id + '/l'), b = cmEl('cm-l-' + id);
    function free() { var x = cmEl('cm-l-' + id); if (x) x.removeAttribute('data-busy'); }
    function setLocal(v) { var mm = cmLikedMap(); if (v) { mm[key] = 1; } else { delete mm[key]; } cmLSet('cmLk', JSON.stringify(mm)); }
    if (!uid) { free(); return; }
    if (!on) {
      r.set(true).then(function () {
        setLocal(true);
        l.transaction(function (n) { return (n || 0) + 1; });
        if (b) { b.className = 'cm-lk on pop'; } free();
      }, function () { setLocal(true); cmPaintLike(id); free(); });
    } else {
      r.remove().then(function () {
        setLocal(false);
        l.transaction(function (n) { n = (n || 0) - 1; return n < 0 ? 0 : n; });
        cmPaintLike(id); free();
      }, function () { free(); });
    }
  });
}
function cmReport(id) {
  var pid = CM.pid, r;
  if (!window.db) return;
  if (!cmCan()) { return; }
  cmAuth(function (uid) {
    var row = cmEl('cm-r-' + id);
    if (!uid) { return; }
    try { window.db.ref('reports/' + pid + '/' + id + '/' + uid).set(true); } catch (e) {}
    cmHide(id);
    if (row && row.parentNode) row.parentNode.removeChild(row);
    cmMsg('Merci, c\'est signalé.', true);
  });
}
function cmInit() {
  var bg = cmEl('cm-bg'), x = cmEl('cm-x'), hd = cmEl('cm-hd'), sh = cmEl('cm-sh'), vv = window.visualViewport;
  if (!bg || !x || !hd || !sh) return;
  bg.onclick = function () { cmClose(); };
  bg.addEventListener('touchmove', function (e) { e.preventDefault(); }, false);
  x.onclick = function () { cmClose(); };
  hd.addEventListener('touchstart', function (e) { cmDragY = e.touches[0].clientY; cmDragT = Date.now(); sh.style.transition = 'none'; }, false);
  hd.addEventListener('touchmove', function (e) {
    var dy = Math.max(0, e.touches[0].clientY - cmDragY);
    sh.style.transform = 'translate3d(0,' + dy + 'px,0)'; sh.style.webkitTransform = 'translate3d(0,' + dy + 'px,0)';
  }, false);
  hd.addEventListener('touchend', function (e) {
    var y = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientY : cmDragY, dy = Math.max(0, y - cmDragY), v = dy / Math.max(1, Date.now() - cmDragT);
    sh.style.transition = ''; sh.style.transform = ''; sh.style.webkitTransform = '';
    if (dy > 90 || v > 0.5) { cmClose(); }
  }, false);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.keyCode === 27) && CM.isOpen) { cmClose(); } }, false);
  if (vv) { vv.addEventListener('resize', cmVV); vv.addEventListener('scroll', cmVV); }
}
cmInit();
