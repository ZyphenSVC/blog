export type Competition = {
  name: string;
  year: number;
  placement: number | "Semifinalist";
  fieldSize?: number;
  featured?: boolean;
  team?: string;
  region?: string;
  regionalPlacement?: number;
  detail?: string;
  category: "CTF" | "CyberPatriot" | "Scholarship" | "FBLA" | "Mathematics";
  source: "archive" | "cv" | "ctftime";
};

export const ctftimeTeams = {
  "Egg Heads": "https://ctftime.org/team/78500/",
  ducks0ci3ty: "https://ctftime.org/team/114402",
  "The Teamless": "https://ctftime.org/team/157035",
  "The Hack Pack": "https://ctftime.org/team/315917",
};

// CTFtime field sizes use the last published place, since ranks can have gaps.
// Source: https://ctftime.org/api/v1/results/{year}/
function teamResults(
  team: keyof typeof ctftimeTeams,
  year: number,
  results: [name: string, placement: number, fieldSize: number][],
): Competition[] {
  return results.map(([name, placement, fieldSize]) => ({
    name, year, placement, fieldSize, team, category: "CTF", source: "ctftime",
  }));
}

// Archive: src/pages/index.js at 960835faffd09e5ff786ae96a6295df232b8f2b4.
// CV: public/media/cv.pdf, September 2026, pp. 3–4.
// The newer CV takes precedence for picoCTF 2022 (22nd vs. 27th),
// NCL Spring 2021 Team (22nd vs. 26th), and TJCTF 2019's solo attribution.
// Unknown field sizes in the archive are intentionally omitted.
export const competitions: Competition[] = [
  {
    "name": "PicoCTF 2019",
    "year": 2019,
    "placement": 33,
    "team": "Egg Heads (Solo)",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 60595
  },
  {
    "name": "NGA CTF 2019",
    "year": 2019,
    "placement": 35,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "archive"
  },
  {
    "name": "ångstromCTF 2019",
    "year": 2019,
    "placement": 71,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1570
  },
  {
    "name": "TJCTF 2019",
    "year": 2019,
    "placement": 65,
    "team": "Egg Heads (Solo)",
    "category": "CTF",
    "source": "cv",
    "fieldSize": 483
  },
  {
    "name": "NeverLAN CTF 2020",
    "year": 2020,
    "placement": 114,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1158
  },
  {
    "name": "TJCTF 2020",
    "year": 2020,
    "placement": 298,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1205
  },
  {
    "name": "Newark Academy CTF 2020",
    "year": 2020,
    "placement": 76,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 968
  },
  {
    "name": "NCL Fall 2020 Preseason",
    "year": 2020,
    "placement": 41,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 6072
  },
  {
    "name": "NCL Fall 2020 Individual Game",
    "year": 2020,
    "placement": 38,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 6013
  },
  {
    "name": "NCL Fall 2020 Team Game",
    "year": 2020,
    "placement": 27,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 957
  },
  {
    "name": "X-MAS CTF 2020",
    "year": 2020,
    "placement": 9,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1064
  },
  {
    "name": "KSU ISA CTF 2020",
    "year": 2020,
    "placement": 3,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 12
  },
  {
    // The 2020 edition ran in January 2021 (https://ctftime.org/event/1050).
    "name": "justCTF [*] 2020",
    "year": 2021,
    "placement": 189,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 804
  },
  {
    "name": "DiceCTF 2021",
    "year": 2021,
    "placement": 282,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1059
  },
  {
    "name": "NGA CTF 2021",
    "year": 2021,
    "placement": 17,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive"
  },
  {
    "name": "NCL Spring 2021 Preseason",
    "year": 2021,
    "placement": 93,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 5794
  },
  {
    "name": "NCL Spring 2021 Individual Game",
    "year": 2021,
    "placement": 29,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 4180
  },
  {
    "name": "NCL Spring 2021 Team Game",
    "year": 2021,
    "placement": 22,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "cv",
    "fieldSize": 922
  },
  {
    "name": "National Cyber Scholarship Competition 2021",
    "year": 2021,
    "placement": 51,
    "team": "sriadityavedantam",
    "category": "Scholarship",
    "source": "archive",
    "fieldSize": 3277,
    "detail": "National Cyber Scholar · 2nd in Georgia · $3,000 scholarship"
  },
  {
    "name": "HackTheBox Cyber Apocalypse 2021",
    "year": 2021,
    "placement": 140,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 4740
  },
  {
    "name": "CSAW '21 Qualifiers",
    "year": 2021,
    "placement": 140,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1216
  },
  {
    "name": "H@cktivityCon 2021 CTF",
    "year": 2021,
    "placement": 37,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1721
  },
  {
    "name": "DownUnderCTF 2021",
    "year": 2021,
    "placement": 206,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 1594
  },
  {
    "name": "TamilCTF 2021",
    "year": 2021,
    "placement": 16,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 333
  },
  {
    "name": "DeconstruCT.F 2021",
    "year": 2021,
    "placement": 4,
    "team": "ducks0ci3ty",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 300
  },
  {
    "name": "pbctf 2021",
    "year": 2021,
    "placement": 44,
    "team": "The Teamless",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 210
  },
  {
    "name": "NCL Fall 2021 Preseason",
    "year": 2021,
    "placement": 56,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 6455
  },
  {
    "name": "NCL Fall 2021 Individual",
    "year": 2021,
    "placement": 48,
    "team": "sriadityavedantam",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 6481
  },
  {
    "name": "NCL Fall 2021 Team",
    "year": 2021,
    "placement": 35,
    "team": "Egg Heads",
    "category": "CTF",
    "source": "archive",
    "fieldSize": 3917
  },
  {
    "name": "UTCTF 2022",
    "year": 2022,
    "placement": 17,
    "team": "The Teamless",
    "category": "CTF",
    "source": "ctftime",
    "fieldSize": 560
  },
  {
    "name": "picoCTF 2022",
    "year": 2022,
    "placement": 22,
    "team": "The Teamless A",
    "category": "CTF",
    "source": "cv",
    "fieldSize": 7794
  },
  // Registration counts stay separate from the scored field used for percentiles.
  // https://retro.uscyberpatriot.org/Pages/Competition/Season%20History/CyberPatriot-X.aspx
  // X and XI use division totals. XII–XIV count Georgia rows in the Open Division.
  {
    "name": "CyberPatriot X",
    "featured": true,
    "year": 2018,
    "placement": "Semifinalist",
    "region": "",
    "detail": "Top 100 nationally · 1,110 Middle School teams registered",
    "category": "CyberPatriot",
    "source": "cv"
  },
  {
    "name": "CyberPatriot XI",
    "featured": true,
    "year": 2019,
    "placement": "Semifinalist",
    "region": "",
    "detail": "Gold tier · Top 100 nationally · 3,293 Open Division teams registered",
    "category": "CyberPatriot",
    "source": "cv"
  },
  {
    "name": "CyberPatriot XII",
    "year": 2020,
    "placement": 1,
    "region": "Georgia",
    "detail": "Platinum tier · Semifinalist · Top 30 nationally · 90 Open Division teams registered in Georgia",
    "category": "CyberPatriot",
    "source": "cv"
  },
  {
    "name": "CyberPatriot XIII",
    "year": 2021,
    "placement": 1,
    "region": "Georgia",
    "detail": "Platinum tier · Round 3 · Top 30 nationally · 70 Open Division teams registered in Georgia",
    "category": "CyberPatriot",
    "source": "cv"
  },
  {
    "name": "CyberPatriot XIV",
    "year": 2022,
    "placement": 1,
    "region": "Georgia",
    "detail": "Platinum tier · Semifinalist · Top 30 nationally · 73 Open Division teams registered in Georgia",
    "category": "CyberPatriot",
    "source": "cv"
  },
  // The national role-play guidelines specify 15 qualifying entries each year.
  // The total field for the preliminary objective test is unknown.
  {
    "name": "FBLA National Leadership Conference",
    "year": 2021,
    "featured": true,
    "placement": 7,
    "detail": "Management Information Systems · National finalist · Top 15 qualify by test score",
    "category": "FBLA",
    "source": "cv"
  },
  {
    "name": "FBLA National Leadership Conference",
    "year": 2022,
    "featured": true,
    "placement": 8,
    "detail": "Management Information Systems · National finalist · Top 15 qualify by test score",
    "category": "FBLA",
    "source": "cv"
  },
  {
    "name": "Kossack Exam",
    "year": 2023,
    "placement": 3,
    "fieldSize": 50,
    "detail": "University of Georgia",
    "category": "Mathematics",
    "source": "cv"
  },

  ...teamResults("Egg Heads", 2019, [
    ["HSCTF 6", 1051, 1135],
    ["TUCTF 2019", 327, 1005],
    ["CTFZone 2019 Quals", 367, 492],
  ]),
  ...teamResults("Egg Heads", 2020, [
    ["HSCTF 7", 822, 1466],
    ["pbctf 2020", 236, 457],
    ["Brixel CTF winter edition", 141, 824],
  ]),
  ...teamResults("Egg Heads", 2021, [
    ["ångstromCTF 2021", 888, 1245],
    ["Pwn2Win CTF 2021", 495, 720],
    ["HSCTF 8", 140, 1164],
    ["WeCTF 2021", 459, 574],
    ["ImaginaryCTF 2021", 922, 1018],
  ]),
  ...teamResults("Egg Heads", 2022, [
    ["TJCTF 2022", 250, 768],
    ["ASIS CTF Finals 2022", 251, 357],
  ]),
  ...teamResults("Egg Heads", 2023, [
    ["TetCTF 2023", 335, 601],
    ["DEF CON CTF Qualifier 2023", 113, 535],
  ]),
  ...teamResults("ducks0ci3ty", 2020, [
    ["TAMUctf 2020", 126, 661],
    ["VolgaCTF 2020 Qualifier", 256, 504],
    ["X-MAS GTF 2020", 90, 345],
    ["AUCTF 2020", 73, 1184],
    ["Midnight Sun CTF 2020 Quals", 312, 527],
    ["TG:HACK 2020", 120, 1076],
    ["HackPack CTF 2020", 99, 418],
    ["WPICTF 2020", 158, 905],
    ["Houseplant CTF 2020", 1147, 1419],
    ["De1CTF 2020", 749, 755],
    ["WeCTF 2020", 68, 257],
    ["Zh3r0 CTF", 149, 810],
    ["redpwnCTF 2020", 526, 1494],
    ["CCTF 2020", 111, 593],
    ["3kCTF-2020", 120, 491],
    ["HacktivityCon CTF", 162, 1974],
    ["WMCTF 2020", 197, 439],
    ["Crypto CTF 2020", 329, 552],
    ["Google Capture The Flag 2020", 591, 625],
    ["TokyoWesterns CTF 6th 2020", 187, 648],
    ["BalCCon2k20 CTF", 163, 193],
    ["RuCTFE 2020", 92, 126],
  ]),
  ...teamResults("ducks0ci3ty", 2021, [
    ["TetCTF 2021", 175, 519],
    ["Cyber Grabs CTF 0x02", 198, 224],
    ["Tenable CTF 2021", 359, 1762],
    ["Union CTF 2021", 345, 466],
    ["corCTF 2021", 70, 904],
    ["GrabCON CTF 2021", 248, 612],
    ["COMPFEST CTF 2021", 198, 232],
    ["TSG CTF 2021", 277, 775],
    ["Digital Overdose 2021 Autumn CTF", 28, 511],
    ["DEADFACE CTF", 42, 1195],
    ["Jornadas 2021", 9, 412],
    ["ASIS CTF Quals 2021", 96, 741],
    ["BuckeyeCTF 2021", 108, 505],
    ["Killer Queen CTF 2021", 92, 251],
    ["Hack.lu CTF 2021", 162, 174],
    ["UUTCTF 2021", 14, 179],
    ["DUNGEON - BSides Ahmedabad CTF 2021", 146, 314],
    ["N1CTF 2021", 352, 601],
  ]),
  ...teamResults("ducks0ci3ty", 2022, [
    ["MHSCTF 2022", 113, 739],
    ["FooBar CTF 2022", 65, 372],
    ["1337UP LIVE CTF", 13, 630],
    ["Space Heroes 2022", 56, 778],
    ["nullcon HackIM 2022", 131, 368],
    ["NahamCon CTF 2022", 124, 3272],
    ["ångstromCTF 2022", 189, 1180],
    ["Cyber Apocalypse CTF 2022: Intergalactic Chase", 266, 3697],
    ["Hack-A-Sat 3 Qualifiers", 229, 472],
    ["Tenable CTF 2022", 1285, 1356],
    ["Google Capture The Flag 2022", 371, 382],
    ["DiceCTF @ HOPE 2022", 259, 410],
    ["NahamCon EU 2022 CTF", 135, 1024],
  ]),
  ...teamResults("The Teamless", 2021, [
    ["redpwnCTF 2021", 22, 1418],
    ["Google Capture The Flag 2021", 74, 379],
    ["Crypto CTF 2021", 42, 443],
    ["UIUCTF 2021", 12, 658],
    ["RaRCTF 2021", 18, 845],
    ["InCTF 2021", 35, 604],
    ["Hacker's Playground 2021", 269, 737],
    ["ALLES! CTF 2021", 84, 523],
    ["idekCTF 2021", 24, 235],
    ["WORMCON 0x01", 15, 157],
    ["K3RN3LCTF", 2, 501],
  ]),
  ...teamResults("The Teamless", 2022, [
    ["UMassCTF 2022", 20, 314],
    ["HeroCTF v4", 49, 632],
    ["justCTF 2022", 299, 333],
    ["UIUCTF 2022", 35, 395],
    ["DiceCTF 2022", 23, 1127],
    ["SEETF 2022", 8, 740],
  ]),
  ...teamResults("The Teamless", 2023, [
    ["DownUnderCTF 2023", 1133, 1424],
    ["PatriotCTF 2023", 691, 987],
    ["CSAW CTF Qualification Round 2023", 1080, 1098],
    ["Pointer Overflow CTF - 2023", 66, 312],
  ]),
  // Include The Hack Pack from 2026 onward.
  ...teamResults("The Hack Pack", 2026, [
    ["0xFUN CTF 2026", 771, 1352],
    ["PwnSec CTF 2026", 29, 521],
    ["NullOrigin CTF Qualifiers", 828, 1000],
    ["CSAW CTF Qualification Round 2026", 5, 505],
    ["FAUST CTF 2026", 30, 223],
    ["DEADFACE CTF 2026", 490, 990],
    ["h4ckc0n 2026", 536, 627],
    ["TUCTF 2026", 353, 756],
  ]),
  // https://ctftime.org/event/3410/ lists the overall standings under TheHackPack.
  {
    name: "CSAW CTF Final Round 2026",
    year: 2026,
    team: "The Hack Pack",
    region: "North America",
    regionalPlacement: 9,
    placement: 17,
    fieldSize: 46,
    featured: true,
    category: "CTF",
    source: "ctftime",
  },
];
