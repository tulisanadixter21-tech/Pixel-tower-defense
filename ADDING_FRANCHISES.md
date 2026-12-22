# Adding an Anime Franchise

Use this guide when expanding the game with another franchise (“realm”). Keep the realm's roster, enemies, stages, drops, evolution content, and map theme connected through one stable anime ID.

## 1. Pick stable IDs first

- Choose a lowercase `snake_case` anime ID, such as `new_realm`, and keep it unchanged after release. Existing saves, units, enemies, and stages refer to these IDs.
- Give every unit, enemy, stage, material, drop table, and evolution form a globally unique ID.
- Story stage IDs are currently generated as `story_${animeId.split('_')[0]}_${stageNumber}`. Make the first part of each anime ID unique, or change the generator to use an explicit unique stage prefix before adding the realm.
- Do not reorder existing `STORY_CONFIGS` after players have saves: order controls stage codes, progression indices, and unlock sequence.

## 2. Research the roster before writing passives

- Build the intended roster and check character names, signature techniques, forms, and roles against reliable official character profiles, official anime/game sites, or the source material.
- Keep a source link for each character or group of techniques in the change description.
- Translate each signature technique into a distinct game behavior. A passive name alone is not enough: confirm the effect is implemented and stacks/scales as its description says.
- Pick the attack shape that matches the character: `fullAoe`, `cone`, `line`, `single`, `splash`, or `chain`.
- The current realms use five units each. Keep that roster size unless the collection, summoning, and UI layouts are updated to handle a different size.

## 3. Add the realm theme

In `js/data/rarities.js`, add an `ANIMES` entry with the anime ID, display name, subtitle, accent color, background tint, and description. The home and Play realm filters use this registry.

In `js/data/stages.js`, add a `MAP_THEMES` entry with `ground`, `groundAlt`, `path`, `pathEdge`, `decor`, `name`, and a motif key. Add a matching drawing branch in `BattleRenderer.drawThemeMotif` in `js/core/renderer.js`; supported motifs are currently `spirit`, `chakra`, `cursed`, `ocean`, and `wisteria`. Make a new motif when none fits, and keep it subtle enough that map paths and units remain easy to read.

## 4. Add units and sprites

In `js/data/units.js`, add unit definitions keyed by their IDs and include:

- `id`, `name`, `title`, `anime`, `baseRarity`, and `role`.
- `attackType`, `damageType`, `cost`, `damage`, `attackSpeed`, `range`, and `critChance`.
- Any relevant `statusEffect`, `buffAura`, `passive`, `ability`, and `obtainable` fields.
- A complete `appearance` record for the procedural sprite fallback.

The attack types are used by combat and map previews. If introducing another type, update combat targeting in `js/core/combat.js`, the selected-unit footprint in `js/core/renderer.js`, and the labels in `js/pages/battle.js` and `js/pages/loadout.js`.

For custom character art, add `assets/sprites/characters/<unitId>.png` and add the key to `AVAILABLE_PNGS` in `js/core/spriteEngine.js`. Evolution sprite keys use the evolution `formId` as the PNG filename and also need to be added to that set. Procedural sprites remain the fallback.

## 5. Add enemies and story stages

In `js/data/enemies.js`, create at least three enemy templates for the realm: ordinary, fast, and armored/tank are useful roles. Include the anime ID, stats, rewards, colors, and any boss abilities. Add a realm boss if the story configuration needs one.

In `js/data/stages.js`:

1. Add a `STORY_CONFIGS` entry with the anime ID, valid layout, drop-table ID, three enemy IDs, boss ID, and five stage titles.
2. Confirm the generated story stage prefix is unique and the desired stage-code ordering is correct.
3. Add drop-table content to `js/data/drops.js` and matching item metadata to `js/data/materials.js` as needed.
4. Add legend stages to `LEGEND_STAGES` if this realm should have endgame stages. Their IDs, order, and unlock requirements are manual.
5. Add a raid to `RAID_STAGES` only if the realm should have one. Provide its exclusive unit, boss summary, rewards, drop table, and unlock position. Raids are currently 20 waves.

Story waves pull from the three enemy IDs in the config. A boss is scheduled on story waves 3 and 5 when configured. Raid progression is chained by array order; review the unlock rules at the bottom of `stages.js` whenever stage IDs or progression change.

## 6. Add evolutions and passive behavior

- Add each unit's path and form data in `js/data/evolutions.js`: stable `formId`, `fromForm`, name/title, rarity, costs, stat boosts, materials, fragments, ability updates, and appearance overrides.
- Add each unit to `EVOLUTION_SIGNATURES` in `js/systems/unitSystem.js` with a researched signature and an implemented effect type/status. Existing types include extra strikes, chain hits, area/control bursts, DoT detonation, ally support, economy, and range aura.
- If the effect type is new, implement it in `BattleSimulation` in `js/core/combat.js`, create a truthful description in `makeEvolutionPassive`, and set its rarity scaling in `makeEvolutionPassive`.
- Base passives with special logic may also need handling in `combat.js`. Keep passive IDs and mechanics in sync; do not leave a passive that only changes UI text.
- Add required evolution materials to `MATERIALS` in `js/data/materials.js` and to the relevant stage drop tables in `js/data/drops.js`.

## 7. Check rewards, summoning, and unlocks

- Summonable units are included automatically when `obtainable: 'summon'` is set; the pool is built from `UNIT_LIST` in `js/systems/summoningSystem.js`. Raid units need a raid source and an exchange/drop path.
- Add fragment drop entries for units if the realm's stages should farm them. Fragment IDs use `frag_<unitId>`.
- Verify every `dropTableId`, `bossId`, `enemies` entry, material ID, raid source, and unlock requirement resolves to an existing definition.
- Check the Play realm filters, collection, loadout, evolution, inventory, and raid exchange with the new content. These pages share the data registries, but stage progression and realm-specific reward text may contain manual entries.

## Final checklist

- [ ] Realm registry and map theme are present; motif renders on the correct stages.
- [ ] Unit IDs, anime IDs, rarity, combat stats, attack shapes, passives, abilities, and sprites are valid.
- [ ] All enemy IDs and bosses exist and belong to the realm.
- [ ] Story stages, drops, materials, legend stages, raids, and unlock links are consistent.
- [ ] Every evolution path resolves from base to final form, and its researched passive does what its description says.
- [ ] New entries do not reuse an existing ID or break save references by renaming existing IDs.
- [ ] Review the full game flow from Play through battle rewards, evolution, collection, and inventory.
