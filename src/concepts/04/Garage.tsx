'use client'

import { useId, useState } from 'react'
import { VEHICLES } from '@/shared/data/vehicles'
import { TID } from '@/shared/testing/contract'
import { useVehicle } from '@/shared/state'
import { useT } from './hooks'

export function vehicleLabel(vehicleId: string | null) {
  if (!vehicleId) return null
  for (const make of VEHICLES) for (const model of make.models) for (const engine of model.engines) {
    if (engine.id === vehicleId) return { make: make.name, model: model.name, engine: engine.label, years: engine.years }
  }
  return null
}

/** Make / model / engine selector shown as a spec plate. */
export function GarageSelector({ onApplied, headingId }: { onApplied?: () => void; headingId?: string }) {
  const { t } = useT()
  const { setVehicle, vehicleId } = useVehicle()
  const [makeId, setMakeId] = useState('')
  const [modelId, setModelId] = useState('')
  const [engineId, setEngineId] = useState('')
  const uid = useId()
  const applied = Boolean(engineId && engineId === vehicleId)
  const make = VEHICLES.find((entry) => entry.id === makeId)
  const model = make?.models.find((entry) => entry.id === modelId)

  return (
    <div className="c4-plate" data-testid={TID.vehicleSelector} role="group" aria-labelledby={headingId}>
      <div className="c4-plate-fields">
        <label htmlFor={`${uid}-make`}>
          <span>{t('vehMake')}</span>
          <select id={`${uid}-make`} data-testid={TID.vehicleMake} value={makeId}
            onChange={(event) => { setMakeId(event.target.value); setModelId(''); setEngineId('') }}>
            <option value="">{t('vehChoose')}</option>
            {VEHICLES.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </select>
        </label>
        <label htmlFor={`${uid}-model`}>
          <span>{t('vehModel')}</span>
          <select id={`${uid}-model`} data-testid={TID.vehicleModel} value={modelId} disabled={!make}
            onChange={(event) => { setModelId(event.target.value); setEngineId('') }}>
            <option value="">{t('vehChoose')}</option>
            {make?.models.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </select>
        </label>
        <label htmlFor={`${uid}-engine`}>
          <span>{t('vehEngine')}</span>
          <select id={`${uid}-engine`} data-testid={TID.vehicleEngine} value={engineId} disabled={!model}
            onChange={(event) => setEngineId(event.target.value)}>
            <option value="">{t('vehChoose')}</option>
            {model?.engines.map((entry) => <option key={entry.id} value={entry.id}>{entry.label} ({entry.years[0]}–{entry.years[1]})</option>)}
          </select>
        </label>
      </div>
      <div className="c4-plate-go">
        <button type="button" className="c4-btn c4-btn-red" data-testid={TID.vehicleApply} disabled={!engineId}
          aria-describedby={engineId ? undefined : `${uid}-hint`} onClick={() => { setVehicle(engineId); onApplied?.() }}>
          <span>{t('vehApply')}</span>
        </button>
        {!engineId && <p className="c4-plate-hint" id={`${uid}-hint`}>{t('vehApplyHint')}</p>}
        <span className="c4-vh" role="status">{applied ? t('vehicleSaved').replace('{vehicle}', [make?.name, model?.name, model?.engines.find((entry) => entry.id === engineId)?.label].join(' ')) : ''}</span>
      </div>
    </div>
  )
}
