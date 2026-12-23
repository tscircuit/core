import type {
  AutorouterConfig,
  AutorouterProp,
  PlatformConfig,
} from "@tscircuit/props"
import type { AutorouterVersion } from "./autorouter-version"

export type NormalizedAutorouterConfig = AutorouterConfig & {
  capacityDepth?: number
  targetMinCapacity?: number
  autorouterVersion?: AutorouterVersion
}

export type LegacyAutorouterPreset = "sequential_trace" | "auto_cloud"

function getPresetName(config: AutorouterProp | undefined): string | undefined {
  const preset = typeof config === "string" ? config : config?.preset
  return preset?.replace(/_/g, "-")
}

export function getLegacyAutorouterPreset(
  autorouterConfig: AutorouterProp | undefined,
): LegacyAutorouterPreset | null {
  const name = getPresetName(autorouterConfig)
  if (name === "sequential-trace") return "sequential_trace"
  if (name === "auto-cloud") return "auto_cloud"
  if (typeof autorouterConfig !== "object") return null
  if (
    autorouterConfig.groupMode === "sequential_trace" ||
    autorouterConfig.groupMode === "sequential-trace"
  )
    return "sequential_trace"
  return null
}

const serverDefaults = {
  serverUrl: "https://registry-api.tscircuit.com",
  serverMode: "job" as const,
  serverCacheEnabled: true,
}

export function getPresetAutoroutingConfig(
  autorouterConfig: AutorouterProp | undefined,
  platformConfig?: PlatformConfig,
): NormalizedAutorouterConfig {
  if (typeof autorouterConfig === "object" && !autorouterConfig.preset) {
    return {
      local: !(
        autorouterConfig.serverUrl ||
        autorouterConfig.serverMode ||
        autorouterConfig.serverCacheEnabled
      ),
      ...serverDefaults,
      ...autorouterConfig,
    }
  }

  let presetName = getPresetName(autorouterConfig)
  if (presetName === "tscircuit-beta") presetName = "tscircuit"
  const providedConfig =
    typeof autorouterConfig === "object" ? autorouterConfig : {}
  const config = getBuiltInAutoroutingConfig(presetName, providedConfig)
  if (!presetName) return config
  const platformRouter = platformConfig?.autorouterMap?.[presetName]
  if (!platformRouter) return config

  // Keep the stage's input and output handling when a platform replaces its algorithm.
  return {
    preset: config.preset,
    local: true,
    groupMode: "subcircuit",
    algorithmFn: async (input) => platformRouter.createAutorouter(input),
  }
}

function getBuiltInAutoroutingConfig(
  presetName: string | undefined,
  providedConfig: AutorouterConfig,
): NormalizedAutorouterConfig {
  switch (presetName) {
    case "tscircuit":
    case "default":
    case "auto":
    case "auto-local":
      return {
        local: true,
        groupMode: "subcircuit",
        allowViaInPad: providedConfig.allowViaInPad,
      }
    case "sequential-trace":
      return {
        local: true,
        groupMode: "sequential-trace",
      }
    case "subcircuit":
      return {
        local: true,
        groupMode: "subcircuit",
      }
    case "beta-pipeline9":
      return {
        local: true,
        groupMode: "subcircuit",
        autorouterVersion: "beta_pipeline9",
      }
    case "single-layer-fanout":
      return {
        local: true,
        groupMode: "subcircuit",
        preset: "single_layer_fanout",
      }
    case "single-layer-routing":
    case "bus-lanes":
      return {
        ...providedConfig,
        local: true,
        groupMode: "subcircuit",
        preset: "bus_lanes",
      }
    case "dogbone":
      return { local: true, groupMode: "subcircuit", preset: "dogbone" }
    case "fanout":
      return {
        ...providedConfig,
        local: true,
        groupMode: "subcircuit",
        preset: "fanout",
      }
    case "simplify":
      return {
        local: true,
        groupMode: "subcircuit",
        preset: "simplify",
      }
    case "auto-cloud": {
      const {
        preset: _preset,
        local: _local,
        groupMode: _groupMode,
        ...rest
      } = providedConfig
      return {
        local: false,
        groupMode: "subcircuit",
        ...serverDefaults,
        ...rest,
      }
    }
    case "laser-prefab": {
      const {
        preset: _preset,
        local: _local,
        groupMode: _groupMode,
        ...rest
      } = providedConfig
      return {
        local: true,
        groupMode: "subcircuit",
        preset: "laser_prefab",
        ...rest,
      }
    }
    case "auto-jumper": {
      const {
        preset: _preset,
        local: _local,
        groupMode: _groupMode,
        ...rest
      } = providedConfig
      return {
        local: true,
        groupMode: "subcircuit",
        preset: "auto_jumper",
        ...rest,
      }
    }
    default:
      return {
        local: true,
        groupMode: "subcircuit",
      }
  }
}
