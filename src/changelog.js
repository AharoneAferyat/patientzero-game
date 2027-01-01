// Notes de mise à jour affichées sur le site (bouton « Nouveautés » en bas de page).
// On n'ajoute ici que les mises à jour validées par l'organisateur.
// Grosse mise à jour = nouvelle version entière (3, 4…), demander d'abord.
// Petites modifs ensuite = sous-version (2.1, 2.2…) avec la date de la dernière modif, sans date dans les lignes.
// Seulement ce qui change pour les joueurs, rangé par catégorie.
// Format : { v, date: 'AAAA-MM-JJ', fr: { new: [], changed: [], fixed: [] }, en: { … } } — la plus récente en premier.
export const CHANGELOG = [
  {
    v: '2.1',
    date: '2027-01-01',
    fr: {
      new: [
        'Admin : « Parties jouées » pour revoir chaque partie en détail (rôles, actions de chacun minute par minute, actions refusées, infos secrètes, replay du virus, écran de chaque joueur).',
        'Admin : la démo est maintenant une vraie partie avec de faux joueurs, avec le même salon, les mêmes réglages et les mêmes écrans.',
        'Un tutoriel interactif pour apprendre à jouer en 5 minutes, avec de faux joueurs.',
        'Trois formules de partie en un clic (Découverte, Classique, Chaos).',
        'Un bouton « Je suis prêt » dans le salon.',
        'Le rôle se découvre en maintenant le doigt sur un dossier confidentiel.',
        'Un écran de fin plus complet (pourquoi on a gagné, détail des points, chiffres de la partie, replay du virus).',
        'Option « Les morts voient tout » (mode spectateur).',
      ],
      changed: [
        'Nouveau style « laboratoire » : fond bleu nuit, rouge réservé au danger, cadres façon écrans de contrôle.',
        'Le récap de manche et le résultat de la partie s’ouvrent en popup, au lieu de prendre tout le haut de l’écran.',
        'La page Confidentialité s’ouvre en popup dans la langue choisie, et on revient au jeu d’un clic.',
        '« Rôles de la partie » plus lisible : chaque rôle et chaque petit rôle a sa propre case, et les rôles se replient (bouton « Tout déplier »).',
        'Missions connues : l’hôte choisit d’afficher les missions de la partie, ou toutes les missions possibles (seulement une partie est en jeu).',
        'Règles plus lisibles : grands boutons dans le sommaire, et chaque rôle indique clairement s’il est dans toutes les parties ou à partir de combien de joueurs.',
      ],
      fixed: [
        'Page Confidentialité et protection contre le spam.',
        'Plus de signe ou de mot seul en bout de ligne (« ! », « ? », numéros).',
        'Tutoriel plus logique : il s’adapte à la personne sur qui tu enquêtes, et explique pourquoi la mort du Fanatique ne termine pas la partie.',
        'Une partie bloquée (plus de balle, plus de virus, plus de remède possible) se termine maintenant sur une égalité, au lieu de durer à l’infini.',
        'Si tout le monde meurt en même temps, c’est une égalité (et plus une victoire des civils).',
        'Écran de fin : en cas d’égalité, on n’affiche plus « Ton camp a perdu ».',
        'Les tirs sont décrits correctement partout : l’impact arrive quelques secondes après.',
      ],
    },
    en: {
      new: [
        'Admin: “Played games” to review each game in detail (roles, everyone’s actions minute by minute, refused actions, secret info, virus replay, each player’s screen).',
        'Admin: the demo is now a real game with fake players, with the same lobby, settings and screens.',
        'An interactive tutorial to learn the game in 5 minutes, with fake players.',
        'Three one-tap game formulas (Discovery, Classic, Chaos).',
        'An “I’m ready” button in the lobby.',
        'Your role is revealed by holding your finger on a classified file.',
        'A fuller end screen (why the game was won, points breakdown, game stats, virus replay).',
        '“The dead see everything” option (spectator mode).',
      ],
      changed: [
        'New “lab” look: midnight-blue background, red kept for danger, control-screen frames.',
        'The round recap and the game result open as a popup instead of taking the whole top of the screen.',
        'The Privacy page opens as a popup in your language, and one tap brings you back to the game.',
        'Clearer “Roles in this game”: each role and mini-role has its own box, and roles can be collapsed (“Expand all” button).',
        'Known missions: the host chooses to show the missions in this game, or every possible mission (only some are in play).',
        'Clearer rules: big buttons in the contents, and each role clearly shows whether it is in every game or from how many players.',
      ],
      fixed: [
        'Privacy page and spam protection.',
        'No more lone sign or word at the end of a line.',
        'More logical tutorial: it adapts to who you investigate, and explains why the Fanatic’s death does not end the game.',
        'A stuck game (no bullet, no virus, no possible cure left) now ends in a draw instead of lasting forever.',
        'If everyone dies at the same time, it is a draw (no longer a civilian win).',
        'End screen: on a draw, it no longer says “Your side lost”.',
        'Shots are described correctly everywhere: the impact lands a few seconds later.',
      ],
    },
  },
  {
    v: '2',
    date: '2026-12-31',
    fr: {
      new: [
        'Un temps mort entre les manches, avec le récap de la manche (morts, évolution du virus, remède, chronologie).',
        'Une annonce en grand sur tous les téléphones quand quelqu’un meurt ou qu’un message anonyme est envoyé.',
        'Des pouvoirs pour le Fanatique (Revendication), le Complice (Brouillage) et chaque petit rôle.',
        'Options Suspicion, Quarantaine, Événements aléatoires, Dernier souffle, Vote des fantômes et Missions connues.',
        'L’hôte peut reconnecter un invité en cours de partie avec un QR code.',
      ],
      changed: [
        'La personne choisie pour une recherche ne sait plus qui l’a lancée.',
        'Durée des manches au choix, avec des réglages recommandés selon le nombre de joueurs.',
        'L’hôte peut fermer les pouvoirs en début de manche, imposer une attente entre deux actions et décaler les notifications.',
        'Les missions peuvent être activées quelle que soit la durée des manches.',
        'On peut jouer sans compte en un clic.',
      ],
      fixed: [
        'Un invité qui quitte la page peut revenir dans le salon avec le même pseudo.',
        'Les messages du Messager passaient inaperçus.',
        'Le nombre d’infectés annoncé en fin de manche prêtait à confusion.',
      ],
    },
    en: {
      new: [
        'A break between rounds, with the round recap (deaths, virus progress, cure, timeline).',
        'A big announcement on every phone when someone dies or an anonymous message is sent.',
        'Powers for the Fanatic (Claim), the Accomplice (Scramble) and every mini-role.',
        'Suspicion, Quarantine, Random events, Last words, Ghost vote and Known missions options.',
        'The host can reconnect a guest during the game with a QR code.',
      ],
      changed: [
        'The person chosen for a research no longer knows who started it.',
        'Any round length, with recommended settings based on the number of players.',
        'The host can close powers at round start, require a wait between two actions and delay notifications.',
        'Missions can be turned on whatever the round length.',
        'You can play without an account in one tap.',
      ],
      fixed: [
        'A guest who leaves the page can come back to the lobby with the same nickname.',
        'The Messenger’s messages went unnoticed.',
        'The number of infected shown at the end of a round was confusing.',
      ],
    },
  },
]
