(function () {
  "use strict";

  var UNLOCK_KEY = "kw-workflows-unlocked";
  var SLUG_KEY = "kw-workflows-slug";
  var WAIT_SECONDS = 4;

  var WORKFLOWS = [
    {
      slug: "agentic-engineering",
      title: "Agentic Engineering",
      date: "Sep 9",
      note: "https://kreth.work/notes/agentic-engineering/",
      summary:
        "Open skills shaped like the real APIs, then proof. Five layers, and four files that remember what the model forgets.",
      label: "The stack",
      specs: "5 layers · 4 files",
      preview: "stack",
      request:
        "Walk me through Agentic Engineering, one step at a time.\nStart by asking what I\u2019m about to change. Make me read goals.md and quirks.md before any edit.\nThe fieldnote is https://kreth.work/notes/agentic-engineering/",
      steps: [
        {
          title: "Scrape, then split the work",
          body: "Explore maps the neighborhood: routes, sibling pages, related APIs. Gather pulls only what this ticket needs. Keep them as two skills so you don\u2019t pay for the tour twice.",
        },
        {
          title: "Draw the plan before you edit",
          body: "A visual plan shows layout, sequence, risks, and what done looks like. You review it the way you\u2019d review a PR description.",
        },
        {
          title: "Screenshot the before and after",
          body: "Proof beats a confident writeup. Attach the broken state and the fixed state in the same run as the work.",
        },
        {
          title: "Keep the four files next to the work",
          body: "quirks.md, templates, findings.md, and goals.md. Read them before you touch code. Append findings when you\u2019re done.",
        },
      ],
      checklist: [
        "Read goals.md \u2014 what does done look like?",
        "Skim quirks.md for the surface you are about to call.",
        "Explore, then gather. Do not scrape blind.",
        "Draft a visual plan. Wait for a human if the risk is high.",
        "Ship, then screenshot. Append findings.md.",
        "Never invent an API field. Open the skill or the docs.",
      ],
    },
    {
      slug: "how-we-improved-our-ai-agent-in-slack-by-making-it-dumber",
      title: "A dumber Slack agent",
      date: "Jul 3",
      note: "https://kreth.work/notes/how-we-improved-our-ai-agent-in-slack-by-making-it-dumber/",
      summary:
        "The main agent is an index. It serves what already exists, or it sends a packet to a specialist. It never creates.",
      label: "Serve or send",
      specs: "Index · matrix · no creation",
      preview: "route",
      request:
        "Walk me through the dumber Slack agent, one step at a time.\nThe main agent may only answer from the index or hand off. If I ask it to draft, file, or invent policy, stop me.\nThe fieldnote is https://kreth.work/notes/how-we-improved-our-ai-agent-in-slack-by-making-it-dumber/",
      steps: [
        {
          title: "Answer from the index first",
          body: "Runbooks, policies, client notes, who owns what. No tools, no preamble. If the answer is in the index, reply and stop.",
        },
        {
          title: "Match a row, then hand off",
          body: "Action requests use a decision matrix: this signal spawns that sub-agent, with a narrow packet. The main agent does not plan the work.",
        },
        {
          title: "Unknown means a human",
          body: "If nothing matches, say so and name an owner. Do not draft, file a ticket, or invent a policy in the channel.",
        },
        {
          title: "Keep the channel boring",
          body: "People see a lookup or a single handoff line. Planning stays inside the specialist, not in the thread.",
        },
      ],
      checklist: [
        "Look up the index.",
        "If the answer is there, reply with the source. Stop.",
        "If a matrix row matches, send a context packet to that sub-agent. Stop.",
        "Otherwise name the owner.",
        "Do not draft, file, or invent.",
      ],
    },
    {
      slug: "why-memory-management-matters-for-your-ai-agent",
      title: "Memory, on purpose",
      date: "Jul 4",
      note: "https://kreth.work/notes/why-memory-management-matters-for-your-ai-agent/",
      summary:
        "Memory is a bibliography, not a notebook. Facts live in the wiki. Agent files hold references.",
      label: "Where it lives",
      specs: "Wiki first · references only",
      preview: "files",
      request:
        "Walk me through memory management for an agent, one step at a time.\nBefore I store anything, make me name the fact, how long it should live, and the one canonical page.\nThe fieldnote is https://kreth.work/notes/why-memory-management-matters-for-your-ai-agent/",
      steps: [
        {
          title: "Stop before you write",
          body: "Name what it is, how long it should live, and where it belongs. Update in place. Don\u2019t append a second copy.",
        },
        {
          title: "Put the fact in the wiki",
          body: "One user.md per person, keyed by Slack ID. Client truth and policy live on wiki pages a human can edit.",
        },
        {
          title: "Store a reference, not a copy",
          body: "If the agent needs the fact later, write a path and an anchor. The private files stay thin. The wiki stays thick.",
        },
        {
          title: "If you\u2019re unsure, ask once",
          body: "Then file it in the wiki inbox with a date. Don\u2019t spray the same sentence across five agent files.",
        },
      ],
      checklist: [
        "Quote the new information in one sentence.",
        "Name the canonical destination, or \u201cnone\u201d.",
        "If a wiki page exists, update the wiki.",
        "If agent memory needs it, write only a reference.",
        "Never store the same fact in two places.",
        "If uncertain, ask once, then store it in the wiki inbox with a date.",
      ],
    },
  ];

  var STEP_COPY = [
    {
      title: "Copy the link",
      text: "Open the fieldnote, copy the URL, and come back here.",
    },
    {
      title: "Paste it here",
      text: "Drop the link in the box and hit the button.",
    },
    {
      title: "Follow to unlock",
      text: "The file sits behind a follow, the same way the post did.",
    },
  ];

  var shell = document.querySelector("[data-shell]");
  var landing = document.querySelector("[data-landing]");
  var resource = document.querySelector("[data-resource]");
  var form = document.querySelector("[data-form]");
  var input = document.getElementById("wf-link");
  var msg = document.querySelector("[data-msg]");
  var how = document.querySelector("[data-how]");
  var gate = document.querySelector("[data-gate]");
  var gatePanel = document.querySelector("[data-gate-panel]");
  var hint = document.querySelector("[data-hint]");
  var confirmBtn = document.querySelector("[data-confirm]");
  var countEl = document.querySelector("[data-count]");
  var followLink = document.querySelector("[data-follow]");
  var stepTitle = document.querySelector("[data-step-title]");
  var stepText = document.querySelector("[data-step-text]");
  var panel = document.getElementById("wf-panel");

  var pending = null;
  var followed = false;
  var ready = false;
  var left = 0;
  var timer = 0;
  var stepIndex = 1;
  var autoplay = 0;
  var paused = false;
  var lastFocus = null;

  function bySlug(slug) {
    for (var i = 0; i < WORKFLOWS.length; i += 1) {
      if (WORKFLOWS[i].slug === slug) return WORKFLOWS[i];
    }
    return null;
  }

  function matchWorkflow(raw) {
    var text = String(raw || "").trim();
    if (!text) return { error: "empty" };
    var direct = bySlug(text);
    if (direct) return { workflow: direct };

    var withProto = text;
    if (!/^https?:\/\//i.test(text)) {
      withProto = text.charAt(0) === "/" ? "https://kreth.work" + text : "https://" + text;
    }

    var url;
    try {
      url = new URL(withProto);
    } catch (err) {
      return { error: "bad" };
    }

    var host = url.hostname.replace(/^www\./, "");
    var parts = url.pathname.split("/").filter(Boolean);
    var noteHost =
      host === "kreth.work" ||
      host === "admin.kreth.work" ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".workers.dev") ||
      host.endsWith(".workers-preview.dev");

    if (noteHost) {
      var idx = parts.indexOf("notes");
      if (idx !== -1) {
        var hit = bySlug(parts[idx + 1]);
        if (hit) return { workflow: hit };
      }
    }

    return { error: "unknown" };
  }

  function showMessage(text) {
    msg.textContent = text || "";
  }

  function setPressed(url) {
    var cards = document.querySelectorAll("[data-fill]");
    for (var i = 0; i < cards.length; i += 1) {
      cards[i].setAttribute("aria-pressed", cards[i].getAttribute("data-fill") === url ? "true" : "false");
    }
  }

  function sessionUnlocked() {
    try {
      return sessionStorage.getItem(UNLOCK_KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  function remember(workflow) {
    try {
      sessionStorage.setItem(UNLOCK_KEY, "1");
      sessionStorage.setItem(SLUG_KEY, workflow.slug);
    } catch (err) {
      /* private mode */
    }
  }

  function checklistBlock(workflow) {
    var lines = ["Before you start:"];
    for (var i = 0; i < workflow.checklist.length; i += 1) {
      lines.push(i + 1 + ". " + workflow.checklist[i]);
    }
    return lines.join("\n");
  }

  function skillMarkdown(workflow) {
    var steps = workflow.steps
      .map(function (step, i) {
        return i + 1 + ". **" + step.title + ".** " + step.body;
      })
      .join("\n");
    return [
      "---",
      "name: " + workflow.slug,
      "description: " + workflow.summary,
      "---",
      "",
      "# " + workflow.title,
      "",
      workflow.summary,
      "",
      "Source: " + workflow.note,
      "",
      "## Walk through this",
      "",
      steps,
      "",
      "## " + checklistBlock(workflow).split("\n")[0].replace(":", ""),
      "",
      checklistBlock(workflow).split("\n").slice(1).join("\n"),
      "",
      "## Request",
      "",
      workflow.request,
      "",
    ].join("\n");
  }

  function notesMarkdown(workflow) {
    var steps = workflow.steps
      .map(function (step, i) {
        return "### " + (i + 1) + ". " + step.title + "\n\n" + step.body;
      })
      .join("\n\n");
    return [
      "# " + workflow.title,
      "",
      workflow.summary,
      "",
      "Fieldnote: " + workflow.note,
      "",
      steps,
      "",
      checklistBlock(workflow),
      "",
    ].join("\n");
  }

  function download(filename, text) {
    var blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function previewMarkup(kind) {
    if (kind === "route") {
      return (
        '<div class="wf-route" aria-hidden="true">' +
        '<span class="wf-route__row"><span>Slack</span><span class="wf-route__arrow">→</span><span class="wf-route__main">Index</span></span>' +
        '<span class="wf-route__fork"><span>Serve</span><span>Send</span></span>' +
        "</div>"
      );
    }
    if (kind === "files") {
      return (
        '<div class="wf-files" aria-hidden="true">' +
        "<span>user.md <small>person</small></span>" +
        "<span>wiki/clients <small>truth</small></span>" +
        "<span>agent memory <small>refs only</small></span>" +
        "</div>"
      );
    }
    return (
      '<div class="wf-collage" aria-hidden="true">' +
      '<span class="wf-collage__sheet wf-collage__sheet--back"><span>Screenshot</span></span>' +
      '<span class="wf-collage__sheet wf-collage__sheet--mid"><span>Visual plan</span></span>' +
      '<span class="wf-collage__sheet wf-collage__sheet--front"><span>Scrape</span></span>' +
      "</div>"
    );
  }

  function renderResource(workflow) {
    resource.querySelector("[data-r-title]").textContent = workflow.title;
    resource.querySelector("[data-r-summary]").textContent = workflow.summary;
    resource.querySelector("[data-r-meta]").textContent = workflow.date + " · Fieldnote";
    var note = resource.querySelector("[data-r-note]");
    note.href = workflow.note;
    resource.querySelector("[data-r-request]").textContent = workflow.request;
    resource.querySelector("[data-r-label]").textContent = workflow.label;
    resource.querySelector("[data-r-specs]").textContent = workflow.specs;
    resource.querySelector("[data-r-media]").innerHTML = previewMarkup(workflow.preview);

    var list = resource.querySelector("[data-r-steps]");
    list.replaceChildren();
    workflow.steps.forEach(function (step, i) {
      var item = document.createElement("li");
      item.className = "wf-step";
      var num = document.createElement("span");
      num.className = "wf-step__n";
      num.textContent = String(i + 1).padStart(2, "0");
      var body = document.createElement("div");
      var heading = document.createElement("h3");
      heading.textContent = step.title;
      var copy = document.createElement("p");
      copy.textContent = step.body;
      body.append(heading, copy);
      item.append(num, body);
      list.append(item);
    });
    resource.dataset.slug = workflow.slug;
  }

  function showLanding() {
    landing.hidden = false;
    resource.hidden = true;
    shell.classList.remove("is-wide");
    input.focus();
  }

  function showResource(workflow) {
    renderResource(workflow);
    landing.hidden = true;
    resource.hidden = false;
    shell.classList.add("is-wide");
    closeGate(true);
    var title = resource.querySelector("[data-r-title]");
    title.setAttribute("tabindex", "-1");
    title.focus();
  }

  function setConfirmReady(next) {
    ready = next;
    confirmBtn.setAttribute("aria-disabled", next ? "false" : "true");
    confirmBtn.classList.toggle("btn--primary", next);
    if (next) countEl.hidden = true;
  }

  function resetGate() {
    window.clearInterval(timer);
    timer = 0;
    followed = false;
    left = 0;
    hint.textContent = "";
    countEl.hidden = true;
    countEl.textContent = "";
    setConfirmReady(false);
  }

  function tick() {
    if (left <= 0) {
      window.clearInterval(timer);
      timer = 0;
      hint.textContent = "";
      setConfirmReady(true);
      return;
    }
    countEl.hidden = false;
    countEl.textContent = String(left);
    left -= 1;
  }

  function armFollow() {
    if (followed) return;
    followed = true;
    left = WAIT_SECONDS;
    tick();
    timer = window.setInterval(tick, 1000);
  }

  function focusables() {
    return gatePanel.querySelectorAll("a[href], button:not([disabled])");
  }

  function openGate(workflow) {
    pending = workflow;
    if (!followed && !ready) resetGate();
    lastFocus = document.activeElement;
    gate.hidden = false;
    document.body.style.overflow = "hidden";
    var target = ready ? confirmBtn : followLink;
    target.focus();
  }

  function closeGate(silent) {
    if (gate.hidden) return;
    gate.hidden = true;
    document.body.style.overflow = "";
    hint.textContent = "";
    if (!silent && lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function unlock() {
    if (!pending) return;
    remember(pending);
    showResource(pending);
    pending = null;
  }

  function submitLink(raw) {
    var result = matchWorkflow(raw);
    if (result.error === "empty") {
      showMessage("Paste a link first.");
      input.focus();
      return;
    }
    if (result.error === "bad") {
      showMessage("That doesn\u2019t look like a link.");
      return;
    }
    if (result.error === "unknown") {
      showMessage("I don\u2019t have a workflow for that link yet.");
      return;
    }
    showMessage("");
    setPressed(result.workflow.note);
    if (sessionUnlocked()) {
      showResource(result.workflow);
      return;
    }
    openGate(result.workflow);
  }

  function setStep(index) {
    stepIndex = (index + STEP_COPY.length) % STEP_COPY.length;
    var copy = STEP_COPY[stepIndex];
    stepTitle.textContent = copy.title;
    stepText.textContent = copy.text;
    var tabs = how.querySelectorAll("[data-step]");
    for (var i = 0; i < tabs.length; i += 1) {
      var on = Number(tabs[i].getAttribute("data-step")) === stepIndex;
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      tabs[i].tabIndex = on ? 0 : -1;
    }
    panel.setAttribute("aria-labelledby", "wf-tab-" + stepIndex);
    var scenes = document.querySelectorAll("[data-scene]");
    for (var s = 0; s < scenes.length; s += 1) {
      scenes[s].classList.toggle("is-on", Number(scenes[s].getAttribute("data-scene")) === stepIndex);
    }
  }

  function startAutoplay() {
    window.clearInterval(autoplay);
    autoplay = window.setInterval(function () {
      if (paused || !landing || landing.hidden) return;
      setStep(stepIndex + 1);
    }, 3200);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    submitLink(input.value);
  });

  document.querySelectorAll("[data-fill]").forEach(function (card) {
    card.addEventListener("click", function () {
      var url = card.getAttribute("data-fill");
      input.value = url;
      setPressed(url);
      showMessage("");
      form.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
      input.focus();
    });
  });

  input.addEventListener("input", function () {
    setPressed(input.value.trim());
  });

  followLink.addEventListener("click", function () {
    armFollow();
  });

  confirmBtn.addEventListener("click", function () {
    if (!followed) {
      hint.textContent = "Follow on X first.";
      followLink.focus();
      return;
    }
    if (!ready) {
      hint.textContent = "Give it a second.";
      return;
    }
    unlock();
  });

  document.querySelector("[data-close]").addEventListener("click", function () {
    closeGate(false);
  });

  gate.addEventListener("click", function (event) {
    if (event.target === gate) closeGate(false);
  });

  document.addEventListener("keydown", function (event) {
    if (gate.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeGate(false);
      return;
    }
    if (event.key !== "Tab") return;
    var nodes = focusables();
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  resource.querySelector("[data-back]").addEventListener("click", function () {
    input.value = "";
    setPressed("");
    showLanding();
  });

  resource.querySelectorAll("[data-dl]").forEach(function (button) {
    button.addEventListener("click", function () {
      var workflow = bySlug(resource.dataset.slug);
      if (!workflow) return;
      if (button.getAttribute("data-dl") === "skill") {
        download(workflow.slug + "-SKILL.md", skillMarkdown(workflow));
        return;
      }
      download(workflow.slug + "-workflow.md", notesMarkdown(workflow));
    });
  });

  document.querySelector("[data-copy]").addEventListener("click", function (event) {
    var button = event.currentTarget;
    var workflow = bySlug(resource.dataset.slug);
    if (!workflow) return;
    var label = button.textContent;
    navigator.clipboard.writeText(workflow.request).then(
      function () {
        button.textContent = "Copied";
        window.setTimeout(function () {
          button.textContent = label;
        }, 1400);
      },
      function () {
        button.textContent = "Copy failed";
        window.setTimeout(function () {
          button.textContent = label;
        }, 1400);
      }
    );
  });

  how.querySelectorAll("[data-step]").forEach(function (tab) {
    tab.addEventListener("click", function () {
      setStep(Number(tab.getAttribute("data-step")));
      startAutoplay();
    });
  });

  how.addEventListener("mouseenter", function () {
    paused = true;
  });
  how.addEventListener("mouseleave", function () {
    paused = false;
  });

  setStep(1);
  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) startAutoplay();

  try {
    if (sessionUnlocked()) {
      var saved = bySlug(sessionStorage.getItem(SLUG_KEY));
      if (saved) showResource(saved);
    }
  } catch (err) {
    /* ignore */
  }
})();
