/** Course coordinates and time-stepped boat physics shared by the scene and input loop. */
export const gates = [26, 106, 194, 283, 382, 474, 562, 655]
export const finish = 716
export const duration = 70
export const maxSpeed = 19
export const halfWidth = 8.5
export const clamp = (value, min, max) => Math.max(min, Math.min(value, max))
export const mix = (from, to, factor) => from + (to - from) * factor
export const damp = (from, to, rate, dt) => mix(from, to, 1 - Math.exp(-rate * dt))

const bends = [[25, 0], [79, 13], [118, 9], [178, -12], [221, -7], [275, 17],
  [342, -6], [386, 4], [438, 23], [485, 5], [536, -17], [579, -8], [637, 17],
  [680, 10], [714, 1]]

export function center(distance) {
  const next = bends.findIndex(([at]) => distance < at)
  if (next < 0) return bends.at(-1)[1]
  if (!next) return 0
  const [start, from] = bends[next - 1]
  const [end, to] = bends[next]
  const ratio = (distance - start) / (end - start)
  return mix(from, to, ratio * ratio * (3 - 2 * ratio))
}

export const moorings = [[6.5, -1], [13, 1], [38, -1]]
for (let at = 52, side = 1; at < finish - 10; at += 23, side *= -1) {
  if (gates.every(gate => Math.abs(gate - at) > 10)) moorings.push([at, side])
}

function bankLimit(distance, side) {
  let limit = halfWidth - 1.85
  for (const [at, bank] of moorings) {
    if (bank === side) limit = Math.min(limit, 4.9 + Math.max(0, Math.abs(at - distance) - 4) * 0.5)
  }
  return limit
}

export class Race {
  constructor() {
    this.reset()
  }

  reset() {
    this.distance = this.lateral = this.rudder = this.turn = this.velocity = this.count = this.bump = 0
    this.speed = 3.4
    this.remaining = duration
    this.cruising = false
    this.result = ''
    this.blocked = false
  }

  step(dt, input) {
    if (this.result) return
    this.remaining = Math.max(0, this.remaining - dt)
    if (!this.remaining) {
      this.result = 'Time’s up'
      this.turn = this.bump = this.speed = 0
      return
    }

    const steer = Number(input.right) - Number(input.left)
    this.cruising ||= input.throttle
    const target = input.brake ? 0 : input.throttle ? maxSpeed : this.cruising ? 11 : 2.4
    this.speed = damp(this.speed, target, input.brake ? 2.6 : 1.15, dt)
    const easing = steer * this.rudder < 0 ? 6.6 : steer ? 3.5 : 8.6
    this.rudder = damp(this.rudder, steer, easing, dt)
    const helm = this.rudder * (.61 + .39 * Math.abs(this.rudder))
    const travel = 4.1 + this.speed * .49
    this.velocity = damp(this.velocity, helm * travel, steer ? 11 : 13, dt)
    this.turn = damp(this.turn, this.velocity / travel, 8, dt)
    this.bump = damp(this.bump, 0, 4, dt)
    const forward = this.speed * dt * (1 - 0.15 * Math.abs(this.turn))
    let next = this.distance + forward
    this.lateral += this.velocity * dt
    const gate = gates[this.count] ?? finish
    const entrance = gate - 2.9
    this.blocked = next >= entrance && this.distance <= entrance && Math.abs(this.lateral - center(entrance)) > 4.45
    if (this.blocked) {
      next = entrance
      if (this.speed > 1) this.bump = 1
      this.speed = 0
    }
    this.distance = next
    const offset = this.lateral - center(next)
    const side = Math.sign(offset)
    const inArch = gates.some(at => next > at - 2.9 && next < at + 3) || next > finish - 2.9
    const limit = inArch ? 4.45 : bankLimit(next, side)
    if (Math.abs(offset) > limit) {
      this.lateral = center(next) + side * limit
      const impact = Math.max(0, this.velocity * side)
      if (impact > 2.5) this.bump = Math.min(1, impact / 10)
      this.speed = damp(this.speed, Math.min(4, this.speed), 6, dt)
      this.velocity -= side * impact
      if (this.rudder * side > 0) this.rudder *= Math.exp(-10 * dt)
    }
    if (next >= finish) {
      this.result = 'Dock reached'
      this.speed = this.bump = this.turn = 0
      this.distance = finish
    }
    else if (next >= gate) this.count++
  }
}
