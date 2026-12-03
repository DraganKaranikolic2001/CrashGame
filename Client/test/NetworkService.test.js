import { describe, it, expect, vi } from 'vitest'
import { NetworkService } from '../src/NetworkService.js'

let fakeWs
class FakeWebSocket {
  constructor(url) {
    this.url = url
    this.sent = []
    this.readyState = 1
    fakeWs = this
  }
  send(data) { this.sent.push(data) }
  close() {}
}

function setup() {
  const clock = { updateOffset: vi.fn() }
  const gameState = { handleMessage: vi.fn() }
  const net = NetworkService({
    url: 'ws://test',
    clock,
    gameState,
    WebSocketImp: FakeWebSocket,
  })
  net.connect()
  return { net, clock, gameState }
}

const fromServer = (msg) => fakeWs.onmessage({ data: JSON.stringify(msg) })

describe('NetworkService', () => {
  it('connect pravi socket sa zadatim url-om', () => {
    setup()
    expect(fakeWs.url).toBe('ws://test')
  })

  it('poruka sa serverNow azurira offset i predaje poruku gameState-u', () => {
    const { clock, gameState } = setup()
    const msg = { type: 'tick', payload: { serverNow: 5000 } }
    fromServer(msg)
    expect(clock.updateOffset).toHaveBeenCalledWith(5000)
    expect(gameState.handleMessage).toHaveBeenCalledWith(msg)
  })

  it('offset se azurira pre handleMessage', () => {
    const { clock, gameState } = setup()
    fromServer({ type: 'tick', payload: { serverNow: 5000 } })
    const offsetOrder = clock.updateOffset.mock.invocationCallOrder[0]
    const handleOrder = gameState.handleMessage.mock.invocationCallOrder[0]
    expect(offsetOrder).toBeLessThan(handleOrder)
  })

  it('poruka bez payload-a ne poziva updateOffset, ali ide u gameState', () => {
    const { clock, gameState } = setup()
    fromServer({ type: 'nesto' })
    expect(clock.updateOffset).toHaveBeenCalledTimes(0)
    expect(gameState.handleMessage).toHaveBeenCalledTimes(1)
  })

  it('los JSON ne baca gresku i ne stize do gameState-a', () => {
    const { gameState } = setup()
    expect(() => fakeWs.onmessage({ data: 'ovo nije json' })).not.toThrow()
    expect(gameState.handleMessage).toHaveBeenCalledTimes(0)
  })

  it('send salje JSON kad je socket otvoren', () => {
    const { net } = setup()
    net.send('place_bet', { amount: 100 })
    expect(fakeWs.sent).toEqual([
      JSON.stringify({ type: 'place_bet', payload: { amount: 100 } }),
    ])
  })

  it('send ne salje kad socket nije otvoren', () => {
    const { net } = setup()
    fakeWs.readyState = 3
    net.send('cashout', {})
    expect(fakeWs.sent).toEqual([])
  })

  it('send pre connect ne baca gresku', () => {
    const net = NetworkService({
      url: 'ws://test',
      clock: {},
      gameState: {},
      WebSocketImp: FakeWebSocket,
    })
    expect(() => net.send('cashout', {})).not.toThrow()
  })
})