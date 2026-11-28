# Patient Zéro — guide d'installation

Jeu à rôles cachés : on discute à l'oral, et chacun utilise son téléphone pour les actions secrètes.

Depuis la v7, le site est **sécurisé** : un petit serveur (Netlify Functions) garde les rôles et les codes PIN, et chaque téléphone ne reçoit que ses propres informations.

---

## 1. Firebase (une seule fois)

### a) Base de données
1. **console.firebase.google.com**, projet `patientzero-game`.
2. **Créer > Realtime Database**. Si elle existe déjà, passe à l'étape suivante.
3. Onglet **Règles** : efface tout, colle le contenu du fichier `database.rules.json`, puis clique sur **Publier**.

### b) Authentication (nouveau en v7)
1. Menu de gauche : **Créer > Authentication**, puis **Commencer**.
2. Tu n'as rien d'autre à activer : pas besoin de « Google », « E-mail », etc. Le site utilise ses propres comptes.

### c) Clé secrète du serveur (nouveau en v7)
1. ⚙️ **Paramètres du projet**, onglet **Comptes de service**.
2. Clique sur **Générer une nouvelle clé privée**, puis **Générer la clé**. Un fichier `.json` se télécharge.
3. ⚠️ Ce fichier est **secret** : ne le mets jamais sur GitHub et ne l'envoie à personne.

## 2. Netlify

### a) Brancher le dépôt GitHub (si ce n'est pas déjà fait)
**Add new site > Import an existing project > GitHub**, puis choisis le dépôt. Les réglages se remplissent tout seuls grâce à `netlify.toml`.

### b) Ajouter la clé secrète (nouveau en v7)
1. Sur Netlify, ouvre ton site, puis **Site configuration > Environment variables > Add a variable > Add a single variable**.
2. **Key** : `FIREBASE_SERVICE_ACCOUNT`
3. **Value** : ouvre le fichier `.json` téléchargé avec le Bloc-notes, **copie tout son contenu** (de la première `{` à la dernière `}`) et colle-le.
4. Coche **Contains secret values** si l'option est proposée, puis **Create variable**.
5. **Deploys > Trigger deploy > Deploy site** pour que le serveur prenne la clé en compte.

### c) Mettre à jour le site
Glisse le contenu du zip dans github.dev (en écrasant les anciens fichiers), puis **Commit & Push**. Netlify remet le site à jour tout seul.

### Vérifier que tout marche
Ouvre `patientzero-game.netlify.app/?admin`. Si tu vois « Première visite : choisis le code admin », le serveur fonctionne. Choisis ton code admin tout de suite.

Si tu vois « Le serveur ne répond pas », vérifie l'étape 2b (la variable doit s'appeler exactement `FIREBASE_SERVICE_ACCOUNT`), puis relance un déploiement.

---

## Sécurité : ce qui est protégé
- **Rôles, anticorps, infections, actions en attente** : gardés par le serveur. Chaque téléphone ne reçoit que son rôle et ses infos (et ses alliés s'il est terroriste ou chercheur).
- **Actions** : c'est le serveur qui vérifie qu'on a le droit (pas d'arme = pas de tir, une balle = un tir, etc.).
- **Codes PIN et code admin** : chiffrés et illisibles depuis le navigateur. Après **5 essais ratés**, le compte est bloqué **10 minutes**.
- **Numéros de téléphone** des demandes : visibles uniquement par l'admin.
- **Rien n'est modifiable depuis le navigateur** : toutes les écritures passent par le serveur.

## Comptes joueurs
- Connexion avec **« Nom Prénom »** (un seul champ) et un **code PIN à 4 chiffres**. Le compte est créé à la première connexion.
- Les points et victoires restent sur le compte, même en changeant de téléphone.
- **Code oublié** : le joueur clique sur « Code oublié ? » et écrit à l'admin, qui lui génère un nouveau code (ça le débloque aussi).
- Les comptes créés avant la v7 continuent de marcher : ils passent au nouveau chiffrement à la prochaine connexion.

## Page admin
- Accès : petit lien **« Admin »** tout en bas de l'accueil (ou **patientzero-game.netlify.app/?admin**). Bouton **« ← Retour au site »** pour revenir.
- À la première visite, tu choisis le **code admin** (6 caractères minimum).
- **Demandes** : tu réponds dans la discussion, génères un nouveau code PIN, l'envoies dans la discussion ou par SMS, marques la demande résolue, puis la supprimes (ça efface aussi le numéro).
- **Démo** : crée une partie avec de faux joueurs (6 à 16), affiche tous les rôles, l'écran de n'importe quel joueur, et permet de jouer à sa place. Elle ne compte pas dans le classement.
- **Comptes** : nouveau code, points remis à zéro, suppression.
- **Parties** : liste, écran public, suppression des parties terminées.
- **Réglages** : changer le code admin.

## Comment jouer
1. L'hôte crée une partie et montre le **QR code** (ou le code à 4 lettres).
2. Les joueurs scannent, se connectent et arrivent directement dans le salon.
3. L'hôte règle la partie (durée des rounds, rôles, options), puis lance.
4. **Écran public** (facultatif, sur une télé) : minuteur, cercle et annonces, sans aucune info secrète.
5. Bouton **« Comment jouer »** : la vidéo d'explication (environ 2 min 30). **FR | EN** : la langue de chacun. **Lexique** : les mots du jeu dans les deux langues.

## Modifier les règles ou la vidéo
- Textes FR/EN : `src/i18n.js` (sections `rules.*` et `ex.*`)
- Chiffres clés (étapes du remède, round du fanatique) : en haut de `src/engine.js`
- Animations de la vidéo : `src/Explainer.jsx`
- Logique du serveur : `netlify/lib/core.mjs`
