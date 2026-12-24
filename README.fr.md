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

1. Installe [Spotify](https://www.spotify.com/download), connecte-toi et attends une minute.
2. Lance une seule commande. Elle installe [Spicetify](https://spicetify.app) si tu ne l'as pas, puis le thème, et redémarre Spotify.

**Windows**, dans une fenêtre PowerShell normale (pas « en tant qu'administrateur ») :

```powershell
iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
```

**macOS et Linux**, dans un terminal :

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

**Relance la même commande** pour mettre Glassify à jour, ou pour le remettre en place après une mise à jour de Spotify.

### Compatibilité

| Système | Installation | Affichage |
| --- | --- | --- |
| Windows 11 | Testée | Testé |
| Windows 10 | Devrait marcher, pas testée | Pas encore vérifié |
| macOS | Testée sur une machine neuve | Pas encore vérifié sur un vrai Mac |
| Linux (.deb) | Testée sur une machine neuve | Pas encore vérifié sur un vrai PC |
| Linux (Flatpak, spotify-launcher) | Prévue, pas testée | Pas encore vérifié |
| Microsoft Store, Snap | Impossible : ces versions ne peuvent pas être modifiées | |

- Sous macOS, si le système bloque la modification, autorise ton terminal dans *Réglages Système > Confidentialité et sécurité > Gestion des apps*.
- Sous Linux, ton mot de passe peut être demandé : Spicetify doit pouvoir écrire dans le dossier de Spotify.
- Sous macOS et Linux, la fenêtre garde les boutons du système.

Développé avec Spotify 1.3.14 et Spicetify 2.46.7. Si quelque chose s'affiche mal, [ouvre un ticket](https://github.com/noa-panfil/Glassify/issues) avec ton système, ta version de Spotify et une capture.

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

Le plus simple : clique sur le logo en verre, en haut à gauche de Spotify, ou sur le bouton à curseurs près de « Préférences ». Sous macOS, ce coin est pris par les boutons de la fenêtre : il n'y a pas de logo, seulement le bouton à curseurs. Les choix sont gardés d'une session à l'autre.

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

Après une modification, lance `npm run build`, puis l'installateur depuis le dossier du projet : `install.ps1` ou `sh install.sh`.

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
- GitHub lance les tests à chaque push, sous Windows et Linux. Le contrôle « Installation », à lancer à la main, installe tout sur des machines Windows, macOS et Linux neuves.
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
