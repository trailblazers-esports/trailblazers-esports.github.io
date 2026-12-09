// WRX V Evo GR4 Trailblazers, Season 18 (Tuesday series).
// Transcribed from the club's Round 1-10 result images and the standings image (after Round 4); standings after Round 5 worked out from the results.
// Driver names use the WJF Trophy standings spelling where the driver also races there.

window.SERIES = window.SERIES || {};
window.SERIES_ORDER = window.SERIES_ORDER || [];
window.SERIES_ORDER.push("wrx-evo-gr4");
window.SERIES["wrx-evo-gr4"] = {
  id: "wrx-evo-gr4",
  season: 18,
  navOrder: 1, // switcher position, by race day (Tuesday)
  navLabel: "Tuesday Series",
  title: "WRX V Evo GR4 Trailblazers Season 18",
  eyebrow: "WRX V Evo GR4 Trailblazers · Season 18 · Tuesday series",
  seriesLine: "Tuesday Night Series",
  pages: { results: "wrx-evo-gr4.html", championship: "wrx-evo-gr4-championship.html", calendar: "wrx-evo-gr4-calendar.html", records: "records-drivers.html?series=wrx-evo-gr4", teamrecords: "records-teams.html?series=wrx-evo-gr4", champions: "records-titles.html?series=wrx-evo-gr4" },
  hasLobbies: false,
  provisional: { rounds: [10], text: "Results pending Round 10 stewards\u2019 reviews" },
  resultNotes: ["DNS = did not start", "DC = disconnected", "RGQ = scores 0, not a drop round"],
  source: "Results transcribed from the club's Round 1–10 result sheets.",
  standingsRules: "Points: 1st 45, 2nd 43, 3rd 41, 4th 40, then 1 point less per position. TOTAL = all rounds before the drop. DROP = the driver\u2019s lowest round, not counting the final round (the final round can never be dropped). A driver gets a drop if they raced every round, or every round except the final one; anyone who missed an earlier round gets no drop. DNS scores 0. DC = points for classified position. RGQ scores 0 and is not a drop round (next-lowest score is dropped instead). Ties split on countback: most wins, then 2nds, 3rds and so on.",
  standingsSource: "Standings after Round 10 worked out from the round results with the club\u2019s points and drop rules (Rounds 1–4 as published by the club). Starts, wins and podiums counted from the round results.",

  teams: {
    RR: { name: "Roadsick Racing", colour: "#FACC15" },
    MT: { name: "Mad Turtle Racing", colour: "#34C46E" },
    R3: { name: "Triple R Motorsport", colour: "#F0524A" },
    PV: { name: "Privateer", colour: "#8C939D" }
  },

  cars: {
    EVO: "Lancer Evolution Final Gr.4",
    WRX: "WRX Gr.4",
    NA: ""
  },

  // Result rows: [driver, team, lobby, car, raceTime, toLeader, toCarAhead, bestLap, status]
  // status: c = classified, l = lapped (classified), o = not classified (DC / DNS)
  rounds: [
    {
      no: 1, track: "Mount Panorama Motor Racing Circuit", short: "Mount Panorama",
      starters: 11, finishers: 10,
      rows: [
        ["Trickybrewer","R3","","EVO","51:44.969","Winner","","2:18.309","c"],
        ["Kezaudio","RR","","EVO","51:52.186","+7.217","+7.217","2:19.008","c"],
        ["b-man228","R3","","EVO","51:58.035","+13.066","+5.849","2:18.871","c"],
        ["MAD_MITCH_76","MT","","WRX","52:01.678","+16.709","+3.643","2:18.550","c"],
        ["Bluebloss","PV","","WRX","52:04.552","+19.583","+2.874","2:18.799","c"],
        ["Pjmack75","RR","","WRX","52:06.917","+21.948","+2.365","2:18.261","c"],
        ["MalevolentOne666","MT","","WRX","52:15.366","+30.397","+8.449","2:19.136","c"],
        ["Tankneo-1","R3","","WRX","52:23.041","+38.072","+7.675","2:18.673","c"],
        ["Tim_turtle_79","MT","","WRX","52:25.739","+40.770","+2.698","2:19.994","c"],
        ["iphonedoc","RR","","EVO","52:30.378","+45.409","+4.639","2:19.594","c"],
        ["MasoMarvel87","RR","","WRX","DC","DC","DC","2:18.325","o"]
      ]
    },
    {
      no: 2, track: "Kyoto Driving Park – Yamagiwa", short: "Kyoto",
      entries: 13, starters: 12,
      rows: [
        ["S7R_Ando787","RR","","WRX","50:22.570","Winner","","1:45.884","c"],
        ["MasoMarvel87","RR","","WRX","50:39.648","+17.078","+17.078","1:46.558","c"],
        ["iphonedoc","RR","","EVO","50:47.388","+24.818","+7.740","1:46.415","c"],
        ["Kezaudio","RR","","EVO","50:47.708","+25.138","+0.320","1:46.836","c"],
        ["b-man228","R3","","EVO","50:52.979","+30.409","+5.271","1:46.742","c"],
        ["Tankneo-1","R3","","WRX","50:54.129","+31.559","+1.150","1:47.010","c"],
        ["Pjmack75","RR","","WRX","51:00.309","+37.739","+6.180","1:47.197","c"],
        ["Trickybrewer","R3","","EVO","51:03.191","+40.621","+2.882","1:47.171","c"],
        ["MAD_MITCH_76","MT","","WRX","51:17.513","+54.943","+14.322","1:46.900","c"],
        ["Tim_turtle_79","MT","","WRX","51:24.725","+1:02.155","+7.212","1:47.562","c"],
        ["MalevolentOne666","MT","","WRX","51:38.147","+1:15.577","+13.422","1:47.495","c"],
        ["Colin_t24","RR","","WRX","51:38.548","+1:15.978","+0.401","1:46.457","c"],
        ["BigBruceTheShark","MT","","NA","DNS","DNS","DNS","","o"]
      ]
    },
    {
      no: 3, track: "Sardegna – Road Track – A", short: "Sardegna",
      entries: 14, starters: 13,
      rows: [
        ["S7R_Ando787","RR","","WRX","50:01.550","Winner","","1:53.270","c"],
        ["Tankneo-1","R3","","WRX","50:18.622","+17.072","+17.072","1:53.913","c"],
        ["BigBruceTheShark","MT","","WRX","50:30.931","+29.381","+12.309","1:54.148","c"],
        ["b-man228","R3","","EVO","50:32.296","+30.746","+1.365","1:53.454","c"],
        ["Tim_turtle_79","MT","","WRX","50:38.830","+37.280","+6.534","1:54.307","c"],
        ["Pjmack75","RR","","WRX","50:42.271","+40.721","+3.441","1:54.041","c"],
        ["MasoMarvel87","RR","","WRX","50:42.597","+41.047","+0.326","1:53.627","c"],
        ["MAD_MITCH_76","MT","","WRX","50:46.504","+44.954","+3.907","1:54.318","c"],
        ["MalevolentOne666","MT","","WRX","50:47.556","+46.006","+1.052","1:54.206","c"],
        ["Kezaudio","RR","","EVO","50:51.829","+50.279","+4.273","1:54.886","c"],
        ["Trickybrewer","R3","","EVO","51:09.572","+1:08.022","+17.743","1:54.075","c"],
        ["iphonedoc","RR","","EVO","51:15.569","+1:14.019","+5.997","1:53.972","c"],
        ["ricreene","R3","","EVO","51:41.280","+1:39.730","+25.711","1:55.094","c"],
        ["Colin_t24","RR","","NA","DNS","DNS","DNS","","o"]
      ]
    },
    {
      no: 4, track: "Blue Moon Bay Speedway – Infield A", short: "Blue Moon Bay",
      entries: 11, starters: 10,
      rows: [
        ["Colin_t24","RR","","WRX","50:47.788","Winner","","1:14.575","c"],
        ["S7R_Ando787","RR","","WRX","50:51.346","+3.558","+3.558","1:14.769","c"],
        ["iphonedoc","RR","","EVO","51:07.459","+19.671","+16.113","1:14.791","c"],
        ["Tankneo-1","R3","","WRX","51:23.954","+36.166","+16.495","1:15.350","c"],
        ["MAD_MITCH_76","MT","","WRX","51:25.462","+37.674","+1.508","1:15.482","c"],
        ["MasoMarvel87","RR","","WRX","51:25.479","+37.691","+0.017","1:15.185","c"],
        ["Trickybrewer","R3","","EVO","51:27.892","+40.104","+2.413","1:15.133","c"],
        ["Pjmack75","RR","","WRX","51:39.940","+52.152","+12.048","1:15.550","c"],
        ["Tim_turtle_79","MT","","WRX","51:44.429","+56.641","+4.489","1:15.624","c"],
        ["b-man228","R3","","EVO","51:45.368","+57.580","+0.939","1:15.275","c"],
        ["MalevolentOne666","MT","","NA","DNS","DNS","DNS","","o"]
      ]
    },
    {
      no: 5, track: "SUGO International Racing Course", short: "Sugo",
      entries: 11, starters: 11, finishers: 9,
      rows: [
        ["Colin_t24","RR","","WRX","50:41.911","Winner","","1:27.809","c"],
        ["S7R_Ando787","RR","","WRX","51:11.463","+29.552","+29.552","1:27.490","c"],
        ["MasoMarvel87","RR","","WRX","51:20.044","+38.133","+8.581","1:28.437","c"],
        ["b-man228","R3","","EVO","51:21.337","+39.426","+1.293","1:28.316","c"],
        ["MAD_MITCH_76","MT","","WRX","51:42.137","+1:00.226","+20.800","1:29.232","c"],
        ["Tim_turtle_79","MT","","WRX","51:42.742","+1:00.831","+0.605","1:29.225","c"],
        ["Pjmack75","RR","","WRX","51:44.020","+1:02.109","+1.278","1:28.494","c"],
        ["Tankneo-1","R3","","WRX","51:52.729","+1:10.818","+8.709","1:28.661","c"],
        ["Trickybrewer","R3","","EVO","51:59.463","+1:17.552","+6.734","1:29.165","c"],
        ["MalevolentOne666","MT","","WRX","DC","DC","DC","1:29.143","o"],
        ["iphonedoc","RR","","EVO","DC","DC","DC","1:30.158","o"]
      ]
    },
    {
      no: 6, track: "Michelin Raceway Road Atlanta", short: "Road Atlanta",
      entries: 13, starters: 12, finishers: 10,
      rows: [
        ["S7R_Ando787","RR","","WRX","50:58.981","Winner","","1:27.927","c"],
        ["iphonedoc","RR","","EVO","51:05.470","+6.489","+6.489","1:28.336","c"],
        ["Kezaudio","RR","","EVO","51:23.673","+24.692","+18.203","1:28.486","c"],
        ["Colin_t24","RR","","WRX","51:27.006","+28.025","+3.333","1:28.547","c"],
        ["Pjmack75","RR","","WRX","51:27.870","+28.889","+0.864","1:28.818","c"],
        ["b-man228","R3","","EVO","51:28.762","+29.781","+0.892","1:28.348","c"],
        ["Trickybrewer","R3","","EVO","51:40.995","+42.014","+12.233","1:28.694","c"],
        ["MasoMarvel87","RR","","WRX","51:45.858","+46.877","+4.863","1:28.480","c"],
        ["Bluebloss","PV","","WRX","52:07.071","+1:08.090","+21.213","1:29.287","c"],
        ["Tim_turtle_79","MT","","WRX","52:22.272","+1:23.291","+15.201","1:29.631","c"],
        ["MAD_MITCH_76","MT","","WRX","1 Lap","+1 Lap","","1:29.843","l"],
        ["Tankneo-1","R3","","WRX","RGQ","RGQ","","1:29.430","o"],
        ["MalevolentOne666","MT","","NA","DNS","DNS","","","o"]
      ]
    },
    {
      no: 7, track: "Dragon Trail – Gardens", short: "Dragon Trail",
      entries: 11, starters: 10, finishers: 10,
      rows: [
        ["Colin_t24", "RR", "", "WRX", "55:50.107", "Winner", "", "1:43.163", "c"],
        ["Tim_turtle_79", "MT", "", "WRX", "56:08.653", "+18.546", "+18.546", "1:43.796", "c"],
        ["iphonedoc", "RR", "", "EVO", "56:09.142", "+19.035", "+0.489", "1:42.900", "c"],
        ["Bluebloss", "PV", "", "WRX", "56:12.597", "+22.490", "+3.455", "1:43.098", "c"],
        ["Pjmack75", "RR", "", "WRX", "56:12.742", "+22.635", "+0.145", "1:42.834", "c"],
        ["MAD_MITCH_76", "MT", "", "WRX", "56:19.359", "+29.252", "+6.617", "1:43.347", "c"],
        ["MasoMarvel87", "RR", "", "WRX", "56:19.602", "+29.495", "+0.243", "1:43.024", "c"],
        ["Trickybrewer", "R3", "", "EVO", "56:22.476", "+32.369", "+2.874", "1:44.085", "c"],
        ["b-man228", "R3", "", "EVO", "56:22.547", "+32.440", "+0.071", "1:42.574", "c"],
        ["Kezaudio", "RR", "", "EVO", "56:25.623", "+35.516", "+3.076", "1:42.491", "c"],
        ["S7R_Ando787", "RR", "", "NA", "DNS", "DNS", "", "", "o"]
      ]
    },
    {
      no: 8, track: "St Croix Layout B", short: "St Croix",
      entries: 8, starters: 8, finishers: 8,
      rows: [
        ["b-man228", "R3", "", "EVO", "49:48.113", "Winner", "", "2:26.598", "c"],
        ["Trickybrewer", "R3", "", "EVO", "49:53.081", "+4.968", "+4.968", "2:26.468", "c"],
        ["Pjmack75", "RR", "", "WRX", "49:53.234", "+5.121", "+0.153", "2:26.438", "c"],
        ["Tim_turtle_79", "MT", "", "WRX", "49:53.292", "+5.179", "+0.058", "2:26.609", "c"],
        ["MasoMarvel87", "RR", "", "WRX", "49:53.777", "+5.664", "+0.485", "2:26.367", "c"],
        ["Kezaudio", "RR", "", "EVO", "49:54.368", "+6.255", "+0.591", "2:27.030", "c"],
        ["iphonedoc", "RR", "", "EVO", "51:09.616", "+1:21.503", "+1:15.248", "2:27.041", "c"],
        ["MAD_MITCH_76", "MT", "", "WRX", "51:10.356", "+1:22.243", "+0.740", "2:27.342", "c"]
      ]
    },
    {
      no: 9, track: "Autopolis International Racing Course", short: "Autopolis",
      entries: 11, starters: 11, finishers: 11,
      rows: [
        ["iphonedoc", "RR", "", "EVO", "50:00.100", "Winner", "", "1:57.579", "c"],
        ["Pjmack75", "RR", "", "WRX", "50:05.499", "+5.399", "+5.399", "1:57.946", "c"],
        ["Kezaudio", "RR", "", "EVO", "50:06.339", "+6.239", "+0.840", "1:57.979", "c"],
        ["BigBruceTheShark", "MT", "", "WRX", "50:13.203", "+13.103", "+6.864", "1:58.025", "c"],
        ["Tim_turtle_79", "MT", "", "WRX", "50:19.813", "+19.713", "+6.610", "1:57.916", "c"],
        ["Colin_t24", "RR", "", "WRX", "50:20.771", "+20.671", "+0.958", "1:57.531", "c"],
        ["Tankneo-1", "R3", "", "WRX", "50:21.290", "+21.190", "+0.519", "1:58.507", "c"],
        ["Trickybrewer", "R3", "", "EVO", "50:21.943", "+21.843", "+0.653", "1:58.303", "c"],
        ["MasoMarvel87", "RR", "", "WRX", "50:23.719", "+23.619", "+1.776", "1:58.031", "c"],
        ["b-man228", "R3", "", "EVO", "50:44.063", "+43.963", "+20.344", "1:58.661", "c"],
        ["MAD_MITCH_76", "MT", "", "WRX", "50:51.903", "+51.803", "+7.840", "1:58.302", "c"]
      ]
    },
    {
      no: 10, track: "Yas Marina Circuit", short: "Yas Marina",
      entries: 12, starters: 12, leadLap: 10,
      rows: [
        ["S7R_Ando787","RR","","WRX","49:01.285","Winner","","2:05.973","c"],
        ["Colin_t24","RR","","WRX","49:06.062","+4.777","+4.777","2:06.268","c"],
        ["iphonedoc","RR","","EVO","49:40.847","+39.562","+34.785","2:07.685","c"],
        ["b-man228","R3","","EVO","49:48.769","+47.484","+7.922","2:07.360","c"],
        ["MAD_MITCH_76","MT","","WRX","49:49.191","+47.906","+0.422","2:07.615","c"],
        ["Pjmack75","RR","","WRX","49:51.578","+50.293","+2.387","2:07.464","c"],
        ["Tim_turtle_79","MT","","WRX","49:52.578","+51.293","+1.000","2:07.660","c"],
        ["MasoMarvel87","RR","","WRX","49:52.967","+51.682","+0.389","2:07.454","c"],
        ["Trickybrewer","R3","","EVO","50:01.962","+1:00.677","+8.995","2:08.481","c"],
        ["BigBruceTheShark","MT","","WRX","50:02.342","+1:01.057","+0.380","2:07.647","c"],
        ["Kezaudio","RR","","EVO","1 Lap","+1 Lap","","2:09.507","l"],
        ["Tankneo-1","R3","","WRX","RGQ","RGQ","","2:08.301","o"]
      ]
    }
  ],
  // Standings after Round 10, worked out from the round results with the club's rules (no club standings image).
  // [pos, driver, team, car, [R1..R10], total, drop, gap, points, starts, wins, podiums]
  // Round cell codes: "43p2" = 43 pts, 2nd in that round; "33d" = dropped; "*" suffix = DC; "DNS"; "RGQ"; "–" = did not enter
  standingsAfter: 10,
  standings: [
    ["1","iphonedoc","RR","EVO",["34","41p3","32d","41p3","33*","43p2","41p3","37","45p1","41p3"],388,-32,"Leader",356,10,1,6],
    ["2","b-man228","R3","EVO",["41p3","39","40","34d","40","38","35","45p1","34","40"],386,-34,"-4",352,10,1,2],
    ["3","Pjmack75","RR","WRX",["38","37","38","36d","37","39","39","41p3","43p2","38"],386,-36,"-6",350,10,0,2],
    ["4","MasoMarvel87","RR","WRX",["33d*","43p2","37","38","41p3","36","37","39","35","36"],375,-33,"-14",342,10,0,2],
    ["5","Trickybrewer","R3","EVO",["45p1","36","33d","37","35","37","36","43p2","36","35"],373,-33,"-16",340,10,1,2],
    ["6","Tim_turtle_79","MT","WRX",["35","34d","39","35","38","34","43p2","40","39","37"],374,-34,"-16",340,10,0,1],
    ["7","MAD_MITCH_76","MT","WRX",["40","35","36","39","39","33d","38","36","33","39"],368,-33,"-21",335,10,0,0],
    ["8","Kezaudio","RR","EVO",["43p2","40","34","–","–","41p3","34","38","41p3","33"],304,0,"-52",304,8,0,3],
    ["9","Colin_t24","RR","WRX",["–","32","DNS","45p1","45p1","40","45p1","–","38","43p2"],288,0,"-68",288,7,3,4],
    ["10","S7R_Ando787","RR","WRX",["–","45p1","45p1","43p2","43p2","45p1","DNS","–","–","45p1"],266,0,"-90",266,6,4,6],
    ["11","Tankneo-1","R3","WRX",["36","38","43p2","40","36","RGQ","–","–","37","RGQ"],230,0,"-126",230,8,0,1],
    ["12","MalevolentOne666","MT","WRX",["37","33","35","DNS","34*","DNS","–","–","–","–"],139,0,"-217",139,4,0,0],
    ["13","BigBruceTheShark","MT","WRX",["–","DNS","41p3","–","–","–","–","–","40","34"],115,0,"-241",115,3,0,1],
    ["14","Bluebloss","PV","WRX",["39","–","–","–","–","35","40","–","–","–"],114,0,"-242",114,3,0,0],
    ["15","ricreene","R3","EVO",["–","–","31","–","–","–","–","–","–","–"],31,0,"-325",31,1,0,0]
  ]
};
