import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Sin `test.globals` en vitest.config.mts, el auto-cleanup de Testing Library
// no se engancha solo: cada test deja su DOM montado y el siguiente lo hereda.
afterEach(cleanup)
