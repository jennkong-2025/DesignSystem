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

    const bottomIcons = {
      Home: { on: "assets/icons/house-filled.svg", off: "assets/icons/house.svg" },
      Messages: { on: "assets/icons/comment-right.svg", off: "assets/icons/comment-right.svg" },
      Activity: { on: "assets/icons/list.svg", off: "assets/icons/list.svg" },
      Me: { on: "assets/icons/person-circle.svg", off: "assets/icons/person-circle.svg" }
    };
    document.querySelectorAll(".bottom-tab-bar").forEach(bar => {
      const items = [...bar.querySelectorAll(".bottom-tab")];
      items.forEach(item => {
        item.addEventListener("click", () => {
          items.forEach(tab => {
            const current = tab === item;
            if (current) tab.setAttribute("aria-current", "page");
            else tab.removeAttribute("aria-current");
            const label = tab.querySelector("span:last-child").textContent.trim();
            const img = tab.querySelector("img");
            const icons = bottomIcons[label];
            if (img && icons) img.src = current ? icons.on : icons.off;
          });
        });
      });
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
    document.querySelectorAll(".multi-replies .reply-chip[aria-pressed]").forEach(control => {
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
      const title = sub.querySelector(".sub-head h4").firstChild.textContent.trim();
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
  
