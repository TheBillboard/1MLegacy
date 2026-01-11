const firebaseConfig = {
    apiKey: "AIzaSyBrHk4qr4_zqvzAv6VLoSZbvuaU9XaQtdE",
    authDomain: "coffee-spark-ai-barista-79422.firebaseapp.com",
    databaseURL: "https://coffee-spark-ai-barista-79422-default-rtdb.firebaseio.com",
    projectId: "coffee-spark-ai-barista-79422",
    storageBucket: "coffee-spark-ai-barista-79422.firebasestorage.app",
    messagingSenderId: "190243975356",
    appId: "1:190243975356:web:367e2433484f00c2f4a0b9"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const grid = document.getElementById('grid-container');
let scale = 0.4;

db.ref('pixels').on('value', (snapshot) => {
    grid.innerHTML = '';
    let count = 0;
    snapshot.forEach((child) => {
        const val = child.val();
        if(val.status === 'approved') {
            const el = document.createElement('a');
            el.className = 'pixel-slot';
            el.href = val.link;
            el.target = "_blank";
            el.style.left = val.x + 'px';
            el.style.top = val.y + 'px';
            el.style.backgroundImage = `url(${val.logo})`;
            grid.appendChild(el);
            count++;
        }
    });
    document.getElementById('sold-count').innerText = count;
});

grid.addEventListener('dblclick', (e) => {
    const rect = grid.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / scale) / 50) * 50;
    const y = Math.floor(((e.clientY - rect.top) / scale) / 50) * 50;
    window.selectedSpot = { x, y, id: `R${y/50 + 1}_C${x/50 + 1}` };
    document.getElementById('spotIDDisplay').innerText = "SELECTED: SPOT #" + window.selectedSpot.id;
    document.getElementById('selectionModal').style.display = 'block';
    document.getElementById('overlay').style.display = 'block';
});

function submitRequest() {
    const link = document.getElementById('custLink').value;
    const logo = document.getElementById('custLogo').value;
    if(!link || !logo) return alert("Fill all fields!");
    db.ref('pixels/' + window.selectedSpot.id).set({
        ...window.selectedSpot, link, logo, status: 'pending'
    }).then(() => {
        alert("Success! Redirecting to WhatsApp.");
        window.open(`https://wa.me/8801576940717?text=Payment for Spot #${window.selectedSpot.id}`);
        closeModals();
    });
}

function closeModals() {
    document.getElementById('selectionModal').style.display = 'none';
    document.getElementById('overlay').style.display = 'none';
}

function showInfo() { alert("Double-click on any empty square to buy!"); }

let v = document.getElementById('viewport');
v.addEventListener('wheel', e => {
    e.preventDefault();
    scale = Math.min(Math.max(0.05, scale + (e.deltaY > 0 ? -0.05 : 0.05)), 2);
    grid.style.transform = `scale(${scale})`;
}, {passive: false});
grid.style.transform = `scale(${scale})`;