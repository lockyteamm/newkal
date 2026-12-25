/** Ride simulation: the camera and HUD consume the same progress and swing angle. */
export const finish = 222
export const rings = [9, -24, 42, 59, -80, 96, -114, -131, 151, -170, 188, -207]
  .map(position => ({distance: Math.abs(position), side: Math.sign(position)}))
export const height = distance => -distance * .1

export function startRide() {
  return { distance: 0, time: 45, score: 0, next: 0, lean: 0, velocity: 0, status: 'flying', elapsed: 0 }
}

export function advance(ride, input, seconds, onRing) {
  while (seconds > 0 && ride.status === 'flying') {
    const step = Math.min(seconds, 1 / 120)
    seconds -= step
    ride.elapsed += step
    ride.time -= step
    const target = ride.next === rings.length ? 0 : input
    ride.velocity += ((target - ride.lean) * 66 - ride.velocity * 13) * step
    ride.lean += ride.velocity * step
    ride.distance += (6.1 - 3.6 * Math.exp(-ride.elapsed / 2)) * step
    const ring = rings[ride.next]
    if (ring && ride.distance >= ring.distance) {
      const hit = ride.lean * ring.side > .33
      if (hit) ride.score++
      else ride.time -= 2
      onRing(hit)
      ride.next++
    }
    if (ride.time <= 0) {
      ride.time = 0
      ride.status = 'timeout'
    } else if (ride.distance >= finish) {
      ride.distance = finish
      ride.status = 'landed'
    }
  }
}
