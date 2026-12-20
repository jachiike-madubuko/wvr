import type { BuilderPreset } from "./types";

export const BUILDER_PRESETS: readonly BuilderPreset[] = [
  {
    id: "black_history_month",
    label: "Black History Month",
    tagline: "Cultural & Innovators Spotlight",
    accentColor: "#f59e0b",
    defaultSummary:
      "Celebrate Black innovators, artists, and scientists by weaving their breakthroughs into each interest group's standards-aligned blocks.",
    defaultKeyFacts: [
      "Katherine Johnson checked orbital flight math by hand",
      "Edna Lewis championed seasonal farm-to-table cooking",
      "Jerry Lawson pioneered swappable video game cartridges",
    ],
    defaultVocab: ["trajectory", "innovation", "heritage"],
    defaultSubjects: ["math", "ela", "science", "social_studies", "art"],
    angles: {
      pack_space: {
        lensSubtitle: "Katherine Johnson & Orbital Math Trajectories",
        spotlightBlock: {
          title: "Spotlight: Katherine Johnson's Orbit Check",
          instr: "Read how Katherine Johnson's calculations guided early orbital missions safely home.",
          passage: [
            "Before electronic computers were trusted alone, NASA mathematician Katherine Johnson verified orbital trajectories by hand.",
            "Her precision helped astronauts launch, circle Earth, and splash down right on target.",
          ],
          cta: "Complete orbit spotlight",
        },
        stops: {
          hook: {
            title: "Katherine Johnson Launches Station Luna",
            instr: "Watch how orbital math connects to today's equal-parts space mission.",
          },
          ela: {
            title: "Orbit Flight Log Sight Words",
            instr: "Sunny checked the blue planet trajectory from Station Luna. Which word is a sight word?",
          },
          art: {
            title: "Split the Trajectory Arc",
            instr: "Color the orbital station and planet parts symmetrically across halves.",
          },
          math: {
            title: "Flight Trajectory Cargo Count",
            instr: "Calculate fuel crates needed to balance Katherine's orbital launch target.",
          },
          science: {
            title: "Cabin Window & Orbit Riddle",
            instr: "I have no rocket and no wings, yet I float past every planet in silence. Astronauts look right through me. What am I?",
          },
        },
      },
      pack_cooking: {
        lensSubtitle: "Edna Lewis & Seasonal Heritage Recipes",
        spotlightBlock: {
          title: "Spotlight: Miss Edna Lewis's Seasonal Kitchen",
          instr: "Read how chef Edna Lewis celebrated fresh farm ingredients and careful kitchen measurements.",
          passage: [
            "Chef Edna Lewis grew up in Virginia learning how to harvest peaches, berries, and corn at peak ripeness.",
            "She wrote beloved cookbooks showing how simple, measured ingredients feed a whole community.",
          ],
          cta: "Finish kitchen spotlight",
        },
        stops: {
          hook: {
            title: "Miss Edna Lewis's Seasonal Table",
            instr: "See how equal portions and fresh ingredients come together in the teaching kitchen.",
          },
          ela: {
            title: "Recipe Card Detail Check",
            instr: "Read the seasonal kitchen note and lock in the matching detail.",
          },
          art: {
            title: "Skillet Cornbread Equal Halves",
            instr: "Divide the cornbread pan diagram into 2 equal halves.",
          },
          math: {
            title: "Berry Basket Kitchen Totals",
            instr: "Solve the recipe count problem using equal kitchen portions.",
          },
          science: {
            title: "Baking Heat & Crust Riddle",
            instr: "Use observable kitchen clues to name what transforms batter in the oven.",
          },
        },
      },
      pack_video_games: {
        lensSubtitle: "Jerry Lawson & Swappable Game Cartridges",
        spotlightBlock: {
          title: "Spotlight: Jerry Lawson's Cartridge Breakthrough",
          instr: "Discover how engineer Jerry Lawson invented swappable home video game cartridges.",
          passage: [
            "In the 1970s, engineer Jerry Lawson led the team that created the Fairchild Channel F with removable ROM cartridges.",
            "For the first time, players could swap new worlds into one console at home.",
          ],
          cta: "Save cartridge spotlight",
        },
        stops: {
          hook: {
            title: "Jerry Lawson Invents Game Cartridges",
            instr: "Launch into level design by exploring how swappable cartridges changed gaming.",
          },
          ela: {
            title: "Console Manual Detail Check",
            instr: "Read the cartridge manual excerpt and select the supporting detail.",
          },
          art: {
            title: "Pixel Cartridge Symmetry",
            instr: "Partition the retro game cartridge badge into 2 equal halves.",
          },
          math: {
            title: "Arcade Score Combo",
            instr: "Calculate total mission points across two swappable cartridge levels.",
          },
          science: {
            title: "Gold Pin Circuit Riddle",
            instr: "Use observable clues to name what flows through cartridge pins to light the screen.",
          },
        },
      },
      pack_music: {
        lensSubtitle: "Jazz, Motown & Rhythm Subdivisions",
        spotlightBlock: {
          title: "Spotlight: Hitsville Rhythm Subdivisions",
          instr: "Read how Motown studio musicians split 4-beat measures into tight, balanced grooves.",
          passage: [
            "Inside Detroit's Hitsville U.S.A. studio, rhythm players locked bass lines, tambourines, and handclaps into crisp halves.",
            "Splitting every 4-beat bar into two 2-beat phrases kept the whole band moving together.",
          ],
          cta: "Finish studio spotlight",
        },
        stops: {
          hook: {
            title: "Inside Hitsville Studio",
            instr: "Hear how rhythm subdivisions and equal beats power classic Motown songs.",
          },
          ela: {
            title: "Liner Notes Detail Check",
            instr: "Identify the key detail from the studio liner notes.",
          },
          art: {
            title: "Vinyl Record Equal Halves",
            instr: "Partition the studio record label cleanly into 2 equal halves.",
          },
          math: {
            title: "Measure & Beat Count",
            instr: "Add horn and drum bars across a multi-verse arrangement.",
          },
          science: {
            title: "Brass Bell Soundwave Clue",
            instr: "Use sound clues to name what travels from an instrument to your ear.",
          },
        },
      },
      pack_fashion: {
        lensSubtitle: "Ann Lowe & Precision Textile Geometry",
        spotlightBlock: {
          title: "Spotlight: Designer Ann Lowe's Atelier",
          instr: "Learn how Alabama-born couturier Ann Lowe crafted intricate, balanced floral gowns.",
          passage: [
            "Born in Clayton, Alabama, fashion designer Ann Lowe became famous for hand-sculpted silk flowers and exact pattern symmetry.",
            "Every pleat and bodice panel was measured into matching halves before stitching.",
          ],
          cta: "Save atelier spotlight",
        },
        stops: {
          hook: {
            title: "Designer Ann Lowe's Pattern Table",
            instr: "See how exact halves and geometric pleats shape couture fashion.",
          },
          ela: {
            title: "Lookbook Detail Check",
            instr: "Select the detail that shows Ann Lowe's craftsmanship.",
          },
          art: {
            title: "Silk Bodice Equal Halves",
            instr: "Split the garment pattern template into 2 matching halves.",
          },
          math: {
            title: "Button & Pleat Count",
            instr: "Calculate total pleats stitched onto matching garment panels.",
          },
          science: {
            title: "Natural Cotton Fiber Clue",
            instr: "Name the breathable plant fiber spun into classic dress fabric.",
          },
        },
      },
      pack_animals: {
        lensSubtitle: "Dr. Charles Henry Turner & Honeybee Navigation",
        spotlightBlock: {
          title: "Spotlight: Dr. Turner's Honeybee Lab",
          instr: "Read how biologist Charles Henry Turner proved bees recognize colors and patterns.",
          passage: [
            "Biologist Charles Henry Turner placed colored cards near honeybee hives to test whether insects could learn.",
            "His careful experiments showed that bees remember patterns and landmarks to find nectar.",
          ],
          cta: "Finish field spotlight",
        },
        stops: {
          hook: {
            title: "Dr. Turner Watches the Meadow Bees",
            instr: "Explore how bees use color patterns and landmarks across the clover meadow.",
          },
          ela: {
            title: "Field Journal Detail Check",
            instr: "Pick the detail explaining what Dr. Turner discovered about bees.",
          },
          art: {
            title: "Honeycomb Frame Equal Halves",
            instr: "Split the observation hive grid into 2 equal halves.",
          },
          math: {
            title: "Pollinator Meadow Count",
            instr: "Compare morning and afternoon bee visits in the clover patch.",
          },
          science: {
            title: "Nectar & Petal Signal Clue",
            instr: "Name what bright flower petals signal to foraging bees.",
          },
        },
      },
    },
  },
  {
    id: "solar_eclipse",
    label: "Total Solar Eclipse",
    tagline: "Timely Astronomy & Shadows Event",
    accentColor: "#a78bfa",
    defaultSummary:
      "Connect the upcoming total solar eclipse to shadows, light fractions, and midday wildlife shifts across all 6 interest groups.",
    defaultKeyFacts: [
      "The Moon blocks 100% of the Sun's bright face during totality",
      "Tree leaves project tiny crescent shadows on the ground",
      "Daytime temperatures briefly drop during totality",
    ],
    defaultVocab: ["totality", "corona", "umbra"],
    defaultSubjects: ["math", "ela", "science", "art"],
    angles: {
      pack_space: {
        lensSubtitle: "Path of Totality from Station Luna",
        spotlightBlock: {
          title: "Spotlight: Umbra Shadow Alignment",
          instr: "Trace how the Sun, Moon, and Earth line up during a total solar eclipse.",
          passage: [
            "During a total solar eclipse, the Moon glides directly between Earth and the Sun, casting a narrow dark shadow called the umbra.",
            "For a few minutes inside totality, the Sun's glowing outer corona shines around the dark Moon.",
          ],
          cta: "Complete eclipse spotlight",
        },
        stops: {
          hook: {
            title: "Eclipse Watch on Station Luna",
            instr: "Watch the orbital hook and track how the Moon's shadow crosses Earth.",
          },
          ela: {
            title: "Totality Log Sight Word",
            instr: "Sunny looked out at the blue planet during the eclipse. Which word is a sight word?",
          },
          art: {
            title: "Half-Covered Solar Disc",
            instr: "Color the sun, moon station, and planets to show equal halves during eclipse watch.",
          },
          math: {
            title: "Eclipse Countdown Cargo",
            instr: "Calculate cargo crates moved before the eclipse shadow reaches Station Luna.",
          },
          science: {
            title: "Station Window & Shadow Riddle",
            instr: "I have no rocket and no wings, yet I float past every planet in silence. Astronauts look right through me. What am I?",
          },
        },
      },
      pack_cooking: {
        lensSubtitle: "Crescent Eclipse Snack Trays",
        spotlightBlock: {
          title: "Spotlight: Half-Moon Eclipse Platter",
          instr: "See how dark-and-gold frosted crackers model partial and total eclipse phases.",
          passage: [
            "At the eclipse viewing party, each platter pairs golden crackers with dark cocoa rounds.",
            "Covering half of a golden round models a 1/2 partial eclipse before totality.",
          ],
          cta: "Finish platter spotlight",
        },
        stops: {
          hook: {
            title: "Eclipse Viewing Party Kitchen",
            instr: "Prep equal-portion eclipse snacks while waiting for midday totality.",
          },
          ela: {
            title: "Menu Card Detail Check",
            instr: "Pick the detail explaining how the viewing trays are split evenly.",
          },
          art: {
            title: "Black-and-Gold Tart Halves",
            instr: "Divide the eclipse tart diagram into 2 equal halves.",
          },
          math: {
            title: "Crescent Cracker Totals",
            instr: "Count total eclipse snacks packed across classroom tables.",
          },
          science: {
            title: "Sun-Warmed Cider Clue",
            instr: "Name the energy source that warms outdoor tables before totality.",
          },
        },
      },
      pack_video_games: {
        lensSubtitle: "Shadow-Phase Timing Quest",
        spotlightBlock: {
          title: "Spotlight: Totality Alignment Boss",
          instr: "Read how aligning the Moon shield across 2 equal halves triggers the eclipse bonus.",
          passage: [
            "In the Shadow-Phase level, players guide the Moon shield across the sky track.",
            "Hitting the exact midpoint splits the solar disc into two equal halves.",
          ],
          cta: "Save quest spotlight",
        },
        stops: {
          hook: {
            title: "Quest: Catch the Midday Shadow",
            instr: "Preview the timed alignment quest across the eclipse sky map.",
          },
          ela: {
            title: "Quest Dialog Check",
            instr: "Find the word signaling when totality begins in the game.",
          },
          art: {
            title: "Eclipse Shield Symmetry",
            instr: "Split the pixel sun-shield badge into 2 equal halves.",
          },
          math: {
            title: "Shadow Timer Points",
            instr: "Calculate remaining shield energy within 100.",
          },
          science: {
            title: "Umbra Shadow Clue",
            instr: "Name what forms when an opaque Moon blocks sunlight.",
          },
        },
      },
      pack_music: {
        lensSubtitle: "Sun & Moon Tempo Shifts",
        spotlightBlock: {
          title: "Spotlight: Four-Minute Night Soundtrack",
          instr: "Explore how musicians use soft rests for totality and bright chimes when sunlight returns.",
          passage: [
            "When totality dims the midday sky, daytime songbirds go quiet and evening crickets begin to chirp.",
            "Composers mirror that shift by splitting a song into quiet umbra bars and bright sunlight bars.",
          ],
          cta: "Finish soundtrack spotlight",
        },
        stops: {
          hook: {
            title: "Soundtrack for a 4-Minute Night",
            instr: "Hear how tempo and dynamics shift as the Moon covers the Sun.",
          },
          ela: {
            title: "Lyric Sheet Detail Check",
            instr: "Spot the sky cue word inside the chorus.",
          },
          art: {
            title: "Split Soundwave Badge",
            instr: "Divide the eclipse album cover into 2 equal halves.",
          },
          math: {
            title: "Measure & Rest Count",
            instr: "Add quiet rests and chime beats across the eclipse piece.",
          },
          science: {
            title: "Cooling Air Clue",
            instr: "Name what drops briefly when direct sunlight is blocked.",
          },
        },
      },
      pack_fashion: {
        lensSubtitle: "Pinhole Eclipse-Viewer Visors",
        spotlightBlock: {
          title: "Spotlight: Safe-View Visor Craft",
          instr: "See how designers fold a visor brim into equal halves for safe indirect projection.",
          passage: [
            "Never look straight at a partial eclipse without certified filters — instead, poke a tiny pinhole in cardstock.",
            "Sunlight passes in straight lines through the pinhole and projects a safe crescent onto paper.",
          ],
          cta: "Save visor spotlight",
        },
        stops: {
          hook: {
            title: "Studio Visors for Eclipse Day",
            instr: "Design safe eclipse viewing visors with symmetrical brims.",
          },
          ela: {
            title: "Safety Tag Detail Check",
            instr: "Pick the detail explaining how pinhole projection works safely.",
          },
          art: {
            title: "Reflective Foil Halves",
            instr: "Partition the visor pattern card into 2 equal halves.",
          },
          math: {
            title: "Visor Strap Sizing",
            instr: "Add strap centimeters for two partner visors.",
          },
          science: {
            title: "Pinhole Light Ray Clue",
            instr: "Name what travels in straight lines through the tiny pinhole.",
          },
        },
      },
      pack_animals: {
        lensSubtitle: "How Birds & Bees React to Totality",
        spotlightBlock: {
          title: "Spotlight: Midday Roost Mystery",
          instr: "Compare daytime vs. totality animal behaviors from field observations.",
          passage: [
            "Minutes before totality, honeybees hurry back to their hives and birds fly toward evening roosts.",
            "As soon as bright sunlight returns, pollinators head right back out to the clover blooms.",
          ],
          cta: "Finish wildlife spotlight",
        },
        stops: {
          hook: {
            title: "When Crickets Chirp at Noon",
            instr: "Watch how meadow birds and bees react when the Moon hides the Sun.",
          },
          ela: {
            title: "Meadow Field Note Check",
            instr: "Select the detail about what honeybees do when the sky darkens.",
          },
          art: {
            title: "Hive Entrance Equal Halves",
            instr: "Split the clover-meadow map into 2 equal halves.",
          },
          math: {
            title: "Returning Bee Count",
            instr: "Solve how many bees returned to the hive before totality.",
          },
          science: {
            title: "Daylight Signal Riddle",
            instr: "Name the natural signal animals use to tell day from night.",
          },
        },
      },
    },
  },
  {
    id: "alabama_heritage",
    label: "Alabama Heritage & Rocket City",
    tagline: "Regional State Landmarks & Culture",
    accentColor: "#38bdf8",
    defaultSummary:
      "Ground math, reading, science, and art in Alabama landmarks: Huntsville's Rocket City, Muscle Shoals studios, Gee's Bend quilts, and Mobile Bay.",
    defaultKeyFacts: [
      "Huntsville, Alabama built and tested Saturn V Moon rockets",
      "Gee's Bend quilters turn fabric into bold geometric art",
      "Muscle Shoals studios shaped American soul and rock music",
    ],
    defaultVocab: ["propulsion", "quilt", "estuary"],
    defaultSubjects: ["math", "ela", "science", "social_studies", "art"],
    angles: {
      pack_space: {
        lensSubtitle: "Huntsville's Saturn V & U.S. Space & Rocket Center",
        spotlightBlock: {
          title: "Spotlight: Built in Huntsville — Saturn V",
          instr: "Explore how engineers in Huntsville, Alabama tested the Saturn V rockets that carried astronauts to the Moon.",
          passage: [
            "In northern Alabama, Huntsville earned the nickname Rocket City after engineers at Marshall Space Flight Center built the mighty Saturn V.",
            "Today, visitors at the U.S. Space & Rocket Center can walk underneath a full-scale Saturn V hanging overhead.",
          ],
          cta: "Complete Rocket City spotlight",
        },
        stops: {
          hook: {
            title: "Blast Off from Huntsville, Alabama",
            instr: "Launch from Alabama's Rocket City where Moon rockets were designed and tested.",
          },
          ela: {
            title: "Rocket Center Plaque Sight Word",
            instr: "Sunny looked out at the blue planet from a Huntsville rocket. Which word is a sight word?",
          },
          art: {
            title: "Saturn V Fin Equal Halves",
            instr: "Color the rocket station and planet parts symmetrically across equal halves.",
          },
          math: {
            title: "Huntsville Booster Cargo",
            instr: "Calculate booster crates moved across the Rocket City launch bay.",
          },
          science: {
            title: "Capsule Window & Thrust Riddle",
            instr: "I have no rocket and no wings, yet I float past every planet in silence. Astronauts look right through me. What am I?",
          },
        },
      },
      pack_cooking: {
        lensSubtitle: "Chilton County Peaches & Gulf Kitchens",
        spotlightBlock: {
          title: "Spotlight: Chilton County Peach Pan",
          instr: "Read how Alabama peach orchards and Gulf seafood kitchens use equal-part recipes.",
          passage: [
            "Every summer, Chilton County orchards in central Alabama harvest sweet peaches for classic cobblers.",
            "Splitting a baking pan into equal halves ensures every table gets the same golden crust.",
          ],
          cta: "Finish orchard spotlight",
        },
        stops: {
          hook: {
            title: "From Chilton Orchards to the Gulf",
            instr: "Explore Alabama's famous peaches and coastal kitchens.",
          },
          ela: {
            title: "Orchard Story Detail Check",
            instr: "Identify the detail describing Alabama's summer harvest.",
          },
          art: {
            title: "Cobbler Pan Equal Halves",
            instr: "Divide the baking dish diagram into 2 equal halves.",
          },
          math: {
            title: "Peach Crate Totals",
            instr: "Add morning and afternoon peach baskets within 100.",
          },
          science: {
            title: "Cast-Iron Skillet Heat Clue",
            instr: "Name the heavy metal material that holds steady heat in a skillet.",
          },
        },
      },
      pack_video_games: {
        lensSubtitle: "Rocket City Launch-Pad Pixel Mission",
        spotlightBlock: {
          title: "Spotlight: Tennessee Valley Grid Quest",
          instr: "Trace a rover route across northern Alabama's Tennessee Valley grid.",
          passage: [
            "In this Rocket City mission, your rover crosses the Tennessee River valley toward the test stand.",
            "Splitting the map grid into equal halves unlocks the launch-pad gate.",
          ],
          cta: "Save valley spotlight",
        },
        stops: {
          hook: {
            title: "Launch Pad Level: Huntsville",
            instr: "Preview the Rocket City pixel mission set in northern Alabama.",
          },
          ela: {
            title: "Mission Briefing Check",
            instr: "Spot the Alabama landmark name in the level intro.",
          },
          art: {
            title: "Rocket City Crest Symmetry",
            instr: "Divide the Alabama mission badge into 2 equal halves.",
          },
          math: {
            title: "Telemetry Score Within 100",
            instr: "Calculate booster points earned across two launch pads.",
          },
          science: {
            title: "Engine Test Soundwave Clue",
            instr: "Name what ripples through the air during a Huntsville engine test.",
          },
        },
      },
      pack_music: {
        lensSubtitle: "Muscle Shoals Studio Rhythms",
        spotlightBlock: {
          title: "Spotlight: The Sound of Muscle Shoals",
          instr: "Read how musicians along the Tennessee River in Muscle Shoals recorded famous tracks.",
          passage: [
            "In Muscle Shoals, Alabama, a small studio beside the Tennessee River became famous worldwide for its warm, tight rhythm section.",
            "Musicians traveled from across the country to record with the Muscle Shoals Swampers.",
          ],
          cta: "Finish Muscle Shoals spotlight",
        },
        stops: {
          hook: {
            title: "Recording in Muscle Shoals, Alabama",
            instr: "Visit the historic Alabama studio where legends recorded timeless grooves.",
          },
          ela: {
            title: "Studio Session Detail Check",
            instr: "Pick the detail explaining why artists traveled to Muscle Shoals.",
          },
          art: {
            title: "Studio Tape Reel Halves",
            instr: "Partition the studio tape reel into 2 equal halves.",
          },
          math: {
            title: "Studio Track Count",
            instr: "Add guitar and horn takes recorded in one afternoon.",
          },
          science: {
            title: "Acoustic Studio Echo Clue",
            instr: "Name what bounces off wooden studio walls to create sound reflections.",
          },
        },
      },
      pack_fashion: {
        lensSubtitle: "Gee's Bend Geometric Quilts",
        spotlightBlock: {
          title: "Spotlight: Quilts of Gee's Bend, Alabama",
          instr: "Explore how Gee's Bend artists turn everyday fabric scraps into museum geometry.",
          passage: [
            "In Boykin (Gee's Bend), Alabama, generations of quiltmakers stitched bold strips of denim and cotton into striking geometric patterns.",
            "Their quilts hang in major art museums and celebrate symmetry, halves, and rhythm.",
          ],
          cta: "Save quilt spotlight",
        },
        stops: {
          hook: {
            title: "Gee's Bend Quiltmakers",
            instr: "Admire how Gee's Bend artists compose bold geometric halves from fabric.",
          },
          ela: {
            title: "Quilt Maker Note Check",
            instr: "Find the detail describing how scraps become museum patterns.",
          },
          art: {
            title: "Quilt Square Equal Halves",
            instr: "Split the Gee's Bend quilt block into 2 equal halves.",
          },
          math: {
            title: "Fabric Strip Count",
            instr: "Solve how many strips are stitched across 2 matching quilt rows.",
          },
          science: {
            title: "Cotton Thread Fiber Clue",
            instr: "Name the soft Alabama crop spun into strong quilt thread.",
          },
        },
      },
      pack_animals: {
        lensSubtitle: "Mobile Bay & Bankhead Forest Wildlife",
        spotlightBlock: {
          title: "Spotlight: Mobile Bay Estuary Habitats",
          instr: "Learn where freshwater Alabama rivers meet salty Mobile Bay to support diverse wildlife.",
          passage: [
            "At the bottom of Alabama, rivers flow into Mobile Bay, creating a rich estuary where fresh and salt water mix.",
            "Pelicans, blue herons, crabs, and sea grasses thrive in this sheltered coastal habitat.",
          ],
          cta: "Finish bay spotlight",
        },
        stops: {
          hook: {
            title: "Where Rivers Meet Mobile Bay",
            instr: "Explore Alabama's biodiversity from Bankhead Forest to Gulf estuaries.",
          },
          ela: {
            title: "Bay Field Guide Check",
            instr: "Pick the detail explaining what makes an estuary special.",
          },
          art: {
            title: "River Delta Equal Halves",
            instr: "Divide the bay habitat map into 2 equal halves.",
          },
          math: {
            title: "Pelican & Heron Count",
            instr: "Count wading birds spotted along two bayshore piers.",
          },
          science: {
            title: "Estuary Water Clue",
            instr: "Name the mixed-water habitat where rivers meet the ocean.",
          },
        },
      },
    },
  },
  {
    id: "earth_week",
    label: "Earth Week & Local Pollinators",
    tagline: "Seasonal Ecology & Stewardship",
    accentColor: "#48e29a",
    defaultSummary:
      "Pair Earth Week stewardship with local pollinator habitats, zero-waste fractions, and outdoor observation across every interest group.",
    defaultKeyFacts: [
      "1 in 3 bites of food depends on pollinators like bees and butterflies",
      "Native wildflowers provide nectar along migration corridors",
      "Composting turns kitchen scraps into nutrient-rich garden soil",
    ],
    defaultVocab: ["pollinator", "habitat", "stewardship"],
    defaultSubjects: ["math", "ela", "science", "art"],
    angles: {
      pack_space: {
        lensSubtitle: "Satellites Mapping Green Canopies",
        spotlightBlock: {
          title: "Spotlight: Earth-Watch Canopy Scan",
          instr: "Read how orbital satellites monitor forests, oceans, and wildflower corridors.",
          passage: [
            "Earth-observing satellites circle high above our atmosphere, snapping color-coded maps of forests and watersheds.",
            "Scientists use those orbital pictures to protect pollinator habitats on the ground.",
          ],
          cta: "Complete Earth-Watch spotlight",
        },
        stops: {
          hook: {
            title: "Looking Down at a Green Planet",
            instr: "See how orbital satellites watch over Earth's forests and oceans.",
          },
          ela: {
            title: "Satellite Scan Sight Word",
            instr: "Sunny looked out at the blue planet from orbit. Which word is a sight word?",
          },
          art: {
            title: "Planet Canopy Equal Halves",
            instr: "Color Earth's land and ocean halves symmetrically.",
          },
          math: {
            title: "Solar Array Cargo Count",
            instr: "Calculate solar panel crates needed to power Earth-Watch.",
          },
          science: {
            title: "Atmosphere & Cabin Window Riddle",
            instr: "I have no rocket and no wings, yet I float past every planet in silence. Astronauts look right through me. What am I?",
          },
        },
      },
      pack_cooking: {
        lensSubtitle: "Zero-Waste Farm-to-Table Portions",
        spotlightBlock: {
          title: "Spotlight: Pollinator Harvest Bowl",
          instr: "Discover which kitchen fruits depend on bees and how composting closes the loop.",
          passage: [
            "Apples, strawberries, blueberries, and squash all grow after bees carry pollen from bloom to bloom.",
            "Composting stems and peels returns nutrients back to the garden soil.",
          ],
          cta: "Finish harvest spotlight",
        },
        stops: {
          hook: {
            title: "Thank a Bee for Your Salad",
            instr: "Connect pollinator habitats to fresh kitchen ingredients.",
          },
          ela: {
            title: "Compost Bin Note Check",
            instr: "Select the detail explaining how food scraps help gardens.",
          },
          art: {
            title: "Herb Planter Equal Halves",
            instr: "Partition the garden planter box into 2 equal halves.",
          },
          math: {
            title: "Strawberry Harvest Count",
            instr: "Solve total berries picked from two garden rows.",
          },
          science: {
            title: "Compost Soil Clue",
            instr: "Name the dark crumbly layer where compost feeds roots.",
          },
        },
      },
      pack_video_games: {
        lensSubtitle: "Pollinator Garden Grid Quest",
        spotlightBlock: {
          title: "Spotlight: Wildflower Corridor Build",
          instr: "Connect native flower tiles across equal halves of a neighborhood grid to guide monarchs.",
          passage: [
            "Monarch butterflies travel thousands of miles each year and need stepping-stone flower patches to rest.",
            "Planting native milkweed across neighborhood grids keeps the migration corridor unbroken.",
          ],
          cta: "Save corridor spotlight",
        },
        stops: {
          hook: {
            title: "Quest: Restore the Meadow Grid",
            instr: "Help monarchs cross town by connecting wildflower tiles.",
          },
          ela: {
            title: "Quest Tip Detail Check",
            instr: "Find the detail explaining why native plants help bees.",
          },
          art: {
            title: "Meadow Map Equal Halves",
            instr: "Split the garden level grid into 2 equal halves.",
          },
          math: {
            title: "Nectar Token Count",
            instr: "Calculate total flower tokens collected in two levels.",
          },
          science: {
            title: "Pollen Dust Clue",
            instr: "Name the yellow dust bees carry from bloom to bloom.",
          },
        },
      },
      pack_music: {
        lensSubtitle: "Meadow Soundscapes & Eco-Chants",
        spotlightBlock: {
          title: "Spotlight: Pollinator Call-and-Response",
          instr: "Build a 2-part eco-chant alternating buzzing bee rhythms and gentle wind chimes.",
          passage: [
            "A healthy wildflower meadow hums with rhythm—rapid bee wingbeats, rustling grass, and morning birdsong.",
            "Musicians can echo nature by splitting a 4-beat chant into call and response halves.",
          ],
          cta: "Finish soundscape spotlight",
        },
        stops: {
          hook: {
            title: "Listening to a Healthy Meadow",
            instr: "Hear how buzzing wings and rustling leaves signal a thriving habitat.",
          },
          ela: {
            title: "Chorus Lyric Detail Check",
            instr: "Spot the stewardship word in the Earth Week song.",
          },
          art: {
            title: "Acoustic Wave Halves",
            instr: "Divide the meadow song poster into 2 equal halves.",
          },
          math: {
            title: "Beat Pattern Count",
            instr: "Add rhythm claps across two eco-chant verses.",
          },
          science: {
            title: "Wingbeat Vibration Clue",
            instr: "Name what rapid bee wing movement creates in the air.",
          },
        },
      },
      pack_fashion: {
        lensSubtitle: "Upcycled Denim & Botanical Patches",
        spotlightBlock: {
          title: "Spotlight: Zero-Scrap Patch Design",
          instr: "Design a symmetrical wildflower patch using upcycled fabric halves.",
          passage: [
            "Mending jeans with upcycled fabric patches keeps good cloth out of landfills.",
            "Cutting a square patch into two equal halves makes zero-waste corners fit cleanly.",
          ],
          cta: "Save patch spotlight",
        },
        stops: {
          hook: {
            title: "Mend, Reuse, & Stitch Wildflowers",
            instr: "See how upcycled denim patches support Earth Week stewardship.",
          },
          ela: {
            title: "Care Tag Detail Check",
            instr: "Pick the detail explaining why mending extends garment life.",
          },
          art: {
            title: "Denim Patch Equal Halves",
            instr: "Split the botanical patch template into 2 equal halves.",
          },
          math: {
            title: "Stitch Count Within 100",
            instr: "Add border stitches around two matching patches.",
          },
          science: {
            title: "Natural Plant Dye Clue",
            instr: "Name the natural source used to tint cloth without harsh chemicals.",
          },
        },
      },
      pack_animals: {
        lensSubtitle: "Monarchs, Native Bees & Wildflowers",
        spotlightBlock: {
          title: "Spotlight: Schoolyard Pollinator Survey",
          instr: "Compare butterfly and native bee sightings across equal halves of a meadow.",
          passage: [
            "Mason bees, bumblebees, and monarch butterflies visit wildflowers at different times of day.",
            "Counting pollinators in each half of a garden helps students spot which blooms attract the most wings.",
          ],
          cta: "Finish survey spotlight",
        },
        stops: {
          hook: {
            title: "Wings Over the Wildflower Patch",
            instr: "Follow monarch butterflies and mason bees through spring blooms.",
          },
          ela: {
            title: "Habitat Sign Detail Check",
            instr: "Select the detail about where mason bees nest.",
          },
          art: {
            title: "Butterfly Wing Symmetry",
            instr: "Split the monarch wing pattern into 2 equal halves.",
          },
          math: {
            title: "Pollinator Tally Count",
            instr: "Compare morning and afternoon butterfly sightings.",
          },
          science: {
            title: "Seasonal Migration Clue",
            instr: "Name the long seasonal journey monarchs make each year.",
          },
        },
      },
    },
  },
];

const PRESET_MAP = new Map(BUILDER_PRESETS.map((p) => [p.id, p]));

export function getBuilderPreset(presetId?: string | null): BuilderPreset | null {
  if (!presetId) return null;
  return PRESET_MAP.get(presetId) ?? null;
}
