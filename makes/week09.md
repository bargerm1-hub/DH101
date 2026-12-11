# Week 9 – Bots & Generators

## The Artifact
**Under Review:** a short interactive story, built in Twine, about a job interview run by an AI called HALE. The player decides, question by question, how much of themselves to show, while hidden variables score every answer.

### Under Review: An Interactive Story

**Built with:** Twine

**[▶ Play Under Review](../assets/games/under-review.html)** (opens in a new tab)

#### Design

*Under Review* is a short interactive story about a job interview run by an AI called HALE. You play a candidate who has to decide, question by question, how much of yourself to show. The game is about authenticity under surveillance: the interview looks like a conversation, but every answer is also data. Three choices matter most. First, whether you consent to HALE recording your voice and face, and whether you ask what happens to that data. Second, how you answer "tell me about a time you failed" and "why do you want this job," where you can give a polished, keyword-heavy answer or a plain, true one. Third, whether you accept HALE's offer to coach you toward the phrasing that scored well for past hires. These choices matter because each one trades being believed against being hired, and the game never lets you maximize both. The mechanics carry the argument. Behind the scenes, three variables track trust, fit, and performance. Performing raises fit, while honesty raises trust but often lowers fit. You can't see the numbers until the end, when HALE shows you its file. That mirrors real hiring software, where candidates are scored on criteria they can't inspect. The endings depend on the pattern of your choices rather than any single answer, so there is no correct route, only different costs. A fourth ending is available only by closing the laptop. This borrows from Harrer's idea of radical jamming: the one way to avoid being scored by a system that rewards performance is to refuse its format. As a static story, this would be an account of someone else's compromise. As a game, you make the compromise yourself and feel the pull of the answer that scores better, and that discomfort is the point.

#### Artist Statement

Making *Under Review* taught me that a game makes its argument by letting someone else make the choices. My first instinct was to write a story about a candidate who learns to be honest, but that would have been a lecture. Once I turned the interview into a system with hidden variables, the argument moved into the rules. The player feels the pull of the answer that scores well before they can see why it scores well. AI collaboration worked best as a drafting partner and a structure checker. Claude produced the first passage map, the dialogue, and the code, and I took what was worth changing and made the respective edits. What AI could not supply was a reason to care. It was good at plausible interview dialogue and weaker at the specific discomfort I wanted, so I had to name that feeling and steer toward it. I also noticed the game's argument applied to my own process: polished output arrived easily, and the real work was deciding what to keep. The hardest part of interactive narrative was that every choice needs a different consequence, so the writing has to be planned as a system rather than a sequence. Compared with a static story, a reader would only observe the candidate's compromise, while a player performs it. Next time I would playtest earlier, make the hidden variables show up more visibly mid-game, and write the endings myself before generating anything. I would also add branches where honesty isn't automatically the moral choice, because real interviews are murkier than my game.

#### AI Tools I Used

Claude for brainstorming, drafting, and code.

#### What I Kept vs. Changed

- **Kept:** the core mechanic, the structure of the passages, and the ending logic.
- **Changed:** it was a challenge to get the arrows connecting the passages, the AI was only helpful in the primary helping of coding the story and not how it functioned in the game.
- **Wrote myself:** The passages, the storyline, the different outcomes from the choices.
- **Playtest:** The person I had try it pointed out the initial issue with connecting the passages, this was addressed later after recoding those areas.

I use AI as a drafting and checking partner, not as the author of my ideas. I disclose where it contributed, I rewrite what it produces until it sounds like me and says what I mean, and I don't submit text I couldn't defend or explain. I treat AI output as a first draft that I'm responsible for.

## Process Notes
**How did you make this?**
I designed the interview as a system rather than a single story: three hidden variables (trust, fit, and performance) change with each choice, and the ending depends on the overall pattern of answers. I used Claude to draft a first passage map, dialogue, and code, then built and rewrote the story in Twine, fixed the passage connections, and revised after a playtest.

**What tools did you use?**
Twine for the interactive story, and Claude for brainstorming, drafting, and code.

**What decisions did you make?**
I made sure no route lets the player maximize both trust and fit, kept the scores hidden until HALE reveals its file at the end, and added a fourth ending that is only reached by closing the laptop, drawing on Harrer's idea of radical jamming.

## Reflection
**Prompt:** What is creativity when AI can generate endlessly? Where is the human in generative work?

In my opinion, creativity is more than simply generating ideas or producing something new; it also involves personal experiences, emotions, and making meaningful decisions. A person creates something because it means something to them, because of a memory, a feeling, or an idea they want others to understand, and AI does not have those reasons of its own. Even though AI can generate endless content, I think the human role is still important because people decide what they want to create, how to guide the AI, and which results are worth keeping. When building the bot, my experience showed me that I could influence the output by giving it instructions and adjusting my prompts, but I was not always fully in control of what it produced. Sometimes the bot generated unexpected responses that did not match what I originally imagined. Those unexpected results meant I had to decide what to keep, what to change, and what to leave out. This made me realize that working with AI is a collaboration between human direction and machine generation. The AI can produce the material, but the person gives it a purpose. Ultimately, I believe creativity still depends on human judgment, intention, and the ability to give meaning to what is created.

## Attribution & AI Use
- Tools used: Twine, Claude
- AI prompts (summary): Asked Claude to help brainstorm the game, draft a passage map and interview dialogue, and write the code for the story.
- What AI generated: The first passage map, draft dialogue, and the initial code.
- What you changed or decided: I kept the core mechanic, passage structure, and ending logic; wrote the passages, storyline, and outcomes myself; fixed the connections between passages after a playtest; and wrote the design notes, artist statement, and reflection.
