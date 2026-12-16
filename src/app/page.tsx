import Link from 'next/link'
import { BRAND } from '@/shared/config/brand'
import { CONCEPTS } from '@/shared/config/concepts'

export default function Home() {
  return (
    <main>
      <h1>{BRAND.name} Design Lab</h1>
      <ul>
        {CONCEPTS.map(({ id, name }) => <li key={id}><Link href={`/${id}`}>{name.el}</Link></li>)}
        <li><Link href="/compare">Σύγκριση</Link></li>
        <li><Link href="/evaluate">Αξιολόγηση</Link></li>
      </ul>
    </main>
  )
}
