# <img src="../icons/windows.svg" width="28" alt=""> Glassify sous Windows

[← Retour au README](../../README.fr.md) · [English](windows.md)

**État :** installation et affichage testés sous Windows 11. Windows 10 devrait marcher, mais n'a pas été testé.

## Installer

1. Installe Spotify [depuis son site](https://www.spotify.com/download), connecte-toi et attends une minute.
2. Ouvre PowerShell : touche Windows, tape `powershell`, puis Entrée. Ne choisis **pas** « Exécuter en tant qu'administrateur ».
3. Colle cette commande et appuie sur Entrée :

```powershell
iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
```

Elle installe [Spicetify](https://spicetify.app) si tu ne l'as pas, puis Glassify, et redémarre Spotify.

## À savoir

- Glassify remplace les boutons habituels de la fenêtre par trois points de couleur en haut à droite : réduire, agrandir, fermer.
- Clique sur le logo en verre, en haut à gauche, pour changer le thème, les couleurs ou la taille du logo.

## Si ça ne marche pas

Les messages de l'installateur sont en anglais.

| Message ou problème | Que faire |
| --- | --- |
| « Spotify was not found » | Tu as peut-être la version du Microsoft Store, qui ne peut pas être modifiée. Désinstalle-la, puis installe Spotify [depuis son site](https://www.spotify.com/download). |
| « Open Spotify, log in, wait a minute » | Spotify n'a pas encore créé ses réglages. Ouvre-le, connecte-toi, attends une minute, puis relance la commande. |
| « Spicetify refuses to run as administrator » | Ferme la fenêtre et ouvre un PowerShell normal. |
| `spicetify` n'est pas reconnu | Ouvre une nouvelle fenêtre PowerShell. |
| Autre chose | [Ouvre un ticket](https://github.com/noa-panfil/Glassify/issues) avec ta version de Spotify et une capture. |

## Mettre à jour ou réparer

Relance la commande d'installation. Elle récupère la dernière version de Glassify et, si Spotify a été mis à jour, remet le thème en place.

## Désinstaller

Pour revenir au Spotify d'origine :

```powershell
spicetify restore
```

Pour retirer aussi Spicetify, ses réglages et tous ses thèmes :

```powershell
Remove-Item -Recurse -Force "$env:APPDATA\spicetify", "$env:LOCALAPPDATA\spicetify"
```
