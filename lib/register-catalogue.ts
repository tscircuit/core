import * as Components from "./components"
import { datasheetBlocks } from "./components/primitive-components/Datasheet/blocks"
import { extendCatalogue } from "./fiber/catalogue"

// Register all components, generally you don't need to manually
// register a component, as long as it's exported from lib/components
// it'll automatically be registered!
extendCatalogue(Components)

// Aliases (only when class name is different than the name of the component)
extendCatalogue({
  "datasheet.document": Components.DatasheetDocumentComponent,
  ...datasheetBlocks,
  "datasheet.pinstate": Components.DatasheetPinState,
  "assembly.drawing.dimension": Components.AssemblyDrawingDimension,
  "assembly.drawing.explosionview": Components.AssemblyDrawingExplosionView,
  "assembly.drawing.stage": Components.AssemblyDrawingStage,
  "assembly.drawing.partlabel": Components.AssemblyDrawingPartLabel,
  "assembly.drawing.note": Components.AssemblyDrawingNote,
  "assembly.drawing.page": Components.AssemblyDrawingPage,
  "assembly.drawing.partview": Components.AssemblyDrawingPartView,
  "assembly.drawing.titleblock": Components.AssemblyDrawingTitleBlock,
  "assembly.drawing.harnessview": Components.AssemblyDrawingHarnessView,
  "assembly.drawing.wiringtable": Components.AssemblyDrawingWiringTable,
  "assembly.drawing.bomtable": Components.AssemblyDrawingBomTable,
  "assembly.cable": Components.AssemblyCable,
  "assembly.cablewire": Components.AssemblyCableWire,
  "assembly.device": Components.AssemblyDevice,
  "assembly.explosion.stage": Components.AssemblyExplosionStage,
  "assembly.explosion.move": Components.AssemblyExplosionMove,
  "assembly.motor": Components.AssemblyMotor,
  "assembly.bolt": Components.AssemblyBolt,
  "assembly.part": Components.AssemblyPart,
  "assembly.referencesurface": Components.AssemblyReferenceSurface,
  "assembly.printedpart": Components.AssemblyPrintedPart,
  "assembly.screen": Components.AssemblyScreen,
  "assembly.sticker": Components.AssemblySticker,
  "assembly.subassembly": Components.AssemblySubassembly,
  "assembly.cadassembly": Components.AssemblySubassembly,
  "simulation.pcbtransientchannelsimulation":
    Components.PcbTransientChannelSimulation,
  "simulation.pcbdriverreceiverchannel": Components.PcbDriverReceiverChannel,
  "simulation.eyediagram": Components.SimulationEyeDiagram,
  "simulation.ibismodel": Components.SimulationIbisModel,
  Bug: Components.Chip,
  "enclosure.cutoutaperture": Components.EnclosureCutoutAperture,
  "enclosure.fdm.box": Components.EnclosureFdmBox,
  Fanout: Components.Breakout,
  FanoutPoint: Components.BreakoutPoint,
})
