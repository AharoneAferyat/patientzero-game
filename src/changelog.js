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
      ],
      changed: [
      ],
      fixed: [
      ],
    },
  },
]
