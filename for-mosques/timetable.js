(() => {
  // The same links work without JavaScript. Only offer years with real files.
  const library = document.getElementById("workbooks");
  const picker = document.getElementById("template-picker");
  const years = picker.querySelector(".years");
  const download = picker.querySelector(".download");
  const language = document.getElementById("workbook-language");
  const languages = new Map(Array.from(language.options, option => [option.value, option.textContent]));
  const caption = download.textContent.trim();
  const sheetNames = document.querySelectorAll("[data-workbook-tab]");
  let lastLanguage;
  const files = new Map();
  for (const row of library.querySelectorAll("[data-year]")) {
    files.set(Number(row.dataset.year), row.querySelectorAll("a[download]"));
  }

  const available = Array.from(files.keys()).filter(value => value <= 2049).sort((a, b) => a - b);
  let firstYear;
  let timer;

  function updateDownload() {
    const year = picker.querySelector('input[name="year"]:checked');
    const count = picker.querySelector('input[name="count"]:checked');
    if (!year || !count) return;
    const link = files.get(Number(year.value))[Number(count.value) - 1];
    // The original English URLs have no language suffix. Always derive the
    // link from this page's static archive so repeated changes never stack.
    const code = languages.has(language.value) ? language.value : "en";
    const ending = code === "en" ? ".xlsx" : "-" + code + ".xlsx";
    const href = link.getAttribute("href").replace(/(?:-(?:ar|ur|fr|id))?\.xlsx$/, ending);
    download.setAttribute("href", href);
    download.setAttribute("aria-label", [caption, link.getAttribute("aria-label"), languages.get(code)].join(" · "));
    if (lastLanguage !== code) {
      for (const label of sheetNames) {
        const title = label.getAttribute("data-" + code);
        label.lang = code;
        label.textContent = title ? " (" + title + ")" : "";
        label.hidden = !title;
      }
      lastLanguage = code;
    }
  }

  function showYears(options) {
    const previous = picker.querySelector('input[name="year"]:checked');
    const selected = previous && options.includes(Number(previous.value))
      ? Number(previous.value) : options[0];
    const hadFocus = years.contains(document.activeElement);
    years.replaceChildren(...options.map(year => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "year";
      input.value = String(year);
      input.checked = year === selected;
      const title = document.createElement("span");
      title.textContent = String(year);
      label.append(input, title);
      return label;
    }));
    updateDownload();
    library.hidden = true;
    picker.hidden = false;
    if (hadFocus) years.querySelector("input:checked").focus();
  }

  function refresh() {
    const now = new Date();
    const year = now.getFullYear();
    const options = available.filter(value => value >= year).slice(0, 5);
    if (!options.length) {
      // If the device clock is beyond the archive, leave every file accessible.
      picker.hidden = true;
      library.hidden = false;
      firstYear = undefined;
    } else if (firstYear !== options[0]) {
      showYears(options);
      firstYear = options[0];
    } else {
      updateDownload();
    }

    // Recheck at local New Year, even on a page left open. Cap long timers.
    clearTimeout(timer);
    const newYear = new Date(year + 1, 0, 1);
    timer = setTimeout(refresh, Math.min(86400000, newYear - now + 25));
  }

  picker.addEventListener("change", updateDownload);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
})();
