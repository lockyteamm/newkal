/** Sunlit finish pass for daylight: diffuse highlights and shafts through breaks in the roofline. */
import * as THREE from 'three'
import { gates } from './race.js'

const fragment = `
  uniform sampler2D image;
  uniform vec2 source;
  uniform float aspect, light, clock;
  varying vec2 screen;

  #ifndef DIRECT
  vec3 bloom(vec2 uv, float level, float knee) {
    vec3 color = textureLod(image, uv, level).rgb;
    float hot = smoothstep(knee, .993, dot(color, vec3(.36, .48, .16)));
    return hot * color;
  }
  #endif

  float ray(float angle, float center, float spread) {
    return 1. - smoothstep(.0, spread, abs(angle - center));
  }

  void main() {
    vec2 uv = screen;
    vec2 aspectScale = vec2(aspect, 1.);
    vec2 axis = (uv-source) * aspectScale;
    float radius = length(axis);
    float along = max(.01, -axis.y);
    float angle = axis.x/along + sin(clock*.47)*.036;
    float streak = ray(angle,.59,.12) + ray(angle,.33,.053)*.63 + ray(angle,.093,.085)*.47;
    streak += ray(angle,.752,.043)*.68 + ray(angle,1.11,.21)*.51 + ray(angle,1.4,.047)*.34;
    float beams = streak * smoothstep(.015,.19,along) * exp(-2.57*radius);
    float halo = exp(-radius*5.13) + .74*exp(-radius*12.);
    vec3 warm = vec3(1.,.712,.301);
    vec3 rays = light * (warm * (halo*.57 + beams*.68) + vec3(.42,.36,.29)*pow(halo,4.)*.18);
    #ifdef DIRECT
    gl_FragColor = vec4(rays,0.);
    #else
    vec3 color = texture2D(image, uv).rgb;
    vec3 glow = bloom(uv,2.75,.78)*.124 + bloom(uv,4.25,.72)*.096 + bloom(uv,5.52,.62)*.044;
    color += glow * vec3(1.,.815,.59) * (1.-color*.91);
    color += rays * (1.-.49*color);
    vec2 offset = (uv-.5) * vec2(1.,.84);
    color *= 1.009 - .277*dot(offset,offset);
    gl_FragColor = vec4(color,1.);
    #endif
  }
`

export function sunlit(renderer, scene, camera) {
  const target = new THREE.WebGLRenderTarget(1,1,{
    minFilter:THREE.LinearMipmapLinearFilter, generateMipmaps:true, samples:4,
  })
  const sun = new THREE.Vector3()
  const uniforms = {
    image:{value:target.texture},source:{value:new THREE.Vector2()},
    light:{value:1},aspect:{value:1},clock:{value:0},
  }
  const material = new THREE.ShaderMaterial({
    uniforms, depthTest:false,depthWrite:false,fragmentShader:fragment,
    vertexShader:`varying vec2 screen;
      void main() {
        screen = uv;
        gl_Position = vec4(position.xy,0.,1.);
      }`,
  })
  const finish = new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
  finish.frustumCulled = false
  const direct = new THREE.ShaderMaterial({
    uniforms, vertexShader:material.vertexShader, fragmentShader:fragment, defines:{DIRECT:1},
    transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,
    blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,
  })
  return (distance,clock,compact) => {
    if (compact) {
      renderer.setRenderTarget(null)
      if (finish.material !== direct) target.dispose()
      finish.material = direct
    } else {
      target.setSize(renderer.domElement.width,renderer.domElement.height)
      renderer.setRenderTarget(target)
    }
    renderer.render(scene,camera)
    const dip = Math.min(...gates.map(at => Math.abs(distance-at-6)))
    uniforms.light.value = THREE.MathUtils.smoothstep(dip,1.7,8) * (.79+.2*Math.sin(distance*.267+.87))
    uniforms.aspect.value = camera.aspect
    uniforms.clock.value = clock
    sun.set(-Math.min(.321,.51*camera.aspect),.35,-1).add(camera.position).project(camera)
    uniforms.source.value.set(sun.x*.5+.5,Math.max(.942,sun.y*.5+.5))
    renderer.setRenderTarget(null)
    renderer.autoClear = !compact
    renderer.render(finish,camera)
    renderer.autoClear = true
  }
}
