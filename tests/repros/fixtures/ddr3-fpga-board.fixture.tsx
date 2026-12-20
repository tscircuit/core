import type { ReactElement } from "react"

/**
 * FPGA in a 285-ball grid at 0.5 mm pitch with one DDR3 x16 memory on six
 * copper layers: 163 components, original placement and outline, no routed
 * copper. The DDR lanes are routed first with their timing limits, each
 * strobe and clock pair coupled. Then come the clock termination and the
 * short nets beside the memory. Last, the fanout router escapes every other
 * signal and drops every supply pad to its plane. Every part keeps its
 * imported pads. Footprint-local points are in mm, +X right, +Y up.
 */
export default function Ddr3FpgaBoard(): ReactElement {
  return (
    <board
      title="DDR3 FPGA board"
      width={50.80000000000001}
      height={22.860000000000014}
      outline={[
        { x: -22.859999999999985, y: -11.430000000000007 },
        { x: -22.95971993202801, y: -11.428041752051442 },
        { x: -23.059286103148708, y: -11.422170027682157 },
        { x: -23.15854498954289, y: -11.412393880665519 },
        { x: -23.257343541202175, y: -11.398728385111653 },
        { x: -23.355529417920962, y: -11.381194612224206 },
        { x: -23.45295122419398, y: -11.359819597810102 },
        { x: -23.549458742657265, y: -11.334636300592265 },
        { x: -23.64490316571235, y: -11.305683551389691 },
        { x: -23.73913732497681, y: -11.273005993243117 },
        { x: -23.832015918207304, y: -11.236654012578668 },
        { x: -23.923395733345046, y: -11.19668366151572 },
        { x: -24.01313586933844, y: -11.153156571438458 },
        { x: -24.101097953402245, y: -11.106139857964905 },
        { x: -24.187146354378484, y: -11.0557060174594 },
        { x: -24.271148391869758, y: -11.00193281524848 },
        { x: -24.352974540822856, y: -10.944903165712375 },
        { x: -24.432498631246972, y: -10.884705004437095 },
        { x: -24.509598042758654, y: -10.821431152624086 },
        { x: -24.58415389365365, y: -10.755179173966653 },
        { x: -24.656051224213797, y: -10.686051224213841 },
        { x: -24.72517917396661, y: -10.614153893653679 },
        { x: -24.791431152624057, y: -10.539598042758684 },
        { x: -24.85470500443708, y: -10.462498631246987 },
        { x: -24.91490316571233, y: -10.382974540822886 },
        { x: -24.971932815248437, y: -10.301148391869802 },
        { x: -25.025706017459385, y: -10.217146354378514 },
        { x: -25.076139857964876, y: -10.131097953402275 },
        { x: -25.123156571438443, y: -10.043135869338457 },
        { x: -25.16668366151569, y: -9.953395733345076 },
        { x: -25.20665401257864, y: -9.862015918207334 },
        { x: -25.243005993243088, y: -9.769137324976839 },
        { x: -25.275683551389676, y: -9.67490316571238 },
        { x: -25.30463630059225, y: -9.579458742657295 },
        { x: -25.329819597810086, y: -9.48295122419401 },
        { x: -25.35119461222419, y: -9.385529417920978 },
        { x: -25.368728385111638, y: -9.287343541202205 },
        { x: -25.38239388066549, y: -9.188544989542919 },
        { x: -25.392170027682113, y: -9.089286103148737 },
        { x: -25.398041752051427, y: -8.989719932028052 },
        { x: -25.399999999999977, y: -8.890000000000015 },
        { x: -25.400000000000006, y: 8.889999999999986 },
        { x: -25.398041752051455, y: 8.989719932028024 },
        { x: -25.39217002768214, y: 9.089286103148709 },
        { x: -25.382393880665518, y: 9.18854498954289 },
        { x: -25.368728385111666, y: 9.287343541202176 },
        { x: -25.35119461222422, y: 9.38552941792095 },
        { x: -25.329819597810115, y: 9.482951224193997 },
        { x: -25.30463630059228, y: 9.57945874265728 },
        { x: -25.275683551389704, y: 9.674903165712365 },
        { x: -25.243005993243116, y: 9.769137324976825 },
        { x: -25.206654012578667, y: 9.86201591820732 },
        { x: -25.16668366151572, y: 9.953395733345062 },
        { x: -25.12315657143847, y: 10.043135869338442 },
        { x: -25.076139857964904, y: 10.13109795340226 },
        { x: -25.025706017459385, y: 10.217146354378514 },
        { x: -24.971932815248465, y: 10.301148391869788 },
        { x: -24.91490316571236, y: 10.382974540822886 },
        { x: -24.85470500443708, y: 10.462498631246973 },
        { x: -24.791431152624085, y: 10.53959804275867 },
        { x: -24.725179173966637, y: 10.614153893653665 },
        { x: -24.656051224213826, y: 10.686051224213827 },
        { x: -24.584153893653678, y: 10.755179173966638 },
        { x: -24.509598042758654, y: 10.821431152624086 },
        { x: -24.432498631246972, y: 10.884705004437095 },
        { x: -24.352974540822885, y: 10.944903165712375 },
        { x: -24.271148391869787, y: 11.001932815248466 },
        { x: -24.187146354378513, y: 11.0557060174594 },
        { x: -24.101097953402274, y: 11.106139857964905 },
        { x: -24.01313586933844, y: 11.153156571438458 },
        { x: -23.923395733345075, y: 11.196683661515706 },
        { x: -23.832015918207333, y: 11.236654012578668 },
        { x: -23.739137324976838, y: 11.273005993243117 },
        { x: -23.64490316571235, y: 11.305683551389691 },
        { x: -23.549458742657265, y: 11.334636300592265 },
        { x: -23.45295122419398, y: 11.359819597810102 },
        { x: -23.355529417920962, y: 11.381194612224206 },
        { x: -23.257343541202175, y: 11.398728385111653 },
        { x: -23.15854498954289, y: 11.412393880665519 },
        { x: -23.059286103148708, y: 11.422170027682157 },
        { x: -22.95971993202801, y: 11.428041752051442 },
        { x: -22.859999999999985, y: 11.430000000000007 },
        { x: 22.860000000000014, y: 11.429999999999993 },
        { x: 22.959719932028037, y: 11.428041752051428 },
        { x: 23.059286103148736, y: 11.422170027682142 },
        { x: 23.158544989542918, y: 11.412393880665505 },
        { x: 23.257343541202204, y: 11.398728385111639 },
        { x: 23.35552941792099, y: 11.381194612224192 },
        { x: 23.45295122419401, y: 11.359819597810088 },
        { x: 23.549458742657293, y: 11.334636300592251 },
        { x: 23.64490316571238, y: 11.305683551389677 },
        { x: 23.739137324976838, y: 11.273005993243103 },
        { x: 23.832015918207333, y: 11.236654012578654 },
        { x: 23.923395733345075, y: 11.196683661515692 },
        { x: 24.01313586933847, y: 11.153156571438444 },
        { x: 24.101097953402274, y: 11.106139857964891 },
        { x: 24.18714635437854, y: 11.055706017459386 },
        { x: 24.271148391869815, y: 11.001932815248452 },
        { x: 24.352974540822885, y: 10.944903165712361 },
        { x: 24.432498631247, y: 10.88470500443708 },
        { x: 24.509598042758682, y: 10.821431152624072 },
        { x: 24.584153893653678, y: 10.755179173966638 },
        { x: 24.656051224213854, y: 10.686051224213827 },
        { x: 24.725179173966666, y: 10.614153893653665 },
        { x: 24.791431152624085, y: 10.539598042758655 },
        { x: 24.854705004437108, y: 10.462498631246973 },
        { x: 24.91490316571239, y: 10.382974540822872 },
        { x: 24.971932815248493, y: 10.301148391869773 },
        { x: 25.025706017459413, y: 10.2171463543785 },
        { x: 25.076139857964932, y: 10.13109795340226 },
        { x: 25.12315657143847, y: 10.043135869338442 },
        { x: 25.16668366151572, y: 9.953395733345062 },
        { x: 25.206654012578696, y: 9.86201591820732 },
        { x: 25.243005993243116, y: 9.769137324976825 },
        { x: 25.275683551389704, y: 9.674903165712351 },
        { x: 25.30463630059228, y: 9.57945874265728 },
        { x: 25.329819597810115, y: 9.482951224193982 },
        { x: 25.35119461222422, y: 9.38552941792095 },
        { x: 25.368728385111666, y: 9.287343541202176 },
        { x: 25.382393880665546, y: 9.18854498954289 },
        { x: 25.39217002768217, y: 9.089286103148709 },
        { x: 25.398041752051455, y: 8.989719932028024 },
        { x: 25.400000000000006, y: 8.889999999999986 },
        { x: 25.400000000000006, y: -8.890000000000015 },
        { x: 25.398041752051455, y: -8.989719932028052 },
        { x: 25.39217002768214, y: -9.089286103148737 },
        { x: 25.382393880665518, y: -9.188544989542919 },
        { x: 25.368728385111666, y: -9.287343541202205 },
        { x: 25.35119461222422, y: -9.385529417920978 },
        { x: 25.329819597810115, y: -9.48295122419401 },
        { x: 25.30463630059228, y: -9.579458742657295 },
        { x: 25.275683551389704, y: -9.67490316571238 },
        { x: 25.243005993243116, y: -9.769137324976839 },
        { x: 25.206654012578667, y: -9.862015918207334 },
        { x: 25.16668366151572, y: -9.953395733345076 },
        { x: 25.12315657143847, y: -10.043135869338457 },
        { x: 25.076139857964904, y: -10.131097953402275 },
        { x: 25.025706017459413, y: -10.217146354378514 },
        { x: 24.971932815248465, y: -10.301148391869802 },
        { x: 24.91490316571236, y: -10.382974540822886 },
        { x: 24.854705004437108, y: -10.462498631246987 },
        { x: 24.791431152624085, y: -10.53959804275867 },
        { x: 24.725179173966637, y: -10.614153893653679 },
        { x: 24.656051224213826, y: -10.686051224213841 },
        { x: 24.584153893653678, y: -10.755179173966653 },
        { x: 24.509598042758682, y: -10.821431152624086 },
        { x: 24.432498631247, y: -10.884705004437095 },
        { x: 24.352974540822885, y: -10.944903165712375 },
        { x: 24.271148391869787, y: -11.001932815248466 },
        { x: 24.187146354378513, y: -11.0557060174594 },
        { x: 24.101097953402274, y: -11.106139857964905 },
        { x: 24.01313586933847, y: -11.153156571438458 },
        { x: 23.923395733345075, y: -11.19668366151572 },
        { x: 23.832015918207333, y: -11.236654012578668 },
        { x: 23.739137324976838, y: -11.273005993243117 },
        { x: 23.64490316571238, y: -11.305683551389691 },
        { x: 23.549458742657293, y: -11.334636300592265 },
        { x: 23.45295122419401, y: -11.359819597810102 },
        { x: 23.35552941792099, y: -11.381194612224206 },
        { x: 23.257343541202204, y: -11.398728385111653 },
        { x: 23.158544989542918, y: -11.412393880665519 },
        { x: 23.059286103148736, y: -11.422170027682157 },
        { x: 22.959719932028037, y: -11.428041752051442 },
        { x: 22.860000000000014, y: -11.430000000000007 },
      ]}
      layers={6}
      schematicDisabled
      placementDrcChecksDisabled
      routeRemaining={false}
      isViaInPadAllowed
      minTraceWidth={0.0889}
      minTraceToPadEdgeClearance={0.089}
      minViaEdgeToPadEdgeClearance={0.089}
      minPadEdgeToPadEdgeClearance={0.089}
      minViaPadDiameter={0.28}
      minViaHoleDiameter={0.15}
    >
      <chip
        name="U3"
        manufacturerPartNumber="LFE5U-25F-8MG285C"
        pinLabels={{
          pin1: ["BALL_B1"],
          pin2: ["BALL_C1"],
          pin3: ["BALL_D1"],
          pin4: ["BALL_F1"],
          pin5: ["BALL_G1"],
          pin6: ["BALL_H1"],
          pin7: ["BALL_J1"],
          pin8: ["BALL_K1"],
          pin9: ["BALL_L1"],
          pin10: ["BALL_M1"],
          pin11: ["BALL_N1"],
          pin12: ["BALL_R1"],
          pin13: ["BALL_T1"],
          pin14: ["BALL_U1"],
          pin15: ["BALL_A2"],
          pin16: ["BALL_B2"],
          pin17: ["BALL_C2"],
          pin18: ["BALL_D2"],
          pin19: ["BALL_F2"],
          pin20: ["BALL_G2"],
          pin21: ["BALL_H2"],
          pin22: ["BALL_J2"],
          pin23: ["BALL_K2"],
          pin24: ["BALL_L2"],
          pin25: ["BALL_M2"],
          pin26: ["BALL_N2"],
          pin27: ["BALL_R2"],
          pin28: ["BALL_T2"],
          pin29: ["BALL_U2"],
          pin30: ["BALL_V2"],
          pin31: ["BALL_A3"],
          pin32: ["BALL_B3"],
          pin33: ["BALL_C3"],
          pin34: ["BALL_D3"],
          pin35: ["BALL_F3"],
          pin36: ["BALL_G3"],
          pin37: ["BALL_H3"],
          pin38: ["BALL_J3"],
          pin39: ["BALL_K3"],
          pin40: ["BALL_L3"],
          pin41: ["BALL_M3"],
          pin42: ["BALL_N3"],
          pin43: ["BALL_R3"],
          pin44: ["BALL_T3"],
          pin45: ["BALL_U3"],
          pin46: ["BALL_V3"],
          pin47: ["BALL_A4"],
          pin48: ["BALL_B4"],
          pin49: ["BALL_C4"],
          pin50: ["BALL_D4"],
          pin51: ["BALL_F4"],
          pin52: ["BALL_G4"],
          pin53: ["BALL_H4"],
          pin54: ["BALL_J4"],
          pin55: ["BALL_K4"],
          pin56: ["BALL_L4"],
          pin57: ["BALL_M4"],
          pin58: ["BALL_N4"],
          pin59: ["BALL_T4"],
          pin60: ["BALL_U4"],
          pin61: ["BALL_V4"],
          pin62: ["BALL_E5"],
          pin63: ["BALL_F5"],
          pin64: ["BALL_G5"],
          pin65: ["BALL_H5"],
          pin66: ["BALL_J5"],
          pin67: ["BALL_K5"],
          pin68: ["BALL_L5"],
          pin69: ["BALL_M5"],
          pin70: ["BALL_N5"],
          pin71: ["BALL_P5"],
          pin72: ["BALL_T5"],
          pin73: ["BALL_U5"],
          pin74: ["BALL_V5"],
          pin75: ["BALL_A6"],
          pin76: ["BALL_B6"],
          pin77: ["BALL_C6"],
          pin78: ["BALL_D6"],
          pin79: ["BALL_E6"],
          pin80: ["BALL_F6"],
          pin81: ["BALL_G6"],
          pin82: ["BALL_H6"],
          pin83: ["BALL_J6"],
          pin84: ["BALL_K6"],
          pin85: ["BALL_L6"],
          pin86: ["BALL_M6"],
          pin87: ["BALL_N6"],
          pin88: ["BALL_P6"],
          pin89: ["BALL_T6"],
          pin90: ["BALL_U6"],
          pin91: ["BALL_V6"],
          pin92: ["BALL_A7"],
          pin93: ["BALL_B7"],
          pin94: ["BALL_C7"],
          pin95: ["BALL_D7"],
          pin96: ["BALL_E7"],
          pin97: ["BALL_F7"],
          pin98: ["BALL_G7"],
          pin99: ["BALL_H7"],
          pin100: ["BALL_J7"],
          pin101: ["BALL_K7"],
          pin102: ["BALL_L7"],
          pin103: ["BALL_M7"],
          pin104: ["BALL_N7"],
          pin105: ["BALL_P7"],
          pin106: ["BALL_T7"],
          pin107: ["BALL_U7"],
          pin108: ["BALL_V7"],
          pin109: ["BALL_A8"],
          pin110: ["BALL_B8"],
          pin111: ["BALL_C8"],
          pin112: ["BALL_D8"],
          pin113: ["BALL_E8"],
          pin114: ["BALL_F8"],
          pin115: ["BALL_G8"],
          pin116: ["BALL_H8"],
          pin117: ["BALL_J8"],
          pin118: ["BALL_K8"],
          pin119: ["BALL_L8"],
          pin120: ["BALL_M8"],
          pin121: ["BALL_N8"],
          pin122: ["BALL_P8"],
          pin123: ["BALL_T8"],
          pin124: ["BALL_U8"],
          pin125: ["BALL_V8"],
          pin126: ["BALL_A9"],
          pin127: ["BALL_B9"],
          pin128: ["BALL_C9"],
          pin129: ["BALL_D9"],
          pin130: ["BALL_E9"],
          pin131: ["BALL_F9"],
          pin132: ["BALL_G9"],
          pin133: ["BALL_H9"],
          pin134: ["BALL_J9"],
          pin135: ["BALL_K9"],
          pin136: ["BALL_L9"],
          pin137: ["BALL_M9"],
          pin138: ["BALL_N9"],
          pin139: ["BALL_P9"],
          pin140: ["BALL_T9"],
          pin141: ["BALL_U9"],
          pin142: ["BALL_V9"],
          pin143: ["BALL_A10"],
          pin144: ["BALL_B10"],
          pin145: ["BALL_C10"],
          pin146: ["BALL_D10"],
          pin147: ["BALL_E10"],
          pin148: ["BALL_F10"],
          pin149: ["BALL_G10"],
          pin150: ["BALL_H10"],
          pin151: ["BALL_J10"],
          pin152: ["BALL_K10"],
          pin153: ["BALL_L10"],
          pin154: ["BALL_M10"],
          pin155: ["BALL_N10"],
          pin156: ["BALL_P10"],
          pin157: ["BALL_R10"],
          pin158: ["BALL_T10"],
          pin159: ["BALL_U10"],
          pin160: ["BALL_V10"],
          pin161: ["BALL_A11"],
          pin162: ["BALL_B11"],
          pin163: ["BALL_C11"],
          pin164: ["BALL_D11"],
          pin165: ["BALL_E11"],
          pin166: ["BALL_F11"],
          pin167: ["BALL_G11"],
          pin168: ["BALL_H11"],
          pin169: ["BALL_J11"],
          pin170: ["BALL_K11"],
          pin171: ["BALL_L11"],
          pin172: ["BALL_M11"],
          pin173: ["BALL_N11"],
          pin174: ["BALL_P11"],
          pin175: ["BALL_T11"],
          pin176: ["BALL_U11"],
          pin177: ["BALL_V11"],
          pin178: ["BALL_A12"],
          pin179: ["BALL_B12"],
          pin180: ["BALL_C12"],
          pin181: ["BALL_D12"],
          pin182: ["BALL_E12"],
          pin183: ["BALL_F12"],
          pin184: ["BALL_G12"],
          pin185: ["BALL_H12"],
          pin186: ["BALL_J12"],
          pin187: ["BALL_K12"],
          pin188: ["BALL_L12"],
          pin189: ["BALL_M12"],
          pin190: ["BALL_N12"],
          pin191: ["BALL_P12"],
          pin192: ["BALL_T12"],
          pin193: ["BALL_U12"],
          pin194: ["BALL_V12"],
          pin195: ["BALL_A13"],
          pin196: ["BALL_B13"],
          pin197: ["BALL_C13"],
          pin198: ["BALL_D13"],
          pin199: ["BALL_E13"],
          pin200: ["BALL_F13"],
          pin201: ["BALL_G13"],
          pin202: ["BALL_H13"],
          pin203: ["BALL_J13"],
          pin204: ["BALL_K13"],
          pin205: ["BALL_L13"],
          pin206: ["BALL_M13"],
          pin207: ["BALL_N13"],
          pin208: ["BALL_P13"],
          pin209: ["BALL_T13"],
          pin210: ["BALL_U13"],
          pin211: ["BALL_V13"],
          pin212: ["BALL_E14"],
          pin213: ["BALL_F14"],
          pin214: ["BALL_G14"],
          pin215: ["BALL_H14"],
          pin216: ["BALL_J14"],
          pin217: ["BALL_K14"],
          pin218: ["BALL_L14"],
          pin219: ["BALL_M14"],
          pin220: ["BALL_N14"],
          pin221: ["BALL_P14"],
          pin222: ["BALL_T14"],
          pin223: ["BALL_U14"],
          pin224: ["BALL_V14"],
          pin225: ["BALL_A15"],
          pin226: ["BALL_B15"],
          pin227: ["BALL_C15"],
          pin228: ["BALL_D15"],
          pin229: ["BALL_F15"],
          pin230: ["BALL_G15"],
          pin231: ["BALL_H15"],
          pin232: ["BALL_J15"],
          pin233: ["BALL_K15"],
          pin234: ["BALL_L15"],
          pin235: ["BALL_M15"],
          pin236: ["BALL_N15"],
          pin237: ["BALL_T15"],
          pin238: ["BALL_U15"],
          pin239: ["BALL_V15"],
          pin240: ["BALL_A16"],
          pin241: ["BALL_B16"],
          pin242: ["BALL_C16"],
          pin243: ["BALL_D16"],
          pin244: ["BALL_F16"],
          pin245: ["BALL_G16"],
          pin246: ["BALL_H16"],
          pin247: ["BALL_J16"],
          pin248: ["BALL_K16"],
          pin249: ["BALL_L16"],
          pin250: ["BALL_M16"],
          pin251: ["BALL_N16"],
          pin252: ["BALL_R16"],
          pin253: ["BALL_T16"],
          pin254: ["BALL_U16"],
          pin255: ["BALL_V16"],
          pin256: ["BALL_A17"],
          pin257: ["BALL_B17"],
          pin258: ["BALL_C17"],
          pin259: ["BALL_D17"],
          pin260: ["BALL_F17"],
          pin261: ["BALL_G17"],
          pin262: ["BALL_H17"],
          pin263: ["BALL_J17"],
          pin264: ["BALL_K17"],
          pin265: ["BALL_L17"],
          pin266: ["BALL_M17"],
          pin267: ["BALL_N17"],
          pin268: ["BALL_R17"],
          pin269: ["BALL_T17"],
          pin270: ["BALL_U17"],
          pin271: ["BALL_V17"],
          pin272: ["BALL_B18"],
          pin273: ["BALL_C18"],
          pin274: ["BALL_D18"],
          pin275: ["BALL_F18"],
          pin276: ["BALL_G18"],
          pin277: ["BALL_H18"],
          pin278: ["BALL_J18"],
          pin279: ["BALL_K18"],
          pin280: ["BALL_L18"],
          pin281: ["BALL_M18"],
          pin282: ["BALL_N18"],
          pin283: ["BALL_R18"],
          pin284: ["BALL_T18"],
          pin285: ["BALL_U18"],
        }}
        pcbX={1.289999999999992}
        pcbY={2.0499989999999855}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={3.750000000000001}
              pcbY={4.249999999999999}
              portHints={["pin1"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.250000000000001}
              pcbY={4.249999999999999}
              portHints={["pin2"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.750000000000001}
              pcbY={4.249999999999999}
              portHints={["pin3"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000009}
              pcbY={4.25}
              portHints={["pin4"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000009}
              pcbY={4.25}
              portHints={["pin5"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000008}
              pcbY={4.25}
              portHints={["pin6"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2500000000000008}
              pcbY={4.25}
              portHints={["pin7"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.24999999999999922}
              pcbY={4.25}
              portHints={["pin8"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999992}
              pcbY={4.25}
              portHints={["pin9"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999991}
              pcbY={4.25}
              portHints={["pin10"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999991}
              pcbY={4.25}
              portHints={["pin11"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.749999999999999}
              pcbY={4.250000000000001}
              portHints={["pin12"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.249999999999999}
              pcbY={4.250000000000001}
              portHints={["pin13"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.749999999999999}
              pcbY={4.250000000000001}
              portHints={["pin14"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.250000000000001}
              pcbY={3.749999999999999}
              portHints={["pin15"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.750000000000001}
              pcbY={3.749999999999999}
              portHints={["pin16"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.250000000000001}
              pcbY={3.7499999999999996}
              portHints={["pin17"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.750000000000001}
              pcbY={3.7499999999999996}
              portHints={["pin18"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000007}
              pcbY={3.7499999999999996}
              portHints={["pin19"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000007}
              pcbY={3.7499999999999996}
              portHints={["pin20"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000007}
              pcbY={3.75}
              portHints={["pin21"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.25000000000000067}
              pcbY={3.75}
              portHints={["pin22"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2499999999999993}
              pcbY={3.75}
              portHints={["pin23"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999993}
              pcbY={3.75}
              portHints={["pin24"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999993}
              pcbY={3.7500000000000004}
              portHints={["pin25"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999993}
              pcbY={3.7500000000000004}
              portHints={["pin26"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.749999999999999}
              pcbY={3.7500000000000004}
              portHints={["pin27"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.249999999999999}
              pcbY={3.7500000000000004}
              portHints={["pin28"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.749999999999999}
              pcbY={3.750000000000001}
              portHints={["pin29"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.249999999999999}
              pcbY={3.750000000000001}
              portHints={["pin30"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.250000000000001}
              pcbY={3.249999999999999}
              portHints={["pin31"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7500000000000004}
              pcbY={3.249999999999999}
              portHints={["pin32"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2500000000000004}
              pcbY={3.2499999999999996}
              portHints={["pin33"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7500000000000004}
              pcbY={3.2499999999999996}
              portHints={["pin34"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000007}
              pcbY={3.2499999999999996}
              portHints={["pin35"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000007}
              pcbY={3.2499999999999996}
              portHints={["pin36"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000006}
              pcbY={3.25}
              portHints={["pin37"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2500000000000006}
              pcbY={3.25}
              portHints={["pin38"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2499999999999994}
              pcbY={3.25}
              portHints={["pin39"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999994}
              pcbY={3.25}
              portHints={["pin40"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999993}
              pcbY={3.2500000000000004}
              portHints={["pin41"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999993}
              pcbY={3.2500000000000004}
              portHints={["pin42"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.7499999999999996}
              pcbY={3.2500000000000004}
              portHints={["pin43"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2499999999999996}
              pcbY={3.2500000000000004}
              portHints={["pin44"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7499999999999996}
              pcbY={3.250000000000001}
              portHints={["pin45"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.249999999999999}
              pcbY={3.250000000000001}
              portHints={["pin46"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.250000000000001}
              pcbY={2.749999999999999}
              portHints={["pin47"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7500000000000004}
              pcbY={2.749999999999999}
              portHints={["pin48"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2500000000000004}
              pcbY={2.7499999999999996}
              portHints={["pin49"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7500000000000004}
              pcbY={2.7499999999999996}
              portHints={["pin50"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000004}
              pcbY={2.7499999999999996}
              portHints={["pin51"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000004}
              pcbY={2.7499999999999996}
              portHints={["pin52"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000006}
              pcbY={2.75}
              portHints={["pin53"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2500000000000005}
              pcbY={2.75}
              portHints={["pin54"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2499999999999995}
              pcbY={2.75}
              portHints={["pin55"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999994}
              pcbY={2.75}
              portHints={["pin56"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999996}
              pcbY={2.7500000000000004}
              portHints={["pin57"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999996}
              pcbY={2.7500000000000004}
              portHints={["pin58"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2499999999999996}
              pcbY={2.7500000000000004}
              portHints={["pin59"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7499999999999996}
              pcbY={2.750000000000001}
              portHints={["pin60"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.249999999999999}
              pcbY={2.750000000000001}
              portHints={["pin61"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.2500000000000004}
              pcbY={2.2499999999999996}
              portHints={["pin62"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000004}
              pcbY={2.2499999999999996}
              portHints={["pin63"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000004}
              pcbY={2.2499999999999996}
              portHints={["pin64"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000004}
              pcbY={2.25}
              portHints={["pin65"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2500000000000004}
              pcbY={2.25}
              portHints={["pin66"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.24999999999999958}
              pcbY={2.25}
              portHints={["pin67"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999996}
              pcbY={2.25}
              portHints={["pin68"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999996}
              pcbY={2.2500000000000004}
              portHints={["pin69"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999996}
              pcbY={2.2500000000000004}
              portHints={["pin70"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.2499999999999996}
              pcbY={2.2500000000000004}
              portHints={["pin71"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2499999999999996}
              pcbY={2.2500000000000004}
              portHints={["pin72"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7499999999999996}
              pcbY={2.250000000000001}
              portHints={["pin73"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={2.250000000000001}
              portHints={["pin74"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={1.7499999999999991}
              portHints={["pin75"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7500000000000004}
              pcbY={1.7499999999999993}
              portHints={["pin76"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2500000000000004}
              pcbY={1.7499999999999993}
              portHints={["pin77"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7500000000000004}
              pcbY={1.7499999999999996}
              portHints={["pin78"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.2500000000000004}
              pcbY={1.7499999999999996}
              portHints={["pin79"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000002}
              pcbY={1.7499999999999998}
              portHints={["pin80"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000002}
              pcbY={1.7499999999999998}
              portHints={["pin81"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000003}
              pcbY={1.7499999999999998}
              portHints={["pin82"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.25000000000000033}
              pcbY={1.75}
              portHints={["pin83"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.24999999999999967}
              pcbY={1.75}
              portHints={["pin84"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999997}
              pcbY={1.7500000000000002}
              portHints={["pin85"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999998}
              pcbY={1.7500000000000002}
              portHints={["pin86"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999998}
              pcbY={1.7500000000000002}
              portHints={["pin87"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.2499999999999996}
              pcbY={1.7500000000000004}
              portHints={["pin88"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2499999999999996}
              pcbY={1.7500000000000007}
              portHints={["pin89"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7499999999999996}
              pcbY={1.7500000000000007}
              portHints={["pin90"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={1.7500000000000009}
              portHints={["pin91"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={1.2499999999999991}
              portHints={["pin92"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7500000000000004}
              pcbY={1.2499999999999993}
              portHints={["pin93"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2500000000000004}
              pcbY={1.2499999999999993}
              portHints={["pin94"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7500000000000004}
              pcbY={1.2499999999999996}
              portHints={["pin95"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.2500000000000004}
              pcbY={1.2499999999999996}
              portHints={["pin96"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000002}
              pcbY={1.2499999999999998}
              portHints={["pin97"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000002}
              pcbY={1.2499999999999998}
              portHints={["pin98"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000002}
              pcbY={1.2499999999999998}
              portHints={["pin99"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2500000000000002}
              pcbY={1.25}
              portHints={["pin100"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.24999999999999978}
              pcbY={1.25}
              portHints={["pin101"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999998}
              pcbY={1.2500000000000002}
              portHints={["pin102"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999998}
              pcbY={1.2500000000000002}
              portHints={["pin103"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999998}
              pcbY={1.2500000000000002}
              portHints={["pin104"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.2499999999999996}
              pcbY={1.2500000000000004}
              portHints={["pin105"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2499999999999996}
              pcbY={1.2500000000000007}
              portHints={["pin106"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7499999999999996}
              pcbY={1.2500000000000007}
              portHints={["pin107"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={1.2500000000000009}
              portHints={["pin108"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={0.7499999999999992}
              portHints={["pin109"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.75}
              pcbY={0.7499999999999993}
              portHints={["pin110"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.25}
              pcbY={0.7499999999999994}
              portHints={["pin111"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.75}
              pcbY={0.7499999999999994}
              portHints={["pin112"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.25}
              pcbY={0.7499999999999996}
              portHints={["pin113"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7500000000000002}
              pcbY={0.7499999999999997}
              portHints={["pin114"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2500000000000002}
              pcbY={0.7499999999999998}
              portHints={["pin115"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7500000000000001}
              pcbY={0.7499999999999999}
              portHints={["pin116"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2500000000000001}
              pcbY={0.75}
              portHints={["pin117"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.24999999999999986}
              pcbY={0.75}
              portHints={["pin118"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7499999999999999}
              pcbY={0.7500000000000001}
              portHints={["pin119"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2499999999999998}
              pcbY={0.7500000000000002}
              portHints={["pin120"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7499999999999998}
              pcbY={0.7500000000000003}
              portHints={["pin121"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.25}
              pcbY={0.7500000000000004}
              portHints={["pin122"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.25}
              pcbY={0.7500000000000006}
              portHints={["pin123"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.75}
              pcbY={0.7500000000000007}
              portHints={["pin124"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={0.7500000000000008}
              portHints={["pin125"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={0.24999999999999922}
              portHints={["pin126"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.75}
              pcbY={0.2499999999999993}
              portHints={["pin127"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.25}
              pcbY={0.2499999999999994}
              portHints={["pin128"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.75}
              pcbY={0.2499999999999995}
              portHints={["pin129"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.25}
              pcbY={0.24999999999999958}
              portHints={["pin130"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.75}
              pcbY={0.24999999999999967}
              portHints={["pin131"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.25}
              pcbY={0.24999999999999978}
              portHints={["pin132"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.75}
              pcbY={0.24999999999999986}
              portHints={["pin133"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.25000000000000006}
              pcbY={0.24999999999999994}
              portHints={["pin134"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.24999999999999994}
              pcbY={0.25000000000000006}
              portHints={["pin135"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.75}
              pcbY={0.2500000000000001}
              portHints={["pin136"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.25}
              pcbY={0.2500000000000002}
              portHints={["pin137"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.75}
              pcbY={0.25000000000000033}
              portHints={["pin138"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.25}
              pcbY={0.2500000000000004}
              portHints={["pin139"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.25}
              pcbY={0.2500000000000006}
              portHints={["pin140"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.75}
              pcbY={0.25000000000000067}
              portHints={["pin141"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={0.2500000000000008}
              portHints={["pin142"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={-0.2500000000000008}
              portHints={["pin143"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.75}
              pcbY={-0.25000000000000067}
              portHints={["pin144"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.25}
              pcbY={-0.2500000000000006}
              portHints={["pin145"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.75}
              pcbY={-0.2500000000000005}
              portHints={["pin146"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.25}
              pcbY={-0.2500000000000004}
              portHints={["pin147"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.75}
              pcbY={-0.25000000000000033}
              portHints={["pin148"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.25}
              pcbY={-0.2500000000000002}
              portHints={["pin149"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.75}
              pcbY={-0.2500000000000001}
              portHints={["pin150"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.24999999999999994}
              pcbY={-0.25000000000000006}
              portHints={["pin151"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.25000000000000006}
              pcbY={-0.24999999999999994}
              portHints={["pin152"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.75}
              pcbY={-0.24999999999999986}
              portHints={["pin153"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.25}
              pcbY={-0.24999999999999978}
              portHints={["pin154"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.75}
              pcbY={-0.24999999999999967}
              portHints={["pin155"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.25}
              pcbY={-0.24999999999999958}
              portHints={["pin156"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.75}
              pcbY={-0.2499999999999995}
              portHints={["pin157"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.25}
              pcbY={-0.2499999999999994}
              portHints={["pin158"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.75}
              pcbY={-0.2499999999999993}
              portHints={["pin159"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={-0.24999999999999922}
              portHints={["pin160"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={-0.7500000000000008}
              portHints={["pin161"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.75}
              pcbY={-0.7500000000000007}
              portHints={["pin162"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.25}
              pcbY={-0.7500000000000006}
              portHints={["pin163"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.75}
              pcbY={-0.7500000000000006}
              portHints={["pin164"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.25}
              pcbY={-0.7500000000000004}
              portHints={["pin165"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999998}
              pcbY={-0.7500000000000003}
              portHints={["pin166"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999998}
              pcbY={-0.7500000000000002}
              portHints={["pin167"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999999}
              pcbY={-0.7500000000000001}
              portHints={["pin168"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.24999999999999986}
              pcbY={-0.75}
              portHints={["pin169"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2500000000000001}
              pcbY={-0.75}
              portHints={["pin170"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000001}
              pcbY={-0.7499999999999999}
              portHints={["pin171"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000002}
              pcbY={-0.7499999999999998}
              portHints={["pin172"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000002}
              pcbY={-0.7499999999999997}
              portHints={["pin173"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.25}
              pcbY={-0.7499999999999996}
              portHints={["pin174"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.25}
              pcbY={-0.7499999999999994}
              portHints={["pin175"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.75}
              pcbY={-0.7499999999999993}
              portHints={["pin176"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={-0.7499999999999992}
              portHints={["pin177"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={-1.2500000000000009}
              portHints={["pin178"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7499999999999996}
              pcbY={-1.2500000000000007}
              portHints={["pin179"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2499999999999996}
              pcbY={-1.2500000000000007}
              portHints={["pin180"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7499999999999996}
              pcbY={-1.2500000000000004}
              portHints={["pin181"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.2499999999999996}
              pcbY={-1.2500000000000004}
              portHints={["pin182"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999998}
              pcbY={-1.2500000000000002}
              portHints={["pin183"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999998}
              pcbY={-1.2500000000000002}
              portHints={["pin184"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999998}
              pcbY={-1.2500000000000002}
              portHints={["pin185"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.24999999999999978}
              pcbY={-1.25}
              portHints={["pin186"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2500000000000002}
              pcbY={-1.25}
              portHints={["pin187"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000002}
              pcbY={-1.2499999999999998}
              portHints={["pin188"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000002}
              pcbY={-1.2499999999999998}
              portHints={["pin189"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000002}
              pcbY={-1.2499999999999998}
              portHints={["pin190"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.2500000000000004}
              pcbY={-1.2499999999999996}
              portHints={["pin191"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2500000000000004}
              pcbY={-1.2499999999999993}
              portHints={["pin192"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7500000000000004}
              pcbY={-1.2499999999999993}
              portHints={["pin193"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={-1.2499999999999991}
              portHints={["pin194"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.25}
              pcbY={-1.7500000000000009}
              portHints={["pin195"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7499999999999996}
              pcbY={-1.7500000000000007}
              portHints={["pin196"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2499999999999996}
              pcbY={-1.7500000000000007}
              portHints={["pin197"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7499999999999996}
              pcbY={-1.7500000000000004}
              portHints={["pin198"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.2499999999999996}
              pcbY={-1.7500000000000004}
              portHints={["pin199"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999998}
              pcbY={-1.7500000000000002}
              portHints={["pin200"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999998}
              pcbY={-1.7500000000000002}
              portHints={["pin201"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999997}
              pcbY={-1.7500000000000002}
              portHints={["pin202"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.24999999999999967}
              pcbY={-1.75}
              portHints={["pin203"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.25000000000000033}
              pcbY={-1.75}
              portHints={["pin204"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000003}
              pcbY={-1.7499999999999998}
              portHints={["pin205"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000002}
              pcbY={-1.7499999999999998}
              portHints={["pin206"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000002}
              pcbY={-1.7499999999999998}
              portHints={["pin207"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.2500000000000004}
              pcbY={-1.7499999999999996}
              portHints={["pin208"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2500000000000004}
              pcbY={-1.7499999999999993}
              portHints={["pin209"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7500000000000004}
              pcbY={-1.7499999999999993}
              portHints={["pin210"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={-1.7499999999999991}
              portHints={["pin211"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.2499999999999996}
              pcbY={-2.2500000000000004}
              portHints={["pin212"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999996}
              pcbY={-2.2500000000000004}
              portHints={["pin213"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999996}
              pcbY={-2.2500000000000004}
              portHints={["pin214"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999996}
              pcbY={-2.25}
              portHints={["pin215"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.24999999999999958}
              pcbY={-2.25}
              portHints={["pin216"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2500000000000004}
              pcbY={-2.25}
              portHints={["pin217"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000004}
              pcbY={-2.25}
              portHints={["pin218"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000004}
              pcbY={-2.2499999999999996}
              portHints={["pin219"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000004}
              pcbY={-2.2499999999999996}
              portHints={["pin220"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.2500000000000004}
              pcbY={-2.2499999999999996}
              portHints={["pin221"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2500000000000004}
              pcbY={-2.2499999999999996}
              portHints={["pin222"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7500000000000004}
              pcbY={-2.249999999999999}
              portHints={["pin223"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.25}
              pcbY={-2.249999999999999}
              portHints={["pin224"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.249999999999999}
              pcbY={-2.750000000000001}
              portHints={["pin225"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7499999999999996}
              pcbY={-2.750000000000001}
              portHints={["pin226"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2499999999999996}
              pcbY={-2.7500000000000004}
              portHints={["pin227"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7499999999999996}
              pcbY={-2.7500000000000004}
              portHints={["pin228"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999996}
              pcbY={-2.7500000000000004}
              portHints={["pin229"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999996}
              pcbY={-2.7500000000000004}
              portHints={["pin230"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999994}
              pcbY={-2.75}
              portHints={["pin231"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2499999999999995}
              pcbY={-2.75}
              portHints={["pin232"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2500000000000005}
              pcbY={-2.75}
              portHints={["pin233"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000006}
              pcbY={-2.75}
              portHints={["pin234"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000004}
              pcbY={-2.7499999999999996}
              portHints={["pin235"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000004}
              pcbY={-2.7499999999999996}
              portHints={["pin236"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2500000000000004}
              pcbY={-2.7499999999999996}
              portHints={["pin237"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7500000000000004}
              pcbY={-2.749999999999999}
              portHints={["pin238"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.250000000000001}
              pcbY={-2.749999999999999}
              portHints={["pin239"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.249999999999999}
              pcbY={-3.250000000000001}
              portHints={["pin240"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.7499999999999996}
              pcbY={-3.250000000000001}
              portHints={["pin241"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.2499999999999996}
              pcbY={-3.2500000000000004}
              portHints={["pin242"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.7499999999999996}
              pcbY={-3.2500000000000004}
              portHints={["pin243"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999993}
              pcbY={-3.2500000000000004}
              portHints={["pin244"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999993}
              pcbY={-3.2500000000000004}
              portHints={["pin245"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999994}
              pcbY={-3.25}
              portHints={["pin246"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2499999999999994}
              pcbY={-3.25}
              portHints={["pin247"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2500000000000006}
              pcbY={-3.25}
              portHints={["pin248"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000006}
              pcbY={-3.25}
              portHints={["pin249"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000007}
              pcbY={-3.2499999999999996}
              portHints={["pin250"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000007}
              pcbY={-3.2499999999999996}
              portHints={["pin251"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.7500000000000004}
              pcbY={-3.2499999999999996}
              portHints={["pin252"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.2500000000000004}
              pcbY={-3.2499999999999996}
              portHints={["pin253"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.7500000000000004}
              pcbY={-3.249999999999999}
              portHints={["pin254"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.250000000000001}
              pcbY={-3.249999999999999}
              portHints={["pin255"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={4.249999999999999}
              pcbY={-3.750000000000001}
              portHints={["pin256"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.749999999999999}
              pcbY={-3.750000000000001}
              portHints={["pin257"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.249999999999999}
              pcbY={-3.7500000000000004}
              portHints={["pin258"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.749999999999999}
              pcbY={-3.7500000000000004}
              portHints={["pin259"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999993}
              pcbY={-3.7500000000000004}
              portHints={["pin260"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999993}
              pcbY={-3.7500000000000004}
              portHints={["pin261"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999993}
              pcbY={-3.75}
              portHints={["pin262"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.2499999999999993}
              pcbY={-3.75}
              portHints={["pin263"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.25000000000000067}
              pcbY={-3.75}
              portHints={["pin264"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000007}
              pcbY={-3.75}
              portHints={["pin265"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000007}
              pcbY={-3.7499999999999996}
              portHints={["pin266"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000007}
              pcbY={-3.7499999999999996}
              portHints={["pin267"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.750000000000001}
              pcbY={-3.7499999999999996}
              portHints={["pin268"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.250000000000001}
              pcbY={-3.7499999999999996}
              portHints={["pin269"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.750000000000001}
              pcbY={-3.749999999999999}
              portHints={["pin270"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-4.250000000000001}
              pcbY={-3.749999999999999}
              portHints={["pin271"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.749999999999999}
              pcbY={-4.250000000000001}
              portHints={["pin272"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={3.249999999999999}
              pcbY={-4.250000000000001}
              portHints={["pin273"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={2.749999999999999}
              pcbY={-4.250000000000001}
              portHints={["pin274"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.7499999999999991}
              pcbY={-4.25}
              portHints={["pin275"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={1.2499999999999991}
              pcbY={-4.25}
              portHints={["pin276"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.7499999999999992}
              pcbY={-4.25}
              portHints={["pin277"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={0.24999999999999922}
              pcbY={-4.25}
              portHints={["pin278"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.2500000000000008}
              pcbY={-4.25}
              portHints={["pin279"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-0.7500000000000008}
              pcbY={-4.25}
              portHints={["pin280"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.2500000000000009}
              pcbY={-4.25}
              portHints={["pin281"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-1.7500000000000009}
              pcbY={-4.25}
              portHints={["pin282"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-2.750000000000001}
              pcbY={-4.249999999999999}
              portHints={["pin283"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.250000000000001}
              pcbY={-4.249999999999999}
              portHints={["pin284"]}
              shape="circle"
              radius={0.115}
            />
            <smtpad
              pcbX={-3.750000000000001}
              pcbY={-4.249999999999999}
              portHints={["pin285"]}
              shape="circle"
              radius={0.115}
            />
          </footprint>
        }
      />
      <chip
        name="R51"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-2.799999999999983}
        pcbY={4.069999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R50"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-3.375}
        pcbY={4.069999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R49"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-3.9499999999999886}
        pcbY={4.069999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R48"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-3.799999999999983}
        pcbY={2.1699999999999875}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R46"
        manufacturerPartNumber="5.1k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-2.625}
        pcbY={6.069999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R45"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-1.6999999999999886}
        pcbY={6.0449999999999875}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R44"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-1.0749999999999886}
        pcbY={6.0449999999999875}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R43"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-18}
        pcbY={8.569999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R42"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-17.400000000000006}
        pcbY={8.569999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R41"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-16.799999999999983}
        pcbY={8.569999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R40"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-16.19999999999999}
        pcbY={8.569999999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R39"
        manufacturerPartNumber="4.7k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-3.405000000000001}
        pcbY={-5.590000000000018}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R38"
        manufacturerPartNumber="82k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-14.174999999999983}
        pcbY={-5.730000000000018}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R37"
        manufacturerPartNumber="360k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-13.125}
        pcbY={-6.0800000000000125}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R36"
        manufacturerPartNumber="DNP"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-7.875}
        pcbY={-7.75500000000001}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R35"
        manufacturerPartNumber="120k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-9.025000000000006}
        pcbY={0.9449999999999932}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R34"
        manufacturerPartNumber="150k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-8.299999999999983}
        pcbY={2.444999999999993}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R33"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-12.471398999999991}
        pcbY={0.825499999999991}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R32"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-12.471399999999988}
        pcbY={2.2382999999999953}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R31"
        manufacturerPartNumber="1.5k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={3.8499999999999943}
        pcbY={-5.4550000000000125}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R30"
        manufacturerPartNumber="4.7k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-3.405000000000001}
        pcbY={-4.965000000000018}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R29"
        manufacturerPartNumber="20R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-2.4329999999999927}
        pcbY={8.224999999999994}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R28"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-14.182999999999993}
        pcbY={6.824999999999989}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R27"
        manufacturerPartNumber="4.7k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-2.5250000000000057}
        pcbY={2.5449999999999875}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R26"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-17.74799999999999}
        pcbY={1.284998999999985}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R25"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-16.94999999999999}
        pcbY={-4.50500000000001}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R24"
        manufacturerPartNumber="3.57k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-19.799999999999983}
        pcbY={5.3799999999999955}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R23"
        manufacturerPartNumber="4.7k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-19.799999999999983}
        pcbY={6.179999999999993}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R22"
        manufacturerPartNumber="1.5k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-19.799999999999983}
        pcbY={6.97999999999999}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R21"
        manufacturerPartNumber="20R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-2.4329999999999927}
        pcbY={7.599999999999994}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R20"
        manufacturerPartNumber="1.5k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-0.9099999999999966}
        pcbY={7.599999999999994}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R18"
        manufacturerPartNumber="DNP"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-10.625}
        pcbY={-2.430000000000007}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R17"
        manufacturerPartNumber="100k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-10.775000000000006}
        pcbY={-6.00500000000001}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R16"
        manufacturerPartNumber="5.1k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-21.275000000000006}
        pcbY={5.319999999999993}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R15"
        manufacturerPartNumber="120k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-9.724999999999994}
        pcbY={-5.655000000000015}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R14"
        manufacturerPartNumber="5.1k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-21.299999999999983}
        pcbY={-5.3300000000000125}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R13"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={18.400000000000006}
        pcbY={-0.5050000000000097}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R12"
        manufacturerPartNumber="4.32k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-17.74799999999999}
        pcbY={1.9199999999999875}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R11"
        manufacturerPartNumber="3.09k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-12.830999999999989}
        pcbY={-0.5080000000000098}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R10"
        manufacturerPartNumber="56.2k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-15.799999999999983}
        pcbY={1.0699999999999932}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R9"
        manufacturerPartNumber="3.57k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-17.74799999999999}
        pcbY={2.569999999999993}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R8"
        manufacturerPartNumber="4.7k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-13.338999999999999}
        pcbY={-2.413000000000011}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R7"
        manufacturerPartNumber="10k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-17.65299999999999}
        pcbY={-3.5700000000000074}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R6"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-4.00800000000001}
        pcbY={-0.45000000000001705}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R5"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={18.400000000000006}
        pcbY={0.1699999999999875}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R4"
        manufacturerPartNumber="4.7k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={23.590000000000003}
        pcbY={0.34999899999998263}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R3"
        manufacturerPartNumber="51R"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-3.3329999999999984}
        pcbY={-0.45000000000001705}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R2"
        manufacturerPartNumber="1k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={21.02000000000001}
        pcbY={2.799999999999983}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="R1"
        manufacturerPartNumber="1k"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={21.03}
        pcbY={3.509999999999991}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C76"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={23.590000000000003}
        pcbY={-0.40000100000001737}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C75"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={8.717000000000013}
        pcbY={2.1999999999999886}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C74"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={9.942000000000007}
        pcbY={0.8999999999999915}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C71"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-12.712699999999984}
        pcbY={-8.496300000000005}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C70"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-18.833}
        pcbY={7.5249999999999915}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C69"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={3.1599999999999966}
        pcbY={-5.450000000000017}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C68"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={3.619400000000013}
        pcbY={4.025899999999993}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C67"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-2.489299999999986}
        pcbY={1.5493999999999915}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C66"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-0.960000000000008}
        pcbY={-1.600001000000006}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C65"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={0.6400000000000148}
        pcbY={4.0499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C64"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={3.1899999999999977}
        pcbY={-1.9000010000000174}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C63"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-1.710000000000008}
        pcbY={4.5499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C62"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={2.6288000000000125}
        pcbY={2.7558999999999827}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C61"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={1.789999999999992}
        pcbY={4.749998999999988}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C60"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={2.740000000000009}
        pcbY={1.5499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C59"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={4.6480999999999995}
        pcbY={2.9971999999999923}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C58"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={1.289999999999992}
        pcbY={2.9999989999999883}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C57"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-0.21000000000000796}
        pcbY={0.44999899999999116}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C56"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={0.2400000000000091}
        pcbY={3.0499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C55"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={3.740000000000009}
        pcbY={0.5499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C54"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={0.18999999999999773}
        pcbY={2.0499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C53"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-1.710000000000008}
        pcbY={-0.45000100000001453}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C52"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-0.10999999999998522}
        pcbY={5.5499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C51"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-1.710000000000008}
        pcbY={3.399998999999994}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C50"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={1.289999999999992}
        pcbY={1.4999989999999883}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C49"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={3.289999999999992}
        pcbY={2.730499999999992}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C48"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={1.9557000000000073}
        pcbY={2.768599999999992}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C33"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={11.75}
        pcbY={-6.340000000000018}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C32"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={18.875}
        pcbY={2.961999999999989}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C31"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={19.060000000000002}
        pcbY={-5.470000000000013}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C30"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={9.259999999999991}
        pcbY={-5.970000000000013}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C28"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={2.7920000000000016}
        pcbY={5.8419999999999845}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C27"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={19.599999999999994}
        pcbY={0.5699999999999932}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C26"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={4.439999999999998}
        pcbY={-3.800001000000009}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C25"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={1.3400000000000034}
        pcbY={-2.050001000000009}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={5.878304635907295e-17}
              pcbY={0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-5.878304635907295e-17}
              pcbY={-0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C20"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={1.0900000000000034}
        pcbY={0.04999899999998547}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C19"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={4.1200000000000045}
        pcbY={-0.45000100000001453}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C18"
        manufacturerPartNumber="10pF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-13.125}
        pcbY={-5.355000000000018}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C10"
        manufacturerPartNumber="10pF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-9.024999000000008}
        pcbY={2.444999999999993}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C5"
        manufacturerPartNumber="10pF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={-10.775000000000006}
        pcbY={-5.280000000000015}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32}
              pcbY={-3.91886975727153e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32}
              pcbY={3.91886975727153e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C4"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={5.38300000000001}
        pcbY={5.789999999999992}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C2"
        manufacturerPartNumber="100nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={21.039999999999992}
        pcbY={5.099999999999994}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.32}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="C1"
        manufacturerPartNumber="10nF"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={3.9919999999999902}
        pcbY={5.789999999999992}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-1.959434878635765e-17}
              pcbY={-0.32}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={1.959434878635765e-17}
              pcbY={0.32}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.46}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="TP31"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={21.5}
        pcbY={3.4699999999999847}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <chip
        name="J5"
        manufacturerPartNumber="JST"
        pinLabels={{ pin1: ["BALL_MP"], pin2: ["BALL_2"], pin3: ["BALL_1"] }}
        pcbX={-14.699999999999989}
        pcbY={4.069999999999993}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={3.3}
              pcbY={5}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.6}
              height={4}
              ccwRotation={0}
              cornerRadius={0.24960000000000002}
            />
            <smtpad
              pcbX={-3.3}
              pcbY={5}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.6}
              height={4}
              ccwRotation={0}
              cornerRadius={0.24960000000000002}
            />
            <smtpad
              pcbX={1}
              pcbY={-0.5}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.8}
              height={3.8}
              ccwRotation={0}
              cornerRadius={0.2}
            />
            <smtpad
              pcbX={-1}
              pcbY={-0.5}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.8}
              height={3.8}
              ccwRotation={0}
              cornerRadius={0.2}
            />
          </footprint>
        }
      />
      <chip
        name="U10"
        manufacturerPartNumber="NCP115-2.5"
        pinLabels={{
          pin1: ["BALL_2"],
          pin2: ["BALL_3"],
          pin3: ["BALL_4"],
          pin4: ["BALL_1"],
        }}
        pcbX={-4.694999999999993}
        pcbY={-7.110000000000014}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.58}
              height={0.58}
              ccwRotation={225}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.43000000000000005}
              pcbY={0.32499999999999996}
              portHints={["pin1"]}
              shape="polygon"
              points={[
                { x: -0.020711000000000018, y: -0.155 },
                { x: 0.22999999999999998, y: -0.15500000000000003 },
                { x: 0.23000000000000004, y: 0.15499999999999997 },
                { x: -0.22999999999999998, y: 0.15500000000000003 },
                { x: -0.23, y: 0.054289000000000025 },
              ]}
            />
            <smtpad
              pcbX={-0.42999999999999994}
              pcbY={0.32500000000000007}
              portHints={["pin2"]}
              shape="polygon"
              points={[
                { x: -0.23000000000000004, y: -0.15499999999999997 },
                { x: 0.020710999999999983, y: -0.155 },
                { x: 0.23, y: 0.05428899999999997 },
                { x: 0.23000000000000004, y: 0.15499999999999997 },
                { x: -0.22999999999999998, y: 0.15500000000000003 },
              ]}
            />
            <smtpad
              pcbX={-0.43000000000000005}
              pcbY={-0.32499999999999996}
              portHints={["pin3"]}
              shape="polygon"
              points={[
                { x: 0.23, y: -0.054289000000000025 },
                { x: 0.020711000000000018, y: 0.155 },
                { x: -0.22999999999999998, y: 0.15500000000000003 },
                { x: -0.23000000000000004, y: -0.15499999999999997 },
                { x: 0.22999999999999998, y: -0.15500000000000003 },
              ]}
            />
            <smtpad
              pcbX={0.42999999999999994}
              pcbY={-0.32500000000000007}
              portHints={["pin4"]}
              shape="polygon"
              points={[
                { x: 0.22999999999999998, y: -0.15500000000000003 },
                { x: 0.23000000000000004, y: 0.15499999999999997 },
                { x: -0.020710999999999983, y: 0.155 },
                { x: -0.23, y: -0.05428899999999997 },
                { x: -0.23000000000000004, y: -0.15499999999999997 },
              ]}
            />
          </footprint>
        }
      />
      <chip
        name="U4"
        manufacturerPartNumber="MT41K64M16TW-107_J-TR"
        pinLabels={{
          pin1: ["BALL_T9"],
          pin2: ["BALL_T8"],
          pin3: ["BALL_T7"],
          pin4: ["BALL_T3"],
          pin5: ["BALL_T2"],
          pin6: ["BALL_T1"],
          pin7: ["BALL_R9"],
          pin8: ["BALL_R8"],
          pin9: ["BALL_R7"],
          pin10: ["BALL_R3"],
          pin11: ["BALL_R2"],
          pin12: ["BALL_R1"],
          pin13: ["BALL_P9"],
          pin14: ["BALL_P8"],
          pin15: ["BALL_P7"],
          pin16: ["BALL_P3"],
          pin17: ["BALL_P2"],
          pin18: ["BALL_P1"],
          pin19: ["BALL_N9"],
          pin20: ["BALL_N8"],
          pin21: ["BALL_N7"],
          pin22: ["BALL_N3"],
          pin23: ["BALL_N2"],
          pin24: ["BALL_N1"],
          pin25: ["BALL_M9"],
          pin26: ["BALL_M8"],
          pin27: ["BALL_M7"],
          pin28: ["BALL_M3"],
          pin29: ["BALL_M2"],
          pin30: ["BALL_M1"],
          pin31: ["BALL_L9"],
          pin32: ["BALL_L8"],
          pin33: ["BALL_L7"],
          pin34: ["BALL_L3"],
          pin35: ["BALL_L2"],
          pin36: ["BALL_L1"],
          pin37: ["BALL_K9"],
          pin38: ["BALL_K8"],
          pin39: ["BALL_K7"],
          pin40: ["BALL_K3"],
          pin41: ["BALL_K2"],
          pin42: ["BALL_K1"],
          pin43: ["BALL_J9"],
          pin44: ["BALL_J8"],
          pin45: ["BALL_J7"],
          pin46: ["BALL_J3"],
          pin47: ["BALL_J2"],
          pin48: ["BALL_J1"],
          pin49: ["BALL_H9"],
          pin50: ["BALL_H8"],
          pin51: ["BALL_H7"],
          pin52: ["BALL_H3"],
          pin53: ["BALL_H2"],
          pin54: ["BALL_H1"],
          pin55: ["BALL_G9"],
          pin56: ["BALL_G8"],
          pin57: ["BALL_G7"],
          pin58: ["BALL_G3"],
          pin59: ["BALL_G2"],
          pin60: ["BALL_G1"],
          pin61: ["BALL_F9"],
          pin62: ["BALL_F8"],
          pin63: ["BALL_F7"],
          pin64: ["BALL_F3"],
          pin65: ["BALL_F2"],
          pin66: ["BALL_F1"],
          pin67: ["BALL_E9"],
          pin68: ["BALL_E8"],
          pin69: ["BALL_E7"],
          pin70: ["BALL_E3"],
          pin71: ["BALL_E2"],
          pin72: ["BALL_E1"],
          pin73: ["BALL_D9"],
          pin74: ["BALL_D8"],
          pin75: ["BALL_D7"],
          pin76: ["BALL_D3"],
          pin77: ["BALL_D2"],
          pin78: ["BALL_D1"],
          pin79: ["BALL_C9"],
          pin80: ["BALL_C8"],
          pin81: ["BALL_C7"],
          pin82: ["BALL_C3"],
          pin83: ["BALL_C2"],
          pin84: ["BALL_C1"],
          pin85: ["BALL_B9"],
          pin86: ["BALL_B8"],
          pin87: ["BALL_B7"],
          pin88: ["BALL_B3"],
          pin89: ["BALL_B2"],
          pin90: ["BALL_B1"],
          pin91: ["BALL_A9"],
          pin92: ["BALL_A8"],
          pin93: ["BALL_A7"],
          pin94: ["BALL_A3"],
          pin95: ["BALL_A2"],
          pin96: ["BALL_A1"],
        }}
        pcbX={14.939999999999998}
        pcbY={0.549999999999983}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-3.1999999999999993}
              pcbY={6}
              portHints={["pin1"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.399999999999999}
              pcbY={6}
              portHints={["pin2"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.5999999999999994}
              pcbY={6}
              portHints={["pin3"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6000000000000008}
              pcbY={6}
              portHints={["pin4"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.400000000000001}
              pcbY={6}
              portHints={["pin5"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.200000000000001}
              pcbY={6}
              portHints={["pin6"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.1999999999999997}
              pcbY={5.2}
              portHints={["pin7"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.3999999999999995}
              pcbY={5.2}
              portHints={["pin8"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.5999999999999994}
              pcbY={5.2}
              portHints={["pin9"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6000000000000008}
              pcbY={5.2}
              portHints={["pin10"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4000000000000004}
              pcbY={5.2}
              portHints={["pin11"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2000000000000006}
              pcbY={5.2}
              portHints={["pin12"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.1999999999999997}
              pcbY={4.4}
              portHints={["pin13"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.3999999999999995}
              pcbY={4.4}
              portHints={["pin14"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.5999999999999996}
              pcbY={4.4}
              portHints={["pin15"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6000000000000005}
              pcbY={4.4}
              portHints={["pin16"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4000000000000004}
              pcbY={4.4}
              portHints={["pin17"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2000000000000006}
              pcbY={4.4}
              portHints={["pin18"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.1999999999999997}
              pcbY={3.6000000000000005}
              portHints={["pin19"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.3999999999999995}
              pcbY={3.6000000000000005}
              portHints={["pin20"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.5999999999999996}
              pcbY={3.6}
              portHints={["pin21"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6000000000000005}
              pcbY={3.6}
              portHints={["pin22"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4000000000000004}
              pcbY={3.5999999999999996}
              portHints={["pin23"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2000000000000006}
              pcbY={3.5999999999999996}
              portHints={["pin24"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.1999999999999997}
              pcbY={2.8000000000000003}
              portHints={["pin25"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.3999999999999995}
              pcbY={2.8000000000000003}
              portHints={["pin26"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.5999999999999996}
              pcbY={2.8}
              portHints={["pin27"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6000000000000005}
              pcbY={2.8}
              portHints={["pin28"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4000000000000004}
              pcbY={2.7999999999999994}
              portHints={["pin29"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2000000000000006}
              pcbY={2.7999999999999994}
              portHints={["pin30"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.1999999999999997}
              pcbY={2.0000000000000004}
              portHints={["pin31"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.3999999999999995}
              pcbY={2.0000000000000004}
              portHints={["pin32"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.5999999999999999}
              pcbY={2}
              portHints={["pin33"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6000000000000003}
              pcbY={1.9999999999999998}
              portHints={["pin34"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4000000000000004}
              pcbY={1.9999999999999998}
              portHints={["pin35"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2000000000000006}
              pcbY={1.9999999999999996}
              portHints={["pin36"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2}
              pcbY={1.2000000000000004}
              portHints={["pin37"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4}
              pcbY={1.2000000000000002}
              portHints={["pin38"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.5999999999999999}
              pcbY={1.2000000000000002}
              portHints={["pin39"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6000000000000003}
              pcbY={1.1999999999999997}
              portHints={["pin40"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4}
              pcbY={1.1999999999999997}
              portHints={["pin41"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2}
              pcbY={1.1999999999999995}
              portHints={["pin42"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2}
              pcbY={0.4000000000000004}
              portHints={["pin43"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4}
              pcbY={0.4000000000000003}
              portHints={["pin44"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6}
              pcbY={0.40000000000000024}
              portHints={["pin45"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6}
              pcbY={0.3999999999999998}
              portHints={["pin46"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4}
              pcbY={0.39999999999999974}
              portHints={["pin47"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2}
              pcbY={0.39999999999999963}
              portHints={["pin48"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2}
              pcbY={-0.39999999999999963}
              portHints={["pin49"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4}
              pcbY={-0.39999999999999974}
              portHints={["pin50"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6}
              pcbY={-0.3999999999999998}
              portHints={["pin51"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.6}
              pcbY={-0.40000000000000024}
              portHints={["pin52"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4}
              pcbY={-0.4000000000000003}
              portHints={["pin53"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2}
              pcbY={-0.4000000000000004}
              portHints={["pin54"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2}
              pcbY={-1.1999999999999995}
              portHints={["pin55"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4}
              pcbY={-1.1999999999999997}
              portHints={["pin56"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6000000000000003}
              pcbY={-1.1999999999999997}
              portHints={["pin57"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.5999999999999999}
              pcbY={-1.2000000000000002}
              portHints={["pin58"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.4}
              pcbY={-1.2000000000000002}
              portHints={["pin59"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.2}
              pcbY={-1.2000000000000004}
              portHints={["pin60"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2000000000000006}
              pcbY={-1.9999999999999996}
              portHints={["pin61"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4000000000000004}
              pcbY={-1.9999999999999998}
              portHints={["pin62"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6000000000000003}
              pcbY={-1.9999999999999998}
              portHints={["pin63"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.5999999999999999}
              pcbY={-2}
              portHints={["pin64"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.3999999999999995}
              pcbY={-2.0000000000000004}
              portHints={["pin65"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.1999999999999997}
              pcbY={-2.0000000000000004}
              portHints={["pin66"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2000000000000006}
              pcbY={-2.7999999999999994}
              portHints={["pin67"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4000000000000004}
              pcbY={-2.7999999999999994}
              portHints={["pin68"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6000000000000005}
              pcbY={-2.8}
              portHints={["pin69"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.5999999999999996}
              pcbY={-2.8}
              portHints={["pin70"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.3999999999999995}
              pcbY={-2.8000000000000003}
              portHints={["pin71"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.1999999999999997}
              pcbY={-2.8000000000000003}
              portHints={["pin72"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2000000000000006}
              pcbY={-3.5999999999999996}
              portHints={["pin73"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4000000000000004}
              pcbY={-3.5999999999999996}
              portHints={["pin74"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6000000000000005}
              pcbY={-3.6}
              portHints={["pin75"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.5999999999999996}
              pcbY={-3.6}
              portHints={["pin76"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.3999999999999995}
              pcbY={-3.6000000000000005}
              portHints={["pin77"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.1999999999999997}
              pcbY={-3.6000000000000005}
              portHints={["pin78"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2000000000000006}
              pcbY={-4.4}
              portHints={["pin79"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4000000000000004}
              pcbY={-4.4}
              portHints={["pin80"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6000000000000005}
              pcbY={-4.4}
              portHints={["pin81"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.5999999999999996}
              pcbY={-4.4}
              portHints={["pin82"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.3999999999999995}
              pcbY={-4.4}
              portHints={["pin83"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.1999999999999997}
              pcbY={-4.4}
              portHints={["pin84"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.2000000000000006}
              pcbY={-5.2}
              portHints={["pin85"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.4000000000000004}
              pcbY={-5.2}
              portHints={["pin86"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6000000000000008}
              pcbY={-5.2}
              portHints={["pin87"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.5999999999999994}
              pcbY={-5.2}
              portHints={["pin88"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.3999999999999995}
              pcbY={-5.2}
              portHints={["pin89"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.1999999999999997}
              pcbY={-5.2}
              portHints={["pin90"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-3.200000000000001}
              pcbY={-6}
              portHints={["pin91"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-2.400000000000001}
              pcbY={-6}
              portHints={["pin92"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={-1.6000000000000008}
              pcbY={-6}
              portHints={["pin93"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={1.5999999999999994}
              pcbY={-6}
              portHints={["pin94"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={2.399999999999999}
              pcbY={-6}
              portHints={["pin95"]}
              shape="circle"
              radius={0.2}
            />
            <smtpad
              pcbX={3.1999999999999993}
              pcbY={-6}
              portHints={["pin96"]}
              shape="circle"
              radius={0.2}
            />
          </footprint>
        }
      />
      <chip
        name="U6"
        manufacturerPartNumber="W25Q128JVP"
        pinLabels={{
          pin1: ["BALL_8"],
          pin2: ["BALL_7"],
          pin3: ["BALL_6"],
          pin4: ["BALL_5"],
          pin5: ["BALL_4"],
          pin6: ["BALL_3"],
          pin7: ["BALL_2"],
          pin8: ["BALL_1"],
        }}
        pcbX={3.9749999999999943}
        pcbY={-5.700000000000017}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={2.8625}
              pcbY={1.905}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={2.8625}
              pcbY={0.635}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={2.8625}
              pcbY={-0.635}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={2.8625}
              pcbY={-1.905}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={-2.8625}
              pcbY={-1.905}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={-2.8625}
              pcbY={-0.635}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={-2.8625}
              pcbY={0.635}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={-2.8625}
              pcbY={1.905}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={0.775}
              height={0.5}
              ccwRotation={0}
              cornerRadius={0.125}
            />
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={3.1}
              height={4}
              ccwRotation={0}
              cornerRadius={0.22940000000000005}
            />
          </footprint>
        }
      />
      <chip
        name="J3"
        manufacturerPartNumber="USB_C_Receptacle_USB2.0"
        pinLabels={{
          pin1: ["BALL_B1"],
          pin2: ["BALL_A9"],
          pin3: ["BALL_B9"],
          pin4: ["BALL_B12"],
          pin5: ["BALL_A1"],
          pin6: ["BALL_A4"],
          pin7: ["BALL_B4"],
          pin8: ["BALL_A12"],
          pin9: ["BALL_B8"],
          pin10: ["BALL_A5"],
          pin11: ["BALL_B7"],
          pin12: ["BALL_A7"],
          pin13: ["BALL_B6"],
          pin14: ["BALL_A8"],
          pin15: ["BALL_B5"],
          pin16: ["BALL_A6"],
          pin17: ["BALL_S1"],
        }}
        pcbX={-23.299999999999983}
        pcbY={-1.4210854715202004e-14}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={3.9449999999999994}
              pcbY={-3.250000000000001}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9449999999999994}
              pcbY={-2.450000000000001}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9450000000000003}
              pcbY={2.4499999999999993}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9450000000000003}
              pcbY={3.249999999999999}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9450000000000003}
              pcbY={3.249999999999999}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9450000000000003}
              pcbY={2.4499999999999993}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9449999999999994}
              pcbY={-2.450000000000001}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9449999999999994}
              pcbY={-3.250000000000001}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={0.6}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9450000000000003}
              pcbY={1.7499999999999993}
              portHints={["pin9"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9450000000000003}
              pcbY={1.2499999999999993}
              portHints={["pin10"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.945}
              pcbY={0.7499999999999992}
              portHints={["pin11"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.945}
              pcbY={-0.2500000000000007}
              portHints={["pin12"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.945}
              pcbY={-0.7500000000000008}
              portHints={["pin13"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9449999999999994}
              pcbY={-1.2500000000000007}
              portHints={["pin14"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.9449999999999994}
              pcbY={-1.7500000000000007}
              portHints={["pin15"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.945}
              pcbY={0.24999999999999928}
              portHints={["pin16"]}
              shape="rotated_rect"
              width={0.3}
              height={1.25}
              ccwRotation={270}
              cornerRadius={0}
            />
            <platedhole
              pcbX={3.129999999999999}
              pcbY={-4.320000000000001}
              portHints={["pin17"]}
              shape="pill"
              outerWidth={1}
              outerHeight={1.9}
              holeWidth={0.6}
              holeHeight={1.5}
              pcbRotation={270}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={3.130000000000001}
              pcbY={4.319999999999999}
              portHints={["pin17"]}
              shape="pill"
              outerWidth={1}
              outerHeight={1.9}
              holeWidth={0.6}
              holeHeight={1.5}
              pcbRotation={270}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <hole
              pcbX={2.6000000000000005}
              pcbY={2.8899999999999997}
              diameter={0.65}
            />
            <platedhole
              pcbX={-1.0499999999999992}
              pcbY={4.32}
              portHints={["pin17"]}
              shape="pill"
              outerWidth={1}
              outerHeight={1.5}
              holeWidth={0.6}
              holeHeight={1.1}
              pcbRotation={270}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <hole
              pcbX={2.5999999999999996}
              pcbY={-2.8900000000000006}
              diameter={0.65}
            />
            <platedhole
              pcbX={-1.050000000000001}
              pcbY={-4.32}
              portHints={["pin17"]}
              shape="pill"
              outerWidth={1}
              outerHeight={1.5}
              holeWidth={0.6}
              holeHeight={1.1}
              pcbRotation={270}
              holeOffsetX={0}
              holeOffsetY={0}
            />
          </footprint>
        }
      />
      <chip
        name="G___"
        manufacturerPartNumber="LOGO"
        pinLabels={{}}
        pcbX={13.900000000000006}
        pcbY={0.3499999999999943}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={<footprint originalLayer="bottom" />}
      />
      <chip
        name="G____2"
        manufacturerPartNumber="LOGO"
        pinLabels={{}}
        pcbX={-1.1999999999999886}
        pcbY={-6.980000000000018}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={<footprint originalLayer="top" />}
      />
      <chip
        name="G____3"
        manufacturerPartNumber="LOGO"
        pinLabels={{}}
        pcbX={21.55000000000001}
        pcbY={1.039999999999992}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={<footprint originalLayer="top" />}
      />
      <chip
        name="U5"
        manufacturerPartNumber="BQ24232"
        pinLabels={{
          pin1: ["BALL_16"],
          pin2: ["BALL_15"],
          pin3: ["BALL_14"],
          pin4: ["BALL_13"],
          pin5: ["BALL_12"],
          pin6: ["BALL_11"],
          pin7: ["BALL_10"],
          pin8: ["BALL_9"],
          pin9: ["BALL_8"],
          pin10: ["BALL_7"],
          pin11: ["BALL_6"],
          pin12: ["BALL_5"],
          pin13: ["BALL_4"],
          pin14: ["BALL_3"],
          pin15: ["BALL_2"],
          pin16: ["BALL_1"],
          pin17: ["BALL_17"],
        }}
        pcbX={-15.625}
        pcbY={-1.5240000000000151}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.75}
              pcbY={1.4625}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={-0.25}
              pcbY={1.4625}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={0.25}
              pcbY={1.4625}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={0.75}
              pcbY={1.4625}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={1.4625}
              pcbY={0.75}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={1.4625}
              pcbY={0.25}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={1.4625}
              pcbY={-0.25}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={1.4625}
              pcbY={-0.75}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={0.75}
              pcbY={-1.4625}
              portHints={["pin9"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={0.25}
              pcbY={-1.4625}
              portHints={["pin10"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={-0.25}
              pcbY={-1.4625}
              portHints={["pin11"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={-0.75}
              pcbY={-1.4625}
              portHints={["pin12"]}
              shape="rotated_rect"
              width={0.25}
              height={0.775}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={-1.4625}
              pcbY={-0.75}
              portHints={["pin13"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={-1.4625}
              pcbY={-0.25}
              portHints={["pin14"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={-1.4625}
              pcbY={0.25}
              portHints={["pin15"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={-1.4625}
              pcbY={0.75}
              portHints={["pin16"]}
              shape="rotated_rect"
              width={0.775}
              height={0.25}
              ccwRotation={0}
              cornerRadius={0.0625}
            />
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin17"]}
              shape="rotated_rect"
              width={1.75}
              height={1.75}
              ccwRotation={0}
              cornerRadius={0.24999975000000002}
            />
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin17"]}
              shape="rotated_rect"
              width={1.75}
              height={1.75}
              ccwRotation={0}
              cornerRadius={0.25025}
            />
          </footprint>
        }
      />
      <chip
        name="J1"
        manufacturerPartNumber="Conn_01x12_Male"
        pinLabels={{
          pin1: ["BALL_11"],
          pin2: ["BALL_12"],
          pin3: ["BALL_10"],
          pin4: ["BALL_9"],
          pin5: ["BALL_8"],
          pin6: ["BALL_5"],
          pin7: ["BALL_6"],
          pin8: ["BALL_7"],
          pin9: ["BALL_4"],
          pin10: ["BALL_3"],
          pin11: ["BALL_2"],
          pin12: ["BALL_1"],
        }}
        pcbX={5.0800000000000125}
        pcbY={10.159999999999982}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <platedhole
              pcbX={11.43}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={13.97}
              pcbY={0}
              portHints={["pin2"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={8.89}
              pcbY={0}
              portHints={["pin3"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={6.35}
              pcbY={0}
              portHints={["pin4"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={3.81}
              pcbY={0}
              portHints={["pin5"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-3.81}
              pcbY={0}
              portHints={["pin6"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-1.27}
              pcbY={0}
              portHints={["pin7"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={1.27}
              pcbY={0}
              portHints={["pin8"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-6.35}
              pcbY={0}
              portHints={["pin9"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-8.89}
              pcbY={0}
              portHints={["pin10"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-11.43}
              pcbY={0}
              portHints={["pin11"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-13.97}
              pcbY={0}
              portHints={["pin12"]}
              shape="circular_hole_with_rect_pad"
              rectPadWidth={2}
              rectPadHeight={2}
              holeDiameter={1}
              pcbRotation={0}
              rectBorderRadius={0.6}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={-6.35}
              pcbY={1.4}
              portHints={["pin9"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-8.89}
              pcbY={1.4}
              portHints={["pin10"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={1.27}
              pcbY={1.4}
              portHints={["pin8"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-11.43}
              pcbY={1.4}
              portHints={["pin11"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={8.89}
              pcbY={1.4}
              portHints={["pin3"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-1.27}
              pcbY={1.4}
              portHints={["pin7"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={3.81}
              pcbY={1.4}
              portHints={["pin5"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={11.43}
              pcbY={1.4}
              portHints={["pin1"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={6.35}
              pcbY={1.4}
              portHints={["pin4"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-3.81}
              pcbY={1.4}
              portHints={["pin6"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={13.97}
              pcbY={1.4}
              portHints={["pin2"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-13.97}
              pcbY={1.4}
              portHints={["pin12"]}
              shape="circular_hole_with_rect_pad"
              rectPadWidth={2}
              rectPadHeight={2}
              holeDiameter={1}
              pcbRotation={0}
              rectBorderRadius={0.6}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <smtpad
              pcbX={-13.97}
              pcbY={0.7}
              portHints={["pin12"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-11.43}
              pcbY={0.7}
              portHints={["pin11"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-8.89}
              pcbY={0.7}
              portHints={["pin10"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-6.35}
              pcbY={0.7}
              portHints={["pin9"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-3.81}
              pcbY={0.7}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-1.27}
              pcbY={0.7}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.27}
              pcbY={0.7}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.81}
              pcbY={0.7}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={6.35}
              pcbY={0.7}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={8.89}
              pcbY={0.7}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={11.43}
              pcbY={0.7}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={13.97}
              pcbY={0.7}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-13.97}
              pcbY={0.7}
              portHints={["pin12"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-11.43}
              pcbY={0.7}
              portHints={["pin11"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-8.89}
              pcbY={0.7}
              portHints={["pin10"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-6.35}
              pcbY={0.7}
              portHints={["pin9"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-3.81}
              pcbY={0.7}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-1.27}
              pcbY={0.7}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.27}
              pcbY={0.7}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.81}
              pcbY={0.7}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={6.35}
              pcbY={0.7}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={8.89}
              pcbY={0.7}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={11.43}
              pcbY={0.7}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={13.97}
              pcbY={0.7}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="U9"
        manufacturerPartNumber="74HC4067BQ"
        pinLabels={{
          pin1: ["BALL_1"],
          pin2: ["BALL_24"],
          pin3: ["BALL_23"],
          pin4: ["BALL_22"],
          pin5: ["BALL_21"],
          pin6: ["BALL_20"],
          pin7: ["BALL_19"],
          pin8: ["BALL_18"],
          pin9: ["BALL_17"],
          pin10: ["BALL_16"],
          pin11: ["BALL_15"],
          pin12: ["BALL_14"],
          pin13: ["BALL_13"],
          pin14: ["BALL_12"],
          pin15: ["BALL_11"],
          pin16: ["BALL_10"],
          pin17: ["BALL_9"],
          pin18: ["BALL_8"],
          pin19: ["BALL_7"],
          pin20: ["BALL_6"],
          pin21: ["BALL_5"],
          pin22: ["BALL_4"],
          pin23: ["BALL_3"],
          pin24: ["BALL_2"],
        }}
        pcbX={-1.1049999999999898}
        pcbY={-5.760000000000005}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={2.795}
              pcbY={-0.7500000000000002}
              portHints={["pin1"]}
              shape="polygon"
              points={[
                { x: -0.36077366691080726, y: 0.1388022805923335 },
                { x: -0.369812645082258, y: 0.1373099392564523 },
                { x: -0.37873466631435293, y: 0.1352296156804696 },
                { x: -0.3875015251424426, y: 0.13257021812931483 },
                { x: -0.3960756805311126, y: 0.1293431345515802 },
                { x: -0.4044204166306602, y: 0.1255621838145764 },
                { x: -0.41250000000000003, y: 0.12124355652982145 },
                { x: -0.4202798326227443, y: 0.11640574572235637 },
                { x: -0.42772660006122093, y: 0.11106946764077298 },
                { x: -0.43480841411400967, y: 0.10525757304705687 },
                { x: -0.44149494936611666, y: 0.09899494936611669 },
                { x: -0.4477575730470569, y: 0.0923084141140097 },
                { x: -0.453569467640773, y: 0.08522660006122093 },
                { x: -0.4589057457223564, y: 0.07777983262274438 },
                { x: -0.46374355652982147, y: 0.07000000000000005 },
                { x: -0.4680621838145764, y: 0.06192041663066024 },
                { x: -0.4718431345515802, y: 0.05357568053111261 },
                { x: -0.4750702181293148, y: 0.04500152514244267 },
                { x: -0.47772961568046957, y: 0.036234666314352966 },
                { x: -0.4798099392564523, y: 0.027312645082257996 },
                { x: -0.4813022805923335, y: 0.01827366691080727 },
                { x: -0.48220024925340454, y: 0.009156438092220089 },
                { x: -0.48250000000000004, y: 2.95446040294299e-17 },
                { x: -0.48220024925340454, y: -0.009156438092219981 },
                { x: -0.4813022805923335, y: -0.018273666910807167 },
                { x: -0.4798099392564523, y: -0.02731264508225789 },
                { x: -0.47772961568046957, y: -0.03623466631435286 },
                { x: -0.4750702181293148, y: -0.045001525142442565 },
                { x: -0.4718431345515802, y: -0.05357568053111251 },
                { x: -0.4680621838145764, y: -0.061920416630660134 },
                { x: -0.46374355652982147, y: -0.06999999999999995 },
                { x: -0.45890574572235643, y: -0.07777983262274425 },
                { x: -0.453569467640773, y: -0.08522660006122082 },
                { x: -0.44775757304705693, y: -0.09230841411400957 },
                { x: -0.44149494936611666, y: -0.09899494936611662 },
                { x: -0.4348084141140097, y: -0.1052575730470568 },
                { x: -0.427726600061221, y: -0.11106946764077288 },
                { x: -0.4202798326227444, y: -0.11640574572235629 },
                { x: -0.4125000000000001, y: -0.12124355652982137 },
                { x: -0.40442041663066025, y: -0.12556218381457632 },
                { x: -0.39607568053111264, y: -0.12934313455158014 },
                { x: -0.3875015251424427, y: -0.13257021812931477 },
                { x: -0.378734666314353, y: -0.13522961568046954 },
                { x: -0.36981264508225803, y: -0.13730993925645224 },
                { x: -0.3607736669108073, y: -0.13880228059233343 },
                { x: -0.355, y: -0.13937093714889567 },
                { x: -0.355, y: -0.13999999999999999 },
                { x: -0.3425, y: -0.13999999999999999 },
                { x: 0.355, y: -0.14000000000000004 },
                { x: 0.355, y: 0.13999999999999999 },
                { x: -0.3425, y: 0.14000000000000004 },
                { x: -0.355, y: 0.14000000000000004 },
                { x: -0.355, y: 0.13937093714889573 },
              ]}
            />
            <smtpad
              pcbX={2.795}
              pcbY={0.7499999999999998}
              portHints={["pin2"]}
              shape="polygon"
              points={[
                { x: -0.36077366691080726, y: 0.1388022805923335 },
                { x: -0.369812645082258, y: 0.1373099392564523 },
                { x: -0.37873466631435293, y: 0.1352296156804696 },
                { x: -0.3875015251424426, y: 0.13257021812931483 },
                { x: -0.3960756805311126, y: 0.1293431345515802 },
                { x: -0.4044204166306602, y: 0.1255621838145764 },
                { x: -0.41250000000000003, y: 0.12124355652982145 },
                { x: -0.4202798326227443, y: 0.11640574572235637 },
                { x: -0.42772660006122093, y: 0.11106946764077298 },
                { x: -0.43480841411400967, y: 0.10525757304705687 },
                { x: -0.44149494936611666, y: 0.09899494936611669 },
                { x: -0.4477575730470569, y: 0.0923084141140097 },
                { x: -0.453569467640773, y: 0.08522660006122093 },
                { x: -0.4589057457223564, y: 0.07777983262274438 },
                { x: -0.46374355652982147, y: 0.07000000000000005 },
                { x: -0.4680621838145764, y: 0.06192041663066024 },
                { x: -0.4718431345515802, y: 0.05357568053111261 },
                { x: -0.4750702181293148, y: 0.04500152514244267 },
                { x: -0.47772961568046957, y: 0.036234666314352966 },
                { x: -0.4798099392564523, y: 0.027312645082257996 },
                { x: -0.4813022805923335, y: 0.01827366691080727 },
                { x: -0.48220024925340454, y: 0.009156438092220089 },
                { x: -0.48250000000000004, y: 2.95446040294299e-17 },
                { x: -0.48220024925340454, y: -0.009156438092219981 },
                { x: -0.4813022805923335, y: -0.018273666910807167 },
                { x: -0.4798099392564523, y: -0.02731264508225789 },
                { x: -0.47772961568046957, y: -0.03623466631435286 },
                { x: -0.4750702181293148, y: -0.045001525142442565 },
                { x: -0.4718431345515802, y: -0.05357568053111251 },
                { x: -0.4680621838145764, y: -0.061920416630660134 },
                { x: -0.46374355652982147, y: -0.06999999999999995 },
                { x: -0.45890574572235643, y: -0.07777983262274425 },
                { x: -0.453569467640773, y: -0.08522660006122082 },
                { x: -0.44775757304705693, y: -0.09230841411400957 },
                { x: -0.44149494936611666, y: -0.09899494936611662 },
                { x: -0.4348084141140097, y: -0.1052575730470568 },
                { x: -0.427726600061221, y: -0.11106946764077288 },
                { x: -0.4202798326227444, y: -0.11640574572235629 },
                { x: -0.4125000000000001, y: -0.12124355652982137 },
                { x: -0.40442041663066025, y: -0.12556218381457632 },
                { x: -0.39607568053111264, y: -0.12934313455158014 },
                { x: -0.3875015251424427, y: -0.13257021812931477 },
                { x: -0.378734666314353, y: -0.13522961568046954 },
                { x: -0.36981264508225803, y: -0.13730993925645224 },
                { x: -0.3607736669108073, y: -0.13880228059233343 },
                { x: -0.355, y: -0.13937093714889567 },
                { x: -0.355, y: -0.13999999999999999 },
                { x: -0.3425, y: -0.13999999999999999 },
                { x: 0.355, y: -0.14000000000000004 },
                { x: 0.355, y: 0.13999999999999999 },
                { x: -0.3425, y: 0.14000000000000004 },
                { x: -0.355, y: 0.14000000000000004 },
                { x: -0.355, y: 0.13937093714889573 },
              ]}
            />
            <smtpad
              pcbX={2.25}
              pcbY={1.7949999999999997}
              portHints={["pin3"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={1.75}
              pcbY={1.795}
              portHints={["pin4"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={1.25}
              pcbY={1.795}
              portHints={["pin5"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={0.7500000000000001}
              pcbY={1.795}
              portHints={["pin6"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={0.2500000000000001}
              pcbY={1.795}
              portHints={["pin7"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={-0.2499999999999999}
              pcbY={1.795}
              portHints={["pin8"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={-0.7499999999999999}
              pcbY={1.795}
              portHints={["pin9"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={-1.25}
              pcbY={1.795}
              portHints={["pin10"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={-1.75}
              pcbY={1.795}
              portHints={["pin11"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={-2.25}
              pcbY={1.7950000000000002}
              portHints={["pin12"]}
              shape="polygon"
              points={[
                { x: -0.13880228059233352, y: -0.3607736669108072 },
                { x: -0.13730993925645232, y: -0.369812645082258 },
                { x: -0.1352296156804696, y: -0.37873466631435293 },
                { x: -0.13257021812931483, y: -0.3875015251424426 },
                { x: -0.1293431345515802, y: -0.3960756805311126 },
                { x: -0.1255621838145764, y: -0.4044204166306602 },
                { x: -0.12124355652982145, y: -0.4125 },
                { x: -0.1164057457223564, y: -0.4202798326227443 },
                { x: -0.111069467640773, y: -0.4277266000612209 },
                { x: -0.10525757304705692, y: -0.4348084141140096 },
                { x: -0.09899494936611669, y: -0.44149494936611666 },
                { x: -0.0923084141140097, y: -0.4477575730470569 },
                { x: -0.08522660006122096, y: -0.45356946764077294 },
                { x: -0.07777983262274439, y: -0.4589057457223563 },
                { x: -0.07000000000000008, y: -0.4637435565298214 },
                { x: -0.06192041663066027, y: -0.46806218381457637 },
                { x: -0.05357568053111262, y: -0.4718431345515802 },
                { x: -0.045001525142442676, y: -0.4750702181293148 },
                { x: -0.03623466631435297, y: -0.47772961568046957 },
                { x: -0.027312645082258037, y: -0.4798099392564523 },
                { x: -0.01827366691080731, y: -0.4813022805923335 },
                { x: -0.009156438092220128, y: -0.48220024925340454 },
                { x: -2.95446040294299e-17, y: -0.48250000000000004 },
                { x: 0.009156438092219972, y: -0.48220024925340454 },
                { x: 0.01827366691080716, y: -0.4813022805923335 },
                { x: 0.027312645082257885, y: -0.4798099392564523 },
                { x: 0.03623466631435283, y: -0.4777296156804696 },
                { x: 0.04500152514244253, y: -0.4750702181293148 },
                { x: 0.05357568053111247, y: -0.4718431345515802 },
                { x: 0.06192041663066013, y: -0.4680621838145764 },
                { x: 0.06999999999999994, y: -0.46374355652982147 },
                { x: 0.07777983262274425, y: -0.45890574572235643 },
                { x: 0.08522660006122082, y: -0.453569467640773 },
                { x: 0.09230841411400957, y: -0.44775757304705693 },
                { x: 0.09899494936611658, y: -0.4414949493661168 },
                { x: 0.1052575730470568, y: -0.4348084141140097 },
                { x: 0.11106946764077287, y: -0.427726600061221 },
                { x: 0.11640574572235625, y: -0.42027983262274443 },
                { x: 0.12124355652982136, y: -0.4125000000000001 },
                { x: 0.12556218381457634, y: -0.4044204166306602 },
                { x: 0.12934313455158009, y: -0.3960756805311127 },
                { x: 0.13257021812931477, y: -0.3875015251424427 },
                { x: 0.1352296156804695, y: -0.37873466631435304 },
                { x: 0.13730993925645224, y: -0.36981264508225803 },
                { x: 0.13880228059233343, y: -0.36077366691080737 },
                { x: 0.13937093714889567, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.13999999999999999, y: -0.3425 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.3425 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: -0.13937093714889573, y: -0.355 },
              ]}
            />
            <smtpad
              pcbX={-2.795}
              pcbY={0.7500000000000002}
              portHints={["pin13"]}
              shape="polygon"
              points={[
                { x: -0.355, y: 0.14000000000000004 },
                { x: -0.355, y: -0.13999999999999999 },
                { x: 0.3425, y: -0.14000000000000004 },
                { x: 0.355, y: -0.14000000000000004 },
                { x: 0.355, y: -0.13937093714889573 },
                { x: 0.3607736669108072, y: -0.13880228059233352 },
                { x: 0.3698126450822579, y: -0.13730993925645232 },
                { x: 0.3787346663143529, y: -0.13522961568046962 },
                { x: 0.38750152514244257, y: -0.13257021812931485 },
                { x: 0.39607568053111253, y: -0.12934313455158022 },
                { x: 0.4044204166306602, y: -0.1255621838145764 },
                { x: 0.4125, y: -0.12124355652982148 },
                { x: 0.4202798326227443, y: -0.1164057457223564 },
                { x: 0.4277266000612209, y: -0.111069467640773 },
                { x: 0.4348084141140096, y: -0.10525757304705692 },
                { x: 0.44149494936611666, y: -0.09899494936611675 },
                { x: 0.4477575730470569, y: -0.09230841411400971 },
                { x: 0.45356946764077294, y: -0.08522660006122096 },
                { x: 0.4589057457223563, y: -0.07777983262274445 },
                { x: 0.4637435565298214, y: -0.07000000000000009 },
                { x: 0.4680621838145764, y: -0.061920416630660224 },
                { x: 0.4718431345515801, y: -0.05357568053111268 },
                { x: 0.4750702181293148, y: -0.04500152514244268 },
                { x: 0.47772961568046957, y: -0.03623466631435304 },
                { x: 0.4798099392564523, y: -0.027312645082258044 },
                { x: 0.4813022805923335, y: -0.01827366691080738 },
                { x: 0.48220024925340454, y: -0.009156438092220137 },
                { x: 0.48250000000000004, y: -2.95446040294299e-17 },
                { x: 0.48220024925340454, y: 0.009156438092219903 },
                { x: 0.4813022805923335, y: 0.018273666910807153 },
                { x: 0.4798099392564523, y: 0.02731264508225781 },
                { x: 0.4777296156804696, y: 0.03623466631435282 },
                { x: 0.4750702181293148, y: 0.045001525142442586 },
                { x: 0.4718431345515802, y: 0.05357568053111246 },
                { x: 0.4680621838145764, y: 0.06192041663066012 },
                { x: 0.4637435565298215, y: 0.06999999999999988 },
                { x: 0.45890574572235643, y: 0.07777983262274424 },
                { x: 0.45356946764077305, y: 0.08522660006122076 },
                { x: 0.44775757304705693, y: 0.09230841411400956 },
                { x: 0.4414949493661167, y: 0.09899494936611661 },
                { x: 0.4348084141140097, y: 0.10525757304705675 },
                { x: 0.427726600061221, y: 0.11106946764077287 },
                { x: 0.42027983262274443, y: 0.11640574572235625 },
                { x: 0.4125000000000001, y: 0.12124355652982136 },
                { x: 0.40442041663066036, y: 0.1255621838145763 },
                { x: 0.3960756805311127, y: 0.12934313455158009 },
                { x: 0.3875015251424427, y: 0.13257021812931477 },
                { x: 0.37873466631435304, y: 0.1352296156804695 },
                { x: 0.36981264508225803, y: 0.13730993925645224 },
                { x: 0.36077366691080737, y: 0.13880228059233343 },
                { x: 0.355, y: 0.13937093714889567 },
                { x: 0.355, y: 0.13999999999999999 },
                { x: 0.3425, y: 0.13999999999999999 },
              ]}
            />
            <smtpad
              pcbX={-2.795}
              pcbY={-0.7499999999999998}
              portHints={["pin14"]}
              shape="polygon"
              points={[
                { x: -0.355, y: 0.14000000000000004 },
                { x: -0.355, y: -0.13999999999999999 },
                { x: 0.3425, y: -0.14000000000000004 },
                { x: 0.355, y: -0.14000000000000004 },
                { x: 0.355, y: -0.13937093714889573 },
                { x: 0.3607736669108072, y: -0.13880228059233352 },
                { x: 0.3698126450822579, y: -0.13730993925645232 },
                { x: 0.3787346663143529, y: -0.13522961568046962 },
                { x: 0.38750152514244257, y: -0.13257021812931485 },
                { x: 0.39607568053111253, y: -0.12934313455158022 },
                { x: 0.4044204166306602, y: -0.1255621838145764 },
                { x: 0.4125, y: -0.12124355652982148 },
                { x: 0.4202798326227443, y: -0.1164057457223564 },
                { x: 0.4277266000612209, y: -0.111069467640773 },
                { x: 0.4348084141140096, y: -0.10525757304705692 },
                { x: 0.44149494936611666, y: -0.09899494936611675 },
                { x: 0.4477575730470569, y: -0.09230841411400971 },
                { x: 0.45356946764077294, y: -0.08522660006122096 },
                { x: 0.4589057457223563, y: -0.07777983262274445 },
                { x: 0.4637435565298214, y: -0.07000000000000009 },
                { x: 0.4680621838145764, y: -0.061920416630660224 },
                { x: 0.4718431345515801, y: -0.05357568053111268 },
                { x: 0.4750702181293148, y: -0.04500152514244268 },
                { x: 0.47772961568046957, y: -0.03623466631435304 },
                { x: 0.4798099392564523, y: -0.027312645082258044 },
                { x: 0.4813022805923335, y: -0.01827366691080738 },
                { x: 0.48220024925340454, y: -0.009156438092220137 },
                { x: 0.48250000000000004, y: -2.95446040294299e-17 },
                { x: 0.48220024925340454, y: 0.009156438092219903 },
                { x: 0.4813022805923335, y: 0.018273666910807153 },
                { x: 0.4798099392564523, y: 0.02731264508225781 },
                { x: 0.4777296156804696, y: 0.03623466631435282 },
                { x: 0.4750702181293148, y: 0.045001525142442586 },
                { x: 0.4718431345515802, y: 0.05357568053111246 },
                { x: 0.4680621838145764, y: 0.06192041663066012 },
                { x: 0.4637435565298215, y: 0.06999999999999988 },
                { x: 0.45890574572235643, y: 0.07777983262274424 },
                { x: 0.45356946764077305, y: 0.08522660006122076 },
                { x: 0.44775757304705693, y: 0.09230841411400956 },
                { x: 0.4414949493661167, y: 0.09899494936611661 },
                { x: 0.4348084141140097, y: 0.10525757304705675 },
                { x: 0.427726600061221, y: 0.11106946764077287 },
                { x: 0.42027983262274443, y: 0.11640574572235625 },
                { x: 0.4125000000000001, y: 0.12124355652982136 },
                { x: 0.40442041663066036, y: 0.1255621838145763 },
                { x: 0.3960756805311127, y: 0.12934313455158009 },
                { x: 0.3875015251424427, y: 0.13257021812931477 },
                { x: 0.37873466631435304, y: 0.1352296156804695 },
                { x: 0.36981264508225803, y: 0.13730993925645224 },
                { x: 0.36077366691080737, y: 0.13880228059233343 },
                { x: 0.355, y: 0.13937093714889567 },
                { x: 0.355, y: 0.13999999999999999 },
                { x: 0.3425, y: 0.13999999999999999 },
              ]}
            />
            <smtpad
              pcbX={-2.25}
              pcbY={-1.7949999999999997}
              portHints={["pin15"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={-1.75}
              pcbY={-1.795}
              portHints={["pin16"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={-1.25}
              pcbY={-1.795}
              portHints={["pin17"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={-0.7500000000000001}
              pcbY={-1.795}
              portHints={["pin18"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={-0.28000000000000014}
              pcbY={-1.795}
              portHints={["pin19"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={0.2499999999999999}
              pcbY={-1.795}
              portHints={["pin20"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={0.7499999999999999}
              pcbY={-1.795}
              portHints={["pin21"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={1.25}
              pcbY={-1.795}
              portHints={["pin22"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={1.75}
              pcbY={-1.795}
              portHints={["pin23"]}
              shape="polygon"
              points={[
                { x: -0.13999999999999999, y: 0.355 },
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13937093714889567, y: 0.355 },
                { x: 0.13880228059233346, y: 0.3607736669108072 },
                { x: 0.13730993925645227, y: 0.36981264508225786 },
                { x: 0.13522961568046957, y: 0.3787346663143529 },
                { x: 0.13257021812931477, y: 0.3875015251424426 },
                { x: 0.12934313455158017, y: 0.3960756805311125 },
                { x: 0.12556218381457637, y: 0.40442041663066014 },
                { x: 0.12124355652982145, y: 0.4124999999999999 },
                { x: 0.11640574572235636, y: 0.42027983262274426 },
                { x: 0.111069467640773, y: 0.42772660006122076 },
                { x: 0.1052575730470569, y: 0.43480841411400956 },
                { x: 0.09899494936611668, y: 0.4414949493661166 },
                { x: 0.09230841411400971, y: 0.44775757304705677 },
                { x: 0.08522660006122093, y: 0.4535694676407729 },
                { x: 0.07777983262274442, y: 0.45890574572235626 },
                { x: 0.07000000000000006, y: 0.46374355652982135 },
                { x: 0.061920416630660315, y: 0.4680621838145763 },
                { x: 0.05357568053111267, y: 0.4718431345515801 },
                { x: 0.045001525142442676, y: 0.47507021812931477 },
                { x: 0.036234666314353035, y: 0.4777296156804695 },
                { x: 0.02731264508225804, y: 0.4798099392564522 },
                { x: 0.018273666910807382, y: 0.48130228059233343 },
                { x: 0.00915643809222014, y: 0.48220024925340443 },
                { x: 2.9544604029429895e-17, y: 0.4825 },
                { x: -0.009156438092219997, y: 0.48220024925340443 },
                { x: -0.018273666910807188, y: 0.48130228059233343 },
                { x: -0.02731264508225792, y: 0.4798099392564522 },
                { x: -0.03623466631435286, y: 0.47772961568046957 },
                { x: -0.04500152514244257, y: 0.47507021812931477 },
                { x: -0.05357568053111252, y: 0.4718431345515801 },
                { x: -0.06192041663066013, y: 0.46806218381457637 },
                { x: -0.06999999999999994, y: 0.4637435565298214 },
                { x: -0.07777983262274425, y: 0.4589057457223563 },
                { x: -0.08522660006122082, y: 0.45356946764077294 },
                { x: -0.09230841411400958, y: 0.4477575730470568 },
                { x: -0.09899494936611658, y: 0.44149494936611666 },
                { x: -0.10525757304705675, y: 0.43480841411400967 },
                { x: -0.11106946764077286, y: 0.4277266000612209 },
                { x: -0.11640574572235625, y: 0.4202798326227443 },
                { x: -0.12124355652982134, y: 0.41250000000000003 },
                { x: -0.1255621838145763, y: 0.4044204166306602 },
                { x: -0.12934313455158009, y: 0.3960756805311126 },
                { x: -0.13257021812931472, y: 0.3875015251424426 },
                { x: -0.13522961568046948, y: 0.37873466631435293 },
                { x: -0.13730993925645218, y: 0.369812645082258 },
                { x: -0.13880228059233338, y: 0.36077366691080726 },
                { x: -0.13937093714889562, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={2.25}
              pcbY={-1.7950000000000002}
              portHints={["pin24"]}
              shape="polygon"
              points={[
                { x: -0.14000000000000004, y: -0.355 },
                { x: 0.13999999999999999, y: -0.355 },
                { x: 0.14000000000000004, y: 0.355 },
                { x: 0.13970024925340455, y: 0.3641564380922199 },
                { x: 0.13880228059233352, y: 0.37327366691080716 },
                { x: 0.13730993925645232, y: 0.3823126450822578 },
                { x: 0.13522961568046962, y: 0.39123466631435283 },
                { x: 0.13257021812931483, y: 0.4000015251424426 },
                { x: 0.12934313455158022, y: 0.4085756805311125 },
                { x: 0.12556218381457643, y: 0.41692041663066015 },
                { x: 0.12124355652982151, y: 0.4249999999999999 },
                { x: 0.1164057457223564, y: 0.4327798326227442 },
                { x: 0.11106946764077304, y: 0.4402266000612208 },
                { x: 0.10525757304705693, y: 0.44730841411400957 },
                { x: 0.09899494936611672, y: 0.4539949493661166 },
                { x: 0.09230841411400975, y: 0.4602575730470568 },
                { x: 0.08522660006122096, y: 0.4660694676407729 },
                { x: 0.07777983262274445, y: 0.4714057457223563 },
                { x: 0.07000000000000009, y: 0.47624355652982137 },
                { x: 0.06192041663066034, y: 0.48056218381457627 },
                { x: 0.05357568053111269, y: 0.48434313455158007 },
                { x: 0.04500152514244269, y: 0.4875702181293148 },
                { x: 0.03623466631435305, y: 0.4902296156804695 },
                { x: 0.027312645082258055, y: 0.4923099392564523 },
                { x: 0.018273666910807392, y: 0.49380228059233344 },
                { x: 0.009156438092220144, y: 0.4947002492534045 },
                { x: 3.031000827889699e-17, y: 0.495 },
                { x: -0.00915643809222, y: 0.4947002492534045 },
                { x: -0.01827366691080719, y: 0.49380228059233344 },
                { x: -0.027312645082257926, y: 0.4923099392564523 },
                { x: -0.036234666314352876, y: 0.4902296156804695 },
                { x: -0.04500152514244259, y: 0.4875702181293148 },
                { x: -0.05357568053111254, y: 0.4843431345515802 },
                { x: -0.061920416630660155, y: 0.4805621838145764 },
                { x: -0.06999999999999997, y: 0.4762435565298214 },
                { x: -0.07777983262274428, y: 0.47140574572235633 },
                { x: -0.08522660006122086, y: 0.46606946764077295 },
                { x: -0.09230841411400961, y: 0.46025757304705683 },
                { x: -0.09899494936611662, y: 0.4539949493661166 },
                { x: -0.1052575730470568, y: 0.4473084141140097 },
                { x: -0.11106946764077291, y: 0.4402266000612209 },
                { x: -0.1164057457223563, y: 0.43277983262274433 },
                { x: -0.12124355652982138, y: 0.425 },
                { x: -0.12556218381457634, y: 0.4169204166306602 },
                { x: -0.12934313455158014, y: 0.4085756805311126 },
                { x: -0.13257021812931477, y: 0.40000152514244264 },
                { x: -0.13522961568046954, y: 0.39123466631435294 },
                { x: -0.13730993925645224, y: 0.38231264508225793 },
                { x: -0.13880228059233343, y: 0.3732736669108072 },
                { x: -0.13970024925340446, y: 0.36415643809222004 },
                { x: -0.13999999999999999, y: 0.355 },
              ]}
            />
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin14"]}
              shape="rotated_rect"
              width={2.05}
              height={3.1}
              ccwRotation={90}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="J6"
        manufacturerPartNumber="Conn_01x05_Male"
        pinLabels={{
          pin1: ["BALL_5"],
          pin2: ["BALL_4"],
          pin3: ["BALL_3"],
          pin4: ["BALL_2"],
          pin5: ["BALL_1"],
        }}
        pcbX={-5.799999999999983}
        pcbY={5.569999999999993}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <platedhole
              pcbX={0}
              pcbY={-10.16}
              portHints={["pin1"]}
              shape="pill"
              outerWidth={1.7}
              outerHeight={1.7}
              holeWidth={1}
              holeHeight={1}
              pcbRotation={0}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={0}
              pcbY={-7.62}
              portHints={["pin2"]}
              shape="pill"
              outerWidth={1.7}
              outerHeight={1.7}
              holeWidth={1}
              holeHeight={1}
              pcbRotation={0}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={0}
              pcbY={-5.08}
              portHints={["pin3"]}
              shape="pill"
              outerWidth={1.7}
              outerHeight={1.7}
              holeWidth={1}
              holeHeight={1}
              pcbRotation={0}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={0}
              pcbY={-2.54}
              portHints={["pin4"]}
              shape="pill"
              outerWidth={1.7}
              outerHeight={1.7}
              holeWidth={1}
              holeHeight={1}
              pcbRotation={0}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={0}
              pcbY={0}
              portHints={["pin5"]}
              shape="circular_hole_with_rect_pad"
              rectPadWidth={1.7}
              rectPadHeight={1.7}
              holeDiameter={1}
              pcbRotation={0}
              rectBorderRadius={0.425}
              holeOffsetX={0}
              holeOffsetY={0}
            />
          </footprint>
        }
      />
      <chip
        name="U7"
        manufacturerPartNumber="TLV62569DRL"
        pinLabels={{
          pin1: ["BALL_5"],
          pin2: ["BALL_4"],
          pin3: ["BALL_2"],
          pin4: ["BALL_6"],
          pin5: ["BALL_3"],
          pin6: ["BALL_1"],
        }}
        pcbX={-15.599999999999994}
        pcbY={-5.055000000000007}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={4.592425496802574e-17}
              pcbY={0.75}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.5}
              pcbY={0.75}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-4.592425496802574e-17}
              pcbY={-0.75}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-0.49999999999999994}
              pcbY={0.75}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.49999999999999994}
              pcbY={-0.75}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-0.5}
              pcbY={-0.75}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="U2"
        manufacturerPartNumber="TLV62569DRL"
        pinLabels={{
          pin1: ["BALL_5"],
          pin2: ["BALL_4"],
          pin3: ["BALL_2"],
          pin4: ["BALL_6"],
          pin5: ["BALL_3"],
          pin6: ["BALL_1"],
        }}
        pcbX={-10.199999999999989}
        pcbY={-1.0550000000000068}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.75}
              pcbY={9.184850993605148e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-0.7499999999999999}
              pcbY={0.5000000000000001}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.75}
              pcbY={-9.184850993605148e-17}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-0.7500000000000001}
              pcbY={-0.4999999999999999}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.7500000000000001}
              pcbY={0.4999999999999999}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.7499999999999999}
              pcbY={-0.5000000000000001}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="U1"
        manufacturerPartNumber="TLV62569DRL"
        pinLabels={{
          pin1: ["BALL_5"],
          pin2: ["BALL_4"],
          pin3: ["BALL_2"],
          pin4: ["BALL_6"],
          pin5: ["BALL_3"],
          pin6: ["BALL_1"],
        }}
        pcbX={-8.275000000000006}
        pcbY={-6.155000000000015}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-1.3777276490407724e-16}
              pcbY={-0.75}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-0.5000000000000001}
              pcbY={-0.7499999999999999}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.3777276490407724e-16}
              pcbY={0.75}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.4999999999999999}
              pcbY={-0.7500000000000001}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-0.4999999999999999}
              pcbY={0.7500000000000001}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.5000000000000001}
              pcbY={0.7499999999999999}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={0.7}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="L3"
        manufacturerPartNumber="2.2uH"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-12.974999999999994}
        pcbY={-4.180000000000007}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.9375}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.975}
              height={1.4}
              ccwRotation={0}
              cornerRadius={0.24375}
            />
            <smtpad
              pcbX={-0.9375}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.975}
              height={1.4}
              ccwRotation={0}
              cornerRadius={0.24375}
            />
          </footprint>
        }
      />
      <chip
        name="L2"
        manufacturerPartNumber="2.2uH"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-10.400000000000006}
        pcbY={1.5949999999999847}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={5.740531871003219e-17}
              pcbY={0.9375}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.975}
              height={1.4}
              ccwRotation={90}
              cornerRadius={0.24375}
            />
            <smtpad
              pcbX={-5.740531871003219e-17}
              pcbY={-0.9375}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.975}
              height={1.4}
              ccwRotation={90}
              cornerRadius={0.24375}
            />
          </footprint>
        }
      />
      <chip
        name="L1"
        manufacturerPartNumber="2.2uH"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-10.900000000000006}
        pcbY={-7.180000000000007}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.9375}
              pcbY={1.1481063742006437e-16}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.975}
              height={1.4}
              ccwRotation={180}
              cornerRadius={0.24375}
            />
            <smtpad
              pcbX={0.9375}
              pcbY={-1.1481063742006437e-16}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.975}
              height={1.4}
              ccwRotation={180}
              cornerRadius={0.24375}
            />
          </footprint>
        }
      />
      <chip
        name="C16"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-10.449999999999989}
        pcbY={-4.280000000000015}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.485}
              pcbY={5.939536975864663e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={0.485}
              pcbY={-5.939536975864663e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C14"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-10.449999999999989}
        pcbY={-3.4050000000000153}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.485}
              pcbY={5.939536975864663e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={0.485}
              pcbY={-5.939536975864663e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C11"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-15.375}
        pcbY={-6.88000000000001}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C9"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-9.025000000000006}
        pcbY={4.5449999999999875}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-8.909305463796994e-17}
              pcbY={-0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={8.909305463796994e-17}
              pcbY={0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C8"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-10}
        pcbY={4.5449999999999875}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-8.909305463796994e-17}
              pcbY={-0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={8.909305463796994e-17}
              pcbY={0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C7"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-8.449999999999989}
        pcbY={-0.9300000000000068}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={2.969768487932332e-17}
              pcbY={0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-2.969768487932332e-17}
              pcbY={-0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C6"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-8.400000000000006}
        pcbY={-4.280000000000015}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.485}
              pcbY={5.939536975864663e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={0.485}
              pcbY={-5.939536975864663e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C3"
        manufacturerPartNumber="1uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={21.034999999999997}
        pcbY={4.2949999999999875}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="J2"
        manufacturerPartNumber="Conn_01x16_Male"
        pinLabels={{
          pin1: ["BALL_16"],
          pin2: ["BALL_15"],
          pin3: ["BALL_14"],
          pin4: ["BALL_13"],
          pin5: ["BALL_1"],
          pin6: ["BALL_2"],
          pin7: ["BALL_3"],
          pin8: ["BALL_4"],
          pin9: ["BALL_7"],
          pin10: ["BALL_6"],
          pin11: ["BALL_5"],
          pin12: ["BALL_8"],
          pin13: ["BALL_9"],
          pin14: ["BALL_10"],
          pin15: ["BALL_12"],
          pin16: ["BALL_11"],
        }}
        pcbX={0}
        pcbY={-10.16000000000001}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <platedhole
              pcbX={19.05}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={16.51}
              pcbY={0}
              portHints={["pin2"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={13.97}
              pcbY={0}
              portHints={["pin3"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={11.43}
              pcbY={0}
              portHints={["pin4"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-19.05}
              pcbY={0}
              portHints={["pin5"]}
              shape="circular_hole_with_rect_pad"
              rectPadWidth={2}
              rectPadHeight={2}
              holeDiameter={1}
              pcbRotation={0}
              rectBorderRadius={0.6}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={-16.51}
              pcbY={0}
              portHints={["pin6"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-13.97}
              pcbY={0}
              portHints={["pin7"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-11.43}
              pcbY={0}
              portHints={["pin8"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-3.81}
              pcbY={0}
              portHints={["pin9"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-6.35}
              pcbY={0}
              portHints={["pin10"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-8.89}
              pcbY={0}
              portHints={["pin11"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-1.27}
              pcbY={0}
              portHints={["pin12"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={1.27}
              pcbY={0}
              portHints={["pin13"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={3.81}
              pcbY={0}
              portHints={["pin14"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={8.89}
              pcbY={0}
              portHints={["pin15"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={6.35}
              pcbY={0}
              portHints={["pin16"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-1.27}
              pcbY={-1.4}
              portHints={["pin12"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={1.27}
              pcbY={-1.4}
              portHints={["pin13"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={3.81}
              pcbY={-1.4}
              portHints={["pin14"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={8.89}
              pcbY={-1.4}
              portHints={["pin15"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={6.35}
              pcbY={-1.4}
              portHints={["pin16"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-13.97}
              pcbY={-1.4}
              portHints={["pin7"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-16.51}
              pcbY={-1.4}
              portHints={["pin6"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-19.05}
              pcbY={-1.4}
              portHints={["pin5"]}
              shape="circular_hole_with_rect_pad"
              rectPadWidth={2}
              rectPadHeight={2}
              holeDiameter={1}
              pcbRotation={0}
              rectBorderRadius={0.6}
              holeOffsetX={0}
              holeOffsetY={0}
            />
            <platedhole
              pcbX={11.43}
              pcbY={-1.4}
              portHints={["pin4"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={13.97}
              pcbY={-1.4}
              portHints={["pin3"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={16.51}
              pcbY={-1.4}
              portHints={["pin2"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={19.05}
              pcbY={-1.4}
              portHints={["pin1"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-8.89}
              pcbY={-1.4}
              portHints={["pin11"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-11.43}
              pcbY={-1.4}
              portHints={["pin8"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-6.35}
              pcbY={-1.4}
              portHints={["pin10"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <platedhole
              pcbX={-3.81}
              pcbY={-1.4}
              portHints={["pin9"]}
              shape="circle"
              outerDiameter={2}
              holeDiameter={1}
            />
            <smtpad
              pcbX={-19.05}
              pcbY={-0.7}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-16.51}
              pcbY={-0.7}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-13.97}
              pcbY={-0.7}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-11.43}
              pcbY={-0.7}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-8.89}
              pcbY={-0.7}
              portHints={["pin11"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-6.35}
              pcbY={-0.7}
              portHints={["pin10"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-3.81}
              pcbY={-0.7}
              portHints={["pin9"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-1.27}
              pcbY={-0.7}
              portHints={["pin12"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.27}
              pcbY={-0.7}
              portHints={["pin13"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.81}
              pcbY={-0.7}
              portHints={["pin14"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={6.35}
              pcbY={-0.7}
              portHints={["pin16"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={8.89}
              pcbY={-0.7}
              portHints={["pin15"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={11.43}
              pcbY={-0.7}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={13.97}
              pcbY={-0.7}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={16.51}
              pcbY={-0.7}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={19.05}
              pcbY={-0.7}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-19.05}
              pcbY={-0.7}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-16.51}
              pcbY={-0.7}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-13.97}
              pcbY={-0.7}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-11.43}
              pcbY={-0.7}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-8.89}
              pcbY={-0.7}
              portHints={["pin11"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-6.35}
              pcbY={-0.7}
              portHints={["pin10"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-3.81}
              pcbY={-0.7}
              portHints={["pin9"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-1.27}
              pcbY={-0.7}
              portHints={["pin12"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.27}
              pcbY={-0.7}
              portHints={["pin13"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={3.81}
              pcbY={-0.7}
              portHints={["pin14"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={6.35}
              pcbY={-0.7}
              portHints={["pin16"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={8.89}
              pcbY={-0.7}
              portHints={["pin15"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={11.43}
              pcbY={-0.7}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={13.97}
              pcbY={-0.7}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={16.51}
              pcbY={-0.7}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
            <smtpad
              pcbX={19.05}
              pcbY={-0.7}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={2}
              height={1.5}
              ccwRotation={0}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="FID6"
        manufacturerPartNumber="Fiducial"
        pinLabels={{}}
        pcbX={22.900000000000006}
        pcbY={6.11999999999999}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={[]}
              shape="circle"
              radius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="FID5"
        manufacturerPartNumber="Fiducial"
        pinLabels={{}}
        pcbX={20.289999999999992}
        pcbY={-7.8100000000000165}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={[]}
              shape="circle"
              radius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="FID4"
        manufacturerPartNumber="Fiducial"
        pinLabels={{}}
        pcbX={21.700000000000017}
        pcbY={-3.480000000000018}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={[]}
              shape="circle"
              radius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="FID3"
        manufacturerPartNumber="Fiducial"
        pinLabels={{}}
        pcbX={22.55000000000001}
        pcbY={6.36999999999999}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={[]}
              shape="circle"
              radius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="FID2"
        manufacturerPartNumber="Fiducial"
        pinLabels={{}}
        pcbX={-14.650000000000006}
        pcbY={8.219999999999985}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={[]}
              shape="circle"
              radius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="FID1"
        manufacturerPartNumber="Fiducial"
        pinLabels={{}}
        pcbX={-22.483000000000004}
        pcbY={5.5249999999999915}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={[]}
              shape="circle"
              radius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="C29"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-14.983000000000004}
        pcbY={8.449999999999989}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-8.909305463796994e-17}
              pcbY={-0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={8.909305463796994e-17}
              pcbY={0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="J4"
        manufacturerPartNumber="MicroSd"
        pinLabels={{
          pin1: ["BALL_MP"],
          pin2: ["BALL_9"],
          pin3: ["BALL_8"],
          pin4: ["BALL_7"],
          pin5: ["BALL_6"],
          pin6: ["BALL_5"],
          pin7: ["BALL_4"],
          pin8: ["BALL_3"],
          pin9: ["BALL_2"],
          pin10: ["BALL_1"],
        }}
        pcbX={-18.542}
        pcbY={0.07499999999998863}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={10.9}
              pcbY={-3.700000000000001}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.9}
              height={1.35}
              ccwRotation={90}
              cornerRadius={0.3375}
            />
            <smtpad
              pcbX={10.9}
              pcbY={2.1999999999999993}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.9}
              height={1.35}
              ccwRotation={90}
              cornerRadius={0.3375}
            />
            <smtpad
              pcbX={9.9}
              pcbY={5.699999999999999}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.2}
              height={1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={6.2}
              pcbY={5.7}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={1.2}
              height={1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.10000000000000034}
              pcbY={5.5}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.55}
              height={1.35}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.34999999999999964}
              pcbY={-5.8}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.17}
              height={1.8}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={0.09999999999999973}
              pcbY={-4.545}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.85}
              height={0.9}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-2.1400702815099999e-16}
              pcbY={-3.495}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.75}
              height={1.1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-1.4665145419789554e-16}
              pcbY={-2.395}
              portHints={["pin5"]}
              shape="rotated_rect"
              width={0.75}
              height={1.1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-7.929588024479111e-17}
              pcbY={-1.295}
              portHints={["pin6"]}
              shape="rotated_rect"
              width={0.75}
              height={1.1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-1.1940306291686694e-17}
              pcbY={-0.195}
              portHints={["pin7"]}
              shape="rotated_rect"
              width={0.75}
              height={1.1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={5.5415267661417733e-17}
              pcbY={0.905}
              portHints={["pin8"]}
              shape="rotated_rect"
              width={0.75}
              height={1.1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.2277084161452216e-16}
              pcbY={2.005}
              portHints={["pin9"]}
              shape="rotated_rect"
              width={0.75}
              height={1.1}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.901264155676266e-16}
              pcbY={3.105}
              portHints={["pin10"]}
              shape="rotated_rect"
              width={0.75}
              height={1.1}
              ccwRotation={90}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="TP27"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={-22.400000000000006}
        pcbY={1.9699999999999847}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.5}
              height={1.5}
              ccwRotation={90}
              cornerRadius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="TP26"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={-22.400000000000006}
        pcbY={-0.6300000000000097}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.5}
              height={1.5}
              ccwRotation={90}
              cornerRadius={0.375}
            />
          </footprint>
        }
      />
      <chip
        name="C77"
        manufacturerPartNumber="4.7uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-13.949999999999989}
        pcbY={0.8889999999999816}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="TP32"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={2.015000000000015}
        pcbY={0.5499989999999855}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <chip
        name="TP30"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={-1.6099999999999852}
        pcbY={2.024998999999994}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <chip
        name="TP29"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={-12.909999999999997}
        pcbY={8.924998999999985}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <chip
        name="TP20"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={0.28999999999999204}
        pcbY={-1.4500010000000145}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <chip
        name="TP19"
        manufacturerPartNumber="SMD_TP"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={0.789999999999992}
        pcbY={-0.9500010000000145}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <chip
        name="D1"
        manufacturerPartNumber="LED_ARGB"
        pinLabels={{
          pin1: ["BALL_2"],
          pin2: ["BALL_1"],
          pin3: ["BALL_4"],
          pin4: ["BALL_3"],
        }}
        pcbX={-22.859999999999985}
        pcbY={5.714999999999989}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32500000000000007}
              pcbY={0.32499999999999996}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32499999999999996}
              pcbY={0.32500000000000007}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32500000000000007}
              pcbY={-0.32499999999999996}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32499999999999996}
              pcbY={-0.32500000000000007}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="D2"
        manufacturerPartNumber="LED_ARGB"
        pinLabels={{
          pin1: ["BALL_2"],
          pin2: ["BALL_1"],
          pin3: ["BALL_4"],
          pin4: ["BALL_3"],
        }}
        pcbX={-22.859999999999985}
        pcbY={-5.715000000000018}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.32500000000000007}
              pcbY={0.32499999999999996}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={270}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32499999999999996}
              pcbY={0.32500000000000007}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={0}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={-0.32500000000000007}
              pcbY={-0.32499999999999996}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={90}
              cornerRadius={0.1}
            />
            <smtpad
              pcbX={0.32499999999999996}
              pcbY={-0.32500000000000007}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.4}
              height={0.4}
              ccwRotation={180}
              cornerRadius={0.1}
            />
          </footprint>
        }
      />
      <chip
        name="SW1"
        manufacturerPartNumber="SW_Push"
        pinLabels={{ pin1: ["BALL_1"], pin2: ["BALL_2"] }}
        pcbX={21.99000000000001}
        pcbY={-3.5000010000000117}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-1.0750000000000002}
              pcbY={-2.075}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.05}
              height={0.65}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-1.0749999999999997}
              pcbY={2.075}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={1.05}
              height={0.65}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.0750000000000002}
              pcbY={2.075}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={1.05}
              height={0.65}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={1.0749999999999997}
              pcbY={-2.075}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={1.05}
              height={0.65}
              ccwRotation={90}
              cornerRadius={0}
            />
          </footprint>
        }
      />
      <chip
        name="OSC1"
        manufacturerPartNumber="KC2520B48.0000C10E00"
        pinLabels={{
          pin1: ["BALL_4"],
          pin2: ["BALL_1"],
          pin3: ["BALL_3"],
          pin4: ["BALL_2"],
        }}
        pcbX={8.266999999999996}
        pcbY={0.17499999999998295}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.7250000000000001}
              pcbY={-1.025}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.8}
              height={0.9}
              ccwRotation={90}
              cornerRadius={0.2}
            />
            <smtpad
              pcbX={0.7249999999999999}
              pcbY={-1.025}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.8}
              height={0.9}
              ccwRotation={90}
              cornerRadius={0}
            />
            <smtpad
              pcbX={-0.7249999999999999}
              pcbY={1.024999}
              portHints={["pin3"]}
              shape="rotated_rect"
              width={0.8}
              height={0.9}
              ccwRotation={90}
              cornerRadius={0.2}
            />
            <smtpad
              pcbX={0.7250000000000001}
              pcbY={1.024999}
              portHints={["pin4"]}
              shape="rotated_rect"
              width={0.8}
              height={0.9}
              ccwRotation={90}
              cornerRadius={0.2}
            />
          </footprint>
        }
      />
      <chip
        name="FB1"
        manufacturerPartNumber="600R"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-13.960000000000008}
        pcbY={8.449998999999991}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={2.969768487932332e-17}
              pcbY={0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-2.969768487932332e-17}
              pcbY={-0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C47"
        manufacturerPartNumber="4.7uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-3.219999999999999}
        pcbY={-6.930000000000007}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-8.909305463796994e-17}
              pcbY={-0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={8.909305463796994e-17}
              pcbY={0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C46"
        manufacturerPartNumber="4.7uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-6.069999999999993}
        pcbY={-7.135000000000005}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={2.969768487932332e-17}
              pcbY={0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-2.969768487932332e-17}
              pcbY={-0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C37"
        manufacturerPartNumber="1uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={9.25}
        pcbY={-5.150000000000006}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-0.485}
              pcbY={5.939536975864663e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={0.485}
              pcbY={-5.939536975864663e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C36"
        manufacturerPartNumber="1uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={11.800000000000011}
        pcbY={6.339999999999989}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={2.969768487932332e-17}
              pcbY={0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-2.969768487932332e-17}
              pcbY={-0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C35"
        manufacturerPartNumber="1uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={19.599999999999994}
        pcbY={-3.0600000000000165}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C34"
        manufacturerPartNumber="1uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={17.80000000000001}
        pcbY={-5.410000000000011}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={-8.909305463796994e-17}
              pcbY={-0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={8.909305463796994e-17}
              pcbY={0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="H3"
        manufacturerPartNumber="MountingHole"
        pinLabels={{}}
        pcbX={22.860000000000014}
        pcbY={-8.890000000000015}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <hole pcbX={0} pcbY={0} diameter={2.54} />
          </footprint>
        }
      />
      <chip
        name="H4"
        manufacturerPartNumber="MountingHole"
        pinLabels={{}}
        pcbX={22.860000000000014}
        pcbY={8.889999999999986}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <hole pcbX={0} pcbY={0} diameter={2.54} />
          </footprint>
        }
      />
      <chip
        name="H2"
        manufacturerPartNumber="MountingHole"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={-22.859999999999985}
        pcbY={-8.890000000000015}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <platedhole
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              outerDiameter={4}
              holeDiameter={2.54}
            />
          </footprint>
        }
      />
      <chip
        name="H1"
        manufacturerPartNumber="MountingHole"
        pinLabels={{ pin1: ["BALL_1"] }}
        pcbX={-22.859999999999985}
        pcbY={8.889999999999986}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <platedhole
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
              shape="circle"
              outerDiameter={4}
              holeDiameter={2.54}
            />
          </footprint>
        }
      />
      <chip
        name="R19"
        manufacturerPartNumber="240R"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={12.99199999999999}
        pcbY={2.9749999999999943}
        layer="bottom"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="FB3"
        manufacturerPartNumber="600R"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={13.990000000000009}
        pcbY={-7.250001000000012}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.485}
              pcbY={5.939536975864663e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={0.485}
              pcbY={-5.939536975864663e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="FB2"
        manufacturerPartNumber="600R"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={8.289999999999992}
        pcbY={-7.050001000000009}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-8.909305463796994e-17}
              pcbY={-0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={8.909305463796994e-17}
              pcbY={0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={270}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C24"
        manufacturerPartNumber="22uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={19.090000000000003}
        pcbY={-7.250001000000012}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.7875}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.875}
              height={0.95}
              ccwRotation={0}
              cornerRadius={0.21875}
            />
            <smtpad
              pcbX={-0.7875}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.875}
              height={0.95}
              ccwRotation={0}
              cornerRadius={0.21875}
            />
          </footprint>
        }
      />
      <chip
        name="C23"
        manufacturerPartNumber="22uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={10.490000000000009}
        pcbY={-7.250001000000012}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.7875}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.875}
              height={0.95}
              ccwRotation={0}
              cornerRadius={0.21875}
            />
            <smtpad
              pcbX={-0.7875}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.875}
              height={0.95}
              ccwRotation={0}
              cornerRadius={0.21875}
            />
          </footprint>
        }
      />
      <chip
        name="C22"
        manufacturerPartNumber="1uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={16.090000000000003}
        pcbY={-7.250001000000012}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.485}
              pcbY={5.939536975864663e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={0.485}
              pcbY={-5.939536975864663e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C21"
        manufacturerPartNumber="1uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={8.890000000000015}
        pcbY={-5.4500010000000145}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={-0.485}
              pcbY={5.939536975864663e-17}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={0.485}
              pcbY={-5.939536975864663e-17}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={180}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C12"
        manufacturerPartNumber="4.7uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-12.576999999999998}
        pcbY={-1.2700000000000102}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C17"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-13.534999999999997}
        pcbY={-6.984999000000016}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C15"
        manufacturerPartNumber="10uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-13.534999999999997}
        pcbY={-7.874000000000009}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={0.485}
              pcbY={0}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-0.485}
              pcbY={0}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={0}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <chip
        name="C13"
        manufacturerPartNumber="4.7uF"
        pinLabels={{ pin1: ["BALL_2"], pin2: ["BALL_1"] }}
        pcbX={-18}
        pcbY={0.03999999999999204}
        layer="top"
        noSchematicRepresentation
        pcbStyle={{ silkscreenTextPosition: "none" }}
        footprint={
          <footprint originalLayer="top">
            <smtpad
              pcbX={2.969768487932332e-17}
              pcbY={0.485}
              portHints={["pin1"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
            <smtpad
              pcbX={-2.969768487932332e-17}
              pcbY={-0.485}
              portHints={["pin2"]}
              shape="rotated_rect"
              width={0.59}
              height={0.64}
              ccwRotation={90}
              cornerRadius={0.1475}
            />
          </footprint>
        }
      />
      <autoroutingphase name="ddr" phaseIndex={0} autorouter="bus_lanes" />
      <autoroutingphase name="stubs" phaseIndex={1} autorouter="auto_local" />
      <autoroutingphase
        name="escape"
        phaseIndex={2}
        autorouter="fanout"
        fanoutPourNetMap={{
          inner1: ["N0025"],
          inner3: [
            "N0000",
            "N0001",
            "N0020",
            "N0095",
            "N0096",
            "N0097",
            "N0098",
            "N0099",
            "N0168",
            "N0169",
          ],
        }}
        fanoutRoutingLayers={["top", "inner2", "inner3", "bottom"]}
      />
      <trace
        name="DDR_A0"
        from=".U3 > .pin49"
        to=".U4 > .pin22"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A1"
        from=".U3 > .pin18"
        to=".U4 > .pin15"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A10"
        from=".U3 > .pin92"
        to=".U4 > .pin33"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A11"
        from=".U3 > .pin17"
        to=".U4 > .pin9"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A12"
        from=".U3 > .pin76"
        to=".U4 > .pin21"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A13"
        from=".U3 > .pin2"
        to=".U4 > .pin4"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A14"
        from=".U3 > .pin15"
        to=".U4 > .pin3"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A15"
        from=".U3 > .pin94"
        to=".U4 > .pin27"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A2"
        from=".U3 > .pin34"
        to=".U4 > .pin16"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A3"
        from=".U3 > .pin31"
        to=".U4 > .pin23"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A4"
        from=".U3 > .pin47"
        to=".U4 > .pin14"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A5"
        from=".U3 > .pin50"
        to=".U4 > .pin17"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A6"
        from=".U3 > .pin33"
        to=".U4 > .pin8"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A7"
        from=".U3 > .pin16"
        to=".U4 > .pin11"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A8"
        from=".U3 > .pin1"
        to=".U4 > .pin2"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_A9"
        from=".U3 > .pin3"
        to=".U4 > .pin10"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_BA0"
        from=".U3 > .pin78"
        to=".U4 > .pin29"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_BA1"
        from=".U3 > .pin93"
        to=".U4 > .pin20"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_BA2"
        from=".U3 > .pin75"
        to=".U4 > .pin28"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_CAS"
        from=".U3 > .pin198"
        to=".U4 > .pin40"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_CK_P"
        from=".U3 > .pin278"
        to=".U4 > .pin45"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_CK_N"
        from=".U3 > .pin279"
        to=".U4 > .pin39"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_CKE"
        from=".U3 > .pin274"
        to=".U4 > .pin37"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_CS"
        from=".U3 > .pin178"
        to=".U4 > .pin35"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL0"
        from=".U3 > .pin258"
        to=".U4 > .pin70"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL1"
        from=".U3 > .pin228"
        to=".U4 > .pin63"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU2"
        from=".U3 > .pin230"
        to=".U4 > .pin80"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU3"
        from=".U3 > .pin229"
        to=".U4 > .pin83"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU4"
        from=".U3 > .pin247"
        to=".U4 > .pin93"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU5"
        from=".U3 > .pin273"
        to=".U4 > .pin95"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU6"
        from=".U3 > .pin246"
        to=".U4 > .pin86"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU7"
        from=".U3 > .pin275"
        to=".U4 > .pin94"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL2"
        from=".U3 > .pin257"
        to=".U4 > .pin65"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL3"
        from=".U3 > .pin242"
        to=".U4 > .pin62"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL4"
        from=".U3 > .pin225"
        to=".U4 > .pin52"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL5"
        from=".U3 > .pin196"
        to=".U4 > .pin50"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL6"
        from=".U3 > .pin256"
        to=".U4 > .pin59"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQL7"
        from=".U3 > .pin195"
        to=".U4 > .pin51"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU0"
        from=".U3 > .pin260"
        to=".U4 > .pin75"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQU1"
        from=".U3 > .pin244"
        to=".U4 > .pin82"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DML"
        from=".U3 > .pin245"
        to=".U4 > .pin69"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQSU_P"
        from=".U3 > .pin276"
        to=".U4 > .pin81"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQSU_N"
        from=".U3 > .pin262"
        to=".U4 > .pin87"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_ODT"
        from=".U3 > .pin197"
        to=".U4 > .pin42"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_RAS"
        from=".U3 > .pin180"
        to=".U4 > .pin46"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DMU"
        from=".U3 > .pin243"
        to=".U4 > .pin76"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQSL_P"
        from=".U3 > .pin226"
        to=".U4 > .pin64"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_DQSL_N"
        from=".U3 > .pin240"
        to=".U4 > .pin58"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <trace
        name="DDR_WE"
        from=".U3 > .pin179"
        to=".U4 > .pin34"
        thickness={0.0889}
        routingPhaseIndex={0}
      />
      <net
        name="N0055_TERMINATION"
        connectsTo={[".C27 > .pin1", ".R13 > .pin1", ".R5 > .pin1"]}
        nominalTraceWidth={0.0889}
        routingPhaseIndex={1}
      />
      <net
        name="N0122_TERMINATION"
        connectsTo={[".R5 > .pin2", ".U3 > .pin278", ".U4 > .pin45"]}
        nominalTraceWidth={0.0889}
        routingPhaseIndex={1}
      />
      <net
        name="N0123_TERMINATION"
        connectsTo={[".R13 > .pin2", ".U3 > .pin279", ".U4 > .pin39"]}
        nominalTraceWidth={0.0889}
        routingPhaseIndex={1}
      />
      <net name="N0000" isGroundNet={false} />
      <trace from=".C21 > .pin2" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".C23 > .pin2" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".C30 > .pin1" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".C32 > .pin1" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".C34 > .pin2" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".C36 > .pin2" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".FB2 > .pin2" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin12" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin19" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin24" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin38" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin41" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin57" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin7" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin73" to="net.N0000" routingPhaseIndex={2} />
      <trace from=".U4 > .pin89" to="net.N0000" routingPhaseIndex={2} />
      <copperpour
        name="N0000_PLANE_0"
        connectsTo="net.N0000"
        layer="inner3"
        outline={[
          { x: 19.840000000000003, y: 6.899998999999994 },
          { x: 19.189999999999998, y: 7.539999999999992 },
          { x: 10.039999999999992, y: 7.539999999999992 },
          { x: 10.039999999999992, y: 0.6999989999999912 },
          { x: 8.039999999999992, y: 0.6999989999999912 },
          { x: 8.039999999999992, y: -7.750001000000012 },
          { x: 10.490000000000009, y: -7.7000010000000145 },
          { x: 10.490000000000009, y: -6.300001000000009 },
          { x: 10.490000000000009, y: -5.942894218813336 },
          { x: 10.588234786931963, y: -5.255250710289602 },
          { x: 10.490000000000009, y: -4.862311562561757 },
          { x: 10.490000000000009, y: -1.423150890541777 },
          { x: 11.740000000000009, y: -1.3831498905417874 },
          { x: 11.740000000000009, y: 0.29999899999998547 },
          { x: 13.539999999999992, y: 0.29999899999998547 },
          { x: 13.539999999999992, y: -5.210000000000022 },
          { x: 18.140000000000015, y: -5.210000000000022 },
          { x: 18.140000000000015, y: -3.9989250094130284 },
          { x: 16.439999999999998, y: -3.798926009413023 },
          { x: 16.439999999999998, y: 0.24999797435896198 },
          { x: 19.840000000000003, y: 0.2499988461538436 },
        ]}
        clearance={0.2}
      />
      <net name="N0001" isGroundNet={false} />
      <trace from=".C22 > .pin2" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".C24 > .pin2" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".C31 > .pin1" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".C33 > .pin1" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".C35 > .pin2" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".C37 > .pin2" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".FB3 > .pin2" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin49" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin53" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin66" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin67" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin77" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin79" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin84" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin92" to="net.N0001" routingPhaseIndex={2} />
      <trace from=".U4 > .pin96" to="net.N0001" routingPhaseIndex={2} />
      <copperpour
        name="N0001_PLANE_0"
        connectsTo="net.N0001"
        layer="inner3"
        outline={[
          { x: 11.917000000000002, y: -7.700000000000017 },
          { x: 12.417000000000002, y: -8.125000000000014 },
          { x: 20.342000000000013, y: -8.150000000000006 },
          { x: 20.439999999999998, y: 0.149998999999994 },
          { x: 16.539999999999992, y: 0.1499979999999823 },
          { x: 16.539999999999992, y: -3.7100010000000054 },
          { x: 18.24000000000001, y: -3.910000000000011 },
          { x: 18.24000000000001, y: -5.3100000000000165 },
          { x: 13.439999999999998, y: -5.3100000000000165 },
          { x: 13.439999999999998, y: 0.19999899999999116 },
          { x: 11.840000000000003, y: 0.19999899999999116 },
          { x: 11.840000000000003, y: -1.4800010000000157 },
          { x: 10.590000000000003, y: -1.5200020000000052 },
          { x: 10.590000000000003, y: -4.850001000000006 },
          { x: 10.689999999999998, y: -5.250001000000012 },
          { x: 10.590000000000003, y: -5.9500010000000145 },
          { x: 10.590000000000003, y: -7.700000000000017 },
        ]}
        clearance={0.2}
      />
      <net name="N0020" isGroundNet={false} />
      <trace from=".C1 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".C19 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".C2 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".C20 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".C25 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".C26 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".C3 > .pin2" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".C4 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".R1 > .pin2" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".R2 > .pin1" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".U3 > .pin227" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".U3 > .pin231" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".U3 > .pin48" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".U4 > .pin26" to="net.N0020" routingPhaseIndex={2} />
      <trace from=".U4 > .pin54" to="net.N0020" routingPhaseIndex={2} />
      <copperpour
        name="N0020_PLANE_0"
        connectsTo="net.N0020"
        layer="inner3"
        outline={[
          { x: 2.890000000000015, y: -2.300001000000009 },
          { x: 3.5900000000000034, y: -2.300001000000009 },
          { x: 3.8400000000000034, y: -2.4500010000000145 },
          { x: 3.9420000000000073, y: -2.500000000000014 },
          { x: 3.9420000000000073, y: -2.8500000000000085 },
          { x: 3.8400000000000034, y: -2.950000000000017 },
          { x: 3.8400000000000034, y: -3.2000010000000145 },
          { x: 4.090000000000003, y: -3.350001000000006 },
          { x: 4.490000000000009, y: -3.350001000000006 },
          { x: 4.640000000000015, y: -3.2000010000000145 },
          { x: 4.640000000000015, y: -2.7500010000000117 },
          { x: 5.064999999999998, y: -2.0750010000000145 },
          { x: 6.039999999999992, y: -2.100001000000006 },
          { x: 6.090000000000003, y: -1.850001000000006 },
          { x: 6.090000000000003, y: -0.975001000000006 },
          { x: 5.950000000000017, y: -0.3300000000000125 },
          { x: 5.950000000000017, y: 0.2699999999999818 },
          { x: 6.090000000000003, y: 1.0499989999999855 },
          { x: 6.090000000000003, y: 2.274998999999994 },
          { x: 6.990000000000009, y: 3.1749989999999855 },
          { x: 6.990000000000009, y: 4.749998999999988 },
          { x: 6.789999999999992, y: 4.899998999999994 },
          { x: 4.990000000000009, y: 4.899998999999994 },
          { x: 4.789999999999992, y: 4.699998999999991 },
          { x: 4.789999999999992, y: 3.899998999999994 },
          { x: 5.390000000000015, y: 3.2499989999999883 },
          { x: 5.390000000000015, y: 0.19999899999999116 },
          { x: 4.789999999999992, y: -0.15000100000001737 },
          { x: 4.130720812524686, y: -0.17637216749902507 },
          { x: 4.02027756377322, y: -0.2500010000000117 },
          { x: 3.5172727272727116, y: -0.2500010000000117 },
          { x: 3.289999999999992, y: -0.7500010000000117 },
          { x: 2.140000000000015, y: -0.7500010000000117 },
          { x: 2.039999999999992, y: -1.0500010000000088 },
        ]}
        clearance={0.2}
      />
      <net name="N0025" isGroundNet />
      <trace from=".C1 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C11 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C12 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C13 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C14 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C15 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C16 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C17 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C19 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C2 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C20 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C21 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C22 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C23 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C24 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C25 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C26 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C27 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C28 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C29 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C3 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C30 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C31 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C32 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C33 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C34 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C35 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C36 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C37 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C4 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C46 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C47 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C48 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C49 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C50 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C51 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C52 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C53 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C54 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C55 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C56 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C57 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C58 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C59 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C6 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C60 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C61 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C62 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C63 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C64 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C65 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C66 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C67 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C68 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C69 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C7 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C70 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C71 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C74 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C75 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C76 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C77 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C8 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".C9 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J2 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J2 > .pin8" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J3 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J3 > .pin17" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J3 > .pin4" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J3 > .pin5" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J3 > .pin8" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J4 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J4 > .pin5" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J5 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J5 > .pin3" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".J6 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".OSC1 > .pin4" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R10 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R11 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R12 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R14 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R15 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R16 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R19 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R2 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R26 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R27 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R33 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R35 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R38 > .pin2" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R45 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".R9 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".SW1 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U1 > .pin3" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U10 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U2 > .pin3" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin100" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin101" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin102" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin103" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin104" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin106" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin107" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin108" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin113" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin114" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin115" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin116" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin117" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin118" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin119" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin12" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin120" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin121" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin122" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin123" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin124" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin125" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin13" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin130" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin131" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin132" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin133" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin134" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin135" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin136" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin137" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin138" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin14" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin140" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin141" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin142" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin147" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin148" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin149" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin150" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin151" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin152" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin153" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin154" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin155" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin156" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin157" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin158" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin159" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin160" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin165" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin166" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin167" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin168" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin169" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin170" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin171" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin172" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin173" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin175" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin176" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin182" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin183" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin184" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin185" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin186" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin187" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin188" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin189" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin190" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin191" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin192" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin193" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin20" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin200" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin201" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin202" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin203" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin204" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin205" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin206" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin212" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin213" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin217" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin218" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin223" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin234" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin239" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin24" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin241" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin249" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin253" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin261" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin265" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin27" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin28" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin29" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin32" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin43" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin44" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin45" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin59" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin60" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin61" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin62" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin63" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin67" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin68" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin71" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin72" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin73" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin74" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin80" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin81" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin82" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin83" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin84" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin85" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin86" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin88" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin89" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin90" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin91" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin96" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin97" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin98" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U3 > .pin99" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin1" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin13" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin18" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin25" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin30" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin44" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin47" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin55" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin6" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin60" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin61" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin68" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin71" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin72" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin74" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin78" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin85" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin88" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin90" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U4 > .pin91" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U5 > .pin11" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U5 > .pin13" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U5 > .pin17" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U5 > .pin9" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U6 > .pin5" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U7 > .pin3" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U9 > .pin14" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U9 > .pin17" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U9 > .pin4" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U9 > .pin5" to="net.N0025" routingPhaseIndex={2} />
      <trace from=".U9 > .pin6" to="net.N0025" routingPhaseIndex={2} />
      <copperpour
        name="N0025_PLANE_INNER1"
        connectsTo="net.N0025"
        layer="inner1"
        clearance={0.2}
      />
      <copperpour
        name="N0025_PLANE_INNER4"
        connectsTo="net.N0025"
        layer="inner4"
        clearance={0.2}
      />
      <net name="N0095" isGroundNet={false} />
      <trace from=".C15 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C17 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C48 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C5 > .pin2" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C50 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C52 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C54 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C56 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C57 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C58 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C59 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C60 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".C61 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".L1 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".R17 > .pin2" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".TP32 > .pin1" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin105" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin112" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin129" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin139" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin146" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin164" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin174" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin216" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin232" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin235" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin54" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin57" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U3 > .pin66" to="net.N0095" routingPhaseIndex={2} />
      <trace from=".U9 > .pin9" to="net.N0095" routingPhaseIndex={2} />
      <copperpour
        name="N0095_PLANE_0"
        connectsTo="net.N0095"
        layer="inner3"
        outline={[
          { x: -1.1099999999999852, y: 0.899998999999994 },
          { x: -0.8100000000000023, y: 1.399998999999994 },
          { x: 1.789999999999992, y: 1.399998999999994 },
          { x: 2.0900000000000034, y: 1.5999989999999826 },
          { x: 3.4399999999999977, y: 1.5499989999999855 },
          { x: 3.6899999999999977, y: 1.3499989999999826 },
          { x: 3.890000000000015, y: 1.3499989999999826 },
          { x: 3.990000000000009, y: 1.4499989999999912 },
          { x: 3.990000000000009, y: 2.7999989999999855 },
          { x: 3.240000000000009, y: 3.2999989999999855 },
          { x: 2.039999999999992, y: 4.499998999999988 },
          { x: 2.039999999999992, y: 4.699998999999991 },
          { x: 1.9399999999999977, y: 4.7999989999999855 },
          { x: 0.18999999999999773, y: 4.7999989999999855 },
          { x: 0.03999999999999204, y: 4.649998999999994 },
          { x: 0.03999999999999204, y: 3.449998999999991 },
          { x: -0.2599999999999909, y: 3.2499989999999883 },
          { x: -1.210000000000008, y: 3.2499989999999883 },
          { x: -2.049999999999983, y: 2.579999999999984 },
          { x: -2.049999999999983, y: 1.1299999999999955 },
          { x: -2.0600000000000023, y: 0.8499989999999826 },
          { x: -1.9099999999999966, y: 0.6999989999999912 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0095_PLANE_1"
        connectsTo="net.N0095"
        layer="inner3"
        outline={[
          { x: -2.6999999999999886, y: 0.8699999999999903 },
          { x: -3.6500000000000057, y: 1.079999999999984 },
          { x: -4.689999999999998, y: 0.44999999999998863 },
          { x: -5.849999999999994, y: -0.38000000000000966 },
          { x: -6.5, y: -0.3300000000000125 },
          { x: -7.349999999999994, y: -1.3800000000000097 },
          { x: -8.099999999999994, y: -1.3300000000000125 },
          { x: -9.47999999999999, y: -2.3000000000000114 },
          { x: -10.259999999999991, y: -2.8500000000000085 },
          { x: -11.400000000000006, y: -4.030000000000015 },
          { x: -11.699999999999989, y: -4.930000000000007 },
          { x: -11.699999999999989, y: -5.430000000000007 },
          { x: -13.400000000000006, y: -6.0800000000000125 },
          { x: -13.400000000000006, y: -6.480000000000018 },
          { x: -10.949999999999989, y: -6.480000000000018 },
          { x: -10.659999999999997, y: -4.360000000000014 },
          { x: -8.689999999999998, y: -3.420000000000016 },
          { x: -7.3799999999999955, y: -3.760000000000005 },
          { x: -4.759999999999991, y: -3.6200000000000045 },
          { x: -3.1999999999999886, y: -1.8800000000000097 },
          { x: -3.25, y: -0.18000000000000682 },
          { x: -2.9000000000000057, y: 0.1699999999999875 },
          { x: -1.0999999999999943, y: 0.8699999999999903 },
          { x: -1.6500000000000057, y: 1.7699999999999818 },
        ]}
        clearance={0.2}
      />
      <net name="N0096" isGroundNet={false} />
      <trace from=".C10 > .pin2" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".C62 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".C64 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".C66 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".C68 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".C8 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".C9 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".FB2 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".FB3 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".L2 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".R1 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".R34 > .pin2" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".R4 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".TP31 > .pin1" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin214" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin215" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin219" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin220" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin233" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin248" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin259" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin264" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin272" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin64" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin65" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U3 > .pin77" to="net.N0096" routingPhaseIndex={2} />
      <trace from=".U9 > .pin7" to="net.N0096" routingPhaseIndex={2} />
      <copperpour
        name="N0096_PLANE_0"
        connectsTo="net.N0096"
        layer="inner3"
        outline={[
          { x: 0.4399999999999977, y: -2.800001000000009 },
          { x: 1.6899999999999977, y: -4.000001000000012 },
          { x: 3.740000000000009, y: -4.000001000000012 },
          { x: 3.890000000000015, y: -7.300001000000009 },
          { x: 5.289999999999992, y: -8.550001000000009 },
          { x: 7.539999999999992, y: -8.600001000000006 },
          { x: 11.965000000000003, y: -8.450001000000015 },
          { x: 11.342000000000013, y: -7.800000000000011 },
          { x: 9.872440159429175, y: -7.812625084540997 },
          { x: 7.939999999999998, y: -7.852062638815056 },
          { x: 7.939999999999998, y: -7.829226804123721 },
          { x: 7.849999999999994, y: -7.8300000000000125 },
          { x: 7.099999999999994, y: -7.280000000000015 },
          { x: 7.090000000000003, y: -4.000001000000012 },
          { x: 7.090000000000003, y: 0.6999989999999912 },
          { x: 8.099999999999994, y: 2.269999999999982 },
          { x: 8.099999999999994, y: 6.6499999999999915 },
          { x: 6.050000000000011, y: 6.674999999999983 },
          { x: 6.050000000000011, y: 8.219999999999985 },
          { x: 5.75, y: 8.61999999999999 },
          { x: 2.8000000000000114, y: 8.669999999999987 },
          { x: 2.3499999999999943, y: 8.679999999999993 },
          { x: -1.049999999999983, y: 8.669999999999987 },
          { x: -2.5, y: 7.819999999999993 },
          { x: -5.849999999999994, y: 7.769999999999982 },
          { x: -7.299999999999983, y: 7.769999999999982 },
          { x: -7.849999999999994, y: 7.769999999999982 },
          { x: -8.990000000000009, y: 7.109999999999985 },
          { x: -8.960000000000008, y: 5.47999999999999 },
          { x: -9.400000000000006, y: 4.4199999999999875 },
          { x: -10.199999999999989, y: 3.819999999999993 },
          { x: -10.199999999999989, y: 3.319999999999993 },
          { x: -8.5, y: 3.319999999999993 },
          { x: -5.22999999999999, y: 3.999999999999986 },
          { x: -1.4499020000000087, y: 6.735965999999991 },
          { x: -0.8499999999999943, y: 6.529999999999987 },
          { x: 2.0999999999999943, y: 6.579999999999984 },
          { x: 2.9399999999999977, y: 5.699998999999991 },
          { x: 2.9399999999999977, y: 3.9999989999999883 },
          { x: 3.9399999999999977, y: 3.949998999999991 },
          { x: 3.8400000000000034, y: 4.649998999999994 },
          { x: 4.140000000000015, y: 4.949998999999991 },
          { x: 4.898578643762704, y: 4.949998999999991 },
          { x: 4.9485786437627155, y: 4.999998999999988 },
          { x: 6.8233333333333235, y: 4.999998999999988 },
          { x: 7.090000000000003, y: 4.799999 },
          { x: 7.090000000000003, y: 3.1335776437626777 },
          { x: 6.189999999999998, y: 2.233577643762686 },
          { x: 6.189999999999998, y: 1.0410957671605985 },
          { x: 6.050000000000011, y: 0.2610967671605948 },
          { x: 6.050000000000011, y: -0.3192722025950019 },
          { x: 6.189999999999998, y: -0.9642732025949954 },
          { x: 6.189999999999998, y: -1.859902951359345 },
          { x: 6.121555582971354, y: -2.2021250365025082 },
          { x: 5.390000000000015, y: -2.183367201041719 },
          { x: 5.390000000000015, y: -2.2000010000000145 },
          { x: 5.215000000000003, y: -2.300001000000009 },
          { x: 5.047529512701544, y: -2.2904312578686756 },
          { x: 4.740000000000009, y: -2.7788604839240776 },
          { x: 4.740000000000009, y: -3.2414223562373223 },
          { x: 4.531421356237303, y: -3.4500010000000003 },
          { x: 4.062301603505148, y: -3.4500010000000003 },
          { x: 3.9399999999999977, y: -3.376620037896913 },
          { x: 3.9399999999999977, y: -3.4500010000000145 },
          { x: 3.164999999999992, y: -3.4500010000000145 },
          { x: 2.914999999999992, y: -3.175001000000009 },
          { x: 2.9420000000000073, y: -3.0500000000000114 },
          { x: 3.141999999999996, y: -2.9000000000000057 },
          { x: 3.140000000000015, y: -2.7000010000000145 },
          { x: 3.141999999999996, y: -2.500000000000014 },
          { x: 2.8795026249999864, y: -2.400001000000003 },
          { x: 2.8370702683373565, y: -2.400001000000003 },
          { x: 2.837069740593705, y: -2.400000223906389 },
          { x: 2.6899999999999977, y: -2.4000010000000174 },
          { x: 2.039999999999992, y: -2.4000010000000174 },
          { x: 1.1400000000000148, y: -1.1500010000000174 },
          { x: 1.1400000000000148, y: -0.850001000000006 },
          { x: 1.289999999999992, y: -0.7000010000000145 },
          { x: 2.0512574113277253, y: -0.7000010000000145 },
          { x: 2.0679240779944053, y: -0.6500010000000174 },
          { x: 2.4566666666666777, y: -0.6500010000000174 },
          { x: 2.5900000000000034, y: -0.5500010000000088 },
          { x: 2.4399999999999977, y: -0.350001000000006 },
          { x: 2.240000000000009, y: -0.2500010000000117 },
          { x: 2.2066666666666777, y: -0.2500010000000117 },
          { x: 1.4399999999999977, y: -0.2500010000000117 },
          { x: 0.9399999999999977, y: 0.04999899999998547 },
          { x: 0.21227123769307354, y: 0.030848881455739274 },
          { x: -0.32464474932902476, y: -0.506067105566359 },
          { x: -0.679094892080002, y: -0.4554306475200036 },
          { x: -0.6500000000000057, y: -0.6300000000000097 },
          { x: -0.75, y: -1.7300000000000182 },
          { x: 0.3400000000000034, y: -1.7500010000000117 },
        ]}
        clearance={0.2}
      />
      <net name="N0097" isGroundNet={false} />
      <trace from=".C47 > .pin2" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".C49 > .pin1" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".C51 > .pin1" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".C53 > .pin1" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".C55 > .pin1" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".TP30 > .pin1" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".U10 > .pin4" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".U3 > .pin199" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".U3 > .pin208" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".U3 > .pin79" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".U3 > .pin87" to="net.N0097" routingPhaseIndex={2} />
      <trace from=".U9 > .pin8" to="net.N0097" routingPhaseIndex={2} />
      <copperpour
        name="N0097_PLANE_0"
        connectsTo="net.N0097"
        layer="inner3"
        outline={[
          { x: -1.210000000000008, y: -0.15000100000001737 },
          { x: -0.8499999999999943, y: -0.3300000000000125 },
          { x: -0.3599999999999852, y: -0.40000100000001737 },
          { x: 0.2400000000000091, y: 0.19999899999999116 },
          { x: 1.8400000000000034, y: 0.149998999999994 },
          { x: 2.240000000000009, y: -0.15000100000001737 },
          { x: 3.990000000000009, y: -0.15000100000001737 },
          { x: 4.140000000000015, y: -0.050001000000008844 },
          { x: 4.140000000000015, y: 0.04999899999998547 },
          { x: 3.1899999999999977, y: 0.9999989999999883 },
          { x: 0.09000000000000341, y: 0.9999989999999883 },
          { x: -0.6099999999999852, y: 0.19999899999999116 },
          { x: -1.3599999999999852, y: 0.19999899999999116 },
          { x: -1.3599999999999852, y: -0.100001000000006 },
        ]}
        clearance={0.2}
      />
      <net name="N0098" isGroundNet={false} />
      <trace from=".C14 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C16 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C18 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C46 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C63 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C65 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C67 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C69 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C74 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".C75 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".D1 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".FB1 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".J2 > .pin6" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".L3 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".OSC1 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".OSC1 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R28 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R30 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R31 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R37 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R39 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R40 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R41 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R42 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".R43 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".TP29 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U10 > .pin3" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U3 > .pin181" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U3 > .pin207" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U3 > .pin221" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U3 > .pin222" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U3 > .pin69" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U3 > .pin70" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U3 > .pin95" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U6 > .pin1" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U9 > .pin2" to="net.N0098" routingPhaseIndex={2} />
      <trace from=".U9 > .pin3" to="net.N0098" routingPhaseIndex={2} />
      <copperpour
        name="N0098_PLANE_0"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: 2.073333333333352, y: -0.15000100000001737 },
          { x: 1.8052853095094292, y: 0.05103501786793174 },
          { x: 1.0956797434844816, y: 0.07321019180621136 },
          { x: 1.4676983964948533, y: -0.15000100000001737 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_1"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: 2.623333333333335, y: -0.6500010000000174 },
          { x: 3.2256086729673257, y: -0.6500010000000174 },
          { x: 3.4074268547855127, y: -0.2500010000000117 },
          { x: 2.463606797749975, y: -0.2500010000000117 },
          { x: 2.505835921350041, y: -0.2711155618000447 },
          { x: 2.730000000000018, y: -0.5700009999999907 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_2"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: 2.7690699846024245, y: -2.3000005827427685 },
          { x: 1.9294853248177048, y: -1.0653172595299765 },
          { x: 2.017924077994394, y: -0.8000010000000088 },
          { x: 1.331421356237314, y: -0.8000010000000088 },
          { x: 1.240000000000009, y: -0.8914223562373138 },
          { x: 1.240000000000009, y: -1.1177463133250427 },
          { x: 2.0912233744059847, y: -2.300001000000023 },
          { x: 2.6899997362052943, y: -2.300001000000023 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_3"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: 3.8400000000000034, y: -3.316620037896911 },
          { x: 3.740000000000009, y: -3.256620037896923 },
          { x: 3.740000000000009, y: -2.907997479720251 },
          { x: 3.842000000000013, y: -2.8079974797202425 },
          { x: 3.842000000000013, y: -2.5623493474663235 },
          { x: 3.79218208874903, y: -2.537929291146341 },
          { x: 3.562301603505148, y: -2.400001000000003 },
          { x: 3.1604051881780038, y: -2.400001000000003 },
          { x: 3.242691514672458, y: -2.4313481719978967 },
          { x: 3.240004999875026, y: -2.7000009950003943 },
          { x: 3.2425012430830975, y: -2.9496240676876795 },
          { x: 3.0318642841257883, y: -3.1076017869056614 },
          { x: 3.023610882852978, y: -3.1458122836651086 },
          { x: 3.209236988611991, y: -3.35000100000002 },
          { x: 3.8400000000000034, y: -3.35000100000002 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_4"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: 5.224958416547565, y: -2.1791353655685697 },
          { x: 5.119310323879432, y: -2.1764264401155486 },
          { x: 5.108404960797628, y: -2.1937467226572522 },
          { x: 5.191117307020107, y: -2.198473142441401 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_5"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: -13.280000000000001, y: 1.8085508850365386 },
          { x: -13.280000000000001, y: 1.872438297424111 },
          { x: -14.229974818042677, y: 0.958603825719976 },
          { x: -14.458578643762678, y: 0.7299999999999898 },
          { x: -14.439323418277183, y: 0.7299999999999898 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_6"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: 7.194007551373858, y: 0.6768409094436834 },
          { x: 7.189999999999998, y: 0.6706113454194167 },
          { x: 7.189999999999998, y: -3.999848561285333 },
          { x: 7.199845626161192, y: -7.2292129575999695 },
          { x: 7.882352997211058, y: -7.729718363036525 },
          { x: 7.939999999999998, y: -7.729223113871669 },
          { x: 7.939999999999998, y: 0.6768409094436834 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_7"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: 3.654579446793605, y: 0.6768409094436834 },
          { x: 4.240000000000009, y: 0.09142035623729328 },
          { x: 4.240000000000009, y: -0.07192103197444055 },
          { x: 4.76112196585305, y: -0.05107615334031834 },
          { x: 5.2900000000000205, y: 0.257436033245412 },
          { x: 5.2900000000000205, y: 0.6768409094436834 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_8"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: -19.054986708719554, y: 0.6768409094436834 },
          { x: -19.05382313485623, y: 0.11759822138103004 },
          { x: -18.494580446793577, y: 0.6768409094436834 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_9"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: -7.599999999999994, y: 0.6768409094436834 },
          { x: -7.599999999999994, y: -0.38000000000000966 },
          { x: -10.708578643762678, y: -0.38000000000000966 },
          { x: -12.658578643762667, y: -2.3300000000000125 },
          { x: -14.056792734942007, y: -2.3300000000000125 },
          { x: -14.800000000000011, y: -3.1196577191241346 },
          { x: -14.800000000000011, y: -4.388578643762699 },
          { x: -13.400000000000006, y: -5.788578643762705 },
          { x: -13.400000000000006, y: -5.972939560451778 },
          { x: -11.799999999999983, y: -5.361174854569413 },
          { x: -11.799999999999983, y: -4.913772233983153 },
          { x: -11.487690401269305, y: -3.9768434377910893 },
          { x: -10.325351832858644, y: -2.7737210599625115 },
          { x: -9.537566258715145, y: -2.2182312320408215 },
          { x: -8.128600606456075, y: -1.2278713170471178 },
          { x: -7.395093868720153, y: -1.2767717662295155 },
          { x: -6.54468544015927, y: -0.2262672368308074 },
          { x: -5.878603493172733, y: -0.2775043096759191 },
          { x: -4.745081398032113, y: 0.5335502928815998 },
          { x: -4.508538157993115, y: 0.6768409094436834 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_10"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: -25.400000000000006, y: 0.6768409094436834 },
          { x: -25.399999999999977, y: -5.3300000000000125 },
          { x: -24.80000000000001, y: -5.3300000000000125 },
          { x: -24.80000000000001, y: -8.530000000000001 },
          { x: -25.399999999999977, y: -8.530000000000001 },
          { x: -25.399999999999977, y: -8.890000000000015 },
          { x: -25.398041752051427, y: -8.989719932028052 },
          { x: -25.392170027682113, y: -9.089286103148737 },
          { x: -25.38239388066549, y: -9.188544989542919 },
          { x: -25.368728385111638, y: -9.287343541202205 },
          { x: -25.35119461222419, y: -9.385529417920978 },
          { x: -25.329819597810086, y: -9.48295122419401 },
          { x: -25.30463630059225, y: -9.579458742657295 },
          { x: -25.275683551389676, y: -9.67490316571238 },
          { x: -25.243005993243088, y: -9.769137324976839 },
          { x: -25.20665401257864, y: -9.862015918207334 },
          { x: -25.16668366151569, y: -9.953395733345076 },
          { x: -25.123156571438443, y: -10.043135869338457 },
          { x: -25.076139857964876, y: -10.131097953402275 },
          { x: -25.025706017459385, y: -10.217146354378514 },
          { x: -24.971932815248437, y: -10.301148391869802 },
          { x: -24.91490316571233, y: -10.382974540822886 },
          { x: -24.85470500443708, y: -10.462498631246987 },
          { x: -24.791431152624057, y: -10.539598042758684 },
          { x: -24.72517917396661, y: -10.614153893653679 },
          { x: -24.656051224213797, y: -10.686051224213841 },
          { x: -24.58415389365365, y: -10.755179173966653 },
          { x: -24.509598042758654, y: -10.821431152624086 },
          { x: -24.432498631246972, y: -10.884705004437095 },
          { x: -24.352974540822856, y: -10.944903165712375 },
          { x: -24.271148391869758, y: -11.00193281524848 },
          { x: -24.187146354378484, y: -11.0557060174594 },
          { x: -24.101097953402245, y: -11.106139857964905 },
          { x: -24.01313586933844, y: -11.153156571438458 },
          { x: -23.923395733345046, y: -11.19668366151572 },
          { x: -23.832015918207304, y: -11.236654012578668 },
          { x: -23.73913732497681, y: -11.273005993243117 },
          { x: -23.64490316571235, y: -11.305683551389691 },
          { x: -23.549458742657265, y: -11.334636300592265 },
          { x: -23.45295122419398, y: -11.359819597810102 },
          { x: -23.355529417920962, y: -11.381194612224206 },
          { x: -23.257343541202175, y: -11.398728385111653 },
          { x: -23.15854498954289, y: -11.412393880665519 },
          { x: -23.059286103148708, y: -11.422170027682157 },
          { x: -22.95971993202801, y: -11.428041752051442 },
          { x: -22.859999999999985, y: -11.430000000000007 },
          { x: 22.860000000000014, y: -11.430000000000007 },
          { x: 22.959719932028037, y: -11.428041752051442 },
          { x: 23.059286103148736, y: -11.422170027682157 },
          { x: 23.158544989542918, y: -11.412393880665519 },
          { x: 23.257343541202204, y: -11.398728385111653 },
          { x: 23.35552941792099, y: -11.381194612224206 },
          { x: 23.45295122419401, y: -11.359819597810102 },
          { x: 23.549458742657293, y: -11.334636300592265 },
          { x: 23.64490316571238, y: -11.305683551389691 },
          { x: 23.739137324976838, y: -11.273005993243117 },
          { x: 23.832015918207333, y: -11.236654012578668 },
          { x: 23.923395733345075, y: -11.19668366151572 },
          { x: 24.01313586933847, y: -11.153156571438458 },
          { x: 24.101097953402274, y: -11.106139857964905 },
          { x: 24.187146354378513, y: -11.0557060174594 },
          { x: 24.271148391869787, y: -11.001932815248466 },
          { x: 24.352974540822885, y: -10.944903165712375 },
          { x: 24.432498631247, y: -10.884705004437095 },
          { x: 24.509598042758682, y: -10.821431152624086 },
          { x: 24.584153893653678, y: -10.755179173966653 },
          { x: 24.656051224213826, y: -10.686051224213841 },
          { x: 24.725179173966637, y: -10.614153893653679 },
          { x: 24.791431152624085, y: -10.53959804275867 },
          { x: 24.854705004437108, y: -10.462498631246987 },
          { x: 24.91490316571236, y: -10.382974540822886 },
          { x: 24.971932815248465, y: -10.301148391869802 },
          { x: 25.025706017459413, y: -10.217146354378514 },
          { x: 25.076139857964904, y: -10.131097953402275 },
          { x: 25.12315657143847, y: -10.043135869338457 },
          { x: 25.16668366151572, y: -9.953395733345076 },
          { x: 25.206654012578667, y: -9.862015918207334 },
          { x: 25.243005993243116, y: -9.769137324976839 },
          { x: 25.275683551389704, y: -9.67490316571238 },
          { x: 25.30463630059228, y: -9.579458742657295 },
          { x: 25.329819597810115, y: -9.48295122419401 },
          { x: 25.35119461222422, y: -9.385529417920978 },
          { x: 25.368728385111666, y: -9.287343541202205 },
          { x: 25.382393880665518, y: -9.188544989542919 },
          { x: 25.39217002768214, y: -9.089286103148737 },
          { x: 25.398041752051455, y: -8.989719932028052 },
          { x: 25.400000000000006, y: -8.890000000000015 },
          { x: 25.400000000000006, y: -8.530000000000001 },
          { x: 24.75, y: -8.530000000000001 },
          { x: 24.75, y: -5.3300000000000125 },
          { x: 25.400000000000006, y: -5.3300000000000125 },
          { x: 25.400000000000006, y: 0.6768409094436834 },
          { x: 19.939999999999998, y: 0.6768409094436834 },
          { x: 19.939999999999998, y: 0.24999887179485825 },
          { x: 20.541187693631656, y: 0.2499990259455558 },
          { x: 20.440822560560292, y: -8.250312240658914 },
          { x: 12.38010595893411, y: -8.224884112578081 },
          { x: 11.880242297077558, y: -7.800000000000011 },
          { x: 11.480515186680236, y: -7.800000000000011 },
          { x: 12.192039686945975, y: -8.542362177684183 },
          { x: 7.540583564512275, y: -8.70003865641074 },
          { x: 5.25090810196815, y: -8.649156979465317 },
          { x: 3.7920136401832565, y: -7.346572638585911 },
          { x: 3.6444422020657044, y: -4.100001000000006 },
          { x: 1.6497689712402916, y: -4.100001000000006 },
          { x: 0.3439696679374151, y: -2.846433668829249 },
          { x: 0.2489137416497158, y: -1.8483464428083494 },
          { x: -0.8593224471661358, y: -1.8280108171088045 },
          { x: -0.7507536679263751, y: -0.6337542454714793 },
          { x: -0.7829469714655772, y: -0.44059442423619544 },
          { x: -0.8802067832824036, y: -0.42669996691580536 },
          { x: -1.2483647552745083, y: -0.24262200358080577 },
          { x: -1.4599999999999795, y: -0.17207692200561553 },
          { x: -1.4599999999999795, y: 0.29999899999998547 },
          { x: -0.6553768226591785, y: 0.29999899999998547 },
          { x: -0.3256401518959535, y: 0.6768409094436834 },
          { x: -1.3207918340615379, y: 0.6768409094436834 },
          { x: -2.844157852664665, y: 0.0844207910980117 },
          { x: -3.0535786437627053, y: -0.1250000000000142 },
          { x: -1.8830000000000098, y: -0.1250000000000142 },
          { x: -1.8830000000000098, y: -0.8000000000000114 },
          { x: -2.358000000000004, y: -0.8000000000000114 },
          { x: -2.358000000000004, y: -1.3000000000000114 },
          { x: -3.0579999999999927, y: -1.3000000000000114 },
          { x: -3.0579999999999927, y: -0.12942135623730167 },
          { x: -3.1487745249549732, y: -0.22019588119228217 },
          { x: -3.0988684606269032, y: -1.9170020683465623 },
          { x: -4.713236978176468, y: -3.71764387638261 },
          { x: -7.390130298092885, y: -3.860683977446854 },
          { x: -8.099999999999994, y: -3.6764429861121783 },
          { x: -8.099999999999994, y: -5.776481624151202 },
          { x: -6.599999999999994, y: -6.776481624151202 },
          { x: -6.599999999999994, y: -7.430000000000007 },
          { x: -11.722965085864985, y: -7.430000000000007 },
          { x: -12.322965085864979, y: -7.780000000000001 },
          { x: -15.949999999999989, y: -7.780000000000001 },
          { x: -15.949999999999989, y: -5.930000000000007 },
          { x: -19.099999999999994, y: -5.930000000000007 },
          { x: -19.099999999999994, y: -4.888942015332958 },
          { x: -18.299999999999983, y: -4.078942015332956 },
          { x: -18.299999999999983, y: -3.1885786437627104 },
          { x: -18.181888705825543, y: -3.07046734958827 },
          { x: -21.021829872053218, y: -3.0777592218055503 },
          { x: -20.99087929197225, y: 0.6768409094436834 },
        ]}
        clearance={0.2}
      />
      <copperpour
        name="N0098_PLANE_11"
        connectsTo="net.N0098"
        layer="inner3"
        outline={[
          { x: -22.95971993202801, y: 11.428041752051442 },
          { x: -23.059286103148708, y: 11.422170027682157 },
          { x: -23.15854498954289, y: 11.412393880665519 },
          { x: -23.257343541202175, y: 11.398728385111653 },
          { x: -23.355529417920962, y: 11.381194612224206 },
          { x: -23.45295122419398, y: 11.359819597810102 },
          { x: -23.549458742657265, y: 11.334636300592265 },
          { x: -23.64490316571235, y: 11.305683551389691 },
          { x: -23.739137324976838, y: 11.273005993243117 },
          { x: -23.832015918207333, y: 11.236654012578668 },
          { x: -23.923395733345075, y: 11.196683661515706 },
          { x: -24.01313586933844, y: 11.153156571438458 },
          { x: -24.101097953402274, y: 11.106139857964905 },
          { x: -24.187146354378513, y: 11.0557060174594 },
          { x: -24.271148391869787, y: 11.001932815248466 },
          { x: -24.352974540822885, y: 10.944903165712375 },
          { x: -24.432498631246972, y: 10.884705004437095 },
          { x: -24.509598042758654, y: 10.821431152624086 },
          { x: -24.584153893653678, y: 10.755179173966638 },
          { x: -24.656051224213826, y: 10.686051224213827 },
          { x: -24.725179173966637, y: 10.614153893653665 },
          { x: -24.791431152624085, y: 10.53959804275867 },
          { x: -24.85470500443708, y: 10.462498631246973 },
          { x: -24.91490316571236, y: 10.382974540822886 },
          { x: -24.971932815248465, y: 10.301148391869788 },
          { x: -25.025706017459385, y: 10.217146354378514 },
          { x: -25.076139857964904, y: 10.13109795340226 },
          { x: -25.12315657143847, y: 10.043135869338442 },
          { x: -25.16668366151572, y: 9.953395733345062 },
          { x: -25.206654012578667, y: 9.86201591820732 },
          { x: -25.243005993243116, y: 9.769137324976825 },
          { x: -25.275683551389704, y: 9.674903165712365 },
          { x: -25.30463630059228, y: 9.57945874265728 },
          { x: -25.329819597810115, y: 9.482951224193997 },
          { x: -25.35119461222422, y: 9.38552941792095 },
          { x: -25.368728385111666, y: 9.287343541202176 },
          { x: -25.382393880665518, y: 9.18854498954289 },
          { x: -25.39217002768214, y: 9.089286103148709 },
          { x: -25.398041752051455, y: 8.989719932028024 },
          { x: -25.400000000000006, y: 8.889999999999986 },
          { x: -25.400000000000006, y: 8.669999999999987 },
          { x: -24.80000000000001, y: 8.669999999999987 },
          { x: -24.80000000000001, y: 5.469999999999999 },
          { x: -25.400000000000006, y: 5.469999999999999 },
          { x: -25.400000000000006, y: 0.6768409094436834 },
          { x: -20.99087929197225, y: 0.6768409094436834 },
          { x: -20.97818261523389, y: 2.2170687185370497 },
          { x: -19.058208752773737, y: 2.2254358329870456 },
          { x: -19.054986708719554, y: 0.6768409094436834 },
          { x: -18.494580446793577, y: 0.6768409094436834 },
          { x: -12.649999999999977, y: 6.521421356237298 },
          { x: -12.649999999999977, y: 7.571421356237295 },
          { x: -10.891421356237316, y: 9.329999999999984 },
          { x: -10.099999999999994, y: 9.329999999999984 },
          { x: -10.099999999999994, y: 8.829999999999984 },
          { x: -9.9414213562373, y: 8.829999999999984 },
          { x: -9.491421356237282, y: 9.279999999999987 },
          { x: -4.848477430551327, y: 9.279999999999987 },
          { x: -5.599772840795424, y: 8.57044322365833 },
          { x: -9.184088925684591, y: 8.53039499924617 },
          { x: -9.940694639967063, y: 7.917448597802135 },
          { x: -10.95418934927892, y: 6.777267049826278 },
          { x: -11.164336540535459, y: 4.915963355839864 },
          { x: -12.400000000000006, y: 3.5906146452851573 },
          { x: -12.400000000000006, y: 1.7699999999999818 },
          { x: -7.599999999999994, y: 1.7699999999999818 },
          { x: -7.599999999999994, y: 0.6768409094436834 },
          { x: -4.508538157993115, y: 0.6768409094436834 },
          { x: -3.6675404583987756, y: 1.1862914390056432 },
          { x: -2.727169194965313, y: 0.9784198965624711 },
          { x: -2.1499999999999773, y: 1.473136349389904 },
          { x: -2.1499999999999773, y: 2.6281520230021016 },
          { x: -1.2449964691317064, y: 3.3499989999999826 },
          { x: -0.290277563773202, y: 3.3499989999999826 },
          { x: -0.060000000000002274, y: 3.5035173758488014 },
          { x: -0.060000000000002274, y: 4.691420356237302 },
          { x: 0.14857864376270413, y: 4.89999899999998 },
          { x: 1.9814213562372913, y: 4.89999899999998 },
          { x: 2.1399999999999864, y: 4.741420356237299 },
          { x: 2.1399999999999864, y: 4.541420356237296 },
          { x: 3.303708941165496, y: 3.3777114150718006 },
          { x: 4.090000000000003, y: 2.8535173758487957 },
          { x: 4.090000000000003, y: 1.4085776437626691 },
          { x: 3.931421356237337, y: 1.2499989999999883 },
          { x: 3.6549218940641595, y: 1.2499989999999883 },
          { x: 3.403308938301336, y: 1.4512893646102611 },
          { x: 2.1185865752998154, y: 1.4988716743510508 },
          { x: 1.8202775637732032, y: 1.2999989999999997 },
          { x: -0.7533809621031082, y: 1.2999989999999997 },
          { x: -0.9972239723188068, y: 0.8935939829737833 },
          { x: -0.9523302486161356, y: 0.8201315260057811 },
          { x: -1.3207918340615379, y: 0.6768409094436834 },
          { x: -0.3256401518959535, y: 0.6768409094436834 },
          { x: 0.044623177340810116, y: 1.0999989999999826 },
          { x: 3.2314213562372913, y: 1.0999989999999826 },
          { x: 3.654579446793605, y: 0.6768409094436834 },
          { x: 5.2900000000000205, y: 0.6768409094436834 },
          { x: 5.2900000000000205, y: 1.1151576476232776 },
          { x: 5.2900000000000205, y: 2.2172973263585902 },
          { x: 5.2900000000000205, y: 3.2109006165587033 },
          { x: 4.689999999999998, y: 3.860900616558709 },
          { x: 4.689999999999998, y: 4.741420356237299 },
          { x: 4.79857864376271, y: 4.849998999999997 },
          { x: 4.181421356237308, y: 4.849998999999997 },
          { x: 3.9460660171779978, y: 4.614643660940686 },
          { x: 4.056148446497701, y: 3.844066655702605 },
          { x: 2.8400000000000034, y: 3.9048740780274755 },
          { x: 2.8400000000000034, y: 5.659933258402901 },
          { x: 2.057904667235846, y: 6.4792721571264735 },
          { x: -0.8658635712519072, y: 6.4297167632537935 },
          { x: -1.4333011517801992, y: 6.624536665022902 },
          { x: -5.18869686107476, y: 3.906449732574089 },
          { x: -8.489712486835487, y: 3.219999999999999 },
          { x: -10.299999999999983, y: 3.219999999999999 },
          { x: -10.299999999999983, y: 3.8699999999999903 },
          { x: -9.481875799840054, y: 4.483593150119958 },
          { x: -9.060367458247327, y: 5.499045063956984 },
          { x: -9.091066708966906, y: 7.167037686388099 },
          { x: -7.876859076364553, y: 7.869999999999976 },
          { x: -5.8507462271003305, y: 7.869999999999976 },
          { x: -2.5278396630822613, y: 7.919595620358464 },
          { x: -1.0772860032434721, y: 8.769920179574285 },
          { x: 2.3509639312137267, y: 8.78000326761682 },
          { x: 2.8019581863919427, y: 8.769981173057289 },
          { x: 5.80063286613597, y: 8.719156178485363 },
          { x: 6.150000000000006, y: 8.253333333333345 },
          { x: 6.150000000000006, y: 6.773787923578382 },
          { x: 8.199999999999989, y: 6.748787923578391 },
          { x: 8.199999999999989, y: 2.2406123454194073 },
          { x: 7.194007551373858, y: 0.6768409094436834 },
          { x: 7.939999999999998, y: 0.6768409094436834 },
          { x: 7.939999999999998, y: 0.7999989999999855 },
          { x: 9.939999999999998, y: 0.7999989999999855 },
          { x: 9.939999999999998, y: 7.639999999999986 },
          { x: 19.23096803851294, y: 7.639999999999986 },
          { x: 19.939999999999998, y: 6.94187513171741 },
          { x: 19.939999999999998, y: 0.6768409094436834 },
          { x: 25.400000000000006, y: 0.6768409094436834 },
          { x: 25.400000000000006, y: 5.469999999999999 },
          { x: 24.75, y: 5.469999999999999 },
          { x: 24.75, y: 8.669999999999987 },
          { x: 25.400000000000006, y: 8.669999999999987 },
          { x: 25.400000000000006, y: 8.889999999999986 },
          { x: 25.398041752051455, y: 8.989719932028024 },
          { x: 25.39217002768217, y: 9.089286103148709 },
          { x: 25.382393880665546, y: 9.18854498954289 },
          { x: 25.368728385111666, y: 9.287343541202176 },
          { x: 25.35119461222422, y: 9.38552941792095 },
          { x: 25.329819597810115, y: 9.482951224193982 },
          { x: 25.30463630059228, y: 9.57945874265728 },
          { x: 25.275683551389704, y: 9.674903165712351 },
          { x: 25.243005993243116, y: 9.769137324976825 },
          { x: 25.206654012578696, y: 9.86201591820732 },
          { x: 25.16668366151572, y: 9.953395733345062 },
          { x: 25.12315657143847, y: 10.043135869338442 },
          { x: 25.076139857964932, y: 10.13109795340226 },
          { x: 25.025706017459413, y: 10.2171463543785 },
          { x: 24.971932815248493, y: 10.301148391869773 },
          { x: 24.91490316571239, y: 10.382974540822872 },
          { x: 24.854705004437108, y: 10.462498631246973 },
          { x: 24.791431152624085, y: 10.539598042758655 },
          { x: 24.725179173966666, y: 10.614153893653665 },
          { x: 24.656051224213854, y: 10.686051224213827 },
          { x: 24.584153893653678, y: 10.755179173966638 },
          { x: 24.509598042758682, y: 10.821431152624072 },
          { x: 24.432498631247, y: 10.88470500443708 },
          { x: 24.352974540822885, y: 10.944903165712361 },
          { x: 24.271148391869815, y: 11.001932815248452 },
          { x: 24.18714635437854, y: 11.055706017459386 },
          { x: 24.101097953402274, y: 11.106139857964891 },
          { x: 24.01313586933847, y: 11.153156571438444 },
          { x: 23.923395733345075, y: 11.196683661515692 },
          { x: 23.832015918207333, y: 11.236654012578654 },
          { x: 23.739137324976838, y: 11.273005993243103 },
          { x: 23.64490316571238, y: 11.305683551389677 },
          { x: 23.549458742657293, y: 11.334636300592251 },
          { x: 23.45295122419401, y: 11.359819597810088 },
          { x: 23.35552941792099, y: 11.381194612224192 },
          { x: 23.257343541202204, y: 11.398728385111639 },
          { x: 23.158544989542918, y: 11.412393880665505 },
          { x: 23.059286103148736, y: 11.422170027682142 },
          { x: 22.959719932028037, y: 11.428041752051428 },
          { x: 22.860000000000014, y: 11.429999999999993 },
          { x: -22.860000000000696, y: 11.429999999999993 },
        ]}
        clearance={0.2}
      />
      <net name="N0099" isGroundNet={false} />
      <trace from=".C77 > .pin2" to="net.N0099" routingPhaseIndex={2} />
      <trace from=".J1 > .pin10" to="net.N0099" routingPhaseIndex={2} />
      <trace from=".J3 > .pin2" to="net.N0099" routingPhaseIndex={2} />
      <trace from=".J3 > .pin3" to="net.N0099" routingPhaseIndex={2} />
      <trace from=".J3 > .pin6" to="net.N0099" routingPhaseIndex={2} />
      <trace from=".J3 > .pin7" to="net.N0099" routingPhaseIndex={2} />
      <trace from=".U5 > .pin4" to="net.N0099" routingPhaseIndex={2} />
      <copperpour
        name="N0099_PLANE_0"
        connectsTo="net.N0099"
        layer="inner3"
        outline={[
          { x: -18.081630953001252, y: -2.970209596763965 },
          { x: -16.42973098685235, y: -1.31830963061509 },
          { x: -15.299999999999983, y: -0.13000000000000966 },
          { x: -15.078304311594707, y: -0.11733167494827512 },
          { x: -14.24546955558452, y: -0.03404819934725367 },
          { x: -13.317503169833117, y: 0.8939181864041785 },
          { x: -13.172777818450669, y: 1.0145226458895422 },
          { x: -12.59965706705654, y: 1.7699999999999818 },
          { x: -12.5, y: 1.7699999999999818 },
          { x: -12.5, y: 3.6299999999999955 },
          { x: -11.259999999999991, y: 4.959999999999994 },
          { x: -11.049999999999983, y: 6.819999999999993 },
          { x: -10.009999999999991, y: 7.989999999999995 },
          { x: -9.219999999999999, y: 8.629999999999995 },
          { x: -5.639999999999986, y: 8.669999999999987 },
          { x: -5.099999999999994, y: 9.179999999999993 },
          { x: -9.449999999999989, y: 9.179999999999993 },
          { x: -9.900000000000006, y: 8.72999999999999 },
          { x: -10.099999999999994, y: 8.72999999999999 },
          { x: -10.549999999999983, y: 8.72999999999999 },
          { x: -11.650000000000006, y: 7.6299999999999955 },
          { x: -11.650000000000006, y: 6.22999999999999 },
          { x: -12.324938388107029, y: 5.517565034775899 },
          { x: -13.180000000000007, y: 4.4541498022634585 },
          { x: -13.180000000000007, y: 1.7649999999999864 },
          { x: -14.400000000000006, y: 0.6299999999999955 },
          { x: -15.166347042809605, y: 0.6299999999999955 },
          { x: -16.16653193361529, y: 0.5493880834276013 },
          { x: -17.54448175416144, y: -1.6803852625470768 },
          { x: -17.600072717878106, y: -1.68000187659041 },
          { x: -19.150000000000006, y: -1.720000000000013 },
          { x: -19.157999999999987, y: 2.124999999999986 },
          { x: -20.87899999999999, y: 2.1174999999999926 },
          { x: -20.920999999999992, y: -2.9775000000000063 },
        ]}
        clearance={0.2}
      />
      <net name="N0168" isGroundNet={false} />
      <trace from=".C13 > .pin2" to="net.N0168" routingPhaseIndex={2} />
      <trace from=".J1 > .pin12" to="net.N0168" routingPhaseIndex={2} />
      <trace from=".J5 > .pin2" to="net.N0168" routingPhaseIndex={2} />
      <trace from=".R32 > .pin1" to="net.N0168" routingPhaseIndex={2} />
      <trace from=".U5 > .pin14" to="net.N0168" routingPhaseIndex={2} />
      <trace from=".U5 > .pin15" to="net.N0168" routingPhaseIndex={2} />
      <copperpour
        name="N0168_PLANE_0"
        connectsTo="net.N0168"
        layer="inner3"
        outline={[
          { x: -16.224999999999994, y: 0.6449999999999818 },
          { x: -14.549999999999983, y: 0.7799999999999869 },
          { x: -14.299999999999983, y: 1.029999999999987 },
          { x: -13.379999999999995, y: 1.914999999999992 },
          { x: -13.379999999999995, y: 4.364999999999995 },
          { x: -11.799999999999983, y: 6.329999999999984 },
          { x: -11.799999999999983, y: 7.6299999999999955 },
          { x: -10.599999999999994, y: 8.829999999999984 },
          { x: -10.199999999999989, y: 8.829999999999984 },
          { x: -10.199999999999989, y: 9.22999999999999 },
          { x: -10.849999999999994, y: 9.22999999999999 },
          { x: -12.549999999999983, y: 7.529999999999987 },
          { x: -12.549999999999983, y: 6.47999999999999 },
          { x: -19.049999999999983, y: -0.020000000000010232 },
          { x: -19.049999999999983, y: -1.5700000000000074 },
          { x: -17.599999999999994, y: -1.5800000000000125 },
        ]}
        clearance={0.2}
      />
      <net name="N0169" isGroundNet={false} />
      <trace from=".C11 > .pin1" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".C12 > .pin2" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".C6 > .pin1" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".C7 > .pin1" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".D2 > .pin2" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".R18 > .pin2" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".R25 > .pin2" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".R36 > .pin2" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".U1 > .pin5" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".U2 > .pin5" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".U5 > .pin12" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".U5 > .pin6" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".U5 > .pin7" to="net.N0169" routingPhaseIndex={2} />
      <trace from=".U7 > .pin5" to="net.N0169" routingPhaseIndex={2} />
      <copperpour
        name="N0169_PLANE_0"
        connectsTo="net.N0169"
        layer="inner3"
        outline={[
          { x: -12.349999999999994, y: -7.680000000000007 },
          { x: -11.75, y: -7.3300000000000125 },
          { x: -6.699999999999989, y: -7.3300000000000125 },
          { x: -6.699999999999989, y: -6.8300000000000125 },
          { x: -8.199999999999989, y: -5.8300000000000125 },
          { x: -8.199999999999989, y: -3.6504887876389063 },
          { x: -8.679836466615768, y: -3.5259510787462602 },
          { x: -10.568235837996326, y: -4.4270147381867275 },
          { x: -10.777738763427664, y: -5.958553365477869 },
          { x: -10.849999999999994, y: -6.5800000000000125 },
          { x: -10.862747972866998, y: -6.5800000000000125 },
          { x: -13.5, y: -6.5800000000000125 },
          { x: -13.5, y: -6.011174854569418 },
          { x: -13.5, y: -5.8300000000000125 },
          { x: -14.900000000000006, y: -4.430000000000007 },
          { x: -14.900000000000006, y: -3.0800000000000125 },
          { x: -14.099999999999994, y: -2.230000000000018 },
          { x: -12.699999999999989, y: -2.230000000000018 },
          { x: -10.75, y: -0.28000000000001535 },
          { x: -7.699999999999989, y: -0.28000000000001535 },
          { x: -7.699999999999989, y: 1.6699999999999875 },
          { x: -12.549999999999983, y: 1.6699999999999875 },
          { x: -13.099999999999994, y: 0.9449999999999932 },
          { x: -13.25, y: 0.8199999999999932 },
          { x: -14.199999999999989, y: -0.13000000000000966 },
          { x: -15.199999999999989, y: -0.2300000000000182 },
          { x: -18.19999999999999, y: -3.230000000000018 },
          { x: -18.19999999999999, y: -4.1200000000000045 },
          { x: -19, y: -4.930000000000007 },
          { x: -19, y: -5.8300000000000125 },
          { x: -15.849999999999994, y: -5.8300000000000125 },
          { x: -15.849999999999994, y: -7.680000000000007 },
        ]}
        clearance={0.2}
      />
      <net
        name="N0002"
        connectsTo={[".R19 > .pin2", ".U4 > .pin32"]}
        nominalTraceWidth={0.25}
        isGroundNet={false}
        routingPhaseIndex={1}
      />
      <net
        name="N0003"
        connectsTo={[".J2 > .pin11", ".R48 > .pin1", ".U9 > .pin18"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0004"
        connectsTo={[".J2 > .pin10", ".R49 > .pin1", ".U9 > .pin19"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0005"
        connectsTo={[".J2 > .pin9", ".R50 > .pin1", ".U9 > .pin20"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0006"
        connectsTo={[".J2 > .pin12", ".R51 > .pin1", ".U9 > .pin21"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0007"
        connectsTo={[".J2 > .pin13", ".R6 > .pin1", ".U9 > .pin22"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0008"
        connectsTo={[".J2 > .pin14", ".R3 > .pin1", ".U9 > .pin23"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0009"
        connectsTo={[".C71 > .pin1", ".J2 > .pin7", ".U9 > .pin24"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0010"
        connectsTo={[
          ".J3 > .pin11",
          ".J3 > .pin12",
          ".R29 > .pin2",
          ".TP27 > .pin1",
        ]}
        nominalTraceWidth={0.13}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0011"
        connectsTo={[
          ".J3 > .pin13",
          ".J3 > .pin16",
          ".R21 > .pin1",
          ".TP26 > .pin1",
        ]}
        nominalTraceWidth={0.13}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0012"
        connectsTo={[".R46 > .pin1", ".U3 > .pin5"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0013"
        connectsTo={[".U3 > .pin4", ".U9 > .pin11"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0014"
        connectsTo={[".U3 > .pin51", ".U9 > .pin16"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0015"
        connectsTo={[".U3 > .pin35", ".U9 > .pin15"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0016"
        connectsTo={[".U3 > .pin19", ".U9 > .pin12"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0017"
        connectsTo={[".U3 > .pin6", ".U9 > .pin13"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0018"
        connectsTo={[".R44 > .pin2", ".R45 > .pin2", ".U3 > .pin37"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0019"
        connectsTo={[".C28 > .pin1", ".R46 > .pin2", ".U3 > .pin36"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0021"
        connectsTo={[
          ".J1 > .pin11",
          ".R18 > .pin1",
          ".R25 > .pin1",
          ".R36 > .pin1",
          ".U1 > .pin1",
          ".U10 > .pin2",
          ".U2 > .pin1",
          ".U7 > .pin1",
        ]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0022"
        connectsTo={[".TP19 > .pin1", ".U3 > .pin250"]}
        nominalTraceWidth={0.089}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0023"
        connectsTo={[".TP20 > .pin1", ".U3 > .pin266"]}
        nominalTraceWidth={0.089}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0024"
        connectsTo={[
          ".J2 > .pin5",
          ".R39 > .pin1",
          ".U3 > .pin237",
          ".U3 > .pin271",
        ]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0026"
        connectsTo={[".J2 > .pin3", ".U3 > .pin267"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0027"
        connectsTo={[".J2 > .pin2", ".U3 > .pin281"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0028"
        connectsTo={[".J1 > .pin8", ".U3 > .pin110"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0029"
        connectsTo={[".J1 > .pin7", ".U3 > .pin109"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0030"
        connectsTo={[".J1 > .pin6", ".U3 > .pin21"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0031"
        connectsTo={[".J1 > .pin9", ".U3 > .pin22"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0032"
        connectsTo={[".J1 > .pin3", ".U3 > .pin144"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0033"
        connectsTo={[".J1 > .pin4", ".U3 > .pin127"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0034"
        connectsTo={[".J1 > .pin5", ".U3 > .pin111"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0035"
        connectsTo={[".R48 > .pin2", ".U3 > .pin56"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0036"
        connectsTo={[".R49 > .pin2", ".U3 > .pin42"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0037"
        connectsTo={[".R50 > .pin2", ".U3 > .pin58"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0038"
        connectsTo={[".R51 > .pin2", ".U3 > .pin53"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0039"
        connectsTo={[".R6 > .pin2", ".U3 > .pin52"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0040"
        connectsTo={[".R3 > .pin2", ".U3 > .pin269"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0041"
        connectsTo={[".J2 > .pin4", ".U3 > .pin236"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0042"
        connectsTo={[".J2 > .pin15", ".U3 > .pin251"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0043"
        connectsTo={[".J2 > .pin16", ".U3 > .pin268"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0044"
        connectsTo={[".J1 > .pin1", ".U3 > .pin128"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0045"
        connectsTo={[".J1 > .pin2", ".U3 > .pin145"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0046"
        connectsTo={[".J6 > .pin2", ".R27 > .pin2", ".U3 > .pin210"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0047"
        connectsTo={[".J6 > .pin4", ".U3 > .pin209"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0048"
        connectsTo={[".J6 > .pin3", ".U3 > .pin224"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0049"
        connectsTo={[".J6 > .pin5", ".U3 > .pin211"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0050"
        connectsTo={[".R24 > .pin1", ".U3 > .pin38"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0051"
        connectsTo={[".R23 > .pin1", ".U3 > .pin41"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0052"
        connectsTo={[".R22 > .pin1", ".U3 > .pin55"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0053"
        connectsTo={[
          ".C10 > .pin1",
          ".R34 > .pin1",
          ".R35 > .pin1",
          ".U2 > .pin6",
        ]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0054"
        connectsTo={[
          ".C18 > .pin1",
          ".R37 > .pin1",
          ".R38 > .pin1",
          ".U7 > .pin6",
        ]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0056"
        connectsTo={[
          ".C29 > .pin1",
          ".C70 > .pin2",
          ".FB1 > .pin2",
          ".J4 > .pin7",
        ]}
        nominalTraceWidth={0.2}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0057"
        connectsTo={[
          ".C5 > .pin1",
          ".R15 > .pin1",
          ".R17 > .pin1",
          ".U1 > .pin6",
        ]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0058"
        connectsTo={[".D1 > .pin1", ".R22 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0059"
        connectsTo={[".D1 > .pin4", ".R23 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0060"
        connectsTo={[".D1 > .pin3", ".R24 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0061"
        connectsTo={[".D2 > .pin1", ".R8 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0062"
        connectsTo={[".D2 > .pin4", ".R7 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0064"
        connectsTo={[".J3 > .pin10", ".R16 > .pin1"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0066"
        connectsTo={[".J3 > .pin15", ".R14 > .pin1"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0068"
        connectsTo={[".L1 > .pin2", ".U1 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0069"
        connectsTo={[".L2 > .pin2", ".U2 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0070"
        connectsTo={[".L3 > .pin2", ".U7 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0071"
        connectsTo={[".R10 > .pin2", ".U5 > .pin3"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0072"
        connectsTo={[".R11 > .pin2", ".U5 > .pin5"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0073"
        connectsTo={[".R12 > .pin2", ".U5 > .pin1"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0074"
        connectsTo={[".R26 > .pin2", ".U5 > .pin16"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0075"
        connectsTo={[".R32 > .pin2", ".R33 > .pin1", ".U9 > .pin10"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0076"
        connectsTo={[".R44 > .pin1", ".U9 > .pin1"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0077"
        connectsTo={[".R7 > .pin1", ".U5 > .pin10"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0078"
        connectsTo={[".R8 > .pin1", ".U5 > .pin8"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0079"
        connectsTo={[".R9 > .pin2", ".U5 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0100"
        connectsTo={[".U3 > .pin283", ".U6 > .pin6"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0101"
        connectsTo={[".U3 > .pin282", ".U6 > .pin2"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0147"
        connectsTo={[".U3 > .pin280", ".U4 > .pin5"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0152"
        connectsTo={[".OSC1 > .pin3", ".U3 > .pin126"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0153"
        connectsTo={[".J4 > .pin2", ".R28 > .pin2", ".U3 > .pin9"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0154"
        connectsTo={[".J4 > .pin6", ".U3 > .pin8"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0155"
        connectsTo={[".J4 > .pin8", ".R42 > .pin2", ".U3 > .pin23"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0156"
        connectsTo={[".J4 > .pin4", ".R41 > .pin2", ".U3 > .pin7"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0157"
        connectsTo={[".J4 > .pin3", ".R40 > .pin2", ".U3 > .pin39"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0158"
        connectsTo={[".J4 > .pin10", ".R43 > .pin2", ".U3 > .pin40"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0159"
        connectsTo={[".J4 > .pin9", ".U3 > .pin10"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0160"
        connectsTo={[".U3 > .pin284", ".U6 > .pin7"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0161"
        connectsTo={[".U3 > .pin285", ".U6 > .pin4"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0162"
        connectsTo={[".R31 > .pin1", ".U3 > .pin254", ".U6 > .pin3"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0163"
        connectsTo={[".R30 > .pin1", ".U3 > .pin270", ".U6 > .pin8"]}
        nominalTraceWidth={0.121}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0164"
        connectsTo={[".R20 > .pin1", ".R21 > .pin2", ".U3 > .pin11"]}
        nominalTraceWidth={0.13}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0165"
        connectsTo={[".R29 > .pin1", ".U3 > .pin25"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0166"
        connectsTo={[".R20 > .pin2", ".U3 > .pin26"]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <net
        name="N0167"
        connectsTo={[
          ".C76 > .pin1",
          ".R4 > .pin2",
          ".SW1 > .pin2",
          ".U3 > .pin263",
        ]}
        nominalTraceWidth={0.15}
        isGroundNet={false}
        routingPhaseIndex={2}
      />
      <bus
        name="DDR_BYTE_LOWER"
        maxLengthSkew={0.8}
        pcbAllowedLayers={["top", "inner2", "bottom"]}
        connections={[
          "DDR_DQL0",
          "DDR_DQL1",
          "DDR_DQL2",
          "DDR_DQL3",
          "DDR_DQL4",
          "DDR_DQL5",
          "DDR_DQL6",
          "DDR_DQL7",
          "DDR_DML",
          "DDR_DQSL_P",
          "DDR_DQSL_N",
        ]}
      />
      <differentialpair
        name="DDR_DQS_PAIR_LOWER"
        positiveConnection="DDR_DQSL_P"
        negativeConnection="DDR_DQSL_N"
        maxLengthSkew={0.127}
        pcbTraceGap={0.15}
        maxUncoupledLength={7.5}
      />
      <bus
        name="DDR_BYTE_UPPER"
        maxLengthSkew={0.8}
        pcbAllowedLayers={["top", "inner2", "inner3", "bottom"]}
        connections={[
          "DDR_DQU2",
          "DDR_DQU3",
          "DDR_DQU4",
          "DDR_DQU5",
          "DDR_DQU6",
          "DDR_DQU7",
          "DDR_DQU0",
          "DDR_DQU1",
          "DDR_DQSU_P",
          "DDR_DQSU_N",
          "DDR_DMU",
        ]}
      />
      <differentialpair
        name="DDR_DQS_PAIR_UPPER"
        positiveConnection="DDR_DQSU_P"
        negativeConnection="DDR_DQSU_N"
        maxLengthSkew={0.127}
        pcbTraceGap={0.15}
        maxUncoupledLength={7.5}
      />
      <differentialpair
        name="DDR_CK_PAIR"
        positiveConnection="DDR_CK_P"
        negativeConnection="DDR_CK_N"
        maxLengthSkew={0.127}
        pcbTraceGap={0.15}
        maxUncoupledLength={7.5}
      />
      <bus
        name="DDR_CLOCK"
        pcbAllowedLayers={["top", "inner2", "inner3", "bottom"]}
        connections={["DDR_CK_P", "DDR_CK_N"]}
        maxLengthSkew={0.8}
        lengthMatchTo=".DDR_ADDR_CTRL"
      />
      <bus
        name="DDR_ADDR_CTRL"
        maxLengthSkew={0.8}
        pcbAllowedLayers={["top", "inner2", "inner3", "bottom"]}
        connections={[
          "DDR_A0",
          "DDR_A1",
          "DDR_A10",
          "DDR_A11",
          "DDR_A12",
          "DDR_A13",
          "DDR_A14",
          "DDR_A15",
          "DDR_A2",
          "DDR_A3",
          "DDR_A4",
          "DDR_A5",
          "DDR_A6",
          "DDR_A7",
          "DDR_A8",
          "DDR_A9",
          "DDR_BA0",
          "DDR_BA1",
          "DDR_BA2",
          "DDR_CAS",
          "DDR_CKE",
          "DDR_CS",
          "DDR_ODT",
          "DDR_RAS",
          "DDR_WE",
        ]}
      />
    </board>
  )
}
