import React from 'react'

const variants = {
  primary: { background: 'var(--bleu-france)', color: '#fff', border: '2px solid var(--bleu-france)' },
  secondary: { background: '#fff', color: 'var(--bleu-france)', border: '2px solid var(--bleu-france)' },
  danger: { background: 'var(--rouge-erreur)', color: '#fff', border: '2px solid var(--rouge-erreur)' },
  ghost: { background: 'transparent', color: 'var(--gris-texte)', border: '2px solid var(--gris-moyen)' },
}

export default function Button({ children, variant = 'primary', size = 'md', disabled, style, ...props }) {
  const sz = size === 'sm' ? { padding: '4px 10px', fontSize: '12px' } : { padding: '8px 16px', fontSize: '14px' }
  return (
    <button
      disabled={disabled}
      style={{
        ...variants[variant],
        ...sz,
        borderRadius: 'var(--radius)',
        fontFamily: 'var(--font-main)',
        fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        transition: 'opacity 0.15s',
        whiteSpace: 'nowrap',
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  )
}
