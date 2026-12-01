import { sdk } from '../sdk'
import { i18n } from '../i18n'
import {
  clientSettingsJson,
  readClientSettings,
  ClientSettings,
} from '../fileModels/clientSettings.json'
import { syncClientSettings, configureServers } from '../liveSync'
import { resolveServerUris } from '../serverConfig'
import {
  PICTURE_EXTENSIONS,
  discardUploadedPicture,
  preparePictureUpload,
  uploadedPictureToAvatarDataUrl,
} from '../avatar'
import { detailsResult } from '../utils'

const { InputSpec, Value, Variants } = sdk

/**
 * Configure Client — the single pre-flight + live editor for the
 * bridge's SimpleX identity and relays. Replaces the old "Configure Bot
 * Profile" action.
 *
 * Meant to be run BEFORE first start (allowedStatuses: 'any'): it writes a
 * settings file that main.ts reads to build the container's start env. When
 * the service is already running, submitting also reconciles the live profile
 * and address settings over the WebSocket API (see liveSync.ts), so most edits
 * take effect immediately.
 *
 * Env-seeded, first-start-only fields (display name, peer type) and relay /
 * retention settings are applied by re-reading the settings file on the next
 * start; the form notes which changes need a restart.
 */

const customServersSpec = InputSpec.of({
  smp: Value.textarea({
    name: i18n('SMP relay URIs'),
    description: i18n(
      "One SMP relay address per line, each starting with smp:// and including the server's fingerprint. Messages go through these instead of the public preset relays; leave empty to keep the presets for messages.",
    ),
    required: false,
    default: null,
    placeholder: 'smp://<fingerprint>@host',
    minLength: null,
    maxLength: null,
    patterns: [],
  }),
  xftp: Value.textarea({
    name: i18n('XFTP relay URIs'),
    description: i18n(
      "One XFTP relay address per line, each starting with xftp:// and including the server's fingerprint. Files go through these instead of the public preset relays; leave empty to keep the presets for files.",
    ),
    required: false,
    default: null,
    placeholder: 'xftp://<fingerprint>@host',
    minLength: null,
    maxLength: null,
    patterns: [],
  }),
})

// The profile/address fields StartOS manages over the WebSocket. Grouped under
// a union so they hide entirely when the operator's own application owns the
// profile (hands-off mode).
const profileFields = InputSpec.of({
  displayName: Value.text({
    name: i18n('Display Name'),
    description: i18n('The name peers see when they connect to your client.'),
    required: true,
    default: 'SimpleX Bot',
    masked: false,
    placeholder: 'SimpleX Bot',
    minLength: 1,
    maxLength: 64,
    patterns: [],
    inputmode: 'text',
  }),
  fullName: Value.text({
    name: i18n('Full Name'),
    description: i18n('Optional longer name shown alongside the display name.'),
    required: false,
    default: null,
    masked: false,
    placeholder: null,
    minLength: null,
    maxLength: 128,
    patterns: [],
    inputmode: 'text',
  }),
  pictureFile: Value.dynamicFile(async ({ effects }) => {
    const { image } = await readClientSettings(effects)
    return {
      name: i18n('Profile Picture'),
      description: image
        ? i18n(
            'A picture is set. Upload an image only to replace it: JPEG, PNG, GIF, BMP or TIFF, up to 8 MB. It is cropped to a square and shrunk to fit the SimpleX avatar size limit.',
          )
        : i18n(
            'No picture is set. Upload an image to set one: JPEG, PNG, GIF, BMP or TIFF, up to 8 MB. It is cropped to a square and shrunk to fit the SimpleX avatar size limit.',
          ),
      extensions: PICTURE_EXTENSIONS,
      required: false,
      uploadId: await preparePictureUpload(effects),
    }
  }),
  // Offered only while a picture is set — see managedProfileSpec.
  removePicture: Value.toggle({
    name: i18n('Remove Profile Picture'),
    description: i18n(
      'Turn on to remove the picture the profile has now. An image uploaded above is then ignored.',
    ),
    default: false,
  }),
  peerType: Value.select({
    name: i18n('Peer Type'),
    description: i18n(
      "- Bot: marks the profile as a SimpleX bot, so your contacts' apps show its command menus\n- Human: presents the profile as a regular user\nMessages and files work the same either way.",
    ),
    default: 'bot',
    values: { bot: i18n('Bot'), human: i18n('Human') },
  }),
  autoAcceptContacts: Value.toggle({
    name: i18n('Auto-Accept Contact Requests'),
    description: i18n(
      'When off, a request to connect through the client address waits until your application accepts it over the Websocket API.',
    ),
    default: true,
  }),
  businessMode: Value.toggle({
    name: i18n('Business Mode'),
    description: i18n(
      'Present the address as a business address (each contact becomes a group with the business, enabling multiple agents).',
    ),
    default: false,
  }),
  welcomeMessage: Value.textarea({
    name: i18n('Welcome Message'),
    description: i18n(
      'Optional auto-reply sent to each new contact when they connect.',
    ),
    required: false,
    default: null,
    placeholder: null,
    minLength: null,
    maxLength: 2000,
    patterns: [],
  }),
})

/**
 * The managed profile's fields for one form. A form cannot show the stored
 * picture, so the upload says whether one is set, and "Remove Profile
 * Picture" is offered only while there is one to remove.
 */
const managedProfileSpec = (hasPicture: boolean) =>
  profileFields.filter({ removePicture: hasPicture }, true)

const inputSpec = (hasPicture: boolean) =>
  InputSpec.of({
    profile: Value.union({
      name: i18n('SimpleX Profile'),
      description: i18n(
        '- Managed by StartOS: StartOS sets the display name, picture and the other chat settings below on the client\n- Managed by my application: StartOS leaves the profile to your own application and does not change it\nStartOS manages message relays and file cleanup in either mode.',
      ),
      default: 'managed',
      variants: Variants.of({
        managed: {
          name: i18n('Managed by StartOS'),
          spec: managedProfileSpec(hasPicture),
        },
        unmanaged: {
          name: i18n('Managed by my application'),
          spec: InputSpec.of({}),
        },
      }),
    }),
    servers: Value.union({
      name: i18n('Message Relays (SMP/XFTP)'),
      description: i18n(
        '- SimpleX defaults (public): the preset public relays that SimpleX Chat ships with\n- My self-hosted SimpleX Server: the relays of your SimpleX Server on this server, which must be installed and running\n- Custom: relay addresses you enter\nA change applies without a restart and only to new connections; existing contacts and your current address keep the relays they were created on. Run Reset SimpleX Address to move your address onto the new relays.',
      ),
      default: 'public',
      variants: Variants.of({
        public: {
          name: i18n('SimpleX defaults (public)'),
          spec: InputSpec.of({}),
        },
        local: {
          name: i18n('My self-hosted SimpleX Server'),
          spec: InputSpec.of({}),
        },
        custom: { name: i18n('Custom'), spec: customServersSpec },
      }),
    }),
    cleanupDays: Value.number({
      name: i18n('Cleanup Received Files After (days)'),
      description: i18n(
        'Delete received files older than this many days. Leave empty to keep files forever.',
      ),
      required: false,
      default: null,
      min: 1,
      max: 3650,
      integer: true,
      units: i18n('days'),
      placeholder: i18n('never'),
    }),
  })

/** Split a textarea of whitespace/newline-separated URIs into a clean array. */
function splitUris(value: string | null | undefined): string[] {
  return (value ?? '')
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export const configureClient = sdk.Action.withInput(
  'configure-client',
  async () => ({
    name: i18n('Configure Client'),
    description: i18n(
      'Set the client display name, profile, contact-request handling, message relays, and file retention. Run this before starting the service for the first time.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('General'),
    visibility: 'enabled',
  }),
  // Built when the form opens: it depends on whether a picture is stored.
  async ({ effects }) =>
    inputSpec((await readClientSettings(effects)).image !== ''),
  // getInput — prefill from the saved settings, or code defaults on a fresh
  // install where the file doesn't exist yet.
  async ({ effects }) => {
    const s = await readClientSettings(effects)
    const profileValue = {
      displayName: s.displayName,
      fullName: s.fullName || null,
      peerType: s.peerType,
      autoAcceptContacts: s.autoAcceptContacts,
      businessMode: s.businessMode,
      welcomeMessage: s.welcomeMessage || null,
    }
    return {
      // When unmanaged, carry the stored profile in `other` so switching back
      // to Managed in the form restores it instead of showing defaults.
      profile: s.manageProfile
        ? { selection: 'managed' as const, value: profileValue }
        : {
            selection: 'unmanaged' as const,
            value: {},
            other: { managed: profileValue },
          },
      servers:
        s.servers.mode === 'custom'
          ? {
              selection: 'custom' as const,
              value: {
                smp: s.servers.smp.join('\n') || null,
                xftp: s.servers.xftp.join('\n') || null,
              },
            }
          : s.servers.mode === 'local'
            ? { selection: 'local' as const, value: {} }
            : { selection: 'public' as const, value: {} },
      cleanupDays: s.cleanupDays,
    }
  },
  async ({ effects, input }) => {
    // Read what was saved before: needed to tell which kind of change this is,
    // and to retain the stored profile/avatar when the operator's app owns it.
    const previous = await readClientSettings(effects)
    const manageProfile = input.profile.selection === 'managed'

    // Profile fields: from the form when StartOS-managed; otherwise keep what's
    // stored (the app owns the live profile, and we never touch it over the WS).
    let displayName = previous.displayName
    let fullName = previous.fullName
    let image = previous.image
    let peerType = previous.peerType
    let autoAcceptContacts = previous.autoAcceptContacts
    let businessMode = previous.businessMode
    let welcomeMessage = previous.welcomeMessage

    if (input.profile.selection === 'managed') {
      const p = input.profile.value
      // Picture: an upload is cropped to a square and shrunk; no upload keeps
      // the stored picture as it is. "Remove Profile Picture" wins over an
      // upload made in the same form, and is absent when no picture is set.
      if (p.removePicture) {
        if (p.pictureFile) await discardUploadedPicture(p.pictureFile.path)
        image = ''
      } else if (p.pictureFile) {
        try {
          image = await uploadedPictureToAvatarDataUrl(p.pictureFile.path)
        } catch (err) {
          return {
            version: '1',
            title: i18n('Could Not Process Image'),
            message: i18n(
              'The profile picture could not be processed: ',
            ).concat((err as Error).message),
            result: null,
          }
        }
      }
      displayName = p.displayName
      fullName = p.fullName?.trim() || ''
      peerType = p.peerType
      autoAcceptContacts = p.autoAcceptContacts
      businessMode = p.businessMode
      welcomeMessage = p.welcomeMessage?.trim() || ''
    }

    const servers: ClientSettings['servers'] =
      input.servers.selection === 'custom'
        ? {
            mode: 'custom',
            smp: splitUris(input.servers.value.smp),
            xftp: splitUris(input.servers.value.xftp),
          }
        : {
            mode: input.servers.selection as 'public' | 'local',
            smp: [],
            xftp: [],
          }

    const settings: ClientSettings = {
      manageProfile,
      displayName,
      fullName,
      image,
      peerType,
      autoAcceptContacts,
      businessMode,
      welcomeMessage,
      servers,
      cleanupDays: input.cleanupDays ?? null,
    }

    await clientSettingsJson.write(effects, settings)

    // On success return null (no modal).

    // If the client is stopped (the pre-first-start case), everything applies
    // on the next start — nothing to do live.
    const status = await sdk.getStatus(effects).once()
    const running = !!status?.started
    if (!running) return null

    const relaysChanged =
      previous.servers.mode !== settings.servers.mode ||
      previous.servers.smp.join(' ') !== settings.servers.smp.join(' ') ||
      previous.servers.xftp.join(' ') !== settings.servers.xftp.join(' ')

    // Retention is container env — the janitor reads it at launch.
    if (previous.cleanupDays !== settings.cleanupDays) {
      await effects.restart()
      return null
    }

    // Everything else applies live over the WebSocket — no restart, no downtime
    // for dependents. A rejected relay config surfaces here, not in the logs.
    try {
      if (relaysChanged) {
        await configureServers(
          effects,
          await resolveServerUris(effects, settings),
        )
      }
      if (manageProfile) await syncClientSettings(effects, settings)
    } catch (err) {
      return detailsResult(
        i18n('Saved, But Live Update Failed'),
        i18n(
          'Settings were saved, but applying them to the running client failed. The details are below.',
        ),
        (err as Error).message,
      )
    }

    return null
  },
)
