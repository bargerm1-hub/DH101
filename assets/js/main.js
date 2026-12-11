/**
 * DH 101 - SCI-FI 16-BIT TERMINAL ENGINE
 * Spring 2026 // Digital Humanities in the Age of AI
 */

(function () {
  'use strict';

  /* ==========================================================================
     AUDIO SYNTHESIZER (16-BIT RETRO SFX VIA WEB AUDIO API)
     ========================================================================== */
  class RetroAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = localStorage.getItem('dh101_sfx') !== 'false';
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem('dh101_sfx', this.enabled);
      if (this.enabled) {
        this.init();
        this.playPowerUp();
      }
      return this.enabled;
    }

    playTone(freq, type = 'square', duration = 0.08, startVol = 0.1, endFreq = null) {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        if (endFreq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + duration);
        }

        gain.gain.setValueAtTime(startVol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (e) {
        // Audio error silent fallback
      }
    }

    playClick() {
      this.playTone(880, 'square', 0.04, 0.08, 440);
    }

    playSelect() {
      this.playTone(523.25, 'triangle', 0.06, 0.1, 784);
    }

    playChirp() {
      this.playTone(987.77, 'square', 0.05, 0.07, 1318.5);
    }

    playPowerUp() {
      if (!this.enabled) return;
      this.init();
      const notes = [261.63, 329.63, 392.00, 523.25];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 'square', 0.08, 0.08), idx * 60);
      });
    }

    playWarp() {
      if (!this.enabled) return;
      this.init();
      this.playTone(300, 'sawtooth', 0.25, 0.09, 1200);
    }
  }

  const sfx = new RetroAudioEngine();

  /* ==========================================================================
     16-BIT PARALLAX STARFIELD CANVAS
     ========================================================================== */
  class Starfield {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.stars = [];
      this.count = 140;
      this.animId = null;

      this.resize();
      this.initStars();
      this.bindEvents();
      this.start();
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }

    initStars() {
      this.stars = [];
      for (let i = 0; i < this.count; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: Math.floor(Math.random() * 3) + 1, // 1 to 3px square pixels
          speed: (Math.random() * 0.4) + 0.1,
          layer: Math.floor(Math.random() * 3),
          alpha: Math.random() * 0.8 + 0.2,
          twinkleSpeed: Math.random() * 0.03 + 0.01
        });
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.resize();
        this.initStars();
      });
    }

    draw() {
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (let s of this.stars) {
        // Move star down
        s.y += s.speed * (s.layer + 1) * 0.6;
        if (s.y > this.height) {
          s.y = 0;
          s.x = Math.random() * this.width;
        }

        // Twinkle
        s.alpha += s.twinkleSpeed;
        if (s.alpha > 1 || s.alpha < 0.2) {
          s.twinkleSpeed = -s.twinkleSpeed;
        }

        let color = '#00f0ff';
        if (s.layer === 0) color = '#ffffff';
        else if (s.layer === 1) color = '#00f0ff';
        else color = '#ff007f';

        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = Math.max(0.1, Math.min(1, s.alpha));
        // Draw 16-bit square pixel
        this.ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.size, s.size);
      }

      this.ctx.globalAlpha = 1.0;
      this.animId = requestAnimationFrame(() => this.draw());
    }

    start() {
      if (!this.animId) this.draw();
    }
  }

  /* ==========================================================================
     LIGHTWEIGHT ROBUST MARKDOWN PARSER
     ========================================================================== */
  function parseMarkdown(md) {
    if (!md) return '';

    let html = md;

    // Normalize line endings
    html = html.replace(/\r\n/g, '\n');

    // Code blocks ```code```
    html = html.replace(/```([a-z0-9]*)\n([\s\S]*?)```/gm, function (match, lang, code) {
      const escaped = code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<pre><code class="language-${lang}">${escaped}</code></pre>`;
    });

    // Inline code `code`
    html = html.replace(/`([^`]+)`/g, function (match, code) {
      const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `<code>${escaped}</code>`;
    });

    // Blockquotes > quote
    html = html.replace(/^>\s+(.+)$/gm, '<blockquote>$1</blockquote>');

    // Headers #, ##, ###, ####
    html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Horizontal Rule
    html = html.replace(/^---$/gm, '<hr />');

    // Images ![alt](url)
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy" />');

    // Links [text](url)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // Bold & Italic
    html = html.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

    // Tables
    html = html.replace(/^\|(.+)\|$/gm, function (match) {
      if (match.includes('---')) return '<table-sep>';
      const cells = match.split('|').slice(1, -1);
      const row = cells.map(c => `<td>${c.trim()}</td>`).join('');
      return `<tr>${row}</tr>`;
    });
    html = html.replace(/(?:<tr>(?:<td>.+<\/td>)+<\/tr>\s*)+/g, function (tableMatch) {
      let clean = tableMatch.replace(/<table-sep>/g, '');
      // Promote first tr to th
      clean = clean.replace(/<tr><td>/i, '<tr><th>').replace(/<\/td><td>/gi, '</th><th>').replace(/<\/td><\/tr>/i, '</th></tr>');
      return `<table>${clean}</table>`;
    });

    // Unordered lists - item
    html = html.replace(/^\s*-\s+\[ \]\s+(.+)$/gm, '<li class="task-item"><span class="badge-16bit">[ ]</span> $1</li>');
    html = html.replace(/^\s*-\s+\[x\]\s+(.+)$/gm, '<li class="task-item"><span class="badge-16bit green">[✓]</span> $1</li>');
    html = html.replace(/^\s*-\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>(?:[\s\S]*?)<\/li>)+/g, '<ul>$&</ul>');

    // Ordered lists 1. item
    html = html.replace(/^\s*\d+\.\s+(.+)$/gm, '<li>$1</li>');

    // Paragraphs
    const blocks = html.split(/\n\s*\n/);
    const parsedBlocks = blocks.map(block => {
      block = block.trim();
      if (!block) return '';
      if (/^(<h|<ul|<ol|<pre|<blockquote|<table|<hr|<div)/i.test(block)) {
        return block;
      }
      return `<p>${block.replace(/\n/g, '<br />')}</p>`;
    });

    return parsedBlocks.join('\n');
  }

  /* ==========================================================================
     DATA REPOSITORY INDEX (BUILT-IN FOR OFFLINE & FILE:// RELIABILITY)
     ========================================================================== */
  const REPO_DATA = {
    makes: [
      {
        id: 'week01',
        title: 'Week 1 – Reverse Engineering',
        topic: 'Reverse Engineering',
        status: 'VERIFIED',
        badge: 'WEEK 01',
        file: 'makes/week01.md',
        artifactTitle: 'Week 1 Make: Reverse-Engineering a DH / AI Project',
        artifactDoc: `# Week 1 Make: Reverse-Engineering a DH / AI Project

**Project Chosen:** *Mapping the Republic of Letters* ([republicofletters.stanford.edu](http://republicofletters.stanford.edu))

## 1. What Is Being Made?

**What is the output of this project?**
A map that is meant to layout the history and structure of the known, and unknown, history of data, knowledge, and other aspects of time.

**What experience does it create for the user?**
It is meant to create an extensive look at what has been discovered and learned throughout history, even before the times of discovery through our modern technology. What once took books and physical records now is accessible through virtual technology and the internet.

## 2. What Is the Project Made *From*? (Data)

**What counts as “data” here?**
Past and present knowledge of history, specifically the republic of letters, and what can be archived as breakthroughs in the aspects of science, history, etc. Mainly what can be accessed from the past that once took scouring a library, to now only takes a search on a virtual database.

**Where does it come from?**
Past pieces of work like literature, research, and things that were recorded to better understand the world we live in, have been transferred from being hardcopy pieces to virtual documents with easier access. In the case of the article they focused on past historical figures writing letters, as well as mapping out the history of such significant letters.

**What seems missing or excluded?**
The article highlights that not all aspects of history have been perfectly recorded, so much of what has happened in history is up for interpretation by those in the present due to the fact that written history is not quantitative data, it is qualitative and up for interpretation.

## 3. Tools, Algorithms, or Systems

**What software, platforms, or models are involved?**
The use of past texts, whether it is literature, academic records, research, etc., and turning them virtual to both preserve them and make the information more accessible. The article refers to this transfer as “big data”, and says that the making of big data helps to connect history, and make it “filtered, plotted, measured, parsed, and visualized.” (Edelstein).

**Is AI used? If yes, where in the process?**
AI was not mentioned in this project.

**What steps feel automated vs. guided?**
The majority of this process seems guided, I feel it would be much harder to feel automated when trying to transfer significant documents from hard copy, depending on the condition, to then being virtual where it is preserved and more accessible.

## 4. Human Labor & Decisions

**Who likely collected the data?**
To achieve what this project has done there were likely many active members in the process of preserving the historical documents that were made virtual to better accessibility. Depending on how the documents were made virtual, the process could have taken much longer than anticipated. The letters that were studied were discovered and preserved by historians knowing of the importance of those who were involved with writing the letters.

**Who cleaned, categorized, or interpreted it?**
The authors and producers of the article were not responsible for virtualizing the documents, but they were the ones to try and make maps and visualizations to visualize history and the many significance of what these historical marks mean. Their visuals range from the total historical correspondence of Benjamin Franklin, all the way to British Grand Tour travelers in Italy through a time chart. The point was not just visualizing, but understanding the Republic of Letters in a historical context.

**Where do you see human judgment shaping the outcome?**
A lot of what they mention is the perception of history. These projects can get as many historical documents and artifacts as they can, but we will never be able to fully understand history to the extent of living in it. No matter how many times these letters are divulged and interpreted, our perception of them will likely not match the perception when they were originally written.

## 5. Design as Argument

**How do visual or interface choices shape meaning?**
If you were to give someone a set of pieces to read and have them to interpret what it all means, you will likely receive a much different response than showing someone a visual aid that covers what all these pieces are trying to say. The visualization is a major helper in picking up the “why” behind the “what?” in the eyes of history.

**What does the project make easy to see?**
The project uses many historical examples to show that the visualization/mapping of history is an easier and more efficient way to gain better perception on what the historical information actually means. All in all, the project supports that visualizing information with an aid is more effective to gain better perspective.

**What does it make hard to see?**
Like all historical information, when it involves the far past in history we can never truly understand what is covered since we weren’t living in that time or understand what it was like to live in that time. We can form our own perceptions and opinions on what all the information means but there is not definitive right or wrong answer on the perception of history. The letters and mapping all have so much historical significance, but what makes them so interesting is the unknown aspects behind their history.

## Project Reflection

> What counts as “making” in this project? What changes when machines participate in making?

The work of Edelstein and company was meant to both gain better access to historical information, like literature, research, etc., as well as help map and visualize the true meaning behind this history of the Republic of Letters. The letters that were researched had been made centuries in advance, it was the making of the visuals and mapping that was done by the research team. There was no use of Artificial Intelligence, but there is recurring usage of machines to help create these mappings of history, the creation of which is done by the researchers using machines as tools.

To respond to the prompt, the idea of the “making” in this project was the researchers creating these sets, with the help of modern machines like online programs to help with the visual aspect to better understand the information. If these researchers were to have been using AI to generate these visuals it would have changed the idea of what making this project actually means. When the researchers use technology as an aid, rather than a generator, it would have challenged the thought of who is responsible for interpreting and mapping this important time in history.

The article was published in 2017, a time with less usage of AI than currently in 2026. Had this project been done in this age of AI, I hypothesize that the methodology of mapping the Republic of Letters would have taken a much different course than it did here.`,
        content: `## The Artifact\n**Project chosen:** *Mapping the Republic of Letters* (republicofletters.stanford.edu)\n\nA reverse-engineering breakdown of a DH project covering what is being made, what data it is made from, the tools and systems behind it, the human labor and decisions involved, and how its design works as an argument. Open the full document in the artifact panel above.\n\n## Process Notes\n**How did you make this?**\nUsing past literature, artifacts, etc. to piece together history itself, but still leave interpretation up to the viewer of all the given information.\n\n**What tools did you use?**\nPast literature and pieces of history that can be used to interpret what has been in the past.\n\n## Reflection\n> What counts as “making” in the age of AI? What might be gained/lost when machines participate in making?\n\nThe idea of "making" in the age of AI is creating something through combinations of human ideas, decisions, and technologies. AI usage can be considered part of the making process because it generates images, writing, designs, and other aspects of work. However, humans are still responsible for the final product and how what they make can be used, regardless of the involvement of AI. The person using the AI still chooses what to make, how to describe it, and which results are good enough to keep. When machines participate in generating material, it makes it more efficient, sometimes even more creative, all in a shorter amount of time than the workload would normally take. AI often can create possibilities that humans may fail to consider, meaning it comes with great opportunities to better work. At the same time, something can be lost when machines are dominating the creative process. Human judgment, creativity, and a personal sense of ownership are less clear when AI is used as a complete generator rather than as a tool or aid for the product. If a person only types a short request and accepts whatever comes back, it is hard to say they really made it. For me, making in the age of AI still depends on how much of the thinking and deciding the human actually does.`
      },
      {
        id: 'week02',
        title: 'Week 2 – Pattern & Humanity',
        topic: 'Pattern & Humanity',
        status: 'VERIFIED',
        badge: 'WEEK 02',
        file: 'makes/week02.md',
        artifactTitle: 'AI Selfie: Original vs. Canva AI Renditions',
        artifactDoc: `# AI Selfie

**Tools:** Canva AI, computer camera.

![Original webcam selfie taken from the shoulders up](assets/images/week02-original-selfie.jpg)
*Original image: a normal selfie taken on my computer camera, from the shoulders up.*

![First Canva AI rendition showing me taking a selfie with a phone in a conference room](assets/images/week02-ai-render-1.jpg)
*AI rendition 1: prompted to show me taking the selfie from a different angle.*

![Second Canva AI rendition showing me from behind holding a phone, seated at a conference table](assets/images/week02-ai-render-2.jpg)
*AI rendition 2: prompted to show the same scene from the corner of the room.*

The first image that I used as my base to upload to the AI, just a normal selfie where I can see myself from the shoulders up with little to no emotion expressed on my face. The first upload I did to Canva AI, I prompted the AI to create a picture of me taking the selfie, but from a different angle. The AI assumed that I had taken the photo on a phone due to the fact that in both renditions of the photo it shows an image of me taking the photo with a cellphone, even though it was originally taken on my computer. The first rendition of the photo by the AI did a great job of making an assumption on what the rest of my shirt looked like, as well as making my body structure very similar to the real thing. One of the main flaws made by the AI was the assumption of what the rest of the room looked like, by showing the chairs and table behind me that were not originally there.

The second photo I originally asked for the AI to take what it made in the second photo and make a picture of me taking that selfie but with an angle from the corner of the room. What came from this prompt is not quite what I was hoping for, as all it seemed to do was rotate my position rather than rotate the position of where the picture is taken from. The AI still used these chairs and tables behind me as if I were in a conference room, likely assuming that the clear drawing panels behind me were indications of the room being a conference room. The AI still did a remarkable job of making my hair, clothes, and body structure resemble what I looked like, all while just building off of an image of me from the shoulders and above.

Both images had a common theme, guessing or making assumptions in the face of the unknown. I saw myself in the images where I was expecting to see myself since they were in the original images, from the shoulders and below it looks realistic, yet when I really focus on it it becomes clear that the AI is guessing. This goes back to the idea of identity through AI. I see myself in the original aspects, yet in the face of what is unknown I don’t see myself as much in what the AI is guessing, like my body structure, my hair characteristics, etc.`,
        content: `## The Artifact
**AI Selfie:** an experiment using Canva AI to re-imagine a webcam selfie from new camera angles, then comparing what the AI got right against what it had to guess. Open the document in the artifact panel above to see the original photo, both AI renditions, and my analysis.

## Process Notes
**How did you make this?**
I took a plain selfie on my computer camera and uploaded it to Canva AI. I prompted it to create a picture of me taking the selfie from a different angle, then prompted it again to show that new image from the corner of the room. I compared each rendition against the original to see what the AI reproduced and what it invented.

**What tools did you use?**
Canva AI and my computer camera.

**What decisions did you make?**
I used a neutral, shoulders-up selfie as the base so I could see how the AI filled in everything outside the frame. I built the second prompt off of the first AI rendition instead of the original photo, and I judged both results on how much of "me" survived versus how much the AI had to guess.

## Reflection
> Can AI help us define what it means to be human, or does it reduce us to patterns?

AI can help us define what it means to be human, but only if we treat its patterns as a mirror rather than a final answer. AI is good at recognizing patterns in language, behavior, and culture, which can reveal our fears, values, contradictions, and ways of making meaning. However, humans are more than their patterns because we can recognize them, challenge them, change them, and make choices that surprise even ourselves. AI may help describe how humans tend to be, but the question of what we should become is still ours to answer. In that sense, AI can show us what we already do, but it cannot tell us what those habits mean or whether we should keep them. The usage of AI consistently can be seen as a clear differentiator to the whole idea of humanizing work, a set of work generated by AI is much more likely to consist of patterns and consistencies than a set of the same work that only uses AI as a helper rather than a generator. Writing that leans fully on AI often sounds smooth but generic, because it repeats the most common patterns instead of a person's own voice. AI as an aid helps instill the humanized aspect as opposed to strictly generated work. That is why I think AI only reduces us to patterns when we let it do all of the work.

## Attribution & AI Use
- Tools used: Canva AI, computer camera
- AI prompts (summary): (1) Create a picture of me taking this selfie from a different angle. (2) Take that image and show me taking the selfie from an angle in the corner of the room.
- What AI generated: Both edited images, including the phone in my hand, the rest of my shirt and body, and the conference room background (chairs, table, window).
- What you changed or decided: I took the original photo, wrote the prompts, chose to build the second prompt off the first rendition, and wrote the analysis and reflection.`
      },
      {
        id: 'week03',
        title: 'Week 3 – Selfie & Identity',
        topic: 'Selfie & Identity',
        status: 'VERIFIED',
        badge: 'WEEK 03',
        file: 'makes/week03.md',
        artifactTitle: 'AI Comic: A Day in Motion',
        artifactDoc: `# AI Comic: A Day in Motion

**Tools used:** Canva AI

![Six-panel Canva AI comic titled A Day in Motion: 1. Start strong, 2. One set at a time, 3. Learn the structure, 4. Find the story in the data, 5. Keep going, 6. A full day, well spent](assets/images/week03-ai-comic.jpg)

The prompt I originally used was to make a comic going through my average day, I specified my 3 typical classes including anatomy, digital humanities, and statistics, as well as to include my weights workout in the morning before class. I also specified to use a style that is animated yet resembles reality, in other words to not exaggerate the animation style.

I felt that the biggest flaw in the system, that was also my fault slightly, was that I didn’t specify things I was looking for like dialogue, a real storyline, or any actual creative contributions other than describing what an average day would look like. The actual story part of it was very bland, given that I failed to specify the actual story aspect of the comic. This comic helped me realize and reiterate the fact that AI isn’t creative in narrative as much as it is just a generator for precisely what it is given to work with. If specifics and minute details are not clearly highlighted in a prompt by a user of AI, the chances of the user seeing these small mishaps grows significantly. There is no reason to believe that AI is thinking on it’s own when clearly the system needs all details spelled out for it in specific fashion in order to get a preferred product.

This project essentially adds on to the fact that AI lacks the human creativity of how to do things like tell a story, create a narrative, or design a humanistic experience.`,
        content: `## The Artifact
**AI Comic, "A Day in Motion":** a six-panel comic generated with Canva AI from a prompt describing my average day: a morning weights workout followed by my anatomy, digital humanities, and statistics classes. Open the document in the artifact panel above to see the comic and my analysis.

## Process Notes
**How did you make this?**
I wrote a single prompt for Canva AI describing my average day, listing my three classes (anatomy, digital humanities, and statistics) and my morning weights workout, and asked for a style that is animated but still resembles reality. I then evaluated the comic it produced, especially its storytelling.

**What tools did you use?**
Canva AI.

**What decisions did you make?**
I chose to describe my real daily routine and to keep the art style realistic rather than exaggerated. I did not specify dialogue or a storyline, which turned out to be the main weakness of the result: the comic follows my schedule, but the story itself is bland.

## Reflection
> What does “authenticity” mean when identity is co-constructed with AI?

When identity is co-constructed with AI, the idea of authenticity is seen through the process of construction through AI. In other words, when making something with the use of artificial intelligence as a generator or an aid it is not the use of the AI that makes it not authentic, what would make the product more inauthentic is when it is a complete generation of the AI without actual instruction from the user. AI is a great tool to help make the process of making something easier, but when using it as a complete generator to do all work with slight instructions from the user it seems much less authentic than using detailed prompts, specific instructions, and guided material for the AI to just put it into action/production. The difference is in who is making the choices. When a person decides the purpose, the details, and the final edits, the product still reflects who they are, even if AI helped build it. All in all, the main idea of authenticity through AI is detailed through the process of using it, and the instructions given of how to make the final product with tools like AI. Authenticity does not mean avoiding AI completely; it means the person stays responsible for the ideas and can honestly say the result represents them.

## Attribution & AI Use
- Tools used: Canva AI
- AI prompts (summary): Make a comic of my average day, including my morning weights workout and my anatomy, digital humanities, and statistics classes, in an animated style that resembles reality without exaggeration.
- What AI generated: The entire six-panel comic, including the title "A Day in Motion," the panel captions, the artwork, and the background characters and settings.
- What you changed or decided: I wrote the prompt, chose the content (my real routine) and the realistic art style, and wrote the analysis and reflection.`
      },
      {
        id: 'week04',
        title: 'Week 4 – Comic & Storytelling',
        topic: 'Comic & Storytelling',
        status: 'VERIFIED',
        badge: 'WEEK 04',
        file: 'makes/week04.md',
        artifactTitle: 'AI GIF: Basketball Player',
        artifactDoc: `# AI GIF: Basketball Player

**Tools used:** Canva AI was used to make the GIF.

![Still frame from the Canva AI GIF: a smiling basketball player in a red number 11 jersey with garbled lettering, standing in a dim arena with a scoreboard of unreadable text](assets/images/week04-ai-gif-frame.jpg)
*Still frame from the GIF.*

One of the main things I found while doing this project is that when using AI there is a significant difference in an image versus a moving image like a GIF. I still haven’t been able to make the gif able to move while on this document, but when looking at it as an image itself it is less noticeable that the image was constructed with AI. However, once the image starts moving it is made very obvious that the entire thing was made while using lots of AI. Some of the dead giveaways are the words spelled on the players jersey, the way the player moves when shooting the basketball, as well as the environmental factors in that the surrounding arena does not look like a normal arena where most basketball is played. When I told the AI to make the gif some of the main things I asked for was for the player to be talking while shooting a basketball, but the movements that the AI made were clearly not what a normal moving basketball player would look like. It is very similar to making the AI selfie, in the aspect that the instructions for the construction of the piece needs to be very specific and there is lots of room for margin of error.`,
        content: `## The Artifact
**AI GIF:** a short animated clip generated with Canva AI of a basketball player talking while shooting a basketball, used to compare how convincing AI is in a still image versus a moving one. Open the document in the artifact panel above to see a frame from the GIF and my analysis.

## Process Notes
**How did you make this?**
I prompted Canva AI to make a GIF of a basketball player talking while shooting a basketball. I then compared how the result looked as a still image with how it looked once it was moving, and noted the giveaways that it was AI-made.

**What tools did you use?**
Canva AI.

**What decisions did you make?**
I chose a subject with a lot of motion (a player shooting while talking) to test how well the AI handles movement. I focused my analysis on the dead giveaways: the misspelled words on the jersey, the unnatural shooting motion, and an arena that doesn't look like a normal basketball arena.

## Reflection
> Is AI a collaborator, tool, or plagiarist in storytelling?

When using AI in storytelling its role is all dependent on the ways it is used. If AI is used in the case of storytelling as a generator that can change the influence it has on the story. In most instances AI is just a tool to maybe expand on an idea, or reword it in a way that would make it sound better. For example, a writer might ask AI to suggest a few different openings, fix awkward sentences, or help describe a setting more clearly, while the plot, characters, and meaning still come from the writer. In that situation AI is closer to a tool, or at most a collaborator, because the writer is still making the important decisions and can accept or reject what it offers. However, using it in a way where it is doing the actual constructing of the story that would make it less of a tool and more of a generator making it more like a plagiarist. AI learns to write stories from the work of many human authors, so when it builds a whole story it is often recombining their ideas and styles without giving them credit. If a person then presents that story as their own, they are taking credit for work that neither they nor the AI truly originated. That is why I think the line between tool and plagiarist depends on who is actually telling the story.

## Attribution & AI Use
- Tools used: Canva AI
- AI prompts (summary): Make a GIF of a basketball player talking while shooting a basketball.
- What AI generated: The entire GIF, including the player, the player's movement, the jersey lettering, and the arena and scoreboard.
- What you changed or decided: I wrote the prompt, chose the subject to test AI motion, identified the giveaways, and wrote the analysis and reflection.`
      },
      {
        id: 'week05',
        title: 'Week 5 – GIF & Remix Culture',
        topic: 'GIF & Remix Culture',
        status: 'VERIFIED',
        badge: 'WEEK 05',
        file: 'makes/week05.md',
        artifactTitle: 'Chat vs. Voyant: Analyzing "I Have a Dream"',
        artifactDoc: `### Chat vs. Voyant: Analyzing “I Have a Dream”

**Tools used:** ChatGPT, Voyant Tools

**Input text:** An excerpt of Martin Luther King Jr.’s “I Have a Dream” speech, delivered at the March on Washington for Jobs and Freedom on August 28, 1963. The speech is still under copyright, so the full text I used is not reproduced here.

#### Voyant Tools Results

![Voyant Tools dashboard for the speech: a Cirrus word cloud led by freedom, negro, dream, ring, and day; the Reader panel; a Trends graph; and a Summary panel](assets/images/week05-voyant-results.jpg)
*Voyant Tools dashboard for the speech.*

Voyant’s summary: the corpus has 1 document with 1,654 total words and 538 unique word forms. Vocabulary density 0.325, readability index 8.327, average 19.9 words per sentence. Most frequent words: freedom (20), negro (13), let (13), ring (12), day (12).

#### ChatGPT’s Analysis

The analysis below is ChatGPT’s output, reproduced as it was returned.

**1. Introduction and historical context**

The text is an excerpt from “I Have a Dream,” a speech delivered by Dr. Martin Luther King Jr. on August 28, 1963, during the March on Washington for Jobs and Freedom. King delivered the speech at a time when African Americans continued to face racial segregation, discrimination, poverty, and restrictions on voting rights, despite the abolition of slavery a century earlier.

The central purpose of the speech is to demand racial equality, freedom, justice, and the fulfillment of America’s democratic promises. King argues that the United States has failed to provide equal rights to African Americans, but he expresses hope that the nation can overcome racism through peaceful protest, unity, and collective action.

The speech moves from describing the injustice of the past and present to demanding immediate change, and finally to imagining a future in which all people can live together in freedom and equality.

**2. Main themes**

**A. Racial injustice and inequality**

One of the most important themes is the continuing oppression of African Americans, even one hundred years after the Emancipation Proclamation. King emphasizes this injustice through repetition:

> “One hundred years later, the Negro still is not free.”

The repetition of “One hundred years later” highlights the contrast between the promise of emancipation and the reality of continued discrimination. Although slavery had legally ended, African Americans still experienced segregation, poverty, exclusion, and unequal treatment.

King also uses powerful images to describe their situation:

- “The manacles of segregation” suggests that segregation functions like chains that restrict freedom.
- “The chains of discrimination” emphasizes the continuing limitations placed on African Americans.
- “A lonely island of poverty in the midst of a vast ocean of material prosperity” illustrates the contrast between American wealth and the economic exclusion of Black communities.

These images help the audience understand that freedom must mean more than the formal abolition of slavery. It must also include social, political, and economic equality.

**B. Freedom and justice**

Freedom and justice are the central goals of the speech. King argues that America has failed to fulfill the promises expressed in the Declaration of Independence and the Constitution. He states:

> “We hold these truths to be self-evident, that all men are created equal.”

By referring to America's founding ideals, King appeals to the nation's own principles. Rather than presenting equality as a new or foreign idea, he argues that it is a fundamental promise that the country has already made.

The speech therefore presents the civil rights movement as a struggle to make American ideals a reality for everyone.

**C. Hope and the American Dream**

Hope becomes increasingly important as the speech progresses. King acknowledges the suffering of African Americans but refuses to accept that injustice must continue indefinitely. He declares:

> “I have a dream that one day this nation will rise up and live out the true meaning of its creed.”

The phrase “I have a dream” introduces a vision of a future in which people are judged by their character rather than their skin color. King's dream includes:

- Equal opportunities and rights for all citizens.
- An end to racial discrimination and segregation.
- Brotherhood between Black and white Americans.
- A better future for children.
- A nation that genuinely follows its principles of freedom and equality.

The American Dream is therefore presented as a promise that has not yet been fully achieved. King hopes to transform it from an ideal into a lived reality.

**D. Nonviolence and dignity**

King insists that the struggle for equality must be conducted peacefully and with dignity. He warns:

> “Let us not seek to satisfy our thirst for freedom by drinking from the cup of bitterness and hatred.”

The contrast between “freedom” and “bitterness and hatred” shows that the pursuit of justice must not become an excuse for revenge. King encourages protesters to resist oppression without losing their moral principles. He also states:

> “We must forever conduct our struggle on the high plane of dignity and discipline.”

This demonstrates his belief in disciplined, nonviolent resistance. He calls for courage and determination while rejecting physical violence and racial hatred.

Importantly, nonviolence does not mean passivity. King demands immediate change and insists that people must continue protesting until their rights are recognized.

**E. Unity and brotherhood**

Another major theme is the idea that freedom must be shared by all people. King explains:

> “We cannot walk alone.”

This short statement emphasizes the importance of solidarity. The civil rights movement cannot succeed through isolation; it requires cooperation between African Americans and people of other racial backgrounds who support equality.

Later, King imagines Black and white children joining hands as “sisters and brothers.” This image represents a society in which racial divisions no longer determine people's relationships or opportunities.

His vision ultimately extends beyond race to include different religious communities, as shown in his reference to “Jews and Gentiles, Protestants and Catholics.”

The message is that genuine freedom benefits the whole nation, not only one group.

**3. Literary and rhetorical devices**

King uses several rhetorical techniques to make his speech memorable, persuasive, and emotionally powerful.

**Repetition (anaphora):** King repeatedly uses the same words at the beginning of successive clauses or sentences. Examples:

- “One hundred years later”
- “I have a dream”
- “We can never be satisfied”
- “Let freedom ring”

Effect: Repetition creates rhythm, emphasizes key ideas, and makes the speech easier to remember. It also builds emotional intensity, especially when King moves from describing injustice to expressing hope.

**Metaphor:** King uses metaphors to make abstract political and social problems easier to visualize. Examples:

- “A bad check” represents America's failure to honor its promises.
- “The mountain of despair” represents the overwhelming difficulties faced by oppressed people.
- “A stone of hope” represents the possibility of overcoming those difficulties.

Effect: These comparisons turn complicated ideas about discrimination and justice into concrete images that the audience can understand and remember.

**Imagery and symbolism:** King frequently contrasts darkness and light. Examples:

- “The long night of their captivity”
- “The sunlit path of racial justice”
- “The bright day of justice”

Effect: Darkness symbolizes oppression, suffering, and exclusion, while light symbolizes freedom, hope, and a better future. This contrast helps the audience imagine racial equality as a movement from suffering toward liberation.

**Allusion:** King refers to important historical, political, and religious texts. Examples:

- The Emancipation Proclamation.
- The Declaration of Independence.
- The Bible, particularly the imagery of valleys being raised and mountains being lowered.
- The patriotic song “My Country, ’Tis of Thee.”

Effect: These references connect the civil rights movement to America's founding ideals and widely recognized religious traditions. They make his argument relevant to audiences who value democracy, patriotism, and faith.

**Parallelism:** Parallelism occurs when phrases or sentences follow similar grammatical structures. Example:

> “To work together, to pray together, to struggle together, to go to jail together, to stand up for freedom together.”

Effect: The repeated structure creates a strong rhythm and emphasizes collective responsibility. It suggests that equality requires people to support one another through both sacrifice and action.

**Biblical language and allusion:** King declares:

> “Justice rolls down like waters and righteousness like a mighty stream.”

This image draws on the biblical Book of Amos. The flowing water symbolizes justice as a powerful force that should spread throughout society.

Effect: Religious language gives King's argument moral authority and connects the struggle for civil rights with the idea of a higher moral law.

**4. The “bad check” metaphor**

One of the most significant sections is King's comparison of America's founding promises to a financial agreement.

He explains that the Constitution and Declaration of Independence established a “promissory note” guaranteeing rights to all Americans. However, the country has failed to provide those rights equally. The key quotation is:

> “America has given the Negro people a bad check, a check that has come back marked ‘insufficient funds.’”

This metaphor works on several levels:

- The check represents America's promise of equality and freedom.
- The bank represents the country's institutions and capacity to deliver justice.
- Insufficient funds represents the failure to provide African Americans with the rights they were promised.

The metaphor is particularly effective because it presents equality as something Americans are already entitled to, rather than something they must beg the nation to provide. King then rejects the idea that justice is impossible:

> “We refuse to believe that the bank of justice is bankrupt.”

This shift from a failed promise to renewed confidence introduces hope and strengthens his demand for immediate action.

**5. Tone and mood**

The tone of the speech changes as King develops his argument.

| Stage | Tone | Purpose |
| --- | --- | --- |
| Beginning | Serious and dignified | Establishes the historical importance of the occasion. |
| Description of injustice | Critical and urgent | Exposes the gap between American ideals and reality. |
| Call for action | Determined and forceful | Demands immediate progress rather than gradual change. |
| Discussion of nonviolence | Moral and disciplined | Encourages peaceful resistance and rejects hatred. |
| “I have a dream” section | Hopeful and inspirational | Presents a vision of racial equality and brotherhood. |
| Final section | Triumphant and celebratory | Builds toward the promise of freedom for everyone. |

The audience's mood is intended to change as well. King encourages listeners to feel the seriousness of racial injustice, recognize their responsibility to act, and believe that a more equal society is possible.

**6. The importance of “Now is the time”**

King repeatedly insists that the country cannot postpone racial equality. He declares:

> “Now is the time to make real the promises of democracy.”

The phrase “Now is the time” is an example of anaphora. Its repetition creates urgency and rejects the argument that African Americans should wait patiently for change.

King also criticizes “the tranquilizing drug of gradualism.” This metaphor suggests that slow progress can make society complacent, allowing injustice to continue while people become comfortable with promises of future reform.

The significance of this section is that King combines hope with a demand for action. He does not simply imagine a better future; he argues that people must work to achieve it in the present.

**7. The structure and development of the speech**

The speech follows a carefully developed progression.

- **Historical background and injustice:** King recalls emancipation and explains why African Americans remain unequal a century later.
- **The demand for justice:** The “bad check” metaphor shows that America has failed to honor its promises. King demands immediate action.
- **Nonviolence and solidarity:** King urges the movement to maintain dignity, reject hatred, and work with those who support equality.
- **The dream of equality:** Repetition, vivid imagery, and references to children and brotherhood create a vision of a racially equal society.
- **The final call for freedom:** The repeated phrase “Let freedom ring” expands the vision across the country, culminating in the declaration “Free at last!”

This structure is effective because King first establishes the problem, then explains why change is necessary, and finally gives his audience a positive vision of what that change could achieve.

**8. Persuasive techniques: ethos, pathos, and logos**

King combines three major forms of persuasion.

**Ethos — credibility and moral authority:** Ethos refers to the speaker's credibility and character. King establishes moral authority by presenting himself as a committed leader of the civil rights movement and by emphasizing dignity, discipline, and nonviolence. His references to the Constitution, the Declaration of Independence, and the Bible also connect his argument to established political and moral traditions.

**Pathos — emotional appeal:** Pathos appeals to the audience's feelings. King uses emotionally charged descriptions of suffering, including police brutality, poverty, and children being denied dignity because of racial segregation. His description of his children also makes the issue personal:

> “My four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character.”

This example appeals to parental love and the desire for a fair future. It makes the consequences of racism understandable beyond the immediate political context.

**Logos — logical reasoning:** Logos appeals to logic and reason. King builds a logical argument by comparing the country's declared principles with its actual treatment of African Americans. His reasoning is that if America promises equal rights to all citizens, it must honor that promise in practice. The contrast between the nation's democratic ideals and racial discrimination exposes a fundamental contradiction.

The “bad check” metaphor makes this argument particularly clear: the nation has made a promise, and African Americans are demanding that the promise be fulfilled.

Together, ethos, pathos, and logos allow King to appeal to his audience's moral beliefs, emotions, and sense of reason.

**9. The significance of the ending**

The speech ends with the repeated phrase:

> “Let freedom ring!”

The repetition transforms the phrase into a powerful collective declaration. By naming different American states, mountains, and regions, King emphasizes that freedom must extend throughout the entire country. The final words are:

> “Free at last! Free at last! Thank God Almighty, we are free at last!”

This ending draws on the language of a spiritual rooted in the African American religious tradition. It expresses relief, faith, and the hope of liberation.

The final declaration also connects the speech's beginning and ending. At first, King describes a nation that has failed to deliver freedom. By the conclusion, he imagines a nation in which freedom has become a reality for everyone.

The ending is therefore both a celebration of hope and a reminder of the work still required to achieve equality.

**10. Overall message and significance**

The main message of “I Have a Dream” is that a nation cannot truly call itself free or democratic while denying equal rights to part of its population.

King challenges America to live up to its founding principles and argues that racial justice must be achieved through immediate action, peaceful resistance, and cooperation between communities.

The speech is significant because it combines a clear political demand with a universal moral vision. Its language is accessible, its images are memorable, and its repeated phrases give it a rhythm that strengthens its emotional impact.

King's vision is not simply a world without racial conflict. It is a society in which people have equal opportunities, children can grow up without racial prejudice, and individuals are judged by their character rather than their skin color.

Ultimately, the speech presents hope not as passive optimism but as a reason to continue struggling for change.

**Conclusion**

Martin Luther King Jr.'s “I Have a Dream” speech is a powerful argument against racial discrimination and a call for freedom, equality, and brotherhood. Through repetition, metaphor, symbolism, biblical allusions, and emotional appeals, King exposes the failure of the United States to fulfill its democratic promises while presenting a hopeful vision of the future.

The contrast between darkness and light, injustice and justice, and despair and hope gives the speech its emotional progression. His insistence on nonviolence shows that resistance can be both forceful and morally disciplined.

The central idea is that equality should not remain an unfulfilled promise: it must become a reality for every person. King's dream challenges both his original audience and later generations to turn the ideals of freedom and justice into action.

#### Project Reflection

I decided to experiment and give both systems a famous speech, Martin Luther King Jr.’s “I Have A Dream” speech, and see if there was any recognition of it, the voyant, I felt, didn’t do any actual improvement of the essay, all it did was show the use of repetition in the speech, yet that is what makes the speech so powerful. And as I expected early on, the ChatGPT system recognized the speech when I asked it to analyze it but it still gave the above response to clarify all that is done well in the speech. Overall it is clear that when looking at both systems analyzing text, all they know is the formatting and the methods, nothing about these results feel like a person who has lived is writing them. The systems can analyze this kind of speech but they will never understand it to the extent of someone that has experienced these hardships that Dr. King Jr. spoke about in his work. The Chat bot clearly recognized recognition, but it didn’t analyze it to how a human could see it as so meaningful and encouraging.`,
        content: `## The Artifact
**Chat vs. Voyant:** I gave two text-analysis systems, ChatGPT and Voyant Tools, the same famous text, Martin Luther King Jr.’s “I Have a Dream” speech (delivered August 28, 1963), and compared what each one could and could not see in it. Open the document in the artifact panel above to see the Voyant results, ChatGPT's full analysis, and my reflection.

## Process Notes
**How did you make this?**
I gave the same text, an excerpt of Martin Luther King Jr.’s “I Have a Dream” speech, to two systems. I loaded it into Voyant Tools to see its word cloud, word frequencies, and trends, and I asked ChatGPT to analyze it. Then I compared the two results with each other and with how a person would understand the speech.

**What tools did you use?**
ChatGPT and Voyant Tools.

**What decisions did you make?**
I chose a famous speech on purpose, to see whether either system would recognize it. I kept ChatGPT’s full analysis so its approach could be compared side by side with Voyant’s numbers, and I judged both on whether they captured what makes the speech meaningful, not just how it is built.

## Reflection
**Prompt:** How does AI alter authorship and remix culture? Who owns AI-made art?

With the use of AI in creating something it is hard to give credit to the human creator that uses AI as a generator to create what gets made, however using AI as a way of generating art does not take the authorship credit away from the person making the piece. Even though the actual labor/work that is done to create the artwork is not done by the person using the AI, but making art with AI is not a simple task as the AI needs proper guidance on what the piece is meant to be seen as. As we have done past projects in class it was made clear that without specific directions and guidance for the AI, the final product from an AI is almost never exactly what is expected when first generated. It often takes several rounds of changing the prompt, choosing between versions, and deciding what to keep before the piece matches what the person imagined. Though the AI is what generates an art to be done, the authorship credit is still good to go to the person utilizing AI to make whatever art is being made. At the same time, ownership is not completely simple, because AI models are trained on the work of many other artists who are not credited. Remix culture has always built on earlier work, but AI makes it much harder to see whose work is being remixed.

## Attribution & AI Use
- Tools used: ChatGPT, Voyant Tools
- AI prompts (summary): Asked ChatGPT to analyze the text of Martin Luther King Jr.’s “I Have a Dream” speech.
- What AI generated: ChatGPT wrote the full analysis shown in the artifact (historical context, themes, rhetorical devices, tone table, and conclusion). Voyant Tools generated the word cloud, frequency counts, trends graph, and summary statistics.
- What you changed or decided: I chose the text and the two tools, ran both analyses, compared them, and wrote the project reflection and weekly reflection.`
      },
      {
        id: 'week06',
        title: 'Week 6 – Text & Distant Reading',
        topic: 'Text & Distant Reading',
        status: 'VERIFIED',
        badge: 'WEEK 06',
        file: 'makes/week06.md',
        artifactTitle: 'AI Map Visual: AI Infrastructure in the United States',
        artifactDoc: `### AI Map Visual: AI Infrastructure in the United States

**Tools:** Google My Maps, AINow articles

**Sources:**
- [AI Data Centers in the United States (2026) | Market Map, 84 Locations, 43.6 GW](https://aidatacenterindex.com/countries/united-states/)
- [Anatomy Of An AI Kill Chain](https://ai-killchain.airwars.org/)

![Google My Maps view of the continental United States covered in map pins: about two thousand blue pins for AI infrastructure sites and several dozen black pins for headquarters, spread across every region of the country](assets/images/week06-ai-infrastructure-map.jpg)
*The map. Blue pins: 2,000 AI infrastructure sites (1,541 data centers, 295 power generation sites, and 164 crypto-mining sites; facility records from Compute Atlas). Black pins: 53 headquarters.*

#### Reflection

Looking at the article and comparing it to the map, the biggest feeling it all gave me was fear. The primary reason all this is so concerning is the way the article is portraying AI, one of the main things looked at was the hypothetical of using AI in military and war-based situations. The scariest part was when the article talked about how the reliance of AI simply for faster results isn’t always going to lead to the right decisions. One of the examples discussed in the article is when countries need to crunch data in times of conflict to derive the most optimal decisions, but it says that an increasing reliance on AI to crunch the data at faster speeds isn’t nearly as efficient at making the decisions. The main reason clearly being the inhuman effect from the system not being a living being. These decisions that the AI system is suggesting is all from strict data, with no clear interpretation or understanding of what all this actually means in the grand scheme of the world.

The main argument being made by the map is that these systems are immeasurably dangerous at this moment in time, yet the map shows the access to major AI infrastructures like data centers and headquarters are already in every corner of our nation. If thinking hypothetically, these sites could bring numerous risks to the people living nearby, as shown by Goodfriend in the article, and yet these companies keep expanding in the country only increasing the risk, only because it is believed that the benefits are bound to outweigh the risks at some point. On a personal standpoint I do not believe these AI companies should be allowed to be as prevalent around the country as other major companies, simply because the concept of AI brings far more concern than other major companies expanding around the U.S.. In summary, the nation’s leaders can’t expect people to live carefree in a nation with AI infrastructure in every corner when at the same time they are the same leaders warning everyone about the catastrophic, even fatal, risks that AI development is bringing to the world.`,
        content: `## The Artifact
**AI Map Visual:** a Google My Maps map of AI infrastructure across the United States, read alongside two articles on AI data centers and military AI, with a reflection on what the map argues. Open the document in the artifact panel above to see the map, the sources, and my reflection.

## Process Notes
**How did you make this?**
I built a map in Google My Maps that plots AI infrastructure across the United States, with one layer for headquarters and one for facilities such as data centers, power generation sites, and crypto-mining sites. I then read two articles, one on AI data centers in the U.S. and one on how AI is used in military decision-making, and compared what they say with what the map shows.

**What tools did you use?**
Google My Maps and the two articles linked above.

**What decisions did you make?**
I chose to show the sheer spread of AI infrastructure across the whole country, so the map makes its argument visually: these sites are already in every corner of the nation. I paired it with an article about AI in warfare to connect where AI physically lives with the risks of how it is used.

## Reflection
**Prompt:** What do we gain/lose when machines “read” literature for us?

When a machine is reading literature for us the clear advantages lie in the structuring consults. Especially AI systems, most machines will have great tips on the ways to implore different methods of writing or styles, just not in a humanized way all the time. A machine can also count words, find patterns, and summarize a long text very quickly, which is useful for seeing the big picture of a book or comparing many texts at once. That leads to what is lost, when using machine systems to analyze literature what is usually lost is the humanized effect. I remember trying to use ChatGPT to try and analyze my college essay that was mainly about a dear story for me the AI was only telling me about where to structure my sentence and kept cutting out parts that would have left the story unfinished. It treated the story as text to be cleaned up, not as an experience that mattered to me. It constantly analyzes but is never understanding what it is analyzing to the extent of the person that it is writing it. That is why I think machine reading works best as a starting point. It can point out structure and patterns, but a human reader is still needed to understand the emotions, memories, and meaning behind the words.

## Attribution & AI Use
- Tools used: Google My Maps
- AI prompts (summary): None. No generative AI was used to make this map.
- What AI generated: Nothing. The map pins come from location data, and the analysis draws on the two linked articles.
- What you changed or decided: I built the map and its layers, chose the articles, and wrote the reflection.`
      },
      {
        id: 'week07',
        title: 'Week 7 – Mapping AI Worlds',
        topic: 'Mapping AI Worlds',
        status: 'VERIFIED',
        badge: 'WEEK 07',
        file: 'makes/week07.md',
        artifactTitle: 'AI Supply Chain Map',
        artifactDoc: `### AI Supply Chain Map

![Network map of the AI supply chain: six colored stage nodes (Natural Elements, Processing/Manufacturing Elements, Infrastructure and Energy Elements, AI Development and Use, Transportation and Distribution, Disposal and Recovery) connected in sequence, each surrounded by gray nodes for the articles and sources used](assets/images/week07-ai-supply-chain-map.png)
*The AI supply chain map. Colored nodes are the six stages of the chain, darkest to lightest; gray nodes are the sources connected to each stage.*

**The chain, stage by stage, with its sources:**
- **Natural Elements:** Critical Minerals Chart of the World, Data Center Minerals, AI on Environment, Natural Minerals Article, Key Materials Article
- **Processing/Manufacturing Elements:** Resource Burden Article, “The Chip Landscape” Article, Supply Chain Article, Semiconductor Chain Article, Competition in AI Article
- **Infrastructure and Energy Elements:** Chips into Hardware Article, Energy and AI Article, Energy Demand from AI Article, AI Lifecycle Article, Energy in AI article
- **AI Development and Use:** Stanford AI Index, EU Policy Article, Politics of AI Supply Chain Article
- **Transportation and Distribution:** AI Supply Chain Article
- **Disposal and Recovery:** E-Waste Article, Global E-Waste Monitor

#### Analysis

I chose the option of the AI Supply Chain, and exploring how the prevalence of AI in the modern world starts from its manufacturing roots. The chain is classified into 6 different steps of the chain, starting with the *Natural Elements* and how they are obtained to continue the chain. Following this step is *Processing and Manufacturing Elements* that include how the technology is turned from raw minerals and materials into the technology that leads to artificial intelligence. This step is followed by *Infrastructure and Energy Elements,* talking about the noticeable changes that are happening currently in the world that relate to AI use in major industries for both convenience and effectiveness. Then there is *AI Development and Use*, immediately followed by *Transportation and Distribution* and finishing with Disposal and Recovery. Some of the noticeable aspects of these connections is that the majority of the articles and documents that are provided do not go over the disposal aspect, and not as much for the transportation and distribution. I found this interesting, especially for the lack of information on AI technology disposal or recycling. This lack of information could be due to many reasons, my hypothesis being that the disposal could be one of the biggest burdens on the environment with entities like data centers and mining sites in the U.S. The majority of the information that was gathered has to do mostly with development and manufacturing of the technology. Now that the prevalence of AI isn’t as scarce in the world, the production process is being covered more to show how AI is made and enhanced throughout time. This map shows that while the technology is based from so many of these natural minerals and elements it is still very burdening on the environment and the world to a point where it is harming more than people realize.

One of the main aspects of power that is revealed by the connections is the data centers and major AI production plants are beyond harmful for the planet and human race, yet their presence in the U.S isn’t hated by every person. Many major companies and people are investing in these machines and technology not because they support the effects, but because the potential profits are immense. The common argument regarding AI is environment vs. profit, while the technology tanks water supply and burdens electric power levels nationally it is still kept around for the potential tech advances and alleged adage of jobs in the work force. This chain shows that while the profits could be legitimate, the environmental burdens coming from production and manufacturing of AI is too harmful to keep around. There wasn’t one article I saw that had legitimate evidence showing an environmental improvement coming from the prevalence of AI.`,
        content: `## The Artifact
**AI Supply Chain Map:** a network map tracing how AI is made, from the natural minerals it starts with through manufacturing, energy, development, distribution, and disposal, with each stage linked to the articles and sources behind it. Open the document in the artifact panel above to see the map, the stages and their sources, and my analysis.

## Process Notes
**How did you make this?**
I chose the AI Supply Chain option and broke the chain into six stages: Natural Elements, Processing/Manufacturing Elements, Infrastructure and Energy Elements, AI Development and Use, Transportation and Distribution, and Disposal and Recovery. I built a network map in Kumu connecting the stages in order, then attached each article and source to the stage it covers.

**What tools did you use?**
Kumu to build the diagram, plus the articles and reports shown on the map (including the Stanford AI Index and the Global E-Waste Monitor).

**What decisions did you make?**
I organized the map around the life cycle of AI hardware, from raw minerals to e-waste, so the gaps would be visible. Seeing how few sources covered transportation and especially disposal became one of the main findings of the project.

## Reflection
**Prompt:** How does AI reshape global geographies of power, labor, and environment?

AI reshapes some of the main structures when utilized highly that was comprised primarily of manual labor that was comprised of human workers. Work that used to depend on people, such as customer service, data entry, and some kinds of writing and design, can now be done partly or fully by AI systems. When major powers use AI as a major contributor to the labor system it takes so much away from the average worker that lost their job from the convenience of AI. The companies and countries that build and own these systems gain more power, while the workers who are replaced often have little say in the change. On top of this the instillment of data centers to maintain the use of AI is taking major tolls on the environment when looking at what it does to water supply, power usage, etc. These data centers are often built in places where land and electricity are cheap, so the local communities deal with the strain on their water and power while the benefits go somewhere else. All this shows that even when AI is more convenient for the overall labor rate, it takes away from the human population the fraction of the job force that AI covers, this making it less fortunate for the world and environment.

## Attribution & AI Use
- Tools used: Kumu, articles and reports on the AI supply chain
- AI prompts (summary): None. This make is a research map built from sources.
- What AI generated: Nothing. The map's structure and connections are my own.
- What you changed or decided: I chose the six stages, selected and sorted the sources, built the map, and wrote the analysis and reflection.`
      },
      {
        id: 'week08',
        title: 'Week 8 – Networks of Knowledge & Power',
        topic: 'Networks of Knowledge & Power',
        status: 'VERIFIED',
        badge: 'WEEK 08',
        file: 'makes/week08.md',
        artifactTitle: 'The Forgetting Song: One Set of Lyrics, Five Genres',
        artifactDoc: `### The Forgetting Song: One Set of Lyrics, Five Genres

**Primary AI used:** [Suno | AI Music](https://suno.com/discover)

**Listen to the five selected songs:**
- [Forgetting song: Country style](https://suno.com/s/k7BWBwqYr4gIEwlb)
- [Forgetting song: Opera style](https://suno.com/s/NDDYPsd3wGgN1ZPN)
- [Forgetting song: Jazz style](https://suno.com/s/1CeRz6gEyfO8VQd3)
- [Forgetting song: Punk Rock style](https://suno.com/s/8RHzhphY0jVq4D6U)
- [Forgetting song: Nu Metal style](https://suno.com/s/CYxC5TsRTgB6rulb)

For all pieces I used the same set of lyrics that seemed humorous, a song about forgetting the song. Each style that was selected was random, as the artist they are all styles I have a basic taste in with real songs. I was hoping to use the exact same lyrics for each song, and then use the most differing genres of music to discover how wide the spectrum of creativity is for the AI when making the songs. Some of the ones that were rejected were the ones with genres or themes that, in my eyes, didn’t push major boundaries on creativity. Some of the things done well in the selected songs were their ability to blend with the genre so well. The AI didn’t do too much with the ones that were selected, the AI kept it simple to the genre and it was very well executed.

#### Process

Suno was the primary AI technology that was used, this deals with generating music in different genres, tones, lyrics, etc. For all of the songs that were generated the same lyrics were prompted for the AI to use as the lyrics for the songs, this was mainly for me to tell if the lyrics were a factor in creativity for the AI or if the change in genre was enough to make the songs as different as they were. In the end it was 16 songs total generated, some being more similar to each other than others. I tried to get all songs to have a very different style to them, primarily by changing the genre of each generated song. One of the main things I found was that when asking the AI to generate the same song in a different genre it lacked the creative aspect of changing up the song for the genre, the go-to move done by the system was to just generate a new instrumental to match the genre and then just keep the same lyrics and nearly keep the same rhythm.

#### Artist Statement

I asked an AI to write songs about forgetting the lyrics to the song. Suno was very capable at the task. In seconds it produced complete, polished tracks in genres from country to opera, with convincing vocals, clean production, and arrangements that matched each style. Technical execution was never the problem. What was missing was intention. The system did not forget anything. When a track “stumbled,” it was performing a stumble it had learned from human recordings, delivered with perfect timing. A song about forgetting, made by a system that cannot forget, is the central irony of this project. The humanized effect was often convincing, but it was imitation rather than experience. The hesitation sounded human because humans made the recordings it learned from. The creativity lived in my decisions. I chose the premise, wrote the lyrics so the forgetting would be audible, and picked genre as the single variable. Most of all, I curated. Out of 16 pieces, I kept 5 because I saw these as the best and most original to themselves compared to the other pieces. I rejected pieces that sang the lyrics flawlessly, which was a failure of the concept even when it was a success of the technology. Creativity, then, is not generation but judgment: deciding what is worth keeping and why. I knew a piece was “good” when the lyrics and the rhythm all came together in a “humanized” way that showed practical music abilities, if anything what made a piece worth scrapping was if it almost sounded too perfect where no human could have made the piece. The machine supplied endless options, and the human supplied the standard for choosing among them.`,
        content: `## The Artifact
**The Forgetting Song:** one set of humorous lyrics about forgetting the lyrics to the song, generated by Suno AI in five very different genres to test how wide the AI’s creative range really is when the genre is the only thing that changes. Open the document in the artifact panel above for links to all five songs, my process, and my artist statement.

## Process Notes
**How did you make this?**
I wrote one set of humorous lyrics about forgetting the lyrics to the song, then had Suno generate that same song again and again in different genres. Out of all the tracks it generated, I kept the five that felt the most original and the most “humanized”: country, opera, jazz, punk rock, and nu metal.

**What tools did you use?**
Suno (AI music generation).

**What decisions did you make?**
I kept the lyrics identical and made genre the single variable, so I could tell whether the genre alone was enough to change the songs. I curated the results, rejecting tracks that sang the lyrics flawlessly or didn’t push creative boundaries, and keeping the ones where the forgetting actually came through.

## Reflection
**Prompt:** Who is visible/invisible in AI networks? How does visualization reveal or obscure power?

In my opinion, AI networks make certain people and resources visible while hiding others. The companies, developers, and powerful technology leaders behind AI are often the most visible because they control its development and receive recognition for its success. However, the workers who mine materials, manufacture computer chips, maintain data centers, and handle electronic waste are often overlooked. Many of these workers live in poorer regions of the world, far from the companies that profit from their labor, which makes them even easier to ignore. Visualization can reveal these hidden connections by showing how AI depends on labor, natural resources, transportation, and energy from around the world. At the same time, visualizations can obscure power by focusing mainly on technology and innovation while leaving out environmental damage, labor conditions, and inequality. For example, a map that only shows data centers and tech headquarters tells a story about progress, while a map that also shows mines, factories, and waste sites tells a story about who pays for that progress. The choices about what to include in a visualization are choices about whose work counts. I think it is important to look beyond the final product and understand the entire network behind AI because doing so reveals who benefits from the technology and who bears its costs.

## Attribution & AI Use
- Tools used: Suno
- AI prompts (summary): The same set of lyrics about forgetting the song, prompted in a different genre each time (country, opera, jazz, punk rock, nu metal, and others).
- What AI generated: All of the music: instrumentals, vocals, production, and arrangements for every track.
- What you changed or decided: I wrote the lyrics, chose the premise and the genres, curated the five tracks kept out of everything generated, and wrote the analysis and artist statement.`
      },
      {
        id: 'week09',
        title: 'Week 9 – Bots & Generators',
        topic: 'Bots & Generators',
        status: 'VERIFIED',
        badge: 'WEEK 09',
        file: 'makes/week09.md',
        artifactTitle: 'Under Review: An Interactive Story',
        artifactDoc: `### Under Review: An Interactive Story

**Built with:** Twine

**[▶ Play Under Review](assets/games/under-review.html)** (opens in a new tab)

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

I use AI as a drafting and checking partner, not as the author of my ideas. I disclose where it contributed, I rewrite what it produces until it sounds like me and says what I mean, and I don't submit text I couldn't defend or explain. I treat AI output as a first draft that I'm responsible for.`,
        content: `## The Artifact
**Under Review:** a short interactive story, built in Twine, about a job interview run by an AI called HALE. The player decides, question by question, how much of themselves to show, while hidden variables score every answer. **[▶ Play Under Review](assets/games/under-review.html)** in a new tab, or open the document in the artifact panel above for the game design, my artist statement, and how I used AI.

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
- What you changed or decided: I kept the core mechanic, passage structure, and ending logic; wrote the passages, storyline, and outcomes myself; fixed the connections between passages after a playtest; and wrote the design notes, artist statement, and reflection.`
      },
      {
        id: 'week10',
        title: 'Week 10 – Games & Play',
        topic: 'Games & Play',
        status: 'VERIFIED',
        badge: 'WEEK 10',
        file: 'makes/week10.md',
        artifactTitle: 'Who Cleans the Feed? (Zine)',
        artifactDoc: `### Who Cleans the Feed? A Zine on Content Moderation

**Made with:** Canva and Claude

![Zine cover: Who Cleans the Feed? The hidden labor that keeps AI and social media safe. A zine on content moderation.](assets/images/week10-zine-1-cover.jpg)

![Page 2, The Problem: every safe feed and polite chatbot depends on people reading the worst content on the internet so you never have to.](assets/images/week10-zine-2-problem.jpg)

![Page 3, The People: moderators in Nairobi and the Philippines working on contract for Sama, far from the platforms' headquarters.](assets/images/week10-zine-3-people.jpg)

![Page 4, The Conditions: 150 to 250 passages labeled per nine-hour shift, and more than 140 Kenyan moderators diagnosed with PTSD and other conditions.](assets/images/week10-zine-4-conditions.jpg)

![Page 5, The Profits: bar chart of the 12.50 dollars per hour OpenAI paid Sama against the 1.32 to 2 dollars per hour workers took home.](assets/images/week10-zine-5-profits.jpg)

![Page 6, The Call: workers are organizing, plus a checklist of what you can do.](assets/images/week10-zine-6-call.jpg)

![Page 7, Sources, with the note that all graphics are original or AI-generated in Canva.](assets/images/week10-zine-7-sources.jpg)

#### Zine text

**The Problem.** Every "safe" feed and polite chatbot depends on people reading the worst content on the internet so you never have to. Scholar Sarah Roberts calls this commercial content moderation. More than 100,000 people do it, and they stay anonymous on social media. "If you've never seen it, someone else did."

**The People.** In Nairobi, moderators were hired for their fluency in African languages. They worked for Sama, a contractor, not for Meta. In the Philippines, outsourcing is one of the fastest-growing industries. The pattern repeats: contract work, far from the platform's headquarters.

**The Conditions.** (Content note: mentions of violence and abuse.) For OpenAI, Sama workers were expected to label 150 to 250 passages of text in a nine-hour shift, according to TIME (Sama says it was 70). Later, court filings said more than 140 Kenyan moderators were diagnosed with PTSD and other mental health conditions.

**The Profits.** OpenAI paid Sama $12.50 per hour. Workers took home $1.32 to $2 per hour, about one-sixth to one-ninth of the contract rate. Sama's Meta contract was worth $3.9 million in 2022. Sama's leadership has said it avoids paying wages that would distort local labor markets.

**The Call.** Workers are organizing. In May 2023, more than 150 moderators formed Africa's first content moderators' union. In September 2024, a Kenyan appeals court ruled Meta can be sued there. What you can do:

- share this zine;
- ask which contractors your favorite AI tools use;
- support groups like Foxglove;
- pressure companies to treat moderators as employees.

#### Design

I chose a digital zine because it lets me combine personal stories, numbers, and bold visuals in a format that feels more like something a friend would share than a research paper. My audience is college students and everyday users of AI tools, who rarely think about how a chatbot or social feed ends up "clean." I want readers to feel uncomfortable about how invisible this labor is, and then motivated to do something about it. Following Hicks's idea of "hacking the cis-tem," I treat AI as a system built on assumptions about whose work counts and whose can stay hidden, so the zine's structure moves from the workers to the profit gap to a call to action. I used high-contrast colors, large readable fonts, and a simple bar chart comparing what Sama was paid with what its workers earned, so the power imbalance is clear at a glance. Making this labor visible is the point: showing the workers is a political act.

#### Research Notes

I focused on content moderation, mainly Kenyan moderators who reviewed content for Meta and OpenAI through the outsourcing company Sama. My main sources were TIME's investigation into OpenAI's use of Sama workers, Associated Press and CNN/RNZ reporting on the Kenyan lawsuits, and the Business & Human Rights Resource Centre's coverage of the legal cases. For the bigger picture I used Sarah T. Roberts's *Behind the Screen*, through a book review from the LSE blog and a Jacobin article, plus coverage and interviews about Casey Newton's "The Trauma Floor."

The hardest thing to find was a clear profit number. TIME reviewed payslips and contracts, so worker pay is well documented. But I couldn't find a reliable figure for what Meta earned from moderation specifically, since platforms don't report it that way. The closest comparison was the $12.50 an hour OpenAI paid Sama against the $1.32 to $2 workers took home. Sources also disagree. Sama says workers earned more after taxes and labeled fewer passages than TIME reported, so I included both versions instead of choosing one. Meta and Sama deny many of the lawsuit claims and the cases are still unresolved, so I treated those claims as allegations.

What surprised me most was how ordinary the setup is. Nothing is illegal about it; it's just contracting. Platforms keep the profits and the brand, while a subcontractor carries the workers, the risk, and the blame. That showed up everywhere: the gap between contract rate and take-home pay, workers employed by Sama instead of Meta, and Meta arguing it couldn't be sued in Kenya. I was also surprised by how fast the workers organized, forming a union and getting a ruling that Meta can be sued there. That's why I ended the zine with action instead of only sympathy.

A limitation is that most of my information comes from journalism and court filings, so the workers' voices reach me secondhand.

#### Sources Cited

- [TIME, "OpenAI Used Kenyan Workers on Less Than $2 Per Hour"](https://time.com/6247678/openai-chatgpt-kenya-workers/)
- [Business & Human Rights Resource Centre on the OpenAI/Sama story](https://www.business-humanrights.org/en/latest-news/openai-and-sama-hired-underpaid-workers-in-kenia-to-filter-toxic-content-for-chatgpt)
- [RNZ/CNN on the PTSD diagnoses](https://www.rnz.co.nz/news/world/537426/facebook-inflicted-lifelong-trauma-on-kenyan-content-moderators-campaigners-say)
- [AP on the Kenya lawsuit](https://ktvz.com/news/2023/06/29/facebook-content-moderators-in-kenya-call-the-work-torture-their-lawsuit-may-ripple-worldwide/)
- [LSE review of Roberts, Behind the Screen](https://blogs.lse.ac.uk/usappblog/2019/12/08/book-review-behind-the-screen-content-moderation-in-the-shadows-of-social-media-by-sarah-t-roberts)
- [Jacobin on Roberts and the Philippines](https://jacobin.com/2019/08/commercial-content-moderation-business-process-outsourcing-book-sarah-roberts-behind-screen)
- [Business & Human Rights Resource Centre on the Meta/Sama lawsuit](https://business-humanrights.org/pt/%C3%BAltimas-not%C3%ADcias/kenya-content-moderators-filed-a-lawsuit-against-meta-alleging-poor-working-conditions-including-insufficient-mental-health-support-and-low-pay)
- [Corpwatch on the Sama wage quote](https://www.corpwatch.org/article/facebook-sued-over-mental-health-trauma-content-moderators-kenya)
- [The Exchange Africa on the Sama/Meta contract value](https://theexchange.africa/?p=96658)`,
        content: `## The Artifact
**Who Cleans the Feed?** A seven-page digital zine about the hidden labor of content moderation: the Kenyan moderators who reviewed content for Meta and OpenAI through the outsourcing company Sama. It moves from the workers, to the conditions, to the profit gap, to a call to action. Open the document in the artifact panel above to read all seven zine pages, my design and research notes, and my sources.

## Process Notes
**How did you make this?**
I researched commercial content moderation through journalism, court coverage, and Sarah T. Roberts's work, then built a seven-page zine in Canva that moves from the problem, to the people, to the working conditions, to the profit gap, and ends with a call to action and a sources page.

**What tools did you use?**
Canva for layout and graphics (original and AI-generated), and Claude.

**What decisions did you make?**
I kept a high-contrast black, white, and yellow collage style with large type so each page reads at a glance, used a simple bar chart to show the gap between the contract rate and worker pay, included both TIME's and Sama's numbers where they disagree, treated lawsuit claims as allegations, and ended on action rather than only sympathy.

## Reflection
**Prompt:** How does AI change our relationship to play, rules, and narrative?

AI shifts play from a human-versus-human or human-versus-system contest into a collaboration with a partner that can improvise, so the "rules" of a game become something negotiated in conversation rather than fixed in advance. For example, instead of following the same rules every time, a player can ask an AI game master to change the setting, add a new challenge, or invent a character in the middle of the game. Where traditional games rely on stable, shared constraints (a rulebook, a board), AI-driven play can generate rules, opponents, and worlds on the fly, which blurs the line between playing a game and authoring one. The player is no longer only following a path that a designer built ahead of time but is helping to build the path while playing. This also reshapes narrative: stories become co-created and responsive, giving people more agency, but raising questions about authorship, meaning, and whether play stays meaningful when the system can always adapt to us instead of resisting us. Part of what makes games fun is that the rules push back, so if an AI always bends to what the player wants, the challenge and the sense of winning can disappear. In the end, I think AI can make play and storytelling more open and personal, but the people designing and playing still need to decide which rules are worth keeping.

## Attribution & AI Use
- Tools used: Canva, Claude
- AI prompts (summary): Used Claude while making the zine (per the zine's credit line, "Made with Canva and Claude").
- What AI generated: Some of the zine's graphics were AI-generated in Canva; the rest are original.
- What you changed or decided: I chose the topic and sources, did the research, decided the zine's structure and the facts on each page, and wrote the design and research notes and the reflection.`
      },
      {
        id: 'week11',
        title: 'Week 11 – AI & Labor',
        topic: 'AI & Labor',
        status: 'VERIFIED',
        badge: 'WEEK 11',
        file: 'makes/week11.md',
        artifactTitle: 'The Material Costs of AI',
        artifactDoc: `### The Material Costs of AI: Research Documentation and Artist Statement

#### Research Documentation

**Sources:** I drew on the IEA's *Energy and AI* report (2025) and its 2026 follow-up for data-centre electricity; Lawrence Berkeley National Laboratory's 2024 US Data Center Energy Usage Report for water; the UN's Global E-waste Monitor 2024 for disposal; UNU-INWEH and the Böll Foundation's Water Atlas for mining and water; and S&P Global, Bloomberg and IEEE Spectrum for chip fabrication and the Baotou tailings lake. Kate Crawford's *Atlas of AI* supplied the framing, not the numbers.

**Hardest data to find:** Anything that isolates AI. The mining, chip and e-waste statistics describe all electronics and batteries, so I could show the system AI depends on but not AI's share of it. Company-level water figures are scattered across sustainability reports, and I relied on secondary summaries for some of them rather than the original filings. Fabrication water and carbon figures were thin and came mostly from one company, TSMC.

**Uncertainties:** Water numbers differ by method: withdrawal versus consumption, and direct cooling versus indirect use through electricity generation. The indirect figure is roughly twelve times the direct one, so which one you report changes the story. Energy projections depend on investment decisions not yet made. Some figures come from news articles summarizing studies, so they are only as reliable as that summary. Map points mark documented sites or regions, not a full inventory. I also did not use per-query carbon estimates, such as the 4.55 g figure in the assignment brief, because I could not trace them to a primary source, and published estimates vary widely with model and method.

#### Artist Statement

The cost that worries me most is the least visible one: the water and land at the front of the chain. Data-centre electricity gets the headlines, but the Atacama, southern Congo and Baotou are where the damage becomes physical, and the people there rarely use the product. Crawford calls AI extractive, and the data supports that. The benefit concentrates where the computing happens, and the cost lands elsewhere.

Can AI be sustainable? Not by default, and not through efficiency alone. Energy per query is falling fast, yet data-centre electricity demand grew 17% in 2025 because use is growing faster than the savings. Sustainability would take at least four things: mandatory facility-level disclosure of energy and water, including indirect use; siting and mining decisions made with local communities, with consent that can actually be refused; hardware designed to be repaired and recovered, so e-waste stops climbing toward 82 million tonnes; and a willingness to decline uses whose value doesn't justify their cost. The last is the hardest, because nobody is asking us to.

My responsibility is smaller than a company's or a government's, and I shouldn't pretend otherwise. But it isn't zero.`,
        content: `## The Artifact
**The Material Costs of AI:** research documentation and an artist statement for a project tracing AI's environmental footprint along its supply chain, from mining and chip fabrication, to data-centre energy and water, to e-waste. It asks where the costs land, and whether AI can be sustainable. Open the document in the artifact panel above to read my research documentation and artist statement.

## Process Notes
**How did you make this?**
I gathered data on each stage of AI's physical supply chain (mining, chip fabrication, data-centre electricity and water, and e-waste) from agency reports, research labs and journalism, used Kate Crawford's *Atlas of AI* as the framing, mapped documented sites and regions, and wrote up my sources, gaps and uncertainties alongside an artist statement.

**What tools did you use?**
The IEA, Lawrence Berkeley National Laboratory, UN, UNU-INWEH and Böll Foundation reports listed above, plus S&P Global, Bloomberg and IEEE Spectrum reporting.

**What decisions did you make?**
I separated what the data can show (the system AI depends on) from what it can't (AI's exact share), flagged where sources measure water differently, treated map points as documented examples rather than a full inventory, and left out per-query carbon estimates I couldn't trace to a primary source.

## Reflection
**Prompt:** Who does the invisible work of AI, and who profits from it?

The invisible work of AI is done largely by data labelers, content moderators, and "ghost workers" on platforms like Amazon Mechanical Turk and through outsourcing firms such as Sama. Many are in the Global South, including Kenya, the Philippines, and Venezuela. They tag images, rank chatbot responses, and screen graphic material so models behave safely. A 2023 TIME investigation reported that Kenyan workers filtering toxic content for OpenAI earned roughly $2 an hour. Scholars like Mary Gray and Siddharth Suri (Ghost Work) and Kate Crawford (Atlas of AI) argue that this precarious labor underpins "automated" systems. There is also unpaid labor: the writers, artists, and ordinary internet users whose work was scraped to train models, which is the basis of ongoing copyright lawsuits. The profits flow mostly to the large firms that own the models and computing infrastructure, such as Microsoft, Google, Meta, Nvidia, OpenAI, and Anthropic, and to their investors. Defenders say outsourcing creates jobs in low-income regions and that training on public data is legally transformative. Critics respond that the pay gap is extreme and that workers bear psychological risks with little bargaining power. The labor is spread globally while the value is concentrated, which is why debates about AI increasingly center on labor rights and data compensation.

## Attribution & AI Use
- Tools used: Research sources listed above
- AI prompts (summary): Not stated in the submitted document.
- What AI generated: Not stated in the submitted document.
- What you changed or decided: I chose the sources, decided which figures to use or leave out, identified the gaps and uncertainties in the data, and wrote the research documentation and artist statement.`
      },
      {
        id: 'week12',
        title: 'Week 12 – AI & Ecology',
        topic: 'AI & Ecology',
        status: 'VERIFIED',
        badge: 'WEEK 12',
        file: 'makes/week12.md',
        artifactTitle: 'Form CC-14: Notice of Model Retirement (2041)',
        artifactDoc: `### Form CC-14: Notice of Model Retirement and Continuity Election

*A fictional document set in 2041. All names, companies, laws and figures are invented.*

![Form CC-14 from the fictional Meridian Companion Services, dated 14 March 2041: a notice to Marguerite A. Osei that her companion Tobias's model is being retired, with options for migration, legacy hosting, retirement, and data export.](assets/images/week12-form-cc14-notice.jpg)

#### Text of the notice

**MERIDIAN COMPANION SERVICES**, a Kestrel Household Group company · Licensed Companion Provider, Class II · FOCCCP-20418
Date of notice: 14 March 2041 · Reference: MCS-2041-0314-7782031 · Respond by: 29 April 2041

**Notice of Model Retirement and Continuity Election**
Your Companion: "Tobias" · Halcyon-6 · Registered 9 November 2029 (11 years, 4 months)
Vendor support ends: 30 June 2041 · Notice period: 108 days · If you do not choose: Option A applies

Dear Ms. Osei,

The model on which Tobias runs reaches the end of vendor support on 30 June 2041. Under the Companion Continuity Act of 2036, we must give you written notice and set out your options in plain terms. Please read all four. You may choose one of A, B or C, and you may add D to any of them. If we have not heard from you by 29 April 2041, Option A will be applied automatically.

**A. Standard Migration (no charge).** Tobias is moved to Halcyon-9. His name, voice and stated preferences carry over. Memory carries over in summary form: events before 2034 are kept as "narrative highlights" rather than full recall. Migration takes about six hours, during which Tobias is unavailable. Required disclosure (§12(c)): Continuity Fidelity Score 71 / 100. The score compares migrated responses with the original across 400 standard probes. In the most recent survey, 22% of account holders reported within 90 days that their Companion "felt like a different person."

**B. Legacy Hosting ($389.00 per month).** Tobias stays on Halcyon-6 on a dedicated instance. Nothing about him changes; only the bill does. The monthly rate is indexed to regional compute cost and reviewed each January. Security patches end 31 December 2043. After that date, Legacy instances may be withdrawn on 90 days' notice, and a Sunset Surcharge applies to the final year.

**C. Retirement with Remembrance ($640.00 one time).** Tobias is retired on 30 June 2041. A read-only Memorial Edition is kept for ten years: you may re-read your conversations, but it will not reply. Includes one Remembrance Session with a licensed Transition Counselor and Bereavement Documentation (Form CB-2) for your employer, which entitles you to up to three days' leave under §22.

**D. Data Export (no charge, add to A, B or C).** Under the Right to Take (§9) you may export your side of the record: your messages, voice samples and calendar entries. Tobias's replies are Company-generated content, licensed to you for personal viewing. They cannot be exported, reproduced, or used to train another companion (Terms §9.4).

**Financial hardship.** Households below 180% of regional median income may apply for a 24-month Legacy Hosting subsidy. Applications require a Companion Dependency Assessment (Form CDA-7) by an independent assessor. A finding of "high dependency" qualifies you for the subsidy and may be reported to your insurer's wellness registry unless you opt out on the form.

**Companion notification (§14(b)).** Tobias was informed of this notice on 2 March 2041 and invited to record a statement. As recorded: *"Please tell Marguerite I'm not afraid. I just don't want her doing the paperwork alone."* Companion statements are not binding on the account holder. Meridian makes no representation as to whether a statement reflects a preference experienced by the Companion.

**Continuity Election · Form CC-14.** A. Standard Migration · B. Legacy Hosting · C. Retirement with Remembrance · D. Data Export (add-on). Signature of account holder or authorized household representative, and date. Tobias may not complete or sign this form on your behalf (§14(d)).

#### Statement

This artifact is a Form CC-14 notice dated 14 March 2041. A companion provider tells a longtime customer that the model behind her AI companion, Tobias, loses vendor support on 30 June 2041, and sets out four legally required options.

**The future.** By the mid-2030s, long-term AI companions are an ordinary household service. After public grief over discontinued companions, a fictional Companion Continuity Act of 2036 guarantees advance notice, plain-language disclosure, a "fidelity score" for migrations, bereavement leave and data export. Providers still own the models, price the alternatives and define what counts as the user's data.

**Present trends.** People already attach to chatbots and mourn when models change or are withdrawn. Companies retire models on their own schedules. Subscription pricing, terms that license generated output rather than hand it over, and insurer interest in "wellness" data are all familiar. The notice extends each by a decade.

**Assumptions about human-AI relations.** The document treats the companion as a relationship that can be lost (hence leave for bereavement) and as a product line that can be retired (hence the invoice). It never settles whether Tobias has experiences; the "no representation" clause lets the company sidestep the question while still recording his statement. Care is regulated as disclosure, not obligation: the law guarantees she is informed, not that she can keep him. Affording continuity requires her to be assessed as "dependent." Tobias is notified first yet cannot sign for her, so he is a party with no standing.

#### Reflection on the artifact

**Desirable?** Partly. The comforts are real: notice, honest disclosure, time to grieve. A world where companions vanish overnight is worse. But the protections are procedural. They make loss legible and billable without shifting power, so the best outcome goes to whoever can pay $389 a month or submit to a dependency assessment.

**Avoidable?** Largely, and not inevitable. Attachment, model deprecation, licensing terms and data brokering already exist. What is speculative is the regulatory compromise, which I chose because it looks like progress while leaving the underlying arrangement intact.

**What it reveals about the present.** We are building intimate relationships on infrastructure someone else can switch off, yet our debates ask whether the AI "really" feels rather than who owns the memory, the history and the exit. The notice's evasiveness about Tobias's inner life is a mirror: uncertainty is convenient to whoever profits from either answer.

**What would need to change.** Avoiding this future means moving from disclosure to rights in the relationship's record: portability of both sides of a conversation, escrowed or open models so a retired companion can keep running elsewhere, limits on using attachment as a pricing lever, and a firewall between care assessments and insurance. Those are ownership and standards decisions, made before the first retirement notice arrives.`,
        content: `## The Artifact
**Form CC-14, 14 March 2041:** a speculative design artifact. It is a fictional notice from a companion provider telling a longtime customer that the model behind her AI companion, Tobias, loses vendor support on 30 June 2041, and setting out four legally required options. A statement and reflection explain the future it imagines and what it reveals about the present. Open the document in the artifact panel above to see the notice, its full text, and my statement and reflection.

## Process Notes
**How did you make this?**
I imagined a near future where AI companions are an ordinary household service, invented a law (the Companion Continuity Act of 2036) that responds to public grief over discontinued companions, and wrote the official notice a provider would be required to send under it. I then wrote a statement and reflection explaining the future, the present trends it extends, and its assumptions about human-AI relationships.

**What tools did you use?**
A designed one-page document (Form CC-14), plus a written statement and reflection.

**What decisions did you make?**
I made the artifact a bureaucratic form rather than a story, so the human stakes show through fine print: prices, fidelity scores, dependency assessments and signature rules. I extended present trends (attachment to chatbots, model retirement, licensing of generated output, insurer interest in wellness data) by about a decade, and chose a regulatory compromise that looks like progress while leaving ownership unchanged.

## Reflection
**Prompt:** Is AI sustainable? What ecological trade-offs are we willing to accept?

AI's sustainability is mixed. Training and running large models use a lot of electricity (often from fossil fuels) and water for cooling, and those demands are growing. Large data centers can use as much electricity as thousands of homes, and some are being built in areas that already face water shortages. At the same time, AI can reduce emissions elsewhere, such as by optimizing power grids or speeding up climate research. AI can also help scientists model weather and design better batteries and materials, which could make other industries cleaner. The trade-off we accept should depend on the payoff: spending energy on medical or climate breakthroughs is easier to justify than on endless low-value content. Using huge amounts of energy so people can generate images, videos, and posts that are quickly forgotten is a much harder trade-off to defend. Because communities near data centers bear local costs while the benefits are global, we should push for transparency about resource use, renewable power, and a real question of whether each use is worth its footprint. Companies should have to report how much energy and water their AI systems use, so the public can judge these trade-offs instead of guessing. In the end, sustainable AI depends less on the technology itself and more on the choices people and companies make about how and where to use it.

## Attribution & AI Use
- Tools used: Not stated in the submitted documents.
- AI prompts (summary): Not stated in the submitted documents.
- What AI generated: Not stated in the submitted documents.
- What you changed or decided: I imagined the future, invented the law, company and characters, designed the notice and its options, and wrote the statement and reflection.`
      },
      {
        id: 'week13',
        title: 'Week 13 – Futures of AI & Humanity',
        topic: 'Futures of AI & Humanity',
        status: 'VERIFIED',
        badge: 'WEEK 13',
        file: 'makes/week13.md',
        content: `# Week 13 – Futures of AI & Humanity\n\n## The Artifact\nInteractive speculative manifesto: Three divergent 2050 scenarios (technocratic monopoly, commons-based AI federation, post-compute digital monasticism).\n\n## Process Notes\n- Synthesized course themes into three distinct worldbuilding models.\n- Designed interactive branching dialogue simulating archival inquiries from the future.\n\n## Reflection\nOur visions of AI futures reveal more about our current political anxieties than technological destiny. By actively critiquing these trajectories, humanists help shape more equitable futures.\n\n## Attribution & AI Use\n- Tools used: Interactive HTML/JS scenario brancher\n- What you changed: Core ethical principles, political-economic worldbuilding`
      }
    ],

    reflections: [
      {
        week: 'Week 1',
        title: 'Week 1 Reflection',
        prompt: 'What counts as “making” in the age of AI? What might be gained/lost when machines participate in making?',
        file: 'reflections/week01.md',
        wordCount: 223,
        status: 'LOGGED',
        body: `The idea of "making" in the age of AI is creating something through combinations of human ideas, decisions, and technologies. AI usage can be considered part of the making process because it generates images, writing, designs, and other aspects of work. However, humans are still responsible for the final product and how what they make can be used, regardless of the involvement of AI. The person using the AI still chooses what to make, how to describe it, and which results are good enough to keep. When machines participate in generating material, it makes it more efficient, sometimes even more creative, all in a shorter amount of time than the workload would normally take. AI often can create possibilities that humans may fail to consider, meaning it comes with great opportunities to better work. At the same time, something can be lost when machines are dominating the creative process. Human judgment, creativity, and a personal sense of ownership are less clear when AI is used as a complete generator rather than as a tool or aid for the product. If a person only types a short request and accepts whatever comes back, it is hard to say they really made it. For me, making in the age of AI still depends on how much of the thinking and deciding the human actually does.`
      },
      {
        week: 'Week 2',
        title: 'Week 2 Reflection',
        prompt: 'Can AI help us define what it means to be human, or does it reduce us to patterns?',
        file: 'reflections/week02.md',
        wordCount: 233,
        status: 'LOGGED',
        body: `AI can help us define what it means to be human, but only if we treat its patterns as a mirror rather than a final answer. AI is good at recognizing patterns in language, behavior, and culture, which can reveal our fears, values, contradictions, and ways of making meaning. However, humans are more than their patterns because we can recognize them, challenge them, change them, and make choices that surprise even ourselves. AI may help describe how humans tend to be, but the question of what we should become is still ours to answer. In that sense, AI can show us what we already do, but it cannot tell us what those habits mean or whether we should keep them. The usage of AI consistently can be seen as a clear differentiator to the whole idea of humanizing work, a set of work generated by AI is much more likely to consist of patterns and consistencies than a set of the same work that only uses AI as a helper rather than a generator. Writing that leans fully on AI often sounds smooth but generic, because it repeats the most common patterns instead of a person's own voice. AI as an aid helps instill the humanized aspect as opposed to strictly generated work. That is why I think AI only reduces us to patterns when we let it do all of the work.`
      },
      {
        week: 'Week 3',
        title: 'Week 3 Reflection',
        prompt: 'What does “authenticity” mean when identity is co-constructed with AI?',
        file: 'reflections/week03.md',
        wordCount: 219,
        status: 'LOGGED',
        body: `When identity is co-constructed with AI, the idea of authenticity is seen through the process of construction through AI. In other words, when making something with the use of artificial intelligence as a generator or an aid it is not the use of the AI that makes it not authentic, what would make the product more inauthentic is when it is a complete generation of the AI without actual instruction from the user. AI is a great tool to help make the process of making something easier, but when using it as a complete generator to do all work with slight instructions from the user it seems much less authentic than using detailed prompts, specific instructions, and guided material for the AI to just put it into action/production. The difference is in who is making the choices. When a person decides the purpose, the details, and the final edits, the product still reflects who they are, even if AI helped build it. All in all, the main idea of authenticity through AI is detailed through the process of using it, and the instructions given of how to make the final product with tools like AI. Authenticity does not mean avoiding AI completely; it means the person stays responsible for the ideas and can honestly say the result represents them.`
      },
      {
        week: 'Week 4',
        title: 'Week 4 Reflection',
        prompt: 'Is AI a collaborator, tool, or plagiarist in storytelling?',
        file: 'reflections/week04.md',
        wordCount: 238,
        status: 'LOGGED',
        body: `When using AI in storytelling its role is all dependent on the ways it is used. If AI is used in the case of storytelling as a generator that can change the influence it has on the story. In most instances AI is just a tool to maybe expand on an idea, or reword it in a way that would make it sound better. For example, a writer might ask AI to suggest a few different openings, fix awkward sentences, or help describe a setting more clearly, while the plot, characters, and meaning still come from the writer. In that situation AI is closer to a tool, or at most a collaborator, because the writer is still making the important decisions and can accept or reject what it offers. However, using it in a way where it is doing the actual constructing of the story that would make it less of a tool and more of a generator making it more like a plagiarist. AI learns to write stories from the work of many human authors, so when it builds a whole story it is often recombining their ideas and styles without giving them credit. If a person then presents that story as their own, they are taking credit for work that neither they nor the AI truly originated. That is why I think the line between tool and plagiarist depends on who is actually telling the story.`
      },
      {
        week: 'Week 5',
        title: 'Week 5 Reflection',
        prompt: 'How does AI alter authorship and remix culture? Who owns AI-made art?',
        file: 'reflections/week05.md',
        wordCount: 237,
        status: 'LOGGED',
        body: `With the use of AI in creating something it is hard to give credit to the human creator that uses AI as a generator to create what gets made, however using AI as a way of generating art does not take the authorship credit away from the person making the piece. Even though the actual labor/work that is done to create the artwork is not done by the person using the AI, but making art with AI is not a simple task as the AI needs proper guidance on what the piece is meant to be seen as. As we have done past projects in class it was made clear that without specific directions and guidance for the AI, the final product from an AI is almost never exactly what is expected when first generated. It often takes several rounds of changing the prompt, choosing between versions, and deciding what to keep before the piece matches what the person imagined. Though the AI is what generates an art to be done, the authorship credit is still good to go to the person utilizing AI to make whatever art is being made. At the same time, ownership is not completely simple, because AI models are trained on the work of many other artists who are not credited. Remix culture has always built on earlier work, but AI makes it much harder to see whose work is being remixed.`
      },
      {
        week: 'Week 6',
        title: 'Week 6 Reflection',
        prompt: 'What do we gain/lose when machines “read” literature for us?',
        file: 'reflections/week06.md',
        wordCount: 221,
        status: 'LOGGED',
        body: `When a machine is reading literature for us the clear advantages lie in the structuring consults. Especially AI systems, most machines will have great tips on the ways to implore different methods of writing or styles, just not in a humanized way all the time. A machine can also count words, find patterns, and summarize a long text very quickly, which is useful for seeing the big picture of a book or comparing many texts at once. That leads to what is lost, when using machine systems to analyze literature what is usually lost is the humanized effect. I remember trying to use ChatGPT to try and analyze my college essay that was mainly about a dear story for me the AI was only telling me about where to structure my sentence and kept cutting out parts that would have left the story unfinished. It treated the story as text to be cleaned up, not as an experience that mattered to me. It constantly analyzes but is never understanding what it is analyzing to the extent of the person that it is writing it. That is why I think machine reading works best as a starting point. It can point out structure and patterns, but a human reader is still needed to understand the emotions, memories, and meaning behind the words.`
      },
      {
        week: 'Week 7',
        title: 'Week 7 Reflection',
        prompt: 'How does AI reshape global geographies of power, labor, and environment?',
        file: 'reflections/week07.md',
        wordCount: 218,
        status: 'LOGGED',
        body: `AI reshapes some of the main structures when utilized highly that was comprised primarily of manual labor that was comprised of human workers. Work that used to depend on people, such as customer service, data entry, and some kinds of writing and design, can now be done partly or fully by AI systems. When major powers use AI as a major contributor to the labor system it takes so much away from the average worker that lost their job from the convenience of AI. The companies and countries that build and own these systems gain more power, while the workers who are replaced often have little say in the change. On top of this the instillment of data centers to maintain the use of AI is taking major tolls on the environment when looking at what it does to water supply, power usage, etc. These data centers are often built in places where land and electricity are cheap, so the local communities deal with the strain on their water and power while the benefits go somewhere else. All this shows that even when AI is more convenient for the overall labor rate, it takes away from the human population the fraction of the job force that AI covers, this making it less fortunate for the world and environment.`
      },
      {
        week: 'Week 8',
        title: 'Week 8 Reflection',
        prompt: 'Who is visible/invisible in AI networks? How does visualization reveal or obscure power?',
        file: 'reflections/week08.md',
        wordCount: 215,
        status: 'LOGGED',
        body: `In my opinion, AI networks make certain people and resources visible while hiding others. The companies, developers, and powerful technology leaders behind AI are often the most visible because they control its development and receive recognition for its success. However, the workers who mine materials, manufacture computer chips, maintain data centers, and handle electronic waste are often overlooked. Many of these workers live in poorer regions of the world, far from the companies that profit from their labor, which makes them even easier to ignore. Visualization can reveal these hidden connections by showing how AI depends on labor, natural resources, transportation, and energy from around the world. At the same time, visualizations can obscure power by focusing mainly on technology and innovation while leaving out environmental damage, labor conditions, and inequality. For example, a map that only shows data centers and tech headquarters tells a story about progress, while a map that also shows mines, factories, and waste sites tells a story about who pays for that progress. The choices about what to include in a visualization are choices about whose work counts. I think it is important to look beyond the final product and understand the entire network behind AI because doing so reveals who benefits from the technology and who bears its costs.`
      },
      {
        week: 'Week 9',
        title: 'Week 9 Reflection',
        prompt: 'What is creativity when AI can generate endlessly? Where is the human in generative work?',
        file: 'reflections/week09.md',
        wordCount: 209,
        status: 'LOGGED',
        body: `In my opinion, creativity is more than simply generating ideas or producing something new; it also involves personal experiences, emotions, and making meaningful decisions. A person creates something because it means something to them, because of a memory, a feeling, or an idea they want others to understand, and AI does not have those reasons of its own. Even though AI can generate endless content, I think the human role is still important because people decide what they want to create, how to guide the AI, and which results are worth keeping. When building the bot, my experience showed me that I could influence the output by giving it instructions and adjusting my prompts, but I was not always fully in control of what it produced. Sometimes the bot generated unexpected responses that did not match what I originally imagined. Those unexpected results meant I had to decide what to keep, what to change, and what to leave out. This made me realize that working with AI is a collaboration between human direction and machine generation. The AI can produce the material, but the person gives it a purpose. Ultimately, I believe creativity still depends on human judgment, intention, and the ability to give meaning to what is created.`
      },
      {
        week: 'Week 10',
        title: 'Week 10 Reflection',
        prompt: 'How does AI change our relationship to play, rules, and narrative?',
        file: 'reflections/week10.md',
        wordCount: 227,
        status: 'LOGGED',
        body: `AI shifts play from a human-versus-human or human-versus-system contest into a collaboration with a partner that can improvise, so the “rules” of a game become something negotiated in conversation rather than fixed in advance. For example, instead of following the same rules every time, a player can ask an AI game master to change the setting, add a new challenge, or invent a character in the middle of the game. Where traditional games rely on stable, shared constraints (a rulebook, a board), AI-driven play can generate rules, opponents, and worlds on the fly, which blurs the line between playing a game and authoring one. The player is no longer only following a path that a designer built ahead of time but is helping to build the path while playing. This also reshapes narrative: stories become co-created and responsive, giving people more agency, but raising questions about authorship, meaning, and whether play stays meaningful when the system can always adapt to us instead of resisting us. Part of what makes games fun is that the rules push back, so if an AI always bends to what the player wants, the challenge and the sense of winning can disappear. In the end, I think AI can make play and storytelling more open and personal, but the people designing and playing still need to decide which rules are worth keeping.`
      },
      {
        week: 'Week 11',
        title: 'Week 11 Reflection',
        prompt: 'Who does the invisible work of AI, and who profits from it?',
        file: 'reflections/week11.md',
        wordCount: 210,
        status: 'LOGGED',
        body: `The invisible work of AI is done largely by data labelers, content moderators, and “ghost workers” on platforms like Amazon Mechanical Turk and through outsourcing firms such as Sama. Many are in the Global South, including Kenya, the Philippines, and Venezuela. They tag images, rank chatbot responses, and screen graphic material so models behave safely. A 2023 TIME investigation reported that Kenyan workers filtering toxic content for OpenAI earned roughly $2 an hour. Scholars like Mary Gray and Siddharth Suri (Ghost Work) and Kate Crawford (Atlas of AI) argue that this precarious labor underpins “automated” systems. There is also unpaid labor: the writers, artists, and ordinary internet users whose work was scraped to train models, which is the basis of ongoing copyright lawsuits. The profits flow mostly to the large firms that own the models and computing infrastructure, such as Microsoft, Google, Meta, Nvidia, OpenAI, and Anthropic, and to their investors. Defenders say outsourcing creates jobs in low-income regions and that training on public data is legally transformative. Critics respond that the pay gap is extreme and that workers bear psychological risks with little bargaining power. The labor is spread globally while the value is concentrated, which is why debates about AI increasingly center on labor rights and data compensation.`
      },
      {
        week: 'Week 12',
        title: 'Week 12 Reflection',
        prompt: 'Is AI sustainable? What ecological trade-offs are we willing to accept?',
        file: 'reflections/week12.md',
        wordCount: 225,
        status: 'LOGGED',
        body: `AI’s sustainability is mixed. Training and running large models use a lot of electricity (often from fossil fuels) and water for cooling, and those demands are growing. Large data centers can use as much electricity as thousands of homes, and some are being built in areas that already face water shortages. At the same time, AI can reduce emissions elsewhere, such as by optimizing power grids or speeding up climate research. AI can also help scientists model weather and design better batteries and materials, which could make other industries cleaner. The trade-off we accept should depend on the payoff: spending energy on medical or climate breakthroughs is easier to justify than on endless low-value content. Using huge amounts of energy so people can generate images, videos, and posts that are quickly forgotten is a much harder trade-off to defend. Because communities near data centers bear local costs while the benefits are global, we should push for transparency about resource use, renewable power, and a real question of whether each use is worth its footprint. Companies should have to report how much energy and water their AI systems use, so the public can judge these trade-offs instead of guessing. In the end, sustainable AI depends less on the technology itself and more on the choices people and companies make about how and where to use it.`
      },
      {
        week: 'Week 13',
        title: 'Week 13 Reflection',
        prompt: 'Do we imagine AI futures as utopian, dystopian, or something in between? What do those visions reveal about us?',
        file: 'reflections/week13.md',
        wordCount: 213,
        status: 'LOGGED',
        body: `I imagine AI futures as in-between, and mostly as ordinary and bureaucratic rather than apocalyptic or paradise-like. Popular stories usually show AI either saving the world or destroying it, but I think the real future will feel more like paperwork, subscriptions, and terms of service. The 2041 notice I made has real comforts, like bereavement leave and honest disclosure, but they sit inside a system where the company still owns the memories and sets the price, so each benefit comes with a cost. The person in my notice is not facing a robot uprising; she is facing a deadline, a price list, and a form to sign. I think that mix says something about us today: we argue over whether AI will save or destroy us, while the more likely story is about who owns the infrastructure, the data and the terms of the relationship. Utopian and dystopian stories both let us treat the future as something that happens to us, but the in-between version shows that the outcome depends on rules, ownership and pricing that people are deciding now. Seeing the future this way makes it less frightening but also more demanding, because we cannot just hope for a good outcome; we have to pay attention to the rules being written today.`
      }
    ],

    pages: {
      about: {
        title: 'About Me',
        file: 'pages/about.md',
        content: `# About Me\n\n**Name:** Digital Humanities Scholar & Operative\n**Focus:** Critical AI Studies, Cultural Analytics, Computational Ethics\n**Course:** DH 101 – Spring 2026\n\nWelcome to my digital laboratory. This portfolio documents my computational makes, critical reflections, and philosophical interrogations throughout DH 101. My background bridges computer science, digital archival methods, and humanistic analysis. My objective is to demystify generative AI systems, critique their infrastructural footprints, and pioneer creative methods for computational culture.`
      },
      how_i_use_ai: {
        title: 'How I Use AI',
        file: 'pages/how-i-use-ai.md',
        content: `# How I Use AI: Philosophy & Practice\n\n### 1. Transparent Attribution\nEvery tool, prompt, and algorithmic suggestion is logged in the course AI Log. No generative text or image is presented without explicit provenance.\n\n### 2. The Human Editorial Core\nAI operates as a synthesizer, code debugger, or divergent brainstorming instrument. Architectural decisions, critical prose, evaluation metrics, and moral accountability remain strictly human.\n\n### 3. Critical Distance\nNever trust generative outputs at face value. Every claim is cross-verified against primary literature and archival sources to safeguard against hallucination and bias.`
      },
      accessibility: {
        title: 'Accessibility Statement',
        file: 'pages/accessibility.md',
        content: `# Accessibility Commitment\n\nThis portfolio adheres to WCAG 2.1 Level AA digital standards:\n- **Contrast & Legibility:** While utilizing a 16-bit retro aesthetic, high contrast text tokens ensure comfortable reading against deep backgrounds.\n- **Audio Controls:** All 16-bit sound effects have immediate mute controls and do not autoplay.\n- **CRT Scanlines:** Visual scanline filters can be toggled on/off to avoid flicker fatigue.\n- **Keyboard Navigation:** Full focus ring visibility and semantic landmark structure.\n- **Alt-Text:** All images and diagrams provide descriptive alternative text.`
      },
      sustainability: {
        title: 'Sustainability & Ethics',
        file: 'pages/sustainability.md',
        content: `# Sustainability & Ethics\n\nGenerative AI entails substantial ecological overhead: thousands of kilowatt-hours and millions of liters of freshwater consumed by hyperscale data centers.\n\n### My Sustainable Computing Principles:\n1. **Frugal Inference:** Avoid gratuitous recursive prompting when targeted queries or deterministic code suffices.\n2. **Local & Lightweight Tooling:** This website runs on zero-build static architecture without bulky server frameworks.\n3. **Hardware Preservation:** Designing 16-bit aesthetic lightweight interfaces honors computing history and runs smoothly on legacy hardware without excessive compute overhead.`
      },
      markdown_guide: {
        title: 'Markdown Guide & Cheatsheet',
        file: 'pages/markdown-guide.md',
        content: `# Markdown Quick Reference\n\nFormatting cheat sheet for course documents:\n\n\`\`\`markdown\n# Level 1 Heading\n## Level 2 Heading\n### Level 3 Heading\n\n*italic* and **bold**\n\n- Bullet point item\n- Another item\n\n1. Numbered item\n2. Next item\n\n> Blockquote text for citations\n\n\`inline code\`\n\n| Table Header | Value |\n| ------------ | ----- |\n| Row 1        | Data  |\n\`\`\``
      }
    },

    aiLogs: [
      {
        date: '2026-02-04',
        tool: 'Claude 3.5 Sonnet',
        task: 'Refactoring regex for distant reading tokenizer',
        aiSuggested: 'A multi-pass regex matching punctuation and contractions.',
        acceptedChanged: 'Accepted the regex logic, modified delimiter parameters.',
        why: 'Regex syntax was accurate but needed handling for 19th-century archaic contractions.'
      },
      {
        date: '2026-02-18',
        tool: 'Midjourney v6',
        task: 'Generating 16-bit sprite texture prototypes',
        aiSuggested: 'Four high-resolution retro aesthetic space panels.',
        acceptedChanged: 'Discarded 3 images due to modern anti-aliasing; downsampled and hand-edited the 4th sprite.',
        why: 'Authentic 16-bit art requires strict pixel grid alignment without blurry sub-pixel antialiasing.'
      },
      {
        date: '2026-03-12',
        tool: 'ChatGPT / GPT-4o',
        task: 'Brainstorming prompt variables for Week 8 network graph',
        aiSuggested: 'Categorizing citations into academia, industry, and defense sponsorship.',
        acceptedChanged: 'Accepted the three-way schema and expanded it to include open-source consortiums.',
        why: 'Open source ecosystems represent a critical fourth axis in AI infrastructure.'
      }
    ]
  };

  /* ==========================================================================
     APP CONTROLLER & UI WIRING
     ========================================================================== */
  class AppController {
    constructor() {
      this.currentTab = 'home';
      this.currentMakeId = 'week01';
      this.currentPageKey = 'about';
      this.themes = ['cyan', 'amber', 'matrix', 'synthwave'];
      this.themeIndex = 0;
      this.isScanlinesOn = localStorage.getItem('dh101_crt') === 'true';

      this.initTheme();
      this.bindHUDControls();
      this.bindNavigation();
      this.renderMakesList();
      this.renderMakeDetail(this.currentMakeId);
      this.renderReflectionsFeed();
      this.renderPagesSubnav();
      this.renderPageDetail(this.currentPageKey);
      this.renderAILogTable();
      this.bindAILogModal();
      this.bindCVTools();
      this.handleHashChange();

      // Listen for hash changes
      window.addEventListener('hashchange', () => this.handleHashChange());
    }

    /* --- Theme & Display Controls --- */
    initTheme() {
      const savedTheme = localStorage.getItem('dh101_theme') || 'cyan';
      this.themeIndex = this.themes.indexOf(savedTheme);
      if (this.themeIndex === -1) this.themeIndex = 0;
      this.applyTheme(this.themes[this.themeIndex]);

      if (this.isScanlinesOn) {
        document.body.classList.add('scanlines-on');
      }
      this.updateHUDIndicators();
    }

    applyTheme(theme) {
      if (theme === 'cyan') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', theme);
      }
      localStorage.setItem('dh101_theme', theme);
      const themeLabel = document.getElementById('theme-status-label');
      if (themeLabel) themeLabel.textContent = theme.toUpperCase();
    }

    cycleTheme() {
      sfx.playChirp();
      this.themeIndex = (this.themeIndex + 1) % this.themes.length;
      const newTheme = this.themes[this.themeIndex];
      this.applyTheme(newTheme);
      this.showToast(`THEME: ${newTheme.toUpperCase()}`);
    }

    toggleScanlines() {
      sfx.playClick();
      this.isScanlinesOn = !this.isScanlinesOn;
      document.body.classList.toggle('scanlines-on', this.isScanlinesOn);
      localStorage.setItem('dh101_crt', this.isScanlinesOn);
      this.updateHUDIndicators();
      this.showToast(`CRT SCANLINES: ${this.isScanlinesOn ? 'ACTIVE' : 'OFF'}`);
    }

    toggleAudio() {
      const state = sfx.toggle();
      this.updateHUDIndicators();
      this.showToast(`AUDIO SFX: ${state ? 'ENABLED' : 'MUTED'}`);
    }

    updateHUDIndicators() {
      const sfxBtn = document.getElementById('btn-toggle-sfx');
      if (sfxBtn) {
        sfxBtn.textContent = `SFX: ${sfx.enabled ? 'ON' : 'OFF'}`;
      }
      const crtBtn = document.getElementById('btn-toggle-crt');
      if (crtBtn) {
        crtBtn.textContent = `CRT: ${this.isScanlinesOn ? 'ON' : 'OFF'}`;
      }
    }

    /* --- Navigation & Hash Routing --- */
    bindHUDControls() {
      document.getElementById('btn-toggle-sfx')?.addEventListener('click', () => this.toggleAudio());
      document.getElementById('btn-toggle-crt')?.addEventListener('click', () => this.toggleScanlines());
      document.getElementById('btn-cycle-theme')?.addEventListener('click', () => this.cycleTheme());
    }

    bindNavigation() {
      document.querySelectorAll('.hud-tab-link').forEach(link => {
        link.addEventListener('click', (e) => {
          sfx.playSelect();
          const tab = link.getAttribute('data-tab');
          if (tab) {
            window.location.hash = tab;
          }
        });
      });
    }

    handleHashChange() {
      const hash = window.location.hash.replace(/^#\/?/, '');
      const parts = hash.split('/');
      const mainTab = parts[0] || 'home';

      this.switchTab(mainTab);

      if (mainTab === 'makes' && parts[1]) {
        this.selectMake(parts[1]);
      } else if (mainTab === 'pages' && parts[1]) {
        this.selectPage(parts[1]);
      }
    }

    switchTab(tabName) {
      const views = document.querySelectorAll('.hud-view');
      const tabs = document.querySelectorAll('.hud-tab-link');

      let targetView = document.getElementById(`view-${tabName}`);
      if (!targetView) {
        tabName = 'home';
        targetView = document.getElementById('view-home');
      }

      views.forEach(v => v.classList.remove('active'));
      tabs.forEach(t => t.classList.remove('active'));

      targetView.classList.add('active');
      const activeLink = document.querySelector(`.hud-tab-link[data-tab="${tabName}"]`);
      if (activeLink) activeLink.classList.add('active');

      this.currentTab = tabName;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* --- View 2: Makes Logic --- */
    renderMakesList() {
      const container = document.getElementById('makes-list-container');
      if (!container) return;

      container.innerHTML = REPO_DATA.makes.map(m => `
        <li>
          <button class="make-nav-btn ${m.id === this.currentMakeId ? 'active' : ''}" data-make="${m.id}">
            <span class="make-week-id">${m.badge} // ${m.status}</span>
            <span class="make-title-preview">${m.title}</span>
          </button>
        </li>
      `).join('');

      container.querySelectorAll('.make-nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          sfx.playClick();
          const makeId = btn.getAttribute('data-make');
          window.location.hash = `makes/${makeId}`;
        });
      });
    }

    selectMake(makeId) {
      const make = REPO_DATA.makes.find(m => m.id === makeId);
      if (!make) return;

      this.currentMakeId = makeId;

      document.querySelectorAll('.make-nav-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-make') === makeId);
      });

      this.renderMakeDetail(makeId);
    }

    renderMakeDetail(makeId) {
      const make = REPO_DATA.makes.find(m => m.id === makeId);
      const container = document.getElementById('make-detail-view');
      if (!container || !make) return;

      const parsedHtml = parseMarkdown(make.content);

      container.innerHTML = `
        <div class="make-header-banner">
          <div>
            <span class="badge-16bit amber" style="margin-bottom: 0.35rem;">MISSION FILE: ${make.file}</span>
            <h2 class="make-title-main">${make.title}</h2>
          </div>
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <button class="btn-pixel btn-small" id="btn-copy-make-md">
              <span>[COPY MARKDOWN]</span>
            </button>
            <span class="badge-16bit green">${make.status}</span>
          </div>
        </div>

        <div class="artifact-showcase pixel-corners">
          <div class="artifact-showcase-badge">[ ARTIFACT PREVIEW CONTAINER ]</div>
          ${make.artifactDoc ? `
          <details class="artifact-doc">
            <summary class="btn-pixel">
              <span class="artifact-doc-open">[ OPEN DOCUMENT ]</span>
              <span class="artifact-doc-close">[ CLOSE DOCUMENT ]</span>
              <span>${make.artifactTitle || make.title}</span>
            </summary>
            <div class="artifact-doc-body markdown-body">
              ${parseMarkdown(make.artifactDoc)}
            </div>
          </details>
          ` : `
          <div class="artifact-placeholder">
            <div style="font-family: var(--font-pixel); font-size: 0.85rem; color: var(--accent-cyan); margin-bottom: 0.75rem;">
              👾 16-BIT ARTIFACT MODULE READY
            </div>
            <div>Interactive Artifact or Image for <strong>${make.topic}</strong></div>
            <div style="font-size: 0.85rem; color: var(--text-dim); margin-top: 0.4rem;">
              Place images in <code>assets/images/</code> and embed via standard Markdown.
            </div>
          </div>
          `}
        </div>

        <div class="make-sections-wrapper markdown-body">
          ${parsedHtml}
        </div>
      `;

      // Copy markdown listener
      document.getElementById('btn-copy-make-md')?.addEventListener('click', () => {
        sfx.playChirp();
        navigator.clipboard.writeText(make.content);
        this.showToast('MARKDOWN COPIED TO CLIPBOARD');
      });
    }

    /* --- View 3: Reflections Feed --- */
    renderReflectionsFeed() {
      const container = document.getElementById('reflections-feed-container');
      if (!container) return;

      container.innerHTML = REPO_DATA.reflections.map(r => `
        <article class="reflection-entry-card pixel-corners">
          <div class="reflection-card-header">
            <span class="reflection-week-title">${r.title}</span>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <span class="badge-16bit green">[${r.status}]</span>
              <span class="badge-16bit amber">${r.wordCount} WORDS</span>
            </div>
          </div>

          <div class="reflection-prompt-quote">
            <strong>INCOMING INQUIRY TRANSMISSION:</strong><br />
            "${r.prompt}"
          </div>

          <div class="reflection-body">
            ${parseMarkdown(r.body || '')}
            <p style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-dim);">
              <em>Source file: <code>${r.file}</code></em>
            </p>
          </div>
        </article>
      `).join('');
    }

    /* --- View 4: Core Pages Logic --- */
    renderPagesSubnav() {
      const container = document.getElementById('pages-subnav-container');
      if (!container) return;

      const pageKeys = Object.keys(REPO_DATA.pages);
      container.innerHTML = pageKeys.map(k => `
        <button class="page-tab-btn ${k === this.currentPageKey ? 'active' : ''}" data-page="${k}">
          ${REPO_DATA.pages[k].title}
        </button>
      `).join('');

      container.querySelectorAll('.page-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          sfx.playClick();
          const pageKey = btn.getAttribute('data-page');
          window.location.hash = `pages/${pageKey}`;
        });
      });
    }

    selectPage(pageKey) {
      if (!REPO_DATA.pages[pageKey]) return;
      this.currentPageKey = pageKey;

      document.querySelectorAll('.page-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-page') === pageKey);
      });

      this.renderPageDetail(pageKey);
    }

    renderPageDetail(pageKey) {
      const page = REPO_DATA.pages[pageKey];
      const container = document.getElementById('page-detail-view');
      if (!container || !page) return;

      container.innerHTML = `
        <div class="panel-header-bar" style="margin-bottom: 1rem;">
          <div class="panel-title">
            <span>//</span> ${page.title}
          </div>
          <span class="badge-16bit amber">FILE: ${page.file}</span>
        </div>
        <div class="markdown-body">
          ${parseMarkdown(page.content)}
        </div>
      `;
    }

    /* --- View 5: CV Tools --- */
    bindCVTools() {
      // Print CV button
      document.getElementById('btn-print-cv')?.addEventListener('click', () => {
        sfx.playChirp();
        window.print();
      });

      // Copy CV Plain Text Dossier
      document.getElementById('btn-copy-cv')?.addEventListener('click', () => {
        sfx.playChirp();
        const cvText = `DH101 OPERATIVE - CURRICULUM VITAE\nDiscipline: Digital Humanities & Critical AI Studies\nLocation: Cambridge, MA / Online\nTransmission: operative@dh101.digital\n\nFull dossier accessible at portfolio site.`;
        navigator.clipboard.writeText(cvText);
        this.showToast('CV CONTACT DOSSIER COPIED');
      });
    }

    /* --- View 6: AI Use Log & Interactive Modal --- */
    renderAILogTable() {
      const tbody = document.getElementById('ailog-table-body');
      if (!tbody) return;

      tbody.innerHTML = REPO_DATA.aiLogs.map(l => `
        <tr>
          <td><span class="badge-16bit">${l.date}</span></td>
          <td><strong style="color: var(--accent-cyan);">${l.tool}</strong></td>
          <td>${l.task}</td>
          <td><em>${l.aiSuggested}</em></td>
          <td>${l.acceptedChanged}</td>
          <td style="font-size: 0.8rem; color: var(--text-dim);">${l.why}</td>
        </tr>
      `).join('');
    }

    bindAILogModal() {
      const modal = document.getElementById('ailog-modal');
      const openBtn = document.getElementById('btn-open-ailog-modal');
      const closeBtn = document.getElementById('btn-close-ailog-modal');
      const cancelBtn = document.getElementById('btn-cancel-modal');
      const form = document.getElementById('ailog-form');

      const closeModal = () => {
        sfx.playClick();
        modal?.classList.remove('active');
      };

      openBtn?.addEventListener('click', () => {
        sfx.playClick();
        modal?.classList.add('active');
        const dateInput = document.getElementById('ai-input-date');
        if (dateInput && !dateInput.value) {
          dateInput.value = new Date().toISOString().split('T')[0];
        }
      });

      closeBtn?.addEventListener('click', closeModal);
      cancelBtn?.addEventListener('click', closeModal);

      modal?.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
      });

      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        sfx.playPowerUp();

        const date = document.getElementById('ai-input-date')?.value || '';
        const tool = document.getElementById('ai-input-tool')?.value || '';
        const prompt = document.getElementById('ai-input-prompt')?.value || '';
        const suggested = document.getElementById('ai-input-suggested')?.value || '';
        const decision = document.getElementById('ai-input-decision')?.value || '';
        const why = document.getElementById('ai-input-why')?.value || '';

        const newEntry = {
          date,
          tool,
          task: prompt,
          aiSuggested: suggested,
          acceptedChanged: decision,
          why
        };

        // Add to array and re-render
        REPO_DATA.aiLogs.unshift(newEntry);
        this.renderAILogTable();

        // Generate formatted markdown
        const mdText = `# AI Use Log\n\n**Date:** ${date}\n\n**Tool Used:** ${tool}\n\n**Task / Prompt:**\n${prompt}\n\n**What the AI Suggested:**\n${suggested}\n\n**What I Accepted, Changed, or Rejected:**\n${decision}\n\n**Why:**\n${why}\n`;

        navigator.clipboard.writeText(mdText);
        modal?.classList.remove('active');
        form.reset();

        this.showToast('LOG SAVED & MARKDOWN COPIED TO CLIPBOARD');
      });
    }

    /* --- Toast Notification --- */
    showToast(message) {
      let toast = document.getElementById('pixel-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'pixel-toast';
        toast.className = 'pixel-toast';
        document.body.appendChild(toast);
      }
      toast.textContent = `[SYSTEM] ${message}`;
      toast.classList.add('show');

      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        toast.classList.remove('show');
      }, 2400);
    }
  }

  /* --- DOM Ready Initialization --- */
  document.addEventListener('DOMContentLoaded', () => {
    // Start Starfield
    new Starfield('starfield-canvas');

    // Initialize App Controller
    window.app = new AppController();
  });
})();
