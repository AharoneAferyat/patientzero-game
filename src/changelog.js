// Notes de mise à jour affichées sur le site (bouton « Nouveautés » en bas de page).
// On n'ajoute ici que les mises à jour validées par l'organisateur.
// Une nouvelle version = demander d'abord. Les petites corrections des jours suivants
// vont dans la même version, sous forme de ligne « Correctif du … ».
// Seulement ce qui change pour les joueurs, rangé par catégorie.
// Format : { v, date: 'AAAA-MM-JJ', fr: { new: [], changed: [], fixed: [] }, en: { … } } — la plus récente en premier.
// Un correctif d'un autre jour : ajouter une ligne dans fixed en commençant par la date, ex. « 2 janvier : … ».
export const CHANGELOG = [
  {
    v: '2',
    date: '2026-12-31',
    fr: {
      new: [
        '1er janvier : un tutoriel interactif pour apprendre à jouer en 5 minutes, avec de faux joueurs.',
        '1er janvier : trois formules de partie en un clic (Découverte, Classique, Chaos).',
        '1er janvier : un bouton « Je suis prêt » dans le salon.',
        '1er janvier : le rôle se découvre en maintenant le doigt sur un dossier confidentiel.',
        '1er janvier : un écran de fin plus complet (pourquoi on a gagné, détail des points, chiffres de la partie, replay du virus).',
        '1er janvier : option « Les morts voient tout » (mode spectateur).',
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
        '1er janvier : le récap de manche et le résultat de la partie s’ouvrent en popup, au lieu de prendre tout le haut de l’écran.',
      ],
      fixed: [
        '1er janvier : page Confidentialité et protection contre le spam.',
        '1er janvier : plus de signe ou de mot seul en bout de ligne (« ! », « ? », numéros).',
        'Un invité qui quitte la page peut revenir dans le salon avec le même pseudo.',
        'Les messages du Messager passaient inaperçus.',
        'Le nombre d’infectés annoncé en fin de manche prêtait à confusion.',
      ],
    },
    en: {
      new: [
        'January 1: an interactive tutorial to learn the game in 5 minutes, with fake players.',
        'January 1: three one-tap game formulas (Discovery, Classic, Chaos).',
        'January 1: an “I’m ready” button in the lobby.',
        'January 1: your role is revealed by holding your finger on a classified file.',
        'January 1: a fuller end screen (why the game was won, points breakdown, game stats, virus replay).',
        'January 1: “The dead see everything” option (spectator mode).',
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
        'January 1: the round recap and the game result open as a popup instead of taking the whole top of the screen.',
      ],
      fixed: [
        'January 1: Privacy page and spam protection.',
        'January 1: no more lone sign or word at the end of a line.',
        'A guest who leaves the page can come back to the lobby with the same nickname.',
        'The Messenger’s messages went unnoticed.',
        'The number of infected shown at the end of a round was confusing.',
      ],
    },
  },
]
