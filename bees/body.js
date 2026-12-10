// What a newborn body can do: mass, lift margin, flight time, payload left.
//
// Hover power grows with mass to the power 1.5 (momentum theory of a rotor: induced power ∝ thrust^1.5 at a
// fixed disc area). One coefficient, from the genome, is calibrated so that the bare Crazyflie of the datasheet —
// 29 g, new battery — flies 7 minutes; that is a calibration, not a fit, and it is the only free number here.
// A worn battery holds less: at the end of its life it has lost the genome's fade (30%, NASA), in proportion
// to wear. Worn motors and propellers cost extra power, up to the genome's penalty [INVENTED].
import { values } from '../morphogenesis/genes.js';

export function capabilities(body, genome) {
  const gene = values(genome);
  const parts = Object.values(body).flat();
  const mass_g = parts.reduce((sum, p) => sum + p.mass_g, 0);

  const battery = (body.battery || [])[0];
  const capacity_Ah = battery
    ? gene.batteryCapacity_mAh / 1000 * (1 - gene.batteryEndOfLifeFade * battery.wear)
    : 0;
  const rotorParts = [...(body.motor || []), ...(body.propeller || [])];
  const rotorWear = rotorParts.length ? rotorParts.reduce((s, p) => s + p.wear, 0) / rotorParts.length : 0;
  const hover_W = gene.hoverPowerCalibration * Math.pow(mass_g / 1000, 1.5) * (1 + gene.wearPowerPenalty * rotorWear);
  const flightTime_min = hover_W > 0 ? capacity_Ah * gene.batteryVoltage_V * 3600 / hover_W / 60 : 0;

  // The datasheet allows 15 g of payload on the 29 g body: the most the rotors are trusted to lift.
  const maxTakeoff_g = gene.takeoffMass_g + gene.payloadMax_g;
  return {
    mass_g: Math.round(mass_g * 10) / 10,
    thrustToWeight: Math.round(maxTakeoff_g / mass_g * 100) / 100,
    flightTime_min: Math.round(flightTime_min * 100) / 100,
    payloadLeft_g: Math.round((maxTakeoff_g - mass_g) * 10) / 10,
    hover_W: Math.round(hover_W * 100) / 100
  };
}
