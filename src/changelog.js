// Notes de mise à jour affichées sur le site (bouton « Nouveautés » en bas de page).
// On n'ajoute ici que les mises à jour validées par l'organisateur.
// Une nouvelle version = demander d'abord. Les petites corrections des jours suivants
// vont dans la même version, sous forme de ligne « Correctif du … ».
// Format : { v: 'numéro', date: 'AAAA-MM-JJ', fr: ['…'], en: ['…'] } — la plus récente en premier.
export const CHANGELOG = [
  {
    v: '2',
    date: '2026-12-31',
    fr: [
      'On dit maintenant « manche » partout.',
      'Temps mort entre les manches, avec un récap en grand : morts, infectés (pendant la manche, nouveaux, pour la suivante), remède et chronologie de la manche.',
      'Annonces en grand sur tous les téléphones : « TU ES MORT » pour le joueur tué, « Untel est mort » pour les autres, messages anonymes, événements.',
      'Le cercle des joueurs est en haut de l’écran, avec une icône différente pour une mort par balle et une mort du virus.',
      'Recherche anonyme : la personne choisie voit « Quelqu’un a lancé une recherche avec toi », sans le nom.',
      'Nouveaux réglages : durée de manche au choix (− / +), réglages recommandés selon le nombre de joueurs, pouvoirs fermés en début de manche, attente entre deux actions, notifications décalées, missions activables à n’importe quelle durée.',
      'Nouvelles options : suspicion, dernier souffle, vibrations et alarme, quarantaine votée, événements aléatoires, vote des fantômes, Enquêteur renforcé, missions connues.',
      'Rôles remaniés : le Fanatique a une Revendication, le Complice un Brouillage, et tous les petits rôles ont maintenant un pouvoir. Le rôle de base s’appelle désormais « Citoyen ».',
      'Les rôles neutres jouent clairement en solo.',
      'Accueil plus simple : on joue en invité en un clic, le compte devient facultatif. Le code de la partie et ton code secret ne se confondent plus.',
      'Un invité qui revient avec le même pseudo reprend sa place dans le salon ; pendant la partie, l’hôte peut le reconnecter avec un QR code.',
      'Écran public dans la même page (bouton retour), utilisable aussi en portrait.',
      'Règles réécrites comme un vrai livret, avec articles numérotés et exemple du virus manche par manche. Vidéo mise à jour.',
    ],
    en: [
      'Rounds are now called “manches” in French.',
      'Break between rounds, with a big recap: deaths, infected (during the round, new, for the next one), cure and round timeline.',
      'Big announcements on every phone: “YOU ARE DEAD” for the killed player, “X is dead” for the others, anonymous messages, events.',
      'The circle of players is at the top of the screen, with a different icon for a shot death and a virus death.',
      'Anonymous research: the chosen person sees “Someone started a research with you”, without the name.',
      'New settings: any round length (− / +), recommended settings by number of players, powers closed at round start, wait between two actions, delayed notifications, missions available at any length.',
      'New options: suspicion, last words, vibrations and alarm, voted quarantine, random events, ghost vote, stronger Investigator, known missions.',
      'Reworked roles: the Fanatic has a Claim, the Accomplice a Scramble, and every mini-role now has a power. The basic role is now called “Citizen”.',
      'Neutral roles clearly play solo.',
      'Simpler home: play as a guest in one tap, accounts are optional. The game code and your secret code can no longer be confused.',
      'A guest who comes back with the same nickname gets their seat back in the lobby; during the game, the host can reconnect them with a QR code.',
      'Public screen in the same page (back button), also usable in portrait.',
      'Rules rewritten as a real rulebook, with numbered articles and a round-by-round virus example. Video updated.',
    ],
  },
]
