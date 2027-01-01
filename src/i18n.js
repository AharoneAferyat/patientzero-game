// ============================================================
//  PATIENT ZERO — traductions FR / EN
//  Chaque joueur choisit sa langue (bouton FR | EN en haut).
//  Pour ajouter une langue : copier le bloc "en" et traduire.
// ============================================================
import { createContext, useContext, useState, createElement, useEffect } from 'react'
import { CURE_STEPS, FANATIC_MAX_ROUND, SPOTS } from './engine'

const fr = {
  // Général
  'app.kicker': 'Jeu à rôles cachés',
  'app.tagline': 'Terroristes, virus et anticorps. Qui est vraiment de ton côté ?',
  'btn.rules': 'Règles', 'btn.close': 'Fermer', 'btn.howto': 'Comment jouer (3 min)', 'btn.glossary': 'Lexique',
  'btn.join': 'Rejoindre', 'btn.create': 'Créer une partie', 'btn.back': 'Retour', 'btn.cancel': 'Annuler',
  'btn.confirm': 'Confirmer ?', 'btn.chooseTarget': 'Choisir une cible', 'btn.validate': 'Valider',
  'btn.missionDone': 'Mission faite — valider', 'btn.copyLink': 'Copier le lien', 'btn.linkCopied': 'Lien copié',
  'btn.publicScreen': 'Écran public', 'btn.leave': 'Quitter', 'btn.start': 'Lancer la partie',
  'btn.resetDist': 'Revenir à la répartition auto', 'btn.doTest': 'Faire mon test', 'btn.pause': 'Pause',
  'btn.resume': 'Reprendre', 'btn.endRound': 'Finir la manche maintenant', 'btn.stop': 'Arrêter (égalité)',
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
  'lobby.minWarn': 'Il faut entre 6 et 16 joueurs pour lancer (actuellement {n}).', 'lobby.you': '(toi)', 'lobby.host': 'hôte',
  'lobby.roles': 'Rôles en jeu', 'lobby.rolesAuto': '(auto)', 'lobby.rolesCustom': '(personnalisés)',
  'lobby.total': 'Total : {a} / {b} joueurs', 'lobby.settings': 'Réglages',
  'lobby.duration': "Durée d'une manche : {n} min — mode {mode}", 'lobby.decoys': 'Leurres : les civils et le fanatique ont aussi de fausses missions',
  'lobby.locations': 'Lieux dans la pièce (un par ligne, ex : « la fenêtre »)',
  'lobby.survival': 'Bonus survivant (+1 point si vivant à la fin)', 'lobby.bets': 'Paris des morts (les morts parient pour gagner des points)',
  'lobby.group': 'Nom du groupe pour le classement (facultatif)', 'lobby.groupPh': 'Ex : Les potes du jeudi',
  'lobby.wait': "En attente du lancement par l'hôte…",
  'lobby.sRounds': 'Manches de {n} min (mode {mode})', 'lobby.sDecoys': 'Leurres', 'lobby.sSurvival': 'Bonus survivant',
  'lobby.sBets': 'Paris des morts', 'lobby.sGroup': 'Classement : {g}', 'yes': 'oui', 'no': 'non',
  'mode.long': 'Long', 'mode.moyen': 'Moyen', 'mode.court': 'Court',
  'mode.long.d': 'Missions physiques avec lieux dans la pièce, leurres possibles.',
  'mode.moyen.d': 'Missions physiques simples (des gestes), sans lieux.',
  'mode.court.d': 'Pas de mission : on agit directement par bouton.',

  // Partie
  'g.round': 'Manche {n}', 'g.paused': 'PAUSE', 'g.dead': 'mort(e)', 'g.tapRole': 'Appuie pour voir ton rôle', 'g.secretly': '(en cachette !)',
  'g.tapHide': 'Appuie pour cacher', 'g.camp': 'Camp : {c}', 'g.goal': 'Objectif', 'g.allyT': 'Autres terroristes', 'g.allyR': 'Autres chercheurs',
  'g.actions': 'Mes actions', 'g.secret': 'Mes infos secrètes', 'g.secretEmpty': "Tes résultats d'actions apparaîtront ici. Personne d'autre ne les voit.",
  'g.feed': 'Annonces', 'g.feedEmpty': "Rien pour l'instant.", 'g.circle': 'Le cercle (virtuel)', 'g.history': 'Historique', 'g.target': 'Cible',
  'g.mission': 'Mission', 'g.host': "Contrôles de l'hôte",
  'a.shootT': 'Tirer (effet immédiat)', 'a.shootE': 'Tirer (1 fois par manche)', 'a.virus': 'Lancer le virus (équipe, 1 fois)',
  'a.virus.d': 'Effet à la fin de la manche. Ensuite le virus se propage aux voisins.', 'a.antidote': 'Antidote (1 fois)',
  'a.antidote.d': "Guérit quelqu'un (toi compris) à la fin de la manche et bloque la propagation cette manche-là.",
  'a.journal': 'Enquêter (1 fois par manche)', 'a.journal.d': 'Le résultat arrive tout de suite dans tes infos secrètes.',
  'a.research': "Recherche (1 fois par manche pour l'équipe)",
  'a.research.d': "Remède : étape {n}/{max}. Il faut tomber sur le porteur d'anticorps {max} manches de suite. La cible saura que tu as fait une recherche avec elle.",
  'a.research.imp': 'Le remède est devenu impossible.', 'a.test': "Test d'infection (1 fois dans la partie)",
  'a.noPower': "Tu n'as pas de pouvoir : observe, discute, bluffe.", 'a.noPowerF': 'Fais-toi passer pour un terroriste !',
  'a.decoys': 'Fausses missions (sans effet)', 'a.decoys.d': 'Fais-les pour avoir l’air suspect et brouiller les pistes.',
  's.oneBullet': '1 balle', 's.used': 'utilisé', 's.available': 'disponible', 's.launched': 'lancé', 's.scheduled': 'programmé',
  's.shotDone': 'déjà tiré cette manche', 's.doneRound': 'fait cette manche', 's.impossible': 'impossible',
  'dead.title': 'Tu es mort(e)', 'dead.text': 'Reste silencieux : tu ne dois plus parler ni faire de signes aux vivants.',
  'bet.title': 'Paris des morts (+1 point par bon pari)', 'bet.once': 'Un seul pari, définitif.', 'bet.camp': 'Quel camp va gagner ?',
  'bet.terro': 'Qui sont les terroristes ? (il faut tous les trouver)', 'bet.anti': "Qui porte l'anticorps ?", 'bet.yours': 'Ton pari',
  'bet.yCamp': 'Camp gagnant', 'bet.yTerro': 'Terroristes', 'bet.yAnti': 'Anticorps',

  // Fin
  'end.win': 'Victoire des {c}', 'end.draw': 'Égalité', 'end.round': 'Partie terminée à la manche {n}.', 'end.roles': 'Tous les rôles',
  'end.colN': 'n°', 'end.colPlayer': 'Joueur', 'end.colRole': 'Rôle', 'end.colState': 'État', 'end.colPts': 'Pts',
  'end.alive': 'Vivant', 'end.deadAt': 'Mort M{n} · {c}', 'cause.balle': 'balle', 'cause.virus': 'virus', 'end.antibody': 'anticorps',
  'end.hint': 'Survole ou appuie longtemps sur les points pour le détail.', 'end.yourPts': 'Tes points : {d}',
  'lb.title': 'Classement — {g}', 'lb.empty': 'Pas encore de points enregistrés.', 'lb.pts': 'Points', 'lb.wins': 'Victoires', 'lb.games': 'Parties',
  'pub.join': 'Scanne ou entre le code sur ton téléphone',

  // Rôles
  'role.terroriste': 'Terroriste', 'role.enqueteur': 'Enquêteur', 'role.journaliste': 'Journaliste',
  'role.chercheur': 'Chercheur', 'role.civil': 'Civil', 'role.fanatique': 'Fanatique',
  'role.terroriste.p': 'Tu as 1 balle et 1 antidote (une seule fois chacun dans la partie). Ton équipe a 1 virus à lancer (une seule fois). Tu connais les autres terroristes.',
  'role.terroriste.o': "Éliminer tout le monde sauf le porteur d'anticorps. Au moins un terroriste doit être en vie.",
  'role.enqueteur.p': 'Tu peux tirer sur une personne à chaque manche.',
  'role.enqueteur.o': 'Éliminer toi-même tous les terroristes. (Rôle neutre : tu joues pour toi.)',
  'role.journaliste.p': "À chaque manche, tu peux découvrir le rôle d'une personne (sans savoir si elle a l'anticorps).",
  'role.journaliste.o': 'Éliminer tous les terroristes ou faire développer le remède.',
  'role.chercheur.p': "Une fois par manche (pour toute l'équipe), faites une recherche avec quelqu'un. Si c'est le porteur d'anticorps {max} manches de suite, le remède est prêt. Si un chercheur meurt, le remède devient impossible. Tu connais les autres chercheurs.",
  'role.chercheur.o': 'Éliminer tous les terroristes ou développer le remède.',
  'role.civil.p': "Pas de pouvoir. L'un des civils porte l'anticorps sans le savoir : s'il est infecté, il guérit tout seul.",
  'role.civil.o': 'Éliminer tous les terroristes ou faire développer le remède.',
  'role.fanatique.p': 'Pas de pouvoir. Fais-toi passer pour un terroriste pour te faire tuer !',
  'role.fanatique.o': 'Mourir avant la fin de la manche {fr}. (Rôle neutre : tu joues pour toi.)',
  'camp.civils': 'Civils', 'camp.terroristes': 'Terroristes', 'camp.neutre': 'Neutre', 'camp.egalite': 'Égalité',

  // Messages du moteur
  'f.start': 'La partie commence ! Regardez votre rôle en secret.', 'f.round': 'Manche {n}',
  'f.shot': "{target} a été abattu(e). C'était : {role}.", 'f.virusDeath': "{target} est mort(e) du virus. C'était : {role}.",
  'f.cureStep': 'Remède : étape {n}/{max}.', 'f.cureImpossible': 'Remède : impossible.', 'f.noVirusDeath': 'Morts du virus : aucun.',
  'f.infected': 'Infectés actuellement : {n}.', 'f.paused': 'Partie en pause.', 'f.resumed': 'Reprise de la partie.',
  'f.end': 'Fin de la partie — {winner} ! {reason}',
  'n.youShot': 'Tu as tiré sur {target} ({role}).', 'n.journal': '{target} est : {role}.',
  'n.testPos': 'Test POSITIF : tu es infecté(e).', 'n.testNeg': "Test négatif : tu n'es pas infecté(e).",
  'n.virus': '{by} a lancé le virus sur {target}. Effet à la fin de la manche.',
  'n.antidote': 'Antidote programmé sur {target}. Effet à la fin de la manche (guérit et bloque la propagation).',
  'n.researchWithYou': '{by} a fait une recherche avec toi.',
  'n.researchDone': 'Recherche faite par {by} avec {target}. Résultat annoncé à la prochaine manche.', 'n.bet': 'Pari enregistré.',
  'r.cure': 'Le remède a été développé !', 'r.allTerroDead': 'Tous les terroristes ont été éliminés.',
  'r.onlyTerro': "Il ne reste plus que les terroristes (et peut-être le porteur d'anticorps).", 'r.hostStop': "Partie arrêtée par l'hôte.",
  'w.civils': 'Victoire des Civils', 'w.terroristes': 'Victoire des Terroristes', 'w.egalite': 'Égalité',
  'pt.camp': 'Camp gagnant +1', 'pt.enq': 'A éliminé tous les terroristes +1', 'pt.fan': 'Mort avant la fin de la manche {fr} +1',
  'pt.surv': 'Survivant +1', 'pt.betCamp': 'Pari camp gagnant +1', 'pt.betTerro': 'Pari terroristes +1', 'pt.betAnti': 'Pari anticorps +1',

  // Erreurs
  'err.notPlaying': "La partie n'est pas en cours.", 'err.paused': 'La partie est en pause.', 'err.youAreDead': 'Tu es mort(e), tu ne peux plus agir.',
  'err.unknownTarget': 'Cible inconnue.', 'err.targetDead': 'Cette personne est déjà morte.', 'err.noSelf': 'Tu ne peux pas te cibler toi-même.',
  'err.alreadyStarted': 'La partie a déjà commencé.', 'err.minPlayers': 'Il faut au moins {n} joueurs.',
  'err.distTotal': 'La répartition doit faire {n} rôles (actuellement {total}).', 'err.distTerro': 'Il faut au moins 1 terroriste.',
  'err.distCivil': "Il faut au moins 1 Citoyen (pour le porteur d'anticorps).", 'err.bulletUsed': 'Tu as déjà utilisé ta balle.',
  'err.shotThisRound': 'Tu as déjà tiré cette manche.', 'err.noWeapon': "Tu n'as pas d'arme.", 'err.notRole': "Ce n'est pas ton rôle.",
  'err.investigatedThisRound': 'Tu as déjà enquêté cette manche.', 'err.testUsed': 'Tu as déjà fait ton test.', 'err.virusUsed': 'Le virus a déjà été lancé.',
  'err.virusPending': 'Le virus est déjà programmé cette manche (par {by}).', 'err.antidoteUsed': 'Tu as déjà utilisé ton antidote.',
  'err.antidotePending': 'Ton antidote est déjà programmé cette manche.', 'err.cureImpossible': 'Le remède est devenu impossible.',
  'err.researchDone': 'Une recherche a déjà été faite cette manche (par {by}).', 'err.betsOff': 'Les paris des morts sont désactivés.',
  'err.betAlive': 'Seuls les morts peuvent parier.', 'err.betDone': 'Tu as déjà parié.', 'err.betCamp': 'Choisis le camp gagnant.',
  'err.generic': 'Une erreur est survenue.',

  // Missions
  'm.tir': 'Vise ta cible avec un pistolet de doigts pendant 3 secondes.',
  'm.recherche': 'Tiens la main de ta cible pendant 5 secondes.', 'm.rechercheLoc': 'Va vers {loc} et tiens la main de ta cible pendant 5 secondes.',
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
  'btn.rules': 'Rules', 'btn.close': 'Close', 'btn.howto': 'How to play (3 min)', 'btn.glossary': 'Glossary',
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
  'lobby.minWarn': 'You need 6 to 16 players to start (currently {n}).', 'lobby.you': '(you)', 'lobby.host': 'host',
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
  'g.feed': 'Announcements', 'g.feedEmpty': 'Nothing yet.', 'g.circle': 'The circle (virtual)', 'g.history': 'History', 'g.target': 'Target',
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
  'role.civil.p': 'No power. One Citizen carries the antibody without knowing it: if infected, they heal on their own.',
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
  'err.distCivil': 'At least 1 Citizen is needed (for the antibody carrier).', 'err.bulletUsed': 'You already used your bullet.',
  'err.shotThisRound': 'You already shot this round.', 'err.noWeapon': 'You have no weapon.', 'err.notRole': 'This is not your role.',
  'err.investigatedThisRound': 'You already investigated this round.', 'err.testUsed': 'You already took your test.', 'err.virusUsed': 'The virus was already released.',
  'err.virusPending': 'The virus is already scheduled this round (by {by}).', 'err.antidoteUsed': 'You already used your antidote.',
  'err.antidotePending': 'Your antidote is already scheduled this round.', 'err.cureImpossible': 'The cure is now impossible.',
  'err.researchDone': 'A research was already done this round (by {by}).', 'err.betsOff': 'Dead bets are turned off.',
  'err.betAlive': 'Only dead players can bet.', 'err.betDone': 'You already placed your bet.', 'err.betCamp': 'Choose the winning side.',
  'err.generic': 'Something went wrong.',

  'm.tir': 'Aim at your target with a finger gun for 3 seconds.',
  'm.recherche': "Hold your target's hand for 5 seconds.", 'm.rechercheLoc': "Go to {loc} and hold your target's hand for 5 seconds.",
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
  [null, 'voisin', 'neighbour'], [null, 'cercle', 'circle'], [null, 'manche', 'round'], [null, 'mort(e)', 'dead'], [null, 'vivant(e)', 'alive'],
  [null, 'test', 'test'], [null, 'mission', 'mission'], [null, 'leurre', 'decoy'], [null, 'pari', 'bet'], [null, 'camp', 'side'],
  [null, 'hôte', 'host'], [null, 'suspect / suspecter', 'suspect / to suspect'], [null, 'menteur / mentir', 'liar / to lie'],
  [null, 'faire confiance', 'to trust'], [null, 'bluffer', 'to bluff'], [null, 'preuve', 'proof'], [null, 'accuser', 'to accuse'],
]

function interp(str, params) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (params && params[k] != null ? params[k] : `{${k}}`))
}
// Typographie française : espace insécable avant ! ? : ; » et après «, et entre un nombre et son unité,
// pour qu'un signe ou une unité ne se retrouve jamais seul en début de ligne
export function typoFr(str) {
  return String(str)
    .replace(/ ([!?;:»%])/g, '\u00A0$1')
    .replace(/« /g, '«\u00A0')
    .replace(/(\d) (s|min|h|€|joueurs?|manches?|points?|voix|fois)\b/g, '$1\u00A0$2')
    .replace(/ (—|–) /g, '\u00A0$1 ')
}
// Toutes langues : un numéro en fin de phrase reste collé au mot d'avant (« manche 1 », « n°3. », « #5 »), « FR + EN » ne se coupe pas
export function keepTogether(str) {
  return String(str)
    .replace(/ ((?:n°|#)?\d+[.)!]?)$/u, '\u00A0$1')
    .replace(/ ((?:n°|#)\d+[.)!,]?)/gu, '\u00A0$1')
    .replace(/ \+ /g, '\u00A0+\u00A0')
}
export function translate(lang, key, params) {
  const s = DICT[lang]?.[key] ?? DICT.fr[key] ?? key
  const out = interp(s, { max: CURE_STEPS, fr: FANATIC_MAX_ROUND, ...(params || {}) })
  return keepTogether(lang === 'fr' ? typoFr(out) : out)
}

const I18nCtx = createContext(null)
const read = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, v) } catch { /* rien */ } }
const guess = () => { try { return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en' } catch { return 'fr' } }

// ---------- Mode bilingue : chaque texte s'affiche dans les deux langues ----------
// Un BiStr se comporte comme une chaîne (« fr / en ») partout où on attend du texte
// (attributs, concaténation…) et s'affiche en React avec la 2e langue en dessous, plus discrète.
const REACT_EL = Symbol.for('react.element')
function BiView({ a, b, short }) {
  return createElement('span', { className: `bi${short ? ' short' : ''}` },
    createElement('span', { className: 'bi-1' }, a), createElement('span', { className: 'bi-2' }, b))
}
export class BiStr extends String {
  constructor(v, first) {
    const second = first === 'fr' ? 'en' : 'fr'
    const a = v[first], b = v[second]
    const short = a.length + b.length <= 44 && !a.includes('\n') && !b.includes('\n')
    super(short ? `${a} / ${b}` : `${a}\n${b}`)
    this.v = v; this.first = first
    Object.assign(this, { $$typeof: REACT_EL, type: BiView, key: null, ref: null, props: { a, b, short }, _owner: null, _store: {} })
  }
}
export const isBi = (x) => x instanceof BiStr
// Les paramètres déjà bilingues sont remis dans la bonne langue (un seul niveau : les params de t())
const pick1 = (x, l) => (x instanceof BiStr ? x.v[l] : x)
const pick = (x, l) => {
  if (x instanceof BiStr) return x.v[l]
  if (x && typeof x === 'object' && x.constructor === Object && Object.values(x).some((y) => y instanceof BiStr)) return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, pick1(y, l)]))
  return x
}
function biWrap(fr, en, first) {
  return (...args) => {
    const a = fr(...args.map((x) => pick(x, 'fr')))
    const b = en(...args.map((x) => pick(x, 'en')))
    if (typeof a !== 'string' || typeof b !== 'string' || a === b) return first === 'fr' ? a : b
    return new BiStr({ fr: a, en: b }, first)
  }
}

export function I18nProvider({ children }) {
  const [lang, setLangS] = useState(() => read('pz_lang', guess()))
  const [dual, setDualS] = useState(() => read('pz_dual', '0') === '1')
  // Deux langues : choix de la personne ('1' / '0'), sinon réglage de la partie (partie bilingue)
  const [bothPref, setBothPref] = useState(() => read('pz_both', ''))
  const [gameBoth, setGameBoth] = useState(false)
  const setLang = (l) => { setLangS(l); write('pz_lang', l); document.documentElement.lang = l }
  const setDual = (v) => { setDualS(v); write('pz_dual', v ? '1' : '0') }
  const setBoth = (v) => { const x = v ? '1' : '0'; setBothPref(x); write('pz_both', x) }
  const both = bothPref === '' ? gameBoth : bothPref === '1'
  // Langue de la page (sert aussi au panneau « C'est quoi Patient Zero ? » en bas de l'accueil)
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dataset.both = both ? '1' : '0' }, [lang, both])
  return createElement(I18nCtx.Provider, { value: { lang, setLang, dual, setDual, both, setBoth, setGameBoth } }, children)
}

function makeFns(lang, dual) {
  const other = lang === 'fr' ? 'en' : 'fr'
  const t = (key, params) => translate(lang, key, { max: CURE_STEPS, fr: FANATIC_MAX_ROUND, ...(params || {}) })
  // Mot-clé avec traduction dans l'autre langue si l'option est activée
  const kw = (key) => (dual ? `${t(key)} (${translate(other, key)})` : t(key))
  const roleName = (role, sub) => (sub ? kw(`sub.${sub}`) : kw(`role.${role}`))
  const campName = (camp) => kw(`camp.${camp}`)
  const playerLabel = (game, id) => { const p = game?.players?.[id]; return p ? `${p.name} (n°${p.number})` : '?' }
  // Traduit un message du moteur { k, p }
  const msg = (m, game) => {
    if (!m) return ''
    if (m.text) return m.text // anciens messages
    const p = { ...(m.p || {}) }
    for (const k of ['target', 'by', 'a', 'b', 'c']) if (p[k]) p[k] = playerLabel(game, p[k])
    if (p.role) p.role = roleName(p.role, p.sub)
    if (p.winner) p.winner = t(`w.${p.winner}`)
    if (p.reason) p.reason = t(p.reason)
    if (p.cause) p.cause = t(`cause.${p.cause}`)
    if (p.ev) p.ev = t(`ev.${p.ev}`)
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
  // Lieu : lieu du jeu (+ endroit réel choisi par l'hôte) ou ancien lieu écrit à la main
  const placeName = (loc, settings) => (SPOTS.includes(loc) ? (settings?.spots?.[loc] ? `${t(`spot.${loc}`)} (${settings.spots[loc]})` : t(`spot.${loc}`)) : loc)
  const missionText = (m00, settings, uses = 0) => {
    if (!m00) return null
    const m0 = Array.isArray(m00.seq) && m00.seq.length ? { t: m00.t, ...m00.seq[uses % m00.seq.length] } : m00
    const m = m0.loc ? { ...m0, loc: placeName(m0.loc, settings) } : m0
    if (m.t === 'tir') return t('m.tir')
    if (m.t === 'recherche') return m.loc ? t('m.rechercheLoc', { loc: m.loc }) : t('m.recherche')
    if (m.t === 'test') return t('m.test', { loc: m.loc })
    if (m.t === 'geste') {
      const g = m.c != null ? String(m.c).replace(/\.?$/, '.') : t(`gest.${m.g}`)
      return m.loc ? t('m.goTo', { loc: m.loc, g }) : g.charAt(0).toUpperCase() + g.slice(1)
    }
    return null
  }
  return { t, kw, roleName, campName, msg, errText, placeName, missionText }
}

export function useI18n() {
  const { lang, setLang, dual, setDual, both, setBoth, setGameBoth } = useContext(I18nCtx)
  const other = lang === 'fr' ? 'en' : 'fr'
  const colon = lang === 'fr' ? '\u00a0: ' : ': '
  const playerLabel = (game, id) => { const p = game?.players?.[id]; return p ? `${p.name} (n°${p.number})` : '?' }
  let fns = makeFns(lang, dual && !both)
  if (both) {
    const f = makeFns('fr', false), e = makeFns('en', false)
    fns = Object.fromEntries(Object.keys(f).map((k) => [k, biWrap(f[k], e[k], lang)]))
  }
  return { ...fns, colon, lang, setLang, dual, setDual, both, setBoth, setGameBoth, other, playerLabel }
}

// ---------- Comptes ----------
Object.assign(DICT.fr, {
  'acc.title': 'Connexion', 'acc.text': 'Ton compte garde tes points et ton classement d’une partie à l’autre.',
  'acc.name': 'Nom et prénom', 'acc.namePh': 'Ex : Aferyat Aharone', 'acc.pin': 'Code PIN (4 chiffres)',
  'acc.pin2': 'Confirme ton code PIN', 'acc.login': 'Se connecter', 'acc.create': 'Créer mon compte',
  'acc.new': 'Aucun compte à ce nom. Choisis un code PIN pour le créer.', 'acc.as': 'Connecté : {name}', 'acc.logout': 'Changer de compte',
  'acc.forgot': 'Code oublié ?',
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
  'acc.forgot': 'Forgot your PIN?',
  'err.nameShort': 'Enter your last name and first name.', 'err.pinFormat': 'The PIN must be 4 digits.', 'err.badPin': 'Wrong PIN.',
  'err.pinMismatch': 'The two PINs do not match.', 'err.accExists': 'This account already exists.',
  'me.stats': 'My stats', 'me.points': '{n} points', 'me.games': '{n} games', 'me.wins': '{n} wins',
  'lb.global': 'Overall leaderboard',
})

// ---------- Règles + vidéo d'explication ----------
// ⚠️ À METTRE À JOUR à chaque changement de règle (les chiffres {max} et {fr} viennent du moteur).
Object.assign(DICT.fr, {
  'rules.title': 'Règles de Patient Zero',
  'rules.intro': 'Jeu à rôles cachés pour 6 à 16 joueurs. On discute librement, en groupe ou en aparté, et le site gère les actions secrètes. Pas de vote : on meurt seulement par balle ou par le virus.',
  'rules.h.flow': 'Déroulement',
  'rules.flow.1': 'Chacun reçoit un numéro (public) et un rôle (secret). Les numéros forment un cercle virtuel : tes voisins sont les numéros juste avant et juste après le tien, pas les gens à côté de toi.',
  'rules.flow.6': 'Dans la pièce, tout le monde bouge librement : on se déplace, on discute en petits groupes, on fait ses missions discrètement.',
  'rules.flow.2': 'La partie se joue en manches chronométrés. Les tirs et les enquêtes ont un effet immédiat. Le virus, l’antidote et la recherche s’appliquent à la fin de la manche.',
  'rules.flow.3': 'Au début de chaque manche : avancement du remède, morts du virus, nombre d’infectés.',
  'rules.flow.4': 'Un mort voit son rôle révélé (jamais s’il avait l’anticorps) et doit se taire.',
  'rules.flow.5': 'Chaque joueur peut faire un seul test dans la partie pour savoir s’il est infecté.',
  'rules.h.virus': 'Le virus',
  'rules.virus.1': 'À la fin de chaque manche, un infecté contamine ses voisins vivants (numéro juste avant et juste après ; les morts sont sautés ; le dernier et le n°1 sont voisins).',
  'rules.virus.2': 'Un infecté meurt à la fin de la manche qui suit son infection.',
  'rules.virus.3': 'Un joueur qui reçoit l’antidote est guéri et bloque la propagation cette manche-là.',
  'rules.virus.4': 'Le porteur d’anticorps (un Citoyen, qui ne le sait pas) guérit tout seul.',
  'rules.h.win': 'Victoire',
  'rules.win.1': 'Civils : tous les terroristes sont morts, OU le remède est prêt ({max} recherches réussies d’affilée sur le porteur d’anticorps).',
  'rules.win.2': 'Terroristes : il ne reste plus qu’eux (et éventuellement le porteur d’anticorps).',
  'rules.win.3': 'Rôles neutres : ils ont leur propre objectif, peu importe le camp gagnant.',
  'rules.h.roles': 'Rôles', 'rules.h.missions': 'Missions (selon la durée des manches)',
  'rules.missions.note': 'En mode Long ou Moyen, chaque pouvoir demande un geste réel tiré au sort, que les autres peuvent voir. Tu fais le geste, puis tu valides sur ton téléphone. Ça marche à la confiance.',
  'rules.h.points': 'Points et classement',
  'rules.points.1': 'Camp gagnant : +1 (morts compris). Enquêteur qui a tué tous les terroristes : +1. Fanatique mort avant la fin de la manche {fr} : +1.',
  'rules.points.2': 'Option survivant : +1 si vivant à la fin. Option paris des morts : +1 par bon pari (camp gagnant, terroristes, anticorps).',
  'rules.points.3': 'Les points sont rattachés à ton compte (nom + code PIN) : tu les gardes d’une partie à l’autre.',
  'rules.h.lang': 'Langues',
  'rules.lang.1': 'Chaque joueur choisit FR ou EN en haut de l’écran. Le lexique donne les mots du jeu dans les deux langues.',

  'ex.title': 'Comment jouer', 'ex.replay': 'Revoir', 'ex.prev': 'Précédent', 'ex.next': 'Suivant', 'ex.pause': 'Pause', 'ex.play': 'Lecture',
})
Object.assign(DICT.en, {
  'rules.title': 'Patient Zero rules',
  'rules.intro': 'A hidden role game for 6 to 16 players. Talk freely, in a group or in private; the website handles secret actions. No voting: you only die from a bullet or the virus.',
  'rules.h.flow': 'How it works',
  'rules.flow.1': 'Everyone gets a number (public) and a role (secret). Numbers form a virtual circle: your neighbours are the numbers just before and after yours, not the people standing next to you.',
  'rules.flow.6': 'In the room, everyone moves around freely: walk around, talk in small groups, do your missions discreetly.',
  'rules.flow.2': 'The game is played in timed rounds. Shots and investigations take effect immediately. Virus, antidote and research apply at the end of the round.',
  'rules.flow.3': 'At the start of each round: cure progress, virus deaths, number of infected.',
  'rules.flow.4': 'A dead player has their role revealed (never whether they had the antibody) and must stay silent.',
  'rules.flow.5': 'Each player can take one test per game to find out if they are infected.',
  'rules.h.virus': 'The virus',
  'rules.virus.1': 'At the end of each round, an infected player infects their living neighbours (number just before and just after; dead players are skipped; the last and #1 are neighbours).',
  'rules.virus.2': 'An infected player dies at the end of the round after they were infected.',
  'rules.virus.3': 'A player who gets the antidote is cured and blocks the spread that round.',
  'rules.virus.4': 'The antibody carrier (a Citizen who doesn’t know it) heals on their own.',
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
})

Object.assign(DICT.fr, { 'f.type.death': 'Mort', 'f.type.info': 'Info', 'f.type.secret': 'Secret', 'f.type.action': 'Action', 'f.type.end': 'Fin' })
Object.assign(DICT.en, { 'f.type.death': 'Death', 'f.type.info': 'Info', 'f.type.secret': 'Secret', 'f.type.action': 'Action', 'f.type.end': 'End' })

// ---------- Vidéo d'explication (scènes) ----------
// ⚠️ À METTRE À JOUR si une règle change. Une ligne qui commence par "• " devient une puce.
Object.assign(DICT.fr, {
  'ex.e1.t': 'Le principe', 'ex.e1.d': 'Des terroristes cachés parmi vous veulent contaminer tout le monde. Les civils doivent les démasquer ou fabriquer un remède.\n• De 6 à 16 joueurs, les rôles s’adaptent au nombre.\n• Pas de vote : on meurt seulement par balle ou par le virus.',
  'ex.e2.t': 'Un numéro, un cercle virtuel', 'ex.e2.d': 'Chaque joueur reçoit un numéro. Tes « voisins » sont les numéros juste avant et juste après le tien (le dernier touche le n°1).\n• Ce n’est pas ta place dans la pièce : tout le monde bouge librement.',
  'ex.e3.t': 'Un rôle secret', 'ex.e3.d': 'Regarde ton rôle en cachette sur ton téléphone. Personne ne doit le voir.\n• Les terroristes se connaissent entre eux, les chercheurs aussi.',
  'ex.e4.t': 'Des manches chronométrées', 'ex.e4.d': 'Pendant le minuteur : on circule, on discute, on accuse, on agit en secret.\n• Tirs et enquêtes : effet immédiat.\n• Virus, antidote, recherche : appliqués à la fin de la manche.',
  'ex.e5.t': 'Les terroristes', 'ex.e5.d': '• Chacun a 1 balle et 1 antidote (une seule fois dans la partie).\n• L’équipe a 1 virus à lancer une seule fois.\n• Ils gagnent s’il ne reste plus qu’eux (et éventuellement le porteur d’anticorps).',
  'ex.e6.t': 'Le virus est lâché', 'ex.e6.d': 'Les terroristes choisissent un joueur à infecter. Personne n’est prévenu : l’infection démarre à la fin de la manche.',
  'ex.e7.t': 'La propagation', 'ex.e7.d': '• À chaque fin de manche, un infecté contamine ses deux voisins vivants (les numéros des morts sont sautés).\n• Un infecté meurt à la fin de la manche suivante.',
  'ex.e8.t': 'L’antidote', 'ex.e8.d': 'Un terroriste peut soigner un joueur (lui-même compris). Le joueur guérit et bloque la propagation de son côté pour cette manche.',
  'ex.e9.t': 'L’anticorps', 'ex.e9.d': 'Un Citoyen porte l’anticorps sans le savoir. S’il est infecté, il guérit tout seul.\n• C’est lui que les chercheurs doivent trouver.',
  'ex.e10.t': 'Les tirs', 'ex.e10.d': '• Terroriste : 1 balle dans toute la partie.\n• Enquêteur : 1 tir à chaque manche.\n• La victime meurt tout de suite et son rôle est révélé à tous.',
  'ex.e11.t': 'Le journaliste', 'ex.e11.d': 'À chaque manche, il découvre le rôle d’un joueur, en secret et tout de suite.\n• Il ne voit pas qui porte l’anticorps.\n• À lui de décider ce qu’il dit… et à qui.',
  'ex.e12.t': 'Les chercheurs', 'ex.e12.d': '• 1 recherche par manche pour l’équipe, avec le joueur de leur choix (qui le saura).\n• Porteur d’anticorps {max} manches de suite = remède = victoire des civils.\n• Si un chercheur meurt, le remède devient impossible.',
  'ex.e13.t': 'Les rôles neutres', 'ex.e13.d': 'Ils jouent pour eux, peu importe le camp gagnant.\n• Enquêteur : doit tuer lui-même tous les terroristes.\n• Fanatique : veut mourir avant la fin de la manche {fr}… en se faisant passer pour un terroriste.',
  'ex.e14.t': 'Annonces et test', 'ex.e14.d': 'Au début de chaque manche : avancement du remède, morts du virus, nombre d’infectés.\n• Chacun peut faire 1 seul test d’infection dans la partie.',
  'ex.e15.t': 'Les missions', 'ex.e15.d': 'En manches longues ou moyennes, chaque pouvoir demande un vrai geste avant de valider (viser avec les doigts, toucher son oreille…).\n• Les autres peuvent le voir : observe bien !\n• Les leurres donnent de fausses missions pour brouiller les pistes.',
  'ex.e16.t': 'Les morts', 'ex.e16.d': 'Rôle révélé à tous (jamais l’anticorps). Un mort se tait jusqu’à la fin.\n• Option : il parie sur le camp gagnant, les terroristes et l’anticorps pour gagner des points.',
  'ex.e17.t': 'Victoire et points', 'ex.e17.d': '• Civils : tous les terroristes morts OU remède prêt.\n• Terroristes : il ne reste plus qu’eux.\n• +1 point au camp gagnant, aux neutres qui réussissent, et par bon pari. Tout va dans ton classement.',
  'ex.e18.t': 'À vous de jouer', 'ex.e18.d': 'Discute en groupe ou en aparté, agis en secret sur ton téléphone. Bluffe, accuse, survis.',
})
Object.assign(DICT.en, {
  'ex.e1.t': 'The idea', 'ex.e1.d': 'Hidden terrorists among you want to infect everyone. Civilians must unmask them or make a cure.\n• 6 to 16 players, roles adapt to the number.\n• No voting: you only die from a bullet or the virus.',
  'ex.e2.t': 'A number, a virtual circle', 'ex.e2.d': 'Each player gets a number. Your “neighbours” are the numbers just before and after yours (the last one touches #1).\n• It is not your spot in the room: everyone moves around freely.',
  'ex.e3.t': 'A secret role', 'ex.e3.d': 'Check your role secretly on your phone. Nobody should see it.\n• Terrorists know each other, and so do researchers.',
  'ex.e4.t': 'Timed rounds', 'ex.e4.d': 'While the timer runs: walk around, talk, accuse, act in secret.\n• Shots and investigations: immediate.\n• Virus, antidote, research: applied at the end of the round.',
  'ex.e5.t': 'The terrorists', 'ex.e5.d': '• Each has 1 bullet and 1 antidote (once per game).\n• The team has 1 virus to release once.\n• They win when only they are left (plus maybe the antibody carrier).',
  'ex.e6.t': 'The virus is released', 'ex.e6.d': 'The terrorists choose a player to infect. Nobody is told: the infection starts at the end of the round.',
  'ex.e7.t': 'The spread', 'ex.e7.d': '• At the end of each round, an infected player infects both living neighbours (dead numbers are skipped).\n• An infected player dies at the end of the round after their infection.',
  'ex.e8.t': 'The antidote', 'ex.e8.d': 'A terrorist can cure a player (themselves included). The player heals and blocks the spread on their side for that round.',
  'ex.e9.t': 'The antibody', 'ex.e9.d': 'One Citizen carries the antibody without knowing it. If infected, they heal on their own.\n• The researchers must find them.',
  'ex.e10.t': 'Shooting', 'ex.e10.d': '• Terrorist: 1 bullet for the whole game.\n• Investigator: 1 shot every round.\n• The victim dies immediately and their role is revealed to all.',
  'ex.e11.t': 'The journalist', 'ex.e11.d': 'Every round, they secretly and instantly learn one player’s role.\n• They can’t see who carries the antibody.\n• Up to them what they reveal… and to whom.',
  'ex.e12.t': 'The researchers', 'ex.e12.d': '• 1 research per round for the team, with a player of their choice (who will know).\n• Antibody carrier {max} rounds in a row = cure = civilians win.\n• If a researcher dies, the cure becomes impossible.',
  'ex.e13.t': 'Neutral roles', 'ex.e13.d': 'They play for themselves, whichever side wins.\n• Investigator: must personally kill all terrorists.\n• Fanatic: wants to die before the end of round {fr}… by posing as a terrorist.',
  'ex.e14.t': 'Announcements and test', 'ex.e14.d': 'At the start of each round: cure progress, virus deaths, number of infected.\n• Everyone can take just 1 infection test per game.',
  'ex.e15.t': 'Missions', 'ex.e15.d': 'In long or medium rounds, each power requires a real gesture before confirming (finger gun, touching your ear…).\n• Others can see it: watch closely!\n• Decoys give fake missions to muddy the waters.',
  'ex.e16.t': 'The dead', 'ex.e16.d': 'Role revealed to all (never the antibody). A dead player stays silent until the end.\n• Option: they bet on the winning side, the terrorists and the antibody to earn points.',
  'ex.e17.t': 'Winning and points', 'ex.e17.d': '• Civilians: all terrorists dead OR cure ready.\n• Terrorists: only they are left.\n• +1 point to the winning side, to successful neutrals, and per correct bet. It all goes to your ranking.',
  'ex.e18.t': 'Your turn', 'ex.e18.d': 'Talk in a group or in private, act in secret on your phone. Bluff, accuse, survive.',
})

// ---------- Contacter l'admin ----------
Object.assign(DICT.fr, {
  'sup.title': 'Code oublié', 'sup.text': 'Pas de souci : écris à l’admin, il te redonnera un code.',
  'sup.contactTitle': 'Contacter l’admin', 'sup.contactText': 'Une question, un souci ? Écris à l’admin, il te répondra ici.',
  'sup.name': 'Nom et prénom du compte', 'sup.phone': 'Ton numéro de téléphone (facultatif)', 'sup.phonePh': '06 12 34 56 78',
  'sup.msg': 'Ton message', 'sup.msgPin': 'J’ai oublié mon code PIN.', 'sup.send': 'Envoyer à l’admin',
  'sup.chat': 'Discussion avec l’admin', 'sup.waiting': 'L’admin a reçu ta demande. Reviens sur cette page : sa réponse s’affichera ici.',
  'sup.write': 'Écrire un message…', 'sup.sendBtn': 'Envoyer', 'sup.admin': 'Admin', 'sup.you': 'Toi',
  'sup.resolved': 'Demande résolue.', 'sup.new': 'Nouvelle demande', 'sup.link': 'Contacter l’admin', 'sup.unread': 'Nouvelle réponse de l’admin',
  'sup.needName': 'Indique le nom et prénom de ton compte.',
})
Object.assign(DICT.en, {
  'sup.title': 'Forgot your PIN', 'sup.text': 'No worries: write to the admin, they will give you a new code.',
  'sup.contactTitle': 'Contact the admin', 'sup.contactText': 'A question or a problem? Write to the admin, they will reply here.',
  'sup.name': 'Account last name and first name', 'sup.phone': 'Your phone number (optional)', 'sup.phonePh': '+44 7700 900000',
  'sup.msg': 'Your message', 'sup.msgPin': 'I forgot my PIN.', 'sup.send': 'Send to the admin',
  'sup.chat': 'Chat with the admin', 'sup.waiting': 'The admin got your request. Come back to this page: their reply will show up here.',
  'sup.write': 'Write a message…', 'sup.sendBtn': 'Send', 'sup.admin': 'Admin', 'sup.you': 'You',
  'sup.resolved': 'Request resolved.', 'sup.new': 'New request', 'sup.link': 'Contact the admin', 'sup.unread': 'New reply from the admin',
  'sup.needName': 'Enter the last name and first name of your account.',
})

// ---------- Messages du serveur ----------
Object.assign(DICT.fr, {
  'err.badPin': 'Code PIN incorrect ({left} essai(s) restant(s) avant blocage).',
  'err.locked': 'Trop d’essais ratés : réessaie dans {min} min (ou demande à l’admin).',
  'err.notInGame': 'Tu ne fais pas partie de cette partie.', 'err.notHost': 'Seul l’hôte peut faire ça.',
  'err.needLogin': 'Reconnecte-toi.', 'err.notAdmin': 'Réservé à l’admin.', 'err.full': 'La partie est complète ({n} joueurs maximum).',
  'err.hostCantLeave': 'L’hôte ne peut pas quitter son salon.', 'err.notEnded': 'La partie n’est pas terminée.',
  'err.network': 'Pas de connexion. Vérifie ton réseau et réessaie.', 'err.server': 'Le serveur ne répond pas. Réessaie dans un instant.',
  'adm.short': 'Le code admin doit faire au moins 6 caractères.', 'adm.exists': 'Un code admin existe déjà.', 'adm.bad': 'Code admin incorrect.',
})
Object.assign(DICT.en, {
  'err.badPin': 'Wrong PIN ({left} attempt(s) left before lock).',
  'err.locked': 'Too many failed attempts: try again in {min} min (or ask the admin).',
  'err.notInGame': 'You are not part of this game.', 'err.notHost': 'Only the host can do that.',
  'err.needLogin': 'Please sign in again.', 'err.notAdmin': 'Admin only.', 'err.full': 'The game is full ({n} players max).',
  'err.hostCantLeave': 'The host cannot leave their own lobby.', 'err.notEnded': 'The game is not over.',
  'err.network': 'No connection. Check your network and try again.', 'err.server': 'The server is not responding. Try again shortly.',
  'adm.short': 'The admin code must be at least 6 characters.', 'adm.exists': 'An admin code already exists.', 'adm.bad': 'Wrong admin code.',
})

// ---------- v9 : nouveaux rôles, petits rôles civils, tirs différés, effets ----------
Object.assign(DICT.fr, {
  'btn.ranking': 'Classement', 'btn.next': 'Suivant', 'btn.use': 'Utiliser', 'btn.write': 'Écrire le message',
  'role.civil.p': 'Tu es civil. L’un des civils porte l’anticorps sans le savoir : s’il est infecté, il guérit tout seul.',
  'role.medecin': 'Médecin', 'role.medecin.p': 'Une fois dans la partie, tu vaccines quelqu’un (toi compris) : il ne peut pas être infecté pendant cette manche et la suivante.', 'role.medecin.o': 'Éliminer tous les terroristes ou faire développer le remède.',
  'role.garde': 'Garde du corps', 'role.garde.p': 'À chaque manche, tu protèges un joueur (pas toi). Si on lui tire dessus, la balle est perdue et personne ne meurt. Toi seul le sais.', 'role.garde.o': 'Éliminer tous les terroristes ou faire développer le remède.',
  'role.temoin': 'Témoin', 'role.temoin.p': 'Une fois dans la partie, tu choisis une victime d’un tir et tu découvres qui a tiré.', 'role.temoin.o': 'Éliminer tous les terroristes ou faire développer le remède.',
  'role.complice': 'Complice', 'role.complice.p': 'Pas de pouvoir. Tu joues pour les terroristes, mais tu ne sais pas qui ils sont (et eux non plus pour toi). Le journaliste te voit comme un Citoyen.', 'role.complice.o': 'Faire gagner les terroristes : semer le doute, protéger les suspects à l’oral.',
  'sub.sentinelle': 'Sentinelle', 'sub.sentinelle.p': 'Au début de chaque manche, tu apprends si au moins un de tes deux voisins (numéros) est infecté.',
  'sub.infirmier': 'Infirmier', 'sub.infirmier.p': 'Une fois : tu fais le test d’infection de quelqu’un d’autre (résultat secret).', 'sub.infirmier.a': 'Tester quelqu’un (1 fois)',
  'sub.eclaireur': 'Éclaireur', 'sub.eclaireur.p': 'Une fois, à partir de la manche 2 : tu choisis 3 joueurs et tu apprends si au moins l’un d’eux est terroriste.', 'sub.eclaireur.a': 'Éclairer 3 joueurs (1 fois)',
  'sub.archiviste': 'Archiviste', 'sub.archiviste.p': 'Une fois : tu apprends combien de terroristes sont encore en vie.', 'sub.archiviste.a': 'Consulter les archives (1 fois)',
  'sub.messager': 'Messager', 'sub.messager.p': 'Une fois : tu envoies un message anonyme qui s’affiche chez tout le monde.', 'sub.messager.a': 'Message anonyme (1 fois)',
  'sub.portebonheur': 'Porte-bonheur', 'sub.portebonheur.p': 'Passif : la première balle qui te vise te rate.',
  'sub.jumeau': 'Jumeau', 'sub.jumeau.p': 'Tu as un jumeau : vous savez tous les deux que l’autre est civil.',
  'sub.ermite': 'Ermite', 'sub.ermite.p': 'Passif : le virus ne se propage pas jusqu’à toi (seule une infection directe peut t’atteindre).',
  'sub.confident': 'Confident', 'sub.confident.p': 'Au début de la partie, on te montre un joueur qui n’est pas terroriste.',
  'sub.cobaye': 'Généticien', 'sub.cobaye.p': 'Une fois : tu apprends si le porteur d’anticorps est l’un de tes deux voisins (sans savoir lequel).', 'sub.cobaye.a': 'Analyser mes voisins (1 fois)',
  'g.twin': 'Ton jumeau', 'g.targets': 'Cibles',
  'a.vaccine': 'Vacciner (1 fois)', 'a.vaccine.d': 'Le joueur ne peut pas être infecté pendant cette manche et la suivante.',
  'a.guard': 'Protéger (1 fois par manche)', 'a.guard.d': 'Si on tire sur ce joueur cette manche, la balle est perdue.', 'a.guard.on': 'Cette manche, tu protèges {target}.',
  'a.witness': 'Témoigner (1 fois)', 'a.witness.d': 'Choisis une victime d’un tir : tu découvres qui a tiré.',
  'a.noPowerC': 'Défends les suspects, accuse les innocents…', 'a.msgPh': 'Ton message (120 caractères max)', 'a.pickN': 'Choisis {n} joueurs ({k}/{n}).', 'a.noTarget': 'Aucune cible possible pour l’instant.',
  's.passive': 'passif',
  'n.confident': '{target} n’est pas terroriste.', 'n.shotMissed': 'Ton tir sur {target} n’a fait aucune victime.', 'n.guardSaved': 'Tu as sauvé {target} d’un tir !',
  'n.luckSaved': 'Une balle t’a raté de peu… Ta chance est épuisée.', 'n.vaccine': '{target} est vacciné(e) jusqu’à la fin de la manche {n}.', 'n.guard': 'Tu protèges {target} pendant cette manche.',
  'n.witness': '{target} a été abattu(e) par {by}.', 'n.nursePos': '{target} est infecté(e).', 'n.nurseNeg': '{target} n’est pas infecté(e).',
  'n.scoutYes': 'Au moins un terroriste parmi {a}, {b} et {c}.', 'n.scoutNo': 'Aucun terroriste parmi {a}, {b} et {c}.', 'n.archivist': 'Terroristes encore en vie : {n}.',
  'n.messageSent': 'Ton message anonyme a été envoyé.', 'n.guineaYes': 'Le porteur d’anticorps est l’un de tes deux voisins.', 'n.guineaNo': 'Le porteur d’anticorps n’est pas l’un de tes voisins.',
  'n.sentinelYes': 'Au moins un de tes voisins est infecté.', 'n.sentinelNo': 'Aucun de tes voisins n’est infecté.', 'n.shotAway': 'Tir parti sur {target}… impact dans {s} s.',
  'f.anon': 'Message anonyme : « {text} »', 'f.shotFired': 'Un coup de feu a été tiré…', 'f.shotNoVictim': 'Le coup de feu n’a fait aucune victime.',
  'f.type.anon': 'Anonyme', 'f.type.shot': 'Tir',
  'err.oneShotUsed': 'Tu as déjà utilisé ce pouvoir.', 'err.guardDone': 'Tu protèges déjà quelqu’un cette manche.', 'err.notShot': 'Cette personne n’a pas été abattue.',
  'err.pickThree': 'Choisis exactement 3 joueurs.', 'err.msgEmpty': 'Écris un message.', 'err.fromRound2': 'Utilisable à partir de la manche 2.',
  'lobby.subs': 'Petits rôles des civils', 'lobby.subs.d': 'Chaque Citoyen reçoit un petit rôle tiré au sort parmi ceux cochés.',
  'lobby.shotDelay': 'Délai des tirs', 'lobby.shotDelay.d': 'Temps entre le tir et l’impact : tout le monde entend le coup de feu, et le garde du corps peut encore sauver la cible.', 'lobby.instant': 'Immédiat',
  'fx.shot': 'Abattu(e)', 'fx.virus': 'Contaminé(e)', 'fx.youWere': 'Tu étais', 'fx.continue': 'Continuer',
  'big.shot': 'Coup de feu', 'big.impact': 'Impact dans', 'big.noVictim': 'Aucune victime', 'big.killed': 'Abattu(e)', 'big.virusDeath': 'Mort(e) du virus', 'big.anon': 'Message anonyme',
  'rules.flow.7': 'Un tir n’est pas instantané : tout le monde entend « coup de feu », et la cible tombe quelques secondes plus tard (délai réglé par l’hôte).',
  'rules.h.subs': 'Petits rôles des civils', 'rules.subs.intro': 'Chaque Citoyen reçoit en plus un petit rôle (tiré au sort parmi ceux cochés par l’hôte) :',
  'ex.e10.d': '• Terroriste : 1 balle dans toute la partie. Enquêteur : 1 tir par manche.\n• Tout le monde entend « coup de feu », la cible tombe quelques secondes après (le garde du corps peut encore la sauver).\n• Le rôle de la victime est révélé à tous.',
  'ex.e19.t': 'Tout le monde a un rôle', 'ex.e19.d': 'Chaque Citoyen reçoit un petit rôle : Sentinelle, Infirmier, Éclaireur, Archiviste, Messager, Porte-bonheur, Jumeaux, Ermite, Confident, Généticien…\n• Pas très forts seuls, mais précieux à l’oral.',
  'ex.e20.t': 'Les grandes parties', 'ex.e20.d': 'À partir de 10 joueurs, de nouveaux rôles arrivent :\n• Médecin (vaccine), Garde du corps (protège des tirs), Témoin (découvre un tireur).\n• À 15+, un Complice aide les terroristes sans les connaître.',
})
Object.assign(DICT.en, {
  'btn.ranking': 'Ranking', 'btn.next': 'Next', 'btn.use': 'Use', 'btn.write': 'Write the message',
  'role.civil.p': 'You are a civilian. One Citizen carries the antibody without knowing it: if infected, they heal on their own.',
  'role.medecin': 'Doctor', 'role.medecin.p': 'Once per game, you vaccinate someone (yourself included): they cannot be infected this round and the next.', 'role.medecin.o': 'Eliminate all terrorists or get the cure developed.',
  'role.garde': 'Bodyguard', 'role.garde.p': 'Every round, you protect a player (not yourself). If they get shot, the bullet is wasted and nobody dies. Only you know.', 'role.garde.o': 'Eliminate all terrorists or get the cure developed.',
  'role.temoin': 'Witness', 'role.temoin.p': 'Once per game, you pick a shooting victim and learn who shot them.', 'role.temoin.o': 'Eliminate all terrorists or get the cure developed.',
  'role.complice': 'Accomplice', 'role.complice.p': 'No power. You play for the terrorists, but you don’t know who they are (and they don’t know you). The journalist sees you as a civilian.', 'role.complice.o': 'Make the terrorists win: sow doubt, defend suspects out loud.',
  'sub.sentinelle': 'Sentinel', 'sub.sentinelle.p': 'At the start of each round, you learn whether at least one of your two neighbours (numbers) is infected.',
  'sub.infirmier': 'Nurse', 'sub.infirmier.p': 'Once: you take someone else’s infection test (secret result).', 'sub.infirmier.a': 'Test someone (once)',
  'sub.eclaireur': 'Scout', 'sub.eclaireur.p': 'Once, from round 2: pick 3 players and learn whether at least one of them is a terrorist.', 'sub.eclaireur.a': 'Scout 3 players (once)',
  'sub.archiviste': 'Archivist', 'sub.archiviste.p': 'Once: you learn how many terrorists are still alive.', 'sub.archiviste.a': 'Check the archives (once)',
  'sub.messager': 'Messenger', 'sub.messager.p': 'Once: you send an anonymous message shown to everyone.', 'sub.messager.a': 'Anonymous message (once)',
  'sub.portebonheur': 'Lucky charm', 'sub.portebonheur.p': 'Passive: the first bullet aimed at you misses.',
  'sub.jumeau': 'Twin', 'sub.jumeau.p': 'You have a twin: you both know the other one is a civilian.',
  'sub.ermite': 'Hermit', 'sub.ermite.p': 'Passive: the virus never spreads to you (only a direct infection can reach you).',
  'sub.confident': 'Confidant', 'sub.confident.p': 'At the start, you are shown one player who is not a terrorist.',
  'sub.cobaye': 'Geneticist', 'sub.cobaye.p': 'Once: you learn whether the antibody carrier is one of your two neighbours (not which one).', 'sub.cobaye.a': 'Analyse my neighbours (once)',
  'g.twin': 'Your twin', 'g.targets': 'Targets',
  'a.vaccine': 'Vaccinate (once)', 'a.vaccine.d': 'The player cannot be infected this round and the next.',
  'a.guard': 'Protect (once per round)', 'a.guard.d': 'If this player gets shot this round, the bullet is wasted.', 'a.guard.on': 'This round, you protect {target}.',
  'a.witness': 'Testify (once)', 'a.witness.d': 'Pick a shooting victim: you learn who shot them.',
  'a.noPowerC': 'Defend suspects, accuse innocents…', 'a.msgPh': 'Your message (120 characters max)', 'a.pickN': 'Pick {n} players ({k}/{n}).', 'a.noTarget': 'No possible target right now.',
  's.passive': 'passive',
  'n.confident': '{target} is not a terrorist.', 'n.shotMissed': 'Your shot at {target} made no victim.', 'n.guardSaved': 'You saved {target} from a shot!',
  'n.luckSaved': 'A bullet just missed you… Your luck has run out.', 'n.vaccine': '{target} is vaccinated until the end of round {n}.', 'n.guard': 'You protect {target} this round.',
  'n.witness': '{target} was shot by {by}.', 'n.nursePos': '{target} is infected.', 'n.nurseNeg': '{target} is not infected.',
  'n.scoutYes': 'At least one terrorist among {a}, {b} and {c}.', 'n.scoutNo': 'No terrorist among {a}, {b} and {c}.', 'n.archivist': 'Terrorists still alive: {n}.',
  'n.messageSent': 'Your anonymous message was sent.', 'n.guineaYes': 'The antibody carrier is one of your two neighbours.', 'n.guineaNo': 'The antibody carrier is not one of your neighbours.',
  'n.sentinelYes': 'At least one of your neighbours is infected.', 'n.sentinelNo': 'None of your neighbours is infected.', 'n.shotAway': 'Shot fired at {target}… impact in {s} s.',
  'f.anon': 'Anonymous message: “{text}”', 'f.shotFired': 'A gunshot was fired…', 'f.shotNoVictim': 'The gunshot made no victim.',
  'f.type.anon': 'Anonymous', 'f.type.shot': 'Shot',
  'err.oneShotUsed': 'You already used this power.', 'err.guardDone': 'You are already protecting someone this round.', 'err.notShot': 'This person was not shot.',
  'err.pickThree': 'Pick exactly 3 players.', 'err.msgEmpty': 'Write a message.', 'err.fromRound2': 'Usable from round 2.',
  'lobby.subs': 'Citizen mini-roles', 'lobby.subs.d': 'Each Citizen gets a mini-role drawn from the ticked ones.',
  'lobby.shotDelay': 'Shot delay', 'lobby.shotDelay.d': 'Time between the shot and the impact: everyone hears the gunshot, and the bodyguard can still save the target.', 'lobby.instant': 'Instant',
  'fx.shot': 'Shot down', 'fx.virus': 'Infected', 'fx.youWere': 'You were', 'fx.continue': 'Continue',
  'big.shot': 'Gunshot', 'big.impact': 'Impact in', 'big.noVictim': 'No victim', 'big.killed': 'Shot down', 'big.virusDeath': 'Died from the virus', 'big.anon': 'Anonymous message',
  'rules.flow.7': 'A shot is not instant: everyone hears “gunshot”, and the target falls a few seconds later (delay set by the host).',
  'rules.h.subs': 'Citizen mini-roles', 'rules.subs.intro': 'Each Citizen also gets a mini-role (drawn from those ticked by the host):',
  'ex.e10.d': '• Terrorist: 1 bullet for the whole game. Investigator: 1 shot per round.\n• Everyone hears “gunshot”, the target falls a few seconds later (the bodyguard can still save them).\n• The victim’s role is revealed to all.',
  'ex.e19.t': 'Everyone has a role', 'ex.e19.d': 'Each Citizen gets a mini-role: Sentinel, Nurse, Scout, Archivist, Messenger, Lucky charm, Twins, Hermit, Confidant, Geneticist…\n• Not strong alone, but precious in discussion.',
  'ex.e20.t': 'Bigger games', 'ex.e20.d': 'From 10 players, new roles arrive:\n• Doctor (vaccinates), Bodyguard (protects from shots), Witness (finds a shooter).\n• At 15+, an Accomplice helps the terrorists without knowing them.',
})
GLOSSARY.push(['role.medecin'], ['role.garde'], ['role.temoin'], ['role.complice'],
  ['sub.sentinelle'], ['sub.infirmier'], ['sub.eclaireur'], ['sub.archiviste'], ['sub.messager'], ['sub.portebonheur'], ['sub.jumeau'], ['sub.ermite'], ['sub.confident'], ['sub.cobaye'],
  [null, 'vaccin / vacciner', 'vaccine / to vaccinate'], [null, 'protéger', 'to protect'], [null, 'coup de feu', 'gunshot'], [null, 'petit rôle', 'mini-role'], [null, 'message anonyme', 'anonymous message'])

// ---------- v10 : précisions règles + vidéo (complice, vaccin, ermite) ----------
Object.assign(DICT.fr, {
  'rules.virus.5': 'Un joueur vacciné par le Médecin ne peut pas être infecté pendant 2 manches, et l’Ermite n’est jamais atteint par la propagation : dans les deux cas, le virus s’arrête là.',
  'rules.win.2': 'Terroristes : il ne reste plus qu’eux (et éventuellement le porteur d’anticorps). Le Complice gagne avec eux, et n’a pas besoin d’être éliminé pour leur victoire.',
  'ex.e5.d': '• Chacun a 1 balle et 1 antidote (une seule fois dans la partie).\n• L’équipe a 1 virus à lancer une seule fois.\n• Ils gagnent s’il ne reste plus qu’eux (plus éventuellement le porteur d’anticorps).\n• À 15 joueurs et plus, un Complice les aide sans les connaître.',
  'ex.e7.d': '• À chaque fin de manche, un infecté contamine ses deux voisins vivants (les numéros des morts sont sautés).\n• Un infecté meurt à la fin de la manche suivante.\n• Un joueur vacciné (Médecin) ou l’Ermite arrête la propagation.',
  'ex.e17.d': '• Civils : tous les terroristes morts OU remède prêt.\n• Terroristes (et Complice) : il ne reste plus qu’eux.\n• +1 point au camp gagnant, aux neutres qui réussissent, et par bon pari. Tout va dans ton classement.',
})
Object.assign(DICT.en, {
  'rules.virus.5': 'A player vaccinated by the Doctor cannot be infected for 2 rounds, and the Hermit is never reached by the spread: in both cases, the virus stops there.',
  'rules.win.2': 'Terrorists: only they are left (plus maybe the antibody carrier). The Accomplice wins with them and does not need to be eliminated for them to win.',
  'ex.e5.d': '• Each has 1 bullet and 1 antidote (once per game).\n• The team has 1 virus to release once.\n• They win when only they are left (plus maybe the antibody carrier).\n• With 15+ players, an Accomplice helps them without knowing them.',
  'ex.e7.d': '• At the end of each round, an infected player infects both living neighbours (dead numbers are skipped).\n• An infected player dies at the end of the round after their infection.\n• A vaccinated player (Doctor) or the Hermit stops the spread.',
  'ex.e17.d': '• Civilians: all terrorists dead OR cure ready.\n• Terrorists (and Accomplice): only they are left.\n• +1 point to the winning side, to successful neutrals, and per correct bet. It all goes to your ranking.',
})

// ---------- v13 : explications par rôle, liste des rôles de la partie ----------
Object.assign(DICT.fr, {
  'btn.rolesSheet': 'Rôles de la partie', 'sheet.title': 'Rôles de cette partie', 'sheet.text': 'Les rôles en jeu et ce qu’ils peuvent faire. Personne ne sait qui a quoi.',
  'sheet.subs': 'Petits rôles possibles pour les civils', 'sheet.goal': 'But du camp', 'g.howto': 'Comment jouer ton rôle', 'g.when': 'Quand agir',
  'camp.civils.goal': 'Éliminer tous les terroristes ou développer le remède.', 'camp.terroristes.goal': 'Qu’il ne reste plus qu’eux (et éventuellement le porteur d’anticorps).', 'camp.neutre.goal': 'Chacun son objectif personnel.',
  'tip.terroriste': 'Lancez le virus tôt sur un joueur entouré de civils, et gardez l’antidote pour vous si le virus approche. Votre balle est unique : visez un rôle gênant (journaliste, chercheur). Coordonnez-vous discrètement.',
  'when.terroriste': 'Tir : immédiat (après le délai). Virus et antidote : appliqués à la fin de la manche.',
  'tip.complice': 'Tu ne connais pas les terroristes : écoute qui semble accusé à tort et défends-le, détourne les soupçons vers des civils. Si le journaliste enquête sur toi, il verra un civil.',
  'when.complice': 'Aucune action : tout se joue à l’oral.',
  'tip.enqueteur': 'Tu peux tirer à chaque manche, mais tu ne gagnes que si c’est toi qui élimines tous les terroristes. Tirer trop vite sur un innocent aide les terroristes… et le fanatique adore être ta cible.',
  'when.enqueteur': 'Tir : 1 par manche, effet immédiat (après le délai).',
  'tip.fanatique': 'Joue le suspect : fais des gestes bizarres, sois évasif, laisse croire que tu es terroriste pour qu’on te tire dessus avant la fin de la manche {fr}.',
  'when.fanatique': 'Aucune action : ton jeu, c’est ton comportement.',
  'tip.journaliste': 'Enquête chaque manche. Choisis bien à qui tu révèles tes infos : si les terroristes comprennent que tu es journaliste, tu deviens leur cible n°1.',
  'when.journaliste': 'Enquête : 1 par manche, résultat immédiat.',
  'tip.chercheur': 'Trouvez le porteur d’anticorps : c’est un Citoyen, il ne le sait pas. Il faut tomber sur lui {max} manches de suite. Évitez de mourir : un chercheur mort = remède impossible.',
  'when.chercheur': 'Recherche : 1 par manche pour l’équipe, résultat annoncé à la manche suivante.',
  'tip.medecin': 'Garde ton vaccin pour un moment clé : un joueur qui risque d’être contaminé (voisin d’un infecté) ou un rôle important comme un chercheur.',
  'when.medecin': 'Vaccin : 1 fois, effet immédiat pendant cette manche et la suivante.',
  'tip.garde': 'Change de protégé selon les soupçons : le journaliste ou un chercheur qui s’est dévoilé sont de bons choix. Avec le délai des tirs, tu peux encore protéger quelqu’un juste après un coup de feu !',
  'when.garde': 'Protection : 1 par manche, valable jusqu’à la fin de la manche.',
  'tip.temoin': 'Attends qu’une personne importante soit abattue pour découvrir le tireur : c’est souvent un terroriste… ou l’enquêteur.',
  'when.temoin': 'Témoignage : 1 fois, sur une victime d’un tir, résultat immédiat.',
  'tip.civil': 'Observe les gestes des autres, écoute, pose des questions. Fais ton test d’infection au bon moment.',
  'when.civil': 'Test d’infection : 1 fois dans la partie.',
  'tip.sub.sentinelle': 'Si un voisin est infecté, préviens-le (ou pas) : il pourrait demander l’antidote… ou être un terroriste.', 'tip.sub.infirmier': 'Teste quelqu’un de suspect ou d’important : savoir qui est infecté aide à suivre le virus.',
  'tip.sub.eclaireur': 'Choisis 3 suspects à partir de la manche 2 : un « non » innocente 3 personnes d’un coup.', 'tip.sub.archiviste': 'Utilise-le après quelques morts : savoir combien de terroristes restent change tout.',
  'tip.sub.messager': 'Un message anonyme peut accuser, rassurer ou semer le chaos. Personne ne sait qu’il vient de toi.', 'tip.sub.portebonheur': 'Tu peux prendre plus de risques à l’oral : la première balle ne t’aura pas.',
  'tip.sub.jumeau': 'Ton jumeau est un allié sûr : défendez-vous mutuellement.', 'tip.sub.ermite': 'Le virus ne te touchera pas par propagation : tu es un bon « mur » dans le cercle.',
  'tip.sub.confident': 'Tu as un joueur de confiance… mais attention, ça peut être le complice !', 'tip.sub.cobaye': 'Si l’anticorps est un de tes voisins, dis-le aux chercheurs : ça réduit leur recherche à 2 personnes.',
})
Object.assign(DICT.en, {
  'btn.rolesSheet': 'Roles in this game', 'sheet.title': 'Roles in this game', 'sheet.text': 'Roles in play and what they can do. Nobody knows who has what.',
  'sheet.subs': 'Possible Citizen mini-roles', 'sheet.goal': 'Side goal', 'g.howto': 'How to play your role', 'g.when': 'When to act',
  'camp.civils.goal': 'Eliminate all terrorists or develop the cure.', 'camp.terroristes.goal': 'Be the only ones left (plus maybe the antibody carrier).', 'camp.neutre.goal': 'Each has a personal goal.',
  'tip.terroriste': 'Release the virus early on a player surrounded by civilians, and keep the antidote for yourselves if the virus gets close. Your bullet is unique: aim at an annoying role (journalist, researcher). Coordinate discreetly.',
  'when.terroriste': 'Shot: immediate (after the delay). Virus and antidote: applied at the end of the round.',
  'tip.complice': 'You don’t know the terrorists: listen for who seems wrongly accused and defend them, steer suspicion towards civilians. If the journalist investigates you, they see a civilian.',
  'when.complice': 'No actions: it all happens in conversation.',
  'tip.enqueteur': 'You can shoot every round, but you only win if you personally eliminate all terrorists. Shooting an innocent too fast helps the terrorists… and the fanatic loves being your target.',
  'when.enqueteur': 'Shot: once per round, immediate (after the delay).',
  'tip.fanatique': 'Play the suspect: odd gestures, evasive answers, make people think you are a terrorist so they shoot you before the end of round {fr}.',
  'when.fanatique': 'No actions: your behaviour is your game.',
  'tip.journaliste': 'Investigate every round. Choose carefully who you share info with: if the terrorists figure out you are the journalist, you become target #1.',
  'when.journaliste': 'Investigation: once per round, instant result.',
  'tip.chercheur': 'Find the antibody carrier: a Citizen who doesn’t know it. You must pick them {max} rounds in a row. Don’t die: a dead researcher = no cure.',
  'when.chercheur': 'Research: once per round for the team, result announced next round.',
  'tip.medecin': 'Save your vaccine for a key moment: a player about to be infected (next to an infected one) or an important role like a researcher.',
  'when.medecin': 'Vaccine: once, effective this round and the next.',
  'tip.garde': 'Switch who you protect based on suspicion: the journalist or a revealed researcher are good choices. With the shot delay, you can still protect someone right after a gunshot!',
  'when.garde': 'Protection: once per round, lasts until the end of the round.',
  'tip.temoin': 'Wait for an important player to be shot to find the shooter: often a terrorist… or the investigator.',
  'when.temoin': 'Testimony: once, on a shooting victim, instant result.',
  'tip.civil': 'Watch people’s gestures, listen, ask questions. Take your infection test at the right moment.',
  'when.civil': 'Infection test: once per game.',
  'tip.sub.sentinelle': 'If a neighbour is infected, warn them (or not): they might ask for the antidote… or be a terrorist.', 'tip.sub.infirmier': 'Test someone suspicious or important: knowing who is infected helps track the virus.',
  'tip.sub.eclaireur': 'Pick 3 suspects from round 2: a “no” clears 3 people at once.', 'tip.sub.archiviste': 'Use it after a few deaths: knowing how many terrorists remain changes everything.',
  'tip.sub.messager': 'An anonymous message can accuse, reassure or cause chaos. Nobody knows it came from you.', 'tip.sub.portebonheur': 'You can take more risks in discussion: the first bullet won’t get you.',
  'tip.sub.jumeau': 'Your twin is a safe ally: defend each other.', 'tip.sub.ermite': 'The spread won’t reach you: you are a good “wall” in the circle.',
  'tip.sub.confident': 'You have a trusted player… but careful, it could be the accomplice!', 'tip.sub.cobaye': 'If the antibody is one of your neighbours, tell the researchers: it narrows their search to 2 people.',
})

// ---------- v14 : lieux du jeu ----------
Object.assign(DICT.fr, {
  'spot.depistage': 'le Centre de dépistage', 'spot.labo': 'le Laboratoire', 'spot.radio': 'le Poste radio', 'spot.armurerie': 'l’Armurerie', 'spot.quarantaine': 'la Quarantaine', 'spot.archives': 'les Archives',
  'spotN.depistage': 'Centre de dépistage', 'spotN.labo': 'Laboratoire', 'spotN.radio': 'Poste radio', 'spotN.armurerie': 'Armurerie', 'spotN.quarantaine': 'Quarantaine', 'spotN.archives': 'Archives',
  'spotU.depistage': 'tests d’infection', 'spotU.labo': 'recherches', 'spotU.radio': 'missions', 'spotU.armurerie': 'missions', 'spotU.quarantaine': 'missions', 'spotU.archives': 'missions',
  'lobby.spots': 'Lieux du jeu', 'lobby.spots.d': 'Associe chaque lieu du jeu à un endroit réel, là où vous jouez (chez toi, au bar, dehors…). Un lieu laissé vide n’est pas utilisé.', 'lobby.spotPh': 'ex : la cuisine, le comptoir…', 'lobby.noSpot': 'pas utilisé',
  'g.spots': 'Lieux de la partie',
  'mode.long.d': 'Missions physiques dans des lieux du jeu (Laboratoire, Quarantaine…) que vous associez à des endroits réels (chez vous, au bar, dehors…). Leurres possibles.',
  'rules.missions.note': 'En mode Long ou Moyen, chaque pouvoir demande un geste réel tiré au sort, que les autres peuvent voir. En mode Long, il faut aussi aller dans un lieu du jeu (le test se fait au Centre de dépistage, les recherches au Laboratoire), que l’hôte a associé à un endroit réel. Tu fais la mission, puis tu valides sur ton téléphone : ça marche à la confiance.',
  'ex.e15.d': 'En manches longues ou moyennes, chaque pouvoir demande un vrai geste avant de valider (viser avec les doigts, toucher son oreille…).\n• En mode Long, il faut aussi aller dans un lieu du jeu (Laboratoire = la cuisine, par exemple).\n• Les autres peuvent le voir : observe bien ! Les leurres brouillent les pistes.',
})
Object.assign(DICT.en, {
  'spot.depistage': 'the Testing centre', 'spot.labo': 'the Lab', 'spot.radio': 'the Radio post', 'spot.armurerie': 'the Armoury', 'spot.quarantaine': 'Quarantine', 'spot.archives': 'the Archives',
  'spotN.depistage': 'Testing centre', 'spotN.labo': 'Lab', 'spotN.radio': 'Radio post', 'spotN.armurerie': 'Armoury', 'spotN.quarantaine': 'Quarantine', 'spotN.archives': 'Archives',
  'spotU.depistage': 'infection tests', 'spotU.labo': 'research', 'spotU.radio': 'missions', 'spotU.armurerie': 'missions', 'spotU.quarantaine': 'missions', 'spotU.archives': 'missions',
  'lobby.spots': 'Game locations', 'lobby.spots.d': 'Link each game location to a real spot wherever you play (home, a bar, outside…). Leave empty to skip it.', 'lobby.spotPh': 'e.g. the kitchen, the bar counter…', 'lobby.noSpot': 'not used',
  'g.spots': 'Locations in this game',
  'mode.long.d': 'Physical missions in game locations (Lab, Quarantine…) that you link to real spots (home, a bar, outside…). Decoys available.',
  'rules.missions.note': 'In Long or Medium mode, each power requires a real random gesture that others can see. In Long mode you also go to a game location (tests at the Testing centre, research at the Lab), linked by the host to a real spot. Do the mission, then confirm on your phone: it works on trust.',
  'ex.e15.d': 'In long or medium rounds, each power requires a real gesture before confirming (finger gun, touching your ear…).\n• In Long mode, you also go to a game location (Lab = the kitchen, for example).\n• Others can see it: watch closely! Decoys muddy the waters.',
})

// ---------- v15 : gestes des missions ----------
Object.assign(DICT.fr, {
  'lobby.perPower': 'Missions par pouvoir', 'lobby.perPower.d': 'Pour les pouvoirs utilisés plusieurs fois (enquête, protection, fausses missions), la mission change à chaque utilisation, l’une après l’autre, puis recommence. À 1, toujours la même. Le tir et la recherche restent fixes.',
  'lobby.gestures': 'Gestes des missions', 'lobby.gestCount': '{n} gestes', 'lobby.gestures.d': 'Décoche les gestes que vous ne voulez pas, et ajoute les vôtres.',
  'lobby.gestCustom': 'Gestes ajoutés', 'lobby.gestPh': 'Ex : fais un clin d’œil à quelqu’un', 'lobby.gestAdd': 'Ajouter',
})
Object.assign(DICT.en, {
  'lobby.perPower': 'Missions per power', 'lobby.perPower.d': 'For powers used several times (investigation, protection, fake missions), the mission changes at each use, one after another, then starts over. At 1, always the same. Shooting and research stay fixed.',
  'lobby.gestures': 'Mission gestures', 'lobby.gestCount': '{n} gestures', 'lobby.gestures.d': 'Untick the gestures you don’t want, and add your own.',
  'lobby.gestCustom': 'Added gestures', 'lobby.gestPh': 'E.g. wink at someone', 'lobby.gestAdd': 'Add',
})
Object.assign(DICT.fr, {
  'rules.missions.note': 'En mode Long ou Moyen, chaque pouvoir demande un geste réel tiré au sort (parmi les gestes de base et ceux ajoutés par l’hôte), que les autres peuvent voir. Selon le réglage, un pouvoir utilisé plusieurs fois change de geste à chaque utilisation. En mode Long, il faut aussi aller dans un lieu du jeu (le test se fait au Centre de dépistage, les recherches au Laboratoire), que l’hôte a associé à un endroit réel. Le tir (pistolet avec les doigts) et la recherche (tenir la main) restent toujours les mêmes. Tu fais la mission, puis tu valides sur ton téléphone : ça marche à la confiance.',
  'ex.e15.d': 'En manches longues ou moyennes, chaque pouvoir demande un vrai geste avant de valider (viser avec les doigts, toucher son oreille, ou un geste inventé par l’hôte…).\n• En mode Long, il faut aussi aller dans un lieu du jeu (Laboratoire = la cuisine, par exemple).\n• Les autres peuvent le voir : observe bien ! Les leurres brouillent les pistes.',
})
Object.assign(DICT.en, {
  'rules.missions.note': 'In Long or Medium mode, each power requires a real random gesture (from the basic ones and those added by the host) that others can see. Depending on the setting, a power used several times changes gesture at each use. In Long mode you also go to a game location (tests at the Testing centre, research at the Lab), linked by the host to a real spot. Shooting (finger gun) and research (holding hands) always stay the same. Do the mission, then confirm on your phone: it works on trust.',
  'ex.e15.d': 'In long or medium rounds, each power requires a real gesture before confirming (finger gun, touching your ear, or a gesture invented by the host…).\n• In Long mode, you also go to a game location (Lab = the kitchen, for example).\n• Others can see it: watch closely! Decoys muddy the waters.',
})
Object.assign(DICT.fr, { 'sheet.showMine': 'Afficher mon rôle', 'sheet.hideMine': 'Cacher mon rôle', 'sheet.you': 'Toi' })
Object.assign(DICT.en, { 'sheet.showMine': 'Show my role', 'sheet.hideMine': 'Hide my role', 'sheet.you': 'You' })
Object.assign(DICT.fr, {
  'set.rhythm': 'Rythme', 'set.roundLen': 'Durée d’une manche', 'set.custom': 'personnalisés', 'set.auto': 'auto', 'set.customize': 'Personnaliser la répartition',
  'set.missions': 'Missions', 'set.power': 'pouvoir', 'set.spotsN': '{n} lieux', 'set.options': 'Options',
  'set.betsShort': 'paris', 'set.survShort': 'bonus survie', 'set.decoysShort': 'leurres',
  'set.decoys': 'Leurres', 'set.decoys.d': 'Les civils et le fanatique ont aussi de fausses missions.',
  'set.bets': 'Paris des morts', 'set.bets.d': 'Les morts parient pour gagner des points.',
  'set.surv': 'Bonus survivant', 'set.surv.d': '+1 point si vivant à la fin.',
  'demo.players': 'Joueurs', 'demo.text': 'Une partie avec de faux joueurs : tu vois l’écran de chacun et tu joues à sa place. Elle ne compte pas dans le classement.', 'demo.launch': 'Lancer la démo',
})
Object.assign(DICT.en, {
  'set.rhythm': 'Pace', 'set.roundLen': 'Round length', 'set.custom': 'custom', 'set.auto': 'auto', 'set.customize': 'Customise the roles',
  'set.missions': 'Missions', 'set.power': 'power', 'set.spotsN': '{n} locations', 'set.options': 'Options',
  'set.betsShort': 'bets', 'set.survShort': 'survivor bonus', 'set.decoysShort': 'decoys',
  'set.decoys': 'Decoys', 'set.decoys.d': 'Civilians and the fanatic get fake missions too.',
  'set.bets': 'Dead bets', 'set.bets.d': 'Dead players bet to earn points.',
  'set.surv': 'Survivor bonus', 'set.surv.d': '+1 point if alive at the end.',
  'demo.players': 'Players', 'demo.text': 'A game with fake players: you see everyone’s screen and play for them. It doesn’t count in the ranking.', 'demo.launch': 'Start the demo',
})

// ---------- v17 : prise de contact (retrouver ses alliés) ----------
Object.assign(DICT.fr, {
  'role.terroriste.p': 'Tu as 1 balle et 1 antidote (une seule fois chacun dans la partie). Ton équipe a 1 virus à lancer (une seule fois).',
  'role.chercheur.p': "Une fois par manche (pour toute l'équipe), faites une recherche avec quelqu'un. Si c'est le porteur d'anticorps {max} manches de suite, le remède est prêt. Si un chercheur meurt, le remède devient impossible.",
  'role.complice.p': 'Pas de pouvoir. Tu joues pour les terroristes, mais au départ tu ne sais pas qui ils sont (et eux non plus pour toi). Avec la prise de contact, vous pouvez vous retrouver. Le journaliste te voit comme un Citoyen.',
  'sub.jumeau.p': 'Tu as un jumeau, un autre civil : vous êtes deux alliés sûrs (sans la prise de contact, vous vous connaissez dès le début).',
  'when.complice': 'Tout se joue à l’oral. Avec la prise de contact, tu peux essayer de retrouver les terroristes.',
  'tip.complice': 'Repère les terroristes (ceux qu’on accuse, ceux qui font des gestes suspects) et tente une prise de contact : une fois trouvés, vous pourrez vous couvrir. Si le journaliste enquête sur toi, il verra un civil.',
  'g.knowBase': 'Tu connais tes alliés dès le début.',
  'g.knowContact': 'Prise de contact : au départ, tu ne connais pas tes alliés. Retrouve-les avec l’action « Prise de contact ».',
  'g.contactLeft': 'Encore à trouver', 'g.contactLeft.d': '{n} allié(s) · {k} erreur(s) permise(s)',
  'a.contact': 'Prise de contact',
  'a.contact.d.terroriste': 'Désigne un joueur que tu crois de ton équipe (autre terroriste ou Complice). Si c’est le cas, vous vous découvrez tous les deux. Sinon, c’est une erreur. Encore {n} à trouver, {k} erreur(s) permise(s).',
  'a.contact.d.complice': 'Désigne un joueur que tu crois terroriste. Si c’est le cas, vous vous découvrez tous les deux. Sinon, c’est une erreur. Encore {n} à trouver, {k} erreur(s) permise(s).',
  'a.contact.d.chercheur': 'Désigne un joueur que tu crois chercheur. Si c’est le cas, vous vous découvrez tous les deux. Sinon, c’est une erreur. Encore {n} à trouver, {k} erreur(s) permise(s).',
  'a.contact.d.jumeau': 'Désigne le joueur que tu crois être ton jumeau. Si c’est lui, vous vous découvrez tous les deux. Sinon, c’est une erreur. {k} erreur(s) permise(s).',
  'a.contact.all': 'Tu as retrouvé tous tes alliés.',
  's.tries': '{k} erreur(s) permise(s)', 's.noTries': 'plus d’essai', 's.contactAll': 'terminé',
  'n.contactYes': 'Contact réussi : {target} est {role}. Vous vous connaissez maintenant.',
  'n.contactFound': '{by} t’a retrouvé : c’est ton allié ({role}).',
  'n.contactJoin': 'Grâce à un contact, tu découvres un allié : {target} ({role}).',
  'n.contactNo': 'Raté : {target} n’est pas ton allié. Erreurs encore permises : {n}.',
  'n.virusAnon': 'Un terroriste a lancé le virus sur {target}. Effet à la fin de la manche.',
  'n.researchDoneAnon': 'Un chercheur a fait la recherche avec {target}. Résultat annoncé à la prochaine manche.',
  'err.virusPendingAnon': 'Un autre terroriste a déjà programmé le virus cette manche.',
  'err.researchDoneAnon': 'Un autre chercheur a déjà fait la recherche cette manche.',
  'err.contactOff': 'La prise de contact n’est pas activée.', 'err.contactAll': 'Tu as déjà retrouvé tous tes alliés.',
  'err.contactNoTry': 'Tu n’as plus d’essai.', 'err.contactKnown': 'Tu connais déjà ce joueur.',
  'set.contact': 'Prise de contact', 'set.contactShort': 'prise de contact',
  'set.contact.d': 'Les terroristes (et le Complice), les chercheurs et les jumeaux ne se connaissent pas au départ : ils doivent se retrouver. Le nombre d’erreurs permises s’adapte à la partie.',
  'rules.h.contact': 'Retrouver ses alliés (prise de contact)',
  'rules.contact.1': 'Sans l’option, les terroristes, les chercheurs et les deux jumeaux se connaissent dès le début. Le Complice ne connaît personne.',
  'rules.contact.2': 'Avec l’option (activée par défaut, comme dans l’émission), personne ne connaît ses alliés au départ. Le Complice fait partie de l’équipe des terroristes : ils peuvent se retrouver.',
  'rules.contact.3': 'Action « Prise de contact » : tu fais la mission (geste), puis tu désignes un joueur. Si c’est un allié, vous vous découvrez tous les deux, et vous partagez les alliés que vous connaissiez déjà. Sinon, c’est une erreur (la personne n’est pas prévenue).',
  'rules.contact.4': 'Erreurs permises : 1, +1 à partir de 11 joueurs, +1 s’il y a 3 alliés ou plus à trouver, +1 si les manches durent 5 min ou moins (4 au maximum). Les réussites ne comptent pas.',
  'rules.contact.5': 'Tant que deux terroristes ne se connaissent pas, chacun voit seulement « un terroriste a lancé le virus » (sans le nom). Pareil pour la recherche des chercheurs.',
  'ex.e21.t': 'Retrouver ses alliés', 'ex.e21.d': 'Avec la prise de contact, terroristes (et Complice), chercheurs et jumeaux ne se connaissent pas au départ.\n• Fais un geste discret, puis désigne qui tu crois allié.\n• Bien vu : vous vous découvrez tous les deux. Raté : une erreur en moins.\n• Le nombre d’erreurs permises dépend de la partie.',
  'ex.e20.d': 'À partir de 10 joueurs, de nouveaux rôles arrivent :\n• Médecin (vaccine), Garde du corps (protège des tirs), Témoin (découvre un tireur).\n• À 15+, un Complice aide les terroristes sans les connaître au départ.',
})
Object.assign(DICT.en, {
  'role.terroriste.p': 'You have 1 bullet and 1 antidote (each once per game). Your team has 1 virus to release (once).',
  'role.chercheur.p': 'Once per round (for the whole team), research with someone. If it is the antibody carrier {max} rounds in a row, the cure is ready. If a researcher dies, the cure becomes impossible.',
  'role.complice.p': 'No power. You play for the terrorists, but at first you don’t know who they are (and they don’t know you). With contact on, you can find each other. The journalist sees you as a civilian.',
  'sub.jumeau.p': 'You have a twin, another civilian: you are two safe allies (without contact, you know each other from the start).',
  'when.complice': 'It all happens in conversation. With contact on, you can try to find the terrorists.',
  'tip.complice': 'Spot the terrorists (the accused ones, suspicious gestures) and try a contact: once found, you can cover each other. If the journalist investigates you, they see a civilian.',
  'g.knowBase': 'You know your allies from the start.',
  'g.knowContact': 'Contact: at first you don’t know your allies. Find them with the “Contact” action.',
  'g.contactLeft': 'Still to find', 'g.contactLeft.d': '{n} ally(ies) · {k} mistake(s) allowed',
  'a.contact': 'Contact',
  'a.contact.d.terroriste': 'Pick a player you think is on your team (another terrorist or the Accomplice). If so, you both discover each other. Otherwise it’s a mistake. {n} left to find, {k} mistake(s) allowed.',
  'a.contact.d.complice': 'Pick a player you think is a terrorist. If so, you both discover each other. Otherwise it’s a mistake. {n} left to find, {k} mistake(s) allowed.',
  'a.contact.d.chercheur': 'Pick a player you think is a researcher. If so, you both discover each other. Otherwise it’s a mistake. {n} left to find, {k} mistake(s) allowed.',
  'a.contact.d.jumeau': 'Pick the player you think is your twin. If so, you both discover each other. Otherwise it’s a mistake. {k} mistake(s) allowed.',
  'a.contact.all': 'You found all your allies.',
  's.tries': '{k} mistake(s) allowed', 's.noTries': 'no tries left', 's.contactAll': 'done',
  'n.contactYes': 'Contact made: {target} is {role}. You now know each other.',
  'n.contactFound': '{by} found you: they are your ally ({role}).',
  'n.contactJoin': 'Thanks to a contact, you discover an ally: {target} ({role}).',
  'n.contactNo': 'Missed: {target} is not your ally. Mistakes still allowed: {n}.',
  'n.virusAnon': 'A terrorist released the virus on {target}. Takes effect at the end of the round.',
  'n.researchDoneAnon': 'A researcher did the research with {target}. Result announced next round.',
  'err.virusPendingAnon': 'Another terrorist already scheduled the virus this round.',
  'err.researchDoneAnon': 'Another researcher already did the research this round.',
  'err.contactOff': 'Contact is not turned on.', 'err.contactAll': 'You already found all your allies.',
  'err.contactNoTry': 'You have no tries left.', 'err.contactKnown': 'You already know this player.',
  'set.contact': 'Contact', 'set.contactShort': 'contact',
  'set.contact.d': 'Terrorists (and the Accomplice), researchers and twins don’t know each other at first: they must find each other. Allowed mistakes adapt to the game.',
  'rules.h.contact': 'Finding your allies (contact)',
  'rules.contact.1': 'Without the option, terrorists, researchers and the two twins know each other from the start. The Accomplice knows nobody.',
  'rules.contact.2': 'With the option (on by default, as in the show), nobody knows their allies at first. The Accomplice is part of the terrorist team: they can find each other.',
  'rules.contact.3': '“Contact” action: do the mission (gesture), then pick a player. If it’s an ally, you both discover each other and share the allies you already knew. Otherwise it’s a mistake (the person is not told).',
  'rules.contact.4': 'Mistakes allowed: 1, +1 from 11 players, +1 if there are 3+ allies to find, +1 if rounds last 5 min or less (4 max). Successes don’t count.',
  'rules.contact.5': 'While two terrorists don’t know each other, each only sees “a terrorist released the virus” (no name). Same for the researchers’ research.',
  'ex.e21.t': 'Finding your allies', 'ex.e21.d': 'With contact on, terrorists (and the Accomplice), researchers and twins don’t know each other at first.\n• Make a discreet gesture, then pick who you think is an ally.\n• Right: you both discover each other. Wrong: one mistake used.\n• The number of allowed mistakes depends on the game.',
  'ex.e20.d': 'From 10 players, new roles arrive:\n• Doctor (vaccinates), Bodyguard (protects from shots), Witness (finds a shooter).\n• At 15+, an Accomplice helps the terrorists without knowing them at first.',
})
GLOSSARY.push([null, 'prise de contact', 'contact'], [null, 'allié(e)', 'ally'], [null, 'erreur permise', 'mistake allowed'])

// ---------- v18 : retour arrière, nouveautés, mise en page stable ----------
Object.assign(DICT.fr, {
  'btn.cancelGame': 'Annuler la partie et revenir à l’accueil',
  'news.btn': 'Nouveautés', 'news.title': 'Nouveautés', 'news.version': 'Version {v}',
  'news.empty': 'Première version du jeu. Les nouveautés apparaîtront ici après les premières parties.',
  'set.noMissions': 'aucune (5 min)', 'set.noMissions.d': 'En manches de 5 min, il n’y a pas de missions : les pouvoirs s’utilisent directement.',
  'set.noSpots.d': 'Les lieux du jeu arrivent avec les manches de 15 min ou plus.',
})
Object.assign(DICT.en, {
  'btn.cancelGame': 'Cancel the game and go back home',
  'news.btn': 'What’s new', 'news.title': 'What’s new', 'news.version': 'Version {v}',
  'news.empty': 'First version of the game. Updates will show up here after the first games.',
  'set.noMissions': 'none (5 min)', 'set.noMissions.d': 'With 5-minute rounds there are no missions: powers are used directly.',
  'set.noSpots.d': 'Game locations come with rounds of 15 min or more.',
})
Object.assign(DICT.fr, {
  'set.bilingual': 'Partie bilingue (FR + EN)',
  'set.bilingual.d': 'Tous les textes s’affichent en français et en anglais sur les téléphones et l’écran public. Chacun peut quand même garder une seule langue avec le bouton +EN / +FR en haut.',
  'rules.h.lang': 'Langues',
  'rules.lang.1': 'En haut de l’écran : FR ou EN pour choisir ta langue, et +EN / +FR pour afficher aussi l’autre langue en dessous.',
  'rules.lang.2': 'Si l’hôte coche « Partie bilingue », tout le monde voit les deux langues par défaut. Chacun peut l’enlever sur son téléphone.',
})
Object.assign(DICT.en, {
  'set.bilingual': 'Bilingual game (FR + EN)',
  'set.bilingual.d': 'All texts appear in French and English on phones and the public screen. Everyone can still keep one language with the +EN / +FR button at the top.',
  'rules.h.lang': 'Languages',
  'rules.lang.1': 'At the top of the screen: FR or EN to pick your language, and +EN / +FR to also show the other language underneath.',
  'rules.lang.2': 'If the host ticks “Bilingual game”, everyone sees both languages by default. Each person can turn it off on their phone.',
})
GLOSSARY.push([null, 'partie bilingue', 'bilingual game'])
// ---------- v18 : connexion par pseudo ----------
Object.assign(DICT.fr, {
  'acc.title': 'Se connecter ou créer un compte',
  'acc.tabLogin': 'Se connecter', 'acc.tabCreate': 'Créer un compte',
  'acc.text': 'Entre ton pseudo (ou prénom) et ton code. Ton compte garde tes points et ton classement d’une partie à l’autre.',
  'acc.textCreate': 'Choisis un pseudo ou ton prénom (c’est ce que les autres verront) et un code à 4 chiffres à retenir.',
  'acc.name': 'Pseudo ou prénom', 'acc.namePh': 'Ex : Aharone', 'acc.pin': 'Code (4 chiffres)', 'acc.pin2': 'Confirme ton code',
  'acc.unknown': 'Aucun compte avec ce pseudo.',
  'err.nameShort': 'Entre ton pseudo ou ton prénom (2 lettres minimum).', 'err.accExists': 'Ce pseudo est déjà pris. Choisis-en un autre, ou connecte-toi si c’est le tien.',
  'err.pinFormat': 'Le code doit faire 4 chiffres.', 'err.badPin': 'Code incorrect.', 'err.pinMismatch': 'Les deux codes ne sont pas identiques.',
  'acc.forgot': 'Code oublié ?',
  'sup.name': 'Pseudo ou prénom de ton compte', 'sup.needName': 'Indique le pseudo ou prénom de ton compte.',
})
Object.assign(DICT.en, {
  'acc.title': 'Sign in or create an account',
  'acc.tabLogin': 'Sign in', 'acc.tabCreate': 'Create an account',
  'acc.text': 'Enter your nickname (or first name) and your code. Your account keeps your points and ranking from one game to the next.',
  'acc.textCreate': 'Pick a nickname or your first name (that’s what others will see) and a 4-digit code to remember.',
  'acc.name': 'Nickname or first name', 'acc.namePh': 'E.g. Sam', 'acc.pin': 'Code (4 digits)', 'acc.pin2': 'Confirm your code',
  'acc.unknown': 'No account with this nickname.',
  'err.nameShort': 'Enter your nickname or first name (at least 2 letters).', 'err.accExists': 'This nickname is taken. Pick another one, or sign in if it’s yours.',
  'err.pinFormat': 'The code must be 4 digits.', 'err.badPin': 'Wrong code.', 'err.pinMismatch': 'The two codes do not match.',
  'acc.forgot': 'Forgot your code?',
  'sup.name': 'Your account nickname or first name', 'sup.needName': 'Enter your account nickname or first name.',
})
Object.assign(DICT.fr, {
  'sup.discord': 'Ton pseudo Discord (ou un autre moyen de te joindre)', 'sup.discordPh': 'Ex : aharone',
  'sup.discord.d': 'Facultatif. L’admin te répond ici dans la discussion, et peut aussi t’écrire sur Discord.',
})
Object.assign(DICT.en, {
  'sup.discord': 'Your Discord username (or another way to reach you)', 'sup.discordPh': 'E.g. sam_42',
  'sup.discord.d': 'Optional. The admin replies here in the chat, and can also message you on Discord.',
})
Object.assign(DICT.fr, {
  'acc.tempOk': 'Code temporaire accepté. Choisis maintenant ton propre code.',
  'acc.newPin': 'Ton nouveau code (4 chiffres)', 'acc.saveNewPin': 'Enregistrer et me connecter',
  'err.tempExpired': 'Ce code temporaire a expiré (48 h). Redemande un code avec « Code oublié ? ».',
  'err.samePin': 'Choisis un code différent du code temporaire.',
})
Object.assign(DICT.en, {
  'acc.tempOk': 'Temporary code accepted. Now choose your own code.',
  'acc.newPin': 'Your new code (4 digits)', 'acc.saveNewPin': 'Save and sign in',
  'err.tempExpired': 'This temporary code has expired (48 h). Ask again with “Forgot your code?”.',
  'err.samePin': 'Choose a code different from the temporary one.',
})
// ---------- v19 : mode invité ----------
Object.assign(DICT.fr, {
  'acc.tabLogin': 'Connexion', 'acc.tabCreate': 'Créer un compte', 'acc.tabGuest': 'Invité',
  'acc.textGuest': 'Juste un pseudo ou ton prénom, sans code : idéal pour essayer ou jouer une seule fois.',
  'acc.guestWarn': 'En invité, tu ne fais pas partie du classement : tes points ne sont pas gardés.',
  'acc.guestGo': 'Jouer en invité', 'acc.asGuest': 'Tu joues en invité', 'acc.guestTag': 'invité',
  'acc.guestNoRank': 'Pas de classement en invité. Crée un compte pour garder tes points.',
  'acc.guestLeave': 'Quitter le mode invité',
  'end.guestNote': 'Tu as joué en invité : ces points ne comptent pas dans le classement.',
  'err.nameTaken': 'Ce pseudo est déjà pris dans cette partie. Choisis-en un autre.',
  'rules.acc.guest': 'Mode invité : on joue avec un simple pseudo, sans code. Les invités ne font pas partie du classement.',
})
Object.assign(DICT.en, {
  'acc.tabLogin': 'Sign in', 'acc.tabCreate': 'Create account', 'acc.tabGuest': 'Guest',
  'acc.textGuest': 'Just a nickname or your first name, no code: perfect to try it out or play once.',
  'acc.guestWarn': 'As a guest, you are not part of the ranking: your points are not kept.',
  'acc.guestGo': 'Play as guest', 'acc.asGuest': 'You are playing as a guest', 'acc.guestTag': 'guest',
  'acc.guestNoRank': 'No ranking for guests. Create an account to keep your points.',
  'acc.guestLeave': 'Leave guest mode',
  'end.guestNote': 'You played as a guest: these points don’t count in the ranking.',
  'err.nameTaken': 'This nickname is already taken in this game. Pick another one.',
  'rules.acc.guest': 'Guest mode: play with just a nickname, no code. Guests are not part of the ranking.',
})
GLOSSARY.push([null, 'invité', 'guest'], [null, 'pseudo', 'nickname'])
// ---------- v20 : invité → compte, historique ----------
Object.assign(DICT.fr, {
  'end.guestNote2': 'Tu as joué en invité : crée ton compte juste en dessous pour garder ces points.',
  'up.title': 'Garder mes points', 'up.btn': 'Créer un compte et garder mes points',
  'up.text': 'Crée ton compte maintenant : les points et l’historique de tes parties jouées en invité y seront ajoutés.',
  'up.go': 'Créer mon compte', 'up.done': 'Compte créé ! {n} point(s) gardé(s). Connecte-toi désormais avec ton pseudo et ton code.',
  'hist.btn': 'Mon historique', 'hist.title': 'Mon historique', 'hist.empty': 'Aucune partie terminée pour l’instant.',
  'hist.games': 'Parties', 'hist.wins': 'Victoires', 'hist.points': 'Points',
  'hist.win': 'Victoire', 'hist.loss': 'Défaite', 'hist.draw': 'Égalité',
  'hist.survived': 'Survivant', 'hist.died': 'Mort à la manche {n} ({c})',
  'hist.meta': '{n} joueurs · {r} manche(s) · manches de {m} min · partie {code}', 'hist.group': 'groupe « {g} »',
  'rules.acc.guest': 'Mode invité : on joue avec un simple pseudo, sans code. Les invités ne font pas partie du classement, mais peuvent créer un compte à la fin d’une partie pour garder leurs points.',
})
Object.assign(DICT.en, {
  'end.guestNote2': 'You played as a guest: create your account just below to keep these points.',
  'up.title': 'Keep my points', 'up.btn': 'Create an account and keep my points',
  'up.text': 'Create your account now: the points and history of the games you played as a guest will be added to it.',
  'up.go': 'Create my account', 'up.done': 'Account created! {n} point(s) kept. From now on, sign in with your nickname and code.',
  'hist.btn': 'My history', 'hist.title': 'My history', 'hist.empty': 'No finished games yet.',
  'hist.games': 'Games', 'hist.wins': 'Wins', 'hist.points': 'Points',
  'hist.win': 'Win', 'hist.loss': 'Loss', 'hist.draw': 'Draw',
  'hist.survived': 'Survived', 'hist.died': 'Died in round {n} ({c})',
  'hist.meta': '{n} players · {r} round(s) · {m}-min rounds · game {code}', 'hist.group': 'group “{g}”',
  'rules.acc.guest': 'Guest mode: play with just a nickname, no code. Guests are not part of the ranking, but can create an account at the end of a game to keep their points.',
})
// ---------- v25 : nouveaux contrôles ----------
Object.assign(DICT.fr, { 'a.decoysDone': '{n}/{t} faites', 'gl.dual.d': 'Ex : Chercheur (Researcher)' })
Object.assign(DICT.en, { 'a.decoysDone': '{n}/{t} done', 'gl.dual.d': 'E.g. Researcher (Chercheur)' })
Object.assign(DICT.fr, { 'lobby.gestures.d': 'Désactive les gestes que vous ne voulez pas, et ajoute les vôtres.' })
Object.assign(DICT.en, { 'lobby.gestures.d': 'Turn off the gestures you don’t want, and add your own.' })
Object.assign(DICT.fr, { 'lobby.subs.d': 'Chaque Citoyen reçoit un petit rôle tiré au sort parmi ceux activés (en blanc).' })
Object.assign(DICT.en, { 'lobby.subs.d': 'Each Citizen gets a mini-role drawn from the active ones (in white).' })
Object.assign(DICT.fr, { 'pub.alive': 'en vie', 'pub.dead': 'mort(s)' })
Object.assign(DICT.en, { 'pub.alive': 'alive', 'pub.dead': 'dead' })
// ---------- v26 : un clic = une action, confirmation optionnelle ----------
Object.assign(DICT.fr, {
  'btn.send': 'Envoyer',
  'ask.sure': 'Tu es sûr ?', 'ask.yes': 'Oui, valider', 'ask.mission': 'As-tu bien fait ta mission avant ?',
  'ask.never': 'Ne plus demander (action directe)',
  'ask.pref': 'Demander « Tu es sûr ? » avant d’agir',
  'ask.pref.on': 'Activé : une petite fenêtre de confirmation s’ouvre avant chaque action importante.',
  'ask.pref.off': 'Désactivé : un appui = l’action est faite tout de suite.',
  'a.tapTarget': 'Appuie sur un joueur pour agir.',
  'a.tapAfterMission': 'Fais d’abord ta mission, puis appuie sur le joueur.',
})
Object.assign(DICT.en, {
  'btn.send': 'Send',
  'ask.sure': 'Are you sure?', 'ask.yes': 'Yes, confirm', 'ask.mission': 'Did you do your mission first?',
  'ask.never': 'Don’t ask again (direct action)',
  'ask.pref': 'Ask “Are you sure?” before acting',
  'ask.pref.on': 'On: a small confirmation window opens before each important action.',
  'ask.pref.off': 'Off: one tap = the action happens right away.',
  'a.tapTarget': 'Tap a player to act.',
  'a.tapAfterMission': 'Do your mission first, then tap the player.',
})
Object.assign(DICT.fr, { 'pub.rotate': 'L’écran public s’affiche en paysage : tourne ton écran.' })
Object.assign(DICT.en, { 'pub.rotate': 'The public screen is shown in landscape: rotate your screen.' })
Object.assign(DICT.fr, { 'hdr.home': 'Retour à l’accueil', 'resume.lobby': 'Ta partie (salon)', 'resume.playing': 'Ta partie en cours', 'resume.btn': 'Reprendre' })
Object.assign(DICT.en, { 'hdr.home': 'Back to home', 'resume.lobby': 'Your game (lobby)', 'resume.playing': 'Your game in progress', 'resume.btn': 'Resume' })
// ---------- v26 : règles, rôles plus clairs ----------
Object.assign(DICT.fr, {
  'rules.roles.intro': 'Chaque joueur reçoit un rôle secret. Les rôles sont rangés par camp : c’est ton camp qui décide comment tu gagnes.',
  'rules.camp.terroristes': 'Camp des terroristes', 'rules.camp.terroristes.d': 'Ils gagnent si tout le monde est mort sauf le porteur d’anticorps.',
  'rules.camp.civils': 'Camp des civils', 'rules.camp.civils.d': 'Ils gagnent si tous les terroristes sont morts ou si le remède est prêt.',
  'rules.camp.neutre': 'Rôles neutres', 'rules.camp.neutre.d': 'Ils jouent pour eux : ils ont leur propre objectif.',
  'rules.from': 'dès {n} joueurs', 'rules.always': 'toujours là', 'rules.knows': 'Sait',
  'rules.knows.terroriste': 'Connaît les autres terroristes (ou doit les retrouver si la prise de contact est activée).',
  'rules.knows.complice': 'Ne connaît personne au départ. Peut retrouver les terroristes avec la prise de contact.',
  'rules.knows.journaliste': 'Ne connaît personne au départ. Découvre un rôle par manche.',
  'rules.knows.chercheur': 'Connaît l’autre chercheur (ou doit le retrouver si la prise de contact est activée).',
  'rules.knows.medecin': 'Ne connaît personne.', 'rules.knows.garde': 'Ne connaît personne.',
  'rules.knows.temoin': 'Ne connaît personne. Peut découvrir qui a tiré.',
  'rules.knows.civil': 'Ne connaît personne, sauf selon son petit rôle (jumeau, confident…). Ne sait pas s’il porte l’anticorps.',
  'rules.knows.enqueteur': 'Ne connaît personne.', 'rules.knows.fanatique': 'Ne connaît personne.',
  'rules.h.dist': 'Qui est dans la partie ?', 'rules.dist.d': 'Répartition automatique des rôles selon le nombre de joueurs (l’hôte peut la personnaliser).',
  'rules.dist.players': 'Joueurs',
})
Object.assign(DICT.en, {
  'rules.roles.intro': 'Each player gets a secret role. Roles are grouped by side: your side decides how you win.',
  'rules.camp.terroristes': 'Terrorist side', 'rules.camp.terroristes.d': 'They win if everyone is dead except the antibody carrier.',
  'rules.camp.civils': 'Civilian side', 'rules.camp.civils.d': 'They win if all terrorists are dead or if the cure is ready.',
  'rules.camp.neutre': 'Neutral roles', 'rules.camp.neutre.d': 'They play for themselves: they have their own goal.',
  'rules.from': 'from {n} players', 'rules.always': 'always there', 'rules.knows': 'Knows',
  'rules.knows.terroriste': 'Knows the other terrorists (or must find them if contact is on).',
  'rules.knows.complice': 'Knows nobody at first. Can find the terrorists with contact.',
  'rules.knows.journaliste': 'Knows nobody at first. Learns one role per round.',
  'rules.knows.chercheur': 'Knows the other researcher (or must find them if contact is on).',
  'rules.knows.medecin': 'Knows nobody.', 'rules.knows.garde': 'Knows nobody.',
  'rules.knows.temoin': 'Knows nobody. Can find out who shot.',
  'rules.knows.civil': 'Knows nobody, except through their mini-role (twin, confidant…). Doesn’t know if they carry the antibody.',
  'rules.knows.enqueteur': 'Knows nobody.', 'rules.knows.fanatique': 'Knows nobody.',
  'rules.h.dist': 'Who is in the game?', 'rules.dist.d': 'Automatic role split by number of players (the host can customise it).',
  'rules.dist.players': 'Players',
})
// ---------- v26 : virus voté par l'équipe ----------
Object.assign(DICT.fr, {
  'a.virus.d2': 'Le virus est commun à l’équipe : les autres terroristes vivants doivent accepter (sans connaître ta cible). Effet à la fin de la manche, puis il se propage aux voisins.',
  'a.virus.waiting': 'Proposé sur {target}. En attente des autres terroristes : {k}/{n} d’accord.',
  'a.virus.voted': 'Tu as accepté. En attente des autres : {k}/{n} d’accord.',
  'a.virusVote': 'Utiliser le virus ?', 'a.virusVote.by': '{by} propose d’utiliser le virus de l’équipe.',
  'a.virusVote.anon': 'Un terroriste propose d’utiliser le virus de l’équipe.',
  'a.virusVote.d': 'Tu ne sais pas qui est visé (ça peut même être toi). Si quelqu’un refuse, le virus n’est pas utilisé et reste disponible.',
  'a.virusVote.yes': 'J’accepte', 'a.virusVote.no': 'Je refuse',
  's.voteN': '{k}/{n} d’accord', 's.voting': 'vote en cours',
  'n.virusSolo': 'Virus lancé sur {target}. Effet à la fin de la manche.',
  'n.virusAsked': 'Tu proposes le virus sur {target}. Il faut l’accord des autres terroristes ({n}).',
  'n.virusVote': '{by} propose d’utiliser le virus (cible secrète). Réponds dans « Mes actions ».',
  'n.virusVoteAnon': 'Un terroriste propose d’utiliser le virus (cible secrète). Réponds dans « Mes actions ».',
  'n.virusVoted': 'Tu as accepté l’utilisation du virus.',
  'n.virusGo': 'Tout le monde est d’accord : virus lancé sur {target}. Effet à la fin de la manche.',
  'n.virusGoSecret': 'Tout le monde est d’accord : le virus est lancé (cible secrète). Effet à la fin de la manche.',
  'n.virusRefused': 'Un terroriste a refusé : le virus n’est pas utilisé (il reste disponible).',
  'n.virusRefusedMine': 'Un terroriste a refusé ta proposition : le virus n’est pas utilisé (il reste disponible).',
  'n.virusVoteExpired': 'Fin de la manche sans accord de tous : le virus n’est pas utilisé (il reste disponible).',
  'err.virusVotePending': 'Un vote pour utiliser le virus est déjà en cours.', 'err.noVirusVote': 'Aucun vote en cours.', 'err.alreadyVoted': 'Tu as déjà répondu.',
  'rules.virus.vote': 'Le virus des terroristes est commun à l’équipe : quand un terroriste le propose, les autres terroristes vivants reçoivent « Utiliser le virus ? » sans connaître la cible. Il faut que tous acceptent avant la fin de la manche ; un seul refus et le virus reste disponible.',
})
Object.assign(DICT.en, {
  'a.virus.d2': 'The virus belongs to the team: the other living terrorists must agree (without knowing your target). Takes effect at the end of the round, then spreads to neighbours.',
  'a.virus.waiting': 'Proposed on {target}. Waiting for the other terrorists: {k}/{n} agree.',
  'a.virus.voted': 'You agreed. Waiting for the others: {k}/{n} agree.',
  'a.virusVote': 'Use the virus?', 'a.virusVote.by': '{by} wants to use the team’s virus.',
  'a.virusVote.anon': 'A terrorist wants to use the team’s virus.',
  'a.virusVote.d': 'You don’t know who is targeted (it could even be you). If anyone refuses, the virus is not used and stays available.',
  'a.virusVote.yes': 'I agree', 'a.virusVote.no': 'I refuse',
  's.voteN': '{k}/{n} agree', 's.voting': 'vote in progress',
  'n.virusSolo': 'Virus released on {target}. Takes effect at the end of the round.',
  'n.virusAsked': 'You propose the virus on {target}. The other terrorists ({n}) must agree.',
  'n.virusVote': '{by} wants to use the virus (secret target). Answer in “My actions”.',
  'n.virusVoteAnon': 'A terrorist wants to use the virus (secret target). Answer in “My actions”.',
  'n.virusVoted': 'You agreed to use the virus.',
  'n.virusGo': 'Everyone agreed: virus released on {target}. Takes effect at the end of the round.',
  'n.virusGoSecret': 'Everyone agreed: the virus is released (secret target). Takes effect at the end of the round.',
  'n.virusRefused': 'A terrorist refused: the virus is not used (it stays available).',
  'n.virusRefusedMine': 'A terrorist refused your proposal: the virus is not used (it stays available).',
  'n.virusVoteExpired': 'End of round without everyone agreeing: the virus is not used (it stays available).',
  'err.virusVotePending': 'A vote to use the virus is already in progress.', 'err.noVirusVote': 'No vote in progress.', 'err.alreadyVoted': 'You already answered.',
  'rules.virus.vote': 'The terrorists’ virus belongs to the team: when a terrorist proposes it, the other living terrorists get “Use the virus?” without knowing the target. All must agree before the end of the round; a single refusal and the virus stays available.',
})
Object.assign(DICT.fr, { 'ex.e6.d': 'Un terroriste propose une cible ; les autres terroristes doivent tous accepter, sans savoir qui est visé.\n• Personne d’autre n’est prévenu : l’infection démarre à la fin de la manche.\n• Un seul refus et le virus reste disponible.' })
Object.assign(DICT.en, { 'ex.e6.d': 'A terrorist proposes a target; the other terrorists must all agree, without knowing who is targeted.\n• Nobody else is told: the infection starts at the end of the round.\n• A single refusal and the virus stays available.' })
Object.assign(DICT.fr, { 'rules.subs.intro': 'Chaque Citoyen reçoit en plus un petit rôle (tiré au sort parmi ceux activés par l’hôte) :' })
Object.assign(DICT.en, { 'rules.subs.intro': 'Each Citizen also gets a mini-role (drawn from those turned on by the host):' })
// ---------- v27 : cible du virus visible entre terroristes qui se connaissent, alerte allié ----------
Object.assign(DICT.fr, {
  'a.virusVote.byT': '{by} propose d’utiliser le virus de l’équipe sur {target}.',
  'a.virusVote.dKnown': 'Tu connais ce terroriste, tu vois donc sa cible. Si quelqu’un refuse, le virus n’est pas utilisé et reste disponible.',
  'a.virusVote.d': 'Tu ne connais pas encore ce terroriste : tu ne sais pas qui est visé (ça peut même être toi). Si quelqu’un refuse, le virus n’est pas utilisé et reste disponible.',
  'a.you': 'toi', 'a.youTag': 'toi', 'a.allyTag': 'allié',
  'n.virusVoteT': '{by} propose d’utiliser le virus sur {target}. Réponds dans « Mes actions ».',
  'n.virusVoteAnon': 'Un terroriste que tu ne connais pas encore propose d’utiliser le virus (cible secrète). Réponds dans « Mes actions ».',
  'n.virusComplice': 'Les terroristes ont lancé le virus : {by} vise {target}. Effet à la fin de la manche.',
  'ask.ally': 'Attention : c’est ton allié !', 'ask.self': 'Attention : c’est toi !',
  'rules.virus.vote': 'Le virus des terroristes est commun à l’équipe : quand un terroriste le propose, les autres terroristes vivants reçoivent « Utiliser le virus ? ». Ceux qui connaissent ce terroriste voient la cible, les autres non. Il faut que tous acceptent avant la fin de la manche ; un seul refus et le virus reste disponible. Le Complice ne vote pas, mais s’il connaît celui qui a lancé le virus, il est prévenu de la cible.',
})
Object.assign(DICT.en, {
  'a.virusVote.byT': '{by} wants to use the team’s virus on {target}.',
  'a.virusVote.dKnown': 'You know this terrorist, so you see their target. If anyone refuses, the virus is not used and stays available.',
  'a.virusVote.d': 'You don’t know this terrorist yet: you don’t know who is targeted (it could even be you). If anyone refuses, the virus is not used and stays available.',
  'a.you': 'you', 'a.youTag': 'you', 'a.allyTag': 'ally',
  'n.virusVoteT': '{by} wants to use the virus on {target}. Answer in “My actions”.',
  'n.virusVoteAnon': 'A terrorist you don’t know yet wants to use the virus (secret target). Answer in “My actions”.',
  'n.virusComplice': 'The terrorists released the virus: {by} targets {target}. Takes effect at the end of the round.',
  'ask.ally': 'Careful: this is your ally!', 'ask.self': 'Careful: this is you!',
  'rules.virus.vote': 'The terrorists’ virus belongs to the team: when a terrorist proposes it, the other living terrorists get “Use the virus?”. Those who know this terrorist see the target, the others don’t. All must agree before the end of the round; a single refusal and the virus stays available. The Accomplice doesn’t vote, but if they know who released the virus, they are told the target.',
})
Object.assign(DICT.fr, { 'ex.e6.d': 'Un terroriste propose une cible ; les autres terroristes doivent tous accepter.\n• Ceux qui le connaissent voient la cible, les autres non.\n• Personne d’autre n’est prévenu : l’infection démarre à la fin de la manche.\n• Un seul refus et le virus reste disponible.' })
Object.assign(DICT.en, { 'ex.e6.d': 'A terrorist proposes a target; the other terrorists must all agree.\n• Those who know them see the target, the others don’t.\n• Nobody else is told: the infection starts at the end of the round.\n• A single refusal and the virus stays available.' })
Object.assign(DICT.fr, { 'ask.mission': 'Rappel : ta mission à faire avant' })
Object.assign(DICT.en, { 'ask.mission': 'Reminder: your mission to do first' })
// ---------- v29 : playlist de la soirée ----------
Object.assign(DICT.fr, {
  'lobby.playlist': 'Playlist de la soirée (facultatif)',
  'lobby.playlist.d': 'Lien de partage Spotify, Deezer, YouTube Music ou Apple Music : un QR code s’affiche sur l’écran public avant la partie.',
  'pub.playlist': 'Playlist conseillée', 'pub.playlist.d': 'Scanne pour lancer la musique de la partie.',
  'err.playlistUrl': 'Lien de playlist non reconnu : colle le lien de partage (Spotify, Deezer, YouTube Music ou Apple Music).',
})
Object.assign(DICT.en, {
  'lobby.playlist': 'Party playlist (optional)',
  'lobby.playlist.d': 'Spotify, Deezer, YouTube Music or Apple Music share link: a QR code shows on the public screen before the game.',
  'pub.playlist': 'Suggested playlist', 'pub.playlist.d': 'Scan to start the game music.',
  'err.playlistUrl': 'Playlist link not recognised: paste the share link (Spotify, Deezer, YouTube Music or Apple Music).',
})
// ---------- v30 : règles adaptées à la partie ----------
Object.assign(DICT.fr, {
  'rules.scope.game': 'Règles de cette partie : {n} joueurs, manches de {m} min. Seuls les rôles en jeu sont affichés.',
  'rules.scope.all': 'Tu vois toutes les règles du jeu (tous les rôles possibles).',
  'rules.scope.showAll': 'Voir toutes les règles', 'rules.scope.showGame': 'Voir seulement cette partie',
  'rules.here.contactOn': 'Dans cette partie : prise de contact activée.', 'rules.here.contactOff': 'Dans cette partie : prise de contact désactivée (les alliés se connaissent dès le début).',
  'rules.here.subs': 'Dans cette partie, l’hôte a gardé {n} petit(s) rôle(s) :', 'rules.here.noCivil': 'Pas de Citoyen dans cette partie, donc pas de petit rôle.',
  'rules.here.thisGame': 'cette partie',
})
Object.assign(DICT.en, {
  'rules.scope.game': 'Rules for this game: {n} players, {m}-min rounds. Only the roles in play are shown.',
  'rules.scope.all': 'You are seeing all the game rules (every possible role).',
  'rules.scope.showAll': 'See all the rules', 'rules.scope.showGame': 'See only this game',
  'rules.here.contactOn': 'In this game: contact is on.', 'rules.here.contactOff': 'In this game: contact is off (allies know each other from the start).',
  'rules.here.subs': 'In this game, the host kept {n} mini-role(s):', 'rules.here.noCivil': 'No civilians in this game, so no mini-roles.',
  'rules.here.thisGame': 'this game',
})
// ---------- v31 : vidéo et règles adaptées à la partie ----------
Object.assign(DICT.fr, {
  'ex.game.t': 'Ta partie', 'ex.game.d': '{n} joueurs · manches de {m} min ({mode}). Les rôles en jeu :',
  'ex.game.subs': 'Chaque Citoyen reçoit en plus un petit rôle, tiré au sort parmi : {list}.\n• Regarde le tien dans ta carte de rôle.',
  'ex.game.bigT': 'Les rôles spéciaux de ta partie',
  'rules.here.fails': '{k} erreur(s) permise(s)', 'rules.here.noContact': 'Dans cette partie, personne n’a d’allié à retrouver.',
})
Object.assign(DICT.en, {
  'ex.game.t': 'Your game', 'ex.game.d': '{n} players · {m}-min rounds ({mode}). Roles in play:',
  'ex.game.subs': 'Each Citizen also gets a mini-role, drawn from: {list}.\n• Check yours on your role card.',
  'ex.game.bigT': 'Special roles in your game',
  'rules.here.fails': '{k} mistake(s) allowed', 'rules.here.noContact': 'In this game, nobody has allies to find.',
})
// ---------- v32 : textes « qui connaît qui » à jour ----------
Object.assign(DICT.fr, {
  'ex.e3.d': 'Regarde ton rôle en cachette sur ton téléphone. Personne ne doit le voir.\n• Avec la prise de contact (activée par défaut), les terroristes, les chercheurs et les jumeaux ne se connaissent pas au départ : ils doivent se retrouver.\n• Sans elle, ils se connaissent dès le début.',
  'ex.e3.dOn': 'Regarde ton rôle en cachette sur ton téléphone. Personne ne doit le voir.\n• Dans ta partie, la prise de contact est activée : les terroristes (et le Complice), les chercheurs et les jumeaux ne se connaissent pas au départ, ils doivent se retrouver.',
  'ex.e3.dOff': 'Regarde ton rôle en cachette sur ton téléphone. Personne ne doit le voir.\n• Dans ta partie, les terroristes se connaissent entre eux dès le début, les chercheurs et les jumeaux aussi.\n• Le Complice, lui, ne connaît personne.',
  'rules.contact.5': 'Tant que deux terroristes ne se connaissent pas, aucun des deux ne voit qui propose le virus ni sa cible. Pour la recherche des chercheurs, on voit avec qui elle a été faite, mais pas par qui.',
})
Object.assign(DICT.en, {
  'ex.e3.d': 'Check your role secretly on your phone. Nobody should see it.\n• With contact (on by default), terrorists, researchers and twins don’t know each other at first: they must find each other.\n• Without it, they know each other from the start.',
  'ex.e3.dOn': 'Check your role secretly on your phone. Nobody should see it.\n• In your game, contact is on: terrorists (and the Accomplice), researchers and twins don’t know each other at first, they must find each other.',
  'ex.e3.dOff': 'Check your role secretly on your phone. Nobody should see it.\n• In your game, terrorists know each other from the start, and so do researchers and twins.\n• The Accomplice knows nobody.',
  'rules.contact.5': 'While two terrorists don’t know each other, neither sees who proposes the virus or its target. For the researchers’ research, you see who it was done with, but not by whom.',
})
// ---------- v32 : vérification de cohérence de tous les textes ----------
Object.assign(DICT.fr, {
  'ex.e5.d': '• Chacun a 1 balle et 1 antidote (une seule fois dans la partie).\n• L’équipe a 1 virus à lancer une seule fois.\n• Ils gagnent quand il ne reste en vie qu’eux (et le Complice, et éventuellement le porteur d’anticorps).\n• À 15 joueurs et plus, un Complice les aide sans les connaître au départ.',
  'a.virus.d2': 'Le virus est commun à l’équipe : les autres terroristes vivants doivent accepter. Ceux qui te connaissent verront ta cible, les autres non. Effet à la fin de la manche, puis il se propage aux voisins.',
  'rules.flow.7': 'Un tir n’est pas forcément instantané : tout le monde entend « coup de feu », et la cible tombe quelques secondes plus tard (délai réglé par l’hôte, ou tout de suite s’il a choisi « Immédiat »).',
  'ex.e10.d': '• Terroriste : 1 balle dans toute la partie. Enquêteur : 1 tir par manche.\n• Tout le monde entend « coup de feu », la cible tombe après le délai choisi par l’hôte (le garde du corps peut encore la sauver).\n• Le rôle de la victime est révélé à tous.',
  'rules.points.3': 'Les points sont rattachés à ton compte (pseudo + code) : tu les gardes d’une partie à l’autre.',
  'role.terroriste.o': 'Qu’il ne reste en vie que les terroristes (avec le Complice, et éventuellement le porteur d’anticorps). Au moins un terroriste doit être en vie.',
  'rules.camp.terroristes.d': 'Ils gagnent quand il ne reste en vie qu’eux (avec le Complice, et éventuellement le porteur d’anticorps) : les civils et les rôles neutres doivent être morts.',
  'camp.terroristes.goal': 'Qu’il ne reste en vie qu’eux et le Complice (et éventuellement le porteur d’anticorps).',
  'rules.win.2': 'Terroristes : il ne reste en vie qu’eux, le Complice et éventuellement le porteur d’anticorps (les rôles neutres doivent aussi être morts). Le Complice gagne avec eux.',
  'ex.e6.dSolo': 'Le terroriste choisit un joueur à infecter.\n• Dans ta partie, il est seul : pas besoin de l’accord de quelqu’un.\n• Personne n’est prévenu : l’infection démarre à la fin de la manche.',
  'rules.here.virusSolo': 'Dans cette partie, il n’y a qu’un terroriste : il lance le virus seul, sans vote.',
  'rules.knows.terroristeSolo': 'Est le seul terroriste de la partie.',
  'rules.knows.chercheurSolo': 'Est le seul chercheur de la partie.',
  'rules.knows.complice': 'Ne connaît personne au départ. Peut retrouver les terroristes avec la prise de contact (si elle est activée).',
  'tip.complice': 'Repère les terroristes (ceux qu’on accuse, ceux qui font des gestes suspects). Si la prise de contact est activée, tente de les retrouver : une fois trouvés, vous pourrez vous couvrir. Si le journaliste enquête sur toi, il verra un civil.',
  'tip.terroriste': 'Lancez le virus tôt sur un joueur entouré de civils (les autres terroristes doivent accepter), et gardez l’antidote pour vous si le virus approche. Votre balle est unique : visez un rôle gênant (journaliste, chercheur).',
})
Object.assign(DICT.en, {
  'ex.e5.d': '• Each has 1 bullet and 1 antidote (once per game).\n• The team has 1 virus to release once.\n• They win when only they are left alive (with the Accomplice, and maybe the antibody carrier).\n• From 15 players, an Accomplice helps them without knowing them at first.',
  'a.virus.d2': 'The virus belongs to the team: the other living terrorists must agree. Those who know you will see your target, the others won’t. Takes effect at the end of the round, then spreads to neighbours.',
  'rules.flow.7': 'A shot isn’t always instant: everyone hears “gunshot”, and the target falls a few seconds later (delay set by the host, or right away if they chose “Instant”).',
  'ex.e10.d': '• Terrorist: 1 bullet for the whole game. Investigator: 1 shot per round.\n• Everyone hears “gunshot”, the target falls after the delay set by the host (the bodyguard can still save them).\n• The victim’s role is revealed to all.',
  'rules.points.3': 'Points are tied to your account (nickname + code): you keep them from one game to the next.',
  'role.terroriste.o': 'Have only terrorists left alive (with the Accomplice, and maybe the antibody carrier). At least one terrorist must be alive.',
  'rules.camp.terroristes.d': 'They win when only they are left alive (with the Accomplice, and maybe the antibody carrier): civilians and neutral roles must be dead.',
  'camp.terroristes.goal': 'Only them and the Accomplice left alive (and maybe the antibody carrier).',
  'rules.win.2': 'Terrorists: only they, the Accomplice and maybe the antibody carrier are left alive (neutral roles must be dead too). The Accomplice wins with them.',
  'ex.e6.dSolo': 'The terrorist chooses a player to infect.\n• In your game they are alone: nobody else needs to agree.\n• Nobody is told: the infection starts at the end of the round.',
  'rules.here.virusSolo': 'In this game there is only one terrorist: they release the virus alone, no vote.',
  'rules.knows.terroristeSolo': 'Is the only terrorist in the game.',
  'rules.knows.chercheurSolo': 'Is the only researcher in the game.',
  'rules.knows.complice': 'Knows nobody at first. Can find the terrorists with contact (if it is on).',
  'tip.complice': 'Spot the terrorists (the accused ones, suspicious gestures). If contact is on, try to find them: once found, you can cover each other. If the journalist investigates you, they see a civilian.',
  'tip.terroriste': 'Release the virus early on a player surrounded by civilians (the other terrorists must agree), and keep the antidote for yourself if the virus gets close. Your bullet is unique: aim for an annoying role (journalist, researcher).',
})
// Texte dans une seule langue (la principale) : pour les endroits où on ne peut pas afficher deux lignes (dessins SVG…)
export const plain = (x) => (x instanceof BiStr ? x.v[x.first] : x)
// ---------- v33 : 2e passe de vérification ----------
Object.assign(DICT.fr, {
  'big.impactN': 'Impact dans {n} s',
  'ex.e20.d': 'Plus vous êtes nombreux, plus il y a de rôles spéciaux :\n• Médecin (vaccine) dès 10 joueurs.\n• Garde du corps (protège des tirs) dès 13 joueurs.\n• Témoin (découvre un tireur) dès 14 joueurs.\n• Complice (aide les terroristes sans les connaître au départ) dès 15 joueurs.',
  'ex.e11.d': 'À chaque manche, il découvre le rôle d’un joueur, en secret et tout de suite.\n• Il ne voit pas qui porte l’anticorps.\n• Le Complice lui apparaît comme un simple Citoyen.\n• À lui de décider ce qu’il dit… et à qui.',
  'ex.e17.d': '• Civils : tous les terroristes morts OU remède prêt.\n• Terroristes (et Complice) : il ne reste en vie qu’eux (et éventuellement le porteur d’anticorps).\n• +1 point au camp gagnant, aux neutres qui réussissent, et par bon pari. Tout va dans ton classement.',
  'tip.garde': 'Change de protégé selon les soupçons : le journaliste ou un chercheur qui s’est dévoilé sont de bons choix. S’il y a un délai avant l’impact des tirs, tu peux encore protéger quelqu’un juste après un coup de feu !',
  'role.journaliste.p': 'À chaque manche, tu peux découvrir le rôle d’une personne (sans savoir si elle a l’anticorps). Attention : le Complice t’apparaît comme un Citoyen.',
})
Object.assign(DICT.en, {
  'big.impactN': 'Impact in {n} s',
  'ex.e20.d': 'The more players, the more special roles:\n• Doctor (vaccinates) from 10 players.\n• Bodyguard (protects from shots) from 13 players.\n• Witness (finds a shooter) from 14 players.\n• Accomplice (helps the terrorists without knowing them at first) from 15 players.',
  'ex.e11.d': 'Every round, they secretly and instantly learn one player’s role.\n• They can’t see who carries the antibody.\n• The Accomplice looks like a plain Citizen to them.\n• Up to them what they reveal… and to whom.',
  'ex.e17.d': '• Civilians: all terrorists dead OR cure ready.\n• Terrorists (and Accomplice): only they are left alive (and maybe the antibody carrier).\n• +1 point to the winning side, to successful neutrals, and per correct bet. It all goes to your ranking.',
  'tip.garde': 'Switch who you protect based on suspicion: the journalist or a revealed researcher are good choices. If there is a delay before shots land, you can still protect someone right after a gunshot!',
  'role.journaliste.p': 'Every round, you can learn one person’s role (without knowing if they carry the antibody). Careful: the Accomplice looks like a Citizen to you.',
})
Object.assign(DICT.fr, {
  'ex.who.t': 'les terroristes', 'ex.who.tc': 'les terroristes et le Complice', 'ex.who.r': 'les chercheurs', 'ex.who.j': 'les jumeaux (si le petit rôle sort)',
  'ex.e3.dOn2': 'Regarde ton rôle en cachette sur ton téléphone. Personne ne doit le voir.\n• Dans ta partie, la prise de contact est activée : {list} ne se connaissent pas au départ, ils doivent se retrouver.',
  'ex.e3.dOff2': 'Regarde ton rôle en cachette sur ton téléphone. Personne ne doit le voir.\n• Dans ta partie, {list} se connaissent dès le début.',
  'ex.e3.dNone': 'Regarde ton rôle en cachette sur ton téléphone. Personne ne doit le voir.\n• Dans ta partie, personne n’a d’allié : chacun joue seul de son côté.',
})
Object.assign(DICT.en, {
  'ex.who.t': 'the terrorists', 'ex.who.tc': 'the terrorists and the Accomplice', 'ex.who.r': 'the researchers', 'ex.who.j': 'the twins (if that mini-role comes up)',
  'ex.e3.dOn2': 'Check your role secretly on your phone. Nobody should see it.\n• In your game, contact is on: {list} don’t know each other at first, they must find each other.',
  'ex.e3.dOff2': 'Check your role secretly on your phone. Nobody should see it.\n• In your game, {list} know each other from the start.',
  'ex.e3.dNone': 'Check your role secretly on your phone. Nobody should see it.\n• In your game, nobody has allies: everyone plays on their own.',
})

// ============================================================
//  Version 2 : manches, temps mort, récap, annonces, nouveaux pouvoirs
// ============================================================
Object.assign(DICT.fr, {
  // Accueil : jouer en invité d'abord
  'home.joining': 'Tu rejoins la partie', 'play.title': 'Jouer', 'play.titleJoin': 'Choisis ton pseudo',
  'play.name': 'Ton pseudo', 'play.namePh': 'Ex : Aharone', 'play.go': 'Jouer', 'play.goJoin': 'Rejoindre la partie',
  'play.note': 'Pas besoin de compte. Tes points ne comptent pas au classement, mais tu pourras créer un compte à la fin de la partie pour les garder.',
  'play.account': 'Tu veux tes points au classement ? Se connecter / Créer un compte',
  'steps.title': 'Comment rejoindre une partie', 'steps.1': 'Choisis ton pseudo et appuie sur « Jouer ».',
  'steps.2': 'Entre le code de la partie (4 lettres, donné par l’hôte) ou scanne son QR code.', 'steps.3': 'Attends que l’hôte lance la partie.',
  'acc.title2': 'Mon compte (classement)', 'acc.pinLabel': 'Ton code secret (4 chiffres)',
  'acc.pinHint': 'C’est ton code personnel, comme le code d’une carte : il sert seulement à retrouver ton compte. Ce n’est pas le code de la partie.',
  'home.codeLabel': 'Code de la partie (4 lettres)', 'home.codeHint': 'Donné par l’hôte, ou affiché sur l’écran public. Ce n’est pas ton code secret.',
  'ip.reconnect': 'Tu étais dans cette partie et ton téléphone a perdu ta session ? Demande à l’hôte de te reconnecter : il affiche un QR code depuis « Contrôles de l’hôte ».',
  'rc2.joining': 'Reconnexion à la partie…',
  'rc2.title': 'Reconnecter un joueur', 'rc2.d': 'Pour un invité qui a perdu sa session (onglet fermé, navigation privée, autre téléphone…) : il scanne le QR code et retrouve sa place, son rôle et ses infos.',
  'rc2.none': 'Aucun invité dans cette partie (les joueurs avec un compte se reconnectent avec leur code secret).', 'rc2.btn': 'Choisir le joueur',
  'rc2.qrTitle': 'Reconnecter {name}', 'rc2.qrD': 'Fais scanner ce QR code par ce joueur, et seulement lui : il récupère sa place dans la partie.',
  'rc2.qrExp': 'Valable 10 minutes, une seule fois.',
  'err.reconnectAccount': 'Ce joueur a un compte : il se reconnecte avec son pseudo et son code secret.',
  'err.reconnectBad': 'Ce QR code de reconnexion n’est plus valable. Demande à l’hôte d’en afficher un nouveau.',

  // Phases
  'ph.break': 'Temps mort', 'ph.nextIn': 'La manche {n} commence dans', 'g.rShort': 'M{n}',
  'g.aliveN': '{n}/{t} en vie', 'g.solo': 'Tu joues en solo : tu ne gagnes ni avec les civils ni avec les terroristes. Tu marques ton point seulement si tu réussis ton objectif.',
  'btn.endRound': 'Finir la manche maintenant', 'btn.skipBreak': 'Lancer la manche {n}', 'btn.addBreak': '+30 s de temps mort',
  'gate.paused': 'Partie en pause : pas d’action.', 'gate.break': 'Temps mort : pas d’action. Discutez !',
  'gate.lock': 'Les pouvoirs s’ouvrent dans {s}. Discutez d’abord !', 'gate.quarantine': 'Tu es en quarantaine : pas d’action pendant cette manche.',
  'gate.cooldown': 'Prochaine action possible dans {s}.',
  'err.inBreak': 'C’est le temps mort : aucune action possible.', 'err.powersLocked': 'Les pouvoirs ne sont pas encore ouverts (encore {s} s).',
  'err.quarantined': 'Tu es en quarantaine pendant cette manche.', 'err.cooldown': 'Attends encore {s} s avant ta prochaine action.',
  'err.optionOff': 'Cette option n’est pas activée dans la partie.', 'err.onlyInBreak': 'Ce vote se fait pendant le temps mort.',
  'err.notInBreak': 'Ce n’est pas le temps mort.', 'err.blackout': 'Panne de courant : aucun tir possible pendant cette manche.',
  'err.lastWordsAlive': 'Le dernier souffle est réservé aux morts.', 'err.luckGone': 'Tu as déjà perdu ta protection.',
  'err.notNeighbor': 'Choisis un de tes deux voisins.',

  // Annonces
  'ann.dead': '{name} (n°{n}) est mort(e)', 'ann.byShot': 'abattu(e) par balle', 'ann.byVirus': 'mort(e) du virus',
  'ann.anon': 'Message anonyme', 'ann.claim': 'Revendication', 'ann.last': 'Dernier souffle · {name} (n°{n})', 'ann.event': 'Événement',
  'ann.quar': 'Quarantaine', 'ann.go': 'C’est parti !',
  'f.claim': 'Un terroriste revendique : « le n°{target} sera le prochain ».', 'f.lastWords': 'Dernier souffle de {target} : « {text} »',
  'f.event': 'Événement : {ev}', 'f.quarantine': '{target} est en quarantaine pendant cette manche.', 'f.roundEnd': 'Fin de la manche {n}',

  // Récap
  'rc.end': 'Fin de la manche {n}', 'rc.noDeath': 'Aucun mort', 'rc.infDuring': 'Infectés pendant cette manche',
  'rc.spread': 'Nouveaux infectés (propagation)', 'rc.virusDeaths': 'Morts du virus', 'rc.cured': 'Guérisons',
  'rc.infNext': 'Infectés pour la manche {n}', 'rc.cure': 'Remède', 'rc.cureImp': 'impossible', 'rc.susp': 'Le plus soupçonné',
  'rc.votes': '{n} voix', 'rc.ghost': 'Les fantômes soupçonnent', 'rc.event': 'Événement de la manche', 'rc.timeline': 'Chronologie de la manche',

  // Chronologie
  'tl.title': 'Chronologie', 'tl.now': 'en cours', 'tl.empty': 'Rien de public pour l’instant.',
  'tl.sumDeaths': '{n} mort(s)', 'tl.sumInf': '{n} infecté(s) ensuite',
  'tl.approx.d': 'Les actions secrètes sont affichées à la minute près (« vers 3 min »), pour qu’on ne puisse pas deviner qui regardait son téléphone.',
  'tl.firstMin': '< 1 min', 'tl.around': 'vers {m} min',
  'tl.shot': 'Coup de feu', 'tl.death': '{target} est mort(e) ({cause}). C’était : {role}', 'tl.journal': 'Une enquête a eu lieu',
  'tl.test': 'Quelqu’un a fait son test d’infection', 'tl.vaccine': 'Quelqu’un a été vacciné', 'tl.guard': 'Quelqu’un est protégé',
  'tl.witness': 'Un témoin a parlé', 'tl.research': 'Une recherche a été lancée', 'tl.minor': 'Un petit rôle a utilisé son pouvoir',
  'tl.anon': 'Message anonyme : « {text} »', 'tl.claim': 'Revendication : « le n°{target} sera le prochain »',
  'tl.lastWords': 'Dernier souffle de {target} : « {text} »', 'tl.spread': 'Le virus se propage (+{n})', 'tl.unlock': 'Les pouvoirs s’ouvrent',
  'tl.event': 'Événement : {ev}', 'tl.quarantine': '{target} est en quarantaine',
  'leg.shot': 'mort par balle', 'leg.virus': 'mort du virus', 'leg.me': 'toi', 'leg.quar': 'en quarantaine',

  // Votes
  'v.suspect': 'Ton suspect', 'v.suspect.d': 'En secret, désigne la personne que tu soupçonnes le plus. Tu peux changer jusqu’à la fin de la manche. Le récap dira qui est le plus soupçonné, sans dire qui a voté.',
  'v.ghost': 'Vote des fantômes', 'v.ghost.d': 'Les morts désignent ensemble un suspect à chaque manche. Le récap affiche le résultat aux vivants.',
  'v.none': 'personne', 'v.change': 'Changer', 'v.choose': 'Choisir',
  'v.quar': 'Quarantaine', 'v.quarN': '{n} vote(s)', 'v.quar.d': 'Votez pour mettre quelqu’un en quarantaine : il ne pourra pas utiliser ses pouvoirs pendant la manche {n}. Il faut au moins 2 voix et plus de voix que les autres (en cas d’égalité, personne).',
  'v.yourVote': 'Ton vote :', 'v.nobody': 'Personne',
  'lw.title': 'Dernier souffle', 'lw.d': 'Un seul message public, 3 mots maximum, affiché chez tout le monde.', 'lw.ph': 'Ex : 7 menteur', 'lw.count': '{n}/3 mots', 'lw.send': 'Envoyer',
  'km.title': 'Missions de la partie', 'km.n': '{n} geste(s)', 'km.d': 'Ces gestes existent dans la partie : quelqu’un peut en faire un pour utiliser un pouvoir, ou juste pour faire diversion (leurres). On ne sait pas qui a lequel.',

  // Nouveaux pouvoirs
  'a.shootE': 'Tirer (1 fois par manche)', 'a.shootE.r2': 'Tu ne peux tirer qu’à partir de la manche 2.', 's.fromRound2': 'dès la manche 2',
  'a.follow': 'Filature (1 fois)', 'a.follow.d': 'Tu apprends si ce joueur a utilisé un pouvoir pendant cette manche (jusqu’à maintenant).',
  'a.claim': 'Revendication (1 fois)', 'a.claim.d': 'Un message s’affiche chez tout le monde : « Un terroriste revendique : le n°X sera le prochain. » Personne ne sait que c’est toi.',
  'a.scramble': 'Brouillage (1 fois)', 'a.scramble.d': 'La prochaine information que ce joueur reçoit grâce à un pouvoir (enquête, test, filature…) affichera « résultat brouillé ».',
  'a.research.d': 'Remède : étape {n}/{max}. Il faut tomber sur le porteur d’anticorps {max} manches de suite. La personne choisie saura qu’une recherche a été faite avec elle, mais pas par qui.',
  'a.msgPh': 'Ton message ({n} caractères max)', 'a.noPower': 'Tu n’as pas de pouvoir : observe, discute, bluffe.',
  's.luckGone': 'protection perdue',
  'n.researchWithYouAnon': 'Quelqu’un a lancé une recherche avec toi.',
  'n.scrambled': 'Résultat brouillé : quelqu’un a brouillé ton information.', 'n.scrambleSet': 'Brouillage posé sur {target} : sa prochaine information sera brouillée.',
  'n.claimSent': 'Revendication envoyée : « le n°{target} sera le prochain ».',
  'n.followYes': '{target} a utilisé un pouvoir pendant cette manche.', 'n.followNo': '{target} n’a utilisé aucun pouvoir pendant cette manche (pour l’instant).',
  'n.sentinelBoth': 'Tes deux voisins sont infectés.', 'n.sentinelOne': 'Un seul de tes voisins est infecté : {target}.', 'n.sentinelNone': 'Aucun de tes voisins n’est infecté.',
  'n.luckGiven': 'Tu as donné ta protection à {target} : la première balle qui le visera le ratera.',
  'n.twinMsg': 'Ton jumeau {by} t’écrit : « {text} »', 'n.twinMsgAnon': 'Ton jumeau (tu ne sais pas encore qui c’est) t’écrit : « {text} »', 'n.twinSent': 'Message envoyé à ton jumeau.',
  'n.isolated': 'Tu isoles {target} : le virus ne passera pas par lui à la fin de cette manche.',
  'n.vouched': 'Quelqu’un se porte garant de toi : il te fait confiance.', 'n.vouchSent': 'Tu te portes garant de {target} (il ne sait pas que c’est toi).',

  // Rôles et petits rôles remaniés
  'role.civil': 'Citoyen', 'camp.civils': 'Civils',
  'role.civil.p': 'Tu es Citoyen, dans le camp des civils. Tu as un petit rôle avec un pouvoir. L’un des Citoyens porte l’anticorps sans le savoir : s’il est infecté, il guérit tout seul.',
  'role.fanatique.p': 'Tu veux mourir ! Le Journaliste et l’Éclaireur te voient comme un terroriste. Une fois, tu peux faire une Revendication publique pour semer le doute.',
  'role.complice.p': 'Tu joues pour les terroristes, mais au départ tu ne sais pas qui ils sont (et eux non plus pour toi). Le Journaliste te voit comme un Citoyen. Une fois, tu peux brouiller l’information d’un joueur.',
  'role.enqueteur.p': 'Tu peux tirer sur une personne à chaque manche.',
  'tip.fanatique': 'Joue le suspect : gestes bizarres, réponses évasives. Ta Revendication peut faire paniquer la table et pousser quelqu’un à te tirer dessus avant la fin de la manche {fr}.',
  'when.fanatique': 'Revendication : 1 fois, s’affiche tout de suite chez tout le monde.',
  'tip.complice': 'Repère les terroristes et couvre-les à l’oral. Garde ton Brouillage pour le Journaliste ou le joueur qui s’apprête à découvrir quelque chose.',
  'when.complice': 'Brouillage : 1 fois, agit sur la prochaine information du joueur visé.',
  'tip.civil': 'Observe les gestes, écoute, pose des questions. Utilise ton pouvoir de petit rôle au bon moment.',
  'when.civil': 'Pouvoir de petit rôle : 1 fois. Test d’infection : 1 fois.',
  'tip.sub.confident': 'Tu as un joueur de confiance dans le camp des civils. Ton pouvoir te permet de rassurer quelqu’un… ou de semer le doute.',
  'sub.sentinelle.p': 'À chaque fin de manche, tu apprends si au moins un de tes deux voisins est infecté. Une fois : tu apprends lequel.',
  'sub.sentinelle.a': 'Alerte (1 fois)', 'sub.sentinelle.ad': 'Tu apprends lequel de tes deux voisins est infecté (gauche, droite, les deux ou aucun).',
  'sub.portebonheur.p': 'Passif : la première balle qui te vise te rate. Une fois : tu peux donner cette protection à un autre joueur.',
  'sub.portebonheur.a': 'Donner ma protection (1 fois)', 'sub.portebonheur.ad': 'La première balle qui visera ce joueur le ratera. Toi, tu perds ta protection.',
  'sub.jumeau.p': 'Tu as un jumeau : vous savez tous les deux que l’autre est Citoyen. Une fois : tu lui envoies un message secret.',
  'sub.jumeau.a': 'Message à mon jumeau (1 fois)', 'sub.jumeau.ad': 'Un message secret de 60 caractères, que seul ton jumeau reçoit.',
  'sub.ermite.p': 'Passif : la propagation du virus s’arrête sur toi. Une fois : tu isoles un de tes voisins pour la manche.',
  'sub.ermite.a': 'Isoler un voisin (1 fois)', 'sub.ermite.ad': 'Le virus ne passe pas par ce voisin à la fin de la manche : il n’est pas contaminé et ne contamine personne.',
  'sub.confident.p': 'Au début de la partie, on te montre un joueur du camp des civils. Une fois : tu te portes garant de quelqu’un.',
  'sub.confident.a': 'Me porter garant (1 fois)', 'sub.confident.ad': 'Ce joueur reçoit « Quelqu’un se porte garant de toi », sans savoir que c’est toi.',
  'sub.infirmier.ad': 'Tu apprends si ce joueur est infecté (résultat secret).',
  'sub.eclaireur.ad': 'Tu choisis 3 joueurs et tu apprends si au moins l’un d’eux est terroriste (le Fanatique compte comme terroriste). À partir de la manche 2.',
  'sub.archiviste.ad': 'Tu apprends combien de terroristes sont encore en vie.',
  'sub.messager.ad': 'Ton message s’affiche en grand chez tout le monde et sur l’écran public. Personne ne sait qu’il vient de toi.',
  'sub.cobaye.ad': 'Tu apprends si le porteur d’anticorps est l’un de tes deux voisins (sans savoir lequel).',
  'sub.eclaireur.p': 'Une fois, à partir de la manche 2 : tu choisis 3 joueurs et tu apprends si au moins l’un d’eux est terroriste (le Fanatique compte comme terroriste).',

  // Événements
  'ev.blackout': 'Panne de courant', 'ev.blackout.short': 'Panne', 'ev.blackout.d': 'Aucun tir possible pendant cette manche.',
  'ev.mutation': 'Mutation', 'ev.mutation.short': 'Mutation', 'ev.mutation.d': 'À la fin de cette manche, le virus contamine jusqu’à 2 joueurs de chaque côté.',
  'ev.leak': 'Fuite', 'ev.leak.short': 'Fuite', 'ev.leak.d': 'Un rôle présent dans la partie est révélé : {role}.',
  'ev.curfew': 'Couvre-feu', 'ev.curfew.short': 'Couvre-feu', 'ev.curfew.d': 'Cette manche est raccourcie d’un tiers.',

  // Salon : rythme et options
  'set.roundLen': 'Durée d’une manche', 'set.break': 'Temps mort entre les manches', 'set.break.d': 'Le récap s’affiche, personne ne peut agir. L’hôte peut relancer plus tôt.',
  'set.breakShort': 'temps mort {s}', 'set.lock': 'Pouvoirs fermés en début de manche', 'set.lock.d': 'Le temps de discuter avant que les actions commencent.',
  'set.cooldown': 'Attente entre deux actions', 'set.cooldown.d': 'Après une action, un joueur doit attendre avant la suivante.',
  'set.notifDelay': 'Notifications décalées', 'set.notifDelay.d': 'Quand quelqu’un agit sur toi (recherche, garant, message…), tu reçois l’info entre 10 et 40 s plus tard, au hasard. On ne peut pas deviner qui vient d’agir.',
  'set.rec': 'Recommandé : {v}', 'set.recRound': 'Recommandé pour {n} joueurs : {a} à {b}', 'set.applyRec': 'Appliquer les réglages recommandés ({n} joueurs)',
  'set.missionsOn': 'Missions', 'set.missionsOn.d': 'Chaque pouvoir demande un geste (et un lieu si tu en as associé) avant de valider.',
  'set.noMissions.d': 'Pas de mission : on agit directement par bouton.',
  'set.knownMissions': 'Missions connues', 'set.knownMissions.d': 'Tout le monde voit la liste des gestes et lieux de la partie, sans savoir qui a lequel ni pour quel pouvoir.',
  'set.fun': 'Ambiance et options de jeu',
  'opt.suspicion': 'Suspicion', 'opt.suspicion.short': 'Suspicion', 'opt.suspicion.d': 'Chaque joueur désigne en secret son suspect ; le récap affiche le plus soupçonné.',
  'opt.lastWords': 'Dernier souffle', 'opt.lastWords.short': 'Dernier souffle', 'opt.lastWords.d': 'Un mort peut laisser un message public de 3 mots.',
  'opt.vibrate': 'Vibrations et alarme', 'opt.vibrate.short': 'Vibrations', 'opt.vibrate.d': 'Le téléphone vibre aux annonces et aux infos secrètes ; l’écran public sonne à 1 min de la fin.',
  'opt.quarantine': 'Quarantaine votée', 'opt.quarantine.short': 'Quarantaine', 'opt.quarantine.d': 'Pendant le temps mort, la table vote : le joueur choisi ne peut pas agir à la manche suivante.',
  'opt.events': 'Événements aléatoires', 'opt.events.short': 'Événements', 'opt.events.d': 'Panne de courant, mutation, fuite, couvre-feu : une carte surprise environ une manche sur deux.',
  'opt.ghosts': 'Vote des fantômes', 'opt.ghosts.short': 'Fantômes', 'opt.ghosts.d': 'Les morts désignent ensemble un suspect ; le récap l’affiche aux vivants.',
  'opt.enqPlus': 'Enquêteur renforcé', 'opt.enqPlus.short': 'Enquêteur+', 'opt.enqPlus.d': 'L’Enquêteur ne tire qu’à partir de la manche 2, mais gagne une Filature (savoir si quelqu’un a utilisé un pouvoir).',
  'opt.knownMissions.short': 'Missions connues',

  // Écran public
  'pub.back': 'Retour à la partie', 'pub.soundOn': '🔊 Son activé', 'pub.soundOff': '🔈 Activer le son',
  'pub.step1': 'Scanne le QR code (ou va sur le site)', 'pub.step2': 'Choisis ton pseudo', 'pub.step3': 'Attends que l’hôte lance la partie',
  'pub.cure': 'Remède : {n}', 'pub.nowRound': 'Manche {n} en direct', 'pub.lastMin': 'Dernière minute !',
  'pub.join': 'Scanne le QR code ou entre le code de la partie',
})
Object.assign(DICT.en, {
  'home.joining': 'You are joining game', 'play.title': 'Play', 'play.titleJoin': 'Pick your nickname',
  'play.name': 'Your nickname', 'play.namePh': 'E.g. Sam', 'play.go': 'Play', 'play.goJoin': 'Join the game',
  'play.note': 'No account needed. Your points don’t count in the ranking, but you can create an account at the end of the game to keep them.',
  'play.account': 'Want your points in the ranking? Sign in / Create an account',
  'steps.title': 'How to join a game', 'steps.1': 'Pick a nickname and tap “Play”.',
  'steps.2': 'Enter the game code (4 letters, given by the host) or scan their QR code.', 'steps.3': 'Wait for the host to start the game.',
  'acc.title2': 'My account (ranking)', 'acc.pinLabel': 'Your secret code (4 digits)',
  'acc.pinHint': 'This is your personal code, like a card PIN: it only finds your account. It is not the game code.',
  'home.codeLabel': 'Game code (4 letters)', 'home.codeHint': 'Given by the host, or shown on the public screen. It is not your secret code.',
  'ip.reconnect': 'You were in this game and your phone lost your session? Ask the host to reconnect you: they show a QR code from “Host controls”.',
  'rc2.joining': 'Reconnecting to the game…',
  'rc2.title': 'Reconnect a player', 'rc2.d': 'For a guest who lost their session (closed tab, private browsing, another phone…): they scan the QR code and get back their seat, role and info.',
  'rc2.none': 'No guests in this game (players with an account sign back in with their secret code).', 'rc2.btn': 'Choose the player',
  'rc2.qrTitle': 'Reconnect {name}', 'rc2.qrD': 'Have this player, and only them, scan this QR code: they get their seat back.',
  'rc2.qrExp': 'Valid for 10 minutes, once.',
  'err.reconnectAccount': 'This player has an account: they sign back in with their nickname and secret code.',
  'err.reconnectBad': 'This reconnection QR code is no longer valid. Ask the host for a new one.',

  'ph.break': 'Break', 'ph.nextIn': 'Round {n} starts in', 'g.rShort': 'R{n}',
  'g.aliveN': '{n}/{t} alive', 'g.solo': 'You play solo: you win neither with the civilians nor with the terrorists. You score your point only if you complete your own goal.',
  'btn.endRound': 'End the round now', 'btn.skipBreak': 'Start round {n}', 'btn.addBreak': '+30 s break',
  'gate.paused': 'Game paused: no actions.', 'gate.break': 'Break: no actions. Talk!',
  'gate.lock': 'Powers open in {s}. Talk first!', 'gate.quarantine': 'You are in quarantine: no actions this round.',
  'gate.cooldown': 'Next action available in {s}.',
  'err.inBreak': 'It’s the break: no actions allowed.', 'err.powersLocked': 'Powers are not open yet ({s} s left).',
  'err.quarantined': 'You are in quarantine this round.', 'err.cooldown': 'Wait {s} more seconds before your next action.',
  'err.optionOff': 'This option is not enabled in this game.', 'err.onlyInBreak': 'This vote happens during the break.',
  'err.notInBreak': 'It’s not the break.', 'err.blackout': 'Power cut: no shooting this round.',
  'err.lastWordsAlive': 'Last words are for dead players only.', 'err.luckGone': 'You already lost your protection.',
  'err.notNeighbor': 'Pick one of your two neighbours.',

  'ann.dead': '{name} (#{n}) is dead', 'ann.byShot': 'shot', 'ann.byVirus': 'died of the virus',
  'ann.anon': 'Anonymous message', 'ann.claim': 'Claim', 'ann.last': 'Last words · {name} (#{n})', 'ann.event': 'Event',
  'ann.quar': 'Quarantine', 'ann.go': 'Go!',
  'f.claim': 'A terrorist claims: “#{target} is next”.', 'f.lastWords': 'Last words of {target}: “{text}”',
  'f.event': 'Event: {ev}', 'f.quarantine': '{target} is in quarantine this round.', 'f.roundEnd': 'End of round {n}',

  'rc.end': 'End of round {n}', 'rc.noDeath': 'No deaths', 'rc.infDuring': 'Infected during this round',
  'rc.spread': 'Newly infected (spread)', 'rc.virusDeaths': 'Virus deaths', 'rc.cured': 'Cured',
  'rc.infNext': 'Infected for round {n}', 'rc.cure': 'Cure', 'rc.cureImp': 'impossible', 'rc.susp': 'Most suspected',
  'rc.votes': '{n} votes', 'rc.ghost': 'The ghosts suspect', 'rc.event': 'Round event', 'rc.timeline': 'Round timeline',

  'tl.title': 'Timeline', 'tl.now': 'in progress', 'tl.empty': 'Nothing public yet.',
  'tl.sumDeaths': '{n} death(s)', 'tl.sumInf': '{n} infected next',
  'tl.approx.d': 'Secret actions are shown to the minute (“around 3 min”), so nobody can guess who was looking at their phone.',
  'tl.firstMin': '< 1 min', 'tl.around': 'around {m} min',
  'tl.shot': 'Gunshot', 'tl.death': '{target} died ({cause}). They were: {role}', 'tl.journal': 'An investigation happened',
  'tl.test': 'Someone took their infection test', 'tl.vaccine': 'Someone was vaccinated', 'tl.guard': 'Someone is protected',
  'tl.witness': 'A witness spoke', 'tl.research': 'A research was started', 'tl.minor': 'A minor role used its power',
  'tl.anon': 'Anonymous message: “{text}”', 'tl.claim': 'Claim: “#{target} is next”',
  'tl.lastWords': 'Last words of {target}: “{text}”', 'tl.spread': 'The virus spreads (+{n})', 'tl.unlock': 'Powers open',
  'tl.event': 'Event: {ev}', 'tl.quarantine': '{target} is in quarantine',
  'leg.shot': 'shot', 'leg.virus': 'virus death', 'leg.me': 'you', 'leg.quar': 'in quarantine',

  'v.suspect': 'Your suspect', 'v.suspect.d': 'Secretly pick the person you suspect most. You can change until the end of the round. The recap shows who is most suspected, not who voted.',
  'v.ghost': 'Ghost vote', 'v.ghost.d': 'Dead players pick a suspect together each round. The recap shows the result to the living.',
  'v.none': 'nobody', 'v.change': 'Change', 'v.choose': 'Choose',
  'v.quar': 'Quarantine', 'v.quarN': '{n} vote(s)', 'v.quar.d': 'Vote to put someone in quarantine: they can’t use powers in round {n}. It needs at least 2 votes and more votes than anyone else (tie = nobody).',
  'v.yourVote': 'Your vote:', 'v.nobody': 'Nobody',
  'lw.title': 'Last words', 'lw.d': 'A single public message, 3 words max, shown to everyone.', 'lw.ph': 'E.g. 7 liar', 'lw.count': '{n}/3 words', 'lw.send': 'Send',
  'km.title': 'Missions in this game', 'km.n': '{n} gesture(s)', 'km.d': 'These gestures exist in this game: someone may do one to use a power, or just as a decoy. Nobody knows who has which.',

  'a.shootE': 'Shoot (once per round)', 'a.shootE.r2': 'You can only shoot from round 2.', 's.fromRound2': 'from round 2',
  'a.follow': 'Tail (once)', 'a.follow.d': 'You learn whether this player used a power this round (so far).',
  'a.claim': 'Claim (once)', 'a.claim.d': 'A message appears for everyone: “A terrorist claims: #X is next.” Nobody knows it’s you.',
  'a.scramble': 'Scramble (once)', 'a.scramble.d': 'The next information this player gets from a power (investigation, test, tail…) will show “scrambled result”.',
  'a.research.d': 'Cure: step {n}/{max}. You must hit the antibody carrier {max} rounds in a row. The chosen person will know a research was done with them, but not by whom.',
  'a.msgPh': 'Your message ({n} characters max)', 'a.noPower': 'You have no power: watch, talk, bluff.',
  's.luckGone': 'protection lost',
  'n.researchWithYouAnon': 'Someone started a research with you.',
  'n.scrambled': 'Scrambled result: someone scrambled your information.', 'n.scrambleSet': 'Scramble set on {target}: their next information will be scrambled.',
  'n.claimSent': 'Claim sent: “#{target} is next”.',
  'n.followYes': '{target} used a power this round.', 'n.followNo': '{target} has not used any power this round (so far).',
  'n.sentinelBoth': 'Both your neighbours are infected.', 'n.sentinelOne': 'Only one of your neighbours is infected: {target}.', 'n.sentinelNone': 'None of your neighbours is infected.',
  'n.luckGiven': 'You gave your protection to {target}: the first bullet aimed at them will miss.',
  'n.twinMsg': 'Your twin {by} writes: “{text}”', 'n.twinMsgAnon': 'Your twin (you don’t know who yet) writes: “{text}”', 'n.twinSent': 'Message sent to your twin.',
  'n.isolated': 'You isolate {target}: the virus won’t pass through them at the end of this round.',
  'n.vouched': 'Someone vouches for you: they trust you.', 'n.vouchSent': 'You vouch for {target} (they don’t know it’s you).',

  'role.civil': 'Citizen', 'camp.civils': 'Civilians',
  'role.civil.p': 'You are a Citizen, in the civilian camp. You have a minor role with a power. One of the Citizens carries the antibody without knowing it: if infected, they heal on their own.',
  'role.fanatique.p': 'You want to die! The Journalist and the Scout see you as a terrorist. Once, you can make a public Claim to spread doubt.',
  'role.complice.p': 'You play for the terrorists, but at first you don’t know who they are (nor do they know you). The Journalist sees you as a Citizen. Once, you can scramble a player’s information.',
  'role.enqueteur.p': 'You can shoot one person every round.',
  'tip.fanatique': 'Play the suspect: weird gestures, evasive answers. Your Claim can make the table panic and push someone to shoot you before the end of round {fr}.',
  'when.fanatique': 'Claim: once, shown to everyone right away.',
  'tip.complice': 'Spot the terrorists and cover them in discussion. Save your Scramble for the Journalist or the player about to find something.',
  'when.complice': 'Scramble: once, affects the target’s next information.',
  'tip.civil': 'Watch gestures, listen, ask questions. Use your minor role’s power at the right time.',
  'when.civil': 'Minor role power: once. Infection test: once.',
  'tip.sub.confident': 'You have one trusted player in the civilian camp. Your power lets you reassure someone… or spread doubt.',
  'sub.sentinelle.p': 'At the end of each round, you learn if at least one of your two neighbours is infected. Once: you learn which one.',
  'sub.sentinelle.a': 'Alert (once)', 'sub.sentinelle.ad': 'You learn which of your two neighbours is infected (left, right, both or none).',
  'sub.portebonheur.p': 'Passive: the first bullet aimed at you misses. Once: you can give this protection to another player.',
  'sub.portebonheur.a': 'Give my protection (once)', 'sub.portebonheur.ad': 'The first bullet aimed at this player will miss. You lose your own protection.',
  'sub.jumeau.p': 'You have a twin: you both know the other is a Citizen. Once: you send them a secret message.',
  'sub.jumeau.a': 'Message my twin (once)', 'sub.jumeau.ad': 'A 60-character secret message only your twin receives.',
  'sub.ermite.p': 'Passive: the virus spread stops at you. Once: you isolate one of your neighbours for the round.',
  'sub.ermite.a': 'Isolate a neighbour (once)', 'sub.ermite.ad': 'The virus does not pass through this neighbour at the end of the round: they are not infected and infect nobody.',
  'sub.confident.p': 'At the start, you are shown one player from the civilian camp. Once: you vouch for someone.',
  'sub.confident.a': 'Vouch (once)', 'sub.confident.ad': 'This player receives “Someone vouches for you”, without knowing it’s you.',
  'sub.infirmier.ad': 'You learn whether this player is infected (secret result).',
  'sub.eclaireur.ad': 'Pick 3 players and learn whether at least one of them is a terrorist (the Fanatic counts as a terrorist). From round 2.',
  'sub.archiviste.ad': 'You learn how many terrorists are still alive.',
  'sub.messager.ad': 'Your message appears big for everyone and on the public screen. Nobody knows it came from you.',
  'sub.cobaye.ad': 'You learn whether the antibody carrier is one of your two neighbours (not which one).',
  'sub.eclaireur.p': 'Once, from round 2: pick 3 players and learn whether at least one of them is a terrorist (the Fanatic counts as a terrorist).',

  'ev.blackout': 'Power cut', 'ev.blackout.short': 'Power cut', 'ev.blackout.d': 'No shooting this round.',
  'ev.mutation': 'Mutation', 'ev.mutation.short': 'Mutation', 'ev.mutation.d': 'At the end of this round, the virus infects up to 2 players on each side.',
  'ev.leak': 'Leak', 'ev.leak.short': 'Leak', 'ev.leak.d': 'A role in this game is revealed: {role}.',
  'ev.curfew': 'Curfew', 'ev.curfew.short': 'Curfew', 'ev.curfew.d': 'This round is a third shorter.',

  'set.roundLen': 'Round length', 'set.break': 'Break between rounds', 'set.break.d': 'The recap is shown, nobody can act. The host can restart early.',
  'set.breakShort': 'break {s}', 'set.lock': 'Powers closed at round start', 'set.lock.d': 'Time to talk before actions start.',
  'set.cooldown': 'Wait between two actions', 'set.cooldown.d': 'After an action, a player must wait before the next one.',
  'set.notifDelay': 'Delayed notifications', 'set.notifDelay.d': 'When someone acts on you (research, vouch, message…), you get the info 10 to 40 s later, at random. Nobody can guess who just acted.',
  'set.rec': 'Recommended: {v}', 'set.recRound': 'Recommended for {n} players: {a} to {b}', 'set.applyRec': 'Apply recommended settings ({n} players)',
  'set.missionsOn': 'Missions', 'set.missionsOn.d': 'Each power needs a gesture (and a place if you set some) before confirming.',
  'set.noMissions.d': 'No missions: powers are used directly with a button.',
  'set.knownMissions': 'Known missions', 'set.knownMissions.d': 'Everyone sees the list of gestures and places in the game, without knowing who has which or for what power.',
  'set.fun': 'Atmosphere and game options',
  'opt.suspicion': 'Suspicion', 'opt.suspicion.short': 'Suspicion', 'opt.suspicion.d': 'Each player secretly picks a suspect; the recap shows the most suspected.',
  'opt.lastWords': 'Last words', 'opt.lastWords.short': 'Last words', 'opt.lastWords.d': 'A dead player can leave a 3-word public message.',
  'opt.vibrate': 'Vibrations and alarm', 'opt.vibrate.short': 'Vibrations', 'opt.vibrate.d': 'Phones vibrate on announcements and secret info; the public screen rings 1 min before the end.',
  'opt.quarantine': 'Voted quarantine', 'opt.quarantine.short': 'Quarantine', 'opt.quarantine.d': 'During the break, the table votes: the chosen player can’t act next round.',
  'opt.events': 'Random events', 'opt.events.short': 'Events', 'opt.events.d': 'Power cut, mutation, leak, curfew: a surprise card about every other round.',
  'opt.ghosts': 'Ghost vote', 'opt.ghosts.short': 'Ghosts', 'opt.ghosts.d': 'Dead players pick a suspect together; the recap shows it to the living.',
  'opt.enqPlus': 'Stronger Investigator', 'opt.enqPlus.short': 'Investigator+', 'opt.enqPlus.d': 'The Investigator only shoots from round 2, but gets a Tail (learn whether someone used a power).',
  'opt.knownMissions.short': 'Known missions',

  'pub.back': 'Back to the game', 'pub.soundOn': '🔊 Sound on', 'pub.soundOff': '🔈 Turn sound on',
  'pub.step1': 'Scan the QR code (or go to the site)', 'pub.step2': 'Pick your nickname', 'pub.step3': 'Wait for the host to start',
  'pub.cure': 'Cure: {n}', 'pub.nowRound': 'Round {n} live', 'pub.lastMin': 'Last minute!',
  'pub.join': 'Scan the QR code or enter the game code',
})

// ---------- Livret de règles (v2) ----------
Object.assign(DICT.fr, {
  'lv.scope': 'Règles de cette partie : {n} joueurs, manches de {m}. Seuls les rôles et options en jeu sont affichés ; les passages surlignés sont propres à ta partie.',
  'lv.h1': 'But du jeu', 'lv.h2': 'Mise en place', 'lv.h3': 'Déroulement d’une manche', 'lv.h4': 'Le virus', 'lv.h5': 'Les tirs',
  'lv.h6': 'Les rôles', 'lv.h7': 'Les petits rôles des Citoyens', 'lv.h8': 'Prise de contact', 'lv.h9': 'Votes et options', 'lv.h10': 'Points et langues',
  'lv.1.1': 'Patient Zero se joue de 6 à 16 joueurs, réunis dans la même pièce. On parle librement, en groupe ou en aparté. Chaque joueur utilise son téléphone pour voir son rôle et faire ses actions en secret.',
  'lv.1.2': 'Il y a trois camps : les Terroristes, les Civils et les Neutres. Chaque rôle appartient à un seul camp.',
  'lv.1.3': 'Les Civils gagnent dès que tous les terroristes sont morts, ou dès que le remède est prêt ({max} recherches réussies d’affilée sur le porteur d’anticorps).',
  'lv.1.4': 'Les Terroristes gagnent dès qu’il ne reste en vie que des terroristes, le Complice et éventuellement le porteur d’anticorps. Le Complice gagne avec eux.',
  'lv.1.5': 'Les Neutres jouent en solo : ils ne gagnent avec aucun camp. Chacun marque son point s’il réussit son objectif personnel, quel que soit le camp gagnant.',
  'lv.1.6': 'On meurt uniquement par balle ou par le virus. Un joueur mort ne parle plus et ne fait plus aucun signe aux vivants.',
  'lv.2.1': 'Chaque joueur reçoit un numéro, de 1 au nombre de joueurs. Les numéros forment un cercle : le dernier numéro est voisin du n°1.',
  'lv.2.2': 'Chacun reçoit un rôle secret sur son téléphone, selon le tableau ci-dessous (l’hôte peut le modifier). Les Citoyens reçoivent en plus un petit rôle.',
  'lv.2.3': 'Un Citoyen, tiré au sort, porte l’anticorps. Personne ne le sait, pas même lui.',
  'lv.2.4': 'Sans la prise de contact, les terroristes se connaissent entre eux dès le départ, les chercheurs aussi, les jumeaux aussi. Avec la prise de contact, personne ne connaît ses alliés au départ (voir « Prise de contact »).',
  'lv.2.4c': 'Dans cette partie, la prise de contact est activée : personne ne connaît ses alliés au départ, il faut les retrouver (voir « Prise de contact »).',
  'lv.2.4n': 'Dans cette partie, la prise de contact est désactivée : les terroristes se connaissent entre eux dès le départ, les chercheurs aussi, les jumeaux aussi. Le Complice ne connaît personne.',
  'lv.3.1': 'La partie se joue en manches chronométrées. L’hôte choisit leur durée.',
  'lv.3.1g': 'La partie se joue en manches chronométrées de {m}.',
  'lv.3.lock': 'Option : au début de chaque manche, les pouvoirs restent fermés quelques secondes, pour laisser le temps de discuter.',
  'lv.3.lockg': 'Au début de chaque manche, les pouvoirs restent fermés pendant {s} : on discute d’abord.',
  'lv.3.2': 'Pendant la manche, chacun utilise ses pouvoirs en secret sur son téléphone, quand il veut et autant de fois que son rôle le permet.',
  'lv.3.3': 'Les tirs et les pouvoirs d’information (enquête, test, petits rôles…) ont un effet immédiat. Le virus, l’antidote et la recherche s’appliquent à la fin de la manche.',
  'lv.3.cd': 'Option : après une action, un joueur doit attendre un moment avant d’en faire une autre.',
  'lv.3.cdg': 'Après une action, il faut attendre {s} avant d’en faire une autre.',
  'lv.3.missions': 'Missions : avant de valider un pouvoir, il faut faire le geste indiqué (et aller au lieu indiqué si l’hôte en a défini). Les autres peuvent le voir : observez-vous !',
  'lv.3.known': 'Avec l’option « Missions connues », tout le monde voit la liste des gestes de la partie, sans savoir qui a lequel.',
  'lv.3.4': 'À la fin de la manche, le site applique, dans cet ordre : le virus, les antidotes, la propagation, les morts du virus, puis la recherche.',
  'lv.3.break': 'Ensuite vient le temps mort : le récap de la manche s’affiche (morts, infectés, remède, chronologie). Personne ne peut utiliser de pouvoir. L’hôte peut relancer plus tôt ou ajouter du temps.',
  'lv.3.breakg': 'Ensuite vient un temps mort de {s} : le récap de la manche s’affiche (morts, infectés, remède, chronologie). Personne ne peut utiliser de pouvoir. L’hôte peut relancer plus tôt ou ajouter du temps.',
  'lv.3.5': 'La chronologie affiche l’heure exacte des événements publics (morts, coups de feu, messages). Les actions secrètes y apparaissent sans nom et à la minute près (« vers 3 min »).',
  'lv.3.delay': 'Notifications décalées : quand quelqu’un agit sur toi (recherche, prise de contact, garant, message de jumeau), tu reçois l’info entre 10 et 40 secondes plus tard, au hasard.',
  'lv.3.6': 'La partie continue de manche en manche jusqu’à ce qu’un camp gagne.',
  'lv.4.1': 'Le virus est commun à l’équipe des terroristes et ne s’utilise qu’une fois. Un terroriste propose une cible ; si d’autres terroristes sont en vie, ils doivent tous accepter avant la fin de la manche. Ceux qui connaissent celui qui propose voient la cible, les autres non. Un seul refus et le virus reste disponible.',
  'lv.4.1solo': 'Dans cette partie, il n’y a qu’un terroriste : il lance le virus seul, une fois dans la partie.',
  'lv.4.2': 'La cible est contaminée à la fin de la manche où le virus est lancé, et contamine aussitôt ses deux voisins.',
  'lv.4.3': 'À la fin de chaque manche, chaque joueur infecté contamine ses deux voisins vivants (le numéro juste avant et juste après).',
  'lv.4.4': 'Les morts sortent du cercle : ils ne propagent pas le virus, et leurs deux voisins deviennent voisins entre eux.',
  'lv.4.5': 'Un joueur infecté meurt à la fin de la manche qui suit sa contamination, sauf s’il est soigné. La cible du virus meurt donc à la fin de la manche suivante ; un joueur contaminé par un voisin est infecté pendant la manche suivante et meurt à la fin de la manche d’après.',
  'lv.4.6': 'L’antidote (une fois par terroriste) guérit un joueur, lui compris, à la fin de la manche. Ce joueur ne contamine personne et ne peut pas être contaminé à ce moment-là.',
  'lv.4.7': 'Le vaccin du Médecin empêche un joueur d’être infecté pendant la manche en cours et la suivante.',
  'lv.4.8': 'L’Ermite ne peut pas être contaminé par un voisin : la propagation s’arrête sur lui et ne continue pas au-delà. Seul le virus lancé directement par les terroristes peut l’atteindre.',
  'lv.4.9': 'Le porteur d’anticorps ne meurt jamais du virus : s’il est infecté, il guérit tout seul à la fin de la manche.',
  'lv.4.10': 'Chaque joueur peut faire un test d’infection, une seule fois dans la partie.',
  'lv.4.mut': 'Événement « Mutation » : à la fin de cette manche, chaque infecté contamine jusqu’à 2 joueurs de chaque côté.',
  'lv.ex.title': 'Exemple : le virus est lancé sur le n°4 pendant la manche 1', 'lv.ex.when': 'Moment', 'lv.ex.what': 'Ce qui se passe',
  'lv.ex.1a': 'Fin de la manche 1', 'lv.ex.1b': 'Le n°4 est contaminé et contamine aussitôt le n°3 et le n°5. Infectés pour la manche 2 : 3.',
  'lv.ex.2a': 'Fin de la manche 2', 'lv.ex.2b': 'Le n°3 et le n°5 contaminent le n°2 et le n°6. Le n°4 meurt.',
  'lv.ex.3a': 'Fin de la manche 3', 'lv.ex.3b': 'Le n°2 et le n°6 contaminent le n°1 et le n°7. Le n°3 et le n°5 meurent.',
  'lv.ex.4a': 'Et ainsi de suite', 'lv.ex.4b': 'Sauf antidote, vaccin, Ermite ou anticorps : la chaîne s’arrête là où l’un d’eux se trouve.',
  'lv.5.1': 'Chaque terroriste a une seule balle dans toute la partie. L’Enquêteur peut tirer une fois par manche.',
  'lv.5.1enq': 'Avec l’option « Enquêteur renforcé », il ne peut tirer qu’à partir de la manche 2.',
  'lv.5.2': 'Tout le monde voit « coup de feu » ; la cible tombe après le délai choisi par l’hôte.',
  'lv.5.2g': 'Tout le monde voit « coup de feu » ; la cible tombe {s} s plus tard (0 = tout de suite).',
  'lv.5.3': 'Le Garde du corps (s’il protège la cible pendant cette manche) ou le Porte-bonheur (première balle) font rater la balle. Personne ne meurt.',
  'lv.5.4': 'Quand un joueur meurt, son vrai rôle est révélé à tout le monde.',
  'lv.5.blackout': 'Événement « Panne de courant » : personne ne peut tirer pendant cette manche.',
  'lv.6.intro': 'Pour chaque rôle : son pouvoir, quand il l’utilise, ce qu’il sait au départ et son objectif.',
  'lv.camp.terroristes': 'Gagnent ensemble quand il ne reste qu’eux (avec le Complice).', 'lv.camp.civils': 'Gagnent ensemble en éliminant les terroristes ou avec le remède.',
  'lv.camp.neutre': 'Jouent en solo, chacun pour son propre objectif.',
  'lv.power': 'Pouvoir', 'lv.when': 'Quand', 'lv.subPower': 'Pouvoir (1 fois)',
  'lv.9.none': 'Aucune option de vote n’est activée dans cette partie.',
  'lv.9.susp': 'Suspicion : pendant la manche, chaque vivant désigne en secret son suspect (modifiable). Le récap affiche le joueur le plus soupçonné et son nombre de voix, jamais qui a voté.',
  'lv.9.quar': 'Quarantaine : pendant le temps mort, les vivants votent. Le joueur qui a au moins 2 voix et plus de voix que tous les autres est en quarantaine : il ne peut utiliser aucun pouvoir pendant la manche suivante. En cas d’égalité, personne.',
  'lv.9.last': 'Dernier souffle : un joueur mort peut envoyer un seul message public de 3 mots maximum.',
  'lv.9.ghost': 'Vote des fantômes : les morts désignent ensemble un suspect à chaque manche ; le récap l’affiche aux vivants.',
  'lv.9.bets': 'Paris des morts : une fois mort, on peut parier une fois sur le camp gagnant, les terroristes et le porteur d’anticorps (+1 point par bon pari).',
  'lv.9.events': 'Événements aléatoires : au début de certaines manches (environ une sur deux, à partir de la manche 2), une carte surprise s’applique à toute la manche :',
  'lv.10.1': 'Camp gagnant : +1 point pour chaque joueur de ce camp, morts compris.',
  'lv.10.2': 'Neutres : l’Enquêteur gagne +1 s’il a tué lui-même tous les terroristes ; le Fanatique gagne +1 s’il meurt avant la fin de la manche {fr}.',
})
Object.assign(DICT.en, {
  'lv.scope': 'Rules for this game: {n} players, {m} rounds. Only the roles and options in play are shown; highlighted parts are specific to your game.',
  'lv.h1': 'Goal', 'lv.h2': 'Setup', 'lv.h3': 'How a round works', 'lv.h4': 'The virus', 'lv.h5': 'Shooting',
  'lv.h6': 'Roles', 'lv.h7': 'Citizen mini-roles', 'lv.h8': 'Making contact', 'lv.h9': 'Votes and options', 'lv.h10': 'Points and languages',
  'lv.1.1': 'Patient Zero is played by 6 to 16 players in the same room. People talk freely, in groups or one-on-one. Each player uses their phone to see their role and act in secret.',
  'lv.1.2': 'There are three camps: Terrorists, Civilians and Neutrals. Each role belongs to one camp only.',
  'lv.1.3': 'Civilians win as soon as all terrorists are dead, or as soon as the cure is ready ({max} successful researches in a row on the antibody carrier).',
  'lv.1.4': 'Terrorists win as soon as only terrorists, the Accomplice and possibly the antibody carrier are left alive. The Accomplice wins with them.',
  'lv.1.5': 'Neutrals play solo: they win with no camp. Each scores their point if they complete their own goal, whichever camp wins.',
  'lv.1.6': 'You only die from a bullet or from the virus. A dead player stops talking and makes no signs to the living.',
  'lv.2.1': 'Each player gets a number, from 1 to the number of players. The numbers form a circle: the last number is next to #1.',
  'lv.2.2': 'Everyone gets a secret role on their phone, following the table below (the host can change it). Citizens also get a mini-role.',
  'lv.2.3': 'One Citizen, drawn at random, carries the antibody. Nobody knows, not even them.',
  'lv.2.4': 'Without contact, terrorists know each other from the start, so do researchers and twins. With contact, nobody knows their allies at first (see “Making contact”).',
  'lv.2.4c': 'In this game, contact is on: nobody knows their allies at first, they must find them (see “Making contact”).',
  'lv.2.4n': 'In this game, contact is off: terrorists know each other from the start, so do researchers and twins. The Accomplice knows nobody.',
  'lv.3.1': 'The game is played in timed rounds. The host picks their length.',
  'lv.3.1g': 'The game is played in timed rounds of {m}.',
  'lv.3.lock': 'Option: at the start of each round, powers stay closed for a few seconds, to leave time to talk.',
  'lv.3.lockg': 'At the start of each round, powers stay closed for {s}: talk first.',
  'lv.3.2': 'During the round, everyone uses their powers secretly on their phone, whenever they want and as often as their role allows.',
  'lv.3.3': 'Shots and information powers (investigation, test, mini-roles…) take effect immediately. The virus, the antidote and the research apply at the end of the round.',
  'lv.3.cd': 'Option: after an action, a player must wait a while before the next one.',
  'lv.3.cdg': 'After an action, you must wait {s} before the next one.',
  'lv.3.missions': 'Missions: before confirming a power, you must do the gesture shown (and go to the place shown if the host set some). Others can see it: watch each other!',
  'lv.3.known': 'With the “Known missions” option, everyone sees the list of gestures in the game, without knowing who has which.',
  'lv.3.4': 'At the end of the round, the site applies, in this order: the virus, the antidotes, the spread, virus deaths, then the research.',
  'lv.3.break': 'Then comes the break: the round recap is shown (deaths, infected, cure, timeline). Nobody can use a power. The host can restart early or add time.',
  'lv.3.breakg': 'Then comes a {s} break: the round recap is shown (deaths, infected, cure, timeline). Nobody can use a power. The host can restart early or add time.',
  'lv.3.5': 'The timeline shows the exact time of public events (deaths, gunshots, messages). Secret actions appear without names and to the minute (“around 3 min”).',
  'lv.3.delay': 'Delayed notifications: when someone acts on you (research, contact, vouch, twin message), you get the info 10 to 40 seconds later, at random.',
  'lv.3.6': 'The game goes on round after round until a camp wins.',
  'lv.4.1': 'The virus belongs to the whole terrorist team and can be used once. A terrorist proposes a target; if other terrorists are alive, they must all accept before the end of the round. Those who know the proposer see the target, the others don’t. One refusal and the virus stays available.',
  'lv.4.1solo': 'In this game there is only one terrorist: they launch the virus alone, once per game.',
  'lv.4.2': 'The target is infected at the end of the round the virus is launched, and immediately infects their two neighbours.',
  'lv.4.3': 'At the end of each round, each infected player infects their two living neighbours (the number just before and just after).',
  'lv.4.4': 'The dead leave the circle: they don’t spread the virus, and their two neighbours become neighbours.',
  'lv.4.5': 'An infected player dies at the end of the round after they were infected, unless cured. So the virus target dies at the end of the next round; a player infected by a neighbour is infected during the next round and dies at the end of the round after.',
  'lv.4.6': 'The antidote (once per terrorist) cures a player, themselves included, at the end of the round. That player infects nobody and can’t be infected at that moment.',
  'lv.4.7': 'The Doctor’s vaccine keeps a player from being infected during the current round and the next.',
  'lv.4.8': 'The Hermit can’t be infected by a neighbour: the spread stops at them and goes no further. Only the virus launched directly by the terrorists can reach them.',
  'lv.4.9': 'The antibody carrier never dies from the virus: if infected, they heal on their own at the end of the round.',
  'lv.4.10': 'Each player can take one infection test, once per game.',
  'lv.4.mut': '“Mutation” event: at the end of that round, each infected player infects up to 2 players on each side.',
  'lv.ex.title': 'Example: the virus is launched on #4 during round 1', 'lv.ex.when': 'When', 'lv.ex.what': 'What happens',
  'lv.ex.1a': 'End of round 1', 'lv.ex.1b': '#4 is infected and immediately infects #3 and #5. Infected for round 2: 3.',
  'lv.ex.2a': 'End of round 2', 'lv.ex.2b': '#3 and #5 infect #2 and #6. #4 dies.',
  'lv.ex.3a': 'End of round 3', 'lv.ex.3b': '#2 and #6 infect #1 and #7. #3 and #5 die.',
  'lv.ex.4a': 'And so on', 'lv.ex.4b': 'Unless an antidote, vaccine, Hermit or antibody is in the way: the chain stops where one of them is.',
  'lv.5.1': 'Each terrorist has a single bullet for the whole game. The Investigator can shoot once per round.',
  'lv.5.1enq': 'With the “Stronger Investigator” option, they can only shoot from round 2.',
  'lv.5.2': 'Everyone sees “gunshot”; the target falls after the delay chosen by the host.',
  'lv.5.2g': 'Everyone sees “gunshot”; the target falls {s} s later (0 = immediately).',
  'lv.5.3': 'The Bodyguard (if protecting the target this round) or the Lucky charm (first bullet) make the bullet miss. Nobody dies.',
  'lv.5.4': 'When a player dies, their real role is revealed to everyone.',
  'lv.5.blackout': '“Power cut” event: nobody can shoot this round.',
  'lv.6.intro': 'For each role: its power, when it uses it, what it knows at the start and its goal.',
  'lv.camp.terroristes': 'Win together when only they are left (with the Accomplice).', 'lv.camp.civils': 'Win together by eliminating the terrorists or with the cure.',
  'lv.camp.neutre': 'Play solo, each for their own goal.',
  'lv.power': 'Power', 'lv.when': 'When', 'lv.subPower': 'Power (once)',
  'lv.9.none': 'No vote option is enabled in this game.',
  'lv.9.susp': 'Suspicion: during the round, each living player secretly picks a suspect (can change). The recap shows the most suspected player and their vote count, never who voted.',
  'lv.9.quar': 'Quarantine: during the break, the living vote. The player with at least 2 votes and more votes than anyone else is in quarantine: they can’t use any power next round. Tie = nobody.',
  'lv.9.last': 'Last words: a dead player can send a single public message of 3 words max.',
  'lv.9.ghost': 'Ghost vote: dead players pick a suspect together each round; the recap shows it to the living.',
  'lv.9.bets': 'Bets of the dead: once dead, you can bet once on the winning camp, the terrorists and the antibody carrier (+1 point per correct bet).',
  'lv.9.events': 'Random events: at the start of some rounds (about every other one, from round 2), a surprise card applies to the whole round:',
  'lv.10.1': 'Winning camp: +1 point for each player of that camp, dead ones included.',
  'lv.10.2': 'Neutrals: the Investigator gets +1 if they killed all terrorists themselves; the Fanatic gets +1 if they die before the end of round {fr}.',
})

// ---------- Vidéo d'explication (v2) ----------
Object.assign(DICT.fr, {
  'ex.e4.d': 'Pendant le chrono : on circule, on discute, on accuse, on agit en secret.\n• Tirs et pouvoirs d’information : effet immédiat.\n• Virus, antidote, recherche : appliqués à la fin de la manche.\n• Selon les réglages, les pouvoirs s’ouvrent après quelques secondes et il faut attendre entre deux actions.',
  'ex.e22.t': 'Temps mort et récap',
  'ex.e22.d': 'Entre deux manches : temps mort. Personne ne peut agir, tout le monde lit le récap.\n• Les morts (balle ou virus) et leur rôle.\n• Infectés pendant la manche, nouveaux infectés, infectés pour la suivante.\n• L’avancée du remède et la chronologie de la manche (les actions secrètes sans nom, à la minute près).',
  'ex.e7.d': '• La cible du virus est contaminée à la fin de la manche et contamine aussitôt ses deux voisins.\n• Ensuite, à chaque fin de manche, chaque infecté contamine ses deux voisins vivants (les morts sont sautés).\n• Un infecté meurt à la fin de la manche qui suit sa contamination.\n• Un joueur vacciné (Médecin) ou l’Ermite arrête la propagation.',
  'ex.e12.d': '• 1 recherche par manche pour l’équipe, avec le joueur de leur choix. Il saura qu’une recherche a été faite avec lui, mais pas par qui.\n• Porteur d’anticorps {max} manches de suite = remède = victoire des civils.\n• Si un chercheur meurt, le remède devient impossible.',
  'ex.e13.d': 'Ils jouent en solo : ils ne gagnent avec aucun camp, seulement avec leur objectif.\n• Enquêteur : doit tuer lui-même tous les terroristes.\n• Fanatique : veut mourir avant la fin de la manche {fr}. Le Journaliste le voit comme un terroriste, et il peut faire une Revendication publique.',
  'ex.e14.t': 'Annonces et test', 'ex.e14.d': 'Morts, messages anonymes, événements : tout s’affiche en grand sur les téléphones et l’écran public.\n• Chacun peut faire 1 seul test d’infection dans la partie.',
  'ex.e15.d': 'Si l’hôte active les missions, chaque pouvoir demande un vrai geste avant de valider (viser avec les doigts, toucher son oreille, ou un geste inventé par l’hôte…).\n• S’il a associé des lieux, il faut aussi y aller (Laboratoire = la cuisine, par exemple).\n• Les autres peuvent le voir : observe bien ! Les leurres brouillent les pistes.',
  'ex.e19.d': 'Chaque Citoyen reçoit un petit rôle avec un pouvoir à usage unique : Sentinelle, Infirmier, Éclaireur, Archiviste, Messager, Porte-bonheur, Jumeaux, Ermite, Confident, Généticien.\n• Pas très forts seuls, mais précieux à l’oral.',
  'ex.game.d': '{n} joueurs · manches de {m}. Les rôles en jeu :',
})
Object.assign(DICT.en, {
  'ex.e4.d': 'While the timer runs: walk around, talk, accuse, act in secret.\n• Shots and information powers: immediate.\n• Virus, antidote, research: applied at the end of the round.\n• Depending on settings, powers open after a few seconds and you must wait between two actions.',
  'ex.e22.t': 'Break and recap',
  'ex.e22.d': 'Between two rounds: a break. Nobody can act, everyone reads the recap.\n• The dead (bullet or virus) and their role.\n• Infected during the round, newly infected, infected for the next one.\n• Cure progress and the round timeline (secret actions without names, to the minute).',
  'ex.e7.d': '• The virus target is infected at the end of the round and immediately infects their two neighbours.\n• Then, at the end of each round, each infected player infects their two living neighbours (the dead are skipped).\n• An infected player dies at the end of the round after they were infected.\n• A vaccinated player (Doctor) or the Hermit stops the spread.',
  'ex.e12.d': '• 1 research per round for the team, with a player of their choice. They will know a research was done with them, but not by whom.\n• Antibody carrier {max} rounds in a row = cure = civilians win.\n• If a researcher dies, the cure becomes impossible.',
  'ex.e13.d': 'They play solo: they win with no camp, only with their own goal.\n• Investigator: must personally kill all terrorists.\n• Fanatic: wants to die before the end of round {fr}. The Journalist sees them as a terrorist, and they can make a public Claim.',
  'ex.e14.t': 'Announcements and test', 'ex.e14.d': 'Deaths, anonymous messages, events: everything shows up big on phones and on the public screen.\n• Everyone can take just 1 infection test per game.',
  'ex.e15.d': 'If the host turns missions on, each power requires a real gesture before confirming (finger gun, touching your ear, or a gesture invented by the host…).\n• If they set places, you also go there (Lab = the kitchen, for example).\n• Others can see it: watch closely! Decoys muddy the waters.',
  'ex.e19.d': 'Each Citizen gets a mini-role with a one-time power: Sentinel, Nurse, Scout, Archivist, Messenger, Lucky charm, Twins, Hermit, Confidant, Geneticist.\n• Not strong alone, but precious in discussion.',
  'ex.game.d': '{n} players · {m} rounds. Roles in play:',
})
Object.assign(DICT.fr, { 'end.neutrals': 'Rôles neutres (en solo)', 'end.goalOk': 'objectif réussi (+1)', 'end.goalKo': 'objectif raté' })
Object.assign(DICT.en, { 'end.neutrals': 'Neutral roles (solo)', 'end.goalOk': 'goal achieved (+1)', 'end.goalKo': 'goal missed' })

Object.assign(DICT.fr, { 'fx.dead': 'Tu es mort', 'fx.byShot': 'Abattu(e) par balle', 'fx.byVirus': 'Mort(e) du virus' })
Object.assign(DICT.en, { 'fx.dead': 'You are dead', 'fx.byShot': 'Shot', 'fx.byVirus': 'Died of the virus' })
Object.assign(DICT.fr, { 'set.none': 'aucun', 'set.fun': 'Votes et ambiance' })
Object.assign(DICT.en, { 'set.none': 'none', 'set.fun': 'Votes and atmosphere' })
GLOSSARY.push([null, 'temps mort', 'break'], [null, 'récap', 'recap'], [null, 'chronologie', 'timeline'], [null, 'quarantaine', 'quarantine'],
  [null, 'revendication / revendiquer', 'claim / to claim'], [null, 'brouillage / brouiller', 'scramble / to scramble'], [null, 'filature', 'tail'],
  [null, 'dernier souffle', 'last words'], [null, 'suspicion / soupçonner', 'suspicion / to suspect'], [null, 'se porter garant', 'to vouch for'],
  [null, 'fantôme', 'ghost'], [null, 'événement', 'event'], [null, 'panne de courant', 'power cut'], [null, 'couvre-feu', 'curfew'], [null, 'fuite', 'leak'])
Object.assign(DICT.fr, { 'news.cat.new': 'Nouveau', 'news.cat.changed': 'Changé', 'news.cat.fixed': 'Corrigé' })
Object.assign(DICT.en, { 'news.cat.new': 'New', 'news.cat.changed': 'Changed', 'news.cat.fixed': 'Fixed' })
Object.assign(DICT.fr, { 'err.tooMany': 'Trop de tentatives en peu de temps. Réessaie dans quelques minutes.', 'adm.setupKey': 'Clé d’installation manquante ou incorrecte (variable ADMIN_SETUP_KEY dans Netlify).' })
Object.assign(DICT.en, { 'err.tooMany': 'Too many attempts in a short time. Try again in a few minutes.', 'adm.setupKey': 'Missing or wrong setup key (ADMIN_SETUP_KEY variable in Netlify).' })
Object.assign(DICT.fr, { 'privacy.link': 'Confidentialité' })
Object.assign(DICT.en, { 'privacy.link': 'Privacy' })

// ---------- Salon prêt, formules, révélation, spectateur, fin de partie, tutoriel ----------
Object.assign(DICT.fr, {
  'lobby.readyN': '{k}/{n} prêts', 'lobby.setReady': 'Je suis prêt', 'lobby.imReady': 'Prêt ✓ (toucher pour annuler)',
  'lobby.readyYes': 'prêt', 'lobby.readyNo': 'pas encore prêt', 'btn.startReady': 'Tout le monde est prêt : lancer !',
  'preset.title': 'Formule de partie', 'preset.decouverte': 'Découverte', 'preset.decouverte.d': 'Première partie : simple, sans missions, manches courtes, les morts voient tout.',
  'preset.classique': 'Classique', 'preset.classique.d': 'Les réglages recommandés, avec missions et prise de contact.',
  'preset.chaos': 'Chaos', 'preset.chaos.d': 'Toutes les options : événements, quarantaine, fantômes, Enquêteur renforcé.',
  'preset.active': 'Formule « {p} » appliquée. Tu peux encore changer chaque réglage ci-dessous.', 'preset.custom': 'Réglages personnalisés.',
  'opt.deadSee': 'Les morts voient tout', 'opt.deadSee.short': 'Spectateurs', 'opt.deadSee.d': 'Un joueur mort voit tous les rôles et les infectés en direct (les paris des morts sont alors désactivés). À activer seulement si la table respecte « les morts ne parlent plus ».',
  'rv.kicker': 'Dossier n°{n} · confidentiel', 'rv.title': 'Ton rôle', 'rv.hold': 'Maintiens appuyé pour voir ton rôle', 'rv.hide': 'Cache ton écran des autres joueurs',
  'rv.first': 'Regarde d’abord ton rôle', 'rv.go': 'C’est compris, on joue !',
  'sp.title': 'Vue spectateur', 'sp.secret': 'ne dis rien !', 'sp.d': 'Tu es mort : tu vois maintenant tous les rôles et qui est infecté. Garde tout ça pour toi jusqu’à la fin.', 'sp.inf': 'infecté',
  'rp.title': 'Replay du virus', 'rp.d': 'Le cercle à la fin de chaque manche : en vert les infectés, avec les morts au fil de la partie.', 'rp.inf': '{n} infecté(s)', 'rp.dead': '{n} mort(s)',
  'rp.round': 'Fin de la manche {n}', 'rp.play': '▶ Lecture', 'rp.pause': '❚❚ Pause',
  'st.title': 'La partie en chiffres', 'st.survivors': 'Survivants', 'st.byShot': 'Morts par balle', 'st.byVirus': 'Morts du virus', 'st.topKiller': 'Meilleure gâchette',
  'st.kills': '{n} tir(s) mortel(s)', 'st.lastDead': 'A tenu le plus longtemps', 'st.atRound': 'mort à la manche {n}', 'st.shots': 'Qui a tiré sur qui', 'st.shotLine': '{by} a abattu {target}',
  'how.cure': 'Les chercheurs ont trouvé le remède à la manche {n}.', 'how.stopped': 'L’hôte a arrêté la partie à la manche {n}.', 'how.allTerroDead': 'Tous les terroristes sont morts.',
  'how.lastTerroShot': 'Le dernier terroriste, {target}, a été abattu par {by} à la manche {n}.', 'how.lastTerroVirus': 'Le dernier terroriste, {target}, est mort du virus à la manche {n}.',
  'how.onlyTerro': 'À la manche {r}, il ne restait plus que les terroristes et leurs alliés ({n} en vie).', 'how.other': '',
  'end.ptsLegend': 'Sous chaque score : d’où viennent les points.',
  'pt.camp.short': 'camp +1', 'pt.enq.short': 'objectif +1', 'pt.fan.short': 'objectif +1', 'pt.surv.short': 'survie +1', 'pt.betCamp.short': 'pari camp +1', 'pt.betTerro.short': 'pari terro +1', 'pt.betAnti.short': 'pari anticorps +1',
  'err.tutoOnly': 'Ce pouvoir n’est pas utilisé dans le tutoriel.',
  'tu.start': '▶ S’entraîner avec le tutoriel (5 min)', 'tu.title': 'Tutoriel', 'tu.you': 'Toi', 'tu.quit': 'Quitter',
  'tu.wait': 'À toi de jouer…',
  'tu.circle': 'Bienvenue dans une partie d’entraînement, avec 7 faux joueurs (rien n’est enregistré). En haut, le cercle : chaque joueur a un numéro. Tu es le n°1 ; tes voisins sont le n°8 et le n°2. Le virus passe de voisin en voisin.',
  'tu.power': 'Tu es Journaliste. Dans « Mes actions », touche « Enquêter » et choisis un joueur : tu découvriras son rôle.',
  'tu.secret': 'Le résultat est dans « Mes infos secrètes », juste sous tes actions. Personne d’autre ne le voit. En vrai, tu peux dire la vérité à la table… ou bluffer.',
  'tu.suspect': 'En bas de tes actions, désigne ton suspect. Le récap de fin de manche dira qui est le plus soupçonné, sans dire qui a voté.',
  'tu.shot': 'Pan ! Un terroriste a tiré. Tout le monde voit le coup de feu ; quelques secondes plus tard, la victime tombe et son rôle est révélé. Attends, puis touche « Suivant ».',
  'tu.endRound': 'Une manche se termine quand le chrono arrive à 0. Ici, on accélère : termine la manche.',
  'tu.recap': 'Temps mort ! Le récap montre les morts, l’évolution du virus et la chronologie. Le terroriste avait lancé le virus sur le n°2 : il a aussitôt contaminé ses voisins… dont toi.',
  'tu.btn.endRound': 'Finir la manche', 'tu.btn.next': 'Suivant', 'tu.btn.convince': 'Convaincre l’Enquêteur', 'tu.btn.again': 'Recommencer', 'tu.btn.play': 'Jouer une vraie partie',
  'tu.test': 'Manche {n}. Es-tu infecté ? Utilise ton test d’infection (une seule fois dans la partie).',
  'tu.find': 'Tu es infecté : il faut vite trouver le terroriste. Enquête sur le n°3, Max, qui a l’air nerveux…',
  'tu.convince': 'Max est terroriste ! En vrai, tu le dirais à la table pour convaincre l’Enquêteur (Yanis, n°5) de lui tirer dessus. Fais-le ici :',
  'tu.end': 'Bravo, les civils gagnent ! Voici l’écran de fin : pourquoi on a gagné, les points de chacun, les chiffres de la partie et le replay du virus. Tu es prêt pour une vraie partie.',
})
Object.assign(DICT.en, {
  'lobby.readyN': '{k}/{n} ready', 'lobby.setReady': 'I’m ready', 'lobby.imReady': 'Ready ✓ (tap to cancel)',
  'lobby.readyYes': 'ready', 'lobby.readyNo': 'not ready yet', 'btn.startReady': 'Everyone is ready: start!',
  'preset.title': 'Game formula', 'preset.decouverte': 'Discovery', 'preset.decouverte.d': 'First game: simple, no missions, short rounds, the dead see everything.',
  'preset.classique': 'Classic', 'preset.classique.d': 'The recommended settings, with missions and contact.',
  'preset.chaos': 'Chaos', 'preset.chaos.d': 'Every option: events, quarantine, ghosts, stronger Investigator.',
  'preset.active': '“{p}” formula applied. You can still change each setting below.', 'preset.custom': 'Custom settings.',
  'opt.deadSee': 'The dead see everything', 'opt.deadSee.short': 'Spectators', 'opt.deadSee.d': 'A dead player sees every role and who is infected, live (bets of the dead are then off). Only turn it on if the table respects “the dead don’t talk”.',
  'rv.kicker': 'File #{n} · classified', 'rv.title': 'Your role', 'rv.hold': 'Press and hold to see your role', 'rv.hide': 'Hide your screen from other players',
  'rv.first': 'Look at your role first', 'rv.go': 'Got it, let’s play!',
  'sp.title': 'Spectator view', 'sp.secret': 'say nothing!', 'sp.d': 'You are dead: you now see every role and who is infected. Keep it to yourself until the end.', 'sp.inf': 'infected',
  'rp.title': 'Virus replay', 'rp.d': 'The circle at the end of each round: infected players in green, and the dead as the game goes.', 'rp.inf': '{n} infected', 'rp.dead': '{n} dead',
  'rp.round': 'End of round {n}', 'rp.play': '▶ Play', 'rp.pause': '❚❚ Pause',
  'st.title': 'The game in numbers', 'st.survivors': 'Survivors', 'st.byShot': 'Shot', 'st.byVirus': 'Virus deaths', 'st.topKiller': 'Top gun',
  'st.kills': '{n} fatal shot(s)', 'st.lastDead': 'Lasted the longest', 'st.atRound': 'died in round {n}', 'st.shots': 'Who shot whom', 'st.shotLine': '{by} shot {target}',
  'how.cure': 'The researchers found the cure in round {n}.', 'how.stopped': 'The host stopped the game in round {n}.', 'how.allTerroDead': 'All terrorists are dead.',
  'how.lastTerroShot': 'The last terrorist, {target}, was shot by {by} in round {n}.', 'how.lastTerroVirus': 'The last terrorist, {target}, died of the virus in round {n}.',
  'how.onlyTerro': 'In round {r}, only the terrorists and their allies were left ({n} alive).', 'how.other': '',
  'end.ptsLegend': 'Under each score: where the points come from.',
  'pt.camp.short': 'side +1', 'pt.enq.short': 'goal +1', 'pt.fan.short': 'goal +1', 'pt.surv.short': 'survival +1', 'pt.betCamp.short': 'side bet +1', 'pt.betTerro.short': 'terrorist bet +1', 'pt.betAnti.short': 'antibody bet +1',
  'err.tutoOnly': 'This power is not used in the tutorial.',
  'tu.start': '▶ Practice with the tutorial (5 min)', 'tu.title': 'Tutorial', 'tu.you': 'You', 'tu.quit': 'Quit',
  'tu.wait': 'Your turn…',
  'tu.circle': 'Welcome to a practice game with 7 fake players (nothing is saved). At the top, the circle: each player has a number. You are #1; your neighbours are #8 and #2. The virus spreads from neighbour to neighbour.',
  'tu.power': 'You are the Journalist. In “My actions”, tap “Investigate” and pick a player: you’ll discover their role.',
  'tu.secret': 'The result is in “My secret info”, just below your actions. Nobody else sees it. In a real game, you can tell the table the truth… or bluff.',
  'tu.suspect': 'At the bottom of your actions, pick your suspect. The end-of-round recap will show who is most suspected, not who voted.',
  'tu.shot': 'Bang! A terrorist fired. Everyone sees the gunshot; a few seconds later the victim falls and their role is revealed. Wait, then tap “Next”.',
  'tu.endRound': 'A round ends when the timer hits 0. Here we speed up: end the round.',
  'tu.recap': 'Break! The recap shows the dead, the virus progress and the timeline. The terrorist had launched the virus on #2: it immediately infected their neighbours… including you.',
  'tu.btn.endRound': 'End the round', 'tu.btn.next': 'Next', 'tu.btn.convince': 'Convince the Investigator', 'tu.btn.again': 'Start again', 'tu.btn.play': 'Play a real game',
  'tu.test': 'Round {n}. Are you infected? Use your infection test (once per game).',
  'tu.find': 'You are infected: find the terrorist fast. Investigate #3, Max, who looks nervous…',
  'tu.convince': 'Max is a terrorist! In a real game you’d tell the table to convince the Investigator (Yanis, #5) to shoot him. Do it here:',
  'tu.end': 'Well done, the civilians win! This is the end screen: why we won, everyone’s points, the game in numbers and the virus replay. You’re ready for a real game.',
})
Object.assign(DICT.fr, { 'err.betsSpect': 'Pas de pari quand les morts voient tout.' })
Object.assign(DICT.en, { 'err.betsSpect': 'No bets when the dead see everything.' })
Object.assign(DICT.fr, { 'lv.9.spect': 'Les morts voient tout (option) : un joueur mort voit tous les rôles et les infectés en direct. Il ne doit rien dire ni faire de signe. Les paris des morts sont alors désactivés.' })
Object.assign(DICT.en, { 'lv.9.spect': 'The dead see everything (option): a dead player sees every role and who is infected, live. They must say nothing and make no signs. Bets of the dead are then off.' })
Object.assign(DICT.fr, { 'rc.open': 'Voir le récap', 'rc.ok': 'OK', 'end.seeResult': 'Revoir l’annonce', 'end.seeDetails': 'Voir les détails', 'end.you': 'Toi', 'end.youWon': 'Ton camp a gagné.', 'end.youLost': 'Ton camp a perdu.', 'end.youSolo': 'Tu jouais en solo.', 'end.yourTotal': '{n} point(s)' })
Object.assign(DICT.en, { 'rc.open': 'See the recap', 'rc.ok': 'OK', 'end.seeResult': 'See the announcement', 'end.seeDetails': 'See the details', 'end.you': 'You', 'end.youWon': 'Your side won.', 'end.youLost': 'Your side lost.', 'end.youSolo': 'You played solo.', 'end.yourTotal': '{n} point(s)' })
Object.assign(DICT.fr, {
  'ex.e1.d': 'Des terroristes cachés parmi vous veulent contaminer tout le monde. Les civils doivent les démasquer ou fabriquer un remède.\n• De 6 à 16 joueurs, les rôles s’adaptent au nombre.\n• Pas de vote d’élimination : on meurt seulement par balle ou par le virus.',
  'ex.e16.d': 'Rôle révélé à tous (jamais l’anticorps). Un mort se tait jusqu’à la fin.\n• Options selon la partie : un dernier souffle de 3 mots, le vote des fantômes, les paris des morts, ou le mode spectateur (le mort voit tous les rôles).',
  'ex.e20.d': 'Plus vous êtes nombreux, plus il y a de rôles spéciaux :\n• Médecin (vaccine) dès 10 joueurs.\n• Garde du corps (protège des tirs) dès 13 joueurs.\n• Témoin (découvre un tireur) dès 14 joueurs.\n• Complice (aide les terroristes sans les connaître au départ, peut brouiller une info) dès 15 joueurs.',
})
Object.assign(DICT.en, {
  'ex.e1.d': 'Terrorists hidden among you want to infect everyone. The civilians must unmask them or make a cure.\n• From 6 to 16 players, roles adapt to the number.\n• No elimination vote: you only die from a bullet or the virus.',
  'ex.e16.d': 'Role revealed to all (never the antibody). A dead player stays silent until the end.\n• Options depending on the game: 3-word last words, the ghost vote, bets of the dead, or spectator mode (the dead see every role).',
  'ex.e20.d': 'The more of you there are, the more special roles:\n• Doctor (vaccinates) from 10 players.\n• Bodyguard (protects from shots) from 13 players.\n• Witness (finds a shooter) from 14 players.\n• Accomplice (helps the terrorists without knowing them at first, can scramble info) from 15 players.',
})
GLOSSARY.push([null, 'spectateur', 'spectator'], [null, 'prêt(e)', 'ready'], [null, 'formule de partie', 'game formula'], [null, 'dossier confidentiel', 'classified file'], [null, 'tutoriel', 'tutorial'])
Object.assign(DICT.fr, { 'lv.2.5': 'Dans le salon, l’hôte peut choisir une formule qui règle tout d’un coup : Découverte (simple, pour apprendre), Classique (recommandée) ou Chaos (toutes les options). Il peut ensuite tout ajuster. Chacun appuie sur « Je suis prêt » avant le lancement. Pour apprendre seul, un tutoriel est accessible depuis l’accueil.' })
Object.assign(DICT.en, { 'lv.2.5': 'In the lobby, the host can pick a formula that sets everything at once: Discovery (simple, to learn), Classic (recommended) or Chaos (every option). Everything can then be adjusted. Everyone taps “I’m ready” before the start. To learn alone, a tutorial is available from the home screen.' })
Object.assign(DICT.fr, {
  'ex.e1.d': 'Des terroristes cachés parmi vous veulent contaminer tout le monde. Les civils doivent les démasquer ou fabriquer un remède.\n• De 6 à 16 joueurs, les rôles s’adaptent au nombre.\n• Pas de vote d’élimination : on meurt seulement par balle ou par le virus.\n• Première fois ? Le tutoriel de l’accueil fait jouer une partie d’entraînement.',
  'ex.e22.d': 'Entre deux manches : temps mort. Personne ne peut agir, le récap s’ouvre en popup sur chaque téléphone (on peut le rouvrir).\n• Les morts (balle ou virus) et leur rôle.\n• Infectés pendant la manche, nouveaux infectés, infectés pour la suivante.\n• L’avancée du remède et la chronologie de la manche (les actions secrètes sans nom, à la minute près).',
})
Object.assign(DICT.en, {
  'ex.e1.d': 'Terrorists hidden among you want to infect everyone. The civilians must unmask them or make a cure.\n• From 6 to 16 players, roles adapt to the number.\n• No elimination vote: you only die from a bullet or the virus.\n• First time? The tutorial on the home screen runs a practice game.',
  'ex.e22.d': 'Between two rounds: break. Nobody can act, the recap opens as a popup on every phone (it can be reopened).\n• Deaths (shot or virus) and their role.\n• Infected during the round, newly infected, infected for the next one.\n• Cure progress and the round timeline (secret actions without names, to the minute).',
})
Object.assign(DICT.fr, {
  'pv.back': 'Retour au jeu',
  'pv.lead': 'Patient Zero est un jeu gratuit, fait par des fans, sans publicité et sans traceur publicitaire. Voici ce qui est enregistré et pourquoi.',
  'pv.h1': 'Ce qui est enregistré',
  'pv.l1b': 'Ton pseudo :', 'pv.l1': 'choisi librement, pas besoin de donner ton vrai nom.',
  'pv.l2b': 'Avec un compte :', 'pv.l2': 'ton code secret (jamais stocké en clair, seulement une empreinte chiffrée), tes points, tes statistiques et l’historique de tes parties.',
  'pv.l3b': 'En invité :', 'pv.l3': 'tes points et ton historique en attente, pour les garder si tu crées un compte.',
  'pv.l4b': 'Pendant une partie :', 'pv.l4': 'les rôles, les actions et les messages, nécessaires pour jouer.',
  'pv.l5b': 'Si tu contactes l’admin :', 'pv.l5': 'ton message et, si tu le donnes, ton pseudo Discord pour qu’on te réponde.',
  'pv.l6b': 'Sécurité :', 'pv.l6': 'une empreinte de ton adresse IP (pas l’adresse elle-même) pour limiter les abus, remplacée au fil du temps.',
  'pv.p1': 'Sur ton téléphone, le site garde quelques réglages (langue, session, préférences) dans le navigateur. Aucun cookie publicitaire.',
  'pv.h2': 'Qui peut voir quoi',
  'pv.l7b': 'Le classement', 'pv.l7': 'est public : pseudo, points, parties jouées et victoires des comptes.',
  'pv.l8b': 'Ton rôle et tes infos secrètes', 'pv.l8': 'ne sont visibles que par toi pendant la partie, et révélés à tous à la fin.',
  'pv.l9b': 'Les messages à l’admin', 'pv.l9': 'ne sont lus que par l’admin.',
  'pv.h3': 'Où et combien de temps',
  'pv.p3': 'Les données sont hébergées chez Google Firebase (base de données, en Europe) et Netlify (site). Les comptes et leur historique restent tant que le compte existe. Les parties et les données d’invités peuvent être supprimées à tout moment lors du nettoyage.',
  'pv.h4': 'Supprimer tes données',
  'pv.p4': 'Demande la suppression de ton compte, de ton historique ou de tes messages à tout moment avec « Contacter l’admin » en bas de l’accueil. La suppression est rapide et définitive.',
})
Object.assign(DICT.en, {
  'pv.back': 'Back to the game',
  'pv.lead': 'Patient Zero is a free, fan-made game, with no ads and no ad trackers. Here is what is stored and why.',
  'pv.h1': 'What is stored',
  'pv.l1b': 'Your nickname:', 'pv.l1': 'freely chosen, no need to give your real name.',
  'pv.l2b': 'With an account:', 'pv.l2': 'your secret code (never stored in plain text, only an encrypted fingerprint), your points, your stats and your game history.',
  'pv.l3b': 'As a guest:', 'pv.l3': 'your points and history on hold, so you can keep them if you create an account.',
  'pv.l4b': 'During a game:', 'pv.l4': 'roles, actions and messages, needed to play.',
  'pv.l5b': 'If you contact the admin:', 'pv.l5': 'your message and, if you give it, your Discord name so we can reply.',
  'pv.l6b': 'Security:', 'pv.l6': 'a fingerprint of your IP address (not the address itself) to limit abuse, replaced over time.',
  'pv.p1': 'On your phone, the site keeps a few settings (language, session, preferences) in the browser. No ad cookies.',
  'pv.h2': 'Who can see what',
  'pv.l7b': 'The leaderboard', 'pv.l7': 'is public: nickname, points, games played and wins of accounts.',
  'pv.l8b': 'Your role and secret info', 'pv.l8': 'are only visible to you during the game, and revealed to all at the end.',
  'pv.l9b': 'Messages to the admin', 'pv.l9': 'are only read by the admin.',
  'pv.h3': 'Where and how long',
  'pv.p3': 'Data is hosted by Google Firebase (database, in Europe) and Netlify (website). Accounts and their history stay as long as the account exists. Games and guest data can be deleted at any time during cleanup.',
  'pv.h4': 'Delete your data',
  'pv.p4': 'Ask for your account, history or messages to be deleted at any time with “Contact the admin” at the bottom of the home screen. Deletion is quick and permanent.',
})
Object.assign(DICT.fr, { 'lv.toc': 'Sommaire' })
Object.assign(DICT.en, { 'lv.toc': 'Contents' })
Object.assign(DICT.fr, { 'rules.from': 'À partir de {n} joueurs', 'rules.always': 'Dans toutes les parties', 'rules.inThis': '{n} dans cette partie', 'rules.knows': 'Alliés', 'lv.rolesHint': 'Certains rôles n’apparaissent que dans les grandes parties : c’est indiqué en jaune sous le nom du rôle.' })
Object.assign(DICT.en, { 'rules.from': 'From {n} players', 'rules.always': 'In every game', 'rules.inThis': '{n} in this game', 'rules.knows': 'Allies', 'lv.rolesHint': 'Some roles only appear in big games: it is shown in yellow under the role name.' })
Object.assign(DICT.fr, {
  'tu.shot': 'Pan ! Un terroriste a tiré. Tout le monde voit le coup de feu ; quelques secondes plus tard, la victime tombe et son rôle est révélé. Attends, puis touche « Suivant ».',
  'tu.shotAfter': 'La victime, Inès, était Fanatique : elle voulait justement mourir, donc elle marque son point en solo. Mais la partie continue ! Les neutres ne font pas partie d’un camp : seuls les terroristes (tous morts) ou le remède terminent la partie.',
  'lv.1.5': 'Les Neutres jouent en solo : ils ne gagnent avec aucun camp. Chacun marque son point s’il réussit son objectif personnel, quel que soit le camp gagnant. La mort d’un neutre ne termine jamais la partie.',
})
Object.assign(DICT.en, {
  'tu.shotAfter': 'The victim, Inès, was the Fanatic: she actually wanted to die, so she scores her point solo. But the game goes on! Neutrals are in no camp: only the terrorists (all dead) or the cure end the game.',
  'lv.1.5': 'Neutrals play solo: they win with no camp. Each scores their point if they complete their own goal, whichever camp wins. A neutral’s death never ends the game.',
})
Object.assign(DICT.fr, {
  'r.stalemate': 'Plus personne ne peut faire avancer la partie.', 'r.allDead': 'Tout le monde est mort.',
  'how.stalemate': 'À la fin de la manche {n}, plus aucune balle, plus de virus actif et plus de remède possible : la partie s’arrête sur une égalité.',
  'how.allDead': 'À la manche {n}, il ne reste plus personne en vie.',
  'lv.1.7': 'Si plus personne ne peut tuer ni guérir (balles et virus utilisés, aucun infecté, remède impossible, plus d’Enquêteur), la partie s’arrête sur une égalité. Même chose si tout le monde meurt.',
})
Object.assign(DICT.en, {
  'r.stalemate': 'Nobody can move the game forward anymore.', 'r.allDead': 'Everyone is dead.',
  'how.stalemate': 'At the end of round {n}, no bullets, no active virus and no possible cure left: the game ends in a draw.',
  'how.allDead': 'In round {n}, nobody is left alive.',
  'lv.1.7': 'If nobody can kill or heal anymore (bullets and virus used, nobody infected, cure impossible, no Investigator left), the game ends in a draw. Same if everyone dies.',
})
Object.assign(DICT.fr, {
  'err.tutoMax': 'Dans ce tutoriel, enquête sur Max (n°3).',
  'tu.secretFan': 'Inès apparaît comme terroriste… mais attention : le Fanatique apparaît comme terroriste au Journaliste. Tu verras bientôt la vérité.',
  'tu.secretMax': 'Bien vu : Max est terroriste ! Garde l’info pour le bon moment, tu vas en avoir besoin.',
  'tu.find': 'Tu es infecté : si la partie dure encore, tu mourras à la fin de la manche 3. Il faut vite éliminer le terroriste. Enquête sur le n°3, Max, qui a l’air nerveux…',
  'tu.findKnown': 'Tu es infecté : si la partie dure encore, tu mourras à la fin de la manche 3. Heureusement, tu sais déjà que Max est terroriste. Touche « Suivant ».',
  'tu.convince': 'Max est terroriste ! Tu ne peux pas tirer, mais l’Enquêteur (Yanis, n°5) le peut. En vrai, tu le convaincrais à la table. Fais-le ici :',
  'tu.end': 'Bravo, les civils gagnent ! Max était le seul terroriste. Voici l’écran de fin : pourquoi on a gagné, les points de chacun (Inès, Fanatique, et Yanis, Enquêteur, marquent aussi en solo), les chiffres de la partie et le replay du virus.',
})
Object.assign(DICT.en, {
  'err.tutoMax': 'In this tutorial, investigate Max (#3).',
  'tu.secretFan': 'Inès shows up as a terrorist… but careful: the Fanatic shows up as a terrorist to the Journalist. You will soon see the truth.',
  'tu.secretMax': 'Well spotted: Max is a terrorist! Keep it for the right moment, you will need it.',
  'tu.find': 'You are infected: if the game goes on, you will die at the end of round 3. You must eliminate the terrorist fast. Investigate #3, Max, who looks nervous…',
  'tu.findKnown': 'You are infected: if the game goes on, you will die at the end of round 3. Luckily, you already know Max is a terrorist. Tap “Next”.',
  'tu.convince': 'Max is a terrorist! You can’t shoot, but the Investigator (Yanis, #5) can. In a real game you’d convince him at the table. Do it here:',
  'tu.end': 'Well done, the civilians win! Max was the only terrorist. Here is the end screen: why you won, everyone’s points (Inès, Fanatic, and Yanis, Investigator, also score solo), the game stats and the virus replay.',
})
Object.assign(DICT.fr, {
  'end.youDraw': 'Égalité : aucun camp ne gagne.',
  'end.round': 'Partie terminée à la manche {n}',
  'st.lastDead': 'Dernier tombé',
  'a.shootT': 'Tirer (1 balle)',
  'rules.flow.2': 'La partie se joue en manches chronométrées. Les tirs partent tout de suite (l’impact arrive après quelques secondes) et les enquêtes donnent leur résultat aussitôt. Le virus, l’antidote et la recherche s’appliquent à la fin de la manche.',
  'lv.3.3': 'Les tirs partent tout de suite (l’impact arrive après le délai des tirs) et les pouvoirs d’information (enquête, test, petits rôles…) donnent leur résultat aussitôt. Le virus, l’antidote et la recherche s’appliquent à la fin de la manche.',
  'ex.e4.d': 'Pendant le chrono : on circule, on discute, on accuse, on agit en secret.\n• Tirs : l’impact arrive quelques secondes après. Infos (enquête, test…) : résultat aussitôt.\n• Virus, antidote, recherche : appliqués à la fin de la manche.\n• Selon les réglages, les pouvoirs s’ouvrent après quelques secondes et il faut attendre entre deux actions.',
  'when.enqueteur': 'Tir : 1 par manche, l’impact arrive après le délai des tirs.',
})
Object.assign(DICT.en, {
  'end.youDraw': 'Draw: no side wins.',
  'end.round': 'Game ended in round {n}',
  'st.lastDead': 'Last to fall',
  'a.shootT': 'Shoot (1 bullet)',
  'rules.flow.2': 'The game is played in timed rounds. Shots go off at once (the impact lands a few seconds later) and investigations give their result immediately. Virus, antidote and research apply at the end of the round.',
  'lv.3.3': 'Shots go off at once (the impact lands after the shot delay) and information powers (investigation, test, mini-roles…) give their result immediately. The virus, the antidote and the research apply at the end of the round.',
  'ex.e4.d': 'While the timer runs: walk around, talk, accuse, act in secret.\n• Shots: the impact lands a few seconds later. Info (investigation, test…): result at once.\n• Virus, antidote, research: applied at the end of the round.\n• Depending on settings, powers open after a few seconds and you must wait between two actions.',
  'when.enqueteur': 'Shot: 1 per round, the impact lands after the shot delay.',
})
Object.assign(DICT.fr, { 'when.terroriste': 'Tir : l’impact arrive après le délai des tirs. Virus et antidote : appliqués à la fin de la manche.' })
Object.assign(DICT.en, { 'when.terroriste': 'Shot: the impact lands after the shot delay. Virus and antidote: applied at the end of the round.' })
Object.assign(DICT.fr, {
  'set.kmGame': 'Celles de la partie', 'set.kmPool': 'Toutes les possibles',
  'set.kmGame.d': 'On voit exactement les gestes utilisés dans cette partie.',
  'set.kmPool.d': 'On voit tous les gestes et lieux possibles : seulement une partie est vraiment en jeu.',
  'km.titlePool': 'Missions possibles', 'km.spots': 'Lieux possibles :',
  'km.dPool': 'Tous les gestes possibles. Seulement certains sont vraiment en jeu dans cette partie : à toi de deviner lesquels. On ne sait pas qui a lequel.',
  'lv.3.known': 'Avec l’option « Missions connues », tout le monde voit soit la liste exacte des gestes de la partie, soit tous les gestes possibles (seulement une partie est en jeu), selon le réglage. On ne sait jamais qui a lequel.',
})
Object.assign(DICT.en, {
  'set.kmGame': 'Those in this game', 'set.kmPool': 'All possible ones',
  'set.kmGame.d': 'Everyone sees exactly the gestures used in this game.',
  'set.kmPool.d': 'Everyone sees every possible gesture and place: only some are really in play.',
  'km.titlePool': 'Possible missions', 'km.spots': 'Possible places:',
  'km.dPool': 'Every possible gesture. Only some are really in play in this game: guess which ones. Nobody knows who has which.',
  'lv.3.known': 'With the “Known missions” option, everyone sees either the exact list of gestures in this game, or every possible gesture (only some are in play), depending on the setting. Nobody ever knows who has which.',
})
Object.assign(DICT.fr, { 'sheet.expandAll': 'Tout déplier', 'sheet.collapseAll': 'Tout replier' })
Object.assign(DICT.en, { 'sheet.expandAll': 'Expand all', 'sheet.collapseAll': 'Collapse all' })
