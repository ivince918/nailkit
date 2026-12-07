import React from 'react'

// Intentionally a blank canvas. Choose a design after reviewing the business brief.
// No invented services, industry visuals, booking actions, or client photography.
export default function BusinessStarter({ config }) {
  return <main style={{ maxWidth: '64rem', margin: '0 auto', padding: '4rem 1.5rem' }}>
    <p>Website preview</p>
    <h1>{config.name}</h1>
    {config.description && <p>{config.description}</p>}
  </main>
}
