import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '7.1.7:0',
  releaseNotes: {
    en_US: `Updates SimpleX Chat from 7.1.5 to 7.1.7. For the bridge this is a maintenance release: the changes to SimpleX Chat's core are internal, and the SimpleX database is unchanged, so going back to 7.1.5 needs no restore.

This version requires StartOS 0.4.3 or later.

**Coming from 7.0.2 or earlier, back up this service before updating.** 7.1 upgrades the SimpleX database in place and those versions cannot read it, so going back means uninstalling and restoring from that backup. That update also brings Markdown formatting in messages, safer channels with moderators and signed messages, and a profile picture you upload in Configure Client.

[Full SimpleX Chat release notes](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.7)`,
    es_ES: `Actualiza SimpleX Chat de la 7.1.5 a la 7.1.7. Para el puente es una versión de mantenimiento: los cambios en el núcleo de SimpleX Chat son internos y la base de datos de SimpleX no cambia, así que volver a la 7.1.5 no requiere restaurar.

Esta versión requiere StartOS 0.4.3 o posterior.

**Si vienes de la 7.0.2 o anterior, haz una copia de seguridad de este servicio antes de actualizar.** La 7.1 actualiza la base de datos de SimpleX y esas versiones no pueden leerla, así que volver atrás implica desinstalar y restaurar desde esa copia de seguridad. Esa actualización también trae formato Markdown en los mensajes, canales más seguros con moderadores y mensajes firmados, y una foto de perfil que subes en Configurar cliente.

[Notas completas de SimpleX Chat](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.7)`,
    de_DE: `Aktualisiert SimpleX Chat von 7.1.5 auf 7.1.7. Für die Bridge ist das eine Wartungsversion: Die Änderungen am Kern von SimpleX Chat sind intern, und die SimpleX-Datenbank bleibt unverändert, sodass ein Rückschritt auf 7.1.5 keine Wiederherstellung braucht.

Diese Version erfordert StartOS 0.4.3 oder neuer.

**Von 7.0.2 oder älter aus: Sichere diesen Dienst vor dem Update.** 7.1 aktualisiert die SimpleX-Datenbank, und diese Versionen können sie nicht lesen — ein Rückschritt bedeutet Deinstallieren und Wiederherstellen aus dieser Sicherung. Dieses Update bringt außerdem Markdown-Formatierung in Nachrichten, sicherere Kanäle mit Moderatoren und signierten Nachrichten sowie ein Profilbild, das du in Client konfigurieren hochlädst.

[Vollständige SimpleX-Chat-Release-Notes](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.7)`,
    pl_PL: `Aktualizuje SimpleX Chat z 7.1.5 do 7.1.7. Dla mostu to wydanie serwisowe: zmiany w rdzeniu SimpleX Chat są wewnętrzne, a baza danych SimpleX pozostaje bez zmian, więc powrót do 7.1.5 nie wymaga przywracania.

Ta wersja wymaga StartOS 0.4.3 lub nowszego.

**Przy przejściu z 7.0.2 lub starszej wersji wykonaj kopię zapasową tej usługi przed aktualizacją.** Wersja 7.1 aktualizuje bazę danych SimpleX, a tamte wersje nie potrafią jej odczytać, więc powrót oznacza odinstalowanie i przywrócenie z tej kopii zapasowej. Ta aktualizacja wprowadza też formatowanie Markdown w wiadomościach, bezpieczniejsze kanały z moderatorami i podpisanymi wiadomościami oraz zdjęcie profilowe przesyłane w Konfiguruj klienta.

[Pełne informacje o wydaniu SimpleX Chat](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.7)`,
    fr_FR: `Met à jour SimpleX Chat de la 7.1.5 à la 7.1.7. Pour le pont, c'est une version de maintenance : les changements dans le cœur de SimpleX Chat sont internes et la base de données SimpleX ne change pas, donc revenir à la 7.1.5 ne nécessite aucune restauration.

Cette version nécessite StartOS 0.4.3 ou une version ultérieure.

**Depuis la 7.0.2 ou une version antérieure, sauvegardez ce service avant la mise à jour.** La 7.1 met à niveau la base de données SimpleX et ces versions ne peuvent pas la lire, donc revenir en arrière implique de désinstaller et de restaurer depuis cette sauvegarde. Cette mise à jour apporte aussi la mise en forme Markdown dans les messages, des canaux plus sûrs avec modérateurs et messages signés, et une photo de profil que vous téléversez dans Configurer le client.

[Notes de version complètes de SimpleX Chat](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.7)`,
  },
  migrations: {
    // 7.1.7 adds no schema migrations to the SimpleX database over 7.1.5, so
    // 7.1.5:0 reads it as it is. Below 7.1.5:0, that version's own `down`
    // still refuses.
    up: async () => {},
    down: async () => {},
  },
})
