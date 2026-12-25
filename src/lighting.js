/** daylight provides city, passenger and boat materials and renders shadows, reflections and sun glow. */
import * as THREE from 'three'
import { random } from './geometry.js'
import { center, maxSpeed } from './race.js'
import { sunlit } from './sun.js'

const shadows = `
  uniform sampler2DShadow sunDepth;
  uniform mat4 sunMatrix;
  float shadowAt(vec3 point) {
    vec3 uv = (sunMatrix * vec4(point, 1.)).xyz * .5 + .5;
    float fade = smoothstep(.40, .493, max(abs(uv.x-.5), abs(uv.y-.5)));
    return mix(texture(sunDepth, vec3(uv.xy, uv.z - .00032)), 1., fade);
  }
`

const surfaceVertex = `
  attribute vec3 color;
  #ifdef CITIZEN
    attribute float joint;
    uniform float clock;
  #endif
  varying vec3 paint, world, facing, localPoint;
  void main() {
    paint = color;
    localPoint = position;
    #ifdef CITIZEN
      float phase = modelMatrix[3].x * .47;
      float stride = sin(6.2*clock+phase);
      if (abs(joint)==1.) {
        float swing = stride*joint;
        localPoint.z += swing * (.85-position.y)*.36;
        localPoint.y += .082 * max(0.,cos(clock*6.2+phase)*joint) * (.85-position.y);
      } else if (joint==3.) {
        localPoint.x += sin(clock*5.+phase*3.) * max(0.,position.y-1.5)*.44;
      } else if (abs(joint)==2.) {
        localPoint.z -= stride * joint * max(0.,1.38-position.y)*.193;
      }
      localPoint.y += .012 * sin(clock*2.9+phase)*position.y;
    #endif
    world = (modelMatrix * vec4(localPoint,1.)).xyz;
    facing = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
  }
`

const surfaceFragment = `
  ${shadows}
  uniform sampler2D grain;
  uniform vec3 sunlight;
  varying vec3 paint, world, facing, localPoint;
  void main() {
    vec3 view = cameraPosition - world;
    float dist = length(view);
    vec3 normal = normalize(gl_FrontFacing ? facing : -facing);
    float sun = max(0., dot(normal, sunlight));
    float lit = shadowAt(world + normal*.042);
    vec3 ambient = vec3(.636,.662,.803) + .133*normal.y;
    vec3 light = ambient + vec3(.549,.452,.247) * lit * pow(sun,.67);
    vec3 color = paint * light + vec3(.038,.039,.078) * (1. - sun*lit);
    float rim = pow(1.-clamp(dot(normal,view/dist),0.,1.),3.);
    color += vec3(.124,.083,.028)*rim*lit;
    #ifdef BOAT
      vec3 halfway = normalize(sunlight + view/dist);
      color += .35 * pow(max(dot(halfway, normal), 0.), 53.) * lit;
      color += rim * vec3(.132,.21,.28);
      if (paint.r > paint.g*1.65 && paint.b < .27) {
        vec2 plank = vec2(localPoint.x,localPoint.z+localPoint.y);
        plank.x += .004*sin(plank.y*6.);
        float streak = texture2D(grain,plank*vec2(.64,.029)).r;
        color *= .87 + .18*streak;
        color += vec3(.142,.102,.091) * pow(max(0.,dot(halfway,normal)),6.);
      }
      float shadow = length((localPoint.xz-vec2(.03,.47))*vec2(.93,1.76));
      color *= .82+.18*smoothstep(.68,1.35,shadow+max(0.,localPoint.y-.93)*4.);
      vec3 vent = vec3(abs(localPoint.x)-.82,localPoint.y-.931,localPoint.z-1.91);
      color *= .72+.28*smoothstep(.07,.28,length(vent*vec3(1.,2.,.58)));
      color *= 1.-.137*smoothstep(.68,.94,paint.b);
    #elif defined(CITIZEN)
      float collar = length((localPoint-vec3(0.,1.502,.018))*vec3(1.,2.7,1.));
      color *= .74+.26*smoothstep(.02,.216,collar);
      color *= .71+.29*smoothstep(0.,.24,localPoint.y);
    #else
      vec2 st = vec2(world.x + world.z, world.y + world.z*.27);
      float noise = texture2D(grain, st*.64).r + texture2D(grain, st*.026).g + texture2D(grain, st*.005).b;
      color += (noise - 1.5) * .053;
      color *= .885+.115*smoothstep(0.,5.2,world.y);
      float base = 1.-smoothstep(0.,.53,abs(world.y-.95));
      color *= 1.-.145*base*(1.-abs(normal.y));
      color += vec3(.064,.008,.0) * max(.0,normal.x) * smoothstep(2.,9.,world.y);
      color *= .66 + .34*smoothstep(-.1, 1.25, world.y + noise*.12);
      color += vec3(.00,.08,.09)*max(0.,1.-world.y*.4);
    #endif
    float haze = 1. - exp(-.000079 * dist * dist);
    vec3 graded = mix(vec3(dot(color,vec3(.30,.59,.11))),color,1.155);
    graded = (graded-.47)*1.046+.47;
    graded -= .164 * smoothstep(.76,1.35,graded);
    gl_FragColor = vec4(mix(graded, vec3(.813,.927,1.), haze), 1.);
  }
`

const skyFragment = `
  uniform sampler2D grain;
  varying vec3 ray;
  void main() {
    vec3 dir = normalize(ray);
    float height = max(dir.y, .01);
    vec3 sky = mix(vec3(.977,.978,.944),vec3(.01,.58,1.), 1. - exp(-height*6.4));
    vec2 st = dir.xz / (height+.14) * .018;
    float cloud = .62*texture2D(grain, st).r + .25*texture2D(grain, st*2.45).g + .13*texture2D(grain, st*6.).b;
    float cover = smoothstep(.54,.685,cloud)*smoothstep(.01,.16,height);
    sky = mix(sky, mix(vec3(.87,.939,1.), vec3(1.),smoothstep(.57,.76,cloud)), cover);
    gl_FragColor = vec4(sky,1.);
  }
`

const waterFragment = `
  ${shadows}
  uniform sampler2D mirror, grain;
  uniform mat4 reflectedView;
  uniform float clock, power;
  uniform vec3 craft;
  uniform float track[13];
  varying vec3 world;
  void main() {
    vec2 point = world.xz;
    vec3 view = normalize(cameraPosition - world);
    vec2 local = point - craft.xy;
    local = mat2(cos(craft.z), sin(craft.z), -sin(craft.z), cos(craft.z)) * local;
    vec2 flow = vec2(.009, .024)*clock;
    vec2 waves = texture2D(grain, point * vec2(.013,.046) + flow*.23).rg - .5;
    waves += .49 * (texture2D(grain, point * vec2(.041,.125) - flow*.57).gb - .5);
    waves += .21 * (texture2D(grain, point * vec2(.092,.39) + flow).br - .5);
    vec4 projected = reflectedView * vec4(world,1.);
    vec2 uv = projected.xy / projected.w * .5 + .5;
    vec2 distortion = waves * vec2(.057, .165) * min(1.,view.y*5.);
    vec3 image = texture2D(mirror, clamp(uv+distortion, .002, .998)).rgb;
    float sun = shadowAt(world);
    float ripple = .5 + waves.y;
    vec3 blue = mix(vec3(.01,.197,.372),vec3(.00,.755,.796), .203 + .68*sun + .32*waves.x);
    float reflectance = clamp(.16 + .65*pow(1. - view.y, 3.) + .18*waves.y,.05,.9);
    vec3 color = mix(blue,image,reflectance);
    color += max(0., ripple-.80) * vec3(.25,.41,.36);
    float sparkle = smoothstep(.53,.68,waves.y + .4*waves.x);
    color += sparkle*(.46 + .85*sun);
    float path = 1.-smoothstep(.0,.33,abs(view.x-.233+waves.x*.31));
    color += path * (vec3(.38,.217,.066)*ripple*ripple + vec3(1.,.92,.5)*sparkle);
    float hull = length(local * vec2(.73,.38));
    color *= .43 + .57*smoothstep(.75,1.23,hull + waves.x*.11);
    float aft = max(-1.5, local.y);
    float age = clamp(point.y-craft.y, 0., 11.99);
    int knot = int(age);
    float trailX = mix(track[knot],track[knot+1],fract(age));
    float across = mix(local.x,point.x-trailX,smoothstep(1.6,5.4,age));
    float wake = abs(across) - (1.08 + .38*aft);
    float spray = texture2D(grain, vec2(across*.082, aft*.049-clock*.21)).r;
    float foam = abs(wake + .20*waves.x + .10*spray);
    float trail = 1. - smoothstep(.06,.28+.066*aft,foam);
    trail += .85 * (1. - smoothstep(.01,.095,abs(foam-.39-.025*aft)));
    trail += (1.-smoothstep(.1,1.2+.14*aft,abs(across))) * smoothstep(1.9,2.6,aft)*(.61+waves.y);
    float churn = smoothstep(-1.2,1.5,aft)*(1.-smoothstep(2.,12.,aft))*(.57+.57*power)*smoothstep(.0,.115,power);
    color = mix(color, vec3(.51,.96,1.),clamp(trail*churn,0.,1.));
    color = mix(color, vec3(.96,1.,1.),smoothstep(.26,.78,(trail+spray*.82+waves.x*.56-.42)*churn));
    gl_FragColor = vec4(color,1.);
  }
`

function noiseTexture() {
  const noise = random(9)
  const data = Uint8Array.from({ length: 128 * 128 * 4 }, () => noise() * 256)
  const texture = new THREE.DataTexture(data, 128, 128)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = texture.needsUpdate = true
  return texture
}

export function daylight(renderer, scene, camera) {
  const finish = sunlit(renderer,scene,camera)
  const sun = new THREE.OrthographicCamera(-45, 45, 38, -38, 1, 145)
  const depth = new THREE.DepthTexture(2048, 2048)
  depth.compareFunction = THREE.LessEqualCompare
  depth.minFilter = depth.magFilter = THREE.LinearFilter
  const shadow = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: depth })
  const silhouette = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false })
  const reflection = new THREE.WebGLRenderTarget(1, 1)
  const mirror = new THREE.PerspectiveCamera()
  const uniforms = {
    grain: { value: noiseTexture() },
    sunlight: { value: new THREE.Vector3(-.68, 1, .48).normalize() },
    sunMatrix: { value: new THREE.Matrix4() },
    sunDepth: { value: depth },
    reflectedView: { value: new THREE.Matrix4() },
    mirror: { value: reflection.texture },
    track: { value: new Float32Array(13) },
    clock: { value: 0 }, power: { value: 0 }, craft: { value: new THREE.Vector3() },
  }
  const walls = new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide,
    vertexShader: surfaceVertex, fragmentShader: surfaceFragment })
  const wood = new THREE.ShaderMaterial({ uniforms, defines: { BOAT: 1 }, side: THREE.DoubleSide,
    vertexShader: surfaceVertex, fragmentShader: surfaceFragment })
  const people = new THREE.ShaderMaterial({uniforms,defines:{CITIZEN:1},side:THREE.DoubleSide,
    vertexShader:surfaceVertex,fragmentShader:surfaceFragment})
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms, depthWrite: false, fragmentShader: skyFragment,
    vertexShader: `varying vec3 ray;
    void main() {
      ray = position;
      gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position,1.);
    }`,
  }))
  sky.frustumCulled = false
  sky.renderOrder = -2
  scene.add(sky)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 160), new THREE.ShaderMaterial({
    uniforms, fragmentShader: waterFragment,
    vertexShader: `varying vec3 world;
    void main() {
      world = (modelMatrix * vec4(position,1.)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
    }`,
  }))
  water.rotation.x = -Math.PI / 2
  scene.add(water)

  let shadowCenter = -Infinity, lastDistance = 0
  function followStern(distance, lateral) {
    const track = uniforms.track.value
    const shift = distance-lastDistance
    for (let index = track.length-1; index > 0; index--) {
      const sample = index-shift
      const lower = Math.floor(sample)
      track[index] = sample <= 0 || shift < 0 ? lateral : THREE.MathUtils.lerp(track[lower],track[lower+1] ?? track[lower],sample-lower)
    }
    track[0] = lateral
    lastDistance = distance
  }

  let previousMirror = -Infinity, lastFrame = 0, slowFrames = 0, compact = false
  function render(race, boat, clock) {
    const interval = clock-lastFrame
    lastFrame = clock
    if (!compact) {
      slowFrames = interval > .041 ? slowFrames+1 : Math.max(0,slowFrames-1)
      compact = slowFrames >= 9
    }
    water.position.z = -race.distance - 60
    uniforms.clock.value = clock
    uniforms.power.value = race.result ? 0 : race.speed / maxSpeed
    uniforms.craft.value.set(boat.position.x, boat.position.z, boat.rotation.y)
    followStern(race.distance,race.lateral)
    water.visible = boat.visible = false
    if (Math.abs(race.distance - shadowCenter) > 16) {
      shadowCenter = race.distance
      const target = new THREE.Vector3(center(race.distance + 16), 3, -race.distance - 16)
      sun.position.copy(target).addScaledVector(uniforms.sunlight.value, 72)
      sun.lookAt(target)
      sun.updateMatrixWorld()
      uniforms.sunMatrix.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse)
      sky.visible = false
      scene.overrideMaterial = silhouette
      sun.layers.set(1)
      renderer.setRenderTarget(shadow)
      renderer.render(scene, sun)
      scene.overrideMaterial = null
      sky.visible = true
    }

    const mirrorDelay = compact ? Math.min(.15,interval*1.44) : .032
    if (clock - previousMirror > mirrorDelay || mirror.aspect !== camera.aspect || !race.distance) {
      reflection.setSize(Math.floor(renderer.domElement.width * .41), Math.floor(renderer.domElement.height * .41))
      mirror.copy(camera)
      mirror.far = 105
      mirror.updateProjectionMatrix()
      mirror.position.y *= -1
      mirror.rotation.x *= -1
      mirror.rotation.z *= -1
      mirror.updateMatrixWorld()
      uniforms.reflectedView.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      renderer.setRenderTarget(reflection)
      renderer.render(scene, mirror)
      previousMirror = clock
    }
    water.visible = boat.visible = true
    finish(race.distance,clock,compact)
  }
  return { render, walls, wood, people }
}
