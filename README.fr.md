# Glassify

[English](README.md) · **Français**

Un thème [Spicetify](https://spicetify.app) qui habille le client Spotify officiel d'une interface en verre dépoli, teintée par la pochette du titre en cours.

Glassify ne change que l'apparence : la lecture, le compte et les fonctions restent ceux de Spotify.

![Page d'un artiste avec le thème violet](docs/artiste.webp)

Les noms, les pochettes et les paroles de ces images sont inventés.

| Panneau de réglages, thème bleu nuit | Thème clair | Paroles en grand |
| --- | --- | --- |
| ![Panneau de réglages de Glassify](docs/reglages.webp) | ![Page d'un artiste avec le thème clair](docs/clair.webp) | ![Paroles à côté de la pochette, avec un texte d'exemple](docs/paroles.webp) |

## Ce qui change

- **Fond vivant** : la pochette du titre en cours, floutée et ravivée, colore toute la fenêtre et glisse vers la suivante à chaque changement de titre.
- **Quatre thèmes** : violet, bleu nuit, noir pur et clair.
- **Panneau de réglages** dans Spotify : thème, couleur, flou, opacité, arrondis, taille du logo et vitesse des animations.
- **Paroles en grand** : la ligne chantée est nette, les autres se floutent, avec la pochette à côté.
- **Plein écran** : grande pochette, et des commandes qui s'effacent quand la souris ne bouge plus.
- **Mini-lecteur** assorti au thème.
- **Panneaux en verre** : barre latérale, recherche, lecteur et panneau de droite.
- **Barre latérale** : accueil, recherche, bibliothèque, titres likés, récents et fichiers locaux à portée de clic.
- **Lecteur pleine largeur**, avec un jeu d'icônes cohérent.
- **Panneau de droite à la demande** : il s'affiche par-dessus la page et ne s'ouvre plus tout seul à la lecture.
- **Menu du profil allégé** : sans le fil d'actualités.
- **Pages retravaillées** : accueil, artiste, album, playlist, bibliothèque, recherche et paroles.

L'interface ajoutée est en français ou en anglais, selon la langue de Spotify.

## Installation

Il faut Windows, Spotify en version classique (pas celle du Microsoft Store) et [Spicetify](https://spicetify.app/docs/getting-started). Node.js n'est utile que pour modifier le thème.

Dans un PowerShell **sans** droits administrateur :

```powershell
iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
```

Le script copie le thème, l'active et redémarre Spotify.

Tu peux aussi télécharger le projet et lancer le même script depuis son dossier :

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

Développé et testé sur un seul PC, avec Windows 11, Spotify 1.3.14 et Spicetify 2.46.7. Si quelque chose s'affiche mal chez toi, [ouvre un ticket](https://github.com/noa-panfil/Glassify/issues) avec ta version de Spotify et une capture.

## Mise à jour

Une mise à jour de Spotify peut retirer ou casser le thème. Relance la commande d'installation pour avoir la dernière version. Si Spotify lui-même a été mis à jour, télécharge le projet et lance cette commande depuis son dossier : elle remet tout en place.

```powershell
powershell -ExecutionPolicy Bypass -File .\update.ps1
```

Elle récupère la dernière version de Glassify, met à jour Spicetify et refait sa sauvegarde si Spotify a changé, puis applique le thème. Ajoute `-Check` pour savoir ce qui serait fait, sans rien modifier.

## Désinstallation

Pour revenir au Spotify d'origine :

```powershell
spicetify restore
```

Pour garder Spicetify avec un autre thème, remplace `NomDuTheme` par le sien :

```powershell
spicetify config current_theme NomDuTheme
spicetify apply
```

Tu peux ensuite supprimer le dossier `Themes\Glassify`, dans le dossier affiché par `spicetify path userdata`.

## Réglages

Le plus simple : clique sur le logo en verre, en haut à gauche de Spotify, ou sur le bouton à côté de « Préférences ». Les choix sont gardés d'une session à l'autre.

Pour changer les valeurs d'origine, modifie [`src/styles/settings.css`](src/styles/settings.css) et, pour les couleurs, [`src/styles/themes.css`](src/styles/themes.css). Les plus utiles :

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `--gl-accent-choisi` | Couleur des éléments actifs | `#c0adff` |
| `--gl-flou` | Force du flou des panneaux | `32px` |
| `--gl-opacite` | Opacité du verre | `0.57` |
| `--gl-voile-haut`, `--gl-voile-bas` | Assombrissement du fond | `0.48`, `0.75` |
| `--gl-largeur` | Largeur de la barre latérale | `clamp(216px, 18.4vw, 284px)` |
| `--gl-survol` | Durée des effets de survol | `80ms` |
| `--gl-lecteur-max` | Largeur maximale du lecteur | `100%` |
| `--gl-voir-mini-lecteur` | Bouton du mini-lecteur (`none` pour le masquer) | `grid` |

Après une modification, lance `npm run build`, puis de nouveau `install.ps1`.

## Développement

```text
src/
  styles/     une feuille par zone de l'interface ; index.css fixe l'ordre
  scripts/    une partie par fonction ; index.js les assemble
  icons/      tracés des icônes et boutons de Spotify qu'elles remplacent
  color.ini   palette transmise à Spicetify
scripts/      construction du thème, sans dépendance
test/         vérifications du thème et des scripts d'installation
docs/         images de cette page
dist/         thème construit, prêt à installer
```

```powershell
npm run build
npm test
```

- Spicetify ne charge qu'un `user.css` et un `theme.js` : la construction réunit les fichiers de `src/`.
- Les fichiers de `src/scripts/` partagent la même portée. Leur ordre dans `index.js` compte.
- `dist/` est versionné pour permettre l'installation sans Node.js. Les tests échouent s'il n'est plus à jour.
- Pas de `:has()` ni d'unités `cqw` : ils font recalculer toute la page au moindre survol. Utilise un marqueur de `markers.js` ou `var(--gl-page)`. Les tests le vérifient.
- Pas de couleur en dur : utilise les variables de `themes.css`, sinon le thème clair ne suivra pas.
- La construction multiplie les arrondis par `--gl-courbe` et les durées par `--gl-duree`, pour que le panneau de réglages agisse partout.
- GitHub lance les tests à chaque push, sous Windows et Linux.
- Préfère les sélecteurs stables de Spotify (`id`, `data-testid`) et les noms de classes connus de Spicetify.

## Limites connues

- Le verre est un flou : il ne déforme pas l'image comme une vraie lentille.
- Le menu « … » de Spotify, en haut à gauche, est masqué.
- En paroles et en plein écran, les encarts placés plus bas par Spotify sont masqués. Ils restent dans le panneau « En cours de lecture ».
- Les notifications et l'activité des amis apparaissent au survol du coin supérieur droit.

## Crédits et licence

Le design reproduit celui de [rustify](https://github.com/Davidonchik/rustify), adapté ici au client officiel. Les icônes viennent de [rust-glass](https://github.com/MasterKPG/rust-glass). `rustify` est sous licence MIT, `rust-glass` sous licence MIT ou Apache 2.0 au choix : Glassify les utilise sous licence MIT, reproduite dans [`licenses/`](licenses).

Glassify est distribué sous [licence MIT](LICENSE). Ce projet n'est pas affilié à Spotify AB, ni approuvé par Spotify.

Spotify et son logo sont des marques de Spotify AB. Glassify ne contient aucune copie du logo : le thème affiche celui que l'application contient déjà. La licence MIT ne couvre pas ces marques.
