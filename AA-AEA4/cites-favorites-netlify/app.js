// Configuració de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDfkyDt8RZVFGUtRpzA-hBgDamfcnGt0ZY",
  authDomain: "cites-favorites-netlify.firebaseapp.com",
  projectId: "cites-favorites-netlify",
  storageBucket: "cites-favorites-netlify.firebasestorage.app",
  messagingSenderId: "238767021939",
  appId: "1:238767021939:web:0d937e653614d1b4512f06"
};

// Inicialitzar Firebase
firebase.initializeApp(firebaseConfig);

// Obtenir referència a Firestore
const db = firebase.firestore();

// Referència a la col·lecció de cites
const citesRef = db.collection("cites");

// Elements del DOM
const formCita = document.getElementById("form-cita");
const inputText = document.getElementById("input-text");
const inputAutor = document.getElementById("input-autor");
const llistaCites = document.getElementById("llista-cites");

// Formulari per afegir cita
formCita.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = inputText.value.trim();
  const autor = inputAutor.value.trim();

  if (!text) {
    alert("Has d'escriure una cita");
    return;
  }

  try {
    await citesRef.add({
      text: text,
      autor: autor || null,
      creatEl: firebase.firestore.FieldValue.serverTimestamp()
    });
    formCita.reset();
  } catch (error) {
    console.error("Error afegint cita:", error);
    alert("Error al afegir la cita: " + error.message);
  }
});

// Escoltar els canvis en temps real
citesRef
  .orderBy("creatEl", "desc")
  .onSnapshot((snapshot) => {
    llistaCites.innerHTML = "";

    if (snapshot.empty) {
      llistaCites.innerHTML = `
        <li class="empty-state">
          <p>No hi ha cites encara</p>
          <p>Afegeix la primera cita!</p>
        </li>
      `;
      return;
    }

    snapshot.forEach((doc) => {
      const cita = doc.data();
      const li = document.createElement("li");
      li.classList.add("cita");

      // Text de la cita
      const textDiv = document.createElement("div");
      const textP = document.createElement("p");
      textP.classList.add("cita-text");
      textP.textContent = `"${cita.text}"`;
      textDiv.appendChild(textP);

      // Autor (si existeix)
      if (cita.autor) {
        const autorP = document.createElement("p");
        autorP.classList.add("cita-autor");
        autorP.textContent = `— ${cita.autor}`;
        textDiv.appendChild(autorP);
      }

      // Botó eliminar
      const accionsDiv = document.createElement("div");
      accionsDiv.classList.add("cita-accions");
      const botoEliminar = document.createElement("button");
      botoEliminar.textContent = "Eliminar";
      botoEliminar.classList.add("btn-eliminar");
      botoEliminar.addEventListener("click", () => {
        if (confirm("Estàs segur que vols eliminar aquesta cita?")) {
          citesRef.doc(doc.id).delete().catch((error) => {
            console.error("Error esborrant cita:", error);
            alert("Error al eliminar la cita");
          });
        }
      });
      accionsDiv.appendChild(botoEliminar);

      li.appendChild(textDiv);
      li.appendChild(accionsDiv);
      llistaCites.appendChild(li);
    });
  });
