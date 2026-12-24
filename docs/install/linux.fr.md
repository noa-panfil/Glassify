# <img src="../icons/linux.svg" width="28" alt=""> Glassify sous Linux

[← Retour au README](../../README.fr.md) · [English](linux.md)

**État :** installation testée sur une machine Ubuntu neuve, avec la version .deb. L'affichage n'a pas encore été vérifié sur un vrai PC avec un compte Spotify : [une capture](https://github.com/noa-panfil/Glassify/issues) aiderait beaucoup.

## Quel Spotify as-tu ?

| Version | Ça marche ? |
| --- | --- |
| .deb (Debian, Ubuntu, Mint) | Oui, testée |
| Flatpak | Prévue, pas testée |
| spotify-launcher (Arch) | Prévue, pas testée |
| Snap | Non : une application Snap ne peut pas être modifiée. Retire-la avec `snap remove spotify`, puis installe [la version .deb](https://www.spotify.com/download/linux/). |

## Installer

1. Installe Spotify, connecte-toi et attends une minute.
2. Ouvre un terminal, colle cette commande et appuie sur Entrée. N'utilise **pas** `sudo`.

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

Elle installe [Spicetify](https://spicetify.app) si tu ne l'as pas, puis Glassify, et redémarre Spotify. Il faut un PC Intel ou AMD 64 bits, avec `curl` et `tar`.

## À savoir

- Ton mot de passe peut être demandé : Spicetify doit écrire dans le dossier de Spotify, et le script autorise donc l'écriture dans ce dossier.
- La fenêtre garde les boutons de ton bureau : Glassify n'en ajoute pas.
- Clique sur le logo en verre, en haut à gauche, pour changer le thème, les couleurs ou la taille du logo.

## Si ça ne marche pas

Les messages de l'installateur sont en anglais.

| Message ou problème | Que faire |
| --- | --- |
| « Spotify was not found » | Indique son dossier à Spicetify : `spicetify config spotify_path /chemin/vers/spotify`, puis relance la commande. |
| « Open Spotify, log in, wait a minute » | Spotify n'a pas encore créé ses réglages. Ouvre-le, connecte-toi, attends une minute, puis relance la commande. |
| `spicetify: command not found` | Ouvre un nouveau terminal. |
| Autre chose | [Ouvre un ticket](https://github.com/noa-panfil/Glassify/issues) avec ta distribution, ta version de Spotify et une capture. |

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
