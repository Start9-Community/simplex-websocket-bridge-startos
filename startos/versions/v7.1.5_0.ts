import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const v_7_1_5_0 = VersionInfo.of({
  version: '7.1.5:0',
  releaseNotes: {
    en_US: `Updates SimpleX Chat from 7.0.2 to 7.1.5, bringing Markdown formatting in messages, safer channels with moderators and signed messages, and stricter checks on files received in groups. It also fixes large messages being lost in groups and channels, and forwarded messages arriving out of order.

**Back up this service before updating.** 7.1 upgrades the SimpleX database in place and the previous version cannot read it, so going back means uninstalling and restoring from that backup.

The profile picture in Configure Client is now an image file you upload, instead of a URL or base64 text. A switch to remove the picture appears while one is set.

[Full SimpleX Chat release notes](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.5)`,
    es_ES: `Actualiza SimpleX Chat de la 7.0.2 a la 7.1.5, con formato Markdown en los mensajes, canales más seguros con moderadores y mensajes firmados, y comprobaciones más estrictas de los archivos recibidos en grupos. También corrige la pérdida de mensajes grandes en grupos y canales, y los mensajes reenviados que llegaban desordenados.

**Haz una copia de seguridad de este servicio antes de actualizar.** La 7.1 actualiza la base de datos de SimpleX y la versión anterior no puede leerla, así que volver atrás implica desinstalar y restaurar desde esa copia de seguridad.

La imagen de perfil en Configurar cliente ahora es un archivo de imagen que subes, en lugar de una URL o texto en base64. Mientras haya una imagen establecida, aparece un interruptor para eliminarla.

[Notas completas de SimpleX Chat](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.5)`,
    de_DE: `Aktualisiert SimpleX Chat von 7.0.2 auf 7.1.5, mit Markdown-Formatierung in Nachrichten, sichereren Kanälen mit Moderatoren und signierten Nachrichten sowie strengeren Prüfungen für in Gruppen empfangene Dateien. Außerdem gehen große Nachrichten in Gruppen und Kanälen nicht mehr verloren, und weitergeleitete Nachrichten kommen in der richtigen Reihenfolge an.

**Sichere diesen Dienst vor dem Update.** 7.1 aktualisiert die SimpleX-Datenbank, und die vorherige Version kann sie nicht lesen — ein Rückschritt bedeutet Deinstallieren und Wiederherstellen aus dieser Sicherung.

Das Profilbild in „Client konfigurieren“ ist jetzt eine Bilddatei, die du hochlädst, statt einer URL oder base64-Text. Solange ein Bild festgelegt ist, erscheint ein Schalter, um es zu entfernen.

[Vollständige SimpleX-Chat-Release-Notes](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.5)`,
    pl_PL: `Aktualizuje SimpleX Chat z 7.0.2 do 7.1.5, wprowadzając formatowanie Markdown w wiadomościach, bezpieczniejsze kanały z moderatorami i podpisanymi wiadomościami oraz bardziej rygorystyczne sprawdzanie plików odbieranych w grupach. Naprawia też gubienie dużych wiadomości w grupach i kanałach oraz przekazywane wiadomości docierające w złej kolejności.

**Wykonaj kopię zapasową tej usługi przed aktualizacją.** Wersja 7.1 aktualizuje bazę danych SimpleX, a poprzednia wersja nie potrafi jej odczytać, więc powrót oznacza odinstalowanie i przywrócenie z tej kopii zapasowej.

Obraz profilu w akcji „Konfiguruj klienta” to teraz przesyłany plik obrazu, zamiast adresu URL lub tekstu base64. Gdy obraz jest ustawiony, pojawia się przełącznik do jego usunięcia.

[Pełne informacje o wydaniu SimpleX Chat](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.5)`,
    fr_FR: `Met à jour SimpleX Chat de la 7.0.2 à la 7.1.5, avec la mise en forme Markdown dans les messages, des canaux plus sûrs avec modérateurs et messages signés, et des contrôles plus stricts sur les fichiers reçus dans les groupes. Corrige aussi la perte de messages volumineux dans les groupes et les canaux, ainsi que les messages transférés arrivant dans le désordre.

**Sauvegardez ce service avant la mise à jour.** La 7.1 met à niveau la base de données SimpleX et la version précédente ne peut pas la lire, donc revenir en arrière implique de désinstaller et de restaurer depuis cette sauvegarde.

L'image de profil dans « Configurer le client » est désormais un fichier image que vous téléversez, au lieu d'une URL ou d'un texte base64. Tant qu'une image est définie, un interrupteur permet de la supprimer.

[Notes de version complètes de SimpleX Chat](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.5)`,
  },
  migrations: {
    // 7.1 adds schema migrations to the SimpleX database, and the image starts
    // simplex-chat with --yes-migrate, which confirms upgrades only: 7.0.2
    // refuses to start against a 7.1.5 database. Every earlier release of this
    // package bundles 7.0.2 or older, so no downgrade target is safe.
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
