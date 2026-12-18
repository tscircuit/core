import type * as Props from "@tscircuit/props"
import type { Attributes } from "react"

type Pin1SilkscreenComponentProps = {
  pin1Mark?: boolean | "auto" | "dot" | "none"
  omitPin1Mark?: boolean
}

type Pin1SilkscreenArtworkProps = {
  name?: string
  isPin1Mark?: boolean
  isPin1Marker?: boolean
  pin1For?: string
}

export interface TscircuitElements {
  antenna: Props.AntennaProps
  resistor: Props.ResistorProps
  capacitor: Props.CapacitorProps
  inductor: Props.InductorProps
  pushbutton: Props.PushButtonProps
  diode: Props.DiodeProps
  fuse: Props.FuseProps
  led: Props.LedProps
  board: Props.BoardProps
  drccheck: Props.DrcCheckProps
  mountedboard: Props.MountedBoardProps
  panel: Props.PanelProps
  paneltab: Props.PanelTabProps
  paneltabkeepout: Props.PanelTabKeepoutProps
  toolingrail: Props.ToolingrailProps
  subpanel: Props.SubpanelProps
  jumper: Props.JumperProps
  interconnect: Props.InterconnectProps
  solderjumper: Props.SolderJumperProps
  bug: Props.ChipProps & Pin1SilkscreenComponentProps
  potentiometer: Props.PotentiometerProps
  chip: Props.ChipProps & Pin1SilkscreenComponentProps
  pinout: Props.PinoutProps
  powersource: Props.PowerSourceProps
  schematicsection: Props.SchematicSectionProps
  schematicsheet: Props.SchematicSheetProps
  schematicgraphic: Props.SchematicGraphicProps
  via: Props.ViaProps
  schematicbox: Props.SchematicBoxProps
  schematicsymbol: Props.SchematicSymbolProps
  schematicline: Props.SchematicLineProps
  schematicrect: Props.SchematicRectProps
  schematicarc: Props.SchematicArcProps
  schematiccircle: Props.SchematicCircleProps
  schematicpath: Props.SchematicPathProps
  schematictext: Props.SchematicTextProps
  schematictable: Props.SchematicTableProps
  schematicrow: Props.SchematicRowProps
  schematiccell: Props.SchematicCellProps
  smtpad: Props.SmtPadProps
  solderpaste: Props.SolderPasteProps & Attributes
  platedhole: Props.PlatedHoleProps
  keepout: Props.PcbKeepoutProps
  hole: Props.HoleProps
  port: Props.PortProps
  group: Props.GroupProps
  netlabel: Props.NetLabelProps
  opamp: Props.OpAmpProps & Pin1SilkscreenComponentProps
  cadmodel: Exclude<Props.CadModelPropsInput, null | string>
  cadassembly: Props.CadAssemblyProps
  net: Props.NetProps
  trace: Props.TraceProps
  bus: Props.BusProps
  differentialpair: Props.DifferentialPairProps
  breakout: Props.BreakoutProps
  breakoutpoint: Props.BreakoutPointProps
  fanout: Props.BreakoutProps
  fanoutpoint: Props.BreakoutPointProps
  autoroutingphase: Props.AutoroutingPhaseProps
  custom: any
  component: Props.ComponentProps
  crystal: Props.CrystalProps
  footprint: Props.FootprintProps & {
    name?: string
  } & Pin1SilkscreenComponentProps
  silkscreentext: Props.SilkscreenTextProps & Pin1SilkscreenArtworkProps
  silkscreengraphic: Props.SilkscreenGraphicProps & Pin1SilkscreenArtworkProps
  coppertext: Props.CopperTextProps
  cutout: Props.CutoutProps
  silkscreenpath: Props.SilkscreenPathProps & Pin1SilkscreenArtworkProps
  silkscreenline: Props.SilkscreenLineProps & Pin1SilkscreenArtworkProps
  silkscreenrect: Props.SilkscreenRectProps & Pin1SilkscreenArtworkProps
  silkscreencircle: Props.SilkscreenCircleProps & Pin1SilkscreenArtworkProps
  tracehint: Props.TraceHintProps
  courtyardcircle: Props.CourtyardCircleProps
  courtyardoutline: Props.CourtyardOutlineProps
  courtyardrect: Props.CourtyardRectProps
  pcbtrace: Props.PcbTraceProps
  fabricationnoterect: Props.FabricationNoteRectProps
  pcbbend: Props.PcbBendProps & Attributes
  pcbstiffener: Props.PcbStiffenerProps & Attributes
  pcbsoldermaskopening: Props.PcbSoldermaskOpeningProps & Attributes
  pcbnoteline: Props.PcbNoteLineProps
  pcbnoterect: Props.PcbNoteRectProps
  pcbnotetext: Props.PcbNoteTextProps
  pcbnotepath: Props.PcbNotePathProps
  pcbnotedimension: Props.PcbNoteDimensionProps
  fabricationnotetext: Props.FabricationNoteTextProps
  fabricationnotepath: Props.FabricationNotePathProps
  fabricationnotedimension: Props.FabricationNoteDimensionProps
  constraint: Props.ConstraintProps
  constrainedlayout: Props.ConstrainedLayoutProps
  battery: Props.BatteryProps
  connector: Props.ConnectorProps
  pinheader: Props.PinHeaderProps
  resonator: Props.ResonatorProps
  subcircuit: Props.SubcircuitGroupProps
  transistor: Props.TransistorProps
  switch: Props.SwitchProps
  mosfet: Props.MosfetProps
  testpoint: Props.TestpointProps
  voltagesource: Props.VoltageSourceProps
  currentsource: Props.CurrentSourceProps
  ammeter: Props.AmmeterProps
  voltageprobe: Props.VoltageProbeProps
  copperpour: Props.CopperPourProps
  analogsimulation: Props.AnalogSimulationProps
  analogtransientsimulation: Props.AnalogTransientSimulationProps
  analogdcoperatingpointsimulation: Props.AnalogDcOperatingPointSimulationProps
  analogdcsweepsimulation: Props.AnalogDcSweepSimulationProps
  analogacsweepsimulation: Props.AnalogAcSweepSimulationProps
  analogsweepparameter: Props.AnalogSweepParameterProps
  pcbreturncurrentsimulation: Props.PcbReturnCurrentSimulationProps
  pcbreturncurrentexcitation: Props.PcbReturnCurrentExcitationProps
  spicemodel: Props.SpiceModelProps
  fiducial: Props.FiducialProps
  jscad: any
}
