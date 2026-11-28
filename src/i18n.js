// ============================================================
//  PATIENT ZÉRO — traductions FR / EN
//  Chaque joueur choisit sa langue (bouton FR | EN en haut).
//  Pour ajouter une langue : copier le bloc "en" et traduire.
// ============================================================
import { createContext, useContext, useState, createElement } from 'react'
import { CURE_STEPS, FANATIC_MAX_ROUND } from './engine'

const fr = {
  // Général
  'app.kicker': 'Jeu à rôles cachés',
  'app.tagline': 'Terroristes, virus et anticorps. Qui est vraiment de ton côté ?',
  'btn.rules': 'Règles', 'btn.close': 'Fermer', 'btn.howto': 'Comment jouer (1 min)', 'btn.glossary': 'Lexique',
  'btn.join': 'Rejoindre', 'btn.create': 'Créer une partie', 'btn.back': 'Retour', 'btn.cancel': 'Annuler',
  'btn.confirm': 'Confirmer ?', 'btn.chooseTarget': 'Choisir une cible', 'btn.validate': 'Valider',
  'btn.missionDone': 'Mission faite — valider', 'btn.copyLink': 'Copier le lien', 'btn.linkCopied': 'Lien copié',
  'btn.publicScreen': 'Écran public', 'btn.leave': 'Quitter', 'btn.start': 'Lancer la partie',
  'btn.resetDist': 'Revenir à la répartition auto', 'btn.doTest': 'Faire mon test', 'btn.pause': 'Pause',
  'btn.resume': 'Reprendre', 'btn.endRound': 'Finir le round maintenant', 'btn.stop': 'Arrêter (égalité)',
  'btn.replay': 'Rejouer avec les mêmes joueurs', 'btn.home': 'Accueil', 'btn.watchPublic': "Regarder l'écran public",
  'btn.validateBet': 'Valider mon pari',
  'loading': 'Chargement…',
  'home.name': 'Ton prénom', 'home.namePh': 'Ex : Aharone', 'home.join': 'Rejoindre une partie', 'home.or': 'Ou créer une partie',
  'home.code': 'CODE', 'err.enterName': 'Entre ton prénom.', 'err.noGame': 'Aucune partie avec ce code.',
  'err.nameTaken': 'Ce prénom est déjà pris dans cette partie.',
  'nf.title': 'Partie introuvable', 'nf.text': "Le code {code} n'existe pas.",
  'ip.title': 'Partie en cours', 'ip.text': 'Tu ne fais pas partie de cette partie.',
  'setup.title': 'Firebase pas encore configuré', 'setup.text': 'Ouvre src/firebaseConfig.js et colle la configuration de ton projet Firebase (voir LISEZMOI.md).',

  // Salon
  'lobby.code': 'Code de la partie', 'lobby.scan': 'Scanne pour rejoindre', 'lobby.players': 'Joueurs ({n})',
  'lobby.minWarn': 'Minimum conseillé : {n} joueurs.', 'lobby.you': '(toi)', 'lobby.host': 'hôte',
  'lobby.roles': 'Rôles en jeu', 'lobby.rolesAuto': '(auto)', 'lobby.rolesCustom': '(personnalisés)',
  'lobby.total': 'Total : {a} / {b} joueurs', 'lobby.settings': 'Réglages',
  'lobby.duration': "Durée d'un round : {n} min — mode {mode}", 'lobby.decoys': 'Leurres : les civils et le fanatique ont aussi de fausses missions',
  'lobby.locations': 'Lieux dans la pièce (un par ligne, ex : « la fenêtre »)',
  'lobby.survival': 'Bonus survivant (+1 point si vivant à la fin)', 'lobby.bets': 'Paris des morts (les morts parient pour gagner des points)',
  'lobby.group': 'Nom du groupe pour le classement (facultatif)', 'lobby.groupPh': 'Ex : Les potes du jeudi',
  'lobby.wait': "En attente du lancement par l'hôte…",
  'lobby.sRounds': 'Rounds de {n} min (mode {mode})', 'lobby.sDecoys': 'Leurres', 'lobby.sSurvival': 'Bonus survivant',
  'lobby.sBets': 'Paris des morts', 'lobby.sGroup': 'Classement : {g}', 'yes': 'oui', 'no': 'non',
  'mode.long': 'Long', 'mode.moyen': 'Moyen', 'mode.court': 'Court',
  'mode.long.d': 'Missions physiques avec lieux dans la pièce, leurres possibles.',
  'mode.moyen.d': 'Missions physiques simples (des gestes), sans lieux.',
  'mode.court.d': 'Pas de mission : on agit directement par bouton.',

  // Partie
  'g.round': 'Round {n}', 'g.paused': 'PAUSE', 'g.dead': 'mort(e)', 'g.tapRole': 'Appuie pour voir ton rôle', 'g.secretly': '(en cachette !)',
  'g.tapHide': 'Appuie pour cacher', 'g.camp': 'Camp : {c}', 'g.goal': 'Objectif', 'g.allyT': 'Autres terroristes', 'g.allyR': 'Autres chercheurs',
  'g.actions': 'Mes actions', 'g.secret': 'Mes infos secrètes', 'g.secretEmpty': "Tes résultats d'actions apparaîtront ici. Personne d'autre ne les voit.",
  'g.feed': 'Annonces', 'g.feedEmpty': "Rien pour l'instant.", 'g.circle': 'Le cercle', 'g.history': 'Historique', 'g.target': 'Cible',
  'g.mission': 'Mission', 'g.host': "Contrôles de l'hôte",
  'a.shootT': 'Tirer (effet immédiat)', 'a.shootE': 'Tirer (1 fois par round)', 'a.virus': 'Lancer le virus (équipe, 1 fois)',
  'a.virus.d': 'Effet à la fin du round. Ensuite le virus se propage aux voisins.', 'a.antidote': 'Antidote (1 fois)',
  'a.antidote.d': "Guérit quelqu'un (toi compris) à la fin du round et bloque la propagation ce round-là.",
  'a.journal': 'Enquêter (1 fois par round)', 'a.journal.d': 'Le résultat arrive tout de suite dans tes infos secrètes.',
  'a.research': "Recherche (1 fois par round pour l'équipe)",
  'a.research.d': "Remède : étape {n}/{max}. Il faut tomber sur le porteur d'anticorps {max} rounds de suite. La cible saura que tu as fait une recherche avec elle.",
  'a.research.imp': 'Le remède est devenu impossible.', 'a.test': "Test d'infection (1 fois dans la partie)",
  'a.noPower': "Tu n'as pas de pouvoir : observe, discute, bluffe.", 'a.noPowerF': 'Fais-toi passer pour un terroriste !',
  'a.decoys': 'Fausses missions (sans effet)', 'a.decoys.d': 'Fais-les pour avoir l’air suspect et brouiller les pistes.',
  's.oneBullet': '1 balle', 's.used': 'utilisé', 's.available': 'disponible', 's.launched': 'lancé', 's.scheduled': 'programmé',
  's.shotDone': 'déjà tiré ce round', 's.doneRound': 'fait ce round', 's.impossible': 'impossible',
  'dead.title': 'Tu es mort(e)', 'dead.text': 'Reste silencieux : tu ne dois plus parler ni faire de signes aux vivants.',
  'bet.title': 'Paris des morts (+1 point par bon pari)', 'bet.once': 'Un seul pari, définitif.', 'bet.camp': 'Quel camp va gagner ?',
  'bet.terro': 'Qui sont les terroristes ? (il faut tous les trouver)', 'bet.anti': "Qui porte l'anticorps ?", 'bet.yours': 'Ton pari',
  'bet.yCamp': 'Camp gagnant', 'bet.yTerro': 'Terroristes', 'bet.yAnti': 'Anticorps',

  // Fin
  'end.win': 'Victoire des {c}', 'end.draw': 'Égalité', 'end.round': 'Partie terminée au round {n}.', 'end.roles': 'Tous les rôles',
  'end.colN': 'n°', 'end.colPlayer': 'Joueur', 'end.colRole': 'Rôle', 'end.colState': 'État', 'end.colPts': 'Pts',
  'end.alive': 'Vivant', 'end.deadAt': 'Mort R{n} · {c}', 'cause.balle': 'balle', 'cause.virus': 'virus', 'end.antibody': 'anticorps',
  'end.hint': 'Survole ou appuie longtemps sur les points pour le détail.', 'end.yourPts': 'Tes points : {d}',
  'lb.title': 'Classement — {g}', 'lb.empty': 'Pas encore de points enregistrés.', 'lb.pts': 'Points', 'lb.wins': 'Victoires', 'lb.games': 'Parties',
  'pub.join': 'Scanne ou entre le code sur ton téléphone',

  // Rôles
  'role.terroriste': 'Terroriste', 'role.enqueteur': 'Enquêteur', 'role.journaliste': 'Journaliste',
  'role.chercheur': 'Chercheur', 'role.civil': 'Civil', 'role.fanatique': 'Fanatique',
  'role.terroriste.p': 'Tu as 1 balle et 1 antidote (une seule fois chacun dans la partie). Ton équipe a 1 virus à lancer (une seule fois). Tu connais les autres terroristes.',
  'role.terroriste.o': "Éliminer tout le monde sauf le porteur d'anticorps. Au moins un terroriste doit être en vie.",
  'role.enqueteur.p': 'Tu peux tirer sur une personne à chaque round.',
  'role.enqueteur.o': 'Éliminer toi-même tous les terroristes. (Rôle neutre : tu joues pour toi.)',
  'role.journaliste.p': "À chaque round, tu peux découvrir le rôle d'une personne (sans savoir si elle a l'anticorps).",
  'role.journaliste.o': 'Éliminer tous les terroristes ou faire développer le remède.',
  'role.chercheur.p': "Une fois par round (pour toute l'équipe), faites une recherche avec quelqu'un. Si c'est le porteur d'anticorps {max} rounds de suite, le remède est prêt. Si un chercheur meurt, le remède devient impossible. Tu connais les autres chercheurs.",
  'role.chercheur.o': 'Éliminer tous les terroristes ou développer le remède.',
  'role.civil.p': "Pas de pouvoir. L'un des civils porte l'anticorps sans le savoir : s'il est infecté, il guérit tout seul.",
  'role.civil.o': 'Éliminer tous les terroristes ou faire développer le remède.',
  'role.fanatique.p': 'Pas de pouvoir. Fais-toi passer pour un terroriste pour te faire tuer !',
  'role.fanatique.o': 'Mourir avant la fin du round {fr}. (Rôle neutre : tu joues pour toi.)',
  'camp.civils': 'Civils', 'camp.terroristes': 'Terroristes', 'camp.neutre': 'Neutre', 'camp.egalite': 'Égalité',

  // Messages du moteur
  'f.start': 'La partie commence ! Regardez votre rôle en secret.', 'f.round': 'Round {n}',
  'f.shot': "{target} a été abattu(e). C'était : {role}.", 'f.virusDeath': "{target} est mort(e) du virus. C'était : {role}.",
  'f.cureStep': 'Remède : étape {n}/{max}.', 'f.cureImpossible': 'Remède : impossible.', 'f.noVirusDeath': 'Morts du virus : aucun.',
  'f.infected': 'Infectés actuellement : {n}.', 'f.paused': 'Partie en pause.', 'f.resumed': 'Reprise de la partie.',
  'f.end': 'Fin de la partie — {winner} ! {reason}',
  'n.youShot': 'Tu as tiré sur {target} ({role}).', 'n.journal': '{target} est : {role}.',
  'n.testPos': 'Test POSITIF : tu es infecté(e).', 'n.testNeg': "Test négatif : tu n'es pas infecté(e).",
  'n.virus': '{by} a lancé le virus sur {target}. Effet à la fin du round.',
  'n.antidote': 'Antidote programmé sur {target}. Effet à la fin du round (guérit et bloque la propagation).',
  'n.researchWithYou': '{by} a fait une recherche avec toi.',
  'n.researchDone': 'Recherche faite par {by} avec {target}. Résultat annoncé au prochain round.', 'n.bet': 'Pari enregistré.',
  'r.cure': 'Le remède a été développé !', 'r.allTerroDead': 'Tous les terroristes ont été éliminés.',
  'r.onlyTerro': "Il ne reste plus que les terroristes (et peut-être le porteur d'anticorps).", 'r.hostStop': "Partie arrêtée par l'hôte.",
  'w.civils': 'Victoire des Civils', 'w.terroristes': 'Victoire des Terroristes', 'w.egalite': 'Égalité',
  'pt.camp': 'Camp gagnant +1', 'pt.enq': 'A éliminé tous les terroristes +1', 'pt.fan': 'Mort avant la fin du round {fr} +1',
  'pt.surv': 'Survivant +1', 'pt.betCamp': 'Pari camp gagnant +1', 'pt.betTerro': 'Pari terroristes +1', 'pt.betAnti': 'Pari anticorps +1',

  // Erreurs
  'err.notPlaying': "La partie n'est pas en cours.", 'err.paused': 'La partie est en pause.', 'err.youAreDead': 'Tu es mort(e), tu ne peux plus agir.',
  'err.unknownTarget': 'Cible inconnue.', 'err.targetDead': 'Cette personne est déjà morte.', 'err.noSelf': 'Tu ne peux pas te cibler toi-même.',
  'err.alreadyStarted': 'La partie a déjà commencé.', 'err.minPlayers': 'Il faut au moins {n} joueurs.',
  'err.distTotal': 'La répartition doit faire {n} rôles (actuellement {total}).', 'err.distTerro': 'Il faut au moins 1 terroriste.',
  'err.distCivil': "Il faut au moins 1 civil (pour le porteur d'anticorps).", 'err.bulletUsed': 'Tu as déjà utilisé ta balle.',
  'err.shotThisRound': 'Tu as déjà tiré ce round.', 'err.noWeapon': "Tu n'as pas d'arme.", 'err.notRole': "Ce n'est pas ton rôle.",
  'err.investigatedThisRound': 'Tu as déjà enquêté ce round.', 'err.testUsed': 'Tu as déjà fait ton test.', 'err.virusUsed': 'Le virus a déjà été lancé.',
  'err.virusPending': 'Le virus est déjà programmé ce round (par {by}).', 'err.antidoteUsed': 'Tu as déjà utilisé ton antidote.',
  'err.antidotePending': 'Ton antidote est déjà programmé ce round.', 'err.cureImpossible': 'Le remède est devenu impossible.',
  'err.researchDone': 'Une recherche a déjà été faite ce round (par {by}).', 'err.betsOff': 'Les paris des morts sont désactivés.',
  'err.betAlive': 'Seuls les morts peuvent parier.', 'err.betDone': 'Tu as déjà parié.', 'err.betCamp': 'Choisis le camp gagnant.',
  'err.generic': 'Une erreur est survenue.',

  // Missions
  'm.tir': 'Vise ta cible avec un pistolet de doigts pendant 3 secondes.',
  'm.recherche': 'Tiens la main de ta cible pendant 5 secondes.', 'm.rechercheLoc': 'Tiens la main de ta cible pendant 5 secondes (vers {loc}).',
  'm.test': 'Va vers {loc} pour faire ton test.', 'm.goTo': 'Va vers {loc}, puis : {g}',
  'gest.0': 'touche ton oreille gauche pendant 3 secondes.', 'gest.1': 'croise les bras pendant 10 secondes.', 'gest.2': 'tape deux fois sur une table.',
  'gest.3': 'fais semblant de passer un appel pendant 5 secondes.', 'gest.4': 'frotte-toi les mains pendant 5 secondes.', 'gest.5': 'lève-toi et étire-toi.',
  'gest.6': 'bois une gorgée (ou fais semblant).', 'gest.7': 'regarde ton reflet (vitre, miroir, écran éteint) pendant 5 secondes.',
  'gest.8': 'pose la main sur ton cœur pendant 5 secondes.', 'gest.9': 'retourne ton téléphone face contre la table pendant 5 secondes.',
  'gest.10': 'gratte-toi le menton pendant 3 secondes.', 'gest.11': 'fais craquer tes doigts.', 'gest.12': 'recoiffe-toi.',
  'gest.13': 'tapote ton épaule droite trois fois.', 'gest.14': 'remonte tes manches.', 'gest.15': 'regarde le plafond pendant 5 secondes.',

  // Lexique
  'gl.title': 'Lexique FR ⇄ EN', 'gl.text': 'Les mots du jeu dans les deux langues, pour que tout le monde parle de la même chose.',
  'gl.search': 'Chercher un mot…', 'gl.dual': 'Afficher aussi les mots-clés dans l’autre langue pendant la partie',
  'lang.label': 'Langue',
}

const en = {
  'app.kicker': 'Hidden role game',
  'app.tagline': 'Terrorists, a virus and antibodies. Who is really on your side?',
  'btn.rules': 'Rules', 'btn.close': 'Close', 'btn.howto': 'How to play (1 min)', 'btn.glossary': 'Glossary',
  'btn.join': 'Join', 'btn.create': 'Create a game', 'btn.back': 'Back', 'btn.cancel': 'Cancel',
  'btn.confirm': 'Confirm?', 'btn.chooseTarget': 'Choose a target', 'btn.validate': 'Confirm',
  'btn.missionDone': 'Mission done — confirm', 'btn.copyLink': 'Copy link', 'btn.linkCopied': 'Link copied',
  'btn.publicScreen': 'Public screen', 'btn.leave': 'Leave', 'btn.start': 'Start the game',
  'btn.resetDist': 'Back to automatic roles', 'btn.doTest': 'Take my test', 'btn.pause': 'Pause',
  'btn.resume': 'Resume', 'btn.endRound': 'End the round now', 'btn.stop': 'Stop (draw)',
  'btn.replay': 'Play again with the same players', 'btn.home': 'Home', 'btn.watchPublic': 'Watch the public screen',
  'btn.validateBet': 'Place my bet',
  'loading': 'Loading…',
  'home.name': 'Your first name', 'home.namePh': 'E.g. Sam', 'home.join': 'Join a game', 'home.or': 'Or create a game',
  'home.code': 'CODE', 'err.enterName': 'Enter your first name.', 'err.noGame': 'No game with this code.',
  'err.nameTaken': 'This name is already taken in this game.',
  'nf.title': 'Game not found', 'nf.text': 'The code {code} does not exist.',
  'ip.title': 'Game in progress', 'ip.text': 'You are not part of this game.',
  'setup.title': 'Firebase is not configured yet', 'setup.text': 'Open src/firebaseConfig.js and paste your Firebase project configuration (see LISEZMOI.md).',

  'lobby.code': 'Game code', 'lobby.scan': 'Scan to join', 'lobby.players': 'Players ({n})',
  'lobby.minWarn': 'Recommended minimum: {n} players.', 'lobby.you': '(you)', 'lobby.host': 'host',
  'lobby.roles': 'Roles in play', 'lobby.rolesAuto': '(auto)', 'lobby.rolesCustom': '(custom)',
  'lobby.total': 'Total: {a} / {b} players', 'lobby.settings': 'Settings',
  'lobby.duration': 'Round length: {n} min — {mode} mode', 'lobby.decoys': 'Decoys: civilians and the fanatic get fake missions too',
  'lobby.locations': 'Spots in the room (one per line, e.g. "the window")',
  'lobby.survival': 'Survivor bonus (+1 point if alive at the end)', 'lobby.bets': 'Dead bets (dead players bet to earn points)',
  'lobby.group': 'Group name for the leaderboard (optional)', 'lobby.groupPh': 'E.g. Thursday crew',
  'lobby.wait': 'Waiting for the host to start…',
  'lobby.sRounds': '{n}-min rounds ({mode} mode)', 'lobby.sDecoys': 'Decoys', 'lobby.sSurvival': 'Survivor bonus',
  'lobby.sBets': 'Dead bets', 'lobby.sGroup': 'Leaderboard: {g}', 'yes': 'yes', 'no': 'no',
  'mode.long': 'Long', 'mode.moyen': 'Medium', 'mode.court': 'Short',
  'mode.long.d': 'Physical missions with spots in the room, decoys available.',
  'mode.moyen.d': 'Simple physical missions (gestures), no spots.',
  'mode.court.d': 'No missions: act directly with a button.',

  'g.round': 'Round {n}', 'g.paused': 'PAUSED', 'g.dead': 'dead', 'g.tapRole': 'Tap to see your role', 'g.secretly': '(secretly!)',
  'g.tapHide': 'Tap to hide', 'g.camp': 'Side: {c}', 'g.goal': 'Goal', 'g.allyT': 'Other terrorists', 'g.allyR': 'Other researchers',
  'g.actions': 'My actions', 'g.secret': 'My secret info', 'g.secretEmpty': 'Your action results will appear here. Nobody else can see them.',
  'g.feed': 'Announcements', 'g.feedEmpty': 'Nothing yet.', 'g.circle': 'The circle', 'g.history': 'History', 'g.target': 'Target',
  'g.mission': 'Mission', 'g.host': 'Host controls',
  'a.shootT': 'Shoot (immediate)', 'a.shootE': 'Shoot (once per round)', 'a.virus': 'Release the virus (team, once)',
  'a.virus.d': 'Takes effect at the end of the round. Then the virus spreads to neighbours.', 'a.antidote': 'Antidote (once)',
  'a.antidote.d': 'Cures someone (including you) at the end of the round and blocks the spread that round.',
  'a.journal': 'Investigate (once per round)', 'a.journal.d': 'The result appears right away in your secret info.',
  'a.research': 'Research (once per round for the team)',
  'a.research.d': 'Cure: step {n}/{max}. You must pick the antibody carrier {max} rounds in a row. Your target will know you researched with them.',
  'a.research.imp': 'The cure is now impossible.', 'a.test': 'Infection test (once per game)',
  'a.noPower': 'You have no power: watch, talk, bluff.', 'a.noPowerF': 'Pretend to be a terrorist!',
  'a.decoys': 'Fake missions (no effect)', 'a.decoys.d': 'Do them to look suspicious and muddy the waters.',
  's.oneBullet': '1 bullet', 's.used': 'used', 's.available': 'available', 's.launched': 'released', 's.scheduled': 'scheduled',
  's.shotDone': 'already shot this round', 's.doneRound': 'done this round', 's.impossible': 'impossible',
  'dead.title': 'You are dead', 'dead.text': 'Stay silent: no more talking or signals to living players.',
  'bet.title': 'Dead bets (+1 point per correct bet)', 'bet.once': 'One bet only, final.', 'bet.camp': 'Which side will win?',
  'bet.terro': 'Who are the terrorists? (you must find them all)', 'bet.anti': 'Who carries the antibody?', 'bet.yours': 'Your bet',
  'bet.yCamp': 'Winning side', 'bet.yTerro': 'Terrorists', 'bet.yAnti': 'Antibody',

  'end.win': '{c} win', 'end.draw': 'Draw', 'end.round': 'Game ended in round {n}.', 'end.roles': 'All roles',
  'end.colN': '#', 'end.colPlayer': 'Player', 'end.colRole': 'Role', 'end.colState': 'Status', 'end.colPts': 'Pts',
  'end.alive': 'Alive', 'end.deadAt': 'Dead R{n} · {c}', 'cause.balle': 'shot', 'cause.virus': 'virus', 'end.antibody': 'antibody',
  'end.hint': 'Hover or long-press the points for details.', 'end.yourPts': 'Your points: {d}',
  'lb.title': 'Leaderboard — {g}', 'lb.empty': 'No points recorded yet.', 'lb.pts': 'Points', 'lb.wins': 'Wins', 'lb.games': 'Games',
  'pub.join': 'Scan or enter the code on your phone',

  'role.terroriste': 'Terrorist', 'role.enqueteur': 'Investigator', 'role.journaliste': 'Journalist',
  'role.chercheur': 'Researcher', 'role.civil': 'Civilian', 'role.fanatique': 'Fanatic',
  'role.terroriste.p': 'You have 1 bullet and 1 antidote (each once per game). Your team has 1 virus to release (once). You know the other terrorists.',
  'role.terroriste.o': 'Eliminate everyone except the antibody carrier. At least one terrorist must stay alive.',
  'role.enqueteur.p': 'You can shoot one person every round.',
  'role.enqueteur.o': 'Eliminate all the terrorists yourself. (Neutral role: you play for yourself.)',
  'role.journaliste.p': "Every round, you can learn one person's role (but not whether they carry the antibody).",
  'role.journaliste.o': 'Eliminate all terrorists or get the cure developed.',
  'role.chercheur.p': 'Once per round (for the whole team), research with someone. If it is the antibody carrier {max} rounds in a row, the cure is ready. If a researcher dies, the cure becomes impossible. You know the other researchers.',
  'role.chercheur.o': 'Eliminate all terrorists or develop the cure.',
  'role.civil.p': 'No power. One civilian carries the antibody without knowing it: if infected, they heal on their own.',
  'role.civil.o': 'Eliminate all terrorists or get the cure developed.',
  'role.fanatique.p': 'No power. Pretend to be a terrorist to get yourself killed!',
  'role.fanatique.o': 'Die before the end of round {fr}. (Neutral role: you play for yourself.)',
  'camp.civils': 'Civilians', 'camp.terroristes': 'Terrorists', 'camp.neutre': 'Neutral', 'camp.egalite': 'Draw',

  'f.start': 'The game begins! Check your role secretly.', 'f.round': 'Round {n}',
  'f.shot': '{target} was shot. They were: {role}.', 'f.virusDeath': '{target} died from the virus. They were: {role}.',
  'f.cureStep': 'Cure: step {n}/{max}.', 'f.cureImpossible': 'Cure: impossible.', 'f.noVirusDeath': 'Virus deaths: none.',
  'f.infected': 'Currently infected: {n}.', 'f.paused': 'Game paused.', 'f.resumed': 'Game resumed.',
  'f.end': 'Game over — {winner}! {reason}',
  'n.youShot': 'You shot {target} ({role}).', 'n.journal': '{target} is: {role}.',
  'n.testPos': 'Test POSITIVE: you are infected.', 'n.testNeg': 'Test negative: you are not infected.',
  'n.virus': '{by} released the virus on {target}. Takes effect at the end of the round.',
  'n.antidote': 'Antidote scheduled on {target}. Takes effect at the end of the round (cures and blocks the spread).',
  'n.researchWithYou': '{by} did a research with you.',
  'n.researchDone': 'Research by {by} with {target}. Result announced next round.', 'n.bet': 'Bet saved.',
  'r.cure': 'The cure has been developed!', 'r.allTerroDead': 'All terrorists have been eliminated.',
  'r.onlyTerro': 'Only the terrorists are left (and maybe the antibody carrier).', 'r.hostStop': 'Game stopped by the host.',
  'w.civils': 'Civilians win', 'w.terroristes': 'Terrorists win', 'w.egalite': 'Draw',
  'pt.camp': 'Winning side +1', 'pt.enq': 'Eliminated all terrorists +1', 'pt.fan': 'Died before end of round {fr} +1',
  'pt.surv': 'Survivor +1', 'pt.betCamp': 'Bet: winning side +1', 'pt.betTerro': 'Bet: terrorists +1', 'pt.betAnti': 'Bet: antibody +1',

  'err.notPlaying': 'The game is not running.', 'err.paused': 'The game is paused.', 'err.youAreDead': 'You are dead, you can no longer act.',
  'err.unknownTarget': 'Unknown target.', 'err.targetDead': 'This person is already dead.', 'err.noSelf': 'You cannot target yourself.',
  'err.alreadyStarted': 'The game has already started.', 'err.minPlayers': 'At least {n} players are needed.',
  'err.distTotal': 'Roles must add up to {n} (currently {total}).', 'err.distTerro': 'At least 1 terrorist is needed.',
  'err.distCivil': 'At least 1 civilian is needed (for the antibody carrier).', 'err.bulletUsed': 'You already used your bullet.',
  'err.shotThisRound': 'You already shot this round.', 'err.noWeapon': 'You have no weapon.', 'err.notRole': 'This is not your role.',
  'err.investigatedThisRound': 'You already investigated this round.', 'err.testUsed': 'You already took your test.', 'err.virusUsed': 'The virus was already released.',
  'err.virusPending': 'The virus is already scheduled this round (by {by}).', 'err.antidoteUsed': 'You already used your antidote.',
  'err.antidotePending': 'Your antidote is already scheduled this round.', 'err.cureImpossible': 'The cure is now impossible.',
  'err.researchDone': 'A research was already done this round (by {by}).', 'err.betsOff': 'Dead bets are turned off.',
  'err.betAlive': 'Only dead players can bet.', 'err.betDone': 'You already placed your bet.', 'err.betCamp': 'Choose the winning side.',
  'err.generic': 'Something went wrong.',

  'm.tir': 'Aim at your target with a finger gun for 3 seconds.',
  'm.recherche': "Hold your target's hand for 5 seconds.", 'm.rechercheLoc': "Hold your target's hand for 5 seconds (near {loc}).",
  'm.test': 'Go to {loc} to take your test.', 'm.goTo': 'Go to {loc}, then: {g}',
  'gest.0': 'touch your left ear for 3 seconds.', 'gest.1': 'cross your arms for 10 seconds.', 'gest.2': 'tap a table twice.',
  'gest.3': 'pretend to make a phone call for 5 seconds.', 'gest.4': 'rub your hands together for 5 seconds.', 'gest.5': 'stand up and stretch.',
  'gest.6': 'take a sip (or pretend to).', 'gest.7': 'look at your reflection (window, mirror, black screen) for 5 seconds.',
  'gest.8': 'put your hand on your heart for 5 seconds.', 'gest.9': 'turn your phone face down on the table for 5 seconds.',
  'gest.10': 'scratch your chin for 3 seconds.', 'gest.11': 'crack your knuckles.', 'gest.12': 'fix your hair.',
  'gest.13': 'tap your right shoulder three times.', 'gest.14': 'roll up your sleeves.', 'gest.15': 'look at the ceiling for 5 seconds.',

  'gl.title': 'Glossary EN ⇄ FR', 'gl.text': 'Game words in both languages, so everyone talks about the same thing.',
  'gl.search': 'Search a word…', 'gl.dual': 'Also show key words in the other language during the game',
  'lang.label': 'Language',
}

export const DICT = { fr, en }
export const LANGS = ['fr', 'en']

// Mots-clés du lexique (clé de traduction ou paire directe)
export const GLOSSARY = [
  ['role.terroriste'], ['role.enqueteur'], ['role.journaliste'], ['role.chercheur'], ['role.civil'], ['role.fanatique'],
  ['camp.civils'], ['camp.neutre'],
  [null, 'virus', 'virus'], [null, 'infecté(e)', 'infected'], [null, 'antidote', 'antidote'], [null, 'anticorps / porteur d’anticorps', 'antibody / antibody carrier'],
  [null, 'remède', 'cure'], [null, 'recherche', 'research'], [null, 'enquête / enquêter', 'investigation / investigate'],
  [null, 'tirer / tir', 'shoot / shot'], [null, 'balle', 'bullet'], [null, 'propagation / se propager', 'spread / to spread'],
  [null, 'voisin', 'neighbour'], [null, 'cercle', 'circle'], [null, 'round', 'round'], [null, 'mort(e)', 'dead'], [null, 'vivant(e)', 'alive'],
  [null, 'test', 'test'], [null, 'mission', 'mission'], [null, 'leurre', 'decoy'], [null, 'pari', 'bet'], [null, 'camp', 'side'],
  [null, 'hôte', 'host'], [null, 'suspect / suspecter', 'suspect / to suspect'], [null, 'menteur / mentir', 'liar / to lie'],
  [null, 'faire confiance', 'to trust'], [null, 'bluffer', 'to bluff'], [null, 'preuve', 'proof'], [null, 'accuser', 'to accuse'],
]

function interp(str, params) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (params && params[k] != null ? params[k] : `{${k}}`))
}
export function translate(lang, key, params) {
  const s = DICT[lang]?.[key] ?? DICT.fr[key] ?? key
  return interp(s, { max: CURE_STEPS, fr: FANATIC_MAX_ROUND, ...(params || {}) })
}

const I18nCtx = createContext(null)
const read = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, v) } catch { /* rien */ } }
const guess = () => { try { return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en' } catch { return 'fr' } }

export function I18nProvider({ children }) {
  const [lang, setLangS] = useState(() => read('pz_lang', guess()))
  const [dual, setDualS] = useState(() => read('pz_dual', '0') === '1')
  const setLang = (l) => { setLangS(l); write('pz_lang', l); document.documentElement.lang = l }
  const setDual = (v) => { setDualS(v); write('pz_dual', v ? '1' : '0') }
  return createElement(I18nCtx.Provider, { value: { lang, setLang, dual, setDual } }, children)
}

export function useI18n() {
  const { lang, setLang, dual, setDual } = useContext(I18nCtx)
  const other = lang === 'fr' ? 'en' : 'fr'
  const t = (key, params) => translate(lang, key, { max: CURE_STEPS, fr: FANATIC_MAX_ROUND, ...(params || {}) })
  // Mot-clé avec traduction dans l'autre langue si l'option est activée
  const kw = (key) => (dual ? `${t(key)} (${translate(other, key)})` : t(key))
  const roleName = (role) => kw(`role.${role}`)
  const campName = (camp) => kw(`camp.${camp}`)
  const playerLabel = (game, id) => { const p = game?.players?.[id]; return p ? `${p.name} (n°${p.number})` : '?' }
  // Traduit un message du moteur { k, p }
  const msg = (m, game) => {
    if (!m) return ''
    if (m.text) return m.text // anciens messages
    const p = { ...(m.p || {}) }
    for (const k of ['target', 'by']) if (p[k]) p[k] = playerLabel(game, p[k])
    if (p.role) p.role = roleName(p.role)
    if (p.winner) p.winner = t(`w.${p.winner}`)
    if (p.reason) p.reason = t(p.reason)
    return t(m.k, p)
  }
  const errText = (e, game) => {
    if (e?.key) {
      const p = { ...(e.params || {}) }
      if (p.by) p.by = playerLabel(game, p.by)
      return t(e.key, p)
    }
    if (e?.message && DICT.fr[e.message]) return t(e.message)
    return e?.message || t('err.generic')
  }
  const missionText = (m) => {
    if (!m) return null
    if (m.t === 'tir') return t('m.tir')
    if (m.t === 'recherche') return m.loc ? t('m.rechercheLoc', { loc: m.loc }) : t('m.recherche')
    if (m.t === 'test') return t('m.test', { loc: m.loc })
    if (m.t === 'geste') {
      const g = t(`gest.${m.g}`)
      return m.loc ? t('m.goTo', { loc: m.loc, g }) : g.charAt(0).toUpperCase() + g.slice(1)
    }
    return null
  }
  const colon = lang === 'fr' ? '\u00a0: ' : ': '
  return { colon, t, lang, setLang, dual, setDual, other, kw, roleName, campName, playerLabel, msg, errText, missionText }
}

// ---------- Comptes ----------
Object.assign(DICT.fr, {
  'acc.title': 'Connexion', 'acc.text': 'Ton compte garde tes points et ton classement d’une partie à l’autre.',
  'acc.name': 'Nom et prénom', 'acc.namePh': 'Ex : Aferyat Aharone', 'acc.pin': 'Code PIN (4 chiffres)',
  'acc.pin2': 'Confirme ton code PIN', 'acc.login': 'Se connecter', 'acc.create': 'Créer mon compte',
  'acc.new': 'Aucun compte à ce nom. Choisis un code PIN pour le créer.', 'acc.as': 'Connecté : {name}', 'acc.logout': 'Changer de compte',
  'acc.forgot': 'Code oublié ? Demande à l’organisateur de supprimer ton compte dans Firebase.',
  'err.nameShort': 'Entre ton nom et ton prénom.', 'err.pinFormat': 'Le code PIN doit faire 4 chiffres.', 'err.badPin': 'Code PIN incorrect.',
  'err.pinMismatch': 'Les deux codes PIN ne sont pas identiques.', 'err.accExists': 'Ce compte existe déjà.',
  'me.stats': 'Mes stats', 'me.points': '{n} points', 'me.games': '{n} parties', 'me.wins': '{n} victoires',
  'lb.global': 'Classement général',
})
Object.assign(DICT.en, {
  'acc.title': 'Sign in', 'acc.text': 'Your account keeps your points and ranking from one game to the next.',
  'acc.name': 'Last name and first name', 'acc.namePh': 'E.g. Smith Sam', 'acc.pin': 'PIN code (4 digits)',
  'acc.pin2': 'Confirm your PIN', 'acc.login': 'Sign in', 'acc.create': 'Create my account',
  'acc.new': 'No account with this name. Choose a PIN to create it.', 'acc.as': 'Signed in: {name}', 'acc.logout': 'Switch account',
  'acc.forgot': 'Forgot your PIN? Ask the organiser to delete your account in Firebase.',
  'err.nameShort': 'Enter your last name and first name.', 'err.pinFormat': 'The PIN must be 4 digits.', 'err.badPin': 'Wrong PIN.',
  'err.pinMismatch': 'The two PINs do not match.', 'err.accExists': 'This account already exists.',
  'me.stats': 'My stats', 'me.points': '{n} points', 'me.games': '{n} games', 'me.wins': '{n} wins',
  'lb.global': 'Overall leaderboard',
})

// ---------- Règles + vidéo d'explication ----------
// ⚠️ À METTRE À JOUR à chaque changement de règle (les chiffres {max} et {fr} viennent du moteur).
Object.assign(DICT.fr, {
  'rules.title': 'Règles de Patient Zéro',
  'rules.intro': 'Jeu à rôles cachés. On discute à voix haute, le site gère les actions secrètes. Pas de vote : on meurt seulement par balle ou par le virus.',
  'rules.h.flow': 'Déroulement',
  'rules.flow.1': 'Chacun reçoit un numéro (public) et un rôle (secret). Les joueurs sont placés en cercle par numéro.',
  'rules.flow.2': 'La partie se joue en rounds chronométrés. Les tirs et les enquêtes ont un effet immédiat. Le virus, l’antidote et la recherche s’appliquent à la fin du round.',
  'rules.flow.3': 'Au début de chaque round : avancement du remède, morts du virus, nombre d’infectés.',
  'rules.flow.4': 'Un mort voit son rôle révélé (jamais s’il avait l’anticorps) et doit se taire.',
  'rules.flow.5': 'Chaque joueur peut faire un seul test dans la partie pour savoir s’il est infecté.',
  'rules.h.virus': 'Le virus',
  'rules.virus.1': 'À la fin de chaque round, un infecté contamine ses voisins vivants (numéro juste avant et juste après ; les morts sont sautés ; le dernier et le n°1 sont voisins).',
  'rules.virus.2': 'Un infecté meurt à la fin du round qui suit son infection.',
  'rules.virus.3': 'Un joueur qui reçoit l’antidote est guéri et bloque la propagation ce round-là.',
  'rules.virus.4': 'Le porteur d’anticorps (un civil, qui ne le sait pas) guérit tout seul.',
  'rules.h.win': 'Victoire',
  'rules.win.1': 'Civils : tous les terroristes sont morts, OU le remède est prêt ({max} recherches réussies d’affilée sur le porteur d’anticorps).',
  'rules.win.2': 'Terroristes : il ne reste plus qu’eux (et éventuellement le porteur d’anticorps).',
  'rules.win.3': 'Rôles neutres : ils ont leur propre objectif, peu importe le camp gagnant.',
  'rules.h.roles': 'Rôles', 'rules.h.missions': 'Missions (selon la durée des rounds)',
  'rules.missions.note': 'En mode Long ou Moyen, chaque pouvoir demande un geste réel tiré au sort, que les autres peuvent voir. Tu fais le geste, puis tu valides sur ton téléphone. Ça marche à la confiance.',
  'rules.h.points': 'Points et classement',
  'rules.points.1': 'Camp gagnant : +1 (morts compris). Enquêteur qui a tué tous les terroristes : +1. Fanatique mort avant la fin du round {fr} : +1.',
  'rules.points.2': 'Option survivant : +1 si vivant à la fin. Option paris des morts : +1 par bon pari (camp gagnant, terroristes, anticorps).',
  'rules.points.3': 'Les points sont rattachés à ton compte (nom + code PIN) : tu les gardes d’une partie à l’autre.',
  'rules.h.lang': 'Langues',
  'rules.lang.1': 'Chaque joueur choisit FR ou EN en haut de l’écran. Le lexique donne les mots du jeu dans les deux langues.',

  'ex.title': 'Comment jouer', 'ex.replay': 'Revoir', 'ex.prev': 'Précédent', 'ex.next': 'Suivant', 'ex.pause': 'Pause', 'ex.play': 'Lecture',
  'ex.s1.t': 'Un cercle de joueurs', 'ex.s1.d': 'Chacun reçoit un numéro. On s’assoit en cercle : tes voisins comptent.',
  'ex.s2.t': 'Un rôle secret', 'ex.s2.d': 'Regarde ton rôle en cachette sur ton téléphone. Les autres ne doivent pas le voir.',
  'ex.s3.t': 'Le virus est lâché', 'ex.s3.d': 'Les terroristes infectent un joueur. Personne ne sait qui.',
  'ex.s4.t': 'Il se propage', 'ex.s4.d': 'À chaque fin de round, un infecté contamine ses deux voisins. Un round plus tard, il meurt.',
  'ex.s5.t': 'L’antidote bloque', 'ex.s5.d': 'Un joueur soigné guérit et bloque la propagation de son côté.',
  'ex.s6.t': 'Les tirs sont immédiats', 'ex.s6.d': 'Terroristes et enquêteur peuvent tirer. Le rôle du mort est révélé à tous.',
  'ex.s7.t': 'Les civils gagnent…', 'ex.s7.d': '…si tous les terroristes meurent, ou si les chercheurs trouvent le porteur d’anticorps {max} rounds de suite.',
  'ex.s8.t': 'Les terroristes gagnent…', 'ex.s8.d': '…s’il ne reste plus qu’eux. Les neutres jouent pour eux-mêmes.',
  'ex.s9.t': 'À vous de jouer', 'ex.s9.d': 'On parle à voix haute, on agit en secret. Bluffe, accuse, survis.',
})
Object.assign(DICT.en, {
  'rules.title': 'Patient Zero rules',
  'rules.intro': 'A hidden role game. Talk out loud; the website handles secret actions. No voting: you only die from a bullet or the virus.',
  'rules.h.flow': 'How it works',
  'rules.flow.1': 'Everyone gets a number (public) and a role (secret). Players sit in a circle by number.',
  'rules.flow.2': 'The game is played in timed rounds. Shots and investigations take effect immediately. Virus, antidote and research apply at the end of the round.',
  'rules.flow.3': 'At the start of each round: cure progress, virus deaths, number of infected.',
  'rules.flow.4': 'A dead player has their role revealed (never whether they had the antibody) and must stay silent.',
  'rules.flow.5': 'Each player can take one test per game to find out if they are infected.',
  'rules.h.virus': 'The virus',
  'rules.virus.1': 'At the end of each round, an infected player infects their living neighbours (number just before and just after; dead players are skipped; the last and #1 are neighbours).',
  'rules.virus.2': 'An infected player dies at the end of the round after they were infected.',
  'rules.virus.3': 'A player who gets the antidote is cured and blocks the spread that round.',
  'rules.virus.4': 'The antibody carrier (a civilian who doesn’t know it) heals on their own.',
  'rules.h.win': 'Winning',
  'rules.win.1': 'Civilians: all terrorists are dead, OR the cure is ready ({max} successful researches in a row on the antibody carrier).',
  'rules.win.2': 'Terrorists: only they are left (and possibly the antibody carrier).',
  'rules.win.3': 'Neutral roles: they have their own goal, whichever side wins.',
  'rules.h.roles': 'Roles', 'rules.h.missions': 'Missions (depending on round length)',
  'rules.missions.note': 'In Long or Medium mode, each power requires a real random gesture that others can see. Do the gesture, then confirm on your phone. It works on trust.',
  'rules.h.points': 'Points and leaderboard',
  'rules.points.1': 'Winning side: +1 (dead included). Investigator who killed all terrorists: +1. Fanatic dead before the end of round {fr}: +1.',
  'rules.points.2': 'Survivor option: +1 if alive at the end. Dead bets option: +1 per correct bet (winning side, terrorists, antibody).',
  'rules.points.3': 'Points are tied to your account (name + PIN): you keep them from one game to the next.',
  'rules.h.lang': 'Languages',
  'rules.lang.1': 'Each player picks FR or EN at the top of the screen. The glossary gives the game words in both languages.',

  'ex.title': 'How to play', 'ex.replay': 'Replay', 'ex.prev': 'Previous', 'ex.next': 'Next', 'ex.pause': 'Pause', 'ex.play': 'Play',
  'ex.s1.t': 'A circle of players', 'ex.s1.d': 'Everyone gets a number. Sit in a circle: your neighbours matter.',
  'ex.s2.t': 'A secret role', 'ex.s2.d': 'Check your role secretly on your phone. Nobody else should see it.',
  'ex.s3.t': 'The virus is released', 'ex.s3.d': 'The terrorists infect one player. Nobody knows who.',
  'ex.s4.t': 'It spreads', 'ex.s4.d': 'At the end of each round, an infected player infects both neighbours. One round later, they die.',
  'ex.s5.t': 'The antidote blocks it', 'ex.s5.d': 'A cured player heals and blocks the spread on their side.',
  'ex.s6.t': 'Shots are immediate', 'ex.s6.d': 'Terrorists and the investigator can shoot. The dead player’s role is revealed to all.',
  'ex.s7.t': 'Civilians win…', 'ex.s7.d': '…if all terrorists die, or if the researchers find the antibody carrier {max} rounds in a row.',
  'ex.s8.t': 'Terrorists win…', 'ex.s8.d': '…if only they are left. Neutral roles play for themselves.',
  'ex.s9.t': 'Your turn', 'ex.s9.d': 'Talk out loud, act in secret. Bluff, accuse, survive.',
})

Object.assign(DICT.fr, { 'f.type.death': 'Mort', 'f.type.info': 'Info', 'f.type.secret': 'Secret', 'f.type.action': 'Action', 'f.type.end': 'Fin' })
Object.assign(DICT.en, { 'f.type.death': 'Death', 'f.type.info': 'Info', 'f.type.secret': 'Secret', 'f.type.action': 'Action', 'f.type.end': 'End' })
