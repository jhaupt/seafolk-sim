# Boat data for the simulator

Written by the boat design chat, 27 December 2026. Boat axes, meters: x to port, y up, z forward. The still waterline is y = 0.5.

Each figure is marked:
- **Model**: measured from the design.
- **Estimate**: worked out from the design, not tested.
- **Provisional**: nothing chosen yet. Use it, but keep it in one place so that it is easy to change.

None of the machinery has been bought or chosen. Do not present these figures as performance claims.

## Your three questions

| | Answer | Status |
|---|---|---|
| Bow thruster position | (0, -0.141, 7.019). The tube runs straight across the boat, 0.46 m bore, 0.64 m below the waterline, about 8.2 m ahead of the center of gravity | Model |
| Bow thruster power and thrust | 10 kW electric, 1,800 N to either side | Provisional |
| Propeller rotation | Right-handed: clockwise in forward, seen from astern | Model, but the propeller drawn is a stand-in |
| Main motor power | 120 kW peak at the motor, electric | Decided by Justine, 27 December 2026. The motor itself is not chosen |

**Bow thruster.** Thrust is a sideways force at that point, so it also turns her and heels her slightly. 1,800 N is about what 10 kW gives in a tube this size. It should roughly hold her bow against 20 knots on the beam. Fade it out as she gathers way: full below 1 knot, about half at 3 knots, almost nothing above 5. It does nothing once the tube lifts out in waves.

**Propeller.** One, on the centerline at (0, -0.338, -7.782), 0.65 m across, about 1 m ahead of the middle of the rudder. The shaft climbs 9.1 degrees going forward, so its thrust points along (0, 0.158, 0.987). Going astern, a right-handed propeller walks her stern to port. Ahead, the effect is weak, stern to starboard. She has a long keel and one propeller, so the walk astern should be easy to notice at low speed.

**Main motor.** The 30 kW in `sim.js` was my placeholder. Please replace it.
- Direct drive from a battery, no gearbox. It reverses by turning the other way, and full torque is there at once. Ramp it over a second or two.
- Thrust standing still at full power: about 13 kN ahead and 8 kN astern (estimate). Under way, use the smaller of that and 0.5 x power / speed.
- Full power is for emergencies. My calm-water estimates of electrical power are 5 kW at 4 knots, 17 kW at 6, 28 kW at 7 and 45 kW at 8. More power than that mostly makes waves. Check these against your own resistance curve; they come from a different rough method.
- Make the throttle fine at the low end, for example power proportional to lever cubed. At 120 kW a linear lever would be all harbor and no feel.

## Energy

| | Value | Status |
|---|---|---|
| Battery | 200 LF280K cells, 179 kWh, of which about 145 kWh usable | Model |
| Generators | Two of 20 kW, diesel, 18 kW continuous each | Provisional |
| Diesel | two tanks, 599 kg when full | Model |
| Solar | about 10 m2 on the hard dodger, about 2 kW at best | Estimate |

So about 8 hours at 6 knots on the battery in calm water. The generator alone holds roughly 6 knots in a calm.

## Mass and inertia

| | Value | Status |
|---|---|---|
| Displacement, half load | 33,450 kg | Estimate, from the weight budget |
| Displacement range | about 31.5 t with tanks and stores nearly empty, 35.5 t full | Estimate |
| Center of gravity | (0, 1.04, -1.19) | Estimate |
| Initial stability, GM | 1.59 m | Estimate |
| Largest righting arm | 0.86 m at 70 degrees | Estimate |
| Righting arm reaches zero | 109 degrees | Estimate |
| Lead ballast | 6.9 t, included above | Estimate |
| Roll inertia, dry | 262,000 kg m2 | Estimate |
| Pitch inertia, dry | 850,000 kg m2 | Estimate |
| Yaw inertia, dry | 625,000 kg m2 | Estimate |

The inertias are for the boat alone, summed over the weight budget with the rig included. Add the water that moves with her. **`Ix` in `sim.js` is 235,000, which is below even the dry figure**, so she rolls too quickly. I suggest about 310,000 with added water, for a roll period near 5 seconds. `Iy` and `Iz` at 1.35 million already look reasonable with added water.

## Hull, rudder and wind

| | Value | Status |
|---|---|---|
| Waterline length | 18.58 m | Model |
| Draft | 2.04 m | Model. Corrected 27 December; 2.10 was wrong |
| Underwater side profile, without rudder | 29.9 m2, centered at y -0.42, z -0.31 | Model |
| Rudder under water, with its tab | 2.04 m2, centered at y -0.48, z -8.74 | Model |
| Trim tab alone, under water | 0.56 m2 | Model |
| Rudder hinge line | from (0, -1.329, -8.177) up to (0, 2.096, -8.476), leaning aft 5 degrees | Model |
| Balance | none ahead of the hinge | Model |
| Rudder limit | 35 degrees each way | Model |
| Rudder speed | 5 degrees a second | Provisional |
| Hull, deck and pilothouse side to the wind | 51.5 m2, centered at y 1.91, z 0.99 | Model |
| Masts, booms and rigging side to the wind | 18.1 m2, centered at y 9.22, z 0.05 | Model |
| Hull, deck and pilothouse from ahead | 17.1 m2, centered at y 2.12 | Model |
| Masts and rigging from ahead | 12.0 m2, centered at y 9.5 | Model |

`sim.js` uses 1.75 m2 for the rudder and leaves the rig out of the wind load. Add the rig: under bare poles it does much of the heeling. The rig areas are silhouettes with no sails set, and thin wires come out slightly too wide.

She steers mainly by the tab. It deflects the opposite way and the water pushes the rudder over, so it works only with way on. Two motors on the rudder itself take over at low speed. For the simulator, treat them as one rudder that always answers.

## Ground tackle

| | Value | Status |
|---|---|---|
| Anchor | 89 kg | Model |
| Chain | 100 m of 12 mm, 330 kg, about 3.3 kg/m | Estimate |
| Where the chain leaves the bow | roller at (0.388, 3.51, 9.61), port of the bowsprit | Model |

## Still made up

- Boom sheet points on deck. Not designed yet.
- (Settled 29 December 2026: which winch takes which sheet is in `running` in `seafolk.json`.)
- Motor, thruster and generator models.
