import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_7_0_2_1 } from './v7.0.2_1'
import { v_7_1_5_0 } from './v7.1.5_0'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_7_1_5_0, v_7_0_2_1],
})
