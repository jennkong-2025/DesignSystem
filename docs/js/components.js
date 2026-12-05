    const menu = document.querySelector("#menu");
    const links = document.querySelector("#top-links");
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") === "true";
      menu.setAttribute("aria-expanded", String(!open));
      links.classList.toggle("open", !open);
      document.body.classList.toggle("locked", !open);
    });
    links.addEventListener("click", () => {
      menu.setAttribute("aria-expanded", "false");
      links.classList.remove("open");
      document.body.classList.remove("locked");
    });

    document.querySelectorAll('[role="tablist"]').forEach(list => {
      const tabs = [...list.querySelectorAll('[role="tab"]')];
      const activateTab = active => {
        tabs.forEach(tab => {
          const selected = tab === active;
          tab.setAttribute("aria-selected", String(selected));
          const panel = document.getElementById(tab.getAttribute("aria-controls"));
          if (panel) panel.hidden = !selected;
        });
      };
      tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateTab(tab));
        tab.addEventListener("keydown", event => {
          if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          const delta = event.key === "ArrowRight" ? 1 : -1;
          const next = tabs[(index + delta + tabs.length) % tabs.length];
          activateTab(next);
          next.focus();
        });
      });
    });

    // Bottom tab bar: the selected tab becomes the current page; CSS swaps in its filled icon.
    document.querySelectorAll("nav.bottom-tab-bar").forEach(bar => {
      const items = [...bar.querySelectorAll(".bottom-tab")];
      items.forEach(item => item.addEventListener("click", () => {
        items.forEach(tab => tab === item ? tab.setAttribute("aria-current", "page") : tab.removeAttribute("aria-current"));
      }));
    });

    // Secondary nav Try it: pick a Title Bar Button Type and Format for each side.
    document.querySelectorAll("[data-sn-demo]").forEach(demo => {
      const GLYPH = { Back: "chevron-left", Close: "x", Cancel: "x", Done: "check", Custom: "info" };
      const GLYPH_WITH_TEXT = { Close: "clear", Cancel: "clear" }; // Figma uses the circled x beside text
      const LABEL = { Custom: "Help" };
      const render = side => {
        const box = demo.querySelector('[data-sn-side="' + side + '"]');
        const type = box.querySelector('[data-sn-type][aria-pressed="true"]').dataset.snType;
        const format = box.querySelector('[data-sn-format][aria-pressed="true"]').dataset.snFormat;
        box.querySelectorAll("[data-sn-format]").forEach(b => { b.disabled = type === "None"; });
        const slot = demo.querySelector('[data-sn-slot="' + side + '"]');
        if (type === "None") { slot.innerHTML = ""; return; }
        const label = LABEL[type] || type;
        const glyph = format === "Icon + text" ? (GLYPH_WITH_TEXT[type] || GLYPH[type]) : GLYPH[type];
        const icon = '<span class="glyph glyph-' + glyph + '" aria-hidden="true"></span>';
        slot.innerHTML = format === "Icon only"
          ? '<button class="tb-btn icon-only" type="button" aria-label="' + label + '">' + icon + "</button>"
          : '<button class="tb-btn" type="button">' + (format === "Icon + text" ? icon : "") + label + "</button>";
      };
      demo.querySelectorAll("[data-sn-side]").forEach(box => {
        const side = box.dataset.snSide;
        box.querySelectorAll("[data-sn-type], [data-sn-format]").forEach(btn => btn.addEventListener("click", () => {
          const attr = btn.hasAttribute("data-sn-type") ? "[data-sn-type]" : "[data-sn-format]";
          box.querySelectorAll(attr).forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
          render(side);
        }));
        render(side);
      });
      const subtitleBox = demo.querySelector("[data-sn-show-subtitle]");
      const subtitle = demo.querySelector("[data-sn-subtitle]");
      if (subtitleBox && subtitle) subtitleBox.addEventListener("change", () => { subtitle.hidden = !subtitleBox.checked; });
    });

    document.querySelectorAll(".top-nav-web").forEach(nav => {
      const items = [...nav.querySelectorAll(".top-nav-item")];
      items.forEach(item => {
        item.addEventListener("click", () => {
          items.forEach(tab => {
            if (tab === item) tab.setAttribute("aria-current", "page");
            else tab.removeAttribute("aria-current");
          });
        });
      });
    });

    document.querySelectorAll(".chip[aria-pressed]").forEach(control => {
      control.addEventListener("click", () => {
        const group = control.parentElement.querySelectorAll("[aria-pressed]");
        group.forEach(item => item.setAttribute("aria-pressed", String(item === control)));
      });
    });
    document.querySelectorAll(".quick-replies[data-choice-group]").forEach(group => {
      group.querySelectorAll(".reply-chip[aria-pressed]").forEach(control => {
        control.addEventListener("click", () => {
          group.querySelectorAll(".reply-chip[aria-pressed]").forEach(item => item.setAttribute("aria-pressed", String(item === control)));
        });
      });
    });
    document.querySelectorAll(".multi-replies:not([data-ms] *) .reply-chip[aria-pressed]").forEach(control => {
      control.addEventListener("click", () => {
        control.setAttribute("aria-pressed", String(control.getAttribute("aria-pressed") !== "true"));
      });
    });
    const messageCompose = document.querySelector("#message-compose");
    const messageSend = document.querySelector("#message-send");
    if (messageCompose && messageSend) {
      const syncComposer = () => {
        const ready = messageCompose.value.trim().length > 0;
        messageSend.disabled = !ready;
        messageSend.classList.toggle("ready", ready);
      };
      messageCompose.addEventListener("input", syncComposer);
      syncComposer();
    }
    // Demo switch: one demo box with tabs that swap which view (states, sizes, ...) is shown.
    document.querySelectorAll("[data-demo-switch]").forEach(demo => {
      const tabs = [...demo.querySelectorAll('[role="tab"]')];
      const show = (tab, focus) => {
        tabs.forEach(t => {
          const on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
        });
        if (focus) tab.focus();
      };
      tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => show(tab));
        tab.addEventListener("keydown", e => {
          const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          show(tabs[(to + tabs.length) % tabs.length], true);
        });
      });
    });
    document.querySelectorAll('.segmented[role="radiogroup"]').forEach(group => {
      const segments = [...group.querySelectorAll('[role="radio"]')];
      const select = segment => {
        segments.forEach(item => {
          const chosen = item === segment;
          item.setAttribute("aria-checked", String(chosen));
          item.tabIndex = chosen ? 0 : -1;
        });
      };
      segments.forEach((segment, index) => {
        segment.addEventListener("click", () => select(segment));
        segment.addEventListener("keydown", event => {
          if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          const delta = event.key === "ArrowRight" ? 1 : -1;
          const next = segments[(index + delta + segments.length) % segments.length];
          select(next);
          next.focus();
        });
      });
    });

    document.querySelectorAll("[data-choice-group]").forEach(group => {
      const choices = [...group.querySelectorAll('[role="radio"]')];
      choices.forEach(choice => {
        choice.addEventListener("click", () => {
          choices.forEach(item => item.setAttribute("aria-checked", String(item === choice)));
        });
      });
    });

    document.querySelectorAll(".banner .dismiss:not(#close-toast)").forEach(button => {
      button.addEventListener("click", () => button.closest(".banner").remove());
    });

    const note = document.querySelector("#tf-note");
    const noteCount = document.querySelector("#tf-note-count");
    if (note && noteCount) {
      const field = note.closest(".field");
      const syncCount = () => {
        const over = note.value.length > 200;
        noteCount.textContent = note.value.length + " / 200";
        field.classList.toggle("is-error", over);
        note.setAttribute("aria-invalid", String(over));
        let msg = field.querySelector(".error-msg");
        if (over && !msg) {
          msg = document.createElement("p");
          msg.className = "hint error-msg"; msg.id = "tf-note-error"; msg.textContent = "Response is too long.";
          field.appendChild(msg);
          note.setAttribute("aria-describedby", "tf-note-count tf-note-error");
        } else if (!over && msg) { msg.remove(); note.setAttribute("aria-describedby", "tf-note-count"); }
      };
      note.addEventListener("input", syncCount);
      syncCount();
    }

    // Arrow keys, Home and End move between items in a list of buttons.
    function arrowNav(items, event) {
      const i = items.indexOf(document.activeElement);
      let next = -1;
      if (event.key === "ArrowDown") next = (i + 1) % items.length;
      if (event.key === "ArrowUp") next = (i - 1 + items.length) % items.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = items.length - 1;
      if (next < 0) return false;
      event.preventDefault();
      items[next].focus();
      return true;
    }

    // Dropdown — Figma a11y: focus moves to the first option on open and back to the field on close.
    document.querySelectorAll(".dropdown").forEach(dropdown => {
      const trigger = dropdown.querySelector(".dropdown-trigger");
      const menu = dropdown.querySelector(".dropdown-menu");
      if (!trigger || !menu) return;
      const options = [...menu.querySelectorAll('[role="option"]')];
      const isOpen = () => trigger.getAttribute("aria-expanded") === "true";
      const close = refocus => {
        if (!isOpen()) return;
        trigger.setAttribute("aria-expanded", "false");
        menu.hidden = true;
        if (refocus) trigger.focus();
      };
      const open = () => {
        trigger.setAttribute("aria-expanded", "true");
        menu.hidden = false;
        (options.find(o => o.getAttribute("aria-selected") === "true") || options[0]).focus();
      };
      trigger.addEventListener("click", () => (isOpen() ? close(true) : open()));
      trigger.addEventListener("keydown", event => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); open(); }
      });
      options.forEach(option => {
        option.addEventListener("click", () => {
          const label = trigger.querySelector("span");
          const name = option.querySelector("strong");
          if (label) label.textContent = (name || option).textContent;
          options.forEach(item => item.setAttribute("aria-selected", String(item === option)));
          close(true);
        });
      });
      menu.addEventListener("keydown", event => {
        if (event.key === "Escape") { event.preventDefault(); close(true); return; }
        if (event.key === "Tab") { close(false); return; }
        arrowNav(options, event);
      });
      document.addEventListener("click", event => { if (!dropdown.contains(event.target)) close(false); });
    });

    // Dropdown menu examples: arrow keys move between items; filter options toggle (multi-select).
    document.querySelectorAll(".dd-variants .dd-menu").forEach(menu => {
      const items = [...menu.querySelectorAll(".dd-option, .dd-action")];
      if (!items.length) return;
      menu.addEventListener("keydown", event => arrowNav(items, event));
      menu.querySelectorAll(".dd-option").forEach(option => {
        option.addEventListener("click", () => option.setAttribute("aria-selected", String(option.getAttribute("aria-selected") !== "true")));
      });
    });

    const calGrid = document.querySelector("#cal-grid");
    const calLabel = document.querySelector("#cal-date-label");
    if (calGrid) {
      const disabled = new Set([1, 2, 4, 5, 17, 20]);
      const today = 3;
      let selected = 8;
      const weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const blanks = 3;
      for (let day = 1; day <= 30; day++) {
        if (day === 1) {
          for (let i = 0; i < blanks; i++) {
            const spacer = document.createElement("span");
            spacer.setAttribute("aria-hidden", "true");
            calGrid.appendChild(spacer);
          }
        }
        const button = document.createElement("button");
        button.type = "button";
        button.className = "cal-day";
        button.innerHTML = "<span>" + day + "</span>";
        button.setAttribute("aria-label", weekday[(blanks + day - 1) % 7] + ", April " + day);
        button.disabled = disabled.has(day);
        if (day === today) button.setAttribute("aria-current", "date");
        button.setAttribute("aria-selected", String(day === selected));
        button.addEventListener("click", () => {
          selected = day;
          calGrid.querySelectorAll("button").forEach(item => item.setAttribute("aria-selected", String(item === button)));
          if (calLabel) calLabel.textContent = weekday[(blanks + day - 1) % 7] + ", April " + day;
        });
        calGrid.appendChild(button);
      }
    }
    if (calGrid) {
      calGrid.addEventListener("keydown", event => {
        const days = [...calGrid.querySelectorAll(".cal-day")];
        const i = days.indexOf(document.activeElement);
        if (i < 0) return;
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
        if (!step) return;
        event.preventDefault();
        let j = i + step;
        while (days[j] && days[j].disabled) j += step > 0 ? 1 : -1; // skip unavailable days
        if (days[j]) days[j].focus();
      });
    }

    document.querySelectorAll(".time-slots").forEach(group => {
      const slots = [...group.querySelectorAll("button")];
      slots.forEach(slot => {
        slot.addEventListener("click", () => {
          slots.forEach(item => {
            const on = item === slot;
            item.setAttribute("aria-pressed", String(on));
            item.setAttribute("aria-checked", String(on));
          });
        });
      });
    });

    const slider = document.querySelector(".slider input[type='range']");
    const sliderValue = document.querySelector("#slider-value");
    const syncSlider = () => {
      if (!slider) return;
      const fill = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
      slider.style.setProperty("--fill", fill + "%");
      if (sliderValue) sliderValue.textContent = slider.value;
      slider.setAttribute("aria-valuetext", slider.value + " weeks");
    };
    if (slider) {
      slider.addEventListener("input", syncSlider);
      syncSlider();
    }

    const stars = [...document.querySelectorAll(".stars[role='radiogroup'] button")];
    stars.forEach((star, index) => {
      const paint = value => {
        stars.forEach((item, i) => item.setAttribute("aria-checked", String(i <= value)));
      };
      star.addEventListener("click", () => paint(index));
    });

    const otpBoxes = [...document.querySelectorAll("#otp-row .otp-box")];
    otpBoxes.forEach((box, index) => {
      box.addEventListener("input", () => {
        box.value = box.value.replace(/\D/g, "").slice(0, 1);
        if (box.value && otpBoxes[index + 1]) otpBoxes[index + 1].focus();
      });
      box.addEventListener("keydown", event => {
        if (event.key === "Backspace" && !box.value && otpBoxes[index - 1]) otpBoxes[index - 1].focus();
      });
    });

    const dateCal = document.querySelector(".date-cal");
    if (dateCal) dateCal.addEventListener("click", () => { window.location.hash = "calendar"; });

    document.querySelectorAll("input[data-indeterminate]").forEach(box => { box.indeterminate = true; });
    const cbAll = document.querySelector("#cb-all");
    const cbChildren = [...document.querySelectorAll(".cb-child")];
    if (cbAll && cbChildren.length) {
      const syncAll = () => {
        const on = cbChildren.filter(b => b.checked).length;
        cbAll.checked = on === cbChildren.length;
        cbAll.indeterminate = on > 0 && on < cbChildren.length;
      };
      cbAll.addEventListener("change", () => { cbChildren.forEach(b => { b.checked = cbAll.checked; }); syncAll(); });
      cbChildren.forEach(b => b.addEventListener("change", syncAll));
      syncAll();
    }
    // Clear button (close-circle): clears the field's text and hides itself; it returns once there is text again.
    // Disabled and read-only fields can't be changed, so their clear buttons do nothing.
    document.querySelectorAll(".control-row .clear-btn").forEach(btn => {
      const input = btn.dataset.clear ? document.getElementById(btn.dataset.clear) : btn.closest(".control-row").querySelector("input");
      if (!input) return;
      btn.addEventListener("click", () => {
        if (input.disabled || input.readOnly) return;
        input.value = "";
        btn.hidden = true;
        input.focus();
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      input.addEventListener("input", () => { if (!input.disabled && !input.readOnly) btn.hidden = !input.value; });
    });

    const modal = document.querySelector("#component-modal");
    if (modal) {
      document.querySelector("#open-modal").addEventListener("click", () => modal.showModal());
      document.querySelector("#close-modal").addEventListener("click", () => modal.close());
      document.querySelector("#confirm-modal").addEventListener("click", () => {
        modal.close();
        showToast();
      });
      modal.addEventListener("click", event => {
        if (event.target === modal) modal.close();
      });
    }

    const toast = document.querySelector("#toast");
    let toastTimer;
    document.querySelectorAll("#show-toast, [data-show-toast]").forEach(b => b.addEventListener("click", showToast));
    if (toast) document.querySelector("#close-toast").addEventListener("click", () => toast.hidden = true);
    function showToast() {
      if (!toast) return;
      clearTimeout(toastTimer);
      toast.hidden = true;
      void toast.offsetWidth; // restart the slide-up when pressed again
      toast.hidden = false;
      toastTimer = setTimeout(() => toast.hidden = true, 3000); // Figma: auto-dismiss after 3 seconds when appropriate
    }

    // Chat Input Try it: Send turns on with text; sending shows Stop while "Dot" responds, then resets.
    document.querySelectorAll("[data-chat-try]").forEach(box => {
      const field = box.querySelector(".ci-field");
      const btn = box.querySelector("[data-send]");
      const status = box.querySelector("[data-chat-status]");
      const icon = btn.querySelector("img");
      let timer;
      const setKind = kind => {
        btn.className = "sb " + kind;
        btn.setAttribute("aria-label", kind === "stop" ? "Stop response" : "Send message");
        if (kind === "disabled") btn.setAttribute("aria-disabled", "true"); else btn.removeAttribute("aria-disabled");
        icon.src = "assets/images/" + (kind === "stop" ? "cb-stop-icon.svg" : kind === "disabled" ? "cb-send-icon-grey.svg" : "cb-send-icon-white.svg");
      };
      field.addEventListener("input", () => { if (!btn.classList.contains("stop")) setKind(field.value.trim() ? "send" : "disabled"); });
      field.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); btn.click(); } });
      btn.addEventListener("click", () => {
        if (btn.classList.contains("stop")) { clearTimeout(timer); setKind(field.value.trim() ? "send" : "disabled"); status.textContent = "Response stopped"; return; }
        if (!field.value.trim()) return;
        field.value = ""; setKind("stop"); status.textContent = "Message sent. Dot is responding.";
        timer = setTimeout(() => { setKind("disabled"); status.textContent = "Dot responded"; }, 2500);
      });
    });

    // Message thread Try it: member sends text and/or an image, sees Sending… then Sent, and Dot replies after "Thinking".
    document.querySelectorAll("[data-thread-try]").forEach(th => {
      const log = th.querySelector("[data-log]");
      const field = th.querySelector("[data-field]");
      const send = th.querySelector("[data-send]");
      const icon = send.querySelector("img");
      const pending = th.querySelector("[data-pending]");
      const sheet = th.querySelector("[data-sheet]");
      const add = th.querySelector("[data-add]");
      const photoIn = th.querySelector("[data-photo]");
      const fileIn = th.querySelector("[data-file]");
      const chipsBox = th.querySelector("[data-chips]");
      const inputBox = th.querySelector(".th-foot > .ci:not(.end)");
      const endBox = th.querySelector("[data-end]");
      const startLog = log.innerHTML;
      const script = th.dataset.script || "";
      let attachments = [];
      let chips = [];
      let busy = false;
      let replies = 0;
      const esc = s => s.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
      const scroll = () => { log.scrollTop = log.scrollHeight; };
      const setSend = kind => {
        send.className = "sb " + kind;
        send.setAttribute("aria-label", kind === "stop" ? "Stop response" : "Send message");
        if (kind === "disabled") send.setAttribute("aria-disabled", "true"); else send.removeAttribute("aria-disabled");
        icon.src = "assets/images/" + (kind === "stop" ? "cb-stop-icon.svg" : kind === "disabled" ? "cb-send-icon-grey.svg" : "cb-send-icon-white.svg");
      };
      const sync = () => { if (!busy) setSend(field.value.trim() || attachments.length || chips.length ? "send" : "disabled"); };
      // Multi-select: a picked symptom turns grey in the list and shows as a removable chip in the input.
      const msChip = name => [...log.querySelectorAll("[data-ms] .reply-chip")].find(c => c.textContent === name);
      const renderChips = () => {
        if (!chipsBox) return;
        chipsBox.hidden = !chips.length;
        chipsBox.innerHTML = chips.map((n, i) => '<button class="ci-chip" type="button" aria-label="Remove ' + esc(n) + '" data-chip="' + i + '">' + esc(n) + '<img src="assets/images/ci-chip-close.svg" alt=""></button>').join("");
        field.placeholder = chips.length ? "" : (field.dataset.ph || field.placeholder);
        sync();
      };
      if (chipsBox) {
        field.dataset.ph = field.placeholder;
        chipsBox.addEventListener("click", e => {
          const b = e.target.closest("[data-chip]");
          if (!b) return;
          const name = chips.splice(Number(b.dataset.chip), 1)[0];
          const c = msChip(name);
          if (c) c.setAttribute("aria-pressed", "false");
          renderChips(); field.focus();
        });
      }
      const toggleChip = c => {
        const name = c.textContent;
        const on = c.getAttribute("aria-pressed") !== "true";
        c.setAttribute("aria-pressed", String(on));
        if (on) chips.push(name); else chips = chips.filter(n => n !== name);
        renderChips();
      };
      log.addEventListener("click", e => {
        const c = e.target.closest(".reply-chip");
        if (!c || busy) return;
        if (c.closest("[data-ms]")) toggleChip(c);
        else if (c.closest("[data-qr]")) { c.setAttribute("aria-pressed", "true"); post(c.textContent); }
      });
      const renderPending = () => {
        pending.hidden = !attachments.length;
        pending.innerHTML = attachments.map((a, i) => a.kind === "image"
          ? '<span class="th-thumb">' + (a.url ? '<img class="photo" src="' + a.url + '" alt="">' : "") + '<button class="th-remove" type="button" aria-label="Remove ' + esc(a.name) + '" data-i="' + i + '"></button></span>'
          : '<span class="th-thumb file"><img src="assets/images/att-file-blue.svg" alt=""><span>' + esc(a.name) + '</span><button class="th-remove" type="button" aria-label="Remove ' + esc(a.name) + '" data-i="' + i + '"></button></span>').join("");
        sync();
      };
      pending.addEventListener("click", e => {
        const b = e.target.closest("[data-i]");
        if (!b) return;
        attachments.splice(Number(b.dataset.i), 1);
        renderPending(); field.focus();
      });
      const openSheet = () => { sheet.hidden = false; sheet.querySelector("[data-pick]").focus(); };
      const closeSheet = () => { sheet.hidden = true; add.focus(); };
      add.addEventListener("click", openSheet);
      sheet.addEventListener("click", e => { if (e.target === sheet) closeSheet(); });
      sheet.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeSheet(); } });
      // Escape inside the Try it modal closes the upload sheet first, not the modal.
      document.addEventListener("cancel", e => { if (!sheet.hidden && e.target.contains(th)) { e.preventDefault(); closeSheet(); } }, true);
      sheet.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
        const pick = b.dataset.pick;
        closeSheet();
        if (pick === "camera") { attachments.push({ kind: "image", name: "Photo.jpg", url: "" }); renderPending(); }
        if (pick === "photo") photoIn.click();
        if (pick === "file") fileIn.click();
      }));
      photoIn.addEventListener("change", () => {
        [...photoIn.files].forEach(f => attachments.push({ kind: "image", name: f.name, url: URL.createObjectURL(f) }));
        photoIn.value = ""; renderPending();
      });
      fileIn.addEventListener("change", () => {
        [...fileIn.files].forEach(f => attachments.push(f.type.startsWith("image/") ? { kind: "image", name: f.name, url: URL.createObjectURL(f) } : { kind: "file", name: f.name }));
        fileIn.value = ""; renderPending();
      });
      const dotSays = html => '<article class="rs dot"><div class="message-byline"><span class="message-avatar dot-av" aria-hidden="true"><img src="assets/images/d9a9bb3770.svg" alt=""></span><span>Dot</span></div><div class="rs-text">' + html + "</div></article>";
      const REPLIES = [
        "Thanks, Riley. Can you tell me a bit more about what’s going on and when it started?",
        "Got it. I’m connecting you with the Care Team so a nurse can take a closer look.",
        "Thanks for sharing. Is there anything else you’d like the Care Team to know?"
      ];
      // Scripted replies: each returns Dot's next message (HTML), which can include new quick replies.
      const qrHtml = (label, opts, stack) => '<div class="th-replies" data-qr><p class="reply-label">' + label + '</p><div class="quick-replies' + (stack ? " stack" : "") + '">' + opts.map(o => '<button class="reply-chip" type="button">' + o + "</button>").join("") + "</div></div>";
      const SCRIPTS = {
        quick: [
          // One answer, then the chat ends (Chat Input State=End chat).
          t => ({ "Find care": "I’ve added a list of in-network providers near you to Activity. You can book a visit from there.",
            "Understand a bill": "I’ve added a guide to reading your bill to Activity, along with a way to send it to the Care Team for review.",
            "Review my benefits": "I’ve added a summary of your coverage, copays, and deductible to Activity.",
            "Talk to the Care Team": "I’ve let the Care Team know. A care coordinator will message you here shortly.",
            "Other": "Thanks, Riley. I’ve shared your request with the Care Team, and someone will follow up here." }[t] || "Thanks, Riley. I’ve shared that with the Care Team, and someone will follow up here.") + "\u0002"
        ],
        multi: [
          t => "Thanks for sharing that.</p><p class=\"rs-q\">How long have you had these symptoms?</p>\u0001" + qrHtml("Select or describe what you need:", ["Less than 1 day", "1–3 days", "More than 3 days"], false),
          () => "Thanks, Riley. Based on what you shared, a Care Team clinician can review your symptoms and recommend next steps. Would you like me to connect you now?"
        ]
      };
      const post = override => {
        let text = typeof override === "string" ? override : field.value.trim();
        if (typeof override !== "string" && chips.length) text = chips.join(", ") + (text ? ", " + text : "");
        if ((!text && !attachments.length) || busy) return;
        // Sending answers the open reply set, so those choices leave the thread.
        log.querySelectorAll("[data-qr], [data-ms]").forEach(r => r.remove());
        log.querySelectorAll(".msg-status").forEach(s => s.remove());
        const hadImage = attachments.some(a => a.kind === "image");
        let html = "";
        attachments.forEach(a => {
          html += a.kind === "image"
            ? '<figure class="att-img member"><div class="att-photo' + (a.url ? " real" : "") + '" role="img" aria-label="Photo: ' + esc(a.name) + '">' + (a.url ? '<img src="' + a.url + '" alt="">' : "") + "</div><figcaption>" + esc(a.name) + "</figcaption></figure>"
            : '<button class="att member" type="button"><img src="assets/images/att-file-blue.svg" alt=""><span>' + esc(a.name) + "</span></button>";
        });
        if (text) html += '<article class="rs member ' + "newest" + ' sending"><div class="rs-bubble"><p>' + esc(text) + "</p></div></article>";
        const wrap = document.createElement("div");
        wrap.className = "rs-mem";
        wrap.innerHTML = html + '<p class="msg-status sending">Sending...</p>';
        log.appendChild(wrap);
        if (typeof override !== "string") field.value = "";
        attachments = []; chips = []; renderPending(); renderChips();
        busy = true; setSend("stop"); scroll();
        setTimeout(() => {
          wrap.querySelector(".msg-status").className = "msg-status sent";
          wrap.querySelector(".msg-status").textContent = "Sent";
          wrap.querySelectorAll(".sending").forEach(el => el.classList.remove("sending"));
          const thinking = document.createElement("div");
          thinking.innerHTML = dotSays('<p class="rs-thinking">Thinking...</p>');
          log.appendChild(thinking.firstChild); scroll();
          setTimeout(() => {
            const steps = SCRIPTS[script] || [];
            let reply = hadImage ? "Thanks for the photo. I’ve added it to your conversation so the Care Team can see it."
              : steps[replies] ? steps[replies](text) : REPLIES[Math.min(replies - steps.length, REPLIES.length - 1)];
            if (!hadImage) replies++;
            const ends = reply.endsWith("\u0002");
            const [msg, extra] = reply.replace("\u0002", "").split("\u0001");
            log.lastElementChild.outerHTML = dotSays("<p>" + msg + "</p>") + (extra || "");
            if (ends) {
              log.insertAdjacentHTML("beforeend", '<div class="system-message"><p>Chat ended</p></div>');
              inputBox.hidden = true; endBox.hidden = false; endBox.querySelector("[data-restart]").focus();
            }
            busy = false; sync(); scroll();
          }, 1400);
        }, 900);
      };
      endBox.querySelector("[data-restart]").addEventListener("click", () => {
        log.innerHTML = startLog; replies = 0;
        endBox.hidden = true; inputBox.hidden = false; field.focus(); scroll();
      });
      field.addEventListener("input", sync);
      field.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); post(); } });
      send.addEventListener("click", post);
    });

    // Accordion (Lists): the header toggles its section and flips the arrow.
    document.querySelectorAll("[data-acc] .acc-head[aria-controls]").forEach(head => {
      head.addEventListener("click", () => {
        const open = head.getAttribute("aria-expanded") !== "true";
        const wrap = head.closest("[data-acc]");
        head.setAttribute("aria-expanded", String(open));
        wrap.querySelectorAll(".cc-divider, .acc-body").forEach(el => { el.hidden = !open; });
        const arrow = head.querySelector(".acc-arrow");
        arrow.src = arrow.src.replace(open ? "arrow-down-16" : "arrow-up-16", open ? "arrow-up-16" : "arrow-down-16");
      });
    });

    // Chips: interactive chips toggle; appointment slots pick one; Chip Static Row expands its second row.
    document.querySelectorAll("[data-chip-toggle] .chip-i").forEach(chipBtn => {
      chipBtn.addEventListener("click", () => chipBtn.setAttribute("aria-pressed", String(chipBtn.getAttribute("aria-pressed") !== "true")));
    });
    document.querySelectorAll("[data-appt-group]").forEach(group => {
      const slots = [...group.querySelectorAll(".chip-appt")];
      slots.forEach(slot => slot.addEventListener("click", () => slots.forEach(s => s.setAttribute("aria-checked", String(s === slot)))));
    });
    document.querySelectorAll("[data-chip-row]").forEach(row => {
      const toggle = row.querySelector("[data-row-toggle]");
      const more = [...row.querySelectorAll("[data-more]")];
      if (!toggle) return;
      toggle.addEventListener("click", () => {
        const open = toggle.getAttribute("aria-expanded") !== "true";
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", "+ " + more.length + ", " + (open ? "hide " : "show ") + more.length + " more tags");
        more.forEach(m => { m.hidden = !open; });
      });
    });

    // List Group: switch which List item type the group's items use (Icon is the default).
    document.querySelectorAll("[data-lg-demo]").forEach(demo => {
      const ARROW = '<span class="ls-trail"><img src="assets/images/arrow-right-16.svg" alt=""></span>';
      const items = [...demo.querySelectorAll(".ls-gitem")].map(el => ({
        el, title: el.querySelector(".ls-title").textContent, sub: el.querySelector(".ls-sub").textContent,
        icon: el.querySelector(".ls-lead-circle img").getAttribute("src"),
        illus: el.dataset.illus || "pill-bottle"
      }));
      const LEAD = {
        "Checkbox": () => '<span class="ls-box" aria-hidden="true"></span>',
        "Radio Button": () => '<span class="ls-radio" aria-hidden="true"></span>',
        "Icon": it => '<span class="ls-lead-circle"><img src="' + it.icon + '" alt=""></span>',
        "with button": it => '<span class="ls-lead-circle"><img src="' + it.icon + '" alt=""></span>',
        "Bulleted": () => '<span class="ls-check" aria-hidden="true"></span>',
        // Illustration container, Size=M (56px), holding any Anatomy illustration
        "Illustration": it => '<span class="illus-container m"><img src="assets/images/illustrations/' + it.illus + '.svg" alt=""></span>'
      };
      const TRAIL = {
        "default": ARROW, "Icon": ARROW, "Illustration": ARROW,
        "with button": '<span class="ls-trail"><button class="btn small secondary" type="button">View</button></span>',
        "Icon Button": '<span class="ls-trail"><button class="cc-icon-btn" type="button" aria-label="More options"><span class="cc-dots" aria-hidden="true"></span></button></span>'
      };
      const LINK = ["default", "Icon", "Illustration"];
      const render = type => items.forEach(it => {
        const tag = LINK.includes(type) ? "a" : "div";
        const html = "<" + tag + ' class="ls-gitem" data-illus="' + it.illus + '"' + (tag === "a" ? ' href="#list-group"' : "") + ">" + (LEAD[type] ? LEAD[type](it) : "") +
          '<span class="ls-content"><span class="ls-text"><span class="ls-title">' + it.title + '</span><span class="ls-sub">' + it.sub + "</span></span></span>" +
          (TRAIL[type] || "") + "</" + tag + ">";
        const tpl = document.createElement("template");
        tpl.innerHTML = html;
        const next = tpl.content.firstElementChild;
        it.el.replaceWith(next);
        it.el = next;
      });
      const buttons = [...demo.querySelectorAll("[data-lg-type]")];
      buttons.forEach(btn => btn.addEventListener("click", () => {
        buttons.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        render(btn.dataset.lgType);
      }));
    });

    // Save (bookmark) buttons announce their state and action (Figma Preview Card accessibility).
    document.querySelectorAll("[data-save]").forEach(btn => {
      btn.addEventListener("click", () => {
        const saved = btn.getAttribute("aria-pressed") !== "true";
        btn.setAttribute("aria-pressed", String(saved));
        btn.setAttribute("aria-label", (saved ? "Remove saved provider, " : "Save provider, ") + btn.dataset.save);
      });
    });

    // "Try it": every component with a Try it demo gets a button at the right end of its source links.
    // The demo moves into a modal while it's open (so its behavior stays wired up) and moves back on close.
    // Toast is the exception: its button pops the real toast instead of opening the modal.
    const tryModal = document.createElement("dialog");
    tryModal.className = "try-modal";
    tryModal.setAttribute("aria-labelledby", "try-modal-title");
    tryModal.innerHTML = '<div class="try-modal-head"><h3 id="try-modal-title"></h3>' +
      '<button class="dismiss try-modal-close" type="button" aria-label="Close"></button></div><div class="try-modal-body"></div>';
    document.body.appendChild(tryModal);
    const tryBody = tryModal.querySelector(".try-modal-body");
    let tryReturn = null;
    tryModal.querySelector(".try-modal-close").addEventListener("click", () => tryModal.close());
    tryModal.addEventListener("click", event => { if (event.target === tryModal) tryModal.close(); });
    tryModal.addEventListener("close", () => {
      if (tryReturn) { tryReturn.home.appendChild(tryReturn.stage); tryReturn = null; }
    });

    document.querySelectorAll(".card-subsection").forEach(sub => {
      const demo = [...sub.querySelectorAll(":scope > .demo")].find(d => {
        const label = d.querySelector(".demo-label");
        return label && label.textContent.trim().toLowerCase() === "try it";
      });
      const links = sub.querySelector(".sub-head .source-links");
      if (!demo || !links) return;
      const title = demo.dataset.tryTitle || sub.querySelector(".sub-head h4").firstChild.textContent.trim();
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn small try-it-btn";
      button.textContent = "Try it";
      demo.hidden = true;
      if (sub.id === "toasts") {
        button.setAttribute("aria-label", "Try it: show a toast");
        button.addEventListener("click", showToast);
      } else {
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-label", "Try " + title);
        const stage = demo.querySelector(".stage");
        button.addEventListener("click", () => {
          tryModal.querySelector("h3").textContent = title;
          tryReturn = { stage, home: demo };
          tryBody.appendChild(stage);
          tryModal.showModal();
          const first = stage.querySelector("input:not([type=hidden]), button, [tabindex]:not([tabindex='-1'])");
          if (first) first.focus();
        });
      }
      links.appendChild(button);
    });

    const sections = [...document.querySelectorAll("main section[id]")];
    const sideLinks = [...document.querySelectorAll(".side-nav a.sub")];
    const navGroups = [...document.querySelectorAll("[data-nav-group]")];

    function setGroupOpen(group, open) {
      const toggle = group.querySelector(".nav-toggle");
      const panel = toggle && document.getElementById(toggle.getAttribute("aria-controls"));
      if (!toggle || !panel) return;
      toggle.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    }

    function openGroupForHash(hash) {
      const id = (hash || "").replace(/^#/, "");
      if (!id) return;
      const match = navGroups.find(group => {
        return [...group.querySelectorAll("a")].some(link => link.hash === "#" + id);
      });
      if (match) setGroupOpen(match, true);
    }

    openGroupForHash(location.hash);

    document.querySelectorAll(".nav-toggle").forEach(button => {
      button.addEventListener("click", () => {
        const group = button.closest("[data-nav-group]");
        const open = button.getAttribute("aria-expanded") !== "true";
        setGroupOpen(group, open);
      });
    });

    sideLinks.forEach(link => {
      link.addEventListener("click", () => openGroupForHash(link.hash));
    });

    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      sideLinks.forEach(link => link.setAttribute("aria-current", String(link.hash === "#" + visible.target.id)));
    }, { rootMargin: "-20% 0px -65%", threshold: [0, .25, .5] });
    sections.forEach(section => observer.observe(section));
  
