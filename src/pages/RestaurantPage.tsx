type RestaurantPageProps = {
  id: string
}

export function RestaurantPage({ id }: RestaurantPageProps) {
  return (
    <main
      style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: 'var(--space-8) var(--space-4)',
        display: 'grid',
        gap: 'var(--space-4)',
        color: 'var(--ink)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <h1 style={{ margin: 0, font: '700 28px/34px var(--font-display)' }}>
        Perfil do restaurante #{id}
      </h1>
      <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
        O perfil completo do restaurante faz parte do caso de uso UC-C06 (próxima entrega).
      </p>
      <div>
        <a href="/">← Voltar para a busca</a>
      </div>
    </main>
  )
}