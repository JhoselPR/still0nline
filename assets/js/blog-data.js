/* still0nline — the log of milkteeth_underthedoor (2011–2012)
   body(P) receives the visitor profile so later posts can talk about the reader.
   <span data-m="key"> marks text that rewrites itself when you aren't looking. */
(function (w) {
  'use strict';

  const ENTRIES = [
    {
      id: 'e1', date: '2011-03-02', time: '9:14 PM', title: 'hello world (for real this time)', tm: 't1',
      loc: 'Ostrander Court, unit 4C', mood: 'hopeful :)', listen: 'the fridge', labels: ['4C'],
      body: P => `
<p>ok so. new apartment, new log, new me. my therapist says i should "keep a record of my days" because i "lose time" and i "don't always remember coming home." fine. i'll write everything down. what i eat, what i buy, what i dream, where i am, what time it is. if it's on here, it happened.</p>
<p>the apartment is 4C. fourth floor of four. it's nice. the radiator ticks like it's counting something. the window faces the street and the bus stop.</p>
<p>i'm not putting my name on here. i don't know why. it just felt like the kind of thing you shouldn't give away for free.</p>
<p>i'm calling it still0nline. if i'm posting, i'm still here.</p>
<p>anyway. hello. if anyone reads this. <span data-m="m_hi">hi.</span></p>`,
      comments: [{ who: 'LogHouse', when: 'Mar 2, 2011', text: 'Welcome to LogHouse! Tip: add a profile picture and your real name so readers know who you are.' }]
    },
    {
      id: 'e2', date: '2011-03-05', time: '7:40 AM', title: 'review: CLOUDREST adaptive memory foam pillow',
      loc: "Medlin's Home Goods, 9th St", mood: 'rested', listen: 'morning radio', labels: ['reviews'], rating: 4,
      photo: { img: 'e2-pillow', scene: 'pillow', stamp: "'11 03 05 07:38", seed: 4 },
      body: P => `
<p>$34.99 on sale. it's good! firm but gives. the "adaptive" part is real: by morning it had a perfect dent in <span data-m="m_dent">the shape of my head.</span></p>
<p>the only weird thing is the first night it smelled like someone else's hair. not bad. just someone else's. the box says that's "off-gassing" and it goes away.</p>
<p>also the dent was there before i slept on it. which i guess is the memory part. <span data-m="m_rem">it's remembering someone. lol</span></p>
<p>4/5. would sleep again.</p>`,
      comments: [{ who: 'deals_deals_deals', when: 'Mar 6, 2011', text: 'great review!! find cheap pillows at [link removed by LogHouse]' }]
    },
    {
      id: 'e3', date: '2011-03-11', time: '3:02 AM', title: 'dream log #1',
      loc: 'bed', mood: ':/', listen: 'radiator', labels: ['dreams'],
      body: P => `
<p>therapist says dreams count as things that happen. ok.</p>
<p>i was in a hallway with doors on both sides. each door had a number and the numbers were my age, but counting down. at the very end there was a man sitting on the floor tying his shoes. he was tying them the whole time. <span data-m="m_shoes">he never finished.</span> when i got close i saw he didn't have shoes. he was tying his feet.</p>
<p>he didn't look up. i got the feeling he was being polite. like he was letting me pretend i hadn't seen him.</p>
<p>woke up at 3:02. the radiator was ticking. 1, 2, 3. pause. 1, 2, 3.</p>`,
      comments: []
    },
    {
      id: 'e4', date: '2011-03-19', time: '6:30 PM', title: "review: Halvorsen's Deli (9th & Ash)",
      loc: "Halvorsen's, window seat", mood: 'fine', listen: 'deli tv', labels: ['reviews', 'the man'], rating: 3,
      photo: { img: 'e4-street', n: 4, scene: 'street', stamp: "'11 03 19 18:41", seed: 21, grows: true },
      body: P => `
<p>turkey on rye, pickle, coffee. $7.25. the turkey was fine. the coffee was hot, and then cold very fast, like it had been somewhere colder than the room.</p>
<p>there's a man at the bus stop across from my building. he was there when i walked in and he was there when i walked out. three buses came. he didn't get on any of them.</p>
<p>he faces my building. not the street. my building.</p>
<p>it's probably nothing. people wait for all kinds of things. 3/5, would get the turkey again, would sit with my back to the window.</p>`,
      comments: [
        { who: 'Anonymous', when: 'Mar 20, 2011', text: 'what does he look like' },
        { who: 'milkteeth_underthedoor', when: 'Mar 20, 2011', text: "tall. i can never see his face. it's like the streetlight is always behind him, even when it isn't." }
      ]
    },
    {
      id: 'e5', date: '2011-04-02', time: '11:58 PM', title: 'movie review: untitled VHS (left outside 4C)',
      loc: 'living room floor', mood: 'confused', listen: 'tape hiss', labels: ['reviews', 'the man', '4C'], rating: 2,
      photo: { img: 'e5-vhs', scene: 'vhs', stamp: '00:38:20', seed: 5, tint: [0.85, 0.95, 1.15] },
      body: P => `
<p>someone left a VHS outside my door. no box, no label, just a strip of masking tape that says FOR 4C. i still have my mom's old player so obviously i watched it.</p>
<p>it's 41 minutes long. it's one shot of a kitchen. a man sits at the table eating something slowly. you can't see what. you can hear it though. it sounds like celery, but wetter.</p>
<p>at 38:20 he stops chewing and looks at the camera, and the tape crinkles, and when it clears he's closer. still sitting. the chair is closer too. the whole kitchen is closer.</p>
<p>it's my kitchen. i only realized when i saw the calendar on the wall. it was open to next month.</p>
<p>2/5. too long. i watched it twice.</p>`,
      comments: [{ who: 'Anonymous', when: 'Apr 3, 2011', text: 'what was he eating' }]
    },
    {
      id: 'e6', date: '2011-04-17', time: '2:20 AM', title: 'the knocking (and the fifth floor)',
      loc: 'bathroom floor', mood: 'awake', listen: 'the wall', labels: ['4C'],
      photo: { img: 'e6-elevator', scene: 'elevator', stamp: "'11 04 17 09:12", seed: 6 },
      body: P => `
<p>knocking inside the wall between the bathroom and the bedroom. three knocks. a pause. three knocks. it's not the radiator, the radiator is on the other side.</p>
<p>i called the super this morning. he said that's an exterior wall. there's nothing in it but brick, and then outside.</p>
<p>then i noticed the elevator. the buttons go L, 1, 2, 3, 4, and above the 4 there's a fifth button with tape over it. somebody wrote on the tape in pen. it just says NOT YET.</p>
<p>the building has four floors. i counted from the street. i counted from the bus stop.</p>
<p>the man was there. he waved. not at me. at the fifth floor.</p>`,
      comments: [{ who: 'Anonymous', when: 'Apr 18, 2011', text: 'my building has that button too' }]
    },
    {
      id: 'e7', date: '2011-05-03', time: '4:44 AM', title: 'dream log #9',
      loc: 'bed (left side)', mood: '', listen: 'breathing', labels: ['dreams'],
      body: P => `
<p>dreamt i was asleep. that's it, that's the dream. i was lying in my bed in 4C and something was lying next to me, copying my breathing. in, out. in, out. exactly the same.</p>
<p>so i held my breath to see.</p>
<p>it kept breathing.</p>
<p>woke up at 4:44. the other side of the bed was warm. <span data-m="m_alone">i live alone.</span> i've always lived alone. i checked the old posts to make sure.</p>`,
      comments: []
    },
    {
      id: 'e8', date: '2011-05-21', time: '1:15 PM', title: "review: Aunt Pell's Overnight Gum Cream (free sample)",
      loc: 'kitchen counter', mood: 'smiley', listen: 'nothing', labels: ['reviews', 'teeth'], rating: 5,
      photo: { img: 'e8-tin', scene: 'tin', stamp: "'11 05 21 13:02", seed: 8 },
      body: P => `
<p>found a sample in my mailbox. little pink tin, no barcode. "for a fuller smile by morning." apply to the gums before bed.</p>
<p>honestly? five stars. it tastes like milk and pennies. it tingles. when i woke up my teeth felt loose, but in a good way. like they're excited. like they're making room.</p>
<p>my smile does look fuller. there's more of it. i keep catching it in the microwave door.</p>
<p>i ordered three more tins. the website just says THANK YOU 4C and then a phone number that's only nines.</p>`,
      comments: [
        { who: 'Anonymous', when: 'May 22, 2011', text: 'where did you order more??' },
        { who: 'Anonymous', when: 'May 22, 2011', text: 'smile for us' }
      ]
    },
    {
      id: 'e9', date: '2011-06-09', time: '7:02 AM', title: 'something under the door',
      loc: 'front door', mood: '', listen: '', labels: ['teeth', '4C'],
      photo: { img: 'e9-teeth', n: 3, scene: 'teeth', stamp: "'11 06 09 07:03", seed: 9, grows: true },
      body: P => `
<p>there were teeth under my door this morning. six of them, in a row, all facing in. small and round and white like milk. baby teeth.</p>
<p>they aren't mine. i have all of mine, i checked. i counted thirty-two.</p>
<p>then i counted again to be sure and got thirty-three.</p>
<p>i put them in a sandwich bag. i don't know what you're supposed to do with teeth. you can't throw them away. it feels like throwing away somebody's mouth.</p>`,
      comments: [{ who: 'milkteeth_underthedoor', when: 'Jun 11, 2011', text: 'update: 34' }]
    },
    {
      id: 'e10', date: '2011-07-01', time: '12:40 AM', title: 'it has a face (sort of)',
      loc: 'behind the couch', mood: 'please', listen: 'the hallway', labels: ['the man', 'teeth'],
      photo: { img: 'e10-peephole', scene: 'hallway', stamp: "'11 07 01 00:31", seed: 10, prox: 0.72, peephole: true },
      body: P => `
<p>knock at the door. 12:31. i looked through the peephole.</p>
<p>it's the man from the bus stop. up close he's very tall, taller than the door, so he has to bend his neck to fit in the peephole. his neck bends more than necks do.</p>
<p>his face is like a photocopy of a photocopy of a face. everything is there. nose, mouth, eyes. but none of it is in the right amount.</p>
<p>he smiled. it took a while. his mouth kept going after a mouth should stop.</p>
<p>there were so many teeth in it. small. round. milk teeth, packed in rows like seeds in a pumpkin. a grown man's mouth full of a child's teeth.</p>
<p>he didn't knock again. he just said "4C" very softly, like he was trying it on.</p>`,
      comments: [
        { who: 'Anonymous', when: 'Jul 1, 2011', text: '4C' },
        { who: 'Anonymous', when: 'Jul 1, 2011', text: '4C' },
        { who: 'Anonymous', when: 'Jul 2, 2011', text: '4C' }
      ]
    },
    {
      id: 'e11', date: '2011-07-22', time: '9:09 PM', title: 'review: SOFTEN™ ("for the body that wants to be somewhere else")',
      loc: 'kitchen table', mood: 'watched', listen: 'the jar', labels: ['reviews'], rating: 1, clue: true,
      photo: { img: 'e11-jar', scene: 'jar', stamp: "'11 07 22 21:04", seed: 11, grows: true },
      body: P => `
<p>this showed up in a box with my name on it. not my username. my name. i never ordered it. i've never told anyone my name online, i've been so careful.</p>
<p>inside: one jar, beige, heavy, no ingredients. the label just says HOME. it was warm when it arrived. it's been warm for nine days. i haven't opened it. sometimes the lid lifts a little, like a chest.</p>
<p>the receipt has three lines, and two of them are smudged. the one i can read says:</p>
<pre class="receipt">SOFTEN DIRECT ............ ORDER #000004C
item 1 of 3 ...... ▓▓▓▓▓▓▓▓▓▓ ...... $0.00
item 2 of 3 ...... ARE ............. $0.00
item 3 of 3 ...... ▓▓▓▓▓▓▓▓▓▓ ...... $0.00
                   THANK YOU 4C</pre>
<p>1/5. i don't want to be somewhere else. i want to be here.</p>`,
      comments: [{ who: 'Anonymous', when: 'Jul 23, 2011', text: 'open it' }]
    },
    {
      id: 'e12', date: '2011-08-30', time: '3:33 AM', title: 'rules (what i know so far)',
      loc: 'closet', mood: 'sorry', listen: 'my name, through the vent', labels: ['rules'],
      body: P => `
<p>i've been figuring it out. writing it down so it's somewhere outside my head.</p>
<ol class="rules">
<li>it can't come in unless you answer to your name. it'll say it through the door, the wall, the vent. it'll sound like someone you love. don't answer.</li>
<li>it learns your name by reading. anything with your name on it. mail, receipts, screens. this is why i don't put mine here.</li>
<li>it moves when you aren't looking. screens help it, because when you look at a screen you aren't looking at anything else.</li>
<li>it gets closer to anyone who reads about it.</li>
</ol>
<p>i should have written number 4 first. i'm sorry. i really am.</p>`,
      comments: [
        { who: 'Anonymous', when: 'Aug 30, 2011', text: 'i read it. what happens now' },
        { who: 'milkteeth_underthedoor', when: 'Aug 31, 2011', text: 'it starts standing somewhere you can almost see.' }
      ]
    },
    {
      id: 'e13', date: '2011-10-03', time: '@now', title: 'dream log #31 (about you)',
      loc: () => S0.V.cityKnown ? S0.V.city : 'somewhere far from 4C', mood: 'sorry', listen: 'you', labels: ['dreams'],
      body: P => `
<p>i dreamt about you last night.</p>
<p>you were reading this. you were in ${P.city}, and it was ${P.weekdayA}, ${P.part}. your room was lit mostly by the screen. you were on ${P.deviceA}. ${P.touch ? 'you were holding it close to your face.' : 'you were sitting very still.'}</p>
<p>it was standing behind you. not close. just close enough to read over your left shoulder.</p>
<p>it was reading what you're reading. it moves its lips when it reads, the way kids do.</p>
<p>when you got to this line, it smiled.</p>
<p>${P.name ? `it already knows your name, ${P.nameEsc}. you wrote it in my guestbook. why would you do that.` : "it doesn't know your name yet. don't give it to anyone. not here. not anywhere it can read."}</p>
<p>i'm sorry. it's rule 4.</p>`,
      comments: []
    },
    {
      id: 'e14', date: '2011-11-11', time: '2:14 AM', title: 'it said its name',
      loc: 'by the mail slot', mood: '', listen: 'it', labels: ['rules', 'the man'], clue: true, noComments: true,
      body: P => `
<p>it said its name through the mail slot tonight. i didn't answer. i just listened.</p>
<p>it's not a name like ours. it's a sentence that fits in a mouth like a name. i can't hold the whole thing in my head at once, it's like holding water. and if i write it all in one place, it can read itself here and come through the screen like it's a door.</p>
<p>so i split it into three parts and i'm hiding them in different posts. if you put them back together, in order, and say it to it, it has to stop. for one night.</p>
<p>the first part is the easy one. it said it twice, like it wanted me to keep it:</p>
<p class="part"><b>WE</b> &nbsp;<small>(part 1 of 3)</small></p>
<p>part 2 is on something i bought. part 3 i'll write where it can't see.</p>`,
      comments: []
    },
    {
      id: 'e15', date: '2012-02-02', time: '5:50 AM', title: 'review: my own teeth',
      loc: 'bathroom mirror', mood: 'full', listen: 'the tap', labels: ['reviews', 'teeth'], rating: 2, late: true,
      photo: { img: 'e15-sink', scene: 'teeth', stamp: "'12 02 02 05:41", seed: 15, sink: true, prox: 0.4 },
      body: P => `
<p>the gum cream worked. my smile is fuller.</p>
<p>one of my front teeth has been loose since summer. this morning i pulled it. it came out with a small sound, almost like a word.</p>
<p>underneath, there was already another tooth. smaller. round. white like milk. it pushed down into the gap like it had been waiting there.</p>
<p>i've pulled four more since. it's the same every time. there's always another one under it. <span class="tremble">it doesn't hurt.</span> that's the worst part. it feels like being tucked in.</p>
<p>2/5. i look more like it every day.</p>`,
      comments: [{ who: 'Anonymous', when: 'Feb 2, 2012', text: 'show us' }]
    },
    {
      id: 'e16', date: '2012-06-21', time: '4:01 AM', title: 'longest day',
      loc: 'the corner of the ceiling', mood: '', listen: '', labels: ['4C', 'the man'], late: true,
      photo: { img: 'e16-bed', n: 3, scene: 'bed', stamp: "'12 06 21 03:58", seed: 16, awake: true, grows: true },
      body: P => `
<p>there are pictures on my camera i didn't take. all of 4C. all from the corner of the ceiling, looking down at the bed. in every one i'm asleep.</p>
<p>in the newest one i'm awake and looking straight up at the camera.</p>
<p>i don't remember that.</p>
<p>it's wearing my clothes now. i see it at the bus stop in my green coat. the coat doesn't fit. it bunches in the wrong places, like there's too much inside it, or the wrong kind of too much.</p>
<p>my neighbors say good morning to it. they call it 4C.</p>`,
      comments: [{ who: 'Anonymous', when: 'Jun 22, 2012', text: 'saw you at the bus stop today. nice coat' }]
    },
    {
      id: 'e17', date: '2012-10-30', time: '3:33 AM', title: 'the last part',
      loc: 'under the bed', mood: 'ready', listen: 'the stairs', labels: ['rules'], late: true, clue: true,
      body: P => `
<p>part 3 of 3.</p>
<p>i wrote it in white, because it can't read white. it only sees what's lit. you'll have to go over it, like rubbing a pencil over paper where someone pressed too hard. (select it with your cursor, or hold your finger on it.)</p>
<p class="part ink-line">→ <span class="ink" tabindex="0">HERE &nbsp;(part 3 of 3)</span></p>
<p>when you have all three, put them in order. say it to it in one breath. no spaces. no gaps for it to get into.</p>
<p>i'm going to try tonight.</p>`,
      comments: []
    },
    {
      id: 'e18', date: '2012-11-29', time: '3:41 AM', title: "it's on the stairs",
      loc: '4C', mood: '', listen: 'the stairs', labels: ['4C'], late: true, locked: true, noComments: true,
      body: P => `
<p>it's coming up the stairs. there are only four floors but it's been climbing for twenty minutes.</p>
<p>i'm going to say it. if this works i'll post again in the morning.</p>
<p>if i don't post again</p>`,
      hidden: P => `
<p>it worked. it stopped on the landing. it turned around.</p>
<p>but the name only buys one night, and the night has to go somewhere. it doesn't go away. it goes to whoever is reading.</p>
<p>i'm writing the rest down for whoever that is.</p>`
    }
  ];

  /* the post that appears after the code: always "just now" */
  const AFTER = {
    id: 'e19', title: 'you said it', mood: 'free', listen: 'you', labels: ['4C', 'rules'],
    body: P => `
<p>you said its name.</p>
<p>it's been fourteen years for you. for me it's been one night on the stairs. and then it stopped. it turned around. it isn't looking at me anymore.</p>
<p>it's looking at you.</p>
<p>i'm sorry. that's how it works. rule 4. the name only buys one night, and the night isn't mine anymore. it's yours.</p>
<p>i made a page for you. it's how i got through the first nights, before it got bored of rules. everything you need to survive until morning is on it. read all of it. do what it says, even when it changes. it will change.</p>
<p class="weird-link"><a href="night.html" id="nightLink">hxxp://ostrander-ct.loghouse/~4C/n͏ight/r u l e s_FOR_${P.nameUrl}_(1)(1)(do not).htm?until=morning&amp;door=closed&amp;behind=nothing</a></p>
<p>don't answer to ${P.nameEsc || 'your name'}.</p>
<p>— 4C</p>`
  };

  /* after the alert: the log has a new author */
  const PINNED = {
    title: 'hello world (for real this time)',
    body: P => `
<p>ok so. new place, new log, new me. i'm going to write everything down. what i eat, what i buy, what i dream, where i am, what time it is. if it's on here, it happened.</p>
<p>i'm in ${P.city}. it's nice. the screen ticks like it's counting something. the window faces the street, and there's someone at the bus stop.</p>
<p>i'm not putting my name on here. i already gave it away for free.</p>
<p>anyway. hello. if anyone reads this. hi.</p>`
  };

  /* text that changes when it's out of view. after = highest post index reached */
  const MUTATIONS = [
    { key: 'm_rem', after: 9, html: P => "it's remembering someone. it's remembering you." },
    { key: 'm_shoes', after: 10, html: P => "he never finished. he's finished now." },
    { key: 'm_dent', after: 11, html: P => 'the shape of a head. not mine.' },
    { key: 'm_hi', after: 12, html: P => `hi, ${P.nameEsc || 'you'}. i can see you reading this.` },
    { key: 'm_alone', after: 13, html: P => 'i live alone. you live alone too, right?' },
    { key: 't1', after: 15, title: true, html: P => `hello ${P.nameEsc || 'reader'}` }
  ];

  const GUESTBOOK = [
    { who: 'jen_r', when: 'Mar 9, 2011', text: 'hi from the 2nd floor! welcome to the building :)' },
    { who: 'Anonymous', when: 'Apr 21, 2011', text: 'is he still at the bus stop' },
    { who: '4C', when: 'Jul 1, 2011', text: 'hi' },
    { who: '4C', when: 'Jul 1, 2011', text: 'hi' },
    { who: 'Anonymous', when: 'Dec 24, 2012', text: 'are you ok? you stopped posting' },
    { who: 'Anonymous', when: 'Aug 2, 2016', text: 'found this through a link in a forum. is this real' },
    { who: 'Anonymous', when: 'Oct 3, 2021', text: 'does anyone else hear the knocking after reading this' }
  ];

  w.LOG = { ENTRIES, AFTER, PINNED, MUTATIONS, GUESTBOOK };
})(window);
