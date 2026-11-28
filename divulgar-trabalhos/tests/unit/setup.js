import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, vi } from 'vitest'
import { aviso, mensagemStatus } from '../../src/utils/interface'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
  aviso.value = ''
  mensagemStatus.value = ''
  document.body.replaceChildren()
})
