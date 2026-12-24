# Glassify : un thème « liquid glass » pour Spotify

[English](README.md) · **Français** · [Installer](#installation)

Glassify est un thème [Spicetify](https://spicetify.app) gratuit et open source qui donne à l'application Spotify officielle un style « glassmorphism » : panneaux en verre dépoli, fonds floutés et couleurs tirées de la pochette du titre en cours. Il s'installe en une commande sous Windows, macOS et Linux.

Glassify ne change que l'apparence : la lecture, le compte et les fonctions restent ceux de Spotify.

<p align="center">
  <a href="docs/install/windows.fr.md"><img src="docs/icons/windows.svg" width="36" alt="Guide Windows"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="docs/install/macos.fr.md"><img src="docs/icons/macos.svg" width="36" alt="Guide macOS"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="docs/install/linux.fr.md"><img src="docs/icons/linux.svg" width="36" alt="Guide Linux"></a>
</p>

![Glassify sur l'accueil de Spotify, aux couleurs de l'album en cours](docs/accueil.webp)

## En vidéo

https://github.com/user-attachments/assets/691b107f-bce3-40f5-91c4-d428ff6771f1

47 secondes. Le lecteur démarre sans le son : pense à l'activer. La vidéo et les images sont en anglais, mais l'interface suit la langue de ton Spotify.

## Il prend la couleur de ta musique

La pochette du titre en cours éclaire toute la fenêtre. Voici cinq artistes, avec le même thème :

<p align="center">
  <img src="docs/artiste-don-toliver.webp" width="49%" alt="Page de Don Toliver, violette et rouge">
  <img src="docs/artiste-drake.webp" width="49%" alt="Page de Drake, brune et dorée">
</p>
<p align="center">
  <img src="docs/artiste-kendrick-lamar.webp" width="32%" alt="Page de Kendrick Lamar, rouge et grise">
  <img src="docs/artiste-bad-bunny.webp" width="32%" alt="Page de Bad Bunny, rouge, jaune et verte">
  <img src="docs/artiste-eminem.webp" width="32%" alt="Page d'Eminem, bleu profond">
</p>

## Quatre thèmes

Le violet est celui des images du dessus. Les trois autres sont le bleu nuit, le noir pur et le clair :

<p align="center">
  <img src="docs/theme-bleu-nuit.webp" width="32%" alt="Thème bleu nuit">
  <img src="docs/theme-noir.webp" width="32%" alt="Thème noir pur">
  <img src="docs/theme-clair.webp" width="32%" alt="Thème clair">
</p>

## Réglages et paroles

Un panneau de réglages intégré à Spotify, et les paroles en grand à côté de la pochette :

<p align="center">
  <img src="docs/reglages.webp" width="49%" alt="Panneau de réglages de Glassify : thème, couleur, flou, opacité, arrondis">
  <img src="docs/paroles.webp" width="49%" alt="Paroles en grand à côté de la pochette, avec une chanson inventée">
</p>

## Installation

Installe [Spotify](https://www.spotify.com/download), connecte-toi et attends une minute. Lance ensuite la commande de ton système : elle installe [Spicetify](https://spicetify.app) si tu ne l'as pas, puis le thème, et redémarre Spotify.

### <img src="docs/icons/windows.svg" width="20" alt=""> Windows

Dans une fenêtre PowerShell normale, pas « en tant qu'administrateur » :

```powershell
iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
```

[Guide Windows](docs/install/windows.fr.md) : étapes, version du Microsoft Store, dépannage.

### <img src="docs/icons/macos.svg" width="20" alt=""> macOS

Dans le Terminal :

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

[Guide macOS](docs/install/macos.fr.md) : étapes, autorisation de macOS, dépannage.

### <img src="docs/icons/linux.svg" width="20" alt=""> Linux

Dans un terminal, sans `sudo` :

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

[Guide Linux](docs/install/linux.fr.md) : .deb, Flatpak, Arch, Snap, dépannage.

### Mettre à jour, réparer, désinstaller

Relance la même commande pour mettre Glassify à jour, ou pour le remettre en place après une mise à jour de Spotify. Pour revenir au Spotify d'origine, lance `spicetify restore`.

### Compatibilité

| | Système | Installation | Affichage |
| --- | --- | --- | --- |
| <img src="docs/icons/windows.svg" width="16" alt=""> | Windows 11 | ✅ Testée | ✅ Testé |
| <img src="docs/icons/windows.svg" width="16" alt=""> | Windows 10 | Devrait marcher, pas testée | Pas encore vérifié |
| <img src="docs/icons/macos.svg" width="16" alt=""> | macOS | ✅ Testée sur une machine neuve | Pas encore vérifié sur un vrai Mac |
| <img src="docs/icons/linux.svg" width="16" alt=""> | Linux (.deb) | ✅ Testée sur une machine neuve | Pas encore vérifié sur un vrai PC |
| <img src="docs/icons/linux.svg" width="16" alt=""> | Linux (Flatpak, Arch) | Prévue, pas testée | Pas encore vérifié |
| | Microsoft Store, Snap | ❌ Impossible à modifier | |

Développé avec Spotify 1.3.14 et Spicetify 2.46.7. Si quelque chose s'affiche mal, [ouvre un ticket](https://github.com/noa-panfil/Glassify/issues) avec ton système, ta version de Spotify et une capture.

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

Les icônes des systèmes viennent de [Simple Icons](https://simpleicons.org) (CC0), sauf celle de Windows.

Glassify est distribué sous [licence MIT](LICENSE). Ce projet n'est pas affilié à Spotify AB, ni approuvé par Spotify.

Spotify et son logo sont des marques de Spotify AB. Windows, macOS, Linux et leurs logos appartiennent à leurs propriétaires respectifs. Glassify ne contient aucune copie du logo : le thème affiche celui que l'application contient déjà. La licence MIT ne couvre pas ces marques.

Les pochettes, les photos et les noms d'artistes des images et de la vidéo appartiennent à leurs propriétaires. Ils servent seulement à montrer le thème : ces artistes et leurs labels ne sont pas affiliés à Glassify. La chanson de l'image des paroles est inventée, et la musique de la vidéo est libre de droits ([Mixkit](https://mixkit.co)) : elle n'est pas des artistes montrés.
