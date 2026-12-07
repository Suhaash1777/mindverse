/* Studio scenarios, journal prompts, the daily plan and the 30-day programme. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';

  MV.STUDIO = [
    { id: 'confident', t: `Becoming a more confident person`, c: '#ff9fb2',
      intro: `Meet the confident version of you and spend a day in their shoes.`,
      s: [`See yourself standing in a calm, bright space. This is the confident version of you.`, `Notice how they stand, with an easy posture and a relaxed face.`, `Watch them move through the morning, unhurried and clear about what matters.`, `See them meet a small challenge. They feel the nerves, and they act anyway.`, `Now step into their body. Feel your shoulders drop and your breath deepen.`, `Carry this feeling with you. It is not borrowed. It is yours.`],
      q: [`What was the first thing I noticed about the confident me?`, `What does this version of me do that I do not do yet?`, `What is one thing I can do today as them?`] },
    { id: 'room', t: `Walking into a room confidently`, c: '#b79dff',
      intro: `Rehearse the first thirty seconds, the part that usually feels hardest.`,
      s: [`Stand at the door of a room you are about to enter. Feel your feet on the ground.`, `Take one slow breath in, and let it out longer than it came in.`, `Lift your head slightly and let your shoulders fall.`, `Walk in at an easy pace. Look around and let your eyes land on a friendly face.`, `Smile if it feels natural. Notice how little effort it takes.`, `Find your spot, settle in, and notice the room has welcomed you.`],
      q: [`What do I usually do in the first minute in a room, and what would I like to do?`, `What helps me feel steady at a door?`, `Who could I greet first next time?`] },
    { id: 'strangers', t: `Speaking to strangers`, c: '#86e4d6',
      intro: `Practise a short, friendly exchange so it feels familiar before you do it for real.`,
      s: [`Picture a place where you often meet new people, like a queue, a class or a party.`, `See someone nearby who seems approachable. Notice you feel a little nervous, and that is okay.`, `Take a breath and say something simple, like a greeting or a comment about the place.`, `Watch them respond. Most people are glad to be spoken to.`, `Let the conversation run for a minute. You only need to be curious.`, `End it warmly and notice how good it feels to have connected.`],
      q: [`What stops me from starting conversations?`, `Which opener feels natural to me?`, `Where could I try this in the next three days?`] },
    { id: 'opinions', t: `Not caring excessively about other people's opinions`, c: '#c9bff5',
      intro: `Loosen the grip of imagined judgment and act from what is true for you.`,
      s: [`Picture yourself doing something you usually hold back from because of how it might look.`, `Imagine a few faces watching. Notice how small their attention really is.`, `Now see them turn back to their own lives, busy with their own worries.`, `Do the thing anyway. Feel the freedom of being yourself.`, `Whatever anyone thinks, you are still the same steady person.`, `Take a breath and let go of the need to be approved of.`],
      q: [`Whose opinion do I give too much weight?`, `What would I do if I knew nobody would judge it?`, `What is one small step I can take this week?`] },
    { id: 'exercise', t: `Exercising when I lack motivation`, c: '#7aa8ff',
      intro: `Rehearse starting when you do not feel like it, which is the only part that is hard.`,
      s: [`See yourself at home on a day when you feel tired and unmotivated.`, `Notice the voice that says "not today". Let it speak, and do not argue.`, `See yourself put on your trainers anyway. Just that.`, `Walk out of the door or step onto the mat and begin gently.`, `After a few minutes, feel your body warm up and your mood lift.`, `Finish, and notice how proud and clear you feel.`],
      q: [`What do I tell myself when I skip?`, `What is the smallest version I will always do?`, `What time and place will I do it?`] },
    { id: 'fear', t: `Overcoming fear and discomfort`, c: '#b9e6ff',
      intro: `Practise staying steady while the feeling is there, and acting anyway.`,
      s: [`Bring to mind something you fear or avoid. Keep it at a manageable size.`, `Notice where you feel it in your body. Name it quietly.`, `Breathe slowly and let the feeling be there without fighting it.`, `Take one small step towards the thing, and keep breathing.`, `Notice the fear rise, peak and then ease.`, `See yourself finishing, a little braver than before.`],
      q: [`What am I really afraid will happen?`, `What did I learn from staying with the feeling?`, `What is my next small brave step?`] },
    { id: 'criticism', t: `Handling criticism`, c: '#f2a6d4',
      intro: `Practise listening to feedback without getting defensive or crushed.`,
      s: [`Picture someone giving you criticism. Notice your body brace.`, `Take a slow breath and relax your jaw and shoulders.`, `Listen to the whole message without interrupting.`, `Ask yourself: is any of this useful? Take what helps and leave the rest.`, `Thank them calmly, and notice your steadiness.`, `Walk away knowing your worth did not change.`],
      q: [`What do I do when I feel criticised?`, `What is useful in the last criticism I received?`, `How would I like to respond next time?`] },
    { id: 'mistakes', t: `Recovering from mistakes`, c: '#f6dc94',
      intro: `Practise meeting a mistake with calm and moving on with what you learned.`,
      s: [`Recall a recent mistake. Notice the sting without making it worse.`, `Say to yourself, kindly: "I made a mistake. I am still okay."`, `Ask what it taught you. Let one clear lesson come.`, `Imagine making it right, or letting it go if you cannot.`, `Picture yourself doing it better next time.`, `Breathe out, and let it be finished.`],
      q: [`What did that mistake teach me?`, `How do I treat myself when I fail?`, `What would I say to a friend in my position?`] },
    { id: 'calm', t: `Staying calm under pressure`, c: '#86e4d6',
      intro: `Rehearse a high stakes moment and your calm response.`,
      s: [`Picture a moment of pressure, like a deadline, a talk or a tough conversation.`, `Feel your heart rate rise and your body tense. This is normal.`, `Slow your breathing, and let your exhale be long.`, `Feel your feet and your weight in your seat or on the floor.`, `Focus on the next single action and do it slowly and well.`, `Notice how calm and capable you feel when it is over.`],
      q: [`What does pressure do to my body?`, `Which tool calms me best?`, `What is the next pressure moment I can rehearse for?`] },
    { id: 'happier', t: `Becoming happier and enjoying everyday life`, c: '#f6dc94',
      intro: `Slow down and tune in to the small pleasures that are already here.`,
      s: [`Picture an ordinary part of your day, like a warm drink or a walk.`, `Slow it down. Notice the colours, sounds and textures.`, `Let yourself feel the small pleasure fully, without rushing on.`, `Think of one person or thing you are grateful for and feel the warmth.`, `See yourself moving through your day with lightness.`, `Smile gently and carry this noticing into your day.`],
      q: [`Which small things make me happy?`, `What do I rush through that I would like to enjoy?`, `What will I savour today?`] },
    { id: 'discipline', t: `Discipline: beating doomscrolling and procrastination`, c: '#ffb27a',
      intro: `Rehearse the exact moment you reach for your phone or put the task off, and practise choosing differently.`,
      s: [`Picture the moment you usually drift. Maybe you sit down to work, and your hand reaches for your phone.`, `Notice the urge before you act on it. It is a small pull, a bit of boredom or a bit of dread about the task.`, `Say to yourself, "That is just an urge. It will pass." Watch it rise, peak and fade, like a wave.`, `Now see the phone face down, out of reach. Putting it there took five seconds, and it made the choice for you.`, `Turn to the task and promise yourself only two minutes. See yourself starting the smallest first step.`, `Feel the shift after a few minutes. The dread has gone, and you are simply doing the work.`, `See yourself finish the session and feel proud. You chose what you wanted over what was easy.`],
      q: [`When do I doomscroll or put things off most, and what am I usually avoiding?`, `What would make the distraction harder to reach, like phone in another room, app limits or logging out?`, `What is the two minute first step for the thing I keep delaying?`] },
    { id: 'pressure', t: `Pressure is a privilege`, c: '#e2b25a', fig: 'knight',
      intro: `Sit with the Black Knight and see pressure as a sign that you were trusted with something that matters.`,
      talk: [
        { h: `Pressure only comes when something matters`, p: `Nobody feels pressure about things that do not matter to them. If your heart is racing before a deadline, an interview, a match or a hard talk, it is because you care and the outcome counts.` },
        { h: `It means you got a seat at the table`, p: `Pressure moments are handed to people who are trusted, or who have worked their way into the arena. Being under pressure means you are in the room. The people who never feel it are usually the ones who never get the chance.` },
        { h: `Nerves and excitement feel the same`, p: `A fast heart, quick breath and tight stomach are the same signals in both. You cannot always switch them off, but you can name them differently. Try "I am ready" or "this matters to me" instead of "I am scared".` },
        { h: `Everything you are good at was built under pressure`, p: `Every skill you have grew because at some point you had to perform before you felt ready. The knight does not hope for a battle free life. He trains so that when the gates open, he is glad to be there.` },
        { h: `So how do we hold it?`, p: `Do not fight the feeling. Breathe out slowly, focus on the next single action, and say, "This is what I trained for." Then rehearse it below.` }
      ],
      s: [`See a great stone hall at dusk. At the far end stands the Black Knight, completely still, both hands resting on his sword.`, `He is calm, and you can see it in how he stands. He has been in many moments like this before.`, `Now picture your own pressure moment. Maybe a deadline, a talk, a match or a hard conversation. Feel your heart pick up.`, `Do not push the feeling away. Tell yourself, "This only happens because it matters. Pressure is a privilege."`, `Breathe in slowly, and let the breath out longer than it came in. Feel your feet on the floor like the knight's boots on stone.`, `See yourself take the first step into the moment, steady, with your head up.`, `The knight gives you a small nod. You were always ready. Carry that nod with you.`],
      q: [`What is the pressure moment in front of me right now, and why does it matter to me?`, `How does pressure show up in my body, and what could I call that feeling instead?`, `What have I already done well under pressure that I can remind myself of?`] }
  ];

  MV.PROMPTS = [
    `Who do I want to be today?`,
    `What would the confident version of me do?`,
    `What am I avoiding?`,
    `What negative thought should I challenge?`,
    `What can I control?`,
    `What am I grateful for?`,
    `Where did I demonstrate discipline today?`,
    `How did I respond to discomfort?`,
    `What did I learn about myself?`,
    `What is my intention for today?`,
    `What is one uncomfortable action I will take today?`,
    `What are three things I am grateful for this morning?`,
    `How did I behave today, and where was I proud?`,
    `Where did I show courage today, even in a small way?`,
    `What is one thing I would do a little differently next time?`,
    `What are three good things from today?`
  ];

  MV.MORNING = [
    `Settle into a comfortable position and close your eyes.`,
    `Take a slow breath in, and a slower breath out.`,
    `Ask yourself: show me how good it gets.`,
    `See your day unfolding at its very best. Notice the details.`,
    `See yourself meeting each moment with calm, energy and confidence.`,
    `Notice a moment of difficulty arrive, and see yourself handle it with ease.`,
    `Feel proud, grateful and light as the day comes to a close.`,
    `Take one more deep breath, and carry this feeling into your morning.`
  ];

  /* k: tick, player, text, count, journal */
  MV.DAILY = [
    { id: 'morning', t: 'Morning', sub: 'Start the day on purpose', icon: 'sunrise', items: [
      { id: 'm1', k: 'tick', t: `Show me how good it gets`, h: `Pause for a breath and ask the question. Let your mind show you the best version of today.` },
      { id: 'm2', k: 'player', t: `Visualise for 3 to 5 minutes`, h: `Rehearse how you want the day to go.` },
      { id: 'm3', k: 'journal', t: `Write your morning questions in your journal`, h: `Set your intention, choose one uncomfortable action and name three things you are grateful for. Your questions live in the Journal.` }
    ] },
    { id: 'day', t: 'During the day', sub: 'Tap each time you do it', icon: 'sun', items: [
      { id: 'd1', k: 'count', t: `Interrupt negative thoughts`, h: `Say "stop", then ask: is this true, and is it useful?` },
      { id: 'd2', k: 'count', t: `Practise intentional self-talk`, h: `Choose your words on purpose. Try "I can handle this".` },
      { id: 'd3', k: 'count', t: `Take action without waiting for motivation`, h: `Do just the first two minutes.` },
      { id: 'd4', k: 'count', t: `Pause before reacting emotionally`, h: `One slow breath before you reply.` },
      { id: 'd5', k: 'count', t: `Focus on what I can control`, h: `Sort it: mine to handle, or not mine.` }
    ] },
    { id: 'evening', t: 'Evening', sub: 'Look back with kindness', icon: 'moon', items: [
      { id: 'e2', k: 'journal', t: `Write your evening questions in your journal`, h: `Reflect on how you behaved, where you showed courage, one thing to improve and what you are grateful for. Your questions live in the Journal.` }
    ] }
  ];

  /* 30-day programme. r is [constellation, star]. Day 30 is the look back. */
  MV.WEEKS = [
    { t: 'Awareness and foundations', from: 1, to: 7 },
    { t: 'Voice and emotions', from: 8, to: 14 },
    { t: 'Action and discipline', from: 15, to: 21 },
    { t: 'Pressure, joy and integration', from: 22, to: 30 }
  ];
  MV.PROGRAM = [
    [6,0], [6,1], [5,0], [4,0], [3,0], [1,0], [6,3],
    [5,1], [5,2], [3,1], [0,0], [0,1], [2,0], [4,1],
    [1,1], [0,2], [7,0], [0,3], [1,2], [3,3], [2,1],
    [0,4], [0,5], [7,2], [7,3], [7,1], [2,4], [4,2], [4,5],
    null
  ].map(function (r, i) {
    if (!r) return { day: i + 1, title: 'Look back and look forward', task: 'Read back through your journal and your lessons. Write a short letter to yourself for the month ahead, and notice how far you have come.', r: null };
    var T = MV.TOPICS[r[0]][r[1]];
    return { day: i + 1, title: T.n, task: T.a, r: r };
  });
})(window.MV);
