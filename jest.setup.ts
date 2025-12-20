import '@testing-library/jest-dom'
import { TextDecoder, TextEncoder } from 'util'

beforeAll(() => {
  jest.spyOn(window, 'alert').mockImplementation(() => {})
})

afterAll(() => {
  jest.restoreAllMocks()
})

if (!global.TextEncoder) {
  global.TextEncoder = TextEncoder
}

if (!global.TextDecoder) {
  // @ts-expect-error jsdom typings don't declare TextDecoder globally
  global.TextDecoder = TextDecoder
}
