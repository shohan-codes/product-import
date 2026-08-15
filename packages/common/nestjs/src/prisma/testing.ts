import { beforeEach } from "vitest"
import {
  type DeepMockProxy,
  mockDeep,
  mockReset,
} from "vitest-mock-extended"

export function createPrismaMock<T extends object>(): DeepMockProxy<T> {
  const mock = mockDeep<T>()
  beforeEach(() => mockReset(mock))
  return mock
}
