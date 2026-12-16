import type { VehicleMake } from '../domain/types'

type Application = [make: string, model: string, engine: string, from: number, to: number]
const applications: Application[] = [
  ['Toyota', 'Yaris', '1.33 Dual VVT-i', 2011, 2020],
  ['Toyota', 'Yaris', '1.5 Hybrid', 2020, 2025],
  ['Toyota', 'Corolla', '1.8 Hybrid', 2019, 2025],
  ['Volkswagen', 'Golf', '1.6 TDI', 2012, 2020],
  ['Volkswagen', 'Polo', '1.0 TSI', 2017, 2025],
  ['Fiat', 'Panda', '1.2 Fire', 2012, 2020],
  ['Fiat', 'Punto', '1.3 MultiJet', 2012, 2018],
  ['Peugeot', '208', '1.2 PureTech', 2019, 2025],
  ['Peugeot', 'Partner', '1.5 BlueHDi', 2018, 2025],
  ['Hyundai', 'i20', '1.2 MPI', 2014, 2020],
  ['Hyundai', 'i30', '1.6 CRDi', 2017, 2024],
  ['Opel', 'Corsa', '1.2', 2019, 2025],
  ['Opel', 'Astra', '1.6 CDTI', 2015, 2020],
  ['Skoda', 'Octavia', '1.6 TDI', 2013, 2020],
  ['Skoda', 'Fabia', '1.0 TSI', 2017, 2021],
  ['Renault', 'Clio', '1.5 dCi', 2012, 2019],
  ['Suzuki', 'Swift', '1.2 Dualjet', 2017, 2023],
  ['Nissan', 'Micra', '1.0 IG-T', 2019, 2023],
  ['Citroën', 'C3', '1.2 PureTech', 2016, 2024],
  ['Dacia', 'Sandero', '1.0 TCe', 2020, 2025],
  ['Mercedes-Benz', 'Sprinter', '2.1 CDI', 2018, 2021],
  ['Ford', 'Transit', '2.0 EcoBlue', 2016, 2025],
  ['Iveco', 'Daily', '3.0 Diesel', 2014, 2025],
  ['Fiat', 'Ducato', '2.3 MultiJet', 2014, 2021],
  ['Nissan', 'Navara', '2.3 dCi', 2015, 2022],
]
const idOf = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const VEHICLES: VehicleMake[] = []
export const VEHICLE_APPLICATIONS = applications.map(([make, model, label, from, to]) => {
  const makeId = idOf(make)
  const modelId = `${makeId}-${idOf(model)}`
  const engineId = `${modelId}-${idOf(label)}-${from}`
  let makeEntry = VEHICLES.find((entry) => entry.id === makeId)
  if (!makeEntry) {
    makeEntry = { id: makeId, name: make, models: [] }
    VEHICLES.push(makeEntry)
  }
  let modelEntry = makeEntry.models.find((entry) => entry.id === modelId)
  if (!modelEntry) {
    modelEntry = { id: modelId, name: model, engines: [] }
    makeEntry.models.push(modelEntry)
  }
  modelEntry.engines.push({ id: engineId, label, years: [from, to] })
  return { makeId, modelId, engineId, make, model, label, years: [from, to] as const }
})

export const COMPATIBILITY_NOTICE = { el: 'Ενδεικτική συμβατότητα', en: 'Illustrative compatibility' }
