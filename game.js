
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// GAME SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 50, 300);
const scenery = {
    city: new THREE.Group(),
    desert: new THREE.Group(),
    forest: new THREE.Group(),
    snow: new THREE.Group()
};
Object.values(scenery).forEach((group) => {
    scene.add(group);
    group.visible = false;
});
scenery.city.visible = true;

const mapThemes = {
    city: {
        label: 'Neon City',
        sky: 0x87ceeb,
        ground: 0x228b22,
        road: 0x25272a,
        sidewalk: 0x9a9a91,
        fog: 360
    },
    desert: {
        label: 'Sunset Desert',
        sky: 0xf2a36b,
        ground: 0xc49b58,
        road: 0x48413a,
        sidewalk: 0xd7bd8a,
        fog: 430
    },
    forest: {
        label: 'Pine Forest',
        sky: 0x9bd6ef,
        ground: 0x315e38,
        road: 0x303b36,
        sidewalk: 0x71866a,
        fog: 340
    },
    snow: {
        label: 'Frost Valley',
        sky: 0xb9d7e8,
        ground: 0xeaf4fa,
        road: 0x58636b,
        sidewalk: 0xc5d5df,
        fog: 300
    }
};

// CAMERA
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 6, 12);
let cameraMode = 'chase';

const cockpit = new THREE.Group();
const cockpitMaterial = new THREE.MeshStandardMaterial({
    color: 0x18232c,
    metalness: 0.45,
    roughness: 0.38
});
const dashboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.26, 0.42),
    cockpitMaterial
);
dashboard.position.set(0, -0.82, -1.95);
cockpit.add(dashboard);

const steeringWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.035, 10, 28),
    new THREE.MeshStandardMaterial({
        color: 0x11161a,
        metalness: 0.3,
        roughness: 0.55
    })
);
steeringWheel.position.set(0, -0.56, -1.48);
cockpit.add(steeringWheel);

const wheelHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.07, 12),
    new THREE.MeshStandardMaterial({
        color: 0xffc928,
        metalness: 0.7,
        roughness: 0.25
    })
);
wheelHub.rotation.x = Math.PI / 2;
wheelHub.position.set(0, -0.56, -1.48);
cockpit.add(wheelHub);
scene.add(cockpit);

// RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

document.getElementById('game-container').appendChild(renderer.domElement);

// LIGHTS
const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(10, 20, 10);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -60;
sunlight.shadow.camera.right = 60;
sunlight.shadow.camera.top = 60;
sunlight.shadow.camera.bottom = -60;
scene.add(sunlight);

scene.add(new THREE.AmbientLight(0xffffff, 1));
scene.add(new THREE.HemisphereLight(0xcceeff, 0x4a6a32, 1.2));

// GROUND
const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.1;
ground.receiveShadow = true;
scene.add(ground);

// ROAD
const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x25272a,
    roughness: 0.82,
    metalness: 0.05
});
const sidewalkMaterial = new THREE.MeshStandardMaterial({
    color: 0x9a9a91,
    roughness: 0.95
});
const curbMaterial = new THREE.MeshStandardMaterial({
    color: 0xd6d6c8,
    roughness: 0.9
});
const laneEdgeMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4c542,
    roughness: 0.7
});
const roadLineMaterial = new THREE.MeshStandardMaterial({
    color: 0xe9e9e9,
    roughness: 0.65
});

const ROAD_SEGMENT_LENGTH = 500;
const ROAD_SEGMENT_COUNT = 3;
const roadSegments = [];

for (let segmentIndex = 0; segmentIndex < ROAD_SEGMENT_COUNT; segmentIndex++) {
    const segment = new THREE.Group();
    segment.position.z = (segmentIndex - ROAD_SEGMENT_COUNT + 1) * ROAD_SEGMENT_LENGTH;

    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(14, ROAD_SEGMENT_LENGTH),
        roadMaterial
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.01;
    road.receiveShadow = true;
    segment.add(road);

    [-8.25, 8.25].forEach((x) => {
        const sidewalk = new THREE.Mesh(
            new THREE.BoxGeometry(3.5, 0.24, ROAD_SEGMENT_LENGTH),
            sidewalkMaterial
        );
        sidewalk.position.set(x, 0.02, 0);
        sidewalk.receiveShadow = true;
        segment.add(sidewalk);

        const curb = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.26, ROAD_SEGMENT_LENGTH),
            curbMaterial
        );
        curb.position.set(x < 0 ? -6.58 : 6.58, 0.14, 0);
        curb.receiveShadow = true;
        segment.add(curb);
    });

    [-5.2, 5.2].forEach((x) => {
        const laneEdge = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.055, ROAD_SEGMENT_LENGTH),
            laneEdgeMaterial
        );
        laneEdge.position.set(x, 0.085, 0);
        segment.add(laneEdge);
    });

    for (let z = -240; z < 250; z += 10) {
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 0.05, 4),
            roadLineMaterial
        );
        line.position.set(0, 0.08, z);
        segment.add(line);
    }

    scene.add(segment);
    roadSegments.push(segment);
}

// STREET LIGHTS
const poleMaterial = new THREE.MeshStandardMaterial({
    color: 0x30343a,
    metalness: 0.7,
    roughness: 0.38
});
const lampMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff4c2,
    emissive: 0xffe39c,
    emissiveIntensity: 3
});

const cityStreetLights = [];
for (let z = -220; z < 230; z += 30) {
    [-7.3, 7.3].forEach((x) => {
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.09, 5, 10),
            poleMaterial
        );
        pole.position.set(x, 2.5, z);
        pole.castShadow = true;
        scenery.city.add(pole);

        const lamp = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.18, 0.38),
            lampMaterial
        );
        lamp.position.set(x, 5.02, z);
        scenery.city.add(lamp);
        cityStreetLights.push(pole, lamp);
    });
}

// CAR
const car = new THREE.Group();

// CAR BODY
const body = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.8, 4),
    new THREE.MeshStandardMaterial({ color: 0xff0000 })
);

body.position.y = 0.8;
body.castShadow = true;
car.add(body);

const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.32, 1.45),
    new THREE.MeshPhysicalMaterial({
        color: 0xff1717,
        metalness: 0.65,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08
    })
);
hood.position.set(0, 1.22, 1.15);
hood.castShadow = true;
car.add(hood);

const trimMaterial = new THREE.MeshStandardMaterial({
    color: 0x15191e,
    metalness: 0.72,
    roughness: 0.3
});
const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xffc928,
    metalness: 0.45,
    roughness: 0.28,
    emissive: 0x4a2500,
    emissiveIntensity: 0.35
});

const frontGrille = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.22, 0.07),
    trimMaterial
);
frontGrille.position.set(0, 0.67, 2.035);
car.add(frontGrille);

for (let i = 0; i < 3; i++) {
    const grilleSlat = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.025, 0.025),
        trimMaterial
    );
    grilleSlat.position.set(0, 0.62 + i * 0.055, 2.08);
    car.add(grilleSlat);
}

const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.2, 0.22),
    trimMaterial
);
frontBumper.position.set(0, 0.48, 1.98);
car.add(frontBumper);

[-0.72, 0.72].forEach((x) => {
    const sideSkirt = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.18, 2.6),
        trimMaterial
    );
    sideSkirt.position.set(x, 0.48, 0);
    car.add(sideSkirt);

    const racingStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.035, 2.3),
        accentMaterial
    );
    racingStripe.position.set(x * 1.025, 0.61, -0.02);
    car.add(racingStripe);
});

[-0.83, 0.83].forEach((x) => {
    const mirrorStem = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.1, 0.22),
        trimMaterial
    );
    mirrorStem.position.set(x, 1.3, 0.5);
    car.add(mirrorStem);

    const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.12, 0.18),
        new THREE.MeshStandardMaterial({
            color: 0x101820,
            metalness: 0.8,
            roughness: 0.2
        })
    );
    mirror.position.set(x * 1.08, 1.34, 0.48);
    mirror.castShadow = true;
    car.add(mirror);
});

[-0.52, 0.52].forEach((x) => {
    const spoilerSupport = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.28, 0.1),
        trimMaterial
    );
    spoilerSupport.position.set(x, 1.46, -1.9);
    car.add(spoilerSupport);
});

const spoiler = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.12, 0.42),
    trimMaterial
);
spoiler.position.set(0, 1.62, -1.92);
spoiler.castShadow = true;
car.add(spoiler);

// CAR TOP
const top = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.7, 2),
    new THREE.MeshPhysicalMaterial({
        color: 0x202c38,
        metalness: 0.52,
        roughness: 0.28,
        clearcoat: 0.85
    })
);

top.position.set(0, 1.45, -0.3);
top.castShadow = true;
car.add(top);

const windshield = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.62),
    new THREE.MeshPhysicalMaterial({
        color: 0x8bd3ff,
        metalness: 0.1,
        roughness: 0.12,
        transparent: true,
        opacity: 0.78
    })
);
windshield.position.set(0, 1.48, 0.71);
windshield.rotation.x = -Math.PI * 0.18;
car.add(windshield);

const rearWindow = windshield.clone();
rearWindow.position.z = -1.31;
rearWindow.rotation.x = Math.PI * 0.18;
car.add(rearWindow);

const sideWindowMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x3c718c,
    metalness: 0.25,
    roughness: 0.18,
    transparent: true,
    opacity: 0.82
});
[-1, 1].forEach((side) => {
    [-0.72, 0.12].forEach((z) => {
        const sideWindow = new THREE.Mesh(
            new THREE.PlaneGeometry(0.68, 0.48),
            sideWindowMaterial
        );
        sideWindow.position.set(side * 0.756, 1.49, z);
        sideWindow.rotation.y = side * Math.PI / 2;
        car.add(sideWindow);
    });

    const doorHandle = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.045, 0.24),
        trimMaterial
    );
    doorHandle.position.set(side * 1.012, 0.91, -0.28);
    car.add(doorHandle);
});

const headlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xeefcff,
    emissive: 0xbdeeff,
    emissiveIntensity: 3
});

[-0.65, 0.65].forEach((x) => {
    const headlight = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.18, 0.08),
        headlightMaterial
    );
    headlight.position.set(x, 0.92, 2.02);
    car.add(headlight);

    const tailLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.18, 0.08),
        new THREE.MeshStandardMaterial({
            color: 0xff2222,
            emissive: 0xff0000,
            emissiveIntensity: 2
        })
    );
    tailLight.position.set(x, 0.92, -2.02);
    car.add(tailLight);
});

// WHEELS
const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x111111 });
const rimGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.045, 16);
const rimMaterial = new THREE.MeshStandardMaterial({
    color: 0xb9c4ce,
    metalness: 0.9,
    roughness: 0.22
});

const wheelPositions = [
    [-1, 0.4, -1.3],
    [1, 0.4, -1.3],
    [-1, 0.4, 1.3],
    [1, 0.4, 1.3]
];

wheelPositions.forEach(position => {
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(...position);
    car.add(wheel);

    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(position[0] + Math.sign(position[0]) * 0.16, position[1], position[2]);
    car.add(rim);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.055, 12),
        trimMaterial
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(rim.position);
    car.add(hub);
});

car.position.set(0, 0, 0);
car.rotation.y = Math.PI;
car.visible = cameraMode === 'chase';
cockpit.visible = cameraMode === 'driver';
scene.add(car);

// CITY BUILDINGS
for (let i = 0; i < 50; i++) {
    const height = Math.random() * 22 + 8;
    const width = Math.random() * 7 + 5;
    const depth = Math.random() * 7 + 5;
    const buildingColor = new THREE.Color().setHSL(
        0.55 + Math.random() * 0.08,
        0.12 + Math.random() * 0.12,
        0.32 + Math.random() * 0.25
    );

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(
            width,
            height,
            depth
        ),
        new THREE.MeshStandardMaterial({
            color: buildingColor,
            roughness: 0.72,
            metalness: 0.08
        })
    );
    building.castShadow = true;
    building.receiveShadow = true;

    const side = Math.random() < 0.5 ? -1 : 1;

    building.position.set(
        side * (15 + Math.random() * 35),
        height / 2,
        -Math.random() * 400
    );

    scenery.city.add(building);

    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x9fdcff,
        emissive: 0x64b9e8,
        emissiveIntensity: 0.45,
        roughness: 0.25
    });

    const floors = Math.max(2, Math.floor(height / 3));
    const windowColumns = Math.max(2, Math.floor(width / 1.6));

    for (let floor = 0; floor < floors; floor++) {
        for (let column = 0; column < windowColumns; column++) {
            if (Math.random() < 0.22) continue;

            const window = new THREE.Mesh(
                new THREE.PlaneGeometry(0.55, 0.72),
                windowMaterial
            );

            window.position.set(
                building.position.x - width / 2 + 1 + column * ((width - 2) / windowColumns),
                2.2 + floor * 2.25,
                building.position.z + depth / 2 + 0.012
            );
            scenery.city.add(window);
        }
    }
}

// MAP-SPECIFIC SCENERY
const desertRockMaterial = new THREE.MeshStandardMaterial({
    color: 0xa8753d,
    roughness: 1
});
const cactusMaterial = new THREE.MeshStandardMaterial({
    color: 0x377344,
    roughness: 0.9
});

for (let i = 0; i < 32; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const dune = new THREE.Mesh(
        new THREE.SphereGeometry(1, 16, 12),
        desertRockMaterial
    );
    dune.position.set(
        side * (22 + Math.random() * 45),
        -1,
        180 - Math.random() * 650
    );
    dune.scale.set(8 + Math.random() * 12, 3 + Math.random() * 6, 14 + Math.random() * 18);
    scenery.desert.add(dune);

    if (i < 22) {
        const cactus = new THREE.Group();
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.3, 2.8, 8),
            cactusMaterial
        );
        trunk.position.y = 1.4;
        cactus.add(trunk);

        [-1, 1].forEach((direction) => {
            const arm = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.16, 1.05, 8),
                cactusMaterial
            );
            arm.position.set(direction * 0.38, 1.55, 0);
            arm.rotation.z = direction * Math.PI / 2;
            cactus.add(arm);

            const armTip = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.15, 0.65, 8),
                cactusMaterial
            );
            armTip.position.set(direction * 0.78, 1.86, 0);
            cactus.add(armTip);
        });

        cactus.position.set(
            side * (15 + Math.random() * 28),
            0,
            170 - Math.random() * 620
        );
        scenery.desert.add(cactus);
    }
}

const pineTrunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x65452f,
    roughness: 1
});
const pineMaterial = new THREE.MeshStandardMaterial({
    color: 0x17613f,
    roughness: 0.95
});
const snowMaterial = new THREE.MeshStandardMaterial({
    color: 0xf3fbff,
    roughness: 0.9
});

function addPineTree(group, x, z, height, snowy) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.32, height * 0.35, 8),
        pineTrunkMaterial
    );
    trunk.position.y = height * 0.175;
    tree.add(trunk);

    for (let layer = 0; layer < 3; layer++) {
        const tierHeight = height * 0.42;
        const tier = new THREE.Mesh(
            new THREE.ConeGeometry(height * (0.25 - layer * 0.035), tierHeight, 9),
            snowy && layer === 0 ? snowMaterial : pineMaterial
        );
        tier.position.y = height * (0.36 + layer * 0.2);
        tree.add(tier);

        if (snowy) {
            const snowCap = new THREE.Mesh(
                new THREE.ConeGeometry(height * (0.22 - layer * 0.03), tierHeight * 0.72, 9),
                snowMaterial
            );
            snowCap.position.y = tier.position.y + tierHeight * 0.08;
            tree.add(snowCap);
        }
    }

    tree.position.set(x, 0, z);
    group.add(tree);
}

for (let i = 0; i < 90; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (16 + Math.random() * 55);
    const z = 200 - Math.random() * 700;
    const height = 7 + Math.random() * 10;

    addPineTree(scenery.forest, x, z, height, false);
    addPineTree(scenery.snow, x * 1.08, z, height * 1.05, true);
}

const mountainMaterial = new THREE.MeshStandardMaterial({
    color: 0xd5e2e8,
    roughness: 1
});
for (let i = 0; i < 16; i++) {
    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(12 + Math.random() * 18, 28 + Math.random() * 30, 7),
        mountainMaterial
    );
    mountain.position.set(
        (i % 2 === 0 ? -1 : 1) * (45 + Math.random() * 25),
        8,
        170 - i * 42
    );
    scenery.snow.add(mountain);
}

function applyMap(mapId) {
    const theme = mapThemes[mapId];
    if (!theme) return;

    scene.background.setHex(theme.sky);
    scene.fog.color.setHex(theme.sky);
    scene.fog.far = theme.fog;
    groundMaterial.color.setHex(theme.ground);
    roadMaterial.color.setHex(theme.road);
    sidewalkMaterial.color.setHex(theme.sidewalk);
    curbMaterial.color.setHex(theme.sidewalk);

    Object.keys(scenery).forEach((key) => {
        scenery[key].visible = key === mapId;
    });

    document.getElementById('track-name').textContent = theme.label;
    document.querySelectorAll('[data-map]').forEach((button) => {
        button.classList.toggle('selected', button.dataset.map === mapId);
    });
}

// CONTROLS
const keys = {};

let gameStarted = false;
let speed = 0;
let score = 0;
let isPaused = false;
let nitroActive = false;
let driveMessageUntil = 0;
let nextTrafficWarningAt = 0;
let lives = 3;
let gameOver = false;

// START BUTTON
document.getElementById('start-button').addEventListener('click', () => {
    gameStarted = true;
    document.body.classList.add('game-active');
    document.getElementById('start-button').style.display = 'none';
    document.getElementById('map-selector').style.display = 'none';
    startEngineSound();
});

document.getElementById('restart-button').addEventListener('click', () => {
    car.position.set(0, 0, 0);
    roadSegments.forEach((segment, index) => {
        segment.position.z =
            (index - ROAD_SEGMENT_COUNT + 1) * ROAD_SEGMENT_LENGTH;
    });
    speed = 0;
    score = 0;
    lives = 3;
    coinCount = 0;
    gameOver = false;
    gameStarted = true;
    document.body.classList.add('game-active');
    isPaused = false;
    startEngineSound();
    trafficCars.forEach((trafficCar, index) => {
        trafficCar.position.set(
            [-3.8, 0, 3.8][index % 3],
            0,
            -70 - index * 28
        );
    });
    coinObjects.forEach((coin, index) => {
        coin.position.set(
            [-3, 0, 3][index % 3],
            1.2,
            -20 - index * 15
        );
        coin.visible = true;
    });
    document.getElementById('coins').innerText = '0';
    document.getElementById('game-over').classList.remove('visible');
    document.getElementById('drive-message').classList.remove('visible');
    driveMessageUntil = 0;
    document.getElementById('pause-button').innerText = '⏸ PAUSE';
    updateDashboard();
});

document.querySelectorAll('[data-map]').forEach((button) => {
    button.addEventListener('click', () => {
        applyMap(button.dataset.map);
        if (gameStarted) {
            document.getElementById('map-selector').style.display = 'none';
            isPaused = false;
            document.getElementById('pause-button').innerText = '⏸ PAUSE';
        }
    });
});

document.getElementById('track-toggle').addEventListener('click', () => {
    if (!gameStarted) return;

    const selector = document.getElementById('map-selector');
    const opening = selector.style.display === 'none';
    selector.style.display = opening ? 'block' : 'none';
    isPaused = opening;
    document.getElementById('pause-button').innerText =
        opening ? '▶ RESUME' : '⏸ PAUSE';
});

document.getElementById('view-toggle').addEventListener('click', () => {
    cameraMode = cameraMode === 'driver' ? 'chase' : 'driver';
    const driverView = cameraMode === 'driver';
    car.visible = !driverView;
    cockpit.visible = driverView;
    document.getElementById('view-toggle').textContent =
        driverView ? '🔁 CHASE VIEW' : '👁 DRIVER VIEW';
});

document.getElementById('garage-toggle').addEventListener('click', () => {
    const options = document.getElementById('garage-options');
    const opening = !options.classList.contains('open');
    options.classList.toggle('open', opening);
    document.getElementById('garage-toggle').setAttribute('aria-expanded', opening);
});

// MOBILE TOUCH CONTROLS
function setupButton(id, key) {
    const button = document.getElementById(id);

    button.addEventListener('touchstart', (event) => {
        event.preventDefault();
        keys[key] = true;
    });

    button.addEventListener('touchend', () => {
        keys[key] = false;
    });

    button.addEventListener('mousedown', () => {
        keys[key] = true;
    });

    button.addEventListener('mouseup', () => {
        keys[key] = false;
    });

    button.addEventListener('mouseleave', () => {
        keys[key] = false;
    });
}

setupButton('left', 'arrowleft');
setupButton('right', 'arrowright');
setupButton('accelerate', 'arrowup');
setupButton('brake', 'arrowdown');

window.addEventListener('keydown', (event) => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (event) => {
    keys[event.key.toLowerCase()] = false;
});

// GAME LOOP
function animate() {
    requestAnimationFrame(animate);

    if (isPaused) {
        renderer.render(scene, camera);
        return;
    }

    if (gameStarted) {
        if (keys['arrowup'] || keys['w']) {
            car.position.z -= nitroActive ? 0.8 : 0.3;
        }

        if (keys['arrowdown'] || keys['s']) {
            car.position.z += 0.3;
        }

        if (keys['arrowleft'] || keys['a']) {
            car.position.x -= 0.15;
        }

        if (keys['arrowright'] || keys['d']) {
            car.position.x += 0.15;
        }

        // Keep car on road
        car.position.x = THREE.MathUtils.clamp(
            car.position.x, -5, 5
        );

        updateSpeedAndScore();
        updateTraffic();
        updateCoins();
        updateTrafficWarning();
        checkCollision();
    } else {
        updateDashboard();
    }

    updateEngineSound();

    ground.position.z = car.position.z;
    roadSegments.forEach((segment) => {
        if (segment.position.z > car.position.z + ROAD_SEGMENT_LENGTH / 2) {
            segment.position.z -= ROAD_SEGMENT_LENGTH * ROAD_SEGMENT_COUNT;
        }
    });
    cityStreetLights.forEach((light) => {
        if (light.position.z > car.position.z + 30) {
            light.position.z -= 480;
        }
    });

    // CAMERA FOLLOW
    if (cameraMode === 'driver') {
        camera.position.set(
            car.position.x,
            1.82,
            car.position.z + 0.72
        );
    } else {
        camera.position.set(
            car.position.x,
            6.2 + speed * 0.25,
            car.position.z + 12
        );
    }

    const targetFov = THREE.MathUtils.lerp(
        cameraMode === 'driver' ? 78 : 75,
        cameraMode === 'driver' ? 85 : 82,
        THREE.MathUtils.clamp(speed / 1.5, 0, 1)
    );
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.04);
    camera.updateProjectionMatrix();

    camera.lookAt(
        car.position.x,
        cameraMode === 'driver' ? 1.35 : car.position.y,
        car.position.z - (cameraMode === 'driver' ? 35 : 3)
    );
    cockpit.position.copy(camera.position);
    cockpit.quaternion.copy(camera.quaternion);

    renderer.render(scene, camera);
}

// RESPONSIVE SCREEN
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

function updateDashboard() {
    document.getElementById('speed').innerText =
        Math.round(speed * 100);

    document.getElementById('score').innerText =
        score;
    document.getElementById('lives').innerText =
        lives;
}

function updateSpeedAndScore() {
    if (keys['arrowup'] || keys['w']) {
        speed = Math.min(speed + 0.02, 1.5);
        score += 1;
    } else {
        speed = Math.max(speed - 0.02, 0);
    }

    updateDashboard();
}

 // TRAFFIC CARS

const trafficCars = [];

const trafficColors = [
    0x0000ff,
    0xffff00,
    0xffffff,
    0x00ff00,
    0xff8800
];

for (let i = 0; i < 10; i++) {

    const trafficCar = new THREE.Group();

    const trafficBody = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.8, 4),
        new THREE.MeshStandardMaterial({
            color: trafficColors[
                Math.floor(Math.random() * trafficColors.length)
            ]
        })
    );

    trafficBody.position.y = 0.8;
    trafficBody.castShadow = true;
    trafficCar.add(trafficBody);

    const trafficTop = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.6, 2),
        new THREE.MeshStandardMaterial({
            color: 0x222222
        })
    );

    trafficTop.position.set(0, 1.4, -0.3);
    trafficTop.castShadow = true;
    trafficCar.add(trafficTop);

    trafficCar.position.set(
        Math.random() * 8 - 4,
        0,
        -70 - i * 28
    );

    scene.add(trafficCar);
    trafficCars.push(trafficCar);
}

 // TRAFFIC MOVEMENT

function updateTraffic() {
    trafficCars.forEach((trafficCar) => {
        trafficCar.position.z += 0.15 + speed * 0.12;

        if (trafficCar.position.z > car.position.z + 15) {
            trafficCar.position.z = car.position.z - 150 - Math.random() * 100;
            trafficCar.position.x = Math.random() * 8 - 4;
        }
    });
}

function checkCollision() {
    trafficCars.forEach((trafficCar) => {
        const horizontalDistance = Math.abs(car.position.x - trafficCar.position.x);
        const forwardDistance = Math.abs(car.position.z - trafficCar.position.z);

        if (!gameOver && horizontalDistance < 2.05 && forwardDistance < 3.8) {
            lives -= 1;
            speed = Math.max(0.35, speed * 0.55);
            trafficCar.position.z = car.position.z - 90 - Math.random() * 45;
            trafficCar.position.x = [-3.8, 0, 3.8][
                Math.floor(Math.random() * 3)
            ];
            showDriveMessage(`CRASH! ${lives} ${lives === 1 ? 'LIFE' : 'LIVES'} LEFT`, 1800);
            if (lives <= 0) {
                gameOver = true;
                gameStarted = false;
                isPaused = true;
                document.getElementById('game-over').classList.add('visible');
            }
            updateDashboard();
        }

    });
}

function updateTrafficWarning() {
    const now = Date.now();
    if (now < driveMessageUntil) return;

    const carAhead = trafficCars.some((trafficCar) => {
        const distanceAhead = car.position.z - trafficCar.position.z;
        const sameLane = Math.abs(car.position.x - trafficCar.position.x) < 3.2;
        return sameLane && distanceAhead > 0 && distanceAhead < 34;
    });

    if (carAhead && now >= nextTrafficWarningAt) {
        showDriveMessage('CAR AHEAD! Steer ◀ ▶ or slow down.', 900);
        nextTrafficWarningAt = now + 5000;
        return;
    }

    if (!carAhead) nextTrafficWarningAt = 0;

    const message = document.getElementById('drive-message');
    message.textContent = '';
    message.classList.remove('visible');
}

function showDriveMessage(text, duration) {
    const message = document.getElementById('drive-message');
    message.textContent = text;
    message.classList.add('visible');
    driveMessageUntil = Date.now() + duration;
}


let soundEnabled = true;

const audioContext = new (window.AudioContext || window.webkitAudioContext)();
let engineOscillator;
let engineHarmonic;
let engineFilter;
let engineGain;
let engineSoundStarted = false;
let lastEngineSoundUpdate = 0;

function startEngineSound() {
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    if (engineSoundStarted) return;

    engineOscillator = audioContext.createOscillator();
    engineHarmonic = audioContext.createOscillator();
    engineFilter = audioContext.createBiquadFilter();
    engineGain = audioContext.createGain();

    engineOscillator.type = 'sawtooth';
    engineHarmonic.type = 'triangle';
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 800;
    engineFilter.Q.value = 0.7;
    engineGain.gain.value = 0;

    engineOscillator.connect(engineFilter);
    engineHarmonic.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(audioContext.destination);

    engineOscillator.start();
    engineHarmonic.start();
    engineSoundStarted = true;
    updateEngineSound(true);
}

function updateEngineSound(force = false) {
    if (!engineSoundStarted) return;

    const now = audioContext.currentTime;
    if (!force && now - lastEngineSoundUpdate < 0.05) return;
    lastEngineSoundUpdate = now;

    const accelerating = keys['arrowup'] || keys['w'];
    const running = gameStarted && !isPaused && !gameOver && soundEnabled;
    const revs = running
        ? 70 + speed * 75 + (accelerating ? 25 : 0) + (nitroActive ? 35 : 0)
        : 60;
    const volume = running
        ? 0.035 + speed * 0.025 + (accelerating ? 0.02 : 0)
        : 0;

    engineOscillator.frequency.setTargetAtTime(revs, now, 0.08);
    engineHarmonic.frequency.setTargetAtTime(revs * 2.02, now, 0.08);
    engineGain.gain.setTargetAtTime(volume, now, 0.1);
}

function playHorn() {
    if (!soundEnabled) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 350;

    gain.gain.value = 0.15;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();

    gain.gain.setTargetAtTime(
        0,
        audioContext.currentTime + 0.4,
        0.1
    );

    oscillator.stop(audioContext.currentTime + 0.6);
}

document.getElementById('horn').addEventListener('click', playHorn);

document.getElementById('sound-toggle').addEventListener('click', () => {
    soundEnabled = !soundEnabled;

    document.getElementById('sound-toggle').innerText =
        soundEnabled ? '🔊 SOUND ON' : '🔇 SOUND OFF';

    if (soundEnabled && gameStarted) startEngineSound();
    updateEngineSound(true);
});

const nitroButton = document.getElementById('nitro');

nitroButton.addEventListener('touchstart', (event) => {
    event.preventDefault();
    nitroActive = true;
});

nitroButton.addEventListener('touchend', () => {
    nitroActive = false;
});

nitroButton.addEventListener('mousedown', () => {
    nitroActive = true;
});

nitroButton.addEventListener('mouseup', () => {
    nitroActive = false;
});

nitroButton.addEventListener('mouseleave', () => {
    nitroActive = false;
});

 // COIN SYSTEM

let coinCount = 0;
const coinObjects = [];

const coinGeometry = new THREE.TorusGeometry(0.7, 0.2, 12, 24);

const coinMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.8,
    roughness: 0.2
});

for (let i = 0; i < 30; i++) {

    const coin = new THREE.Mesh(
        coinGeometry,
        coinMaterial
    );

    coin.position.set(
        [-3, 0, 3][Math.floor(Math.random() * 3)],
        1.2,
        -20 - i * 15
    );

    scene.add(coin);
    coinObjects.push(coin);
}

 // COLLECT COINS

function updateCoins() {
    coinObjects.forEach((coin) => {
        if (!coin.visible) {
            if (coin.position.z > car.position.z + 15) {
                coin.position.set(
                    [-3, 0, 3][Math.floor(Math.random() * 3)],
                    1.2,
                    car.position.z - 150 - Math.random() * 240
                );
                coin.visible = true;
            }
            return;
        }

        coin.rotation.y += 0.05;

        const distance = car.position.distanceTo(
            coin.position
        );

        if (distance < 2.5) {
            coin.visible = false;
            coinCount += 1;
            score += 100;

            document.getElementById('coins').innerText =
                coinCount;
        }
    });
}

window.changeCarColor = function(color) {
    body.material.color.setHex(color);
    hood.material.color.setHex(color);
};

document.getElementById('pause-button').addEventListener('click', () => {

    if (!gameStarted) return;

    isPaused = !isPaused;

    document.getElementById('pause-button').innerText =
        isPaused ? '▶ RESUME' : '⏸ PAUSE';
    updateEngineSound(true);
});

animate();

