// CONFIG FIREBASE
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_DOMINIO",
  projectId: "TU_ID",
  storageBucket: "TU_BUCKET"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// LOGIN
function login(){
    auth.signInWithEmailAndPassword(email.value, password.value)
    .then(()=> window.location = "dashboard.html")
    .catch(e=> alert(e.message));
}

// LOGOUT
function logout(){
    auth.signOut().then(()=> window.location = "index.html");
}

// VALIDAR CÉDULA
function validarCedula(c){
    return /^\d{3}-\d{7}-\d{1}$/.test(c);
}

// GUARDAR CLIENTE
async function guardarCliente(){

    if(!validarCedula(cedula.value)) return alert("Cédula inválida");

    const file = foto.files[0];

    const ref = storage.ref("clientes/" + Date.now());
    await ref.put(file);

    const url = await ref.getDownloadURL();

    await db.collection("clientes").add({
        nombre: nombre.value,
        cedula: cedula.value,
        foto: url,
        estado: estado.value,
        roja: roja.value,
        fecha: new Date()
    });

    cargarClientes();
}

// LISTAR CLIENTES
function cargarClientes(){

    db.collection("clientes").orderBy("fecha","desc")
    .onSnapshot(snapshot=>{

        clientes.innerHTML = "";

        snapshot.forEach(doc=>{
            const c = doc.data();

            let color = c.roja==="si" ? "#f8d7da" :
                        c.estado==="pagado" ? "#d4edda" : "#fff3cd";

            clientes.innerHTML += `
            <div style="background:${color}; padding:10px; margin:5px;">
                <img src="${c.foto}" width="50"><br>
                ${c.nombre}<br>
                ${c.cedula}
            </div>
            `;
        });
    });
}

// AUTO LOGIN CHECK
auth.onAuthStateChanged(user=>{
    if(user && window.location.pathname.includes("index")){
        window.location = "dashboard.html";
    }

    if(!user && window.location.pathname.includes("dashboard")){
        window.location = "index.html";
    }
});