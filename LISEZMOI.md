# Patient Zéro — guide d'installation

Jeu à rôles cachés inspiré du 1er match de *The Devil's Plan* (saison 1). On joue ensemble dans la même pièce : on discute à l'oral, et chacun utilise son téléphone pour les actions secrètes.

---

## 1. Créer le projet Firebase (5 minutes)

1. Va sur **https://console.firebase.google.com** puis clique sur **Créer un projet**. Donne-lui un nom (ex : `patient-zero`). Tu peux désactiver Google Analytics.
2. Dans le menu de gauche : **Créer > Realtime Database**, puis **Créer une base de données**.
   - Emplacement : **Belgique (europe-west1)**
   - Mode : **verrouillé**, puis **Activer**
3. Ouvre l'onglet **Règles** de la base, efface tout, colle le contenu du fichier `database.rules.json` du projet, puis clique sur **Publier**.
4. Clique sur ⚙️ **Paramètres du projet**. En bas, dans **Vos applications**, clique sur l'icône **`</>`** (Web). Donne un nom, clique sur **Enregistrer l'application**, puis copie le bloc `firebaseConfig`.
5. Déjà fait dans cette version : `src/firebaseConfig.js` contient la configuration du projet `patientzero-game`.
   ⚠️ Vérifie que la ligne **`databaseURL`** est bien là. Sinon, copie l'URL affichée en haut de la page Realtime Database (elle ressemble à `https://xxx-default-rtdb.europe-west1.firebasedatabase.app`).

### ⚠️ Mise à jour des règles Firebase (v5)
La v5 ajoute les comptes joueurs. Retourne dans **Realtime Database > Règles**, recolle le contenu de `database.rules.json`, puis clique sur **Publier**.

## 2. Tester sur ton PC (facultatif)

```
npm install
npm run dev
```
Ouvre ensuite le lien affiché. Pour simuler plusieurs joueurs, ouvre d'autres fenêtres en navigation privée.

## 3. Mettre en ligne sur Netlify

Si le nom `patient-zero` est déjà pris sur Netlify, essaie par exemple `patient-zero-jeu`, `jeu-patient-zero` ou `patientzero-game`. Le nom affiché dans le jeu ne change pas.

**Option simple (glisser-déposer)**
```
npm install
npm run build
```
Va ensuite sur **app.netlify.com > Add new site > Deploy manually** et glisse le dossier **`dist`**.

**Option GitHub** : mets le projet sur GitHub, puis sur Netlify fais **Import from Git**. Le fichier `netlify.toml` contient déjà les bons réglages.

---

## Comment jouer

1. L'hôte clique sur **Créer une partie** et partage le **code** (ou le lien).
2. Les joueurs rejoignent depuis leur téléphone avec leur prénom.
3. L'hôte règle la partie : durée des rounds, leurres, lieux, paris des morts, nom du groupe pour le classement, et éventuellement les rôles. Puis il lance.
4. **Écran public** (facultatif) : bouton 📺 dans le salon. À ouvrir sur une télé ou un PC. Il affiche le minuteur, le cercle et les annonces, sans aucune info secrète.
5. Chacun regarde son rôle **en cachette** (appuyer sur la carte).
6. Quand le minuteur arrive à 0, le round se termine tout seul. L'hôte peut aussi mettre en pause, finir le round plus tôt ou arrêter la partie.

### Durée des rounds
| Durée | Mode | Missions |
|---|---|---|
| 20–30 min | Long | Gestes réels + lieux de la pièce, leurres possibles |
| 10–19 min | Moyen | Gestes réels simples |
| 3–9 min | Court | Pas de mission, bouton direct |

Une mission est un geste à faire **en vrai** (les autres peuvent le voir !). Ensuite on appuie sur « Mission faite — valider ». Ça marche à la confiance.

### Joueurs
6 à 16 joueurs conseillés (minimum technique : 3). Les rôles s'adaptent automatiquement au nombre de joueurs. L'hôte peut aussi les modifier à la main.

---

## Comptes joueurs
- Chaque joueur se connecte avec **« Nom Prénom »** (un seul champ) et un **code PIN à 4 chiffres**. Le compte est créé à la première connexion.
- Les points et victoires sont rattachés au compte : on les garde d'une partie à l'autre, même sur un autre téléphone.
- Si un joueur change d'appareil en pleine partie, il se reconnecte avec son compte et retrouve sa place.
- PIN oublié : supprime son compte dans la console Firebase (nœud `accounts`), il pourra le recréer.

## Langues
- Bouton **FR | EN** en haut : chaque joueur choisit sa langue, même au milieu d'une partie.
- **Lexique** : les mots du jeu dans les deux langues, avec une option pour afficher les mots-clés dans les deux langues pendant la partie.

## Mettre à jour les règles ou la vidéo d'explication
Les règles et la vidéo utilisent les mêmes textes et les mêmes chiffres que le jeu :
- textes FR/EN : `src/i18n.js` (sections `rules.*` et `ex.*`)
- chiffres clés (étapes du remède, round du fanatique) : en haut de `src/engine.js`
- animations de la vidéo : `src/Explainer.jsx`

## Bon à savoir
- Ça marche à la confiance : quelqu'un de très motivé pourrait tricher en fouillant le code de la page. Entre amis, ce n'est pas un problème.
- Les parties restent stockées dans Firebase. Tu peux les supprimer quand tu veux depuis la console (nœud `games`). Le classement est dans le nœud `groups`.
- Les règles et les rôles sont tous dans `src/engine.js`. C'est là qu'on ajoutera de nouveaux rôles.
