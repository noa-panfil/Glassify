# Glassify

Un thème [Spicetify](https://spicetify.app) qui habille le client Spotify officiel d'une interface en verre dépoli, teintée par la pochette du titre en cours.

Glassify ne change que l'apparence : la lecture, le compte et les fonctions restent ceux de Spotify.

## Ce qui change

- **Fond vivant** : la pochette du titre en cours, floutée et ravivée, colore toute la fenêtre.
- **Panneaux en verre** : barre latérale, recherche, lecteur et panneau de droite.
- **Barre latérale** : accueil, recherche, bibliothèque, titres likés, récents et fichiers locaux à portée de clic.
- **Lecteur pleine largeur**, avec un jeu d'icônes cohérent.
- **Panneau de droite à la demande** : il s'affiche par-dessus la page et ne s'ouvre plus tout seul à la lecture.
- **Menu du profil allégé** : sans le fil d'actualités.
- **Pages retravaillées** : accueil, artiste, album, playlist, bibliothèque, recherche et paroles.

L'interface ajoutée est en français ou en anglais, selon la langue de Spotify.

## Installation

Il faut Windows, Spotify en version classique (pas celle du Microsoft Store) et [Spicetify](https://spicetify.app/docs/getting-started). Node.js n'est utile que pour modifier le thème.

Dans un PowerShell **sans** droits administrateur, depuis le dossier du projet :

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

Le script copie le thème, l'active et redémarre Spotify. Si Spicetify n'a encore jamais été appliqué sur ce PC, lance d'abord `spicetify backup apply`.

Développé avec Spotify 1.3.14 et Spicetify 2.46.7. Une mise à jour de Spotify peut retirer le thème ; pour le remettre :

```powershell
spicetify backup apply
```

Pour revenir au Spotify d'origine :

```powershell
spicetify restore
```

## Réglages

Tout se trouve dans [`src/styles/settings.css`](src/styles/settings.css). Les plus utiles :

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `--gl-accent` | Couleur des éléments actifs | `#c0adff` |
| `--gl-flou` | Force du flou des panneaux | `32px` |
| `--gl-teinte` | Couleur et opacité du verre | `rgb(37 37 38 / 0.57)` |
| `--gl-voile-haut`, `--gl-voile-bas` | Assombrissement du fond | `0.48`, `0.75` |
| `--gl-largeur` | Largeur de la barre latérale | `clamp(216px, 18.4vw, 284px)` |
| `--gl-survol` | Durée des effets de survol | `80ms` |
| `--gl-lecteur-max` | Largeur maximale du lecteur | `100%` |
| `--gl-voir-mini-lecteur` | Bouton du mini-lecteur (`flex` pour l'afficher) | `none` |

Après une modification, lance `npm run build`, puis de nouveau `install.ps1`.

## Développement

```text
src/
  styles/     une feuille par zone de l'interface ; index.css fixe l'ordre
  scripts/    une partie par fonction ; index.js les assemble
  icons/      tracés des icônes et boutons de Spotify qu'elles remplacent
  color.ini   palette transmise à Spicetify
scripts/      construction du thème, sans dépendance
test/         vérifications du résultat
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
- Préfère les sélecteurs stables de Spotify (`id`, `data-testid`) et les noms de classes connus de Spicetify.

## Limites connues

- Le verre est un flou : il ne déforme pas l'image comme une vraie lentille.
- Le menu « … » de Spotify, en haut à gauche, est masqué.
- Les notifications et l'activité des amis apparaissent au survol du coin supérieur droit.

## Crédits et licence

Le design reproduit celui de [rustify](https://github.com/Davidonchik/rustify), adapté ici au client officiel. Les icônes viennent de [rust-glass](https://github.com/MasterKPG/rust-glass). Ces deux projets sont sous licence MIT, reproduite dans [`licenses/`](licenses).

Glassify est distribué sous [licence MIT](LICENSE). Ce projet n'est pas affilié à Spotify AB.
