import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EnlacesLegales } from './enlaces-legales'

describe('EnlacesLegales', () => {
  it('no renderiza nada cuando la única página legal que existe es la actual', () => {
    const { container } = render(<EnlacesLegales actual="cookies" />)
    expect(container).toBeEmptyDOMElement()
  })
})
