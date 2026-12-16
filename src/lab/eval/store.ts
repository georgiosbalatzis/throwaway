'use client'

import type { ConceptId } from '@/shared/config/concepts'
import { createJsonStore } from '../storage'
import {
  EMPTY_STATE, SCHEMA_VERSION, emptyConcepts, emptyConceptEvaluation, newProfile,
  type ComponentId, type ConceptEvaluation, type DimensionId, type EvalState, type Profile, type RoleId,
} from './model'
import { parseImport } from './exchange'

const store = createJsonStore<EvalState>('motora-lab:v1:lab:evaluation', EMPTY_STATE, (value) => {
  const result = parseImport(JSON.stringify({ schema: 'motora-lab-evaluation', version: SCHEMA_VERSION, ...(value as object) }))
  return result.ok ? { version: SCHEMA_VERSION, activeId: result.activeId, profiles: result.profiles } : EMPTY_STATE
})

export const useEvalState = store.use
export const getEvalState = store.get

function patchProfile(id: string, change: (profile: Profile) => Profile) {
  store.update((state) => ({ ...state, profiles: state.profiles.map((profile) => (profile.id === id ? change(profile) : profile)) }))
}
function patchConcept(id: string, concept: ConceptId, change: (entry: ConceptEvaluation) => ConceptEvaluation) {
  patchProfile(id, (profile) => ({ ...profile, concepts: { ...profile.concepts, [concept]: change(profile.concepts[concept]) } }))
}

export const evalActions = {
  create(name: string, role: RoleId) {
    const profile = newProfile(name, role)
    store.update((state) => ({ ...state, activeId: profile.id, profiles: [...state.profiles, profile] }))
    return profile
  },
  rename: (id: string, name: string, role: RoleId) => patchProfile(id, (profile) => ({ ...profile, name: name.trim() || profile.name, role })),
  remove(id: string) {
    store.update((state) => {
      const profiles = state.profiles.filter((profile) => profile.id !== id)
      return { ...state, profiles, activeId: state.activeId === id ? profiles[0]?.id ?? null : state.activeId }
    })
  },
  setActive: (activeId: string) => store.update((state) => ({ ...state, activeId })),
  /** Passing null clears the answer back to "unanswered". */
  setRating: (id: string, concept: ConceptId, dimension: DimensionId, value: number | null) =>
    patchConcept(id, concept, (entry) => {
      const ratings = { ...entry.ratings }
      if (value === null) delete ratings[dimension]
      else ratings[dimension] = value
      return { ...entry, ratings }
    }),
  toggleComponent: (id: string, concept: ConceptId, component: ComponentId) =>
    patchConcept(id, concept, (entry) => ({
      ...entry,
      components: entry.components.includes(component) ? entry.components.filter((item) => item !== component) : [...entry.components, component],
    })),
  setText: (id: string, concept: ConceptId, field: 'comments' | 'positives' | 'negatives', value: string) =>
    patchConcept(id, concept, (entry) => ({ ...entry, [field]: value })),
  setPreferred: (id: string, field: 'preferred' | 'runnerUp', value: ConceptId | null) =>
    patchProfile(id, (profile) => ({
      ...profile, [field]: value,
      ...(value !== null && profile[field === 'preferred' ? 'runnerUp' : 'preferred'] === value ? { [field === 'preferred' ? 'runnerUp' : 'preferred']: null } : {}),
    })),
  /** Clears every answer of one evaluator but keeps the profile. */
  reset: (id: string) => patchProfile(id, (profile) => ({ ...profile, concepts: emptyConcepts(), preferred: null, runnerUp: null })),
  /** Merge imported profiles by id (an imported profile replaces a local one with the same id). */
  merge(profiles: Profile[], activeId: string | null) {
    store.update((state) => {
      const incoming = new Set(profiles.map((profile) => profile.id))
      return { ...state, profiles: [...state.profiles.filter((profile) => !incoming.has(profile.id)), ...profiles], activeId: activeId ?? state.activeId }
    })
  },
}
export { emptyConceptEvaluation }
