// WJF73 Trophy GT3 Endurance, Season 10 — final standings (archive).
// Transcribed from the club's Season 10 points sheet. Every round, subtotal, drop and total was checked.
// Season 10 points depend on the number of starters: last place 5, +1 per place, +1 bonus for 2nd, +2 for the win.
// Podium markers are by finishing position. Meggs1's drop is Round 8 (9), as the final round can't be dropped.
// The sheet's numbering skipped 29; positions here run 1-35 in order.
// Ties ordered by countback: OhDennn (a win) ahead of jmillsy85 on 27; Fly-balding072 (best 16th) ahead of
// simple-crackers9 (best 20th) on 22 — both reversed from the sheet. Legend-Macca47 ahead of Barberphil on 59, as on the sheet.
// capella13b and PINGTwoHigh69 scored 0 (did not race) and share 34th.
// Teams come from the club's Season 10 team list.

window.SERIES = window.SERIES || {};
window.SERIES["gt3-endurance-s10"] = {
  id: "gt3-endurance-s10",
  group: "gt3-endurance",
  season: 10,
  navLabel: "WJF Trophy",
  title: "WJF73 Trophy GT3 Endurance Season 10",
  eyebrow: "WJF73 Trophy GT3 Endurance · Season 10",
  pages: { results: null, championship: "championship.html" },
  final: true,
  standingsMeta: "Final standings · 35 drivers · Round-by-round points",
  standingsKey: ["swatches", "– = did not race"],
  standingsRules: "Season 10 points depend on the number of starters in each race: last place scores 5 and each place higher scores 1 more, with a 1-point bonus for 2nd and a 2-point bonus for the win (e.g. 27 starters: 1st 33, 2nd 31, 3rd 29, 4th 28 … last 5). DROP = the driver's lowest round, not counting the final round (the final round can never be dropped). A driver gets a drop if they raced every round, or every round except the final one. Anyone who missed an earlier round gets no drop. No penalties were applied. Ties split on countback: most wins, then 2nds, 3rds and so on.",
  standingsSource: "Standings as published by the club at the end of Season 10, with ties ordered by countback.",

  // Archive format: [pos, driver, raceNo, [RD1..RD10], subtotal, drop, total, penalty]
  standingsFormat: "archive",
  roundCount: 10,
  roundNames: ["Mount Panorama", "Autopolis Long Course", "Spa-Francorchamps", "Interlagos", "Brands Hatch GP", "Nürburgring Sprint", "Circuit de la Sarthe No Chicane", "Monza No Chicane", "Watkins Glen Short Course", "Red Bull Ring"], // club calendar (all three series use the same track each round)
  roundDates: ["11 Oct 2024", "18 Oct 2024", "25 Oct 2024", "1 Nov 2024", "8 Nov 2024", "15 Nov 2024", "22 Nov 2024", "29 Nov 2024", "6 Dec 2024", "13 Dec 2024"],
  standings: [
    ["1","Rollscanhardly","270",["33p1","24","32p1","27p1","24p1","23p2","–","25p1","24p1","22p3"],234,0,234,0],
    ["2","N-spud-P666","32",["31p2","31p1","27","23p3","20p3","25p1","22","21p3","–","–"],200,0,200,0],
    ["3","BigBruceTheShark","99",["28","26","25","25p2","19","17","9","17","17","20"],203,-9,194,0],
    ["4","allaussie","87",["18","23","26","21","14","16","23p3","23p2","18","24p2"],206,-14,192,0],
    ["5","Dissposable_Hero","51",["29p3","29p2","30p2","19","18","21p3","–","20","–","21"],187,0,187,0],
    ["6","Tim_turtle_79","79",["24","25","18","18","16","20","13","15","13","16"],178,-13,165,0],
    ["7","MAD_MITCH_76","76",["26","18","21","12","12","12","17","19","15","17"],169,-12,157,0],
    ["8","PorscheNut92","911",["23","22","19","14","17","15","21","11","11","11"],164,-11,153,0],
    ["9","Trickybrewer","92",["25","19","20","16","–","9","19","12","10","14"],144,0,144,0],
    ["10","GLR_Scotty","37",["20","20","28p3","–","13","–","20","5","22p2","9"],137,0,137,0],
    ["11","NWR_NICO71","177",["–","27p3","–","22","22p2","19","–","–","20p3","19"],129,0,129,0],
    ["12","BarberXR6T","41",["17","10","16","–","15","13","8","16","12","18"],125,0,125,0],
    ["13","Hamitothebone","228",["21","14","23","13","–","10","10","18","–","15"],124,0,124,0],
    ["14","Meggs1","59",["19","21","17","9","9","11","12","9","14","8"],129,-9,120,0],
    ["15","O-PUNCHY-_-P","427",["–","–","12","–","–","18","25p2","14","16","26p1"],111,0,111,0],
    ["16","Pjmack75","21",["–","17","24","17","–","–","18","13","19","–"],108,0,108,0],
    ["17","Soulslayer_71","571",["16","–","15","11","–","–","14","–","7","13"],76,0,76,0],
    ["18","DirtyMonkey699","411",["14","8","13","7","–","–","11","7","–","10"],70,0,70,0],
    ["19","ricreene","69",["22","–","22","15","10","–","–","–","–","–"],69,0,69,0],
    ["20","Khush_Vekaria","239",["–","13","5","20","11","14","–","–","–","–"],63,0,63,0],
    ["21","OneTao","3",["7","6","6","–","–","8","7","10","9","7"],60,0,60,0],
    ["22","Legend-Macca47","447",["13","9","–","–","8","5","5","8","6","5"],59,0,59,0],
    ["23","Barberphil","11",["9","7","7","6","6","6","6","6","5","6"],64,-5,59,0],
    ["24","Disco_Stu_001","101",["–","12","9","10","5","7","15","–","–","–"],58,0,58,0],
    ["25","VETERANPP","998",["12","16","–","8","–","–","–","–","8","12"],56,0,56,0],
    ["26","R0B_B021","7",["10","11","14","–","–","–","–","–","–","–"],35,0,35,0],
    ["27","Mcdivott","74",["6","–","10","–","–","–","16","–","–","–"],32,0,32,0],
    ["28","BlackSugar73","35",["8","15","8","–","–","–","–","–","–","–"],31,0,31,0],
    ["29","OhDennn","251",["–","–","–","–","–","–","27p1","–","–","–"],27,0,27,0],
    ["30","jmillsy85","22",["27","–","–","–","–","–","–","–","–","–"],27,0,27,0],
    ["31","Fly-balding072","131",["5","5","–","5","7","–","–","–","–","–"],22,0,22,0],
    ["32","simple-crackers9","16",["11","–","11","–","–","–","–","–","–","–"],22,0,22,0],
    ["33","DanZambe","2",["15","–","–","–","–","–","–","–","–","–"],15,0,15,0],
    ["34","capella13b","64",["–","–","–","–","–","–","–","–","–","–"],0,0,0,0],
    ["34","PingTwoHigh69","48",["–","–","–","–","–","–","–","–","–","–"],0,0,0,0]
  ]
};
