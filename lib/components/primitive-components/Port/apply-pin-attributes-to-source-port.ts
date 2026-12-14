import type { PinAttributeMap, PinCapability } from "@tscircuit/props"
import {
  type SourcePinAttributes,
  source_pin_attributes,
  voltage,
} from "circuit-json"

const setSupportedCapability = (
  sourcePortProps: SourcePinAttributes,
  capability: PinCapability,
): void => {
  switch (capability) {
    case "i2c_sda":
      sourcePortProps.supports_i2c_sda = true
      return
    case "i2c_scl":
      sourcePortProps.supports_i2c_scl = true
      return
    case "spi_cs":
      sourcePortProps.supports_spi_cs = true
      return
    case "spi_sck":
      sourcePortProps.supports_spi_sck = true
      return
    case "spi_mosi":
      sourcePortProps.supports_spi_mosi = true
      return
    case "spi_miso":
      sourcePortProps.supports_spi_miso = true
      return
    case "uart_tx":
      sourcePortProps.supports_uart_tx = true
      return
    case "uart_rx":
      sourcePortProps.supports_uart_rx = true
      return
    default: {
      const unhandledCapability: never = capability
      throw new Error(`Unhandled pin capability: ${unhandledCapability}`)
    }
  }
}

const setConfiguredCapability = (
  sourcePortProps: SourcePinAttributes,
  capability: PinCapability,
): void => {
  switch (capability) {
    case "i2c_sda":
      sourcePortProps.is_configured_for_i2c_sda = true
      return
    case "i2c_scl":
      sourcePortProps.is_configured_for_i2c_scl = true
      return
    case "spi_cs":
      sourcePortProps.is_configured_for_spi_cs = true
      return
    case "spi_sck":
      sourcePortProps.is_configured_for_spi_sck = true
      return
    case "spi_mosi":
      sourcePortProps.is_configured_for_spi_mosi = true
      return
    case "spi_miso":
      sourcePortProps.is_configured_for_spi_miso = true
      return
    case "uart_tx":
      sourcePortProps.is_configured_for_uart_tx = true
      return
    case "uart_rx":
      sourcePortProps.is_configured_for_uart_rx = true
      return
    default: {
      const unhandledCapability: never = capability
      throw new Error(
        `Unhandled configured pin capability: ${unhandledCapability}`,
      )
    }
  }
}

export const applyPinAttributesToSourcePort = (
  sourcePortProps: SourcePinAttributes,
  attributes: PinAttributeMap,
): void => {
  if (attributes.isInput !== undefined) {
    sourcePortProps.is_input = attributes.isInput
  }
  if (attributes.isOutput !== undefined) {
    sourcePortProps.is_output = attributes.isOutput
  }
  if (attributes.isBidirectional !== undefined) {
    sourcePortProps.is_bidirectional = attributes.isBidirectional
  }
  if (attributes.isPassive !== undefined) {
    sourcePortProps.is_passive = attributes.isPassive
  }
  if (attributes.canUseTriState !== undefined) {
    sourcePortProps.can_use_tri_state = attributes.canUseTriState
  }
  if (attributes.isUsingTriState !== undefined) {
    sourcePortProps.is_using_tri_state = attributes.isUsingTriState
  }
  if (attributes.canUseOpenCollector !== undefined) {
    sourcePortProps.can_use_open_collector = attributes.canUseOpenCollector
  }
  if (attributes.isUsingOpenCollector !== undefined) {
    sourcePortProps.is_using_open_collector = attributes.isUsingOpenCollector
  }
  if (attributes.canUseOpenEmitter !== undefined) {
    sourcePortProps.can_use_open_emitter = attributes.canUseOpenEmitter
  }
  if (attributes.isUsingOpenEmitter !== undefined) {
    sourcePortProps.is_using_open_emitter = attributes.isUsingOpenEmitter
  }
  if (attributes.isSoftwareControl !== undefined) {
    sourcePortProps.is_software_control = attributes.isSoftwareControl
  }
  if (attributes.firmwareControlMode !== undefined) {
    sourcePortProps.firmware_control_mode = attributes.firmwareControlMode
  }
  if (attributes.controlledPowerPins !== undefined) {
    sourcePortProps.controlled_power_pins = attributes.controlledPowerPins
  }
  if (attributes.requiresDecouplingCapacitor !== undefined) {
    sourcePortProps.requires_decoupling_capacitor =
      attributes.requiresDecouplingCapacitor
  }
  if (attributes.decouplingGroundPin !== undefined) {
    sourcePortProps.decoupling_ground_pin = attributes.decouplingGroundPin
  }
  if (attributes.minDecouplingCapacitance !== undefined) {
    sourcePortProps.min_decoupling_capacitance =
      source_pin_attributes.shape.min_decoupling_capacitance.parse(
        attributes.minDecouplingCapacitance,
      )
  }
  if (attributes.maxDecouplingCapacitance !== undefined) {
    sourcePortProps.max_decoupling_capacitance =
      source_pin_attributes.shape.max_decoupling_capacitance.parse(
        attributes.maxDecouplingCapacitance,
      )
  }
  if (attributes.isGpio !== undefined) {
    sourcePortProps.is_gpio = attributes.isGpio
  }
  if (attributes.highlightColor !== undefined) {
    sourcePortProps.highlight_color = attributes.highlightColor
  }

  for (const capability of attributes.capabilities ?? []) {
    setSupportedCapability(sourcePortProps, capability)
  }

  const configuredCapabilities = new Set([
    ...(attributes.activeCapabilities ?? []),
    ...(attributes.activeCapability ? [attributes.activeCapability] : []),
  ])

  for (const capability of configuredCapabilities) {
    setConfiguredCapability(sourcePortProps, capability)
  }

  if (attributes.mustBeConnected !== undefined) {
    sourcePortProps.must_be_connected = attributes.mustBeConnected
  }
  if (attributes.providesPower !== undefined) {
    sourcePortProps.provides_power = attributes.providesPower
  }
  if (attributes.requiresPower !== undefined) {
    sourcePortProps.requires_power = attributes.requiresPower
  }
  if (attributes.providesGround !== undefined) {
    sourcePortProps.provides_ground = attributes.providesGround
  }
  if (attributes.requiresGround !== undefined) {
    sourcePortProps.requires_ground = attributes.requiresGround
  }
  if (attributes.providesVoltage !== undefined) {
    sourcePortProps.provides_voltage = voltage.parse(attributes.providesVoltage)
  }
  if (attributes.requiresVoltage !== undefined) {
    sourcePortProps.requires_voltage = voltage.parse(attributes.requiresVoltage)
  }
  if (attributes.doNotConnect !== undefined) {
    sourcePortProps.do_not_connect = attributes.doNotConnect
  }
  if (attributes.includeInBoardPinout !== undefined) {
    sourcePortProps.include_in_board_pinout = attributes.includeInBoardPinout
  }
  if (attributes.canUseInternalPullup !== undefined) {
    sourcePortProps.can_use_internal_pullup = attributes.canUseInternalPullup
  }
  if (attributes.isUsingInternalPullup !== undefined) {
    sourcePortProps.is_using_internal_pullup = attributes.isUsingInternalPullup
  }
  if (attributes.needsExternalPullup !== undefined) {
    sourcePortProps.needs_external_pullup = attributes.needsExternalPullup
  }
  if (attributes.canUseInternalPulldown !== undefined) {
    sourcePortProps.can_use_internal_pulldown =
      attributes.canUseInternalPulldown
  }
  if (attributes.isUsingInternalPulldown !== undefined) {
    sourcePortProps.is_using_internal_pulldown =
      attributes.isUsingInternalPulldown
  }
  if (attributes.needsExternalPulldown !== undefined) {
    sourcePortProps.needs_external_pulldown = attributes.needsExternalPulldown
  }
  if (attributes.canUseOpenDrain !== undefined) {
    sourcePortProps.can_use_open_drain = attributes.canUseOpenDrain
  }
  if (attributes.isUsingOpenDrain !== undefined) {
    sourcePortProps.is_using_open_drain = attributes.isUsingOpenDrain
  }
  if (attributes.canUsePushPull !== undefined) {
    sourcePortProps.can_use_push_pull = attributes.canUsePushPull
  }
  if (attributes.isUsingPushPull !== undefined) {
    sourcePortProps.is_using_push_pull = attributes.isUsingPushPull
  }
  if (attributes.shouldHaveDecouplingCapacitor !== undefined) {
    sourcePortProps.should_have_decoupling_capacitor =
      attributes.shouldHaveDecouplingCapacitor
  }
  if (attributes.recommendedDecouplingCapacitorCapacitance !== undefined) {
    sourcePortProps.recommended_decoupling_capacitor_capacitance =
      attributes.recommendedDecouplingCapacitorCapacitance
  }
}
