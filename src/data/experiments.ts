export type Subject = 'Physics' | 'Chemistry' | 'Biology'
export type Level = 'Middle school' | 'High school'
export interface Experiment {
  id: string; name: string; subject: Subject; level: Level; description: string
  materials: string[]; duration: string; difficulty: 'Easy' | 'Medium' | 'Hard'; steps: string[]
}
export const experiments: Experiment[] = [
  { id: 'free-fall', name: 'Free Fall', subject: 'Physics', level: 'Middle school', difficulty: 'Easy', duration: '20 min',
    description: 'Measure how long a ball takes to fall from different heights and compare with t = √(2h/g).',
    materials: ['Small ball', 'Tape measure', 'Stopwatch', 'Notebook'],
    steps: ['Mark heights of 1 m, 1.5 m and 2 m on a wall.', 'Drop the ball from each height and time the fall at least 3 times.', 'Average the times for each height.', 'Compute t = √(2h/g) with g = 9.81 m/s² and compare. Explain any difference (reaction time, air resistance).'] },
  { id: 'pendulum', name: 'Simple Pendulum Period', subject: 'Physics', level: 'High school', difficulty: 'Medium', duration: '30 min',
    description: 'Investigate how string length affects the period of a pendulum, T = 2π√(L/g).',
    materials: ['String', 'Small weight', 'Stand or clamp', 'Stopwatch', 'Ruler'],
    steps: ['Hang the weight from a fixed point with a 50 cm string.', 'Pull it aside by a small angle (under 15°) and release.', 'Time 10 full swings and divide by 10 to get the period.', 'Repeat for 25 cm, 75 cm and 100 cm, then plot T² against L.'] },
  { id: 'baking-soda-volcano', name: 'Baking Soda and Vinegar Reaction', subject: 'Chemistry', level: 'Middle school', difficulty: 'Easy', duration: '15 min',
    description: 'Observe an acid–base reaction that releases carbon dioxide gas.',
    materials: ['Baking soda', 'Vinegar', 'Plastic bottle', 'Tray', 'Safety goggles'],
    steps: ['Put on goggles and place the bottle in the tray.', 'Add 2 tablespoons of baking soda to the bottle.', 'Pour in 100 mL of vinegar and observe the fizzing.', 'Explain: acetic acid reacts with sodium bicarbonate to form CO₂, water and sodium acetate.'] },
  { id: 'cabbage-ph', name: 'Red Cabbage pH Indicator', subject: 'Chemistry', level: 'High school', difficulty: 'Medium', duration: '40 min',
    description: 'Make a natural pH indicator and test household substances.',
    materials: ['Red cabbage', 'Hot water', 'Strainer', 'Clear cups', 'Lemon juice', 'Baking soda solution', 'Safety goggles'],
    steps: ['Soak chopped cabbage in hot water for 10 minutes, then strain.', 'Pour equal amounts of the purple liquid into clear cups.', 'Add a different test substance to each cup (never taste them).', 'Record colors: red/pink is acidic, purple is near neutral, blue/green is basic.'] },
  { id: 'density-column', name: 'Liquid Density Column', subject: 'Chemistry', level: 'Middle school', difficulty: 'Easy', duration: '25 min',
    description: 'Stack liquids of different densities to see why some float above others.',
    materials: ['Honey', 'Dish soap', 'Water (colored)', 'Vegetable oil', 'Tall clear glass', 'Spoon'],
    steps: ['Pour honey into the glass first.', 'Slowly pour dish soap down the side of the glass.', 'Add colored water, then oil, pouring slowly over a spoon.', 'Explain that the densest liquid sinks to the bottom and the least dense stays on top.'] },
  { id: 'onion-cells', name: 'Onion Cells Under the Microscope', subject: 'Biology', level: 'Middle school', difficulty: 'Medium', duration: '30 min',
    description: 'Prepare a slide of onion skin and identify cell walls and nuclei.',
    materials: ['Onion', 'Microscope', 'Slides and cover slips', 'Iodine solution', 'Tweezers', 'Dropper'],
    steps: ['Peel a thin, transparent layer from the inside of an onion scale.', 'Lay it flat on a slide and add one drop of iodine solution.', 'Lower a cover slip at an angle to avoid air bubbles.', 'Observe at low then higher magnification and draw what you see.'] },
  { id: 'potato-osmosis', name: 'Osmosis in Potato Strips', subject: 'Biology', level: 'High school', difficulty: 'Medium', duration: '45 min + 1 h wait',
    description: 'Show how water moves across cell membranes by placing potato strips in different salt solutions.',
    materials: ['Potato', 'Salt', 'Water', 'Three cups', 'Ruler', 'Balance'],
    steps: ['Cut three potato strips of equal size and record mass and length.', 'Place them in pure water, weak salt water and strong salt water.', 'Wait one hour, then dry and measure each strip again.', 'Strips in pure water gain mass; strips in strong salt water lose mass. Explain using osmosis.'] },
  { id: 'seed-germination', name: 'Seed Germination Conditions', subject: 'Biology', level: 'Middle school', difficulty: 'Easy', duration: '10 min per day for 7 days',
    description: 'Test which conditions (water, light, warmth) seeds need to germinate.',
    materials: ['Bean seeds', 'Paper towels', 'Four clear containers', 'Water', 'Refrigerator'],
    steps: ['Place 5 seeds on damp paper towel in each of four containers.', 'Keep one at room temperature in light, one in dark, one dry, one in the refrigerator.', 'Check daily for 7 days and note how many seeds sprout.', 'Conclude which conditions are necessary and why.'] },
]
