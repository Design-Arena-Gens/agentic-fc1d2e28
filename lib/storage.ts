"use client";

import { useEffect, useState } from "react";
import { AutomationRule, ScheduledPost, Template } from "./types";

type StorageKey = "templates" | "scheduled-posts" | "automation-rules";

const STORAGE_VERSION = 1;

function getNamespacedKey(key: StorageKey) {
  return `agentic-scheduler::v${STORAGE_VERSION}::${key}`;
}

function readFromStorage<T>(key: StorageKey, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const stored = window.localStorage.getItem(getNamespacedKey(key));
    if (!stored) return fallback;
    return JSON.parse(stored) as T;
  } catch (error) {
    console.error(`Failed to read ${key} from localStorage`, error);
    return fallback;
  }
}

function writeToStorage<T>(key: StorageKey, value: T) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(getNamespacedKey(key), JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to write ${key} to localStorage`, error);
  }
}

export function usePersistentState<T>(key: StorageKey, defaultValue: T) {
  const [state, setState] = useState<T>(defaultValue);

  useEffect(() => {
    setState(readFromStorage<T>(key, defaultValue));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    writeToStorage(key, state);
  }, [key, state]);

  return [state, setState] as const;
}

export function useTemplates() {
  return usePersistentState<Template[]>("templates", []);
}

export function useScheduledPosts() {
  return usePersistentState<ScheduledPost[]>("scheduled-posts", []);
}

export function useAutomationRules() {
  return usePersistentState<AutomationRule[]>("automation-rules", []);
}
