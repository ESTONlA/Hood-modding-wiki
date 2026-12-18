// Edit these lists when adding a guide.
window.WIKI_PAGES = [
  [
    "introduction",
    "HOOD Modding Wiki",
    "Start here"
  ],
  [
    "changelog",
    "Wiki changelog",
    "Start here"
  ],
  [
    "sirwise-tutorial",
    "How to mod HOOD for beginners",
    "Start here"
  ],
  [
    "installation",
    "Install mods",
    "Start here"
  ],
  [
    "first-mod",
    "Your first mod",
    "Start here"
  ],
  [
    "first-session",
    "Your first test session",
    "Start here"
  ],
  [
    "isolated-test-workspace",
    "Set up an isolated test workspace",
    "Start here"
  ],
  [
    "find-the-right-id",
    "Find the right ID or resource path",
    "Start here"
  ],
  [
    "reading-the-logs",
    "Read the loader and Godot logs",
    "Start here"
  ],
  [
    "mod-lifecycle",
    "Loader lifecycle",
    "Build a mod"
  ],
  [
    "project-structure",
    "Manifest and files",
    "Build a mod"
  ],
  [
    "manifest-reference",
    "Manifest field reference",
    "Build a mod"
  ],
  [
    "gdscript-patterns",
    "Practical GDScript patterns",
    "Build a mod"
  ],
  [
    "mod-examples",
    "Downloadable mod examples",
    "Build a mod"
  ],
  [
    "mod-templates",
    "Mod templates and checklists",
    "Build a mod"
  ],
  [
    "asset-loading",
    "Assets and replacements",
    "Build a mod"
  ],
  [
    "asset-replacement-walkthrough",
    "Replace an item icon and add an asset",
    "Build a mod"
  ],
  [
    "godot-scene-setup",
    "Build a 3D prop in Godot",
    "Build a mod"
  ],
  [
    "godot-scene-in-hood",
    "Load and place a prop in HOOD",
    "Build a mod"
  ],
  [
    "godot-custom-art",
    "Use your own 3D art in a HOOD scene",
    "Build a mod"
  ],
  [
    "patches",
    "Script patches",
    "Build a mod"
  ],
  [
    "patch-cookbook",
    "Script patch cookbook",
    "Build a mod"
  ],
  [
    "patch-conflict-lab",
    "Diagnose two mods patching the same script",
    "Build a mod"
  ],
  [
    "settings-and-saves",
    "Settings and save data",
    "Build a mod"
  ],
  [
    "localization",
    "Translate mod text",
    "Build a mod"
  ],
  [
    "network-design",
    "Design a host-owned feature",
    "Build a mod"
  ],
  [
    "shared-state-walkthrough",
    "Share host-owned state with co-op clients",
    "Build a mod"
  ],
  [
    "items-and-crafting",
    "Items and crafting",
    "Gameplay guides"
  ],
  [
    "item-reward-walkthrough",
    "Give items and handle full inventories",
    "Gameplay guides"
  ],
  [
    "shops-and-economy",
    "Shops and economy",
    "Gameplay guides"
  ],
  [
    "banking-and-atms",
    "Banking and ATM changes",
    "Gameplay guides"
  ],
  [
    "businesses-and-laundering",
    "Business upgrades and laundering",
    "Gameplay guides"
  ],
  [
    "printers-and-recycling",
    "Printers, racks, and recycling",
    "Gameplay guides"
  ],
  [
    "quests-and-jobs",
    "Quests and jobs",
    "Gameplay guides"
  ],
  [
    "phone-and-hud",
    "Phone apps and HUD",
    "Gameplay guides"
  ],
  [
    "world-building",
    "World building and props",
    "Gameplay guides"
  ],
  [
    "pedestrian-and-road-tests",
    "Road edits, paths, and attached props",
    "Gameplay guides"
  ],
  [
    "npcs-and-navigation",
    "NPCs and navigation",
    "Gameplay guides"
  ],
  [
    "npc-interactions",
    "NPC interactions, vendors, and posts",
    "Gameplay guides"
  ],
  [
    "vehicles-and-traffic",
    "Vehicles and traffic",
    "Gameplay guides"
  ],
  [
    "vehicle-variant-walkthrough",
    "Build and test a dealer vehicle variant",
    "Gameplay guides"
  ],
  [
    "vehicle-upgrades",
    "Vehicle upgrades and fuel",
    "Gameplay guides"
  ],
  [
    "audio-weather-performance",
    "Audio, weather, and performance",
    "Gameplay guides"
  ],
  [
    "weather-profiling",
    "Weather and frame-time profiling",
    "Gameplay guides"
  ],
  [
    "game-systems",
    "Game systems and modding paths",
    "Game reference"
  ],
  [
    "game-catalogs",
    "Game data catalogs",
    "Game reference"
  ],
  [
    "source-atlas",
    "Game source atlas",
    "Game reference"
  ],
  [
    "api-overview",
    "Native API reference",
    "Game reference"
  ],
  [
    "api-contracts",
    "API behavior and return values",
    "Game reference"
  ],
  [
    "resource-fields",
    "Exported resource and vehicle fields",
    "Game reference"
  ],
  [
    "quest-condition-contracts",
    "Quest objective and condition reference",
    "Game reference"
  ],
  [
    "pck-reference",
    "PCK file and symbol browser",
    "Game reference"
  ],
  [
    "pck-resource-tracing",
    "Trace a resource through the HOOD pack",
    "Game reference"
  ],
  [
    "pck-path-reference",
    "Resource paths and export markers",
    "Game reference"
  ],
  [
    "multiplayer",
    "Co-op compatibility",
    "Test and publish"
  ],
  [
    "coop-testing",
    "Co-op test matrix",
    "Test and publish"
  ],
  [
    "debugging",
    "Testing and troubleshooting",
    "Test and publish"
  ],
  [
    "compatibility",
    "Compatibility and game updates",
    "Test and publish"
  ],
  [
    "packaging",
    "Package and publish",
    "Test and publish"
  ],
  [
    "release-workflow",
    "Prepare and verify a mod release",
    "Test and publish"
  ],
  [
    "tools",
    "Sources and wiki maintenance",
    "Test and publish"
  ]
];
window.WIKI_SUBGROUPS = {
  "Build a mod": [
    [
      "Project and code",
      [
        "mod-lifecycle",
        "project-structure",
        "manifest-reference",
        "gdscript-patterns",
        "mod-examples",
        "mod-templates"
      ]
    ],
    [
      "Resources and patches",
      [
        "asset-loading",
        "asset-replacement-walkthrough",
        "patches",
        "patch-cookbook",
        "patch-conflict-lab"
      ]
    ],
    [
      "Godot scene workshop",
      [
        "godot-scene-setup",
        "godot-scene-in-hood",
        "godot-custom-art"
      ]
    ],
    [
      "Settings, text, and co-op",
      [
        "settings-and-saves",
        "localization",
        "network-design",
        "shared-state-walkthrough"
      ]
    ]
  ],
  "Gameplay guides": [
    [
      "Items and economy",
      [
        "items-and-crafting",
        "item-reward-walkthrough",
        "shops-and-economy",
        "banking-and-atms",
        "businesses-and-laundering",
        "printers-and-recycling"
      ]
    ],
    [
      "Player-facing features",
      [
        "quests-and-jobs",
        "phone-and-hud"
      ]
    ],
    [
      "City and vehicles",
      [
        "world-building",
        "pedestrian-and-road-tests",
        "npcs-and-navigation",
        "npc-interactions",
        "vehicles-and-traffic",
        "vehicle-variant-walkthrough",
        "vehicle-upgrades"
      ]
    ],
    [
      "Presentation and performance",
      [
        "audio-weather-performance",
        "weather-profiling"
      ]
    ]
  ],
  "Game reference": [
    [
      "Find a game resource",
      [
        "game-systems",
        "game-catalogs",
        "source-atlas",
        "pck-reference",
        "pck-resource-tracing",
        "pck-path-reference"
      ]
    ],
    [
      "Look up code and fields",
      [
        "api-overview",
        "api-contracts",
        "resource-fields",
        "quest-condition-contracts"
      ]
    ]
  ]
};
