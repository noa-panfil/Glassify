# <img src="../icons/macos.svg" width="28" alt=""> Glassify sous macOS

[← Retour au README](../../README.fr.md) · [English](macos.md)

**État :** installation testée sur un Mac neuf. L'affichage n'a pas encore été vérifié sur un vrai Mac avec un compte Spotify : [une capture](https://github.com/noa-panfil/Glassify/issues) aiderait beaucoup.

## Installer

1. Installe Spotify [depuis son site](https://www.spotify.com/download), connecte-toi et attends une minute.
2. Ouvre le Terminal : Cmd + Espace, tape `terminal`, puis Entrée.
3. Colle cette commande et appuie sur Entrée :

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

Elle installe [Spicetify](https://spicetify.app) si tu ne l'as pas, puis Glassify, et redémarre Spotify. Elle convient aux Mac Apple Silicon et Intel.

## À savoir

- Les boutons rouge, jaune et vert sont ceux de macOS : Glassify n'y touche pas.
- Il n'y a pas de logo en haut à gauche, puisque ces boutons s'y trouvent. Pour changer le thème ou les couleurs, utilise le bouton à curseurs en bas de la barre latérale.

## Si ça ne marche pas

Les messages de l'installateur sont en anglais.

| Message ou problème | Que faire |
| --- | --- |
| « macOS blocks changes to Spotify » | Autorise le Terminal dans *Réglages Système > Confidentialité et sécurité > Gestion des apps*, puis relance la commande. |
| « Spotify was not found » | Place Spotify dans le dossier Applications, ouvre-le une fois, puis relance la commande. |
| « Open Spotify, log in, wait a minute » | Spotify n'a pas encore créé ses réglages. Ouvre-le, connecte-toi, attends une minute, puis relance la commande. |
| `command not found: spicetify` | Ouvre une nouvelle fenêtre du Terminal. |
| Autre chose | [Ouvre un ticket](https://github.com/noa-panfil/Glassify/issues) avec ta version de macOS, ta version de Spotify et une capture. |

## Mettre à jour ou réparer

Relance la commande d'installation. Elle récupère la dernière version de Glassify et, si Spotify a été mis à jour, remet le thème en place.

## Désinstaller

Pour revenir au Spotify d'origine :

```sh
spicetify restore
```

Pour retirer aussi Spicetify, ses réglages et tous ses thèmes :

```sh
rm -rf ~/.spicetify ~/.config/spicetify ~/.local/state/spicetify
```
