// IOFF Official Online Football Rules & Regulations — Version 1.0 (Proposed Official Rulebook)
// block types: list | cards | extra (named interactive component)
export const RULES_VERSION = "Version 1.0 – Proposed Official Rulebook";

export const SECTIONS = [
  { n: 1, title: "Introduction", icon: "🌍", blocks: [{ type: "list", items: [
    "International Online Football Federation (IOFF) is an online football federation where members and clubs participate in digital football matches using numerical combinations.",
    "Matches are conducted between two clubs, following a football-inspired competitive system.",
    "The game is based on two main actions: Striking (Attack) and Blocking (Defence).",
    "Every match is conducted under the supervision of an authorised referee.",
    "All official matches will be organised in designated Stadium Group Chats.",
    "Registered IOFF members can participate according to the applicable competition rules.",
    "Match schedules, number of sets and tournament regulations will be announced by the IOFF administration.",
  ] }] },

  { n: 2, title: "Basic Game Concept", icon: "⚽", blocks: [{ type: "list", items: [
    "Every match is played between two clubs.",
    "Each club can have a maximum registered squad of 10 players.",
    "Every match consists of a predetermined number of sets.",
    "Each set involves one player from each participating club.",
    "Every player must perform both Strike and Block responsibilities within their assigned set.",
    "A player can participate in only ONE set per match.",
    "The team with the highest number of goals at the end of the match wins.",
  ] }] },

  { n: 3, title: "Club Squad Size and Player Registration", icon: "📝", blocks: [{ type: "list", items: [
    "Every IOFF club can register a maximum of 10 players in its official squad.",
    "The 10-player limit applies to the club's total registered squad, not to individual matches.",
    "No club can register more than 10 players.",
    "Only officially registered players are eligible to participate in club matches.",
    "Clubs must maintain their official player registration records.",
    "Any addition, removal or replacement of registered players must follow IOFF administration rules.",
    "A player cannot represent two different clubs in the same competition unless specifically permitted by the administration.",
  ] }] },

  { n: 4, title: "Set System and Player Participation", icon: "🔢", blocks: [
    { type: "list", items: [
      "Every match will consist of a predetermined number of sets.",
      "The number of sets will be decided by the IOFF administration before each match.",
      "A maximum of 8 sets is permitted per match under the current system.",
      "Available set configurations are:",
    ] },
    { type: "extra", name: "sets" },
    { type: "list", items: [
      "Each set requires one participating player from each club.",
      "A player can participate in only ONE set during a match.",
      "Every player assigned to a set must perform both Strike and Block.",
      "A player cannot Strike in one set and Block in another set.",
      "A player cannot participate in multiple sets in the same match.",
      "Clubs can use their registered squad players according to the announced number of sets.",
      "The same player cannot be assigned to multiple sets during one match.",
    ] },
  ] },

  { n: 5, title: "Six-Digit Combination Rules", icon: "🔐", blocks: [
    { type: "text", text: "Both Strikers and Blockers must follow identical numerical combination rules." },
    { type: "list", items: [
      "Every submission must contain exactly six digits.",
      "Only digits from 1 to 9 are permitted.",
      "The digit 0 is strictly prohibited.",
      "Only one digit can be repeated in a combination.",
      "The repeated digit cannot appear in consecutive positions.",
      "Every valid combination must contain at least five unique digits.",
    ] },
    { type: "extra", name: "combo" },
  ] },

  { n: 6, title: "Striking System – Referee's Inbox", icon: "🎯", blocks: [{ type: "list", items: [
    "All Strike submissions must be sent privately to the official referee's inbox.",
    "Strikers must never post their attacking combinations in the Stadium Group Chat.",
    "Only the nominated player for that set can submit the Strike.",
    "The referee must keep the Strike submission confidential until the corresponding Block submission is locked.",
    "The referee must record the exact combination and submission time.",
    "Once submitted and locked, the combination cannot be edited or changed.",
    "Any Strike submitted through the wrong channel will be considered invalid.",
  ] }] },

  { n: 7, title: "Blocking System – Stadium Group Chat", icon: "🛡️", blocks: [{ type: "list", items: [
    "All Block submissions must be posted in the official Stadium Group Chat.",
    "Only the nominated player for that set can submit the Block.",
    "Blocking combinations must be publicly posted in the designated match discussion.",
    "The Blocker must not have access to the Striker's private combination.",
    "Once submitted and locked, the Block combination cannot be edited or deleted.",
    "Any Block submitted through the wrong channel will be considered invalid.",
  ] }] },

  { n: 8, title: "Strike and Block Responsibilities", icon: "⚔️", blocks: [{ type: "list", items: [
    "Every player must perform both Strike and Block responsibilities in their assigned set.",
    "The same player must complete both actions within their assigned set.",
    "A player cannot Strike in one set and Block in another set.",
    "Each set must have one nominated player from each club.",
    "Both clubs must complete the corresponding Strike and Block submissions before the set result is finalised.",
  ] }] },

  { n: 9, title: "Secret Target System", icon: "🕵️", blocks: [{ type: "list", items: [
    "The referee generates a secret six-digit target for every set.",
    "The target must follow the official six-digit combination rules.",
    "Every set must have a new secret target.",
    "Previous targets cannot be reused during the same match.",
    "The referee must not reveal the target before both submissions are locked.",
    "The referee must maintain a record of every secret target.",
    "The target must be revealed after the corresponding Strike and Block submissions are completed.",
    "The referee cannot change the target after submissions have started.",
  ] }] },

  { n: 10, title: "Official Goal-Scoring System", icon: "🥅", blocks: [
    { type: "list", items: [
      "Every correctly matched digit in its exact position represents ONE GOAL.",
      "A digit in the wrong position earns zero goals.",
      "An incorrect digit earns zero goals.",
      "Every submission can produce between 0 and 6 matches.",
      "The maximum possible goals from one Strike before defensive blocking is 6.",
    ] },
    { type: "extra", name: "goalDemo" },
  ] },

  { n: 11, title: "Defensive Blocking and Final Goal Calculation", icon: "🧮", blocks: [
    { type: "text", text: "The proposed scoring formula is:" },
    { type: "extra", name: "formula" },
    { type: "text", text: "IMPORTANT:", strong: true },
    { type: "list", items: [
      "Blocker matches represent defensive saves.",
      "Defensive saves do not count as goals for the defending club.",
      "The final number of goals for a set cannot be negative.",
      "The referee must publish the final result after checking both submissions.",
    ] },
  ] },

  { n: 12, title: "Match Procedure", icon: "📋", blocks: [{ type: "list", ordered: true, items: [
    "The referee announces the match.",
    "Both clubs confirm their participating players from their registered squads.",
    "The administration confirms the number of sets.",
    "Both clubs submit their set-wise player lists.",
    "The referee confirms the nominated players for every set.",
    "The referee generates the secret target for the first set.",
    "The nominated Striker submits the six-digit combination privately to the referee's inbox.",
    "The nominated Blocker submits the six-digit combination in the Stadium Group Chat.",
    "The referee verifies both combinations.",
    "The referee calculates the final goals.",
    "The referee reveals the secret target and announces the set result.",
    "The same procedure continues for the remaining sets.",
    "The referee calculates the overall match score.",
    "The final result is officially announced.",
  ] }] },

  { n: 13, title: "Submission Time Limits", icon: "⏱️", blocks: [{ type: "list", items: [
    "The referee must announce the submission deadline before the match begins.",
    "The same deadline rules must apply fairly to both clubs.",
    "Late Strike submissions will be considered forfeited.",
    "Late Block submissions will be considered forfeited.",
    "If the Striker fails to submit within the deadline, the Strike is forfeited and the set produces zero attacking goals.",
    "If the Blocker fails to submit within the deadline, the Block is forfeited and the Striker's matching goals stand.",
    "The referee must record late submissions.",
    "Administrators may approve deadline extensions in exceptional technical circumstances.",
  ] }] },

  { n: 14, title: "Invalid Combinations", icon: "🚫", blocks: [{ type: "list", items: [
    "Every combination must follow the official numerical rules.",
    "Invalid combinations cannot be accepted.",
    "Players may correct an invalid submission before the deadline, provided it has not been locked.",
    "Once a valid submission is locked, no changes are allowed.",
    "If a player fails to submit a valid combination before the deadline, the attempt is forfeited.",
    "Repeated violations may result in disciplinary action.",
  ] }] },

  { n: 15, title: "Player Replacement Rules", icon: "🔄", blocks: [{ type: "list", items: [
    "A player can only be replaced before their assigned set begins.",
    "Any replacement must come from the club's registered 10-player squad.",
    "The replacement must be approved by the referee.",
    "Once a player's set begins, replacement is not allowed except under exceptional circumstances approved by the administration.",
    "A player who has already completed a set cannot participate in another set during the same match.",
  ] }] },

  { n: 16, title: "Yellow Card and Red Card System", icon: "🟨", blocks: [{ type: "cards", cards: [
    { tone: "yellow", title: "Yellow Card – Official Warning", lead: "A Yellow Card may be issued for:", items: [
      "First violation of match rules.",
      "Improper submission procedures.",
      "Unnecessary interference with match proceedings.",
      "Disrespectful behaviour towards the referee or opponents.",
      "Deliberate delays or unsporting conduct.",
    ] },
    { tone: "red", title: "Red Card – Match Suspension", lead: "A Red Card may be issued for:", items: [
      "Repeated violations after receiving a Yellow Card.",
      "Deliberate manipulation of match submissions.",
      "Repeatedly disobeying referee instructions.",
      "Serious misconduct or unsporting behaviour.",
    ], subTitle: "Red Card Consequences:", subItems: [
      "The player will be suspended for the next official match.",
      "The suspended player cannot participate until the suspension is completed.",
      "Serious offences may result in additional administrative action.",
      "A Red Card issued to one player does not automatically suspend the entire club.",
    ] },
  ] }] },

  { n: 17, title: "Penalty Shootout", icon: "🥅", blocks: [
    { type: "text", text: "If both clubs finish with equal goals:" },
    { type: "list", items: [
      "Each club receives three additional attacking attempts.",
      "Each club receives three corresponding defensive opportunities.",
      "The same secret target and numerical rules apply.",
      "The club scoring more goals after the three attempts wins.",
      "If the scores remain tied, sudden death begins.",
      "Each club receives one attacking and one corresponding defensive opportunity per round.",
      "The first club to establish a lead after both clubs complete an equal number of attempts wins.",
    ] },
  ] },

  { n: 18, title: "Match Results and Official Records", icon: "🗂️", blocks: [
    { type: "text", text: "The referee must maintain the following records:" },
    { type: "list", grid: true, items: [
      "Participating club names.", "Match date.", "Participating player names.", "Official registered squad details.",
      "Number of sets.", "Secret targets.", "Strike submissions.", "Block submissions.", "Striker matches.", "Blocker matches.",
      "Final goals for each set.", "Total goals for each club.", "Yellow Cards and Red Cards.", "Final match result.", "Match winner.",
    ] },
  ] },

  { n: 19, title: "Tournament Points System", icon: "🏆", blocks: [
    { type: "text", text: "The recommended league points system:" },
    { type: "extra", name: "points" },
    { type: "text", text: "LEAGUE STANDINGS TIE-BREAKERS:", strong: true },
    { type: "list", ordered: true, items: ["Total points.", "Goal difference.", "Total goals scored.", "Head-to-head result.", "Playoff match, if required."] },
  ] },

  { n: 20, title: "Individual Player Awards", icon: "🥇", blocks: [
    { type: "text", text: "IOFF may introduce the following awards:" },
    { type: "list", grid: true, split: true, items: [
      "Golden Boot – Highest goalscorer.",
      "Golden Glove – Best defensive performance.",
      "Best Striker – Best attacking performance.",
      "Best Blocker – Best defensive performance.",
      "Player of the Match – Best overall performance.",
      "Player of the Tournament – Best overall tournament performance.",
      "Fair Play Award – Best discipline and sportsmanship.",
      "Emerging Player – Best emerging talent.",
    ] },
  ] },

  { n: 21, title: "Referee Responsibilities", icon: "🧑‍⚖️", blocks: [{ type: "list", items: [
    "Conduct matches fairly and impartially.",
    "Verify all Strike and Block submissions.",
    "Generate and maintain secret targets.",
    "Maintain submission timestamps.",
    "Ensure both submissions are locked before revealing the target.",
    "Calculate official goals.",
    "Announce set results.",
    "Maintain match statistics.",
    "Issue disciplinary cards when required.",
    "Report disputes and suspicious activities to the administration.",
  ] }] },

  { n: 22, title: "IOFF Administration Authority", icon: "🏛️", blocks: [{ type: "list", items: [
    "The IOFF administration has final authority over official competitions.",
    "Administrators will announce fixtures, match schedules and set configurations.",
    "Administrators may appoint or replace referees.",
    "Administrators may investigate suspected cheating or manipulation.",
    "Administrators may postpone, suspend or cancel matches when necessary.",
    "Administrators may introduce additional competition-specific regulations.",
    "Any future changes to official rules must be communicated to participating clubs before implementation.",
  ] }] },

  { n: 23, title: "General Fair Play Rules", icon: "🤝", blocks: [{ type: "list", items: [
    "Respect all players, clubs, referees and administrators.",
    "No manipulation of submissions or match results.",
    "No sharing of secret targets before official disclosure.",
    "No unauthorised access to another player's submissions.",
    "No editing or deleting locked combinations.",
    "No unnecessary interference in the Stadium Group Chat.",
    "Follow all referee instructions.",
    "Maintain sportsmanship throughout the competition.",
  ] }] },
];

export const PRINCIPLES = [
  "Two Clubs.",
  "Maximum 10 Registered Players Per Club.",
  "Maximum 8 Sets Per Match.",
  "One Player Per Set.",
  "One Player Performs Both Strike and Block.",
  "Strike: Referee's Inbox.",
  "Block: Stadium Group Chat.",
  "Six-Digit Numerical Combinations.",
  "One Correctly Matched Position = One Goal.",
  "Blocker Matches Reduce the Striker's Goals.",
  "Referee-Verified Results.",
];

export const TAGLINES = [
  "BRINGING FOOTBALL TO EVERYONE THROUGH NUMBERS, STRATEGY, TEAMWORK AND COMPETITION.",
  "ONE GAME. TWO CLUBS. SIX DIGITS. EVERY GOAL COUNTS.",
];

export const VALID_EXAMPLES = [
  ["369874", "All digits are different."],
  ["784929", "One non-consecutive repetition."],
  ["121345", "One non-consecutive repetition."],
  ["123451", "One non-consecutive repetition."],
  ["123457", "All digits are different."],
];
export const INVALID_EXAMPLES = [
  ["684029", "Contains digit 0."],
  ["695488", "Contains consecutive repeated digits."],
  ["112345", "Contains consecutive repeated digits."],
  ["1234567", "Contains seven digits."],
  ["12345", "Contains only five digits."],
];

// Returns null when valid, otherwise the reason it is invalid.
export function checkCombination(s) {
  if (!s) return "Type six digits to test.";
  if (/\D/.test(s)) return "Only digits are allowed.";
  if (s.includes("0")) return "Contains digit 0.";
  if (s.length > 6) return `Contains ${s.length} digits — exactly six are required.`;
  if (s.length < 6) return `Contains only ${s.length} digit${s.length === 1 ? "" : "s"} — exactly six are required.`;
  for (let i = 1; i < s.length; i++) if (s[i] === s[i - 1]) return "Contains consecutive repeated digits.";
  const counts = {};
  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;
  if (Object.values(counts).some((c) => c > 2) || Object.values(counts).filter((c) => c > 1).length > 1) return "Only one digit can be repeated.";
  if (Object.keys(counts).length < 5) return "Must contain at least five unique digits.";
  return null;
}
