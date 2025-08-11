// Importación de módulos necesarios
import express from "express";       // Framework para crear el servidor y manejar rutas
import mysql from "mysql2";          // Cliente para conectarse y ejecutar consultas en MySQL
import bodyParser from "body-parser"; // Middleware para procesar datos JSON enviados en las solicitudes


// Configuración de conexión a MySQL
const db = mysql.createConnection({ //Host, puerto, usuario, password y nombre de la DB de MySQL
    host: "localhost",
    port: 3306,
    user: "root",
    password: "901019Fn.",
    database: "ecommerce" 
});

// Conexión a la base de datos
db.connect((err) => {
    if (err) {
        console.error("Error conectando a MySQL:", err);
        return;
    }
    console.log("Conectado a MySQL");
});

const app = express();
app.use(bodyParser.json()); // Permite recibir datos en formato JSON en las solicitudes


// Ruta de bienvenida
app.get("/", (req, res) => {
    res.send("API CRUD con MySQL - Tabla productos");
});

// Obtener todos los productos
app.get("/productos", (req, res) => {
    db.query("SELECT * FROM productos", (err, results) => {
        if (err) throw err;
        res.json(results);
    });
});

// Obtener producto por ID
app.get("/productos/:id_producto", (req, res) => {
    const { id_producto } = req.params;          // Extrae el ID de la URL
    db.query("SELECT * FROM productos WHERE id_producto = ?", [id_producto], (err, results) => {
        if (err) throw err;
        if (results.length > 0) {
            res.json(results[0]);       // Devuelve el producto si existe
        } else {
            res.status(404).json({ message: "Producto no encontrado" });
        }
    });
});

// Crear un nuevo producto
app.post("/productos", (req, res) => { // Extrae datos del cuerpo de la solicitud
    const { referencia, nombre, valor, imagen } = req.body;
    const nuevoProducto = { referencia, nombre, valor, imagen };
    db.query("INSERT INTO productos SET ?", nuevoProducto, (err, result) => {
        if (err) throw err;
        res.json({ message: "Producto agregado", id: result.insertId }); // Devuelve el ID del nuevo producto
    });
});

// Actualizar un producto
app.put("/productos/:id_producto", (req, res) => { // Extrae el ID del producto desde la URL (por ejemplo:/productos/5)

    const { id_producto } = req.params;
    const { referencia, nombre, valor, imagen } = req.body; // Extrae los nuevos datos del producto desde el cuerpo de la solicitud

    db.query(
        "UPDATE productos SET referencia = ?, nombre = ?, valor = ?, imagen = ? WHERE id_producto = ?",
        [referencia, nombre, valor, imagen, id_producto], // Actualiza el producto con los nuevos datos con el ID
        (err, result) => {
            if (err) throw err;  // Si ocurre un error en la consulta, se lanza
            if (result.affectedRows > 0) { // Si se actualizó al menos un producto, se devuelve un mensaje de éxito
                res.json({ message: "Producto actualizado" });
            } else {
                res.status(404).json({ message: "Producto no encontrado" });
            }
        }
    );
});

// Eliminar un producto
app.delete("/productos/:id_producto", (req, res) => {
    const { id_producto } = req.params;
    db.query("DELETE FROM productos WHERE id_producto = ?", [id_producto], (err, result) => {
        if (err) throw err; // Verifica si se eliminó alguna fila 
        // Si se eliminó al menos una fila, devuelve un mensaje de éxito
        if (result.affectedRows > 0) {
            res.json({ message: "Producto eliminado" });
        } else {
            res.status(404).json({ message: "Producto no encontrado" });
        }
    });
});

// Inicia el servidor
app.listen(3000, () => {
    console.log("Servidor corriendo en el puerto 3000"); // Mensaje cuando el servidor está listo

});
