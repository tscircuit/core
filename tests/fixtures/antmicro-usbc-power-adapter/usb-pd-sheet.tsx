// Antmicro USB-C Power Delivery adapter, usb_pd.kicad_sch sheet.
// Source: https://github.com/antmicro/usb-c-power-adapter
// Commit: 4d3e9e289a294f7953bf48dde6c96af8327a0611
// License: Apache-2.0 (Copyright Antmicro); see LICENSE in this directory.
// Converted from kicad-to-circuit-json output; unconnected pins use empty
// connection targets.

export function AntmicroUsbcPowerAdapterUsbPdSheet() {
  return (
    <board width="21.88623mm" height="52.480641mm" layers={4}>
      <net name="GND" isGroundNet />
      <net name="VCC" isPowerNet />
      <net name="P5V" isPowerNet />
      <net name="VBUS" isPowerNet />
      <net name="P3V3" isPowerNet />

      <chip
        name="MP1"
        pinLabels={{ pin1: "pin1" }}
        connections={{ pin1: "net.GND" }}
      />
      <testpoint
        name="TP10"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.Net_U1_ATTACH" }}
      />
      <capacitor
        name="C9"
        capacitance="1uF"
        manufacturerPartNumber="GRM155R61E105KE11J"
        connections={{ pin1: "net.GND", pin2: "net.Net_U1_VREG_1V2" }}
      />
      <testpoint
        name="TP4"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.VCC" }}
      />
      <resistor
        name="R25"
        resistance="470"
        manufacturerPartNumber="CR0402-FX-4700GLF"
        connections={{ pin1: "net.Net_D6_A", pin2: "net.P5V" }}
      />
      <testpoint
        name="TP2"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.USB_PD_SCL" }}
      />
      <testpoint
        name="TP1"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.USB_PD_SDA" }}
      />
      <diode
        name="D1"
        manufacturerPartNumber="PMEG6002EJ,115"
        pinLabels={{ pin1: "pin1", pin2: "pin2" }}
        connections={{ pin1: "net.Net_D1_C", pin2: "net.VBUS" }}
      />
      <resistor
        name="R22"
        resistance="22k"
        manufacturerPartNumber="CR0402-FX-2202GLF"
        connections={{ pin1: "net.USB_PD_VBUS_EN", pin2: "net.Net_Q1_G" }}
      />
      <capacitor
        name="C7"
        capacitance="10uF"
        manufacturerPartNumber="GRM21BR6YA106KE43L"
        connections={{ pin1: "net.GND", pin2: "net.Net_D1_C" }}
      />
      <capacitor
        name="C11"
        capacitance="1uF"
        manufacturerPartNumber="GRM155R61E105KE11J"
        connections={{ pin1: "net.GND", pin2: "net.VBUS" }}
      />
      <chip
        name="Q1"
        manufacturerPartNumber="SQS401EN-T1_BE3"
        pinLabels={{
          pin1: "pin1",
          pin2: "pin2",
          pin3: "pin3",
          pin4: "pin4",
          pin5: "pin5",
        }}
        connections={{
          pin1: "net.VBUS",
          pin2: "net.VBUS",
          pin3: "net.VBUS",
          pin4: "net.Net_Q1_G",
          pin5: "net.VCC",
        }}
      />
      <capacitor
        name="C8"
        capacitance="1uF"
        manufacturerPartNumber="GRM155R61E105KE11J"
        connections={{ pin1: "net.GND", pin2: "net.Net_U1_VREG_2V7" }}
      />
      <testpoint
        name="TP3"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.VBUS" }}
      />
      <resistor
        name="R32"
        resistance="4.7k"
        manufacturerPartNumber="CR0402-FX-4701GLF"
        connections={{ pin1: "net.USB_PD_SDA", pin2: "net.P3V3" }}
      />
      <led
        name="D6"
        manufacturerPartNumber="LG L29K-G2J1-24-Z"
        pinLabels={{ pin1: "pin1", pin2: "pin2" }}
        connections={{ pin1: "net.POWER_OK2", pin2: "net.Net_D6_A" }}
      />
      <led
        name="D3"
        manufacturerPartNumber="LG L29K-G2J1-24-Z"
        pinLabels={{ pin1: "pin1", pin2: "pin2" }}
        connections={{ pin1: "net.GND", pin2: "net.Net_D3_A" }}
      />
      <chip
        name="U1"
        manufacturerPartNumber="STUSB4500QTR"
        pinLabels={{
          pin1: "pin1",
          pin2: "pin2",
          pin3: "pin3",
          pin4: "pin4",
          pin5: "pin5",
          pin6: "pin6",
          pin7: "pin7",
          pin8: "pin8",
          pin9: "pin9",
          pin10: "pin10",
          pin11: "pin11",
          pin12: "pin12",
          pin13: "pin13",
          pin14: "pin14",
          pin15: "pin15",
          pin16: "pin16",
          pin17: "pin17",
          pin18: "pin18",
          pin19: "pin19",
          pin20: "pin20",
          pin21: "pin21",
          pin22: "pin22",
          pin23: "pin23",
          pin24: "pin24",
          pin25: "pin25",
        }}
        connections={{
          pin1: "net.USB_PD_CC1",
          pin2: "net.USB_PD_CC1",
          pin3: "",
          pin4: "net.USB_PD_CC2",
          pin5: "net.USB_PD_CC2",
          pin6: "net.Net_U1_RESET",
          pin7: "net.USB_PD_SCL",
          pin8: "net.USB_PD_SDA",
          pin9: "net.Net_U1_DISCH",
          pin10: "net.GND",
          pin11: "net.Net_U1_ATTACH",
          pin12: "net.GND",
          pin13: "net.GND",
          pin14: "net.POWER_OK3",
          pin15: "net.Net_U1_GPIO",
          pin16: "net.USB_PD_VBUS_EN",
          pin17: "net.Net_U1_A_B_SIDE",
          pin18: "net.USB_PD_VBUS_DISCH",
          pin19: "net.Net_U1_ALERT",
          pin20: "net.POWER_OK2",
          pin21: "net.Net_U1_VREG_1V2",
          pin22: "net.GND",
          pin23: "net.Net_U1_VREG_2V7",
          pin24: "net.VBUS",
          pin25: "net.GND",
        }}
      />
      <testpoint
        name="TP12"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.Net_U1_GPIO" }}
      />
      <resistor
        name="R3"
        resistance="4.7k"
        manufacturerPartNumber="CR0603-FX-4701ELF"
        connections={{ pin1: "net.VCC", pin2: "net.Net_U1_DISCH" }}
      />
      <led
        name="D7"
        manufacturerPartNumber="LG L29K-G2J1-24-Z"
        pinLabels={{ pin1: "pin1", pin2: "pin2" }}
        connections={{ pin1: "net.POWER_OK3", pin2: "net.Net_D7_A" }}
      />
      <resistor
        name="R31"
        resistance="4.7k"
        manufacturerPartNumber="CR0402-FX-4701GLF"
        connections={{ pin1: "net.USB_PD_SCL", pin2: "net.P3V3" }}
      />
      <testpoint
        name="TP9"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.Net_U1_ALERT" }}
      />
      <testpoint
        name="TP8"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.Net_U1_RESET" }}
      />
      <resistor
        name="R20"
        resistance="1k"
        manufacturerPartNumber="CR0402-FX-1001GLF"
        connections={{ pin1: "net.USB_PD_VBUS_DISCH", pin2: "net.Net_D1_C" }}
      />
      <chip
        name="U6"
        manufacturerPartNumber="TPD4E02B04DQAR"
        pinLabels={{
          pin1: "pin1",
          pin2: "pin2",
          pin3: "pin3",
          pin4: "pin4",
          pin5: "pin5",
          pin6: "pin6",
          pin7: "pin7",
          pin8: "pin8",
          pin9: "pin9",
          pin10: "pin10",
        }}
        connections={{
          pin1: "",
          pin2: "net.USB_PD_SCL",
          pin3: "net.GND",
          pin4: "net.USB_PD_SDA",
          pin5: "net.USB_PD_QWIIC_VCC",
          pin6: "net.USB_PD_QWIIC_VCC",
          pin7: "net.USB_PD_SDA",
          pin8: "net.GND",
          pin9: "net.USB_PD_SCL",
          pin10: "",
        }}
      />
      <testpoint
        name="TP13"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.GND" }}
      />
      <chip
        name="J2"
        manufacturerPartNumber="SM04B-SRSS-TB(LF)(SN)"
        pinLabels={{
          pin1: "pin1",
          pin2: "pin2",
          pin3: "pin3",
          pin4: "pin4",
          pin5: "MP",
        }}
        connections={{
          pin1: "net.GND",
          pin2: "net.USB_PD_QWIIC_VCC",
          pin3: "net.USB_PD_SDA",
          pin4: "net.USB_PD_SCL",
          MP: "net.GND",
        }}
      />
      <capacitor
        name="C28"
        capacitance="100nF"
        manufacturerPartNumber="GCM155L8EH104KE07D"
        connections={{ pin1: "net.GND", pin2: "net.USB_PD_QWIIC_VCC" }}
      />
      <testpoint
        name="TP11"
        footprintVariant="pad"
        padDiameter="0.75mm"
        connections={{ pin1: "net.Net_U1_A_B_SIDE" }}
      />
      <resistor
        name="R21"
        resistance="100k"
        manufacturerPartNumber="CR0402-FX-1003GLF"
        connections={{ pin1: "net.Net_Q1_G", pin2: "net.VBUS" }}
      />
      <resistor
        name="R4"
        resistance="10k"
        manufacturerPartNumber="CR0402-FX-1002GLF"
        connections={{ pin1: "net.Net_U1_RESET", pin2: "net.GND" }}
      />
      <capacitor
        name="C19"
        capacitance="100nF"
        manufacturerPartNumber="GCM155L8EH104KE07D"
        connections={{ pin1: "net.Net_C19_Pad1", pin2: "net.VCC" }}
      />
      <resistor
        name="R19"
        resistance="470"
        manufacturerPartNumber="CR0402-FX-4700GLF"
        connections={{ pin1: "net.Net_D1_C", pin2: "net.VBUS" }}
      />
      <resistor
        name="R34"
        resistance="1.2k"
        manufacturerPartNumber="CR0402-FX-1201GLF"
        connections={{ pin1: "net.Net_D3_A", pin2: "net.VBUS" }}
      />
      <resistor
        name="R33"
        resistance="100"
        manufacturerPartNumber="CR0402-FX-1000GLF"
        connections={{ pin1: "net.Net_Q1_G", pin2: "net.Net_C19_Pad1" }}
      />
      <resistor
        name="R38"
        resistance="0"
        manufacturerPartNumber="ERJ2GE0R00X"
        connections={{ pin1: "net.USB_PD_QWIIC_VCC", pin2: "net.P3V3" }}
      />
      <resistor
        name="R26"
        resistance="470"
        manufacturerPartNumber="CR0402-FX-4700GLF"
        connections={{ pin1: "net.Net_D7_A", pin2: "net.P5V" }}
      />
      <chip
        name="U5"
        manufacturerPartNumber="TVS2200DRVR"
        pinLabels={{
          pin1: "pin1",
          pin2: "pin2",
          pin3: "pin3",
          pin4: "pin4",
          pin5: "pin5",
          pin6: "pin6",
          pin7: "pin7",
        }}
        connections={{
          pin1: "net.GND",
          pin2: "net.GND",
          pin3: "net.GND",
          pin4: "net.VBUS",
          pin5: "net.VBUS",
          pin6: "net.VBUS",
          pin7: "net.GND",
        }}
      />
      <chip
        name="J1"
        manufacturerPartNumber="USB4105-GF-A"
        pinLabels={{
          pin1: "A1",
          pin2: "A4",
          pin3: "A5",
          pin4: "A6",
          pin5: "A7",
          pin6: "A8",
          pin7: "A9",
          pin8: "A12",
          pin9: "B1",
          pin10: "B4",
          pin11: "B5",
          pin12: "B6",
          pin13: "B7",
          pin14: "B8",
          pin15: "B9",
          pin16: "B12",
          pin17: "SH",
        }}
        connections={{
          A1: "net.GND",
          A4: "net.VBUS",
          A5: "net.USB_PD_CC1",
          A6: "",
          A7: "",
          A8: "",
          A9: "net.VBUS",
          A12: "net.GND",
          B1: "net.GND",
          B4: "net.VBUS",
          B5: "net.USB_PD_CC2",
          B6: "",
          B7: "",
          B8: "",
          B9: "net.VBUS",
          B12: "net.GND",
          SH: "net.GND",
        }}
      />
      <capacitor
        name="C27"
        capacitance="4.7uF"
        manufacturerPartNumber="GRM155C61E475ME15J"
        connections={{ pin1: "net.GND", pin2: "net.VBUS" }}
      />
      <chip
        name="U8"
        manufacturerPartNumber="TVS2200DRVR"
        pinLabels={{
          pin1: "pin1",
          pin2: "pin2",
          pin3: "pin3",
          pin4: "pin4",
          pin5: "pin5",
          pin6: "pin6",
          pin7: "pin7",
        }}
        connections={{
          pin1: "net.GND",
          pin2: "net.GND",
          pin3: "net.GND",
          pin4: "net.USB_PD_CC2",
          pin5: "net.USB_PD_CC2",
          pin6: "net.USB_PD_CC2",
          pin7: "net.GND",
        }}
      />
      <chip
        name="U7"
        manufacturerPartNumber="TVS2200DRVR"
        pinLabels={{
          pin1: "pin1",
          pin2: "pin2",
          pin3: "pin3",
          pin4: "pin4",
          pin5: "pin5",
          pin6: "pin6",
          pin7: "pin7",
        }}
        connections={{
          pin1: "net.GND",
          pin2: "net.GND",
          pin3: "net.GND",
          pin4: "net.USB_PD_CC1",
          pin5: "net.USB_PD_CC1",
          pin6: "net.USB_PD_CC1",
          pin7: "net.GND",
        }}
      />
    </board>
  )
}
