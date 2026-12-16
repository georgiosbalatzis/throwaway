'use client'

import { useState } from 'react'
import Link from 'next/link'
import { VEHICLES, VEHICLE_APPLICATIONS } from '@/shared/data/vehicles'
import { useVehicle } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { useCopy } from './copy'
import { routes } from './ui'

export function VehicleCurrent({ browse = false }: { browse?: boolean }) {
  const { c } = useCopy()
  const { vehicleId, clearVehicle } = useVehicle()
  const match = VEHICLE_APPLICATIONS.find(({ engineId }) => engineId === vehicleId)
  if (!match) return null
  return <div className="vehicle-current" data-testid={TID.vehicleCurrent}>
    <strong>{match.make} {match.model} {match.label}</strong>
    {browse && <Link className="text-link" href={routes.search()}>{c('browseFit')}</Link>}
    <button type="button" className="text-link" data-testid={TID.vehicleClear} onClick={clearVehicle}>{c('clearVehicle')}</button>
  </div>
}

export function VehicleSelector() {
  const { c, t } = useCopy()
  const { setVehicle } = useVehicle()
  const [makeId, setMake] = useState('')
  const [modelId, setModel] = useState('')
  const [engineId, setEngine] = useState('')
  const make = VEHICLES.find((item) => item.id === makeId)
  const model = make?.models.find((item) => item.id === modelId)
  return <section className="vehicle-band" id="c02-vehicle">
    <div className="frame">
      <h2>{t('chooseVehicle')}</h2>
      <form className="vehicle-form" data-testid={TID.vehicleSelector} onSubmit={(event) => {
        event.preventDefault()
        if (engineId) setVehicle(engineId)
      }}>
        <span>{c('vehicleSentence')}</span>
        <select name="make" aria-label={c('make')} data-testid={TID.vehicleMake} value={makeId} onChange={(event) => {
          setMake(event.target.value); setModel(''); setEngine('')
        }}>
          <option value="">{c('make')}</option>
          {VEHICLES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select name="model" aria-label={c('model')} data-testid={TID.vehicleModel} value={modelId} disabled={!make} onChange={(event) => {
          setModel(event.target.value); setEngine('')
        }}>
          <option value="">{c('model')}</option>
          {make?.models.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select name="engine" aria-label={c('engine')} data-testid={TID.vehicleEngine} value={engineId} disabled={!model} onChange={(event) => setEngine(event.target.value)}>
          <option value="">{c('engine')}</option>
          {model?.engines.map((item) => <option key={item.id} value={item.id}>{item.label} ({item.years.join('–')})</option>)}
        </select>
        <div className="vehicle-submit">
          <button type="submit" className="button primary" data-testid={TID.vehicleApply} disabled={!engineId}
            aria-describedby={engineId ? undefined : 'c02-vehicle-hint'}>{c('applyVehicle')}</button>
          <p id="c02-vehicle-hint" className="muted" role="status" hidden={Boolean(engineId)}>
            {c(!make ? 'chooseMake' : !model ? 'chooseModel' : 'chooseEngine')}
          </p>
        </div>
      </form>
      <VehicleCurrent browse />
    </div>
  </section>
}
