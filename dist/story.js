export const cast = [
  'Mila',
  'James Joyce • writer',
  'Italo Svevo • novelist',
  'Isabel Burton • apparition',
  'Rudi • pawnbroker',
  'Kraus • constable',
  'Jure • docker',
  'Pina • news girl',
  'Lina • baker',
]
export const homes = [
  [20, -2],
  [21, -7],
  [-21, -7],
  [0, 22],
  [0, -35],
  [21, -35],
  [-31, 44],
  [-21, 22],
  [42, 22],
]
// speaker, objective, dialogue, responses (label, destination, learned word)
export const book = {
  start: [
    1,
    'Meet Joyce at San Marco',
    'James Joyce. Just off the train. You got here from Ottoman Macedonia with one suitcase, Mila. I got as far as this café with one sentence. I’ve pawned the typewriter again.',
    ['Again?', 'again'],
    ['Isn’t this café due to open in 1914?', 'cafe'],
    ['How much of the sentence got across?', 'sentence'],
  ],
  cafe: [
    1,
    'Ten years early',
    'That explains the service. I asked for a coffee in 1904 and they promised it by quarter past fourteen. Sit down, Mila. We have time.',
    ['How much do you owe?', 'again'],
  ],
  sentence: [
    1,
    'A short sentence',
    '“The.” The rest is being held at the frontier until I can produce a verb.',
    ['Suggest “pay”.', 'again'],
  ],
  again: [
    1,
    'An advance on fame',
    'I sent a cheque to get it back. Rudi returned it with nine spelling corrections. Look for Pina at the newsstand. She prints things people would prefer left blank.',
    ['And what’s this under my cup?', 'news'],
  ],
  news: [
    7,
    'Find the news girl',
    'You’re the new translator? What a relief. The railway sent me a German correction and I’ve already printed three weddings as funerals.',
    ['I speak several Slavic languages. Some Italian.', 'honest'],
    ['I personally translate for the Emperor.', 'lie'],
  ],
  honest: [
    7,
    'A modest proposal',
    'No German? Perfect. Nobody will suspect you of reading the police notices.',
    ['Ask about the pawn ticket.', 'ticket'],
  ],
  lie: [
    7,
    'An imperial appointment',
    'For His Majesty! Does he really say “we” when he sneezes? Wait till Lina hears!',
    ['Ask about the pawn ticket.', 'ticket'],
  ],
  ticket: [
    7,
    'The runaway receipt',
    'I wrapped a herring in that ticket. Jure got the herring. He says the ticket was the tender part. Look for the yellow cap on the quay.',
    ['Follow the smell.', 'quay'],
  ],
  quay: [
    6,
    'Question Jure on the quay',
    'Končno! Someone I can talk to. They keep shouting PIANO when I unload the ship. We imported seventeen pianos before I found out it means slowly.',
    ['Write down PIANO.', 'fish', 'PIANO · slowly'],
  ],
  fish: [
    6,
    'The catch',
    'The ticket went into my coat. The wind went into my coat. Now I own a waistcoat. Catch the three pieces before the gulls learn to read.',
    ['Go fishing.', 'scraps'],
  ],
  scraps: [
    6,
    'Catch three scraps',
    'You’ve caught the lot. See that number? Forty-two. The rest is German. Ask Kraus. He speaks it even to his soup.',
    ['Pocket ticket 42.', 'cop'],
  ],
  cop: [
    5,
    'Decipher ticket 42',
    'Halt! PFANDSCHEIN? You offer the scraps. Kraus nods, stamps the fish scales and points at the pawnshop. What does he want?',
    ['A pawn receipt.', 'stamp', 'PFANDSCHEIN · pawn receipt'],
    ['A fishing permit.', 'fine'],
    ['A fried fish.', 'fine'],
  ],
  fine: [
    5,
    'An expensive noun',
    'He has issued you a licence to operate a sardine. Lina at the bakery can reverse this, provided the sardine is still a minor.',
    ['Appeal to Lina.', 'appeal'],
  ],
  appeal: [
    8,
    'Cancel the fish licence',
    'PFANDSCHEIN means pawn receipt. Here’s some flour. Dust the stamp and it comes off. Same principle as a marriage.',
    ['Return to Kraus.', 'cop', 'PFANDSCHEIN · pawn receipt'],
  ],
  stamp: [
    5,
    'The imperial seal',
    'GÜLTIG! The ink is still wet. I find a wet stamp tremendously moving. It could still become anything.',
    ['Take the valid ticket to Rudi.', 'pawn', 'GÜLTIG · valid'],
  ],
  pawn: [
    4,
    'Present the receipt',
    'Forty-two. One American machine, slightly used, heavily adjectived. Six crowns to redeem it. Or prove it was pledged without its owner’s consent.',
    ['Earn six crowns on the docks.', 'work'],
    ['Find out who really owns it.', 'owner'],
  ],
  work: [
    6,
    'Ask Jure for a shift',
    'Three cargo manifests. Two crowns each. Get a label wrong and the cargo goes straight back to the ship. Here’s your crib. BROT is bread, BUCH is book, HUT is hat.',
    ['Sign on.', 'bread', 'BROT · bread / BUCH · book / HUT · hat'],
  ],
  bread: [
    8,
    'Deliver BROT',
    'Lina eyes the crate. “If that’s another shipment of dictionaries I’m going to have to buy a stronger oven.”',
    ['Hand over loaves.', 'books'],
    ['Hand over books.', 'return1'],
  ],
  return1: [
    6,
    'Return the wrong crate',
    'BROT. Bread. The one with the crust. Though I have read a few books like that.',
    ['Try again.', 'bread'],
  ],
  books: [
    3,
    'Deliver BUCH',
    'Isabel Burton here, in the margins. Yes, I died in 1896. Apparently I still have a parcel to collect. My BUCH, please. I’m pressing a specimen of the lesser spotted civil servant.',
    ['Open the book crate.', 'hats'],
    ['Open the hat box.', 'return2'],
  ],
  return2: [
    6,
    'Exchange the hat box',
    'BUCH is book. A hat is a HUT. A hut is a house. I’ll stop there.',
    ['Try again.', 'books'],
  ],
  hats: [
    2,
    'Deliver HUT',
    'Ettore Schmitz at the office. Italo Svevo on my books. I ordered one HUT for both of us. Do you think the shop will insist on charging twice?',
    ['Offer a bowler.', 'pay'],
    ['Offer a loaf.', 'return3'],
  ],
  return3: [
    6,
    'Collect the right parcel',
    'He wore it for an hour. Then it rained. Take the HUT.',
    ['Try again.', 'hats'],
  ],
  pay: [
    6,
    'Collect your wages',
    'Six crowns, counted twice for the pleasure of having twelve. Rudi will want a declaration. Never declare anything that can be smelt from the street.',
    ['Go to the pawnbroker.', 'paid'],
  ],
  paid: [
    4,
    'Redeem the machine',
    'Six crowns! I shall miss them when I pay my rent this afternoon. There’s just the matter of the customs declaration.',
    ['Read the small print.', 'forms'],
  ],
  owner: [
    3,
    'Consult Isabel Burton',
    'Isabel Burton, speaking from the margin. Turn to my chapter on Trieste. I marked the lending card with a violet. Good heavens. That’s a sardine. I must have lent it to Jure.',
    ['Unfold the lending card.', 'ledger'],
    ['But you died in 1896.', 'ghost'],
  ],
  ghost: [
    3,
    'The spirit of the law',
    'Quite. And the society still charges me annual dues. Take the card to Italo Svevo. He keeps two sets of books, one for business and one that nobody buys.',
    ['Take the card to Svevo.', 'ledger'],
  ],
  ledger: [
    2,
    'Inspect the ledger',
    'By day I’m Ettore Schmitz. I sign my novels Italo Svevo. Either of me can tell you Joyce borrowed one pen. He added “and everything subsequent to the invention of”. We’ll need the serial number. Try the newspaper.',
    ['May I see your exercise book?', 'serial'],
  ],
  serial: [
    7,
    'Search the back issues',
    'The classified ad says “Black machine, one key missing, answers to 314.” But the correction was printed on the back. The bora has distributed our archives.',
    ['Catch four proofs.', 'proofs'],
  ],
  proofs: [
    7,
    'Retrieve four proofs',
    'Correction! The last two digits were transposed. Remember that. Take the number to the baker. She founded the society with a sack of flour and a grudge.',
    ['Commit it to memory.', 'number'],
  ],
  number: [
    8,
    'Identify the machine',
    'Lina holds a match to the ledger. “Invisible ink. Lemon juice. It’s why the accounts smell better than the cakes.” Which serial number?',
    ['314', 'retry'],
    ['341', 'deed'],
    ['413', 'retry'],
  ],
  retry: [
    7,
    'Check the correction',
    'We printed 314. Swap the last two. Don’t touch the three, it’s holding the whole thing up.',
    ['Back to Lina.', 'number'],
  ],
  deed: [
    8,
    'A common cause',
    'Correct. Here’s the deed. Have Kraus certify it. If he asks whether it’s valid, say GÜLTIG. If he asks about my oven, we’ve never met.',
    ['Seek a seal.', 'valid'],
  ],
  valid: [
    5,
    'Certify the deed',
    'The constable lifts two stamps. One says GÜLTIG. The other says UNGÜLTIG. A small prefix stands between you and another trip across town.',
    ['GÜLTIG', 'claim'],
    ['UNGÜLTIG', 'deed'],
  ],
  claim: [
    4,
    'Claim society property',
    'A deed! How awkward. You can have it for nothing. Naturally there’s a form for that.',
    ['Read the small print.', 'forms'],
  ],
  forms: [
    4,
    'The machine objects',
    '“State occupation of article.” You touch a key. The machine types back. “I AM A WRITER. FOR ONCE LET THE HUMAN DO THE DICTATION.”',
    ['Step inside the sentence.', 'type'],
  ],
  release: [
    4,
    'Take possession',
    'The machine spits out its own release. “It has better German than you,” Rudi says. “Better Italian than me. Better manners than Joyce.” Brace in gusts or it will slip away.',
    ['Lift with the knees.', 'carry'],
  ],
  carry: [
    5,
    'Pass the customs post',
    'Kraus examines the keys. “You’re carrying an entire alphabet across a municipal boundary.”',
    ['Declare all twenty-six.', 'rumour'],
  ],
  rumour: [
    8,
    'Trace the rumour to Lina',
    'The baker points to a cake shaped like a crown. “Pina told me everything. I’ve already iced it.”',
    ['Read the inscription.', 'cake'],
  ],
  cake: [
    8,
    'A matter of spelling',
    '“We can eat the evidence. But the evening edition is already on the street.”',
    ['Confront Pina.', 'correction'],
  ],
  correction: [
    7,
    'Correct the evening edition',
    '“A correction costs three crowns. A more interesting lie is free. Or you can write the piece yourself.”',
    ['Print that the typewriter can talk.', 'report'],
    ['Offer an interview instead.', 'report'],
  ],
  report: [
    2,
    'Find a witness',
    'I’ll witness the delivery. Joyce owes you a wage, Mila. Don’t accept a dedication. I’ve been living on one for years.',
    ['Return to the café.', 'finish'],
  ],
  finish: [
    1,
    'Deliver it at San Marco',
    'My machine! <i>“Our machine,” it types.</i> Fair enough. There’s a spare chair, Mila. Put your suitcase down. I owe you Thursday, a coffee and, according to Svevo, wages. Which of us gets the first page?',
    ['Finish your sentence, James.', 'poet'],
    ['Roll in a fresh sheet for Mila.', 'mila'],
  ],
  poet: [
    1,
    'I   •   The advance',
    'Joyce’s completed sentence runs to two words. “The wind.” You sell the two words to Pina as tomorrow’s forecast and spend the advance on breakfast. This time you keep the receipt.',
  ],
  mila: [
    1,
    'II   •   The first edition',
    'You type the names of the people who helped you from Macedonia to Trieste. By dawn there’s a queue outside the café. Everyone has a name to add. Joyce gets the first carbon copy. You get the byline.',
  ],
}

// Original fictional ephemera. These are not quotations from the historical writers.
export const letters = {
  joyce: [
    'J. J.   /   San Marco',
    'A note under a saucer',
    'Dear Mila,',
    'I have pawned the typewriter. Again. A man must eat, and the landlord will no longer accept a chapter in lieu of a chop.',
    'You asked for the use of it on Thursdays. Today is Thursday. Would you be very good and fetch it? You may have Friday as well.',
    'James Joyce',
  ],
  burton: [
    'Isabel Burton’s lending card',
    'A page with a folded corner',
    'Isabel Burton, The Life of Captain Sir Richard F. Burton, Vol. II.',
    'Between two pages about Trieste you find a pressed violet and a card from a lending society. In pencil, Burton has written across the borrower’s column.',
    '“A stranger is entitled to the use of any instrument required for the purpose of making herself understood.”',
    'Underneath, a different hand has added “Except the trombone.”',
  ],
  svevo: [
    'Berlitz   /   Exercise book',
    'The past imperfect',
    'Mr Joyce,',
    'I borrow a machine. You lend a machine. He pawns a machine. I can conjugate the verb perfectly well. It is the pronouns that seem to give my teacher trouble.',
    'Tell Mila I shall pay for the ribbon. I, in this sentence, means me.',
    'Italo Svevo',
  ],
  proof: [
    'Il Piccolo   /   Evening proof',
    'A girl from Macedonia',
    'Pina has struck out the word IMPERIAL so hard that the paper has a window in it.',
    'In its place she has set your name in twelve-point type. There is an empty space under it, four inches deep.',
    'You have never been offered so much room before.',
    'For publication tomorrow',
  ],
}

// Stationary woodcut illustrations for the dialogue pages. No animation or external art.
export function plate(i) {
  const title = ['','James Joyce','Italo Svevo','Isabel Burton'][i]
  const accent = ['','#24716e','#994231','#59517a'][i]
  const cut = {
    1: `
    <path fill="#192b34" d="M14 353Q34 288 128 273L194 251Q266 249 293 348Z"/>
    <path fill="#ffe8b5" d="M116 265L176 294L197 259L215 350H159Z"/>
    <path fill="#50616a" d="M121 258L167 348L84 301L111 295L86 287ZM191 258L216 344L228 288L208 284L222 270Z"/>
    <path fill="#d98b5c" d="M110 192L111 265L169 288L185 235Z"/>
    <path fill="#efb77b" d="M83 124Q77 159 99 189L110 177L130 229L172 262Q195 274 207 246L213 210L234 201L216 166L210 105Z"/>
    <path fill="#b06445" stroke="none" d="M108 135L119 197L164 246L198 252L175 257L124 226L102 174Z"/>
    <path fill="#192b34" d="M71 115Q67 185 102 198L107 163L121 176L125 141L149 126Z"/>
    <path fill="#efb77b" d="M111 165C77 127 81 196 114 190"/>
    <path d="M98 165L107 178M141 156L172 152M193 150L210 149M184 166L196 197L185 202M173 226L201 229" fill="none"/>
    <path fill="#192b34" d="M154 221Q179 197 193 211Q206 203 217 221L191 217L179 214Z"/>
    <path fill="#182a35" d="M56 130L66 68Q71 38 119 32L174 28Q206 29 216 67L232 119Z"/>
    <path fill="#446568" d="M64 105L69 66Q123 35 189 49L208 97Z"/>
    <path fill="#ab482c" d="M60 109Q142 84 221 91L228 113L58 139Z"/>
    <path fill="#192b34" d="M22 151Q13 128 128 110Q252 92 270 112Q222 112 125 134Z"/>
    <path fill="#9f3427" d="M178 288L136 268L139 305L181 295L205 306L207 272Z"/>
    <circle cx="181" cy="292" r="9" fill="#b94b2d"/>
    <g stroke-width="3" fill="#fff1c625"><circle cx="158" cy="174" r="21"/><ellipse cx="207" cy="169" rx="16" ry="20"/><path d="M112 164L137 171M179 170L191 168"/></g>
    <g fill="#182a35"><circle cx="166" cy="172" r="4"/><circle cx="212" cy="167" r="4"/></g>
    <path d="M40 334L120 313L148 339M215 317L260 292" stroke="#ac9567" stroke-width="2" fill="none"/>`,
    2: `
    <path fill="#182b35" d="M5 351Q24 278 102 261L188 230Q283 256 304 348Z"/>
    <path fill="#d88a5d" d="M112 193L89 268L159 296L183 233Z"/>
    <path fill="#ffe7b3" d="M89 237L149 274L190 242L177 343L132 347Z"/>
    <path fill="#485960" d="M90 248L145 350L47 290L80 286L62 274ZM189 240L168 347L238 282L213 276L221 262Z"/>
    <path fill="#a64632" d="M123 273L165 278L151 297L173 350H140L143 297Z"/>
    <path fill="#1e2934" d="M74 177Q25 127 62 76Q72 63 90 66Q122 13 190 37Q248 29 242 92Q220 137 198 155Z"/>
    <path fill="#efb778" d="M81 144Q80 177 119 209L196 229Q218 177 207 148Q227 86 186 69Q163 63 147 77Q117 57 96 93L92 124L77 116Z"/>
    <path stroke="none" fill="#bd724a" d="M93 131L118 170L150 194L163 180L177 182L174 142L181 126L198 128L204 151L197 202L152 225L86 163Z"/>
    <path fill="#efb778" d="M88 138C48 94 61 174 87 165"/>
    <path fill="#192b34" d="M88 128L107 192Q146 168 162 185Q208 166 215 211L207 239L183 246L164 262L116 243L89 206Z"/>
    <path d="M112 148Q131 136 143 150M172 140Q188 126 207 136M157 149L144 170L166 173M97 134L140 129M172 124L207 118" fill="none"/>
    <path fill="#172631" d="M102 135Q108 116 142 129ZM172 123Q190 106 207 117Z"/>
    <circle cx="132" cy="145" r="4"/><circle cx="192" cy="135" r="4"/>
    <path d="M139 207L170 203M125 194L150 186M162 184L197 193M106 207L125 226M60 109Q73 60 100 79M119 61Q148 30 183 52M199 55Q225 44 230 75" stroke-width="3" stroke="#dfb178" fill="none"/>
    <path d="M174 335Q224 357 257 302" stroke="#e3ac57" stroke-width="4" fill="none"/>
    <path fill="#f0daab" d="M218 305L234 286L241 297L256 283L260 302Z"/>`,
    3: `
    <path fill="#1d2a35" d="M58 228C11 219 60 122 65 96C79 22 197 10 224 86Q241 116 220 153L184 217Z"/>
    <path fill="#e9aa76" d="M99 199L85 251L166 308L202 246L169 189Z"/>
    <path fill="#f2bf88" d="M100 132Q121 111 137 83Q170 59 196 84L211 129L208 146L229 173L210 181L209 201Q208 229 185 229Q123 220 100 175Z"/>
    <path fill="#c57755" stroke="none" d="M111 138L150 193L177 221Q130 207 108 177Z"/>
    <path fill="#1c2831" d="M96 115Q103 86 147 73Q110 121 120 186L104 213L66 200Z"/>
    <path fill="#e6a36b" d="M111 151Q84 123 95 163Q106 184 111 176"/>
    <path d="M163 129Q183 115 198 128M167 145L184 137L199 143M196 155L202 172L196 173" stroke="#2b2731" fill="none"/>
    <path fill="#a93532" stroke-width="2" d="M182 191L203 187L211 191L200 199Z"/>
    <circle cx="188" cy="143" r="4"/>
    <path d="M100 174L97 197M82 125Q87 61 154 51M67 155Q69 204 60 212M152 61Q201 43 219 94" stroke="#b98556" stroke-width="3" fill="none"/>
    <path fill="#ecc064" d="M98 182L106 196L96 208L88 196Z"/>
    <path fill="#fee4ac" d="M-8 350Q8 268 88 238Q146 315 195 238Q253 244 287 350Z"/>
    <path fill="#736187" d="M21 341L58 282L79 338L110 311L98 347ZM226 285L253 340L202 324Z"/>
    <path d="M83 248Q146 337 201 249" stroke-width="15" fill="none"/>
    <path d="M83 248Q146 337 201 249" stroke="#e8bd67" stroke-width="7" stroke-dasharray="2 11" fill="none"/>
    <ellipse cx="149" cy="302" rx="13" ry="19" fill="#a3322d"/><path d="M146 296L151 302" stroke="#ffde9d"/>`
  }[i]
  return `<figure><svg role="img" aria-label="${title}" viewBox="0 0 300 366">
  <defs><clipPath id="cameo"><rect x="12" y="12" width="276" height="342" rx="130"/></clipPath>
  <pattern id="etch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#312638" opacity=".23"/></pattern></defs>
  <g clip-path="url(#cameo)"><path fill="${accent}" d="M0 0H300V366H0Z"/>
  <circle fill="#d89c50" cx="150" cy="145" r="111"/>
  <g fill="none" stroke="#f2cf7d" stroke-width="2"><circle cx="150" cy="145" r="118"/><circle cx="150" cy="145" r="124"/></g>
  <g stroke="#192932" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${cut}</g>
  <path fill="url(#etch)" d="M0 0H300V366H0Z"/></g>
  <rect x="10" y="10" width="280" height="346" rx="132" stroke="#cf995b" stroke-width="4" fill="none"/></svg>
  <figcaption>${title}</figcaption></figure>`
}
