// "Check yourself" questions at the end of each lesson.
// [question, [answers], index of the right one, why]
const QUIZ = {
  goal: [
    ['What is a complete hand?', ['4 sets and 1 pair', '7 pairs', '5 sets'], 0, 'Four sets of three, plus one pair, is 14 tiles.'],
    ['How many people play?', ['2', '3', '4'], 2, 'Four players, one on each side of the table. Each plays for themselves.'],
    ['Who wins the hand?', ['The player with the most tiles', 'The first player with a complete hand', 'The player who throws the last tile'], 1, 'The first complete hand ends the round for everybody.'],
  ],
  tiles: [
    ['How many copies of the 5 of dots are there?', ['1', '2', '4'], 2, 'There are four of every tile, except the flowers and seasons.'],
    ['One bamboo tile has a picture of a bird. Which one?', ['The 1', 'The 5', 'The 9'], 0, 'The bird is the 1 of bamboo.'],
    ['Which of these has no number?', ['Dots', 'Dragons', 'Characters'], 1, 'Winds and dragons are “honor” tiles. They have no number.'],
  ],
  sets: [
    ['Is 8-9-1 of bamboo a chow?', ['Yes', 'No'], 1, 'Numbers do not go round. After 9 there is nothing.'],
    ['Is East-South-West a chow?', ['Yes', 'No'], 1, 'Winds have no numbers, so they only make pungs, kongs and pairs.'],
    ['You have four red dragons and declare a kong. How many sets is that?', ['One', 'Two', 'One set and a pair'], 0, 'A kong counts as one set. That is why you draw one extra tile after it.'],
  ],
  table: [
    ['Who begins the hand?', ['East', 'North', 'The youngest player'], 0, 'East is the dealer and always begins.'],
    ['How many tiles does East start with?', ['13', '14', '16'], 1, 'East has 14 and throws one at once. Everybody else has 13.'],
    ['In which direction do turns go?', ['To the player on your right', 'To the player on your left'], 0, 'Turns go counterclockwise: after you comes the player on your right.'],
  ],
  turn: [
    ['What do you do in a normal turn?', ['Throw, then draw', 'Draw one tile, then throw one', 'Draw two tiles'], 1, 'Draw one, throw one. After each turn you hold 13 tiles again.'],
    ['Where do thrown tiles go?', ['Back into the wall', 'Face up on the table', 'To the next player'], 1, 'Everybody can see them. That is important information.'],
    ['How many tiles do you hold while you wait for your turn?', ['12', '13', '14'], 1, 'Thirteen, counting your open sets. (A kong adds one extra.)'],
  ],
  claims: [
    ['From whom may you take a tile for a chow?', ['Anybody', 'Only the player on your left', 'Only the player on your right'], 1, 'The player on your left plays just before you. The one exception: any player’s tile may complete your winning hand.'],
    ['One player calls pung, another calls chow, for the same tile. Who gets it?', ['The chow', 'The pung', 'The first to speak'], 1, 'Win beats pung and kong. Pung and kong beat chow.'],
    ['After you take a tile for a pung, what do you do next?', ['Draw a tile', 'Throw a tile', 'Wait'], 1, 'You took a tile already, so you do not draw. You throw one, and the player on your right goes next.'],
  ],
  winning: [
    ['You are missing one tile for a chow. The player across from you throws it, and it completes your whole hand. May you take it?', ['Yes', 'No'], 0, 'To win, you may take the tile from anybody, even for a chow.'],
    ['How many tiles are in a winning hand without kongs?', ['13', '14', '15'], 1, 'Four sets of 3 plus a pair of 2 is 14.'],
    ['What is “self-draw”?', ['Winning with a tile you drew yourself', 'Drawing two tiles', 'Taking back your own tile'], 0, 'Self-draw is worth 1 extra faan, and all three players pay you.'],
  ],
  faan: [
    ['You win with all pungs (3) including a red dragon pung (1). How many faan?', ['3', '4', '7'], 1, 'Faan add up: 3 + 1 = 4.'],
    ['Your hand has only characters, no honors. How many faan is that?', ['3', '7', '10'], 1, 'Full one suit is 7. With honors mixed in, it would be 3.'],
    ['You are West, the round is East. You have a pung of North. What is it worth?', ['0', '1', '2'], 0, 'Only your own wind or the round’s wind scores. North is neither.'],
  ],
  points: [
    ['You throw a tile and Jun wins with 3 faan. Who pays?', ['You, 8 points', 'Everybody, 8 points', 'Nobody'], 0, 'In this system the player who throws the winning tile pays everything.'],
    ['You win 3 faan by self-draw. (That already includes the self-draw faan.) What do you collect?', ['8', '12', '24'], 1, 'Each of the other three pays half of 8: 4 + 4 + 4 = 12.'],
    ['Which costs you more?', ['Throwing the winning tile for a 3-faan hand', 'Throwing it for a 7-faan hand'], 1, '3 faan costs 8 points. 7 faan costs 48.'],
  ],
  waits: [
    ['You wait with 4-5 of dots. Which tiles finish the run?', ['3 and 6', 'Only 6', '4 and 5'], 0, 'An open pair of neighbours waits on both sides. That is up to 8 tiles.'],
    ['Which is the better wait?', ['1-2, waiting for 3', '5-6, waiting for 4 and 7'], 1, 'Up to 8 tiles against up to 4.'],
    ['You wait with 7-7 and East-East. What finishes your hand?', ['Only East', 'A 7 or an East', 'Any 7, 8 or 9'], 1, 'One pair becomes the pung, the other stays the pair. That is up to 4 tiles.'],
  ],
  discards: [
    ['At the start you hold one lonely North wind (not your wind). What should you usually do?', ['Keep it', 'Throw it early'], 1, 'It can only help if you draw two more. Throw it before anybody has a pair of it.'],
    ['Which single tile is the most useful?', ['1 of dots', '5 of dots', 'East wind'], 1, 'A 5 can join 3, 4, 6 and 7. A 1 can only join 2 and 3.'],
    ['You have five possible sets started: more than you need. What now?', ['Keep all of them', 'Drop the weakest one'], 1, 'You need four sets and a pair. Extra beginnings only slow you down.'],
  ],
  plans: [
    ['The table needs 3 faan. Which hand is allowed to win?', ['Four mixed sets with one claimed chow, no honors', 'All pungs', 'Common hand with two claimed chows'], 1, 'All pungs is 3 faan. The others are worth 0 or 1.'],
    ['You want a common hand worth 3 faan. What should you avoid?', ['Claiming tiles', 'Drawing tiles'], 0, 'You need the 1 faan for a concealed hand, so do not claim. You also need the self-draw.'],
    ['You start with 8 tiles in bamboo and a pair of East. What is the natural plan?', ['Mixed one suit', 'All chows in three suits'], 0, 'Bamboo plus honors is worth 3 faan at once.'],
  ],
  defence: [
    ['Which tile is the safest?', ['A tile the dangerous player has just thrown', 'A 5 nobody has seen', 'A dragon nobody has seen'], 0, 'If they were waiting for it, they would not have thrown it.'],
    ['Mei has open sets in dots and throws only bamboo and characters. What do you keep?', ['Your dots', 'Your bamboo'], 0, 'Mei is collecting dots. Do not feed that hand.'],
    ['All four 8s of bamboo are visible. How safe is a 9 of bamboo?', ['Safer than usual', 'More dangerous than usual'], 0, 'Nobody can make 7-8-9 any more. Only a pung or a pair can use the 9.'],
  ],
  push: [
    ['It is late. You are two tiles from ready and Bo has three open sets of one suit. What now?', ['Go on as normal', 'Throw only safe tiles'], 1, 'Your chance is small and the price is high. Protect your points.'],
    ['You are ready with a good two-sided wait. An opponent looks ready with a cheap hand. What now?', ['Keep going', 'Give up'], 0, 'You have a good chance, and the risk is small.'],
    ['How many 3-faan wins does it take to pay for one 7-faan loss?', ['2', '4', '6'], 2, '48 ÷ 8 = 6. One bad throw can cost six good hands.'],
  ],
  endgame: [
    ['You hold 3-4-5-5-5-5 of dots. Should you kong the 5s?', ['Yes, always', 'Probably not'], 1, 'You have 3-4-5 and 5-5-5: two finished sets. A kong would break one of them.'],
    ['You wait for 3 and 6 of dots. Three 6s and one 3 are on the table. How many are left?', ['4', '5', '8'], 0, '8 − 4 = 4.'],
    ['There are five tiles left in the wall and you are not ready. What matters most?', ['Making a bigger hand', 'Not throwing a winning tile'], 1, 'You can hardly win now, but you can still lose a lot.'],
  ],
  limit: [
    ['Which hand has no sets at all?', ['Thirteen orphans', 'Nine gates', 'All kongs'], 0, 'One of every 1, 9, wind and dragon, plus one copy.'],
    ['You start with 9 different ends and honors. What could you try?', ['Thirteen orphans', 'Common hand'], 0, 'Nine or more different ends and honors is a common starting point for it.'],
    ['How often should you aim for a limit hand?', ['Every hand', 'Only when the start is already very good'], 1, 'They are rare. Small, steady wins and safe throws decide most games.'],
  ],
  styles: [
    ['Before the first hand at a new table, what should you ask?', ['The minimum faan', 'Who is the best player'], 0, 'Minimum faan, flowers, and who pays. Those three change the game the most.'],
    ['Which style uses jokers?', ['Hong Kong', 'American', 'Japanese'], 1, 'American mahjong has eight jokers and a printed card of allowed hands.'],
    ['Does what you learned here help with other styles?', ['Yes, most of it', 'No, start again'], 0, 'Tiles, sets, waits and safe play carry over. Scoring is what changes most.'],
  ],
};
