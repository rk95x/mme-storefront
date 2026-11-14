const styles = [
  {
    name: 'Simply Numbered',
    finish: 'Sage & Mirror Gold',
    photo: '/weekend/hero-number-cutout-v1.png',
    model: '6366B1982F1224E780DC9EA22384AB48AE5F3A143D116A7F8E42088A1C2D09E4',
    face: '#98a079',
    backing: '#e7bd68'
  },
  {
    name: 'Botanical Bee',
    finish: 'Sage & Mirror Gold',
    photo: '/weekend/hero-bee-cutout-v1.png',
    model: 'F2FA121DD36C1933082DEC4AEC8CBA74763E9F228A1DB4D7A05F7A9029AE01BE',
    face: '#98a079',
    backing: '#e7bd68'
  },
  {
    name: 'Monolith Square',
    finish: 'Anthracite & Mirror Silver',
    photo: '/weekend/listing/monolith_square_house_name_v1-anthracite-silver-v1.png',
    model: '4155CA52BAAACA4BDABCF72E08778C5D9492359B0D7AC1D08906576C4A3CE9D7',
    face: '#4a4d50',
    backing: '#dbdee3'
  }
];

const stage = document.querySelector('.sign-stage');
const contours = document.querySelector('.stage-contours');
const photo = stage.querySelector('.sign-photo');
const canvas = stage.querySelector('.sign-canvas');
const name = document.querySelector('.sign-name');
const finish = document.querySelector('.sign-finish');
const picker = document.querySelector('.sign-picker');
const buttons = [...picker.querySelectorAll('button')];
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let selected = 1;
let viewer;
const edgePause = 900;
const revealDuration = 720;
let activeEdge = 0;
let edgeTimer;
let edgeUsed = false;
let pausePoint;
let drag;

function clearEdgeTimer() {
  clearTimeout(edgeTimer);
  edgeTimer = undefined;
}

function showPhoto() {
  const source = styles[selected].photo;
  if (photo.getAttribute('src') !== source) photo.src = source;
  stage.classList.remove('is-rendered');
}

function showStyle(index, origin) {
  if (index === selected) return;
  selected = index;
  const style = styles[index];
  name.textContent = style.name;
  finish.textContent = style.finish;
  stage.setAttribute('aria-label', style.name + ' sign in ' + style.finish.replace('&', 'and'));
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  if (!viewer?.show(origin)) showPhoto();
}

buttons.forEach((button, index) => {
  button.addEventListener('click', () => {
    clearEdgeTimer();
    showStyle(index);
  });
});
picker.hidden = false;

stage.addEventListener('pointermove', event => {
  if (drag?.id === event.pointerId) {
    const x = (event.clientX - drag.x) / stage.clientWidth;
    const y = (event.clientY - drag.y) / stage.clientHeight;
    viewer.tilt(Math.max(-1.6, Math.min(1.6, x * 3)), Math.max(-1.2, Math.min(1.2, y * 3)), true);
    return;
  }
  if (event.pointerType !== 'mouse') return;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  viewer?.tilt(x - .5, y - .5);

  const edge = x < .2 ? -1 : x > .8 ? 1 : 0;
  if (edge !== activeEdge) {
    clearEdgeTimer();
    activeEdge = edge;
    edgeUsed = false;
  }
  if (!edge || edgeUsed) return;
  if (edgeTimer !== undefined && Math.hypot(event.clientX - pausePoint.x, event.clientY - pausePoint.y) < 8) return;

  clearEdgeTimer();
  pausePoint = {x: event.clientX, y: event.clientY};
  edgeTimer = setTimeout(() => {
    edgeTimer = undefined;
    edgeUsed = true;
    const next = (selected + edge + styles.length) % styles.length;
    showStyle(next, [x, 1 - y]);
  }, edgePause);
});
stage.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return;
  clearEdgeTimer();
  activeEdge = 0;
  edgeUsed = false;
  viewer?.tilt(0, 0);
});

stage.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary || !stage.classList.contains('is-rendered')) return;
  clearEdgeTimer();
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY};
  stage.setPointerCapture(event.pointerId);
});

stage.addEventListener('lostpointercapture', event => {
  if (drag?.id !== event.pointerId) return;
  drag = undefined;
  viewer.tilt(0, 0);
});

async function startViewer() {
  if (!('DecompressionStream' in window)) return;
  const THREE = await import('/weekend/3d/vendor/three.module.min.js');
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20);
  camera.position.z = 5;
  const turntable = new THREE.Group();
  scene.add(turntable);

  const drawingSize = new THREE.Vector2();
  const layers = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, {
    type: renderer.extensions.has('EXT_color_buffer_float') ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples: 2
  }));
  const composite = new THREE.Scene();
  const compositeCamera = new THREE.Camera();
  const mask = new THREE.ShaderMaterial({
    premultipliedAlpha: true,
    uniforms: {
      fromSign: {value: layers[0].texture},
      toSign: {value: layers[1].texture},
      origin: {value: new THREE.Vector2()},
      progress: {value: 0},
      aspect: {value: 1}
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D fromSign;
      uniform sampler2D toSign;
      uniform vec2 origin;
      uniform float progress;
      uniform float aspect;
      void main() {
        vec2 offset = (vUv - origin) * vec2(aspect, 1.0);
        float distance = length(offset);
        distance += sin(offset.y * 14.0 + offset.x * 2.5) * 0.055;
        distance += sin(offset.x * 8.0 - offset.y * 9.0) * 0.032;
        float edge = distance - mix(-0.12, length(vec2(aspect, 1.0)) + 0.16, progress);
        float reveal = 1.0 - smoothstep(-0.018, 0.018, edge);
        vec4 colour = mix(texture2D(fromSign, vUv), texture2D(toSign, vUv), reveal);
        float rim = 1.0 - smoothstep(0.004, 0.027, abs(edge));
        colour.rgb = colour.rgb / max(colour.a, 0.001) + vec3(0.5, 0.28, 0.10) * rim * 0.55;
        gl_FragColor = colour;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <premultiplied_alpha_fragment>
      }
    `
  });
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mask);
  surface.frustumCulled = false;
  composite.add(surface);

  // Large studio panels give the original metal geometry readable reflections.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#96988e');
  const panels = [
    {size: [3.8, 4], position: [-2.4, .6, 4.5], intensity: 2.2, colour: '#fffdf5'},
    {size: [1.5, 5], position: [3, 1, 3], intensity: 3.4, colour: '#ffffff'},
    {size: [5, 2], position: [0, -4, 3], intensity: .8, colour: '#fff4de'}
  ];
  for (const panel of panels) {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(panel.colour).multiplyScalar(panel.intensity),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...panel.size), material);
    mesh.position.set(...panel.position);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(studio, .025).texture;
  scene.environmentIntensity = .92;
  generator.dispose();
  studio.traverse(object => {
    object.geometry?.dispose();
    object.material?.dispose();
  });

  const models = new Map();
  const restingX = .11;
  const restingY = -.31;
  let targetX = restingX;
  let targetY = restingY;
  let angleX = restingX;
  let angleY = restingY;
  let frame = 0;
  let lost = false;
  let shown;
  let transition;
  let nextOrigin;

  function pose(index, twist = 0, offset = 0) {
    const model = models.get(index);
    if (turntable.children[0] !== model) {
      turntable.clear();
      turntable.add(model);
    }
    turntable.rotation.set(angleX, angleY + twist, -.035);
    turntable.position.set(offset, 0, 0);
  }

  function draw(now) {
    frame = 0;
    if (lost || shown === undefined) return;
    const remaining = Math.abs(targetX - angleX) + Math.abs(targetY - angleY);
    const smoothing = remaining > .001 && motion.matches ? .17 : 1;
    angleX += (targetX - angleX) * smoothing;
    angleY += (targetY - angleY) * smoothing;

    if (transition && motion.matches && now - transition.started < revealDuration) {
      const t = Math.max(0, (now - transition.started) / revealDuration);
      const progress = t * t * (3 - 2 * t);
      pose(shown, transition.direction * progress * .42, transition.direction * progress * .14);
      renderer.setRenderTarget(layers[0]);
      renderer.render(scene, camera);
      pose(transition.to, -transition.direction * (1 - progress) * .52, -transition.direction * (1 - progress) * .18);
      renderer.setRenderTarget(layers[1]);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      mask.uniforms.progress.value = progress;
      renderer.render(composite, compositeCamera);
      scheduleDraw();
      return;
    }

    if (transition) {
      shown = transition.to;
      transition = undefined;
    }
    pose(shown);
    renderer.render(scene, camera);
    if (shown !== selected) viewer.show(nextOrigin);
    if (smoothing < 1) scheduleDraw();
  }

  function scheduleDraw() {
    if (!lost && !frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const {clientWidth: width, clientHeight: height} = stage;
    if (!width || !height) return;
    const aspect = width / height;
    const vertical = Math.max(1.70, 2.52 / aspect);
    camera.left = -vertical * aspect / 2;
    camera.right = -camera.left;
    camera.top = vertical / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.getDrawingBufferSize(drawingSize);
    layers.forEach(layer => layer.setSize(drawingSize.x, drawingSize.y));
    mask.uniforms.aspect.value = aspect;
    scheduleDraw();
  }

  viewer = {
    show(origin = selected < shown ? [.08, .5] : [.92, .5]) {
      if (!models.has(selected) || lost) return false;
      nextOrigin = origin;
      if (shown === undefined || !motion.matches || !stage.classList.contains('is-rendered')) {
        shown = selected;
        transition = undefined;
        pose(shown);
        renderer.render(scene, camera);
      } else if (!transition && shown !== selected) {
        const direction = origin[0] < .5 ? 1 : -1;
        transition = {to: selected, started: performance.now(), direction};
        mask.uniforms.origin.value.set(...origin);
        scheduleDraw();
      }
      stage.classList.add('is-rendered');
      return true;
    },
    tilt(x, y, dragging = false) {
      const canTilt = dragging || motion.matches;
      targetX = canTilt ? restingX + y * .36 : restingX;
      targetY = canTilt ? restingY + x * .72 : restingY;
      contours.style.setProperty('--stage-x', `${motion.matches ? -x * 17 : 0}px`);
      contours.style.setProperty('--stage-y', `${motion.matches ? -y * 12 : 0}px`);
      scheduleDraw();
    }
  };

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    shown = undefined;
    transition = undefined;
    showPhoto();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    viewer.show();
  });
  motion.addEventListener('change', () => viewer.tilt(0, 0));
  new ResizeObserver(resize).observe(stage);
  resize();

  async function loadModel(style, index) {
    const base = '/weekend/3d/models/' + style.model;
    const [metadata, compressed] = await Promise.all([fetch(base + '.json'), fetch(base + '.bin.gz')]);
    if (!metadata.ok || !compressed.ok) throw new Error('Sign model unavailable');
    const [definition, data] = await Promise.all([
      metadata.json(),
      new Response(compressed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    ]);
    const model = new THREE.Group();
    for (const component of definition.components) {
      const geometry = new THREE.BufferGeometry();
      const {positions, normals} = component;
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(data, positions.offset, positions.length), 3));
      geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(data, normals.offset, normals.length), 3));
      const face = component.name === 'Face';
      const material = new THREE.MeshStandardMaterial({
        color: face ? style.face : style.backing,
        emissive: face ? '#000000' : style.backing,
        emissiveIntensity: face ? 0 : .09,
        metalness: face ? 0 : .94,
        roughness: face ? .43 : .15
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.z = component.z;
      model.add(mesh);
    }
    const bounds = new THREE.Box3().setFromObject(model);
    const dimensions = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = Math.min(2.16 / dimensions.x, 1.44 / dimensions.y);
    model.scale.setScalar(scale);
    model.position.copy(center.multiplyScalar(-scale));
    models.set(index, model);
    if (selected === index) viewer.show();
  }

  await Promise.allSettled(styles.map(loadModel));
}

// The style selector also works with product images if WebGL is unavailable.
startViewer().catch(showPhoto);
