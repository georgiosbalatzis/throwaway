'use client'

import { useSyncExternalStore } from 'react'

type LabFlag = 'presentation' | 'blind'
const event = 'motora-lab:flags'
const keyFor = (flag: LabFlag) => `motora-lab:v1:lab:${flag}`

export function readLabFlag(flag: LabFlag) {
  if (typeof window === 'undefined') return false
  try { return window.localStorage.getItem(keyFor(flag)) === '1' } catch { return false }
}

export function setLabFlag(flag: LabFlag, enabled: boolean) {
  try { window.localStorage.setItem(keyFor(flag), enabled ? '1' : '0') } catch { /* Storage may be disabled. */ }
  window.dispatchEvent(new Event(event))
}

function subscribe(listener: () => void) {
  window.addEventListener(event, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(event, listener)
    window.removeEventListener('storage', listener)
  }
}

export function useLabFlag(flag: LabFlag) {
  return useSyncExternalStore(subscribe, () => readLabFlag(flag), () => false)
}

export function useLabFlags() {
  return {
    presentationMode: useLabFlag('presentation'),
    blindMode: useLabFlag('blind'),
    setPresentationMode: (enabled: boolean) => setLabFlag('presentation', enabled),
    setBlindMode: (enabled: boolean) => setLabFlag('blind', enabled),
  }
}
