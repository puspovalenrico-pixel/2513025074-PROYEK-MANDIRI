const canvas = document.getElementById('spaceCanvas');
const ctx = canvas.getContext('2d');
const infoPanel = document.getElementById('info-panel');
const infoTitle = document.getElementById('info-title');
const infoDesc = document.getElementById('info-desc');

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);


let scale = 1.2;
let offsetX = canvas.width / 2;
let offsetY = canvas.height / 2;
let angleX = 0.6; 
let angleY = 0.5; 

let isDragging = false;
let dragMode = 'rotate'; 
let prevMouseX = 0;
let prevMouseY = 0;

let startX = 0;
let startY = 0;


const stars = [];
for (let i = 0; i < 400; i++) {
    stars.push({
        x: Math.random() * 2000 - 1000,
        y: Math.random() * 2000 - 1000,
        z: Math.random() * 2000 - 1000,
        size: Math.random() * 1.5,
        color: Math.random() > 0.8 ? '#00f3ff' : '#ffffff' 
    });
}


const planets = [
    { name: "Merkurius", radius: 3.5, dist: 70,  speed: 0.03,  color: "#9e9e9e", desc: "Planet terkecil di Tata Surya dan paling dekat dengan Matahari. Atmosfernya sangat tipis sehingga suhunya bisa berubah ekstrem dari sangat panas menjadi sangat dingin." },
    { name: "Venus",     radius: 6,   dist: 105, speed: 0.022, color: "#e3bb76", desc: "Planet paling panas di Tata Surya akibat efek rumah kaca yang ekstrem dari atmosfer karbon dioksidanya yang tebal. Venus juga berotasi searah jarum jam (terbalik dari planet lain)." },
    { name: "Bumi",      radius: 7,   dist: 145, speed: 0.015, color: "#2b82c9", hasMoon: true, desc: "Satu-satunya planet di Tata Surya yang diketahui memiliki kehidupan. Memiliki lapisan atmosfer pelindung yang kaya oksigen dan air cair yang menutupi sebagian besar permukaannya." },
    { name: "Mars",      radius: 5.5, dist: 185, speed: 0.012, color: "#c1440e", desc: "Sering disebut 'Planet Merah' karena keberadaan besi oksida (karat) di permukaannya. Mars memiliki gunung berapi terbesar di Tata Surya bernama Olympus Mons." },
    { name: "Jupiter",   radius: 16,  dist: 250, speed: 0.007, color: "#b07f35", desc: "Planet terbesar di Tata Surya. Merupakan planet raksasa gas yang terkenal dengan badai raksasa abadi berbentuk oval merah besar bernama 'Bintik Merah Raksasa'." },
    { name: "Saturnus",  radius: 13,  dist: 320, speed: 0.005, color: "#e2bf7d", hasRings: true, desc: "Raksasa gas terbesar kedua yang terkenal dengan sistem cincin es dan batuan kosmiknya yang sangat megah, luas, dan terlihat jelas dari kejauhan." },
    { name: "Uranus",    radius: 10,  dist: 385, speed: 0.003, color: "#73c2c4", desc: "Planet raksasa es berwarna biru-kehijauan karena kandungan gas metana. Uranus memiliki keunikan yaitu sumbu rotasinya sangat miring, sehingga ia tampak menggelinding saat mengitari Matahari." },
    { name: "Neptunus",  radius: 9.5, dist: 440, speed: 0.002, color: "#274687", desc: "Planet terjauh dari Matahari di sistem utama kita. Planet raksasa es yang berwarna biru pekat ini memiliki aktivitas cuaca yang ekstrem dan merupakan tempat angin terkencang di Tata Surya berembus." }
];

planets.forEach(p => p.angle = Math.random() * Math.PI * 2);
let moonAngle = 0;


function project3D(x, y, z) {
    let cosX = Math.cos(angleX);
    let sinX = Math.sin(angleX);
    let y1 = y * cosX - z * sinX;
    let z1 = y * sinX + z * cosX;

    let cosY = Math.cos(angleY);
    let sinY = Math.sin(angleY);
    let x2 = x * cosY + z1 * sinY;
    let z2 = -x * sinY + z1 * cosY;

    return {
        x: offsetX + x2 * scale,
        y: offsetY + y1 * scale,
        z: z2
    };
}

function checkPlanetClick(mouseX, mouseY) {
    let clickedPlanet = null;

    planets.forEach(planet => {
        if (planet.lastProjX !== undefined) {
            let dx = mouseX - planet.lastProjX;
            let dy = mouseY - planet.lastProjY;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= planet.lastRadius) {
                if (!clickedPlanet || planet.renderOrder > clickedPlanet.renderOrder) {
                    clickedPlanet = planet;
                }
            }
        }
    });

    if (clickedPlanet) {
        infoTitle.innerText = clickedPlanet.name;
        infoDesc.innerText = clickedPlanet.desc;
        infoPanel.style.display = 'block';
    } else {
        infoPanel.style.display = 'none';
    }
}


canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragMode = e.shiftKey ? 'pan' : 'rotate';
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
    
    startX = e.clientX;
    startY = e.clientY;
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    let deltaX = e.clientX - prevMouseX;
    let deltaY = e.clientY - prevMouseY;

    if (dragMode === 'rotate') {
        angleY += deltaX * 0.005; 
        angleX += deltaY * 0.005; 
        angleX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, angleX));
    } else {
        offsetX += deltaX; 
        offsetY += deltaY; 
    }

    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
});

window.addEventListener('mouseup', (e) => {
    isDragging = false;
    let diffX = e.clientX - startX;
    let diffY = e.clientY - startY;
    let moveDistance = Math.sqrt(diffX * diffX + diffY * diffY);
    
    if (moveDistance < 5) {
        checkPlanetClick(e.clientX, e.clientY);
    }
});

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY < 0) scale *= 1.1;
    else scale /= 1.1;
    scale = Math.max(0.1, Math.min(scale, 5));
}, { passive: false });

document.getElementById('close-btn').addEventListener('click', (e) => {
    infoPanel.style.display = 'none';
});

function animate() {
    let bgGradient = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 0, canvas.width/2, canvas.height/2, canvas.width);
    bgGradient.addColorStop(0, "#0a0a14");
    bgGradient.addColorStop(1, "#010103");
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

   
    stars.forEach(star => {
        let proj = project3D(star.x, star.y, star.z);
        if (proj.x >= 0 && proj.x <= canvas.width && proj.y >= 0 && proj.y <= canvas.height) {
            let starAlpha = Math.max(0.1, Math.min(1, 1 - (proj.z / 1500)));
            ctx.fillStyle = star.color === '#00f3ff' ? `rgba(0, 243, 255, ${starAlpha})` : `rgba(255, 255, 255, ${starAlpha})`;
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    planets.forEach(planet => {
        ctx.strokeStyle = "rgba(0, 243, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
            let theta = (i / 64) * Math.PI * 2;
            let ox = Math.cos(theta) * planet.dist;
            let oz = Math.sin(theta) * planet.dist;
            let projOrbit = project3D(ox, 0, oz);
            if (i === 0) ctx.moveTo(projOrbit.x, projOrbit.y);
            else ctx.lineTo(projOrbit.x, projOrbit.y);
        }
        ctx.stroke();
    });

    let renderQueue = [];

    let projSun = project3D(0, 0, 0);
    renderQueue.push({ type: 'sun', z: projSun.z, proj: projSun });

    planets.forEach(planet => {
        planet.angle += planet.speed;
        let px = Math.cos(planet.angle) * planet.dist;
        let pz = Math.sin(planet.angle) * planet.dist;
        let projPlanet = project3D(px, 0, pz);

        renderQueue.push({
            type: 'planet',
            z: projPlanet.z,
            proj: projPlanet,
            data: planet,
            x3d: px,
            z3d: pz
        });
    });

    renderQueue.sort((a, b) => a.z - b.z);

    renderQueue.forEach((obj, index) => {
        if (obj.type === 'sun') {
            ctx.shadowBlur = 50 * scale;
            ctx.shadowColor = "#ffaa00";
            ctx.fillStyle = "#ffcc00";
            ctx.beginPath();
            ctx.arc(obj.proj.x, obj.proj.y, 26 * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        } 
        else if (obj.type === 'planet') {
            let planet = obj.data;
            let currentRadius = Math.max(1.5, planet.radius * scale);

            planet.lastProjX = obj.proj.x;
            planet.lastProjY = obj.proj.y;
            planet.lastRadius = currentRadius;
            planet.renderOrder = index;

            ctx.fillStyle = planet.color;
            ctx.beginPath();
            ctx.arc(obj.proj.x, obj.proj.y, currentRadius, 0, Math.PI * 2);
            ctx.fill();

            if (planet.hasRings) {
                ctx.strokeStyle = "rgba(226, 191, 125, 0.5)";
                ctx.lineWidth = 2 * scale;
                ctx.beginPath();
                for (let i = 0; i <= 40; i++) {
                    let phi = (i / 40) * Math.PI * 2;
                    let rx = obj.x3d + Math.cos(phi) * planet.radius * 1.8;
                    let rz = obj.z3d + Math.sin(phi) * planet.radius * 1.8;
                    let projRing = project3D(rx, 0, rz);
                    if (i === 0) ctx.moveTo(projRing.x, projRing.y);
                    else ctx.lineTo(projRing.x, projRing.y);
                }
                ctx.stroke();
            }

            if (planet.hasMoon) {
                moonAngle += 0.05;
                let mx = obj.x3d + Math.cos(moonAngle) * 14;
                let mz = obj.z3d + Math.sin(moonAngle) * 14;
                let projMoon = project3D(mx, 0, mz);
                ctx.fillStyle = "#00f3ff";
                ctx.beginPath();
                ctx.arc(projMoon.x, projMoon.y, 1.5 * scale, 0, Math.PI * 2);
                ctx.fill();
            }

            if (scale > 0.4) {
                ctx.fillStyle = "rgba(0, 243, 255, 0.8)";
                ctx.font = `600 ${Math.max(10, 11 * scale)}px 'Rajdhani', sans-serif`;
                ctx.letterSpacing = "1px";
                ctx.fillText(planet.name.toUpperCase(), obj.proj.x + currentRadius + 8, obj.proj.y + 4);
            }
        }
    });

    requestAnimationFrame(animate);
}

animate();S