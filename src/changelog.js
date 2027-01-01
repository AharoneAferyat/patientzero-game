// Notes de mise à jour affichées sur le site (bouton « Nouveautés » en bas de page).
// On n'ajoute ici que les mises à jour validées par l'organisateur.
// Une nouvelle version = demander d'abord. Les petites corrections des jours suivants
// vont dans la même version, sous forme de ligne « Correctif du … ».
// Seulement ce qui change pour les joueurs, classé en Nouveau / Changé / Corrigé.
// Format : { v: 'numéro', date: 'AAAA-MM-JJ', fr: ['…'], en: ['…'] } — la plus récente en premier.
export const CHANGELOG = [
  {
    v: '2',
    date: '2026-12-31',
    fr: [
      'Nouveau : un temps mort entre les manches, avec le récap de la manche (morts, évolution du virus, remède, chronologie).',
      'Nouveau : une annonce en grand sur tous les téléphones quand quelqu’un meurt ou qu’un message anonyme est envoyé.',
      'Nouveau : des pouvoirs pour le Fanatique (Revendication), le Complice (Brouillage) et chaque petit rôle.',
      'Nouveau : options Suspicion, Quarantaine, Événements aléatoires, Dernier souffle, Vote des fantômes et Missions connues.',
      'Nouveau : l’hôte peut reconnecter un invité en cours de partie avec un QR code.',
      'Changé : la personne choisie pour une recherche ne sait plus qui l’a lancée.',
      'Changé : durée des manches au choix, avec des réglages recommandés selon le nombre de joueurs.',
      'Changé : l’hôte peut fermer les pouvoirs en début de manche, imposer une attente entre deux actions et décaler les notifications.',
      'Changé : les missions peuvent être activées quelle que soit la durée des manches.',
      'Changé : on peut jouer sans compte en un clic.',
      'Corrigé : un invité qui quitte la page peut revenir dans le salon avec le même pseudo.',
      'Corrigé : les messages du Messager passaient inaperçus.',
      'Corrigé : le nombre d’infectés annoncé en fin de manche prêtait à confusion.',
    ],
    en: [
      'New: a break between rounds, with the round recap (deaths, virus progress, cure, timeline).',
      'New: a big announcement on every phone when someone dies or an anonymous message is sent.',
      'New: powers for the Fanatic (Claim), the Accomplice (Scramble) and every mini-role.',
      'New: Suspicion, Quarantine, Random events, Last words, Ghost vote and Known missions options.',
      'New: the host can reconnect a guest during the game with a QR code.',
      'Changed: the person chosen for a research no longer knows who started it.',
      'Changed: any round length, with recommended settings based on the number of players.',
      'Changed: the host can close powers at round start, require a wait between two actions and delay notifications.',
      'Changed: missions can be turned on whatever the round length.',
      'Changed: you can play without an account in one tap.',
      'Fixed: a guest who leaves the page can come back to the lobby with the same nickname.',
      'Fixed: the Messenger’s messages went unnoticed.',
      'Fixed: the number of infected shown at the end of a round was confusing.',
    ],
  },
]
