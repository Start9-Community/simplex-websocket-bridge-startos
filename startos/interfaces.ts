import { sdk } from './sdk'
import { port } from './utils'
import { i18n } from './i18n'
import { storeJson } from './fileModels/store.json'
import { credentialsJson } from './fileModels/credentials.json'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  // Read the API keys reactively: when an API key action rewrites them,
  // setupInterfaces re-runs and the OS reverse proxy picks up the new token set.
  const apiKeys = await storeJson.read((s) => s.apiKeys).const(effects)
  const dependentKey = await credentialsJson
    .read((c) => c.apiKey)
    .const(effects)
  const tokens = [
    ...(dependentKey ? [dependentKey] : []),
    ...(apiKeys ?? []).map((k) => k.token),
  ]

  const lanMulti = sdk.MultiHost.of(effects, 'main')
  const lanOrigin = await lanMulti.bindPort(port, {
    protocol: 'ws',
    // The proxy enforces this on the plain leg and the TLS leg alike, so on
    // the bridge address too; dependents send the key published in
    // public/credentials.json.
    proxy: {
      auth: { type: 'bearer', tokens, realm: 'SimpleX Websocket Bridge' },
    },
  })
  const wsInterface = sdk.createInterface(effects, {
    name: i18n('Websocket'),
    id: 'ws',
    description: i18n('Websocket API for driving SimpleX programmatically'),
    type: 'api',
    masked: true,
    schemeOverride: { ssl: 'wss', noSsl: 'ws' },
    username: null,
    path: '',
    query: {},
  })
  const receipt = await lanOrigin.export([wsInterface])

  return [receipt]
})
