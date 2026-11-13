"use strict";

const navigation = document.getElementById("navigation");
const content = document.getElementById("content");
const status = document.getElementById("status");
const sidebar = document.getElementById("navigation-dialog");
const navigationToggle = document.getElementById("navigation-toggle");
const cacheToken = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function cacheBustUrl(url) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}_=${encodeURIComponent(cacheToken)}`;
}

async function fetchFresh(url) {
  return fetch(cacheBustUrl(url), { cache: "no-store" });
}

navigationToggle.addEventListener("click", () => {
  if (sidebar.open) {
    sidebar.close();
  } else {
    sidebar.showModal();
    navigationToggle.setAttribute("aria-expanded", "true");
  }
});

sidebar.addEventListener("close", () => {
  navigationToggle.setAttribute("aria-expanded", "false");
});

sidebar.addEventListener("click", (event) => {
  if (event.target === sidebar) {
    sidebar.close();
  }
});

function createNavigationItem(item) {
  const listItem = document.createElement("li");

  if (item.type === "directory") {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const children = document.createElement("ul");

    summary.textContent = item.name;
    for (const child of item.children) {
      children.append(createNavigationItem(child));
    }

    details.append(summary, children);
    listItem.append(details);
    return listItem;
  }

  if (item.type !== "file" || typeof item.path !== "string") {
    throw new Error("The Markdown index contains an invalid entry.");
  }

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = item.name;
  button.dataset.path = item.path;
  button.addEventListener("click", () => {
    sidebar.close();
    loadMarkdown(item.path, button);
  });
  listItem.append(button);
  return listItem;
}

function markdownUrl(path) {
  const segments = path.split("/");
  if (
    path.startsWith("/") ||
    segments.some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    throw new Error("The Markdown index contains an unsafe file path.");
  }
  return segments.map(encodeURIComponent).join("/");
}

async function loadMarkdown(path, selectedButton) {
  status.textContent = `Loading ${path}…`;
  content.replaceChildren();

  try {
    const response = await fetchFresh(markdownUrl(path));
    if (!response.ok) {
      throw new Error(`Could not load ${path} (HTTP ${response.status}).`);
    }

    const markdown = await response.text();
    const rendered = marked.parse(markdown);
    content.innerHTML = DOMPurify.sanitize(rendered);

    for (const link of content.querySelectorAll("a")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }

    for (const table of content.querySelectorAll("table")) {
      const wrapper = document.createElement("div");
      wrapper.className = "table-container";
      table.parentNode.replaceChild(wrapper, table);
      wrapper.append(table);
    }

    for (const button of navigation.querySelectorAll("button")) {
      button.removeAttribute("aria-current");
    }
    selectedButton.setAttribute("aria-current", "page");
    let ancestor = selectedButton.parentElement;
    while (ancestor) {
      if (ancestor instanceof HTMLDetailsElement) {
        ancestor.open = true;
      }
      ancestor = ancestor.parentElement;
    }
    status.textContent = "";
    history.replaceState(null, "", `#${encodeURIComponent(path)}`);
  } catch (error) {
    status.textContent = error.message;
  }
}

async function start() {
  try {
    if (typeof marked === "undefined" || typeof DOMPurify === "undefined") {
      throw new Error("The Markdown rendering libraries could not be loaded.");
    }

    const response = await fetchFresh("markdown-index.json");
    if (!response.ok) {
      throw new Error(`Could not load the Markdown index (HTTP ${response.status}).`);
    }

    const tree = await response.json();
    navigation.replaceChildren(...tree.map(createNavigationItem));

    const files = Array.from(navigation.querySelectorAll("button"));
    if (files.length === 0) {
      status.textContent = "No Markdown files found.";
      return;
    }

    let initialPath;
    try {
      initialPath = decodeURIComponent(location.hash.slice(1));
    } catch {
      initialPath = "";
    }
    const selectedButton = files.find((button) => {
      return button.dataset.path === initialPath;
    });

    const defaultButton =
      selectedButton ||
      files.find((button) => button.textContent.toLowerCase() === "readme") ||
      files[0];
    if (defaultButton) {
      await loadMarkdown(defaultButton.dataset.path, defaultButton);
    }
  } catch (error) {
    status.textContent = error.message;
  }
}

start();
