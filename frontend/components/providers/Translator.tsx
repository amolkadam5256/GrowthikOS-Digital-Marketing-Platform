"use client";

import { useEffect } from "react";
import { setTranslator } from "@/i18n/client";
import { createTranslator, type Dictionary } from "@/i18n/translate";

const ATTRIBUTES = ["placeholder", "title", "aria-label", "alt"];
const SKIP = "script,style,noscript,code,pre,textarea,[contenteditable],[translate=no]";

/**
 * Shows every page in the chosen language. The pages are written in English; this swaps the text the visitor
 * sees for the text in /public/i18n/<language>.json, and does the same for everything that appears later.
 */
export function Translator({ locale }: { locale: string }) {
  useEffect(() => {
    let stop = () => {};
    let left = false;
    fetch(`/i18n/${locale}.json`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("No dictionary"))))
      .then((dictionary: Dictionary) => { if (!left) stop = start(createTranslator(dictionary)); })
      .catch(() => {}) // The page stays readable in English.
      .finally(() => document.documentElement.classList.remove("i18n-wait"));
    return () => { left = true; stop(); };
  }, [locale]);
  return null;
}

function start(translate: (text: string) => string | null) {
  let reactKey = "";
  // React compares the page with its own copy once, when it takes over. Text changed before that would be an error.
  const taken = (element: Element) => {
    if (!reactKey) reactKey = Object.keys(element).find((key) => key.startsWith("__reactFiber$")) ?? "";
    return reactKey !== "" && reactKey in element;
  };
  const waiting = new Map<Text | Element, number>();

  const text = (node: Text, force = false) => {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    const next = translate(node.data);
    if (next === null || next === node.data) return;
    if (force || taken(parent)) node.data = next;
    else if (!waiting.has(node)) waiting.set(node, Date.now());
  };
  const attributes = (element: Element, force = false) => {
    for (const name of ATTRIBUTES) {
      const value = element.getAttribute(name);
      const next = value && translate(value);
      if (!next || next === value || element.closest("[translate=no]")) continue;
      if (force || taken(element)) element.setAttribute(name, next);
      else if (!waiting.has(element)) waiting.set(element, Date.now());
    }
  };
  const apply = (node: Node, force = false) => {
    if (node instanceof Text) return text(node, force);
    if (!(node instanceof Element)) return;
    attributes(node, force);
    if (force) return;
    for (const child of node.querySelectorAll(ATTRIBUTES.map((name) => `[${name}]`).join())) attributes(child);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) text(walker.currentNode as Text);
  };
  const title = () => {
    const next = document.title.split(" | ").map((part) => translate(part) ?? part).join(" | ");
    const whole = translate(document.title) ?? next;
    if (whole !== document.title) document.title = whole;
  };

  const observer = new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === "childList") change.addedNodes.forEach((node) => apply(node));
      else if (change.type === "attributes") attributes(change.target as Element);
      else apply(change.target);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  const head = new MutationObserver(title);
  head.observe(document.head, { subtree: true, childList: true, characterData: true });
  apply(document.body);
  title();

  const timer = setInterval(() => {
    for (const [node, since] of waiting) {
      if (!node.isConnected) waiting.delete(node);
      else if (Date.now() - since > 3000 || taken(node instanceof Text ? node.parentElement! : node)) {
        waiting.delete(node);
        apply(node, true);
      }
    }
  }, 100);

  const { confirm, alert } = window;
  window.confirm = (message) => confirm.call(window, translate(message ?? "") ?? message);
  window.alert = (message) => alert.call(window, translate(String(message ?? "")) ?? message);
  setTranslator(translate);

  return () => {
    observer.disconnect();
    head.disconnect();
    clearInterval(timer);
    window.confirm = confirm;
    window.alert = alert;
    setTranslator(null);
  };
}
