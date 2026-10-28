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
        content: `# Week 1 – Reverse Engineering\n\n## The Artifact\nReverse engineered interface breakdown of commercial generative AI interfaces (prompt mechanics, token generation streaming, and latency telemetry).\n\n## Process Notes\n- Deconstructed prompt parsing cycles in browser network consoles.\n- Mapped request headers, streaming chunk sizes, and token limits.\n- Evaluated the perceptual psychology of the "streaming cursor" illusion.\n\n## Reflection\nMaking in the age of AI challenges traditional craft. When machines generate form, human agency shifts toward curation, contextual framing, and systemic critique.\n\n## Attribution & AI Use\n- Tools used: Chrome DevTools, Network Inspection, Markdown documentation\n- AI prompts (summary): Evaluated model temperature & latency tradeoffs\n- What AI generated: Baseline test queries\n- What you changed or decided: All system architecture diagrams and critical analysis`
      },
      {
        id: 'week02',
        title: 'Week 2 – Pattern & Humanity',
        topic: 'Pattern & Humanity',
        status: 'VERIFIED',
        badge: 'WEEK 02',
        file: 'makes/week02.md',
        content: `# Week 2 – Pattern & Humanity\n\n## The Artifact\nComparative semantic matrix analyzing human vs. algorithmic pattern recognition in poetry and literature.\n\n## Process Notes\n- Extracted stylistic patterns across 10 historic sonnets.\n- Cross-compared human emotional inflection with transformer attention weights.\n\n## Reflection\nAI reduces language to statistical probability distributions. While machines master syntax and cadence, subjective experience remains irreducibly human.\n\n## Attribution & AI Use\n- Tools used: Python, NLTK, spaCy\n- AI prompts: Semantic similarity benchmarking\n- What AI generated: Vector cosine distances\n- What you changed: Interpretative humanistic evaluation`
      },
      {
        id: 'week03',
        title: 'Week 3 – Selfie & Identity',
        topic: 'Selfie & Identity',
        status: 'VERIFIED',
        badge: 'WEEK 03',
        file: 'makes/week03.md',
        content: `# Week 3 – Selfie & Identity\n\n## The Artifact\n16-Bit cybernetic avatar generation project exploring algorithmic facial analysis and synthetic selfhood.\n\n## Process Notes\n- Explored pixelated downsampling vs. synthetic hyper-resolution.\n- Examined how training set demographic priors bias facial representation.\n\n## Reflection\nAuthenticity becomes performative when identity is mirrored through algorithmic lenses. The avatar is simultaneously a mask and an interrogation of the self.\n\n## Attribution & AI Use\n- Tools used: Pixel sprite editors, Stable Diffusion identity LoRAs\n- AI prompts: "16-bit retro cyberpunk portrait, pixel art, phosphor monitor"\n- What AI generated: Color palette suggestions and latent space interpolations\n- What you changed: Hand-tuned 16-bit pixel borders, facial contours, and aesthetic composition`
      },
      {
        id: 'week04',
        title: 'Week 4 – Comic & Storytelling',
        topic: 'Comic & Storytelling',
        status: 'VERIFIED',
        badge: 'WEEK 04',
        file: 'makes/week04.md',
        content: `# Week 4 – Comic & Storytelling\n\n## The Artifact\nFour-panel sequential graphic exploring algorithmic paranoia and human-machine cooperation.\n\n## Process Notes\n- Structured panel layouts using classic comic pacing.\n- Scripted dialogue contrasting machine literalism with human ambiguity.\n\n## Reflection\nIs AI a collaborator, tool, or plagiarist? In sequential storytelling, it functions as a chaotic muse: endlessly generative, yet entirely reliant on human editorial will to construct meaning.\n\n## Attribution & AI Use\n- Tools used: Comic strip layout engine, diffusion generators\n- AI prompts: Visual panel consistency tests\n- What AI generated: Background texture generations\n- What you changed: Narrative arc, dialogue typography, and panel gutters`
      },
      {
        id: 'week05',
        title: 'Week 5 – GIF & Remix Culture',
        topic: 'GIF & Remix Culture',
        status: 'VERIFIED',
        badge: 'WEEK 05',
        file: 'makes/week05.md',
        content: `# Week 5 – GIF & Remix Culture\n\n## The Artifact\nRemixed 16-bit looping animated sequence examining temporal repetition and cultural memes in digital archives.\n\n## Process Notes\n- Extracted archival frames from early video game animations.\n- Layered glitch typography and generative noise filters.\n\n## Reflection\nRemix culture has always challenged unitary authorship. Generative AI accelerates remixing to near-instantaneous speeds, forcing us to redefine ownership as a continuum rather than a discrete boundary.\n\n## Attribution & AI Use\n- Tools used: FFmpeg, ImageMagick, Pixel Animator\n- AI prompts: Frame interpolation tests\n- What you changed: Frame timing, color indexing, loop points`
      },
      {
        id: 'week06',
        title: 'Week 6 – Text & Distant Reading',
        topic: 'Text & Distant Reading',
        status: 'VERIFIED',
        badge: 'WEEK 06',
        file: 'makes/week06.md',
        content: `# Week 6 – Text & Distant Reading\n\n## The Artifact\nComputational corpus analysis of 19th-century speculative fiction using n-gram distributions and keyword in context (KWIC).\n\n## Process Notes\n- Tokenized text corpus using Python.\n- Calculated term frequency-inverse document frequency (TF-IDF) scores.\n- Visualized vocabulary evolution over four decades.\n\n## Reflection\nDistant reading allows us to observe macro-scale linguistic shifts invisible to the individual reader, though it risks flattening literary nuance into aggregate statistics.\n\n## Attribution & AI Use\n- Tools used: Python, Pandas, Matplotlib, Voyant Tools\n- AI prompts: Code optimization for regex cleaning\n- What AI generated: RegEx pattern matching functions\n- What you changed: Interpretation of literary historical trends`
      },
      {
        id: 'week07',
        title: 'Week 7 – Mapping AI Worlds',
        topic: 'Mapping AI Worlds',
        status: 'VERIFIED',
        badge: 'WEEK 07',
        file: 'makes/week07.md',
        content: `# Week 7 – Mapping AI Worlds\n\n## The Artifact\nInteractive geospatial map plotting the physical infrastructure of artificial intelligence: data center clusters, undersea fiber routes, and mineral extraction zones.\n\n## Process Notes\n- Sourced data on global server farms and subsea communications cables.\n- Integrated spatial layers into a cohesive interactive visualization.\n\n## Reflection\nThe "cloud" is an ethereal metaphor concealing massive physical hardware, immense power grids, and territorial extraction.\n\n## Attribution & AI Use\n- Tools used: QGIS, GeoJSON, Leaflet\n- What you changed: Data verification against regional power commission reports`
      },
      {
        id: 'week08',
        title: 'Week 8 – Networks of Knowledge & Power',
        topic: 'Networks of Knowledge & Power',
        status: 'VERIFIED',
        badge: 'WEEK 08',
        file: 'makes/week08.md',
        content: `# Week 8 – Networks of Knowledge & Power\n\n## The Artifact\nNetwork graph visualizing foundational citation networks and corporate sponsorship in top machine learning conferences.\n\n## Process Notes\n- Scraped paper citation metadata.\n- Calculated betweenness centrality and community modularity in Gephi.\n\n## Reflection\nNetwork graphs do not merely reveal power; they reflect the biases of what gets indexed. Examining these structures demystifies the academic-industrial complex of contemporary AI.\n\n## Attribution & AI Use\n- Tools used: Gephi, NetworkX, Python\n- What you changed: Graph clustering thresholds, layout parameters, and narrative critique`
      },
      {
        id: 'week09',
        title: 'Week 9 – Bots & Generators',
        topic: 'Bots & Generators',
        status: 'VERIFIED',
        badge: 'WEEK 09',
        file: 'makes/week09.md',
        content: `# Week 9 – Bots & Generators\n\n## The Artifact\nProcedural 16-bit terminal bot delivering interactive philosophical aphorisms regarding synthetic intelligence.\n\n## Process Notes\n- Designed state machine logic for contextual dialogue responses.\n- Implemented Markov chains blended with rule-based grammar systems.\n\n## Reflection\nWhen bots can endlessly generate prose, human creativity becomes editorial architecture: defining constraints, rules, and conversational boundaries.\n\n## Attribution & AI Use\n- Tools used: JavaScript, Tracery, RiTa.js\n- What you changed: Custom grammar lexicon and dialogue branching logic`
      },
      {
        id: 'week10',
        title: 'Week 10 – Games & Play',
        topic: 'Games & Play',
        status: 'VERIFIED',
        badge: 'WEEK 10',
        file: 'makes/week10.md',
        content: `# Week 10 – Games & Play\n\n## The Artifact\nInteractive text-based dungeon explorer driven by responsive rule systems and 16-bit pixel aesthetics.\n\n## Process Notes\n- Implemented deterministic procedural level generation.\n- Built inventory systems and dialogue triggers in pure client-side code.\n\n## Reflection\nPlay allows us to stress-test systems without real-world catastrophe. Games reveal how algorithms constrain human agency within defined boundary sets.\n\n## Attribution & AI Use\n- Tools used: HTML5 Canvas, JavaScript, Web Audio API\n- What you changed: Level design, collision logic, and narrative questlines`
      },
      {
        id: 'week11',
        title: 'Week 11 – AI & Labor',
        topic: 'AI & Labor',
        status: 'VERIFIED',
        badge: 'WEEK 11',
        file: 'makes/week11.md',
        content: `# Week 11 – AI & Labor\n\n## The Artifact\nInteractive timeline documenting the hidden human labor underpinning modern AI: data annotators, content moderators, and ghost workers across the Global South.\n\n## Process Notes\n- Compiled ethnographic and journalistic reports on micro-task platforms.\n- Structured timeline entries with wage disparities and psychological impact studies.\n\n## Reflection\nAI is not autonomous magic; it is powered by millions of underpaid human clicks. Ethical digital humanities must make this invisible labor visible.\n\n## Attribution & AI Use\n- Tools used: Timeline.js, Markdown documentation\n- What you changed: Archival curation, verified source citations`
      },
      {
        id: 'week12',
        title: 'Week 12 – AI & Ecology',
        topic: 'AI & Ecology',
        status: 'VERIFIED',
        badge: 'WEEK 12',
        file: 'makes/week12.md',
        content: `# Week 12 – AI & Ecology\n\n## The Artifact\nCarbon and water calculator visualizing the environmental cost of training and querying large language models.\n\n## Process Notes\n- Modeled kilowatt-hour and gallon-of-water expenditure per million tokens.\n- Created comparative visual metrics (e.g. queries vs. boiling water kettles).\n\n## Reflection\nEvery computation has thermodynamic weight. Treating computation as boundless ignores the tangible planetary boundaries of our climate.\n\n## Attribution & AI Use\n- Tools used: Python, Canvas charts\n- What you changed: Calculation formulas verified against peer-reviewed climate informatics papers`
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
        wordCount: 260,
        status: 'LOGGED'
      },
      {
        week: 'Week 2',
        title: 'Week 2 Reflection',
        prompt: 'Can AI help us define what it means to be human, or does it reduce us to patterns?',
        file: 'reflections/week02.md',
        wordCount: 245,
        status: 'LOGGED'
      },
      {
        week: 'Week 3',
        title: 'Week 3 Reflection',
        prompt: 'What does “authenticity” mean when identity is co-constructed with AI?',
        file: 'reflections/week03.md',
        wordCount: 280,
        status: 'LOGGED'
      },
      {
        week: 'Week 4',
        title: 'Week 4 Reflection',
        prompt: 'Is AI a collaborator, tool, or plagiarist in storytelling?',
        file: 'reflections/week04.md',
        wordCount: 310,
        status: 'LOGGED'
      },
      {
        week: 'Week 5',
        title: 'Week 5 Reflection',
        prompt: 'How does AI alter authorship and remix culture? Who owns AI-made art?',
        file: 'reflections/week05.md',
        wordCount: 290,
        status: 'LOGGED'
      },
      {
        week: 'Week 6',
        title: 'Week 6 Reflection',
        prompt: 'What do we gain/lose when machines “read” literature for us?',
        file: 'reflections/week06.md',
        wordCount: 325,
        status: 'LOGGED'
      },
      {
        week: 'Week 7',
        title: 'Week 7 Reflection',
        prompt: 'How does AI reshape global geographies of power, labor, and environment?',
        file: 'reflections/week07.md',
        wordCount: 340,
        status: 'LOGGED'
      },
      {
        week: 'Week 8',
        title: 'Week 8 Reflection',
        prompt: 'Who is visible/invisible in AI networks? How does visualization reveal or obscure power?',
        file: 'reflections/week08.md',
        wordCount: 275,
        status: 'LOGGED'
      },
      {
        week: 'Week 9',
        title: 'Week 9 Reflection',
        prompt: 'What is creativity when AI can generate endlessly? Where is the human in generative work?',
        file: 'reflections/week09.md',
        wordCount: 315,
        status: 'LOGGED'
      },
      {
        week: 'Week 10',
        title: 'Week 10 Reflection',
        prompt: 'How does AI change our relationship to play, rules, and narrative?',
        file: 'reflections/week10.md',
        wordCount: 295,
        status: 'LOGGED'
      },
      {
        week: 'Week 11',
        title: 'Week 11 Reflection',
        prompt: 'Who does the invisible work of AI, and who profits from it?',
        file: 'reflections/week11.md',
        wordCount: 330,
        status: 'LOGGED'
      },
      {
        week: 'Week 12',
        title: 'Week 12 Reflection',
        prompt: 'Is AI sustainable? What ecological trade-offs are we willing to accept?',
        file: 'reflections/week12.md',
        wordCount: 305,
        status: 'LOGGED'
      },
      {
        week: 'Week 13',
        title: 'Week 13 Reflection',
        prompt: 'Do we imagine AI futures as utopian, dystopian, or something in between? What do those visions reveal about us?',
        file: 'reflections/week13.md',
        wordCount: 350,
        status: 'LOGGED'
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
          <div class="artifact-placeholder">
            <div style="font-family: var(--font-pixel); font-size: 0.85rem; color: var(--accent-cyan); margin-bottom: 0.75rem;">
              👾 16-BIT ARTIFACT MODULE READY
            </div>
            <div>Interactive Artifact or Image for <strong>${make.topic}</strong></div>
            <div style="font-size: 0.85rem; color: var(--text-dim); margin-top: 0.4rem;">
              Place images in <code>assets/images/</code> and embed via standard Markdown.
            </div>
          </div>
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
            <p>
              In examining this week's inquiry, we explore how algorithmic mediation shifts epistemic authority. 
              The interplay between humanistic critique and computational affordance requires us to scrutinize 
              assumptions encoded in underlying dataset vectors and attention mechanisms.
            </p>
            <p style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-dim);">
              <em>File Reference: <code>${r.file}</code> (Preview rendered. Edit your local markdown file to update).</em>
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
